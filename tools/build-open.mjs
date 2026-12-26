import { writeFileSync, readdirSync } from 'node:fs';
const dir = new URL('.', import.meta.url);
const all = [];
for (const f of readdirSync(dir).filter(f => /^open-.*\.mjs$/.test(f)).sort().reverse()) {
  for (const item of (await import(new URL(f, dir))).default) {
    all.push({ ...item, verified: false, source: item.source || 'Written for this site; model answer not from an official solution',
      parts: item.parts.map(([q, model, checklist, graph]) => ({ q, model, checklist, ...(graph || {}) })) });
  }
}
all.sort((a, b) => b.parcial - a.parcial);
writeFileSync(new URL('../content/open.json', dir), JSON.stringify(all, null, 1) + '\n');
console.log(all.length, 'open questions');
