const KEY = 'empresa-v1';
const PACK = 'empresa-pack-v1';

const memory = (() => {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
})();

let backend = memory;
try { if (globalThis.localStorage) backend = globalThis.localStorage; } catch { /* blocked storage */ }

export const useBackend = b => { backend = b; };

const blank = () => ({ version: 1, cards: {}, log: [], mocks: [], open: {}, problems: {}, grades: {}, updated: 0 });

function read(key, fallback) {
  try { return JSON.parse(backend.getItem(key)) ?? fallback; } catch { return fallback; }
}

export const load = () => ({ ...blank(), ...read(KEY, {}) });

export function save(state) {
  state.updated = Date.now();
  if (state.log.length > 3000) state.log = state.log.slice(-3000);
  try { backend.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function update(fn) {
  const s = load();
  fn(s);
  save(s);
  return s;
}

export const loadPack = () => read(PACK, []);

export function validatePack(data) {
  const list = Array.isArray(data) ? data : data?.questions;
  if (!Array.isArray(list)) throw new Error('This file is not a question pack.');
  const ok = list.filter(q => q && typeof q.id === 'string' && typeof q.question === 'string'
    && Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length);
  if (!ok.length) throw new Error('No usable questions found in this file.');
  return ok;
}

export function savePack(data) {
  const ok = validatePack(data);
  backend.setItem(PACK, JSON.stringify(ok));
  return ok.length;
}

export const removePack = () => backend.removeItem(PACK);

export const exportData = () => JSON.stringify({ app: 'empresa-trainer', state: load() }, null, 1);

export function importData(text) {
  const data = JSON.parse(text);
  if (data?.app !== 'empresa-trainer' || !data.state || typeof data.state.cards !== 'object') {
    throw new Error('This file is not a progress backup.');
  }
  save({ ...blank(), ...data.state });
}

export const reset = () => backend.removeItem(KEY);
