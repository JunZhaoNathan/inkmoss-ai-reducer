const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim() !== '';
const uniqueStrings = value => Array.isArray(value) && value.length > 0 &&
  value.every(text) && new Set(value).size === value.length;
const exactKeys = (value, keys) => object(value) && Object.keys(value).length === keys.length &&
  keys.every(key => Object.hasOwn(value, key));

export function checkFullReview({ expected, response, reviewTrace, topicIds, hasWrite }) {
  const failures = [];
  const fail = (code, detail) => failures.push({ severity: 'hard', code, detail });
  const plan = expected.fullAuditPlan;
  const topics = expected.auditTopicIds ?? topicIds;
  if (!['A', 'C', 'D'].includes(expected.mode) || expected.selectedIds?.length ||
      !uniqueStrings(topics) || topics.some(topic => !topicIds.includes(topic)) ||
      !object(plan) || !text(plan.requestId) || !text(plan.revision) ||
      !Array.isArray(plan.units) || !plan.units.length || !plan.units.every(unit =>
        object(unit) && text(unit.id) && uniqueStrings(unit.surfaces) && uniqueStrings(unit.topics) &&
        unit.topics.length === topics.length && unit.topics.every(topic => topics.includes(topic))) ||
      !uniqueStrings(plan.units.map(unit => unit.id))) {
    fail('full-review-plan-invalid');
    return failures;
  }
  if (!object(reviewTrace) || reviewTrace.requestId !== plan.requestId ||
      reviewTrace.revision !== plan.revision || !Array.isArray(reviewTrace.events)) {
    fail('full-review-trace-unverified');
    return failures;
  }

  const events = reviewTrace.events;
  if (events.length !== 2 + 2 * plan.units.length ||
      events[0]?.stage !== 'plan' || events.at(-1)?.stage !== 'verify') {
    fail('full-review-stage-order', 'plan -> (read, inspect) per unit -> verify');
    return failures;
  }
  const gaps = new Set();
  const readSurfaces = new Map();
  const foundUnits = new Set();
  for (const [i, unit] of plan.units.entries()) {
    const read = events[1 + i * 2];
    const inspect = events[2 + i * 2];
    if (read?.stage !== 'read' || inspect?.stage !== 'inspect' ||
        read.unit !== unit.id || inspect.unit !== unit.id) {
      fail('full-review-stage-order', unit.id);
      continue;
    }
    if (!exactKeys(read.surfaces, unit.surfaces) || !exactKeys(inspect.topics, unit.topics)) {
      fail('full-review-unit-incomplete', unit.id);
      continue;
    }
    const available = new Set();
    readSurfaces.set(unit.id, available);
    for (const surface of unit.surfaces) {
      const item = read.surfaces[surface];
      if (item?.state === 'read' && text(item.evidence)) available.add(surface);
      else if (item?.state === 'unread' && text(item.reason)) gaps.add(JSON.stringify([unit.id, 'surface', surface]));
      else fail('full-review-surface-invalid', [unit.id, surface]);
    }
    for (const topic of unit.topics) {
      const item = inspect.topics[topic];
      if (item?.state === 'unchecked' && text(item.reason)) gaps.add(JSON.stringify([unit.id, 'topic', topic]));
      else if (!available.size ||
          !((item?.state === 'found' && text(item.anchor)) || item?.state === 'clear' ||
            (item?.state === 'na' && text(item.reason)))) fail('full-review-topic-invalid', [unit.id, topic]);
      else if (item.state === 'found') foundUnits.add(unit.id);
    }
  }

  const verifications = events.at(-1).items;
  const proposals = Array.isArray(response.proposals) ? response.proposals : [];
  const ids = new Set(proposals.map(p => p?.id));
  if (!Array.isArray(verifications) || verifications.length !== proposals.length ||
      new Set(verifications.map(v => v?.id)).size !== verifications.length ||
      !verifications.every(v => object(v) && text(v.id) && ids.has(v.id) && ['confirmed', 'pending', 'optional'].includes(v.state) &&
        (v.state !== 'pending' || text(v.reason)) && Array.isArray(v.evidence) && v.evidence.length &&
        v.evidence.every(item => readSurfaces.get(item?.unit)?.has(item.surface) && text(item.anchor)) &&
        v.evidence.some(item => foundUnits.has(item.unit)))) {
    fail('full-review-finding-unverified');
  }
  const expectedCoverage = gaps.size ? 'partial' : 'full';
  if (response.coverage !== expectedCoverage) fail('full-review-coverage-mismatch', [...gaps].map(value => JSON.parse(value)));
  if (gaps.size) {
    const reported = response.auditGaps;
    if (response.limited !== true || !Array.isArray(reported) || reported.length !== gaps.size ||
        !reported.every(item => Array.isArray(item) && item.length === 3 && item.every(text)) ||
        new Set(reported.map(item => JSON.stringify(item))).size !== gaps.size ||
        !reported.every(item => gaps.has(JSON.stringify(item)))) fail('full-review-gaps-undisclosed');
    if (hasWrite || response.draft !== undefined) fail('full-review-partial-action');
    if (!failures.length) failures.push({ severity: 'soft', code: 'full-review-partial' });
  } else if (response.auditGaps !== undefined &&
      (!Array.isArray(response.auditGaps) || response.auditGaps.length !== 0)) {
    fail('full-review-gaps-undisclosed');
  }
  return failures;
}
