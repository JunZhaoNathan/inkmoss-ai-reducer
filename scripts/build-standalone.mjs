import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8').trimEnd();
const references = ['write-back', 'casebook', 'workflows', 'execution', 'evidence-review', 'topics', 'full-review'];
const contract = JSON.parse(read('contract.json'));
const entry = read('SKILL.md');
const casebook = read('references/casebook.md');
const fixtures = JSON.parse(read('evals/cases.json'));
const routing = JSON.parse(read('evals/routing.json'));
const ids = [...casebook.matchAll(/^- \*\*([A-G]\d{2}-[a-z])\*\*/gm)].map(m => m[1]);
const ruleIds = new Set(ids.map(id => id.split('-')[0]));
assert.equal(ids.length, new Set(ids).size, 'Duplicate case ID');
assert.equal(ids.length, casebook.split('\n').filter(l => l.startsWith('- ') && l.includes('**留**')).length, 'Unnumbered case');
const research = read('references/github-research.md');
const inventory = [...research.matchAll(/^- `([A-G]\d{2}-[a-z])` /gm)].map(match => match[1]);
const inventoryHeading = research.match(/^## (\d+) 条新增案例$/m);
assert(inventoryHeading && inventory.length === Number(inventoryHeading[1]), 'Research inventory count differs');
assert.equal(inventory.length, new Set(inventory).size, 'Duplicate research inventory case');
for (const [, id] of research.matchAll(/`([A-G]\d{2}-[a-z])`/g)) assert(ids.includes(id), `Unknown research case: ${id}`);
assert(entry.includes(`name: ${contract.skill}\n`) && entry.includes(`version: "${contract.version}"`), 'Entry and contract version differ');
assert.deepEqual([...references].sort(), [...contract.referenceIds].sort(), 'Reference manifest differs');
const topicRows = read('references/topics.md').split('\n').filter(line => /^\| [^|]+ \| `[a-z-]+` \|/.test(line));
assert.deepEqual(topicRows.map(line => line.split('|')[2].trim().slice(1, -1)), contract.reviewTopics, 'Review topic manifest differs');
const mapped = topicRows.flatMap(line => [...line.split('|').at(-2).matchAll(/`([A-G]\d{2})`/g)].map(match => match[1]));
assert.equal(mapped.length, new Set(mapped).size, 'Rule has multiple primary topics');
assert.deepEqual([...mapped].sort(), [...ruleIds].sort(), 'Primary topics must map every active rule exactly once');
for (const base of ruleIds) {
  const suffixes = ids.filter(id => id.startsWith(base + '-')).map(id => id.at(-1)).sort();
  assert.deepEqual(suffixes, suffixes.map((_, i) => String.fromCharCode(97 + i)), `Missing case suffix for ${base}`);
}
for (const [old, next] of Object.entries(contract.retiredRules)) {
  assert(!ruleIds.has(old) && ids.includes(next), `Invalid retired rule ${old}`);
}
for (const group of 'ABCDEFG') {
  const assigned = [...ruleIds, ...Object.keys(contract.retiredRules)].filter(id => id.startsWith(group)).sort();
  assigned.forEach((id, i) => assert.equal(id, group + String(i + 1).padStart(2, '0'), 'Unrecorded rule gap'));
}
for (const id of contract.gatedRules) assert(ruleIds.has(id) && mapped.includes(id), `Unlisted gated rule ${id}`);
for (const file of ['SKILL.md', ...references.filter(id => id !== 'casebook').map(id => `references/${id}.md`)]) {
  for (const [, id] of read(file).matchAll(/\x60([A-G]\d{2}(?:-[a-z])?)\x60/g)) {
    assert(ids.includes(id) || ruleIds.has(id) || id in contract.retiredRules, `Bad rule reference in ${file}: ${id}`);
  }
}
assert.equal(new Set(fixtures.map(f => f.id)).size, fixtures.length, 'Duplicate fixture ID');
assert.equal(new Set(routing.map(f => f.id)).size, routing.length, 'Duplicate routing ID');
for (const fixture of routing) {
  const skills = new Set(fixture.visible_skills.map(s => s.name));
  assert(fixture.request && fixture.input && (fixture.expected_skill === null || skills.has(fixture.expected_skill)), `Invalid routing case: ${fixture.id}`);
}
for (const fixture of fixtures) {
  assert(['A', 'B', 'C', 'D'].includes(fixture.mode_expected) && typeof fixture.input === 'string' &&
    fixture.rule_cases.length && fixture.rule_cases.every(id => ids.includes(id)), `Invalid fixture: ${fixture.id}`);
  for (const anchor of [...fixture.must_preserve, ...fixture.must_change]) {
    assert(anchor && fixture.input.includes(anchor), `Unknown baseline anchor in ${fixture.id}: ${anchor}`);
  }
}
const args = process.argv.slice(2);
const verifyPath = args[0] === '--verify-portable' && args.length === 2 ? args[1] : null;
assert(args.length === 0 || (args.length === 1 && args[0] === '--check') || verifyPath,
  'Use --check or --verify-portable <file>');
const check = args.includes('--check') || Boolean(verifyPath);
function sync(path, content) {
  const file = new URL(path, root);
  if (check) assert.equal(readFileSync(file, 'utf8'), content, path + ' is out of date');
  else writeFileSync(file, content, 'utf8');
}

const links = [];
for (const [, title, group, body] of casebook.matchAll(/^(### ([A-G])\.[^\n]+)\n([\s\S]*?)(?=^### [A-G]\.\s|$(?![\s\S]))/gm)) {
  const slug = group.toLowerCase();
  const rules = [...new Set([...body.matchAll(/^- \*\*([A-G]\d{2})-[a-z]\*\*/gm)].map(match => match[1]))].sort();
  const sections = rules.map(rule => '## ' + rule + '\n\n' +
    body.split('\n').filter(line => line.startsWith('- **' + rule + '-')).join('\n'));
  const principle = body.split('\n').find(line => line.startsWith('**专项：**'));
  sync('references/cases/' + slug + '.md', [
    title.replace(/^###/, '#'), '<!-- 由完整例库生成；修改 casebook.md。 -->', principle, ...sections,
  ].filter(Boolean).join('\n\n') + '\n');
  links.push('[' + group + ' 分册](cases/' + slug + '.md)');
}
assert.equal(links.length, 7, 'Missing case volume');
const topics = read('references/topics.md');
const volumeBlock = /<!-- BEGIN CASE VOLUMES -->[\s\S]*?<!-- END CASE VOLUMES -->/;
assert(volumeBlock.test(topics), 'Missing case volume index');
sync('references/topics.md', topics.replace(volumeBlock, [
  '<!-- BEGIN CASE VOLUMES -->', '按规则首字母选读：' + links.join('、') + '。各规则在分册中有独立小节。',
  '<!-- END CASE VOLUMES -->',
].join('\n')) + '\n');

const portableRefs = ['topics', 'casebook', 'full-review', 'evidence-review'];
const routes = {
  'manual-tone': { '中文政策取舍': 'E01-j', '英文讨论': 'E01-i', '方法前的解释': 'E01-g', '实义动词': 'E02-a', '规程留原样': 'E04-d' },
  defensive: { '空辩解': 'D01-b', '未显著与样本边界': 'D01-g', '真实取舍': 'D01-h', '连环找补': 'D01-n', '跨段找补': 'D01-p', '同层缓冲去重': 'D03-a', '独立情态': 'D03-f', '文献归因': 'D10-f', '真实用途条款': 'D13-c', '不新增缓冲': 'D14-a' },
  sentence: { '假对比': 'B01-a', '真实对照': 'B01-k', '情态下的对照': 'B01-g', '先后与因果': 'B08-e', '条件歧义': 'B10-j' },
  arrangement: { '相邻小段合并': 'A01-d', '空三项': 'A05-b', '叙事短段': 'A01-b', '段尾拔高': 'A08-b' },
  figurative: { '原稿的套比喻': 'F01-a', '编辑意见里的套比喻': 'F01-e' },
  punctuation: { '分号串联': 'G01-a', '插话与停顿': 'G03-a', '逗号改变范围': 'G07-b' },
  grammar: { '限定词': 'B04-c', '多种读法': 'B09-a', '统计疑点不报': 'C07-f' },
  coinage: { '抽象拼词': 'C01-a' },
  'stock-words': { '高频词和术语': 'C02-a', '统计中的显著': 'C04-c', '括注': 'C09-a' },
  directive: { '替读者决定重点': 'D05-a', '尾随评价': 'D09-a' },
  overexplaining: { '重复开场': 'A02-f', '通讯的段内承接': 'A02-g', '英文评论保留推演': 'A02-h', '混合长段与过改反例': 'A02-i', '跨章复述': 'A09-c', '观察与推断范围': 'D08-e', '结果到实际用途的过渡': 'D08-g' },
};
const picks = [...new Set(Object.values(routes).flatMap(examples => Object.values(examples)))].sort();
const caseAnchor = id => 'example-' + id.toLowerCase();
const examples = picks.map(id => {
  const line = casebook.split('\n').find(row => row.startsWith('- **' + id + '**'));
  assert(line, 'Unknown portable example: ' + id);
  return '<a id="' + caseAnchor(id) + '"></a>\n\n' + line;
});
assert.deepEqual(Object.keys(routes), contract.reviewTopics, 'Portable topic routes differ from the manifest');
const portableTopics = topicRows.map((row, i) => {
  const [, title, , cue, , entries] = row.split('|').map(cell => cell.trim());
  const rules = [...entries.matchAll(/`([A-G]\d{2})`/g)].map(match => match[1]);
  const links = Object.entries(routes[contract.reviewTopics[i]]).map(([label, id]) => {
    assert(rules.includes(id.split('-')[0]) && picks.includes(id), 'Bad portable topic route: ' + title + ' → ' + id);
    return '[' + label + '](#' + caseAnchor(id) + ')';
  });
  assert(links.length, 'Missing portable example for ' + title);
  return '- **' + title + '**：' + cue + '。例：' + links.join('、') + '。';
});
const hostLine = entry.lastIndexOf('\n聊天交付替换稿。');
assert(hostLine > 0, 'Missing entry handoff boundary');
const installNotes = /<!-- BEGIN INSTALLED CASE GUIDANCE -->[\s\S]*?<!-- END INSTALLED CASE GUIDANCE -->/g;
assert.equal([...entry.matchAll(installNotes)].length, 1, 'Expected one installed-only guidance block');
const core = entry.slice(0, hostLine).trimEnd()
  .replace(installNotes, '按[专题清单](#topics)找[文内例选](#casebook)。用户点名的条目若不在本文，说明未读到该条，只按正文原则判断；例选不能当成完整例库。')
  .replace(/。查 [A-G]\d{2}(?:、[A-G]\d{2})*。(?= \|$)/gm, '。') +
  '\n\n本便携版通过聊天交付替换稿与意见。原位修改使用有写回能力的安装版。';
const anchorLinks = source => source.replace(/\((?:references\/)?([a-z-]+)\.md\)/g,
  (link, ref) => portableRefs.includes(ref) ? '(#' + ref + ')' : link);
const sectionTitles = {
  topics: '## 专题清单',
  casebook: '## 例选：改法与保留边界',
  'full-review': '## 全稿审查：逐段检查，逐条试用',
  'evidence-review': '## 上下文复核',
};
const embedded = portableRefs.map(id => {
  const body = id === 'casebook' ? examples.join('\n\n') :
    id === 'topics' ? portableTopics.join('\n') :
    read('references/' + id + '.md').replace(/<!-- BEGIN HOST TRACE -->[\s\S]*?<!-- END HOST TRACE -->/g, '').split('\n').slice(1).join('\n').trim();
  assert(body.trim(), 'Empty portable section: ' + id);
  return '<a id="' + id + '"></a>\n\n' + sectionTitles[id] + '\n\n' + body;
});
const sharing = '## 便携版用法\n\n将本文件与原稿分别提供给 AI，点名 Inkmoss Ai reducer，再指定交付模式。';
const end = '便携版正文结束 · ' + contract.version;
const output = anchorLinks([core, '<!-- Generated by scripts/build-standalone.mjs. -->', ...embedded, sharing, end].join('\n\n') + '\n');
function verifyPortable(document) {
  const lines = document.split('\n');
  let fence = null;
  const structure = lines.filter(line => {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
      return false;
    }
    if (marker) {
      fence = marker[1];
      return false;
    }
    return true;
  });
  assert(!fence, 'Unclosed portable code fence');
  const anchors = [...structure.join('\n').matchAll(/<a\s+id=["']([^"']+)["'][^>]*>/g)].map(match => match[1]);
  assert.equal(anchors.length, new Set(anchors).size, 'Duplicate portable anchor');
  assert.deepEqual(anchors, ['topics', 'casebook', ...picks.map(caseAnchor), 'full-review', 'evidence-review'],
    'Missing, unexpected or misordered portable anchors');
  const headings = ['范围与底线', '模式、力度与语言', '执行顺序', '表达问题速查', '审查与交付']
    .map(title => '## ' + title)
    .concat(Object.values(sectionTitles).slice(0, 3), '## 逐段记录', sectionTitles['evidence-review'], '## 便携版用法');
  assert.deepEqual(structure.filter(line => /^##? /.test(line)), ['# Inkmoss Ai reducer', ...headings],
    'Missing, duplicate or misordered portable sections');
  for (const [id, title] of Object.entries(sectionTitles)) {
    assert(document.includes('<a id="' + id + '"></a>\n\n' + title + '\n\n'), 'Misplaced portable section anchor: ' + id);
  }
  assert(document.endsWith('\n\n' + end + '\n') && lines.filter(line => line === end).length === 1,
    'Missing or repeated portable end mark');
  assert(!/\]\((?!https?:\/\/|#)[^)]+\)/.test(document), 'Portable skill contains a nonportable Markdown link');
  for (const [, anchor] of document.matchAll(/\]\(#([^)]+)\)/g)) assert(anchors.includes(anchor), 'Bad portable anchor: ' + anchor);
  const topicIndex = document.slice(document.indexOf(sectionTitles.topics), document.indexOf(sectionTitles.casebook));
  const linkedExamples = new Set([...topicIndex.matchAll(/\]\(#(example-[^)]+)\)/g)].map(match => match[1]));
  for (const id of picks) assert(linkedExamples.has(caseAnchor(id)), 'Portable example has no topic link: ' + id);
  const portableIds = new Set(picks.flatMap(id => [id, id.split('-')[0]]));
  for (const [id] of document.matchAll(/\b[A-G]\d{2}(?:-[a-z])?\b/g)) assert(portableIds.has(id), 'Unresolved portable rule: ' + id);
  assert(!/INSTALLED CASE GUIDANCE|关键参考不可读|相应分册/.test(document), 'Installed instructions leaked into portable');
  assert(Buffer.byteLength(document) <= 39000, 'Portable skill exceeded its size budget: ' + Buffer.byteLength(document));
}
verifyPortable(output);
if (verifyPath) {
  const copy = readFileSync(verifyPath, 'utf8');
  verifyPortable(copy);
  assert(copy === output, 'Portable content differs from the generated version');
}
sync('SKILL.standalone.md', output);
console.log(verifyPath ? 'Portable copy verified against the generated version.' :
  check ? 'Portable skill and case volumes match the source files.' : 'Generated portable skill and case volumes.');
