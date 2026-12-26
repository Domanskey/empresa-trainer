import { loadPack } from './storage.js';

let cache;
export async function content() {
  if (!cache) {
    const get = async name => (await fetch(`content/${name}.json`)).json();
    const names = ['topics', 'questions', 'open', 'glossary', 'current-data'];
    const [topics, questions, open, glossary, current] = await Promise.all(names.map(get));
    cache = { topics, questions, open, glossary, current };
  }
  const pack = loadPack();
  return { ...cache, pack, all: [...cache.questions, ...pack] };
}
