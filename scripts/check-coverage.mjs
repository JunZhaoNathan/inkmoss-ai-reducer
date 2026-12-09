import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const defaultTopics = '句,防,册,列,喻,标,法,造,套,向,释'.split(',');
const fields = line => line.trim().slice(1, -1).split('|').map(cell => cell.trim());
const tableLine = line => /^\s*\|.*\|\s*$/.test(line ?? '');
const fail = message => { throw new Error(message); };

export function compactToTable(coverage, topics) {
  const header = ['段', ...topics, '锚点或说明'];
  const row = cells => '| ' + cells.join(' | ') + ' |';
  const rows = coverage.trim().split(/\r?\n/).map((line, i) => {
    const [unit, ...parts] = line.trim().split('|').map(part => part.trim());
    if (!unit || !parts.length) fail('第 ' + (i + 1) + ' 行缺少段号或专题状态。');
    const states = new Map();
    const notes = [];
    let remainingClear = false;
    for (const [j, part] of parts.entries()) {
      if (/^其余[:：]\s*清$/.test(part)) {
        if (j !== parts.length - 1 || remainingClear) fail(unit + '：其余:清只能写在末尾一次。');
        remainingClear = true;
        continue;
      }
      const field = part.match(/^([^\s:：]+)[:：]\s*([有清免缺])(?:\s+(\S.*))?$/);
      if (!field) fail(unit + '：状态项无效：「' + part + '」。');
      const [, topic, state, note] = field;
      if (!topics.includes(topic) || states.has(topic)) fail(unit + '：额外或重复的专题「' + topic + '」。');
      if (state === '清' ? note : !note) fail(unit + ' ' + topic + '：清不写说明，有、免、缺须附锚点或原因。');
      states.set(topic, state);
      if (note) notes.push(topic + '：' + note.replace(/[；;]/g, '，'));
    }
    const missing = topics.filter(topic => !states.has(topic));
    if (missing.length && !remainingClear) fail(unit + '：专题未交代：' + missing.join('、') + '。');
    if (!missing.length && remainingClear) fail(unit + '：没有可归入「其余」的专题。');
    return row([unit, ...topics.map(topic => states.get(topic) ?? '清'), notes.join('；')]);
  });
  return [row(header), row(header.map(() => '---')), ...rows].join('\n');
}

function main() {
  const [unitList, reportPath, topicList] = process.argv.slice(2);
  const units = unitList?.split(',') ?? [];
  const topics = topicList?.split(',') ?? defaultTopics;
  const invalid = message => {
    console.error(message);
    process.exit(2);
  };
  if (!units.length || units.some(id => !id.trim() || /[|\n\r]/.test(id)) || new Set(units).size !== units.length ||
      !topics.length || topics.some(topic => !defaultTopics.includes(topic)) ||
      new Set(topics).size !== topics.length || !reportPath) {
    invalid('用法：node scripts/check-coverage.mjs <段号,段号> <报告路径或 -> [专题简称,专题简称]');
  }
  let report;
  try {
    report = readFileSync(reportPath === '-' ? 0 : reportPath, 'utf8');
    if (!report.split(/\r?\n/).some(line => tableLine(line) && fields(line)[0] === '段')) {
      const marker = '<!-- inkmoss-coverage -->';
      const parts = report.split(new RegExp('^' + marker + '\\s*$', 'm'));
      if (parts.length > 2) fail('覆盖记录分隔行重复。');
      report = compactToTable(parts.at(-1), topics);
    }
  } catch (error) {
    invalid(error.message);
  }
  const lines = report.split(/\r?\n/);
  const headers = lines.flatMap((line, i) =>
    tableLine(line) && fields(line)[0] === '段' && fields(line).at(-1) === '锚点或说明' ? [i] : []);
  if (headers.length !== 1) invalid('需要一张覆盖表，首列为「段」，末列为「锚点或说明」。');
  const [header] = headers;
  const expectedHeader = ['段', ...topics, '锚点或说明'];
  if (JSON.stringify(fields(lines[header])) !== JSON.stringify(expectedHeader)) invalid('专题列缺少、多出或乱序。');
  const separator = lines[header + 1];
  if (!tableLine(separator) || fields(separator).length !== expectedHeader.length ||
      !fields(separator).every(cell => /^:?-{3,}:?$/.test(cell))) invalid('覆盖表分隔行不完整。');
  const errors = [];
  const gaps = [];
  let index = 0;
  for (let i = header + 2; tableLine(lines[i]); i++, index++) {
    const [unit, ...cells] = fields(lines[i]);
    if (unit !== units[index]) errors.push(`第 ${index + 1} 行应为 ${units[index] ?? '无额外段'}，实际为 ${unit}。`);
    if (cells.length !== topics.length + 1) {
      errors.push(`${unit}：应有 ${topics.length} 个专题状态及一个说明格。`);
      continue;
    }
    const note = cells.at(-1);
    for (const [j, topic] of topics.entries()) {
      const state = cells[j];
      if (!['有', '清', '免', '缺'].includes(state)) errors.push(`${unit} ${topic}：状态为空或无效。`);
      if (['有', '免', '缺'].includes(state) && !note.split(/[；;]/).some(part =>
        new RegExp(`^\\s*${topic}[:：]\\s*\\S`).test(part))) {
        errors.push(`${unit} ${topic}：缺少「${topic}：…」锚点或原因。`);
      }
      if (state === '缺') gaps.push(`${unit} ${topic}`);
    }
  }
  if (index !== units.length) errors.push(`应有 ${units.length} 段，表中 ${index} 段。`);
  if (lines.slice(header + 2 + index).some(line => /^\s*\|/.test(line))) errors.push('覆盖表包含断行或额外数据行。');
  if (errors.length) invalid(errors.join('\n'));
  if (gaps.length) {
    console.log(`部分完成：${gaps.join('、')}。`);
    process.exitCode = 1;
  } else {
    console.log(`覆盖表结构通过：${units.length} 段 × ${topics.length} 专题。只校对记录格式，不证明已审或判断正确。`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
