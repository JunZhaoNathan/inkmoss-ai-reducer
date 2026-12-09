import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateOutput, requiredReferences } from './validate-output.mjs';
import { textDigest, proposalDigest } from './snapshots.mjs';

const sample = () => {
  const packet = JSON.parse(readFileSync(new URL('../evals/example-candidate.json', import.meta.url), 'utf8'));
  // Base tests isolate the mechanical checks. Semantic review is tested below.
  packet.expected.semanticRisk = false;
  return packet;
};
const has = (result, code) => result.issues.some(issue => issue.code === code);
const route = (packet, mode) => [packet.expected, packet.activation, packet.response].forEach(part => { part.mode = mode; });
const portablePath = new URL('../SKILL.standalone.md', import.meta.url);
const portable = readFileSync(portablePath, 'utf8');
const verifyPortableCopy = (t, document) => {
  const dir = mkdtempSync(join(tmpdir(), 'inkmoss-portable-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'forwarded.md');
  writeFileSync(file, document);
  return spawnSync(process.execPath, [fileURLToPath(new URL('./build-standalone.mjs', import.meta.url)),
    '--verify-portable', file], { encoding: 'utf8' });
};

test('portable verification accepts the distribution file and rejects duplicate anchor definitions', t => {
  assert.equal(verifyPortableCopy(t, portable).status, 0);
  const bad = portable.replace('<a id="topics"></a>', '<a id="topics"></a>\n\n<a id="topics"></a>');
  const result = verifyPortableCopy(t, bad);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Duplicate portable anchor/);
});

test('portable verification rejects a duplicate workflow and a link to a missing example', t => {
  const repeated = portable.replace('## 上下文复核', '## 全稿审查：逐段检查，逐条试用\n\n## 上下文复核');
  assert.match(verifyPortableCopy(t, repeated).stderr, /duplicate or misordered portable sections/);
  const badLink = portable.replace('](#example-b01-a)', '](#example-missing)');
  assert.match(verifyPortableCopy(t, badLink).stderr, /Bad portable anchor: example-missing/);
});

test('portable verification rejects a reachable section that leaves an example without a topic link', t => {
  const orphan = portable.replace('[通讯的段内承接](#example-a02-g)、', '');
  assert.match(verifyPortableCopy(t, orphan).stderr, /Portable example has no topic link: A02-g/);
});

test('portable verification rejects truncation, a lost section, and an unclosed fence', t => {
  const short = portable.slice(0, portable.indexOf('便携版正文结束')) + '再看\n';
  assert.match(verifyPortableCopy(t, short).stderr, /portable end mark/);
  const missing = portable.replace(/^## 逐段记录\n/gm, '');
  assert.match(verifyPortableCopy(t, missing).stderr, /Missing, duplicate or misordered portable sections/);
  const unclosed = portable.replace('## 上下文复核', '~~~text\n## 上下文复核');
  assert.match(verifyPortableCopy(t, unclosed).stderr, /Unclosed portable code fence/);
});

test('portable verification catches an edited body even when every chapter and the end mark remains', t => {
  const changed = portable.replace('不追查表图或模型', '必要时追查表图或模型');
  assert.notEqual(changed, portable);
  assert.match(verifyPortableCopy(t, changed).stderr, /Portable content differs from the generated version/);
});

function revisedExample(file, id) {
  const source = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
  const row = source.split('\n').find(line => line.startsWith('- **' + id + '**'));
  const match = row?.split(' → ')[1]?.match(/^[^“]*“([^”]+)”/);
  assert.ok(match, 'Missing revision for example ' + id + ' in ' + file);
  return match[1];
}

test('Chinese newsletter example keeps the extension, its scope and the reason for using the east door', () => {
  for (const file of ['references/casebook.md', 'SKILL.standalone.md']) {
    const revised = revisedExample(file, 'A02-g');
    assert.match(revised, /周三起，夜间阅览室延(?:到|至)九点/);
    assert.match(revised, /南门还是八点关，所以从南门来的读者八点后得绕到东门/);
  }
});

test('mixed paragraph retains the named old library, purpose, staffing reason and author choice', () => {
  for (const file of ['references/casebook.md', 'SKILL.standalone.md']) {
    const revised = revisedExample(file, 'A02-i');
    assert.match(revised, /上月，旧馆东厅把关门时间延到八点/);
    assert.match(revised, /好让夜班前的读者来还书/);
    assert.match(revised, /西厅仍在六点关门，因为晚间只有一个值班员/);
    assert.match(revised, /我赞成先维持东厅的延时，等西厅招到晚班人员再议/);
  }
});

test('scope example keeps the full predicate and an unresolved second timetable', () => {
  for (const file of ['references/casebook.md', 'SKILL.standalone.md']) {
    const row = readFileSync(new URL('../' + file, import.meta.url), 'utf8')
      .split('\n').find(line => line.startsWith('- **B04-c**'));
    assert.match(row, /Only the east line moved to 7:30; the south line's time will be announced/);
    assert.match(row, /Only the east line changed.*范围变了/);
  }
});

test('English commentary example preserves Friday service and the transfer without inventing a route or rationale', () => {
  for (const file of ['references/casebook.md', 'SKILL.standalone.md']) {
    const revised = revisedExample(file, 'A02-h');
    assert.match(revised, /hospital staff on the evening shift.*only on Fridays/);
    assert.match(revised, /cannot serve the west estate without missing the connection at the station/);
    assert.match(revised, /I'd keep the Friday service and look separately at the west estate/);
    assert.doesNotMatch(revised, /\b(?:detour|rerout\w*|so|therefore|because)\b/i);
  }
});

test('repairing the dangling modifier keeps the completed decline and the after relation', () => {
  const row = readFileSync(new URL('../references/casebook.md', import.meta.url), 'utf8')
    .split('\n').find(line => line.startsWith('- **B05-a**'));
  assert.match(row, /After reviewing the logs, the on-call team found that latency had fallen\./);
  assert.doesNotMatch(row, /found lower latency when reviewing/);
});

test('discussion example removes only the repeated method and retains the explicit inference', () => {
  for (const file of ['references/casebook.md', 'SKILL.standalone.md']) {
    const revised = revisedExample(file, 'E01-i');
    assert.match(revised, /Staff who finished that shift could therefore use/);
    assert.match(revised, /only on Fridays, when a later bus ran/);
    assert.doesNotMatch(revised, /First,|Next,|Check shift/);
  }
});

test('a paragraph review requires its procedure even when the source is a selected excerpt', () => {
  assert.deepEqual(requiredReferences({ mode: 'A', strength: 'standard', semanticRisk: false,
    perParagraph: true }).sort(), ['casebook', 'full-review', 'topics']);
});

test('removing a nominal wrapper must keep completion rather than turn it into purpose', () => {
  for (const file of ['references/casebook.md', 'SKILL.standalone.md']) {
    const row = readFileSync(new URL('../' + file, import.meta.url), 'utf8')
      .split('\n').find(line => line.startsWith('- **E02-a**'));
    assert.match(row, /完成了日期核验.*核验了日期.*不改成.*用于核验日期/);
  }
});

const checkTable = (rows, units = 'P01,P02') => spawnSync(process.execPath,
  [fileURLToPath(new URL('./check-coverage.mjs', import.meta.url)), units, '-', '句,防'], {
    input: ['| 段 | 句 | 防 | 锚点或说明 |', '|---|---|---|---|', ...rows].join('\n'),
    encoding: 'utf8'
  });

test('coverage table accepts ordered limited-topic review and rejects a silent skipped paragraph', () => {
  const clean = '| P01 | 清 | 清 | |';
  const finding = '| P02 | 有 | 清 | 句：M01「并非小修」 |';
  assert.equal(checkTable([clean, finding]).status, 0);
  assert.equal(checkTable([clean]).status, 2);
  assert.equal(checkTable([finding, clean]).status, 2);
});

test('coverage table detects missing cells and requires a note for each finding', () => {
  const clean = '| P01 | 清 | 清 | |';
  assert.match(checkTable([clean, '| P02 | 清 | |']).stderr, /P02.*2 个专题状态/);
  assert.match(checkTable([clean, '| P02 | 有 | 有 | 句：M01「并非小修」 |']).stderr, /P02 防.*缺少/);
});

test('coverage table distinguishes a disclosed gap from a complete or malformed review', () => {
  const clean = '| P01 | 清 | 清 | |';
  const missing = checkTable([clean, '| P02 | 缺 | 免 | 句：正文缺页；防：该行仅列段号 |']);
  assert.equal(missing.status, 1);
  assert.match(missing.stdout, /部分完成：P02 句/);
  assert.equal(checkTable([clean, '| P02 | 清 | 缺 | |']).status, 2);
});

const checkCompact = input => spawnSync(process.execPath,
  [fileURLToPath(new URL('./check-coverage.mjs', import.meta.url)), 'P01,P02', '-', '句,防,标'],
  { input, encoding: 'utf8' });

test('compact coverage preserves section order and requires explicit coverage for every topic', () => {
  const clean = 'P01 | 其余:清';
  const found = 'P02 | 句:有 M01 原表述 | 其余:清';
  assert.equal(checkCompact([clean, found].join('\n')).status, 0);
  assert.equal(checkCompact(clean).status, 2);
  assert.equal(checkCompact([found, clean].join('\n')).status, 2);
  assert.match(checkCompact([clean, 'P02 | 句:清'].join('\n')).stderr, /专题未交代/);
});

test('compact coverage rejects duplicate or extra topics and records explicit gaps', () => {
  const run = row => checkCompact('P01 | 其余:清\n' + row);
  assert.match(run('P02 | 句:清 | 句:有 M01 | 其余:清').stderr, /重复的专题/);
  assert.match(run('P02 | 法:清 | 其余:清').stderr, /额外或重复/);
  assert.match(run('P02 | 句:有 | 其余:清').stderr, /须附锚点或原因/);
  assert.match(run('P02 | 其余:清 | 标:缺 无原页').stderr, /只能写在末尾/);
  const partial = run('P02 | 句:有 M01 | 标:缺 无原页 | 其余:清');
  assert.equal(partial.status, 1);
  assert.match(partial.stdout, /部分完成：P02 标/);
});

const runChecked = (t, agent, options = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'inkmoss-reviewed-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const source = join(dir, 'source.txt');
  const request = join(dir, 'request.txt');
  const output = join(dir, 'out');
  writeFileSync(source, options.sourceText ?? 'P01 The survey suggests a difference.\n');
  writeFileSync(request, options.requestText ?? 'Review only.');
  const topicArgs = options.topicList === null ? [] : [options.topicList ?? '句'];
  const result = spawnSync(process.execPath,
    [fileURLToPath(new URL('./run-checked-review.mjs', import.meta.url)), source, request, output, ...topicArgs,
      '--', process.execPath, '-e', agent],
    { encoding: 'utf8', timeout: 10000 });
  return { result, read: name => readFileSync(join(output, name), 'utf8') };
};
const goodTable = '| 段 | 句 | 锚点或说明 |\n|---|---|---|\n| P01 | 清 | |';
const publicBody = '## 句式\n\n已读原段，未见问题。';
const asCandidate = table => publicBody + '\n\n<!-- inkmoss-coverage -->\n' + table;

test('external review rejects a standalone paragraph ID instead of swallowing the next paragraph', t => {
  const { result, read } = runChecked(t, 'throw new Error("Agent must not run");', {
    sourceText: 'P01\nP02 First paragraph.\nP03 Last paragraph.\n',
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /段号与正文须在同一行/);
  assert.throws(() => read('candidate-1.md'), { code: 'ENOENT' });
  assert.throws(() => read('report.md'), { code: 'ENOENT' });
});

test('external review keeps continuation lines within their numbered paragraph', t => {
  const { result, read } = runChecked(t, `
    const prompt = require('fs').readFileSync(0, 'utf8');
    if (!prompt.includes('按段号 P01, P02 逐段一行')) process.exit(3);
    console.log(${JSON.stringify(asCandidate('P01 | 其余:清\nP02 | 其余:清'))});
  `, { sourceText: 'P01 First sentence.\nContinuation of the same paragraph.\n\nP02 Last paragraph.\n' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(read('check-1.txt'), /2 段 × 1 专题/);
});

test('external review uses the explicit topic argument and preserves the default compatibility order', t => {
  const explicit = runChecked(t, `
    const prompt = require('fs').readFileSync(0, 'utf8');
    if (!prompt.includes('记录用的简称：标。')) process.exit(3);
    console.log(${JSON.stringify(asCandidate('P01 | 其余:清'))});
  `, { topicList: '标', requestText: '只审标点。' });
  assert.equal(explicit.result.status, 0, explicit.result.stderr);
  assert.match(explicit.read('coverage.md'), /未见问题：标点/);
  assert.doesNotMatch(explicit.read('coverage.md'), /句式/);
  const all = runChecked(t, `
    const prompt = require('fs').readFileSync(0, 'utf8');
    if (!prompt.includes('记录用的简称：句、防、册、列、喻、标、法、造、套、向、释。')) process.exit(3);
    console.log(${JSON.stringify(asCandidate('P01 | 其余:清'))});
  `, { topicList: null });
  assert.equal(all.result.status, 0, all.result.stderr);
  assert.match(all.read('check-1.txt'), /1 段 × 11 专题/);
});

test('external review gate retries with the actual validation error before publishing', t => {
  const combined = goodTable + '\n\n' + asCandidate(goodTable);
  const { result, read } = runChecked(t, `
    const prompt = require('fs').readFileSync(0, 'utf8');
    console.log(prompt.includes('主报告含覆盖矩阵') ? ${JSON.stringify(asCandidate(goodTable))} : ${JSON.stringify(combined)});
  `);
  assert.equal(result.status, 0, result.stderr);
  assert.match(read('check-1.txt'), /主报告含覆盖矩阵/);
  assert.match(read('check-2.txt'), /1 段 × 1 专题/);
  assert.ok(read('report.md').startsWith(publicBody));
  assert.match(read('report.md'), /\]\(coverage\.md\)/);
  assert.doesNotMatch(read('report.md'), /\|\s*P01|inkmoss-coverage/);
  assert.match(read('coverage.md'), /P01.*未见问题：句式/);
  assert.doesNotMatch(read('coverage.md'), /\|\s*P01/);
});

test('external review gate leaves no accepted report after two failed attempts', t => {
  const { result, read } = runChecked(t, 'require("fs").readFileSync(0); console.log("No table")');
  assert.equal(result.status, 2);
  assert.match(result.stderr, /两次不通过/);
  assert.match(read('candidate-2.md'), /No table/);
  assert.throws(() => read('report.md'), { code: 'ENOENT' });
  assert.throws(() => read('coverage.md'), { code: 'ENOENT' });
});

test('external review gate labels disclosed gaps as partial', t => {
  const partial = goodTable.replace('清 | |', '缺 | 句：缺页 |');
  const { result, read } = runChecked(t, `require("fs").readFileSync(0); console.log(${JSON.stringify(asCandidate(partial))})`);
  assert.equal(result.status, 1, result.stderr);
  assert.match(read('report.md'), /^> 部分完成：P01 句/);
  assert.match(read('coverage.md'), /P01.*未核：句式\n  - 句式：缺页/);
  assert.throws(() => read('candidate-2.md'), { code: 'ENOENT' });
});

test('external review asks for compact coverage and expands it for the separate reader record', t => {
  const { result, read } = runChecked(t, `
    const prompt = require('fs').readFileSync(0, 'utf8');
    if (!prompt.includes('P01 | 其余:清') || prompt.includes('表头逐字使用')) process.exit(3);
    console.log(${JSON.stringify(asCandidate('P01 | 句:缺 缺页'))});
  `);
  assert.equal(result.status, 1, result.stderr);
  assert.match(read('report.md'), /^> 部分完成：P01 句/);
  assert.match(read('coverage.md'), /P01.*未核：句式\n  - 句式：缺页/);
  assert.doesNotMatch(read('report.md'), /inkmoss-coverage|P01 \|/);
});

const fullReview = () => {
  const packet = sample();
  route(packet, 'A');
  const units = [
    { id: 'C01.P01', surfaces: ['body'], topics: ['arrangement'] },
    { id: 'C01.P02', surfaces: ['body'], topics: ['arrangement'] },
    { id: 'C02.P01', surfaces: ['body', 'layout'], topics: ['arrangement'] },
  ];
  const identity = { requestId: 'review-1', revision: 'document-2' };
  packet.expected.fullAudit = true;
  packet.expected.auditTopicIds = ['arrangement'];
  packet.expected.fullAuditPlan = { ...identity, units };
  packet.activation.refs.push('full-review', 'topics');
  packet.response = { mode: 'A', coverage: 'full', sections: ['conclusion', 'findings'],
    conclusion: '检查第 1、2 章各段', findings: '第二章有一处排列误导', proposals: [{
      id: 'M01', location: 'C02.P01', excerpt: '核查顺序', diagnosis: '两列无对应',
      suggestion: '分别加标题', preserve: '各自顺序',
    }] };
  packet.reviewTrace = { ...identity, events: [
    { stage: 'plan' },
    ...units.flatMap(unit => [
      { stage: 'read', unit: unit.id, surfaces: Object.fromEntries(unit.surfaces.map(s =>
        [s, { state: 'read', evidence: `receipt:${unit.id}:${s}` }])) },
      { stage: 'inspect', unit: unit.id, topics: Object.fromEntries(unit.topics.map(t => [t, { state: 'clear' }])) },
    ]),
    { stage: 'verify', items: [{ id: 'M01', state: 'confirmed',
      evidence: [{ unit: 'C02.P01', surface: 'layout', anchor: '左列提示和右列表格' }] }] },
  ] };
  packet.reviewTrace.events[6].topics.arrangement = { state: 'found', anchor: '左右两列' };
  return packet;
};

test('valid full review reaches preflight pass with two chapters and three distinct paragraphs', () => {
  const packet = fullReview();
  assert.equal(validateOutput(packet).status, 'pass');
  assert.equal(validateOutput(packet).activationAssurance, 'caller-asserted');
});

test('a proposal cannot be verified only from paragraphs recorded clear', () => {
  const packet = fullReview();
  packet.reviewTrace.events[6].topics.arrangement = { state: 'clear' };
  assert(has(validateOutput(packet), 'full-review-finding-unverified'));
  packet.reviewTrace.events[6].topics.arrangement = { state: 'found', anchor: '左右两列' };
  packet.reviewTrace.events.at(-1).items[0].evidence = [
    { unit: 'C01.P01', surface: 'body', anchor: '仅为上下文' },
  ];
  assert(has(validateOutput(packet), 'full-review-finding-unverified'));
});

test('a proposal may cite clear context paragraphs alongside a paragraph with a finding', () => {
  const packet = fullReview();
  packet.reviewTrace.events.at(-1).items[0].evidence.unshift(
    { unit: 'C01.P01', surface: 'body', anchor: '上文交代背景' }
  );
  assert.equal(validateOutput(packet).status, 'pass');
});

test('entry loaded and full coverage labels cannot substitute for a full review trace', () => {
  const packet = fullReview();
  packet.response.reviewTrace = packet.reviewTrace;
  delete packet.reviewTrace;
  assert(has(validateOutput(packet), 'full-review-trace-unverified'));
});

test('skipping the second paragraph cannot pass with both chapters accounted for', () => {
  const packet = fullReview();
  packet.reviewTrace.events.splice(3, 2);
  assert(has(validateOutput(packet), 'full-review-stage-order'));
});

test('cannot review paragraphs out of sequence or verify findings early', () => {
  const packet = fullReview();
  const events = packet.reviewTrace.events;
  events.splice(1, 4, ...events.slice(3, 5), ...events.slice(1, 3));
  assert(has(validateOutput(packet), 'full-review-stage-order'));
  events.splice(1, 0, events.pop());
  assert(has(validateOutput(packet), 'full-review-stage-order'));
});

test('unlisted topics and missing per-paragraph dispositions fail preflight', () => {
  const packet = fullReview();
  packet.reviewTrace.events[4].topics = {};
  assert(has(validateOutput(packet), 'full-review-unit-incomplete'));
  packet.expected.fullAuditPlan.units[1].topics = ['other'];
  assert(has(validateOutput(packet), 'full-review-plan-invalid'));
});

test('default full review cannot silently narrow the full topic registry', () => {
  const packet = fullReview();
  delete packet.expected.auditTopicIds;
  assert(has(validateOutput(packet), 'full-review-plan-invalid'));
});

test('a missing layout blocks full coverage but permits a disclosed partial audit', () => {
  const packet = fullReview();
  packet.reviewTrace.events[5].surfaces.layout = { state: 'unread', reason: 'No render' };
  packet.reviewTrace.events[6].topics.arrangement = { state: 'unchecked', reason: 'No render' };
  assert(has(validateOutput(packet), 'full-review-coverage-mismatch'));
  assert(has(validateOutput(packet), 'full-review-finding-unverified'));
  packet.expected.coverage = packet.activation.coverage = packet.response.coverage = 'partial';
  packet.response.sections.push('note');
  packet.response.limited = true;
  packet.response.note = '第二章第一段未核图版与排列。';
  packet.response.auditGaps = [['C02.P01', 'surface', 'layout'], ['C02.P01', 'topic', 'arrangement']];
  packet.response.proposals = [];
  packet.reviewTrace.events.at(-1).items = [];
  assert.equal(validateOutput(packet).status, 'review');
  packet.response.auditGaps[1] = packet.response.auditGaps[0];
  assert(has(validateOutput(packet), 'full-review-gaps-undisclosed'));
});

test('verified findings must belong to the same review request and revision', () => {
  const packet = fullReview();
  packet.reviewTrace.revision = 'document-1';
  assert(has(validateOutput(packet), 'full-review-trace-unverified'));
  packet.reviewTrace.revision = 'document-2';
  packet.reviewTrace.events.at(-1).items = [null];
  assert(has(validateOutput(packet), 'full-review-finding-unverified'));
});

test('a total audit can be clean but must still record the final verification stage', () => {
  const packet = fullReview();
  packet.response.proposals = [];
  packet.response.findings = '无需修改';
  packet.reviewTrace.events[6].topics.arrangement = { state: 'clear' };
  packet.reviewTrace.events.at(-1).items = [];
  assert.equal(validateOutput(packet).status, 'pass');
  packet.reviewTrace.events.pop();
  assert(has(validateOutput(packet), 'full-review-stage-order'));
});
const selectedPacket = () => {
  const packet = sample();
  route(packet, 'D');
  Object.assign(packet.expected, { selectedIds: ['M02'], documentId: 'doc', sourceRevision: '17', proposalRecordId: 'proposals-1' });
  packet.response.selectedIds = ['M02'];
  const before = '需要强调的是，';
  const proposal = { id: 'M02', start: 0, end: before.length, before, replacement: '', preserve: '原句的离线限制、情态和未测试状态' };
  packet.proposalRecord = { recordId: 'proposals-1', documentId: 'doc', sourceRevision: '17', sourceDigest: textDigest(packet.source), reportShown: true, userSelectedIds: ['M02'], proposals: [proposal] };
  proposal.proposalDigest = proposalDigest(proposal, packet.proposalRecord);
  packet.selection = [{ ...proposal }];
  return packet;
};
const addWrite = (packet, mode = packet.expected.mode) => {
  route(packet, mode);
  if (!packet.activation.refs.includes('write-back')) packet.activation.refs.push('write-back');
  packet.response.sections.push('application');
  packet.response.application = { status: 'not-applied', documentId: 'doc', reason: 'preflight' };
  packet.write = { approved: { explicit: true, documentId: 'doc', revision: packet.expected.sourceRevision ?? '1', start: 0, end: packet.source.length }, current: { documentId: 'doc', revision: packet.expected.sourceRevision ?? '1' }, reportShown: true };
  return packet;
};

test('accepts a valid draft and blocks loss of a substantive qualifier', () => {
  const packet = sample();
  assert.equal(validateOutput(packet).status, 'pass');
  packet.response.draft = '离线样本提示延迟缩短，线上尚未测试。';
  assert(has(validateOutput(packet), 'protected-anchor-changed'));
});

test('a remaining style phrase needs review without implying a protection failure', () => {
  const packet = sample();
  packet.response.draft = packet.source;
  assert.deepEqual(validateOutput(packet).issues.map(i => [i.severity, i.code]), [['soft', 'style-anchor-remains']]);
});

test('caller activation, version, and coverage cannot be replaced by a model claim', () => {
  const packet = sample();
  packet.response.activation = packet.activation;
  const activation = packet.activation;
  delete packet.activation;
  assert(has(validateOutput(packet), 'activation-unverified'));
  packet.activation = activation;
  packet.activation.scope = 'different-selection';
  assert(has(validateOutput(packet), 'activation-mismatch'));
  packet.activation.version = 'old';
  assert(has(validateOutput(packet), 'activation-unverified'));
});

test('unknown rules, cases and loaded references fail instead of bypassing the reference gate', () => {
  for (const id of ['B99', 'A01-z', 'B02-a']) {
    const packet = sample();
    packet.expected.ruleIds = [id];
    packet.activation.refs = [];
    assert(has(validateOutput(packet), 'expected-invalid'), id);
  }
  const packet = sample();
  packet.activation.refs.push('casebook-typo');
  assert(has(validateOutput(packet), 'activation-unverified'));
});

test('active cases and retired aliases retain the active rule reference requirements', () => {
  const packet = sample();
  packet.activation.refs = [];
  packet.expected.ruleIds = ['A01-d'];
  assert.equal(validateOutput(packet).status, 'pass');
  for (const id of ['B01', 'B01-e', 'B02']) {
    packet.expected.ruleIds = [id];
    assert(has(validateOutput(packet), 'required-reference-missing'), id);
    packet.activation.refs = ['casebook'];
    assert.equal(validateOutput(packet).status, 'pass', id);
    packet.activation.refs = [];
  }
});

test('unassessed semantic risk requires the same casebook loading as explicit risk', () => {
  const packet = sample();
  packet.activation.refs = [];
  assert.equal(validateOutput(packet).status, 'pass');
  delete packet.expected.semanticRisk;
  assert(has(validateOutput(packet), 'required-reference-missing'));
  packet.expected.semanticRisk = true;
  assert(has(validateOutput(packet), 'required-reference-missing'));
});

test('a missing required reference allows only disclosed limited review', () => {
  const packet = sample();
  route(packet, 'C');
  packet.activation.refs = [];
  packet.response = { mode: 'C', coverage: 'full', sections: ['conclusion', 'findings', 'note'], conclusion: '只审能确定的部分。', findings: '原样保留。', proposals: [], limited: true, note: '参考例库不可读。' };
  assert.equal(validateOutput(packet).status, 'review');
  packet.expected.strength = packet.activation.strength = 'deep';
  assert(has(validateOutput(packet), 'limited-action-forbidden'));
});

test('rejects audit drafts and findings presented before the conclusion', () => {
  const packet = sample();
  route(packet, 'A');
  assert(has(validateOutput(packet), 'output-contract'));
  packet.response = { mode: 'A', coverage: 'full', sections: ['findings', 'conclusion'], conclusion: '范围 P01', findings: '局部意见', proposals: [] };
  assert(has(validateOutput(packet), 'output-contract'));
  packet.response.sections.reverse();
  assert.equal(validateOutput(packet).status, 'pass');
});

test('an accepted D proposal cannot be swapped for a different one', () => {
  const packet = selectedPacket();
  packet.response.selectedIds = ['M01'];
  assert(has(validateOutput(packet), 'selection-mismatch'));
  packet.response.selectedIds = ['M02'];
  assert.equal(validateOutput(packet).status, 'pass');
  packet.response.draft += '另有改动。';
  assert(has(validateOutput(packet), 'selection-outside-approved-edits'));
});

test('scoped write blocks stale and out-of-scope changes even when body checks pass', () => {
  const packet = sample();
  packet.activation.refs.push('write-back');
  packet.response.sections.push('application');
  const original = packet.source;
  const draft = packet.response.draft;
  packet.source = 'Before\n' + original + '\nAfter';
  packet.response.draft = 'Before\n' + draft + '\nAfter';
  packet.write = { approved: { explicit: true, documentId: 'editor-opaque-id', revision: '12', start: 7, end: 7 + original.length }, current: { documentId: 'editor-opaque-id', revision: '12' } };
  packet.response.application = { status: 'not-applied', documentId: 'editor-opaque-id', reason: 'preflight' };
  assert.equal(validateOutput(packet).status, 'pass');
  packet.write.current.unsaved = true;
  assert(has(validateOutput(packet), 'write-authorization-or-version'));
  delete packet.write.current.unsaved;
  packet.response.draft += '!';
  assert(has(validateOutput(packet), 'write-outside-scope'));
});

test('C write requires the host to have shown a valid prior report', () => {
  const packet = sample();
  route(packet, 'C');
  packet.activation.refs.push('write-back');
  Object.assign(packet.response, { sections: ['conclusion', 'findings', 'draft', 'application'], conclusion: '结果有适用边界。', findings: '保留实质限定。', proposals: [] });
  packet.write = { approved: { explicit: true, documentId: 'doc', revision: '1', start: 0, end: packet.source.length }, current: { documentId: 'doc', revision: '1' }, reportShown: false };
  packet.response.application = { status: 'not-applied', documentId: 'doc', reason: 'preflight' };
  assert(has(validateOutput(packet), 'report-not-shown'));
  packet.write.reportShown = true;
  assert.equal(validateOutput(packet).status, 'pass');
});

test('format literals and zero-edit bodies are preserved as complete strings', () => {
  const packet = sample();
  const block = '```js\nrun();\n```';
  const address = 'https://example.com/a:b?q=x';
  packet.source = '[文档](' + address + ')\n\n' + block;
  packet.checks = { mustPreserve: [address, block], exact: true };
  packet.response.draft = packet.source;
  assert.equal(validateOutput(packet).status, 'pass');
  packet.response.draft = packet.source.replace('run()', 'stop()');
  assert(has(validateOutput(packet), 'protected-anchor-changed'));
  assert(has(validateOutput(packet), 'zero-edit-violated'));
});

test('preflight requires an explicit not-applied result and cannot certify a completed write', () => {
  const packet = addWrite(sample());
  assert.equal(validateOutput(packet).status, 'pass');
  delete packet.response.application;
  assert(has(validateOutput(packet), 'application-preflight-invalid'));
  for (const status of ['applied', 'unknown', 'not-applied']) {
    packet.response.application = { status, documentId: 'wrong-document', reason: 'preflight' };
    assert(has(validateOutput(packet), 'application-preflight-invalid'));
  }
  packet.response.application = { status: 'applied', documentId: 'doc', reason: 'preflight' };
  assert(has(validateOutput(packet), 'application-preflight-invalid'));
});

test('D rejects a replacement changed after display, missing display, and an old source', () => {
  const packet = selectedPacket();
  const saved = structuredClone(packet);
  packet.selection[0].replacement = '注意，';
  packet.response.draft = '注意，' + packet.response.draft;
  assert(has(validateOutput(packet), 'selected-proposal-changed'));
  const undisplayed = structuredClone(saved);
  undisplayed.proposalRecord.reportShown = false;
  assert(has(validateOutput(undisplayed), 'proposal-record-unverified'));
  const missing = structuredClone(saved);
  delete missing.proposalRecord;
  assert(has(validateOutput(missing), 'proposal-record-unverified'));
  const stale = structuredClone(saved);
  stale.source += '新增内容';
  assert(has(validateOutput(stale), 'proposal-record-unverified'));
  const editedRecord = structuredClone(saved);
  editedRecord.proposalRecord.proposals[0].preserve = 'different';
  assert(has(validateOutput(editedRecord), 'selected-proposal-changed'));
});

test('D write also requires visible report and a matching proposal revision', () => {
  const packet = addWrite(selectedPacket());
  assert.equal(validateOutput(packet).status, 'pass');
  packet.write.reportShown = false;
  assert(has(validateOutput(packet), 'report-not-shown'));
  packet.write.reportShown = true;
  packet.write.current.revision = packet.write.approved.revision = '18';
  assert(has(validateOutput(packet), 'proposal-write-mismatch'));
});

test('moving a qualifier passes literal checks but is review-only and cannot be written', () => {
  const packet = sample();
  packet.expected.semanticRisk = true;
  packet.response.draft = '离线样本提示延迟缩短。线上尚未测试，可能还有其他影响。';
  const result = validateOutput(packet);
  assert.equal(result.status, 'review');
  assert(!has(result, 'protected-anchor-changed'));
  addWrite(packet);
  assert.equal(validateOutput(packet).status, 'blocked');
  assert(has(validateOutput(packet), 'semantic-review-required'));
});

test('semantic review is bound to both texts; absent risk assessment is conservative', () => {
  const packet = addWrite(sample());
  delete packet.expected.semanticRisk;
  assert(has(validateOutput(packet), 'semantic-review-required'));
  packet.semanticReview = { kind: 'human', reviewer: 'test-reviewer', evidence: 'synthetic-only', sourceDigest: textDigest(packet.source), draftDigest: textDigest(packet.response.draft) };
  assert.equal(validateOutput(packet).status, 'pass');
  packet.response.draft += '另有结论。';
  assert(has(validateOutput(packet), 'semantic-review-invalid'));
  packet.semanticReview.kind = 'model-self-report';
  assert(has(validateOutput(packet), 'semantic-review-invalid'));
});

const repeatedPacket = (ids = ['M02']) => {
  const packet = selectedPacket();
  const before = '需要说明的是，';
  packet.source = '📌' + before + '甲段。\n\n' + before + '乙段。';
  packet.checks = {};
  packet.expected.selectedIds = ids;
  packet.response.selectedIds = ids;
  const record = packet.proposalRecord;
  record.sourceDigest = textDigest(packet.source);
  record.userSelectedIds = ids;
  record.proposals = [packet.source.indexOf(before), packet.source.lastIndexOf(before)].map((start, i) => ({
    id: `M0${i + 1}`, start, end: start + before.length, before, replacement: '', preserve: '段落正文与未选中的另一处前缀',
  }));
  for (const proposal of record.proposals) proposal.proposalDigest = proposalDigest(proposal, record);
  packet.selection = record.proposals.filter(p => ids.includes(p.id)).map(p => ({ ...p }));
  let draft = packet.source;
  for (const edit of [...packet.selection].sort((a, b) => b.start - a.start)) {
    draft = draft.slice(0, edit.start) + edit.replacement + draft.slice(edit.end);
  }
  packet.response.draft = draft;
  return packet;
};

test('duplicate literals bind to the selected UTF-16 range after an astral character', () => {
  const packet = repeatedPacket();
  assert.equal(packet.proposalRecord.proposals[0].start, 2);
  assert.equal(validateOutput(packet).status, 'pass');
  const wrongOccurrence = structuredClone(packet);
  wrongOccurrence.response.draft = packet.source.replace('需要说明的是，', '');
  assert(has(validateOutput(wrongOccurrence), 'selection-outside-approved-edits'));
  const wrongOffset = structuredClone(packet);
  wrongOffset.selection[0].start -= 1;
  wrongOffset.selection[0].end -= 1;
  assert(has(validateOutput(wrongOffset), 'selection-anchor-unverified'));
});

test('one stale selected proposal blocks the whole snapshot although another still matches', () => {
  const packet = repeatedPacket(['M01', 'M02']);
  assert.equal(validateOutput(packet).status, 'pass');
  packet.source = packet.source.replace('需要说明的是，甲段。', '作者已改写第一段。');
  const second = packet.proposalRecord.proposals[1];
  assert(packet.source.includes(second.before + '乙段。'));
  const stale = validateOutput(packet);
  assert.equal(stale.status, 'blocked');
  assert(has(stale, 'proposal-record-unverified'));
  // Silently dropping M01 is also invalid: the actual displayed selection is unchanged.
  packet.expected.selectedIds = packet.response.selectedIds = ['M02'];
  packet.selection = [{ ...second, start: packet.source.lastIndexOf(second.before), end: packet.source.lastIndexOf(second.before) + second.before.length }];
  packet.response.draft = packet.source.slice(0, packet.selection[0].start) + packet.source.slice(packet.selection[0].end);
  assert(has(validateOutput(packet), 'proposal-record-unverified'));
});
