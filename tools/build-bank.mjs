// Builds content/questions.json from tools/bank-*.mjs. The stored position of the right answer is
// rotated here; the app also shuffles on every showing.
import { writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const dir = new URL('.', import.meta.url);
const PARCIAL_1 = new Set(['company', 'financing', 'accounts', 'ratios', 'investment', 'organisation', 'market']);
const out = [];
for (const file of readdirSync(dir).filter(f => /^bank-.*\.mjs$/.test(f)).sort()) {
  const { default: rows } = await import(new URL(file, dir));
  for (const [topic, source, question, opts, why] of rows) {
    const h = createHash('sha1').update(question).digest();
    const shift = h[0] % opts.length;
    const rot = a => a.map((_, i) => a[(i - shift + a.length) % a.length]);
    out.push({
      id: `${topic.slice(0, 4)}-${h.toString('hex').slice(0, 8)}`,
      parcial: PARCIAL_1.has(topic) ? 1 : 2, topic, type: 'mcq', question,
      options: rot(opts), correct: shift, why: rot(why),
      source: source ? `Tests the same point as ${source}` : 'Written for this site; no official key',
      verified: !!source,
    });
  }
}
writeFileSync(new URL('../content/questions.json', dir), '[\n' + out.map(q => JSON.stringify(q)).join(',\n') + '\n]\n');
console.log(out.length, 'questions');
