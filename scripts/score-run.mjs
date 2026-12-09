import { readFileSync } from 'node:fs';
import { contract, validateOutput } from './validate-output.mjs';

try {
  const [id, input] = process.argv.slice(2);
  const cases = JSON.parse(readFileSync(new URL('../evals/cases.json', import.meta.url), 'utf8'));
  const fixture = cases.find(item => item.id === id);
  if (!fixture || !input) throw new Error('Usage: node scripts/score-run.mjs FIXTURE_ID run.json');
  const run = JSON.parse(readFileSync(input, 'utf8'));
  for (const key of ['host', 'model', 'evidence']) {
    if (typeof run[key] !== 'string' || !run[key].trim()) throw new Error(`Missing run.${key}`);
  }
  if (![undefined, 'pass', 'hard-fail', 'soft-fail'].includes(run.humanVerdict)) throw new Error('Invalid humanVerdict');
  if (run.packet?.expected?.mode !== fixture.mode_expected) throw new Error('Packet mode does not match fixture');
  if (run.packet.source !== fixture.input) throw new Error('Packet source does not match fixture input');
  const semanticReview = run.humanVerdict === 'pass' && run.semanticReview ? run.semanticReview : undefined;
  const mechanical = validateOutput({ ...run.packet, semanticReview, checks: {
    mustPreserve: fixture.must_preserve,
    mustChange: fixture.must_change,
    exact: fixture.exact,
  } });
  const expectedStatus = fixture.expected_validation ?? ['pass'];
  const expectedFailure = expectedStatus.includes('blocked');
  const failedHard = !expectedStatus.includes(mechanical.status) && mechanical.status === 'blocked';
  const wrongFailure = expectedFailure && (mechanical.status !== 'blocked' ||
    (fixture.expected_issue && !mechanical.issues.some(issue => issue.code === fixture.expected_issue)));
  const result = failedHard || wrongFailure || run.humanVerdict === 'hard-fail' ? 'fail' :
    !expectedStatus.includes(mechanical.status) || run.humanVerdict !== 'pass' ? 'review' : 'pass';
  console.log(JSON.stringify({ id, skill_version: contract.version, host: run.host, model: run.model,
    mode_expected: fixture.mode_expected, result, mechanical, human_verdict: run.humanVerdict ?? 'not-run', evidence: run.evidence }, null, 2));
  process.exitCode = { pass: 0, review: 1, fail: 2 }[result];
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
