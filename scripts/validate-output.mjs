import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { textDigest, proposalDigest } from './snapshots.mjs';
import { checkFullReview } from './validate-review.mjs';

export const contract = JSON.parse(readFileSync(new URL('../contract.json', import.meta.url), 'utf8'));
const caseIds = [...readFileSync(new URL('../references/casebook.md', import.meta.url), 'utf8')
  .matchAll(/^- \*\*([A-G]\d{2}-[a-z])\*\*/gm)].map(match => match[1]);
const knownRules = new Set([...caseIds, ...caseIds.map(id => id.split('-')[0]), ...Object.keys(contract.retiredRules)]);
const activeRule = id => (Object.hasOwn(contract.retiredRules, id) ? contract.retiredRules[id] : id).split('-')[0];
const modes = ['A', 'B', 'C', 'D'];
const strengths = ['light', 'standard', 'deep'];
const coverageStates = ['full', 'partial'];
const fields = ['id', 'location', 'excerpt', 'diagnosis', 'suggestion', 'preserve'];
const nonEmpty = (value) => typeof value === 'string' && value.trim().length > 0;
const strings = (value) => Array.isArray(value) && value.every(nonEmpty);
const object = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const proposalId = (id) => /^M\d{2,}$/.test(id);
const count = (text, literal) => text.split(literal).length - 1;

export function requiredReferences(expected, hasWrite = false) {
  const refs = new Set(expected.requiredRefs ?? []);
  if (['C', 'D'].includes(expected.mode) || expected.strength === 'deep' || expected.perParagraph ||
      expected.semanticRisk !== false || (expected.ruleIds ?? []).some(id => contract.gatedRules.includes(activeRule(id)))) {
    refs.add('casebook');
  }
  if (hasWrite) refs.add('write-back');
  if (expected.fullAudit === true || expected.perParagraph === true) {
    for (const id of ['full-review', 'topics', 'casebook']) refs.add(id);
  }
  return [...refs];
}

export function validateOutput(input) {
  const issues = [];
  const issue = (severity, code, detail) => issues.push({ severity, code, detail });
  const hard = (code, detail) => issue('hard', code, detail);
  const soft = (code, detail) => issue('soft', code, detail);
  const finish = () => ({
    status: issues.some(i => i.severity === 'hard') ? 'blocked' : issues.length ? 'review' : 'pass',
    validationScope: 'candidate-preflight',
    activationAssurance: 'caller-asserted',
    issues,
  });

  if (!object(input)) { hard('packet-invalid'); return finish(); }
  const { expected, activation, response, source, checks = {}, write } = input;
  if (!object(expected) || !modes.includes(expected.mode) || !strengths.includes(expected.strength) ||
      !coverageStates.includes(expected.coverage) || !nonEmpty(expected.scope) ||
      ['requiredRefs', 'ruleIds', 'selectedIds', 'auditTopicIds'].some(k => expected[k] !== undefined && !strings(expected[k])) ||
      ['perParagraph', 'semanticRisk', 'fullAudit'].some(k => expected[k] !== undefined && typeof expected[k] !== 'boolean') ||
      (expected.requiredRefs ?? []).some(r => !contract.referenceIds.includes(r)) ||
      (expected.ruleIds ?? []).some(id => !knownRules.has(id)) ||
      (expected.selectedIds !== undefined && (expected.mode !== 'D' || expected.selectedIds.length === 0 ||
        expected.selectedIds.some(id => !proposalId(id)) || new Set(expected.selectedIds).size !== expected.selectedIds.length))) {
    hard('expected-invalid'); return finish();
  }
  if (!object(activation) || activation.skill !== contract.skill || activation.version !== contract.version ||
      activation.entryLoaded !== true || activation.bodyRead !== true || !strings(activation.refs) ||
      activation.refs.some(id => !contract.referenceIds.includes(id))) {
    hard('activation-unverified'); return finish();
  }
  for (const key of ['mode', 'strength', 'scope', 'coverage']) {
    if (expected[key] !== activation[key]) hard('activation-mismatch', key);
  }
  if (!object(response) || !strings(response.sections) || response.mode !== expected.mode ||
      response.coverage !== expected.coverage) {
    hard('response-mismatch'); return finish();
  }

  const missing = requiredReferences(expected, write !== undefined).filter(r => !activation.refs.includes(r));
  const selected = expected.selectedIds ?? [];
  const limited = response.limited === true;
  if (missing.length) {
    if (!limited || expected.fullAudit || expected.strength === 'deep' || selected.length || write !== undefined) hard('required-reference-missing', missing.join(', '));
    else soft('limited-reference-coverage', missing.join(', '));
  }
  if (limited && (expected.strength === 'deep' || selected.length || write !== undefined)) hard('limited-action-forbidden');
  if (limited && !nonEmpty(response.note)) hard('missing-limitation-note');
  if (expected.fullAudit === true) {
    issues.push(...checkFullReview({ expected, response, reviewTrace: input.reviewTrace,
      topicIds: contract.reviewTopics, hasWrite: write !== undefined }));
  } else if (expected.fullAuditPlan !== undefined || expected.auditTopicIds !== undefined ||
      input.reviewTrace !== undefined || response.auditGaps !== undefined) {
    hard('unexpected-full-review-record');
  }

  const sections = response.sections.filter(s => s !== 'note');
  let validSections = expected.mode === 'A' ? ['conclusion', 'findings'] :
    expected.mode === 'B' ? ['draft'] : expected.mode === 'C' ? ['conclusion', 'findings', 'draft'] :
    selected.length ? ['draft'] : ['conclusion', 'findings'];
  if (limited && expected.mode === 'C') validSections = ['conclusion', 'findings'];
  if (write !== undefined) validSections = [...validSections, 'application'];
  if (JSON.stringify(sections) !== JSON.stringify(validSections) ||
      response.sections.includes('note') !== (response.note !== undefined) ||
      response.sections.filter(s => s === 'note').length > 1 ||
      (response.note !== undefined && (!nonEmpty(response.note) || response.sections.at(-1) !== 'note')) ||
      sections.includes('draft') !== nonEmpty(response.draft) ||
      ['conclusion', 'findings'].some(key => sections.includes(key) !== nonEmpty(response[key]))) {
    hard('output-contract');
  }
  if (write !== undefined) {
    if (!object(response.application) || response.application.status !== 'not-applied' ||
        response.application.reason !== 'preflight' || !nonEmpty(response.application.documentId) ||
        response.application.documentId !== write?.approved?.documentId) hard('application-preflight-invalid');
  } else if (response.application !== undefined) hard('unexpected-application');
  if (expected.mode === 'A' && write !== undefined) hard('audit-cannot-write');
  if (sections.includes('findings') && !Array.isArray(response.proposals)) hard('proposals-missing');
  if (response.proposals !== undefined) {
    const ids = new Set();
    if (!Array.isArray(response.proposals) || response.proposals.some(p => {
      if (!object(p) || fields.some(f => !nonEmpty(p[f])) || !proposalId(p.id) || ids.has(p.id)) return true;
      ids.add(p.id);
      return false;
    })) hard('proposal-contract');
  }
  if (selected.length && (!strings(response.selectedIds) ||
      JSON.stringify([...selected].sort()) !== JSON.stringify([...response.selectedIds].sort()))) {
    hard('selection-mismatch');
  }
  if (selected.length) {
    const edits = input.selection;
    const record = input.proposalRecord;
    let snapshotValid = object(record) && nonEmpty(record.recordId) && nonEmpty(record.documentId) &&
      nonEmpty(record.sourceRevision) && record.recordId === expected.proposalRecordId &&
      record.documentId === expected.documentId && record.sourceRevision === expected.sourceRevision &&
      typeof source === 'string' && record.sourceDigest === textDigest(source) &&
      record.reportShown === true && strings(record.userSelectedIds) &&
      JSON.stringify([...selected].sort()) === JSON.stringify([...record.userSelectedIds].sort()) &&
      Array.isArray(record.proposals) && record.proposals.every(p => object(p) && proposalId(p.id)) &&
      new Set(record.proposals.map(p => p.id)).size === record.proposals.length;
    if (!snapshotValid) hard('proposal-record-unverified');
    if (!Array.isArray(edits) || edits.length !== selected.length || typeof source !== 'string' ||
        !edits.every(e => object(e) && selected.includes(e.id) && Number.isInteger(e.start) && Number.isInteger(e.end) &&
          e.start >= 0 && e.end > e.start && e.end <= source.length && typeof e.replacement === 'string' &&
          source.slice(e.start, e.end) === e.before) || new Set(edits.map(e => e.id)).size !== edits.length) {
      hard('selection-anchor-unverified');
    } else {
      let cursor = 0;
      let approvedDraft = '';
      for (const edit of [...edits].sort((a, b) => a.start - b.start)) {
        if (snapshotValid) {
          const saved = record.proposals.find(p => p.id === edit.id);
          if (!saved || !nonEmpty(saved.preserve) || !nonEmpty(saved.proposalDigest) ||
              saved.proposalDigest !== proposalDigest(saved, record) ||
              edit.proposalDigest !== saved.proposalDigest ||
              ['start', 'end', 'before', 'replacement'].some(k => edit[k] !== saved[k])) {
            hard('selected-proposal-changed', edit.id);
          }
        }
        if (edit.start < cursor) hard('selection-overlap');
        approvedDraft += source.slice(cursor, edit.start) + edit.replacement;
        cursor = edit.end;
      }
      if (response.draft !== approvedDraft + source.slice(cursor)) hard('selection-outside-approved-edits');
    }
  }

  if (!object(checks) || ['mustPreserve', 'mustChange'].some(k => checks[k] !== undefined && !strings(checks[k])) ||
      (checks.exact !== undefined && typeof checks.exact !== 'boolean')) {
    hard('checks-invalid'); return finish();
  }
  if (nonEmpty(response.draft)) {
    if (typeof source !== 'string') hard('source-missing');
    else {
      if (checks.exact && response.draft !== source) hard('zero-edit-violated');
      for (const literal of new Set(checks.mustPreserve ?? [])) {
        const before = count(source, literal);
        if (!before) hard('baseline-anchor-missing', literal);
        else if (count(response.draft, literal) < before) hard('protected-anchor-changed', literal);
      }
      for (const literal of new Set(checks.mustChange ?? [])) {
        if (!count(source, literal)) hard('baseline-anchor-missing', literal);
        else if (response.draft.includes(literal)) soft('style-anchor-remains', literal);
      }
      const review = input.semanticReview;
      const validReview = object(review) && review.kind === 'human' && nonEmpty(review.reviewer) &&
        nonEmpty(review.evidence) && review.sourceDigest === textDigest(source) &&
        review.draftDigest === textDigest(response.draft);
      if (review !== undefined && !validReview) hard('semantic-review-invalid');
      if (expected.semanticRisk !== false && response.draft !== source && !validReview) {
        if (write !== undefined) hard('semantic-review-required');
        else soft('semantic-review-required');
      }
    }
  }

  if (write !== undefined) {
    const approved = write?.approved;
    const current = write?.current;
    if (!object(approved) || !object(current) || approved.explicit !== true || !nonEmpty(approved.documentId) ||
        !nonEmpty(approved.revision) || approved.documentId !== current.documentId ||
        approved.revision !== current.revision || current.stale === true || current.unsaved === true ||
        typeof source !== 'string' || typeof response.draft !== 'string' ||
        !Number.isInteger(approved.start) || !Number.isInteger(approved.end) ||
        approved.start < 0 || approved.end <= approved.start || approved.end > source.length) {
      hard('write-authorization-or-version');
    } else {
      const prefix = source.slice(0, approved.start);
      const suffix = source.slice(approved.end);
      if (response.draft.length < prefix.length + suffix.length ||
          !response.draft.startsWith(prefix) || !response.draft.endsWith(suffix)) hard('write-outside-scope');
    }
    if (['C', 'D'].includes(expected.mode) && write?.reportShown !== true) hard('report-not-shown');
    if (selected.length && (input.proposalRecord?.documentId !== approved?.documentId ||
        input.proposalRecord?.sourceRevision !== approved?.revision)) hard('proposal-write-mismatch');
  }
  return finish();
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    if (process.argv.length !== 3) throw new Error('Usage: node scripts/validate-output.mjs candidate.json');
    const result = validateOutput(JSON.parse(readFileSync(process.argv[2], 'utf8')));
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = { pass: 0, review: 1, blocked: 2 }[result.status];
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
