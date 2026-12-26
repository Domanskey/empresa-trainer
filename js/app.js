import { h } from './util.js';
import { parseHash } from './router.js';

const PAGES = {
  home: ['Home', () => import('./pages/home.js')],
  topics: ['Topics', () => import('./pages/topics.js')],
  drill: ['Drill', () => import('./pages/drill.js')],
  problems: ['Problems', () => import('./pages/problems.js')],
  graphs: ['Graphs', () => import('./pages/graphs.js')],
  open: ['Open', () => import('./pages/open.js')],
  mock: ['Mock', () => import('./pages/mock.js')],
  notebook: ['Mistakes', () => import('./pages/notebook.js')],
  cheatsheet: ['Cheat sheet', () => import('./pages/cheatsheet.js')],
  glossary: ['Glossary', () => import('./pages/glossary.js')],
  data: ['Current data', () => import('./pages/data.js')],
  grades: ['Grades', () => import('./pages/grades.js')],
  settings: ['Backup', () => import('./pages/settings.js')],
};
const HIDDEN = {
  topic: () => import('./pages/topic.js'),
  problem: () => import('./pages/problem.js'),
};

const main = document.getElementById('main');
const nav = document.getElementById('nav');
nav.append(...Object.entries(PAGES).map(([id, [label]]) => h('a', { href: `#/${id}`, 'data-page': id }, label)));

let turn = 0;
async function route() {
  const { name, args } = parseHash(location.hash);
  const load = PAGES[name]?.[1] || HIDDEN[name] || PAGES.home[1];
  const mine = ++turn;
  const view = h('div', { class: 'view' });
  try {
    const mod = await load();
    if (mine !== turn) return;
    main.replaceChildren(view);
    await mod.default(view, args);
  } catch (e) {
    console.error(e);
    main.replaceChildren(h('p', { class: 'msg bad' }, 'Could not load this page: ' + e.message));
  }
  for (const a of nav.children) a.classList.toggle('active', a.dataset.page === name);
  nav.querySelector('.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
