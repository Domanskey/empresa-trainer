import { h } from '../util.js';
import { exportData, importData, savePack, removePack, loadPack, reset } from '../storage.js';

export default function settings(root) {
  const msg = h('p', { class: 'msg', role: 'status' });
  const say = (t, bad) => { msg.textContent = t; msg.className = 'msg ' + (bad ? 'bad' : 'good'); };
  const fileInput = (label, handler) => {
    const input = h('input', { type: 'file', accept: '.json,application/json', onchange: async () => {
      const f = input.files[0];
      if (!f) return;
      try { say(handler(await f.text())); } catch (e) { say(e.message, true); }
      input.value = '';
    } });
    return h('label', { class: 'file' }, h('span', {}, label), input);
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
    const a = h('a', { href: url, download: 'empresa-progress.json' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  root.replaceChildren(
    h('h1', {}, 'Backup and question pack'),
    msg,
    h('section', { class: 'card' },
      h('h2', {}, 'Progress'),
      h('p', {}, 'Progress is stored in this browser. Export it to move between laptop and phone.'),
      h('button', { type: 'button', class: 'btn primary', onclick: download }, 'Export progress'),
      fileInput('Import progress', t => { importData(t); return 'Progress imported.'; }),
    ),
    h('section', { class: 'card' },
      h('h2', {}, 'Question pack'),
      h('p', {}, 'Original past exam questions are not published. Load your private file (private/past.json) here; it stays in this browser.'),
      fileInput('Import question pack', t => `${savePack(JSON.parse(t))} questions imported.`),
      h('p', { class: 'muted' }, `${loadPack().length} imported questions in this browser.`),
      h('button', { type: 'button', class: 'btn', onclick: () => { removePack(); settings(root); } }, 'Remove pack'),
    ),
    h('section', { class: 'card' },
      h('h2', {}, 'Reset'),
      h('button', { type: 'button', class: 'btn danger', onclick: () => { if (confirm('Delete all progress in this browser?')) { reset(); say('Progress deleted.'); } } }, 'Delete progress'),
    ),
  );
}
