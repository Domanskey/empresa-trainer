import { writeFileSync, readdirSync } from 'node:fs';
const dir = new URL('.', import.meta.url);
const all = [];
for (const f of readdirSync(dir).filter(f => /^topics-.*\.mjs$/.test(f)).sort().reverse()) all.push(...(await import(new URL(f, dir))).default);
all.sort((a, b) => b.parcial - a.parcial);
writeFileSync(new URL('../content/topics.json', dir), JSON.stringify(all, null, 1) + '\n');
console.log(all.length, 'topics');
