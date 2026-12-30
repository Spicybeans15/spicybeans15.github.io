import { Marked } from 'marked';
import markedKatex from 'marked-katex';
import DOMPurify from 'dompurify';
import { toParts } from './audio.js';
import { terrain, burst } from './terrain.js';
import { icon } from './icons.js';
import { openStage } from './stage.js';
import { boards } from './keep.js';
import { celebrate, confetti, pebble } from './mascot.js';
import { cover, hasCover, colorsOf } from './covers.js';
import { createFocus } from './focus.js';
import { organise, shareBook, testCard } from './organise.js';
import { readable } from './marker.js';
import { createAccount, legal } from './account.js';
import { prepLinks } from './prep.js';
import { cookieNotice, youtube } from './consent.js';
import { scene, greeting } from './scene.js';
import { gamesPage } from './games.js';
import { daily, study } from './daily.js';
import { library, paceSelect, readMore, restCard } from './library.js';
import { desk, drill } from './desk.js';
import { finder } from './find.js';
import { fitMath, medal, medalWall, money } from './extras.js';
import { planner, dueText } from './planner.js';
import { gym, suits } from './workout.js';
import { labs } from './labs.js';
import { lookPanel } from './looks.js';
import { another, teachBack, examPage, watchPage } from './practice.js';

const md = new Marked({ gfm: true });
md.use(markedKatex({ throwOnError: false, nonStandard: true }));
md.use(money);
// Raw HTML in AI or pasted text is shown as text, apart from line breaks.
md.use({ renderer: { html: ({ text }) => (/^<br\s*\/?>$/i.test(text.trim()) ? '<br>' : text.replace(/&/g, '&amp;').replace(/</g, '&lt;')) } });
const $ = (s) => document.querySelector(s);
const main = $('#main'), shelf = $('#shelf'), drawer = $('#drawer');
let status = {}, nb = null, leave = null, dirty = null, renderId = 0;
// guard() protects unsaved work from both in-app navigation and closing the tab.
function guard(isDirty, question) { dirty = isDirty; leave = () => !isDirty() || confirm(question); }
function unguard() { dirty = null; leave = null; }
// A slow job may finish after the student has moved on; only show its result where it belongs.
function adopt(data) { if (nb?.id !== data.id) return false; nb = data; return true; }

// ---------- small helpers ----------
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
async function api(method, url, body) {
  const raw = body instanceof FormData || body instanceof Blob;
  let r;
  try {
    r = await fetch('/api' + url, { method, body: raw ? body : body && JSON.stringify(body), headers: raw ? {} : { 'Content-Type': 'application/json' } });
  } catch { throw new Error('Cairn is not responding. Check that it is still running.'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'That did not work. Try again.');
  if (method !== 'GET' && !url.startsWith('/account')) lookForMedals();
  return data;
}
let toastTimer;
function toast(text) { $('#toast').textContent = text; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 7000); }
async function busy(button, label, fn) {
  const before = button.textContent;
  button.disabled = true; button.classList.add('busy'); button.textContent = label;
  try { return await fn(); } catch (e) { toast(e.message); } finally { button.disabled = false; button.classList.remove('busy'); button.textContent = before; }
}
const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function prose(text) {
  const el = h('div', { class: 'prose' });
  el.innerHTML = DOMPurify.sanitize(md.parse(text || ''), { FORBID_TAGS: ['style', 'form', 'input', 'img', 'iframe', 'video', 'audio'], FORBID_ATTR: ['id', 'name'] }); fitMath(el);
  el.querySelectorAll('a').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('.katex, code, a') && /\[\d+(?:\s*,\s*\d+)*\]/.test(walk.currentNode.data)) nodes.push(walk.currentNode);
  for (const node of nodes) {
    node.replaceWith(...node.data.split(/(\[\d+(?:\s*,\s*\d+)*\])/).flatMap((bit) => (/^\[\d/.test(bit) ? bit.match(/\d+/g).map((n) => cite(Number(n))) : [bit])));
  }
  return el;
}
function cite(n) {
  if (!n || !nb?.passages.some((p) => p.n === n)) return '';
  return h('button', { class: 'cite', type: 'button', 'aria-label': `Show source passage ${n}`, onclick: () => showPassage(n) }, String(n));
}
// Textbook passages are our own Markdown; everything else is shown exactly as it was approved.
const passageText = (p, s, lit) => h('div', { class: `passage wide${s.kind === 'textbook' ? ' md' : ''}${lit ? ' lit' : ''}`, 'data-n': p.n }, s.kind === 'textbook' ? prose(p.text) : p.text);
function showPassage(n) {
  const p = nb.passages.find((x) => x.n === n), s = nb.sources.find((x) => x.id === p.source_id);
  drawer.replaceChildren(h('div', { class: 'stack' },
    h('p', { class: 'soft' }, `Passage ${n} from ${s.name}`), passageText(p, s),
    h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { drawer.close(); go(`#/n/${nb.id}/sources/${s.id}/${n}`); } }, 'See it in context'), h('button', { class: 'btn', onclick: () => drawer.close() }, 'Close'))));
  drawer.showModal();
}
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });

function themeSwitch() {
  const name = () => (document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  const b = h('button', { class: 'theme', type: 'button', onclick: () => {
    const t = name(); document.documentElement.dataset.theme = t; localStorage.setItem('theme', t); dispatchEvent(new Event('themechange')); label();
  } });
  const label = () => b.replaceChildren(icon(name() === 'dark' ? 'moon' : 'sun'), `Switch to ${name()}`);
  label();
  return b;
}

// ---------- shelf ----------
let allFolders = [], newFolderOpen = false;
const shut = new Set(JSON.parse(localStorage.getItem('shut') || '[]'));
async function moveBook(id, folder) {
  try { await api('PATCH', `/notebooks/${id}`, { folder }); if (nb?.id === Number(id)) nb.folder_id = folder; await redrawBooks(); } catch (e) { toast(e.message); }
}
// The home page shows the same grouping as the shelf, so both redraw together.
async function redrawBooks() { const books = await drawShelf(); $('#books')?.replaceWith(bookGrid(books)); $('.banner .pick')?.remove(); if (nb && allFolders.length) $('.banner')?.append(folderPick()); if (nb) $('.banner .tags')?.replaceWith(tagLine(nb)); }
const tagLine = (b) => h('span', { class: 'tags' }, (b.tags ?? []).map((t) => h('span', { class: 'tag' }, t)));
let onlyTag = null;
function newFolder() {
  if (!newFolderOpen) return h('button', { class: 'theme quiet', type: 'button', onclick: () => { newFolderOpen = true; redrawBooks().then(() => $('#folder-name')?.focus()); } }, icon('folder'), 'New folder');
  const name = h('input', { type: 'text', id: 'folder-name', maxlength: 80, placeholder: 'Folder name', 'aria-label': 'Folder name' });
  const close = () => { newFolderOpen = false; redrawBooks(); };
  name.onkeydown = (e) => { if (e.key === 'Escape') close(); };
  return h('form', { class: 'new-folder', onsubmit: async (e) => { e.preventDefault(); if (!name.value.trim()) return close(); try { await api('POST', '/folders', { name: name.value }); close(); } catch (err) { toast(err.message); } } }, name, h('button', { class: 'theme', type: 'submit' }, 'Add'));
}
// Notebooks can be dragged onto a folder; the menu on each notebook page does the same without dragging.
function dropZone(el, folder) {
  el.addEventListener('dragover', (e) => { if (e.dataTransfer.types.some((t) => t === 'text/x-notebook' || t === 'text/x-board')) { e.preventDefault(); el.classList.add('over'); } });
  el.addEventListener('dragleave', (e) => { if (!el.contains(e.relatedTarget)) el.classList.remove('over'); });
  el.addEventListener('drop', (e) => { const id = e.dataTransfer.getData('text/x-notebook'), kept = e.dataTransfer.getData('text/x-board'); if (id || kept) { e.preventDefault(); e.stopPropagation(); el.classList.remove('over'); if (id) moveBook(id, folder); else wall.move(kept, folder); } });
  return el;
}
const draggable = (a, b, kind = 'text/x-notebook') => { a.draggable = true; a.addEventListener('dragstart', (e) => e.dataTransfer.setData(kind, String(b.id))); return a; };
// Kept whiteboards live in the same folders as notebooks.
const wall = boards({ h, api, toast, icon, dots, draggable, redraw: () => redrawBooks() });
const keepBoard = (draws, title) => wall.ask({ draws, title: title.slice(0, 80), source: nb?.title ?? '', folder: nb?.folder_id ?? null });

async function drawShelf() {
  const [books, folders] = await Promise.all([api('GET', '/notebooks'), api('GET', '/folders')]);
  allFolders = folders; await wall.load(folders).catch(() => {});
  shelf.replaceChildren(
    h('a', { class: 'brand', href: '#/' }, h('img', { src: 'icon.svg', alt: '' }), h('span', {}, 'Cairn')),
    // On a narrow screen the rest of the list waits behind this button.
    h('button', { class: 'new plain menu', type: 'button', 'aria-expanded': String(shelf.classList.contains('open')), onclick: (e) => e.currentTarget.setAttribute('aria-expanded', String(shelf.classList.toggle('open'))) }, icon('menu'), 'Menu'),
    h('a', { class: 'new plain home', href: '#/', 'aria-current': /^(#\/?)?$/.test(location.hash) && 'page' }, icon('home'), 'Home'),
    h('button', { class: 'new plain seek', type: 'button', onclick: () => search.open() }, icon('search'), h('span', {}, 'Search'), h('kbd', {}, 'Ctrl K')),
    h('a', { class: 'new', href: '#/new' }, icon('plus'), 'New notebook'),
    h('a', { class: 'new plain', href: '#/textbooks', 'aria-current': /^#\/(textbooks|paths)/.test(location.hash) && 'page' }, icon('book'), 'Textbooks'),
    h('a', { class: 'new plain', href: '#/desk', 'aria-current': location.hash.startsWith('#/desk') && 'page' }, icon('desk'), 'Reference desk'),
    h('a', { class: 'new plain', href: '#/planner', 'aria-current': location.hash === '#/planner' && 'page' }, icon('planner'), 'Planner'),
    h('a', { class: 'new plain', href: '#/practice', 'aria-current': location.hash.startsWith('#/practice') && 'page' }, icon('target'), 'Practice'),
    h('a', { class: 'new plain', href: '#/lab', 'aria-current': location.hash.startsWith('#/lab') && 'page' }, icon('lab'), 'Lab'),
    h('a', { class: 'new plain', href: '#/milestones', 'aria-current': location.hash === '#/milestones' && 'page' }, icon('medal'), 'Milestones'),
    h('div', { id: 'chip' }, day.chip()), focus.el,
    ...folders.map((f) => { const mine = books.filter((b) => b.folder_id === f.id); return dropZone(h('details', { class: 'folder', open: !shut.has(f.id), ontoggle: (e) => { if (e.target.open) shut.delete(f.id); else shut.add(f.id); localStorage.setItem('shut', JSON.stringify([...shut])); } }, h('summary', {}, icon('folder'), h('span', {}, f.name), h('small', {}, String(mine.length + wall.inside(f.id).length)), dots(f.name, [['Rename', () => renameFolder(f)], ['Delete folder', () => deleteFolder(f), true]])), h('ul', {}, mine.map(shelfItem), wall.inside(f.id).map(wall.shelfItem))), f.id); }),
    dropZone(h('ul', { class: 'loose' }, books.filter((b) => !b.folder_id).map(shelfItem)), null),
    newFolder(),
    h('footer', {}, account.button(), themeSwitch(), h('a', { class: 'theme', href: '#/look' }, icon('palette'), 'Colors and text'), !status.ready ? 'AI is off: no OpenRouter key found.' : status.free ? 'Using free AI models. Providers may keep what you send, so leave out anything private.' : 'AI by OpenRouter.', legal(h), h('button', { class: 'link small', type: 'button', onclick: () => cookieNotice(h, true) }, 'Cookie choices')));
  return books;
}

// The three dots on a notebook or folder. The list opens in the top layer, so the sidebar cannot cut it off.
function dots(name, items) {
  const list = h('div', { class: 'dots-list', role: 'menu', 'aria-label': `Options for ${name}` }, items.map(([label, run, bad]) => h('button', { type: 'button', role: 'menuitem', class: bad && 'bad', onclick: () => { list.hidePopover(); run(); } }, label)));
  list.popover = 'auto';
  const b = h('button', { class: 'dots', type: 'button', 'aria-haspopup': 'menu', 'aria-label': `Options for ${name}`, title: 'Options', onclick: (e) => {
    e.preventDefault(); e.stopPropagation();
    list.togglePopover({ source: b });
    if (!list.matches(':popover-open')) return;
    const r = b.getBoundingClientRect(), w = list.offsetWidth, t = list.offsetHeight;
    list.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`;
    list.style.top = `${r.bottom + t + 8 > innerHeight ? Math.max(8, r.top - t - 4) : r.bottom + 4}px`;
    list.querySelector('button').focus();
  } }, icon('more'));
  list.addEventListener('keydown', (e) => { const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!step) return; e.preventDefault(); const all = [...list.children]; all[(all.indexOf(document.activeElement) + step + all.length) % all.length].focus(); });
  return [b, list];
}
async function arrange(b, fresh = false) {
  const books = await api('GET', '/notebooks').catch(() => []), now = books.find((x) => x.id === b.id) ?? b;
  organise({ h, api, toast, icon, book: now, fresh, folders: await api('GET', '/folders').catch(() => allFolders), known: [...new Set(books.flatMap((x) => x.tags))], done: async (saved) => { if (nb?.id === b.id) { nb.title = saved.title; nb.folder_id = saved.folder; nb.tags = saved.tags; const box = $('.banner .title'); if (box) box.value = saved.title; } await redrawBooks(); } });
}
async function renameBook(b) {
  const title = prompt('Notebook name', b.title)?.trim();
  if (!title || title === b.title) return;
  try { await api('PATCH', `/notebooks/${b.id}`, { title }); if (nb?.id === b.id) { nb.title = title; const box = $('.banner .title'); if (box) box.value = title; } await redrawBooks(); } catch (e) { toast(e.message); }
}
async function deleteBook(b) {
  if (!confirm(`Delete “${b.title}” with its lessons, sources, notes, quizzes, cards and episodes? This cannot be undone.`)) return;
  try {
    await api('DELETE', `/notebooks/${b.id}`);
    toast(`“${b.title}” was deleted.`);
    if (nb?.id === b.id) { nb = null; unguard(); go('#/'); } else await redrawBooks();
  } catch (e) { toast(e.message); }
}
async function renameFolder(f) { const name = prompt('Folder name', f.name); if (!name?.trim()) return; try { await api('PATCH', `/folders/${f.id}`, { name }); redrawBooks(); } catch (e) { toast(e.message); } }
async function deleteFolder(f) { if (!confirm(`Delete the folder “${f.name}”? Its notebooks and whiteboards are kept.`)) return; try { await api('DELETE', `/folders/${f.id}`); redrawBooks(); } catch (e) { toast(e.message); } }
const bookDots = (b) => dots(b.title, [['Rename', () => renameBook(b)], ['Folder and tags', () => arrange(b)], ['Share', () => shareBook({ h, api, toast, icon, book: b })], ['Delete', () => deleteBook(b), true]]);

function shelfItem(b) {
  return h('li', { class: 'with-dots' }, bookDots(b), draggable(h('a', { href: `#/n/${b.id}/route`, 'aria-current': nb?.id === b.id && 'page' }, b.title,
    h('small', {}, [b.sections ? `${b.done} of ${b.sections} sections` : 'No route yet', b.due ? `${b.due} due` : ''].filter(Boolean).join(' · ')), b.tags.length > 0 && tagLine(b)), b));
}

// ---------- home ----------
const KINDS = [['file', 'A file', 'PDF, Word, text or audio'], ['record', 'A recording', 'Use the microphone'], ['paste', 'Pasted text', 'Notes, an article, a syllabus'], ['youtube', 'A YouTube video', 'Watch it beside your text'], ['topic', 'Just a topic', 'Start from an AI primer'], ['blank', 'Nothing yet', 'Write your own notes']];

function intake(existing) {
  const panel = h('div', { class: 'panel', role: 'tabpanel' });
  const list = existing ? KINDS.filter(([k]) => k !== 'blank') : KINDS;
  const tabs = list.map(([k, label, hint]) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => pick(k) }, icon(k), h('span', {}, label, h('small', {}, hint))));
  const start = async (title, fn) => {
    const book = existing || await api('POST', '/notebooks', { title: title?.slice(0, 200) });
    const at = location.hash;
    try {
      const s = await fn(book);
      if (location.hash === at) { go(`#/n/${book.id}/sources/${s.id}`); if (!existing) arrange(book, true); } else { toast(`“${s.name}” is ready to check in “${book.title}”.`); drawShelf(); }
    } catch (e) { if (!existing) await api('DELETE', `/notebooks/${book.id}?ifEmpty=1`).catch(() => {}); throw e; }
  };
  const openShared = async (file) => {
    if (existing) throw new Error('That is a whole shared notebook. Open it from “New notebook” instead.');
    let data; try { data = JSON.parse(await file.text()); } catch { throw new Error('That file cannot be opened. It may be damaged.'); }
    const b = await api('POST', '/import', data); go(`#/n/${b.id}/${b.sections.length ? 'route' : b.passages.length ? 'route' : 'cards'}`); arrange(b, true);
  };
  const sendFile = (file) => (/\.cairn$/i.test(file.name) ? openShared(file) : start(file.name.replace(/\.[^.]+$/, ''), (b) => { const f = new FormData(); f.append('file', file, file.name); return api('POST', `/notebooks/${b.id}/sources/file`, f); }));
  const forms = {
    file() {
      const input = h('input', { type: 'file', hidden: true, accept: '.cairn,.pdf,.docx,.txt,.md,.csv,audio/*,video/mp4,video/webm' });
      const btn = h('button', { class: 'btn go', type: 'button', onclick: () => input.click() }, 'Choose a file');
      const send = (f) => f && busy(btn, 'Reading the file', () => sendFile(f));
      input.onchange = () => send(input.files[0]);
      const drop = h('div', { class: 'drop' }, h('p', { class: 'soft' }, 'Drop a file here, or'), h('br'), btn, input);
      drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
      drop.ondragleave = () => drop.classList.remove('over');
      drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); send(e.dataTransfer.files[0]); };
      return [drop, !existing && h('p', { class: 'soft small' }, 'Did a classmate send you a .cairn file? Open it here too.')].filter(Boolean);
    },
    record: () => recorder(sendFile),
    paste() {
      const t = h('textarea', { rows: 9 });
      return [h('label', { class: 'field' }, 'Your text', t), h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Saving', () => start(t.value.trim().split('\n')[0].slice(0, 70), (b) => api('POST', `/notebooks/${b.id}/sources/text`, { text: t.value }))) }, 'Use this text')];
    },
    youtube() {
      const u = h('input', { type: 'url', placeholder: 'https://www.youtube.com/watch?v=' });
      return [h('label', { class: 'field' }, 'Video link', u), h('p', { class: 'soft' }, status.video ? 'The AI will watch it and draft notes for you to check.' : 'The free AI models cannot watch videos. You will get the video next to a page for your own notes or text.'),
        h('button', { class: 'btn go', onclick: (e) => busy(e.target, status.video ? 'Watching the video' : 'Opening', () => start(undefined, (b) => api('POST', `/notebooks/${b.id}/sources/youtube`, { url: u.value }))) }, 'Open video')];
    },
    topic() {
      const t = h('textarea', { rows: 4, placeholder: 'Chemistry test on Thursday: balancing equations and limiting reagents' });
      return [h('label', { class: 'field' }, 'What do you need to learn?', t), h('p', { class: 'soft' }, 'The AI writes a primer from general knowledge. Check it against your class material before you rely on it.'),
        h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Writing a primer, about a minute', () => start(t.value, (b) => api('POST', `/notebooks/${b.id}/sources/topic`, { goal: t.value }))) }, 'Write a primer')];
    },
    blank: () => [h('p', {}, 'Open an empty notebook and write. You can make lessons, quizzes and cards from your own notes.'), h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Opening', async () => { const b = await api('POST', '/notebooks', {}); go(`#/n/${b.id}/notes`); arrange(b, true); }) }, 'Open a blank notebook')],
  };
  function pick(k) {
    if (leave && !leave()) return;
    unguard();
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.k === k)));
    panel.replaceChildren(h('div', { class: 'stack' }, forms[k]()));
  }
  pick('file');
  return h('div', { class: 'intake' }, h('div', { class: 'kinds', role: 'tablist', 'aria-label': 'What to add' }, tabs), panel);
}

function recorder(sendFile) {
  const time = h('p', { class: 'time' }, '0:00'), bar = h('i'), note = h('p', { class: 'soft' }, 'Check that you are allowed to record the class. ' + (status.localSpeech ? 'The recording stays on this computer and is transcribed here.' : 'The recording is saved on this computer; its audio is sent to the AI to be transcribed.'));
  let rec, stream, ctx, timer, file;
  const stopAll = () => { clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); ctx?.close(); ctx = null; };
  const send = () => busy(btn, 'Saving the recording', async () => { try { await sendFile(file); } catch (e) { offerSave(); throw e; } });
  const offerSave = () => { if (!note.querySelector('a')) note.replaceChildren(h('a', { href: URL.createObjectURL(file), download: file.name }, 'Download the recording'), ' so it is not lost, or try again.'); };
  const btn = h('button', { class: 'btn go', type: 'button', onclick: async () => {
    if (file) return send();
    if (rec?.state === 'recording') return rec.stop();
    btn.disabled = true;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { btn.disabled = false; return toast('The microphone is not available. Allow it in your browser, then try again.'); }
    btn.disabled = false;
    if (!btn.isConnected) return stopAll();
    const chunks = []; let seconds = 0;
    rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      stopAll(); unguard();
      const type = rec.mimeType.split(';')[0] || 'audio/webm';
      file = new File(chunks, `Recording ${new Date().toLocaleString('sv').slice(0, 16).replace(':', '.')}.${type.includes('mp4') ? 'm4a' : 'webm'}`, { type });
      btn.textContent = 'Save recording'; send();
    };
    ctx = new AudioContext(); const an = ctx.createAnalyser(), data = new Uint8Array(an.fftSize); ctx.createMediaStreamSource(stream).connect(an);
    const began = Date.now();
    timer = setInterval(() => { seconds = (Date.now() - began) / 1000; time.textContent = clock(seconds); an.getByteTimeDomainData(data); bar.style.width = `${Math.min(100, Math.max(...data.map((v) => Math.abs(v - 128))) * 1.6)}%`; }, 150);
    rec.start(1000); btn.textContent = 'Stop and save';
    dirty = () => rec.state === 'recording';
    leave = () => { if (rec.state !== 'recording') return true; if (!confirm('Stop and discard this recording?')) return false; rec.onstop = null; rec.stop(); stopAll(); return true; };
  } }, 'Start recording');
  return [time, h('div', { class: 'meter' }, bar), btn, note];
}

// One due card on the home page, to answer in passing.
function flipCard(c) {
  const b = h('button', { class: 'flip', type: 'button', 'aria-pressed': 'false', onclick: () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', String(on)); face.textContent = on ? c.back : c.front; hint.textContent = on ? `From ${c.notebook}` : 'Tap to see the answer'; } });
  const face = h('strong', {}, c.front), hint = h('small', {}, 'Tap to see the answer');
  b.append(h('small', {}, 'Quick one'), face, hint);
  return b;
}
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000), d = Math.floor(m / 1440); return m < 2 ? 'Just now' : m < 60 ? `${m} minutes ago` : m < 1440 ? `${plural(Math.round(m / 60), 'hour')} ago` : d === 1 ? 'Yesterday' : d < 30 ? `${d} days ago` : new Date(t).toLocaleDateString('en', { month: 'short', day: 'numeric' }); };
const art = (b) => (hasCover(b.course) ? cover(b.course) : terrain(h('canvas', { 'aria-hidden': 'true' }), b.id));
const linkCard = (i) => h('a', { href: i.href, target: i.outside ? '_blank' : undefined, rel: i.outside ? 'noopener noreferrer' : undefined }, h('i', { class: `dot-${i.kind}` }, icon(i.kind)), h('span', {}, h('strong', {}, i.title), h('small', {}, /[.!?]$/.test(i.why) ? i.why : `${i.why}.`, i.outside ? ' Opens another site.' : '')));
// The lesson to go back to, with one button.
const leftOff = (b) => b && h('section', { class: 'group' }, h('h2', {}, 'Where you left off'), h('div', { class: 'back' }, h('a', { href: `#/n/${b.id}/route/${b.section}` }, art(b), h('span', {}, h('small', {}, b.notebook), h('strong', {}, b.title), h('small', {}, `Lesson ${b.done + 1} of ${b.total}${b.started ? ', not finished' : ', up next'}`)), h('span', { class: 'btn go' }, b.started ? 'Continue' : 'Start'))));
function cardsBox(c, quick) {
  if (!c?.total) return null;
  const later = c.next && Math.max(1, Math.round((c.next - Date.now()) / 3600000));
  return h('section', { class: 'group' }, h('h2', {}, 'Flashcards'), h('div', { class: 'sheet wide row between' }, h('div', {}, h('strong', { class: 'big' }, c.due ? `${plural(c.due, 'card')} to review` : 'All caught up'), h('p', { class: 'soft' }, c.due ? 'Reviewing on the day they are due makes them stick.' : later ? `${plural(c.total, 'card')} in all. The next one is due in ${later < 24 ? plural(later, 'hour') : plural(Math.round(later / 24), 'day')}.` : `${plural(c.total, 'card')} in all.`)), c.due > 0 && h('a', { class: 'btn go', href: '#/review' }, 'Review now')), quick && flipCard(quick));
}
const lately = (l) => l?.length > 0 && h('section', { class: 'group' }, h('h2', {}, 'Your recent lessons'), h('ul', { class: 'lately' }, l.map((s) => h('li', {}, h('a', { href: `#/n/${s.book}/route/${s.id}` }, h('i', { class: s.done ? 'done' : '' }, icon(s.done ? 'check' : 'route')), h('span', {}, h('strong', {}, s.title), h('small', {}, s.notebook)), h('small', {}, `${s.done ? 'Finished' : 'Started'} ${ago(s.at).replace(/^[JY]/, (c) => c.toLowerCase())}`))))));
const better = (l) => l?.length > 0 && h('section', { class: 'group' }, h('h2', {}, 'What to work on'), h('p', { class: 'soft' }, 'Going over these will help you most.'), h('div', { class: 'ideas' }, l.map(linkCard)));
// Two sections next to each other where there is room. One alone takes the whole width.
const duo = (...parts) => { const got = parts.filter(Boolean); return got.length > 1 ? h('div', { class: 'duo' }, got) : got[0] ?? null; };
const mixCard = (m, g) => m && h('section', { class: 'group' }, h('h2', {}, 'Daily mix'), h('div', { class: 'sheet wide mix-card' }, h('div', {}, h('strong', { class: 'big' }, m.last ? `${m.last[0]} of ${m.last[1]} right` : 'Ten quick questions'), h('p', { class: 'soft' }, m.last ? 'Done for today. New questions come tomorrow.' : 'From different subjects, new every day.')), h('a', { class: m.last ? 'btn' : 'btn go', href: '#/mix' }, m.last ? 'Do it again' : 'Start'),
  g?.next && h('a', { class: 'next-medal', href: '#/milestones' }, medal(g.next, false), h('span', {}, h('small', {}, 'Next medal'), h('strong', {}, g.next.title), h('small', {}, g.next.about)))));
// New lessons first, then ideas drawn from what is studied most. Cards and weak quizzes have their own places above.
function learnNext(x) {
  const list = [...(x.learn ?? []).map((b) => ({ kind: 'route', title: b.title, why: `Lesson ${b.done + 1} of ${b.total} in ${b.notebook}${b.started ? ', not finished yet' : ''}`, href: `#/n/${b.id}/route/${b.section}` })), ...(x.next?.ideas ?? []).filter((i) => !['cards', 'quiz', 'route'].includes(i.kind))].slice(0, 6);
  return list.length > 0 && h('section', { class: 'group' }, h('h2', {}, 'What to learn next'), h('div', { class: 'ideas' }, list.map(linkCard)));
}
function weekCard(w) {
  if (!w) return null;
  const gap = w.minutes - w.before, stat = (n, label) => h('div', {}, h('strong', {}, String(n)), h('small', {}, label));
  return h('section', { class: 'group' }, h('h2', {}, 'Your last 7 days'), h('div', { class: 'sheet wide recap' },
    h('div', { class: 'recap-stats' }, stat(w.minutes, w.minutes === 1 ? 'minute studied' : 'minutes studied'), stat(`${w.days} of 7`, 'days you studied'), stat(w.lessons, w.lessons === 1 ? 'lesson finished' : 'lessons finished'), w.quizzes ? stat(`${w.percent}%`, `right in ${w.quizzes === 1 ? '1 quiz' : `${w.quizzes} quizzes`}`) : stat(0, 'quizzes taken')),
    h('p', {}, w.before ? (gap > 0 ? `${plural(gap, 'minute')} more than the week before.` : gap < 0 ? `${plural(-gap, 'minute')} less than the week before.` : 'The same time as the week before.') : null, w.top && [w.before ? ' ' : null, 'Most of it went to ', h('a', { href: `#/n/${w.top.id}/route` }, w.top.title), '.'])));
}
function home(books, quick, more) {
  const x = more ?? {}, back = Boolean(x.resume || x.lessons?.length || x.cards?.total);
  return h('div', { class: 'page summary' }, h('header', { class: back ? 'hero low' : 'hero' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 7, true), h('h1', {}, back ? 'Welcome back' : 'Start with what you’ve got'), h('p', {}, back ? 'Here’s where you are, and what to do next.' : 'Lessons, quizzes, cards and a podcast, all drawn from your own material.'), greeting(h, account.name())),
    leftOff(x.resume), h('div', { id: 'today' }, day.card()),
    study?.tests.length > 0 && h('section', { class: 'tests', 'aria-label': 'Coming tests' }, study.tests.slice(0, 4).map((t) => h('a', { href: `#/n/${t.id}/route` }, h('b', {}, t.days ? String(t.days) : '!'), h('span', {}, h('strong', {}, t.title), h('small', {}, t.days ? `${t.days === 1 ? 'day' : 'days'} until the test` : 'The test is today. Good luck!'))))),
    duo(cardsBox(x.cards, quick), mixCard(x.mix, x.medals)), dueBox(x), better(x.better), duo(lately(x.lessons), weekCard(x.week)), learnNext(x),
    duo(h('a', { class: 'pointer', href: '#/textbooks' }, icon('book'), h('span', {}, h('strong', {}, back ? 'Learn something new' : 'No notes yet? Open a textbook'), h('small', {}, '100 ready-made courses, from biology and algebra to Spanish, music and business.'))),
    h('a', { class: 'pointer', href: '#/desk' }, icon('desk'), h('span', {}, h('strong', {}, 'Look something up'), h('small', {}, 'Formula sheets, a graphing calculator, the periodic table, timelines and a citation maker.')))),
    duo(h('a', { class: 'pointer', href: '#/lab' }, icon('lab'), h('span', {}, h('strong', {}, 'Play in the lab'), h('small', {}, 'Launch, swing, light, heat and evolve: change one thing and watch.'))),
    h('a', { class: 'pointer', href: '#/practice' }, icon('target'), h('span', {}, h('strong', {}, 'Practice something'), h('small', {}, 'Endless questions with worked answers: math, science, verbs, capitals and word roots.')))),
    h('section', { class: 'group wide' }, back && h('h2', {}, 'Add something to study'), intake()), bookGrid(books));
}
function bookGrid(all) {
  const tags = [...new Set(all.flatMap((b) => b.tags))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  if (!tags.includes(onlyTag)) onlyTag = null;
  const books = onlyTag ? all.filter((b) => b.tags.includes(onlyTag)) : all;
  const filter = tags.length > 0 && h('div', { class: 'row tag-filter', role: 'group', 'aria-label': 'Show only one tag' }, tags.map((t) => h('button', { type: 'button', class: 'tag', 'aria-pressed': String(t === onlyTag), onclick: () => { onlyTag = t === onlyTag ? null : t; $('#books').replaceWith(bookGrid(all)); } }, t)));
  const card = (b) => h('div', { class: 'with-dots' }, bookDots(b), draggable(h('a', { class: 'book', href: `#/n/${b.id}/route` }, hasCover(b.course) ? cover(b.course) : terrain(h('canvas', { 'aria-hidden': 'true' }), b.id), h('strong', {}, b.title),
    h('span', { class: 'meter' }, (() => { const i = h('i'); i.style.width = `${b.sections ? (b.done / b.sections) * 100 : 0}%`; return i; })()), h('small', {}, b.sections ? `${b.done} of ${b.sections} sections done` : 'No route yet'), b.tags.length > 0 && tagLine(b)), b));
  const loose = books.filter((b) => !b.folder_id);
  return h('div', { id: 'books', class: 'stack' }, filter, allFolders.filter((f) => !onlyTag || books.some((b) => b.folder_id === f.id)).map((f) => { const mine = books.filter((b) => b.folder_id === f.id); return dropZone(h('section', { class: 'group wide' }, h('header', { class: 'row' }, icon('folder'), h('h2', {}, f.name), h('button', { class: 'link small', onclick: () => renameFolder(f) }, 'Rename'), h('button', { class: 'link small', onclick: () => deleteFolder(f) }, 'Delete')),
    mine.length ? h('div', { class: 'books' }, mine.map(card)) : !wall.inside(f.id).length && h('p', { class: 'soft' }, 'Drag a notebook here, or choose this folder at the top of a notebook.'),
    wall.inside(f.id).length > 0 && !onlyTag && [h('h3', {}, 'Whiteboards'), wall.cards(wall.inside(f.id))]), f.id); }),
  loose.length > 0 && dropZone(h('section', { class: 'group wide' }, h('header', { class: 'row' }, h('h2', {}, allFolders.length ? 'Not in a folder' : 'Your notebooks')), h('div', { class: 'books' }, loose.map(card))), null),
  !onlyTag && dropZone(h('section', { class: 'group wide' }, h('header', { class: 'row' }, h('h2', {}, wall.inside(null).length || !allFolders.length ? 'Whiteboards' : 'Whiteboards not in a folder'), h('button', { class: 'btn', type: 'button', onclick: () => wall.ask({ title: 'My whiteboard' }) }, icon('plus'), 'New whiteboard')),
    wall.inside(null).length ? wall.cards(wall.inside(null)) : h('p', { class: 'soft' }, 'Save a whiteboard lesson to keep it here or in a folder. Then draw on it with your mouse, finger or pen.')), null));
}

// ---------- notebook ----------
// A textbook's notebook wears the colors of its cover; the others take turns with a few pairs.
const PAIRS = [['#1c6a72', '#11483b'], ['#5a3f9e', '#2b2458'], ['#a83d6b', '#4d1b3a'], ['#2b5f9b', '#172f57'], ['#b0541f', '#5a2510'], ['#4c7a2f', '#243f1a']];
const tinted = (el) => { const [light, deep] = colorsOf(nb.course) ?? PAIRS[nb.id % PAIRS.length]; el.style.setProperty('--h2', light); el.style.setProperty('--h1', deep); return el; };
const TABS = [['route', 'Route'], ['notes', 'Notes'], ['quiz', 'Quiz'], ['cards', 'Cards'], ['games', 'Games'], ['podcast', 'Podcast'], ['tutor', 'Tutor'], ['watch', 'Watch'], ['sources', 'Sources']];
const base = () => `/notebooks/${nb.id}`;
const hasMaterial = () => nb.passages.length > 0 || nb.notes.trim();

function shell(tab, ...body) {
  const title = h('input', { type: 'text', class: 'title', value: nb.title, maxlength: 200, 'aria-label': 'Notebook title' });
  title.onchange = async () => { if (!title.value.trim()) { title.value = nb.title; return; } try { await api('PATCH', base(), { title: title.value }); nb.title = title.value.trim(); drawShelf(); } catch (e) { toast(e.message); } };
  const tabs = TABS.filter(([k]) => k !== 'watch' || tab === k || nb.videos.length || nb.sources.some((s) => s.videoId && s.approved));
  return h('div', { class: 'page' }, tinted(h('header', { class: 'banner' }, terrain(h('canvas', { 'aria-hidden': 'true' }), nb.id, true), allFolders.length > 0 && folderPick(), h('h1', { class: 'unseen' }, nb.title), title, tagLine(nb))),
    h('nav', { class: `tabs n${tabs.length}`, 'aria-label': 'Notebook' }, tabs.map(([k, label]) => h('a', { href: `#/n/${nb.id}/${k}`, 'aria-current': k === tab && 'page' }, k === tab && h('i', { class: 'pill' }), icon(k), h('span', {}, label)))), ...body);
}
function folderPick() {
  const s = h('select', { class: 'pick', 'aria-label': 'Folder', onchange: () => moveBook(nb.id, s.value ? Number(s.value) : null) }, h('option', { value: '' }, 'No folder'), allFolders.map((f) => h('option', { value: f.id, selected: f.id === nb.folder_id }, f.name)));
  return s;
}
function needMaterial() {
  const draft = nb.sources.find((s) => !s.approved);
  return h('div', { class: 'notice stack' }, h('p', {}, draft ? `“${draft.name}” is waiting for you to check it. Nothing is made from a source until you approve it.` : 'Add something to study first.'),
    h('a', { class: 'btn go', href: draft ? `#/n/${nb.id}/sources/${draft.id}` : `#/n/${nb.id}/sources` }, draft ? 'Check it now' : 'Add material'));
}

const kit = () => ({ h, api, busy, toast, go, prose, cite, icon, inline, ring, clock, plural, questions, adopt, nb, live: status.live, repaint: () => paint(), needCards: () => (hasMaterial() ? h('div', { class: 'notice stack' }, h('p', {}, 'Games use your cards, and you need at least four.'), h('a', { class: 'btn go', href: `#/n/${nb.id}/cards` }, 'Make some cards')) : needMaterial()) });
const pages = {
  route(sid) {
    const picked = nb.sections.find((s) => s.id === Number(sid)); if (picked) return lessonPage(picked);
    if (!nb.sections.length) {
      if (!hasMaterial()) return [needMaterial()];
      const pace = paceSelect(h, nb.pace || 1);
      return [h('div', { class: 'notice stack' }, h('h2', {}, 'Ready to plan your route'), h('p', {}, 'The AI splits your material into short sections, in the order they are best learned.'),
        h('label', { class: 'field' }, 'How many new lessons a day?', pace), h('p', { class: 'soft small' }, 'After that, new lessons rest until tomorrow so today’s can settle. Everything else stays open.'),
        h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Working, about a minute', async () => {
          const at = location.hash; await api('PATCH', base(), { pace: Number(pace.value) }); const jobs = [api('POST', `${base()}/route`)];
          if (nb.passages.length && !nb.notes.trim()) jobs.push(api('POST', `${base()}/notes`));
          const failed = (await Promise.allSettled(jobs)).find((x) => x.status === 'rejected');
          if (failed) toast(failed.reason.message);
          if (location.hash === at) await render(); else drawShelf();
        }) }, nb.passages.length && !nb.notes.trim() ? 'Make lessons and notes' : 'Make lessons'))];
    }
    const next = nb.sections.find((s) => !s.done) || nb.sections.at(-1);
    const again = h('button', { class: 'link', onclick: (e) => { if (!confirm('Plan the route again from all your current material? Your progress on these sections will be cleared.')) return; busy(e.target, 'Planning', async () => { const at = location.hash; if (adopt(await api('POST', `${base()}/route`)) && location.hash === at) paint(); drawShelf(); }); } }, 'Plan the route again');
    const pace = paceSelect(h, nb.pace, async (e) => { try { await api('PATCH', base(), { pace: Number(e.target.value) }); await render(); } catch (err) { toast(err.message); } });
    return [progressLine(), testCard({ h, api, toast, icon, nb, plural, refresh: render }), nb.nextAt ? restCard({ h, nb, clockWords }) : !next.done && h('div', { class: 'notice row between' }, h('div', {}, h('small', { class: 'soft' }, 'Up next'), h('h2', {}, next.title)), h('a', { class: 'btn go', href: `#/n/${nb.id}/route/${next.id}` }, 'Open lesson')), h('p', { class: 'soft small' }, 'Press any stop to open that lesson.'), routeMap(), h('div', { class: 'row between' }, h('label', { class: 'field pace' }, 'New lessons', pace), !nb.course && again)];
  },
  notes() {
    const area = h('textarea', { rows: 22, value: nb.notes, 'aria-label': 'Notes in Markdown' });
    const save = async () => { const book = nb, sent = area.value; await api('PATCH', `/notebooks/${book.id}`, { notes: sent }); book.notes = sent; return area.isConnected && area.value === sent; };
    const edit = () => {
      guard(() => area.value !== nb.notes, 'Discard your unsaved changes?');
      body.replaceChildren(area, h('div', { class: 'row' }, h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Saving', async () => { if (await save()) paint(); }) }, 'Save notes'), h('button', { class: 'btn', onclick: () => { if (leave()) paint(); } }, 'Cancel'), h('span', { class: 'soft small' }, 'Markdown and $maths$ both work.')));
      area.focus();
    };
    const body = h('div', { class: 'stack wide' });
    if (!nb.notes.trim() && !nb.passages.length) { queueMicrotask(edit); return [body]; }
    const write = nb.passages.length > 0 && h('button', { class: 'btn' + (nb.notes.trim() ? '' : ' go'), onclick: (e) => { if (nb.notes.trim() && !confirm('Replace the notes you have now, including your edits?')) return; busy(e.target, 'Writing, about a minute', async () => { const book = nb; book.notes = (await api('POST', `/notebooks/${book.id}/notes`)).notes; if (nb === book && /notes$/.test(location.hash)) paint(); }); } }, nb.notes.trim() ? 'Rewrite with AI' : 'Write notes from my material');
    body.append(h('div', { class: 'row' }, h('button', { class: 'btn', onclick: edit }, nb.notes.trim() ? 'Edit' : 'Write my own'), write, nb.notes.trim() && h('button', { class: 'btn', onclick: () => print() }, icon('print'), 'Print')));
    if (nb.notes.trim()) { const book = nb; body.append(h('article', { class: 'sheet wide' }, readable({ h, api, toast, icon, busy, prose, md, nb: book, text: () => book.notes, section: null, save: async (t) => { await api('PATCH', `/notebooks/${book.id}`, { notes: t }); book.notes = t; } }))); }
    return [body];
  },
  quiz(id) {
    const z = nb.quizzes.find((x) => x.id === Number(id));
    if (z?.minutes) return examPage(kit(), z);
    if (z) return [h('div', { class: 'sheet stack' }, h('h2', {}, z.topic), questions(z.questions, 'Mark my quiz', (answers) => api('POST', `${base()}/quizzes/${z.id}/attempt`, { answers }), (r) => { nb.mistakes = r.mistakes; z.best = Math.max(z.best || 0, r.score); if (r.score === r.total) celebrate('Perfect score!', `All ${r.total} right.`); })), h('a', { href: `#/n/${nb.id}/quiz` }, 'All quizzes')];
    if (!hasMaterial()) return [needMaterial()];
    const topic = h('select', {}, h('option', { value: '' }, 'Everything'), nb.sections.map((s) => h('option', {}, s.title)));
    const n = h('select', {}, [5, 10, 15].map((x) => h('option', { value: x }, `${x} questions`)));
    const size = h('select', {}, [10, 20, 30].map((x) => h('option', { value: x, selected: x === 20 }, `${x} questions, ${x} minutes`)));
    const units = [...new Set(nb.sections.map((s) => s.chapter).filter(Boolean))];
    const unit = h('select', {}, h('option', { value: '' }, 'The whole route'), units.map((u) => h('option', { value: u }, u)));
    const again = nb.mistakes > 0 && h('div', { class: 'notice stack' }, h('h2', {}, 'Quiz me on my mistakes'), h('p', { class: 'soft' }, `${plural(nb.mistakes, 'question')} you got wrong. Get one right here and it leaves the list.`),
      h('div', { class: 'row' }, h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Getting them', async () => { const at = location.hash, q = await api('POST', `${base()}/mistakes`); if (location.hash === at) go(`${at}/${q.id}`); }) }, nb.mistakes > 10 ? 'Try 10 of them' : 'Try them again')));
    return [again, h('div', { class: 'pair' }, h('div', { class: 'notice stack' }, h('h2', {}, 'Quick quiz'), h('div', { class: 'row' }, h('label', { class: 'field' }, 'Topic', topic), h('label', { class: 'field' }, 'Length', n)),
      h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Writing questions', async () => { const at = location.hash, q = await api('POST', `${base()}/quizzes`, { topic: topic.value, count: Number(n.value) }); if (location.hash === at) go(`${at}/${q.id}`); else toast('Your quiz is ready in the Quiz tab.'); }) }, 'Make a quiz')),
      h('div', { class: 'notice stack' }, h('h2', {}, 'Mock exam'), h('p', { class: 'soft' }, units.length ? 'Timed. Take it on one unit or on everything.' : 'Timed, and mixed from the whole route.'), units.length > 0 && h('label', { class: 'field' }, 'Covers', unit), h('label', { class: 'field' }, 'Length', size),
        h('button', { class: 'btn', onclick: (e) => busy(e.target, 'Writing the exam', async () => { const at = location.hash, q = await api('POST', `${base()}/quizzes`, { count: Number(size.value), exam: true, unit: unit.value }); if (location.hash === at) go(`${at}/${q.id}`); else toast('Your mock exam is ready in the Quiz tab.'); }) }, 'Make an exam'))),
    h('ul', { class: 'list' }, nb.quizzes.map((q) => h('li', { class: 'row between' }, h('a', { href: `#/n/${nb.id}/quiz/${q.id}` }, q.topic), h('span', { class: 'soft' }, q.best === null ? 'Not taken' : `Best ${q.best} of ${q.questions.length}`))))];
  },
  cards() {
    if (!hasMaterial() && !nb.cards.length) return [needMaterial()];
    const n = h('select', {}, [8, 16, 24, 40].map((x) => h('option', { value: x }, `${x} cards`)));
    const focus = h('input', { type: 'text', placeholder: 'Optional: dates, vocabulary, formulas' });
    const maker = h('div', { class: 'notice stack' }, h('div', { class: 'row' }, h('label', { class: 'field' }, 'How many', n), h('label', { class: 'field' }, 'Focus on', focus)),
      h('button', { class: 'btn' + (nb.cards.length ? '' : ' go'), onclick: (e) => busy(e.target, 'Writing cards', async () => { const at = location.hash; if (adopt(await api('POST', `${base()}/cards`, { count: Number(n.value), focus: focus.value })) && location.hash === at) paint(); drawShelf(); }) }, nb.cards.length ? 'Add more cards' : 'Make cards'));
    if (nb.cardJob?.busy) maker.prepend(h('p', { class: 'busy', role: 'status' }, 'Making flashcards from what you added'));
    else if (nb.cardJob?.error && !nb.cards.length) maker.prepend(h('p', { role: 'alert' }, `The automatic flashcards did not work: ${nb.cardJob.error}`));
    return [nb.cards.length > 0 && reviewer(nb.cards), maker, nb.cards.length > 0 && h('details', {}, h('summary', {}, `All ${plural(nb.cards.length, 'card')}`),
      h('ul', { class: 'list' }, nb.cards.map((c) => { const li = h('li', { class: 'row between' }, h('div', {}, h('strong', {}, c.front), h('div', {}, c.back)), h('button', { class: 'link bad', onclick: async () => { try { await api('DELETE', `${base()}/cards/${c.id}`); nb.cards = nb.cards.filter((x) => x !== c); li.remove(); drawShelf(); } catch (e) { toast(e.message); } } }, 'Remove')); return li; })))];
  },
  games() { return gamesPage(kit()); },
  watch(vid) { return watchPage(kit(), vid); },
  podcast(id) {
    const e = nb.episodes.find((x) => x.id === Number(id));
    if (e) return [episodePage(e)];
    if (!hasMaterial()) return [needMaterial()];
    const words = h('select', {}, [[450, 'Short, about 3 minutes'], [900, 'Medium, about 6 minutes'], [1500, 'Long, about 10 minutes']].map(([v, l]) => h('option', { value: v }, l)));
    const focus = h('input', { type: 'text', placeholder: 'Optional: the part I keep getting wrong' });
    return [h('div', { class: 'notice stack' }, h('p', {}, `${status.hosts.A} and ${status.hosts.B} talk through your material. ${status.voices ? 'The voices run on this computer.' : 'The voice model is not installed, so you will get a script to read.'}`),
      h('div', { class: 'row' }, h('label', { class: 'field' }, 'Length', words), h('label', { class: 'field' }, 'Focus on', focus)),
      h('button', { class: 'btn go', onclick: (ev) => busy(ev.target, 'Writing the script', async () => { const at = location.hash, r = await api('POST', `${base()}/episodes`, { words: Number(words.value), focus: focus.value }); if (location.hash === at) go(`${at}/${r.id}`); else toast('Your episode is in the Podcast tab.'); }) }, 'Make an episode')),
    h('ul', { class: 'list' }, nb.episodes.map((x) => h('li', { class: 'row between' }, h('a', { href: `#/n/${nb.id}/podcast/${x.id}` }, x.title), h('span', { class: 'soft' }, x.audio ? clock(x.seconds) : x.voicing && !x.voicing.error ? 'Being voiced' : 'Script only'))))];
  },
  tutor(mode) {
    if (!hasMaterial()) return [needMaterial()];
    if (mode === 'explain') return teachBack(kit());
    const log = h('div', { class: 'log', 'aria-live': 'polite' });
    const wipe = h('button', { class: 'link', onclick: async () => { if (!confirm('Clear this conversation?')) return; try { await api('DELETE', `${base()}/tutor`); nb.messages = []; paint(); } catch (e) { toast(e.message); } } }, 'Clear conversation');
    const stage = (o) => { const at = nb.id; openStage({ h, icon, api, book: nb, cite, live: status.live, voices: status.voices, onKeep: (draws, title) => keepBoard(draws, title || `${nb.title} whiteboard`), ...o, onClose: async () => { if (!log.isConnected) return; try { const got = await api('GET', `/notebooks/${at}`); if (!log.isConnected) return; nb.messages = got.messages; log.replaceChildren(); got.messages.forEach(add); wipe.hidden = !got.messages.length; } catch (e) { toast(e.message); } } }); };
    const add = (m) => { const el = m.role === 'user' ? h('div', { class: 'you' }, m.content) : prose(m.content); log.append(el); if (m.role !== 'user') log.append(another(kit(), m.content)); if (m.board?.some((x) => x.draw.length)) log.append(h('button', { class: 'btn replay', onclick: () => stage({ replay: m.board }) }, icon('board'), 'Watch it on the whiteboard')); return el; };
    nb.messages.forEach(add);
    const hint = h('p', { class: 'soft' }, 'Ask about anything in this notebook. The numbers in an answer open the passage it came from.');
    if (!nb.messages.length) log.append(hint);
    const box = h('textarea', { rows: 2, 'aria-label': 'Your question', placeholder: 'What should I ask first?' }), send = h('button', { class: 'btn go', type: 'submit' }, 'Ask');
    const book = nb;
    const form = h('form', { class: 'ask', onsubmit: (e) => {
      e.preventDefault();
      const message = box.value.trim(); if (!message || send.disabled) return;
      hint.remove(); box.value = '';
      const mine = add({ role: 'user', content: message }); let out = h('div', { class: 'soft busy' }, 'Reading your material'); log.append(out); out.scrollIntoView({ block: 'nearest' });
      busy(send, 'Answering', async () => {
        let text = '', finished = false;
        try {
          const r = await fetch(`/api/notebooks/${book.id}/tutor`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) });
          if (!r.ok) throw new Error((await r.json()).error);
          const reader = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '';
          for (;;) {
            const { value, done } = await reader.read(); if (done) break;
            buf += value; const lines = buf.split('\n'); buf = lines.pop();
            for (const l of lines) { const x = JSON.parse(l); if (x.error) throw new Error(x.error); if (x.done) finished = true; if (x.t) text += x.t; }
            if (text && log.isConnected) { const fresh = prose(text); out.replaceWith(fresh); out = fresh; }
          }
          if (!finished) throw new Error('The answer was interrupted. Try again.');
          if (log.isConnected) out.after(another(kit(), text));
          book.messages.push({ role: 'user', content: message }, { role: 'assistant', content: text });
        } catch (err) { mine.remove(); out.remove(); box.value = message; throw err; }
      });
    } }, box, send);
    box.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } };
    const lead = h('div', { class: 'talk-card' }, h('div', {}, h('h2', {}, status.live ? 'Talk it through' : 'See it drawn'), h('p', { class: 'soft' }, status.live ? 'Speak normally. The tutor answers out loud and draws on a whiteboard. Interrupt whenever you like.' : 'The tutor explains and draws on a whiteboard.')),
      h('div', { class: 'row' }, status.live && h('button', { class: 'btn go', onclick: () => stage({ mic: true }) }, icon('record'), 'Start talking'), h('button', { class: 'btn', onclick: () => { const q = box.value.trim(); if (q) box.value = ''; stage({ question: q }); } }, icon('board'), 'Open whiteboard')),
      h('a', { href: `#/n/${nb.id}/tutor/explain` }, 'Or swap roles: explain it back'),
      status.live && h('small', { class: 'soft' }, 'Your voice stays on this computer. The words go to the AI, like a typed question.'));
    wipe.hidden = !nb.messages.length;
    return [lead, log, form, wipe];
  },
  sources(id, passage) {
    const s = nb.sources.find((x) => x.id === Number(id));
    if (s) return s.approved ? readSource(s, Number(passage)) : reviewSource(s);
    return [nb.sources.length > 0 && h('ul', { class: 'list' }, nb.sources.map((x) => h('li', { class: 'row between' }, h('a', { href: `#/n/${nb.id}/sources/${x.id}` }, x.name), h('span', { class: 'soft' }, x.approved ? 'In use' : 'Needs checking')))),
      h('h2', {}, nb.sources.length ? 'Add more material' : 'Add material'), intake(nb),
      h('button', { class: 'link bad', onclick: () => deleteBook(nb) }, 'Delete this notebook')];
  },
};

// One lesson, on a page of its own.
function lessonPage(s) {
  const all = nb.sections, i = all.indexOf(s), to = (x) => `#/n/${nb.id}/route/${x.id}`, first = all.find((x) => !x.done);
  const rest = nb.nextAt && !s.done;
  return [h('div', { class: 'row between' }, h('a', { href: `#/n/${nb.id}/route` }, '‹ Back to the route'), h('span', { class: 'soft' }, `Lesson ${i + 1} of ${all.length}`)),
    !s.done && first !== s && !rest && h('p', { class: 'soft small' }, `You can start anywhere. The route suggests “${first.title}” first.`),
    rest && h('div', { class: 'notice stack' }, h('h2', {}, s.title), h('p', {}, 'You reached the daily limit you chose for new lessons, so this one opens tomorrow.'), h('div', { class: 'row' }, h('button', { class: 'btn', onclick: (e) => busy(e.target, 'Opening', async () => { await api('PATCH', base(), { pace: 0 }); await render(); }) }, 'Turn off the limit and open it'))),
    h('div', { id: 'lesson', class: 'stack wide' }, lesson(s)),
    h('nav', { class: 'row between', 'aria-label': 'Other lessons' }, i > 0 ? h('a', { href: to(all[i - 1]) }, `‹ ${all[i - 1].title}`) : h('span', {}), i < all.length - 1 && h('a', { href: to(all[i + 1]) }, `${all[i + 1].title} ›`))];
}
// The route as a winding trail. It folds onto new rows to fit, so it never needs sideways scrolling.
// A textbook's route is split into its units, each under its own heading.
const unitsOf = (list) => list.reduce((all, s) => { if (all.length && all.at(-1).title === s.chapter) all.at(-1).list.push(s); else all.push({ title: s.chapter, list: [s] }); return all; }, []);
function routeMap() { return h('div', { class: 'route-map stack wide' }, routeParts()); }
function routeParts() {
  const all = unitsOf(nb.sections); if (all.length < 2 || all.some((u) => !u.title)) return trail(nb.sections, 0);
  const now = nb.sections.find((s) => !s.done); let from = 0;
  const parts = all.map((u, i) => { const done = u.list.filter((s) => s.done).length, here = u.list.includes(now), at = from; from += u.list.length;
    return h('section', { class: `unit-route ${done === u.list.length ? 'done' : here ? 'here' : ''}` }, h('div', { class: 'unit-top' }, h('h2', {}, `Unit ${i + 1}: ${u.title}`), h('small', {}, done === u.list.length ? 'Finished' : `${done} of ${plural(u.list.length, 'lesson')} done`), here && h('b', {}, 'You are here')), trail(u.list, at)); });
  return h('div', { class: 'stack wide' }, parts, nb.course && h('section', { class: 'group wide' }, h('h2', {}, 'Get ready for exams'), prepLinks(h, (k) => `#/textbooks/${nb.course}/${k}`, { chapters: all, midterm: nb.midterm }, nb.prep)));
}
function trail(list, offset) {
  const next = nb.sections.find((s) => !s.done) || nb.sections.at(-1);
  const reached = list.every((s) => s.done) ? list.length - 1 : list.indexOf(next);
  const stops = list.map((s, i) => {
    const b = h('a', { class: `stop ${s.done ? 'done' : s === next ? 'now' : 'later'}`, href: `#/n/${nb.id}/route/${s.id}`, 'aria-label': `${s.title}${s.done ? ', finished' : ''}`, 'aria-current': s === next && !s.done && 'step' }, h('span', {}, s.title));
    b.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 43 41H5Z"/><text x="24" y="35">${offset + i + 1}</text></svg>`);
    return b;
  });
  const box = h('div', { class: 'trail' }, stops);
  box.insertAdjacentHTML('afterbegin', '<svg class="line" aria-hidden="true"><path class="ahead"/><path class="walked" pathLength="1"/></svg>');
  const place = () => {
    const w = box.clientWidth; if (!w) return;
    const cols = Math.min(list.length, Math.max(2, Math.floor(w / 155))), cw = w / cols, rh = 142;
    const pts = list.map((_, i) => { const r = Math.floor(i / cols), k = i % cols, c = r % 2 ? cols - 1 - k : k; return { x: cw * (c + 0.5), y: r * rh + 34 + (c % 2 ? 16 : 0), r }; });
    const d = (ps) => ps.map((p, i) => {
      if (!i) return `M${p.x} ${p.y}`;
      const q = ps[i - 1], m = (q.x + p.x) / 2, out = (p.r % 2 ? 1 : -1) * Math.min(cw / 2 - 4, 84);
      return q.r === p.r ? `C${m} ${q.y} ${m} ${p.y} ${p.x} ${p.y}` : `C${q.x + out * 1.3} ${q.y} ${p.x + out * 1.3} ${p.y} ${p.x} ${p.y}`;
    }).join('');
    box.style.height = `${Math.max(...pts.map((p) => p.y)) + 84}px`;
    box.querySelector('.ahead').setAttribute('d', d(pts)); box.querySelector('.walked').setAttribute('d', d(pts.slice(0, reached + 1)));
    stops.forEach((b, i) => { b.style.left = `${pts[i].x}px`; b.style.top = `${pts[i].y}px`; b.style.width = `${Math.min(cw - 8, 150)}px`; });
  };
  new ResizeObserver(place).observe(box);
  return box;
}
function progressLine() {
  const done = nb.sections.filter((s) => s.done).length;
  return h('p', { class: 'soft', id: 'progress' }, done === nb.sections.length ? 'Route complete. Revisit any section, or keep it fresh with cards.' : `${done} of ${nb.sections.length} sections done`);
}
// The tutor teaches the lesson out loud on the whiteboard; the text and questions are there afterwards.
function taughtBefore(s) {
  const i = nb.messages.findLastIndex((m) => m.role === 'user' && m.content === `Teach me “${s.title}”`), a = nb.messages[i + 1];
  return i >= 0 && a?.board?.length ? a.board : null;
}
function classroom(s, o) {
  const id = nb.id, at = location.hash;
  openStage({ h, icon, api, book: nb, cite, live: status.live, voices: status.voices, onKeep: (draws) => keepBoard(draws, s.title), ...o, onClose: async ({ taught }) => {
    try {
      const got = await api('GET', `/notebooks/${id}`);
      if (location.hash !== at || !adopt(got)) return;
      paint();
      if (taught) $('#checks')?.scrollIntoView({ block: 'start' });
    } catch (e) { toast(e.message); }
  } });
}
function lesson(s) {
  const chapter = s.chapter && h('p', { class: 'soft' }, s.chapter);
  if (nb.nextAt && !s.done) return restCard({ h, nb, clockWords });
  const old = taughtBefore(s);
  const teachButton = (go) => h('button', { class: `btn${go ? ' go' : ''}`, onclick: () => classroom(s, { lesson: s }) }, icon('board'), old ? 'Teach me again' : 'Teach me on the whiteboard');
  if (!s.body) return h('div', { class: 'sheet stack' }, chapter, h('h2', {}, s.title), h('p', {}, s.objective), h('div', { class: 'row' }, teachButton(true), h('button', { class: 'btn', onclick: (e) => busy(e.target, 'Writing this section', async () => { const at = location.hash; if (adopt(await api('POST', `${base()}/sections/${s.id}/open`)) && location.hash === at) paint(); }) }, 'Read it myself')), h('p', { class: 'soft small' }, status.voices ? 'The tutor explains it out loud and draws as it goes. Stop it any time to ask something.' : 'The tutor explains it step by step and draws as it goes.'));
  const after = h('div', {});
  return h('article', { class: 'sheet stack' }, chapter, h('h2', {}, s.title), h('div', { class: 'row' }, teachButton(false), old && h('button', { class: 'btn', onclick: () => classroom(s, { replay: old }) }, icon('play'), 'Watch it again'), old?.some((x) => x.draw.length) && h('button', { class: 'btn', onclick: () => keepBoard(old.flatMap((x) => x.draw), s.title) }, icon('folder'), 'Save the whiteboard')), h('div', { class: 'wide' }, readable({ h, api, toast, icon, busy, prose, md, nb, text: () => s.body, section: s.id, save: async (t) => { s.body = (await api('PATCH', `/notebooks/${s.notebook_id}/sections/${s.id}`, { body: t, was: s.body })).body; } })), another(kit(), s.body), h('h3', { id: 'checks' }, 'Before you move on'),
    questions(s.checks, 'Check my answers', (answers) => api('POST', `${base()}/sections/${s.id}/check`, { answers }), (r) => {
      nb.mistakes = r.mistakes;
      if (!r.passed) { after.replaceChildren(h('p', {}, 'Look again at the ones marked wrong, then try once more.')); return; }
      const first = !s.done; s.done = 1; s.done_at ??= Date.now(); nb.nextAt = r.nextAt; drawShelf();
      const book = nb; api('GET', base()).then((got) => { book.cards = got.cards; }).catch(() => {}); burst(after);
      const next = nb.sections.find((x) => !x.done), chapterDone = s.chapter && nb.sections.every((x) => x.chapter !== s.chapter || x.done);
      if (first) { if (!next) celebrate(`You finished ${nb.title}!`, 'Every lesson done. That is a real climb.', true); else if (chapterDone) celebrate('Chapter complete!', s.chapter, true); else celebrate('Lesson done!', 'Its questions come back as cards tomorrow.'); }
      if (next && nb.nextAt) { after.replaceChildren(restCard({ h, nb, clockWords })); return; }
      after.replaceChildren(h('div', { class: 'row' }, h('strong', {}, next ? 'Section done.' : 'That was the last section. Route complete.'), next && h('button', { class: 'btn go', onclick: () => go(`#/n/${nb.id}/route/${next.id}`) }, `Next: ${next.title}`)));
    }), after, reading(s));
}
function reading(s) {
  const refs = (nb.refs ?? []).filter((r) => r.chapter === s.chapter);
  return refs.length > 0 && h('details', { class: 'wide reading' }, h('summary', {}, 'Read more about this chapter'), h('p', { class: 'soft small' }, 'Free pages on other sites. They open in a new tab.'), readMore(h, refs));
}

function ring(score, total) {
  const s = h('span', { class: 'ring', 'aria-hidden': 'true' });
  s.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle class="got" cx="20" cy="20" r="16" pathLength="1"/></svg>';
  s.querySelector('.got').style.setProperty('--got', score / total);
  return s;
}
let group = 0;
function questions(list, label, submit, onResult, { blanks = false } = {}) {
  const name = `q${++group}`, result = h('p', { role: 'status' });
  const sets = list.map((q, i) => h('fieldset', {}, h('legend', {}, `${i + 1}. ${q.question}`), q.options.map((o, k) => h('label', { class: 'opt' }, h('input', { type: 'radio', name: `${name}-${i}`, value: k }), inline(o))), h('div', { class: 'why' })));
  sets.forEach((f, i) => { const l = f.querySelector('legend'); l.replaceChildren(`${i + 1}. `, inline(list[i].question)); });
  const run = (forced) => {
    if (btn.disabled) return;
    const answers = sets.map((f) => { const c = f.querySelector('input:checked'); return c ? Number(c.value) : null; });
    const empty = answers.filter((a) => a === null).length;
    if (empty && blanks && !forced && !confirm(`${plural(empty, 'question')} left blank. Hand in anyway?`)) return;
    if (empty && !blanks) { sets[answers.indexOf(null)].querySelector('input').focus(); return toast('Answer every question first.'); }
    busy(btn, 'Checking', async () => {
      const r = await submit(answers);
      sets.forEach((f, i) => {
        const x = r.results[i];
        [...f.querySelectorAll('.opt')].forEach((o, k) => { o.classList.toggle('right', x.answer === k); o.classList.toggle('wrong', !x.right && answers[i] === k); });
        f.querySelector('.why').replaceChildren(...[x.right ? h('strong', {}, 'Right. ') : h('strong', {}, 'Not quite. '), x.why ? inline(x.why) : '', ' ', x.why?.includes(`[${x.passage}]`) ? '' : cite(x.passage)]);
      });
      result.replaceChildren(ring(r.score, r.total), `${r.score} of ${r.total} right`);
      onResult(r);
    });
  };
  const btn = h('button', { class: 'btn go', onclick: () => run(false) }, label);
  const form = h('div', { class: 'stack wide' }, sets, h('div', { class: 'row' }, btn, result));
  form.submit = () => run(true);
  form.lock = () => { sets.forEach((f) => { f.disabled = true; }); btn.hidden = true; };
  return form;
}
function inline(text) { const p = prose(text); const s = h('span'); s.append(...(p.children.length === 1 && p.firstElementChild.tagName === 'P' ? p.firstElementChild.childNodes : p.childNodes)); return s; }

function reviewer(cards) {
  const box = h('section', { class: 'sheet stack', 'aria-label': 'Card review' });
  const next = () => {
    // The card closest to being forgotten comes first.
    const now = Date.now(), late = (c) => (now - c.due) / Math.max(1, c.interval), due = cards.filter((c) => c.due <= now).sort((a, b) => late(b) - late(a)), c = due[0];
    if (!c) { const soon = Math.min(...cards.map((x) => x.due)); const mins = Math.max(1, Math.round((soon - now) / 60000)); box.replaceChildren(h('h2', {}, 'Nothing due right now'), h('p', {}, `The next card comes back in ${mins < 60 ? plural(mins, 'minute') : mins < 1440 ? plural(Math.round(mins / 60), 'hour') : plural(Math.round(mins / 1440), 'day')}.`)); return; }
    const front = h('div', { class: 'face' }, inline(c.front)), back = h('div', { class: 'face back', inert: true }, h('small', { class: 'soft' }, inline(c.front)), h('div', {}, inline(c.back), ' ', cite(c.passage)));
    const face = h('div', { class: 'card' }, h('div', { class: 'turner' }, front, back)), bar = h('div', { class: 'row' });
    const flip = h('button', { class: 'btn go', onclick: () => {
      face.classList.add('over'); front.inert = true; back.inert = false;
      bar.replaceChildren(...[['again', 'Forgot'], ['hard', 'Hard'], ['good', 'Got it'], ['easy', 'Easy']].map(([g, l]) => h('button', { class: 'btn', onclick: async () => {
        bar.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        try { Object.assign(c, await api('POST', `/notebooks/${c.notebook_id}/cards/${c.id}/review`, { grade: g })); next(); box.querySelector('button')?.focus(); drawShelf(); } catch (e) { toast(e.message); bar.querySelectorAll('button').forEach((b) => { b.disabled = false; }); }
      } }, l)));
      bar.querySelectorAll('button')[2].focus();
    } }, 'Show answer');
    bar.append(flip);
    box.replaceChildren(h('p', { class: 'soft' }, `${plural(due.length, 'card')} due`, c.notebook && [' · from ', h('a', { href: `#/n/${c.notebook_id}/cards` }, c.notebook)]), face, bar);
  };
  next();
  return box;
}

function episodePage(e) {
  const url = `/api${base()}/episodes/${e.id}`, top = h('div', { class: 'stack wide' });
  let audio = null;
  const turns = e.lines.map((l, i) => {
    const words = h('button', { class: 'say', disabled: true, onclick: () => { audio.currentTime = e.starts[i]; audio.play(); } }, l.text);
    return h('li', { class: `turn ${l.speaker}` }, h('strong', {}, status.hosts[l.speaker]), h('div', {}, words, ' ', cite(l.passage)));
  });
  const mark = (at) => turns.forEach((t, i) => t.classList.toggle('on', i === at));
  const retry = (label) => h('button', { class: 'btn go', onclick: (ev) => busy(ev.target, 'Starting', async () => { Object.assign(e, await api('POST', `${base()}/episodes/${e.id}/voice`)); show(); }) }, label);
  function show() {
    mark(-1);
    if (e.audio) {
      audio = h('audio', { src: `${url}/audio`, preload: 'metadata' });
      const time = h('span', { class: 'soft' }, `0:00 / ${clock(e.seconds)}`), fill = h('i', { class: 'fill' });
      const seek = h('input', { type: 'range', min: 0, max: e.seconds, step: 0.1, value: 0, 'aria-label': 'Position', oninput: () => { audio.currentTime = Number(seek.value); } });
      const segs = e.lines.map((l, i) => { const x = h('i', { class: l.speaker }); x.style.flexGrow = Math.max(0.5, (e.starts[i + 1] ?? e.seconds) - e.starts[i]); return x; });
      const play = h('button', { class: 'play', 'aria-label': 'Play', onclick: () => (audio.paused ? audio.play() : audio.pause()) }, icon('play'));
      const face = () => { play.replaceChildren(icon(audio.paused ? 'play' : 'pause')); play.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause'); top.classList.toggle('playing', !audio.paused); };
      const speed = h('select', { 'aria-label': 'Speed', onchange: () => { audio.playbackRate = Number(speed.value); } }, [0.8, 1, 1.25, 1.5, 2].map((v) => h('option', { value: v, selected: v === 1 }, `${v}×`)));
      audio.ontimeupdate = () => { const t = audio.currentTime, at = e.starts.findLastIndex((s) => s <= t + 0.05); mark(at); segs.forEach((x, i) => x.classList.toggle('on', i <= at)); seek.value = t; fill.style.left = `${(t / e.seconds) * 100}%`; time.textContent = `${clock(t)} / ${clock(e.seconds)}`; };
      audio.onplay = () => { audio.playbackRate = Number(speed.value); face(); }; audio.onpause = face; audio.onended = face;
      turns.forEach((t) => { t.querySelector('.say').disabled = false; });
      top.replaceChildren(audio, h('div', { class: 'deck' }, play, h('div', { class: 'lane' }, segs, fill, seek)), h('div', { class: 'row' }, time, speed, h('a', { class: 'btn', href: `${url}/audio?save=1` }, 'Save audio')));
    } else if (e.voicing?.error) top.replaceChildren(h('p', { role: 'alert' }, e.voicing.error), retry('Voice it again'));
    else if (e.voicing) {
      const done = e.voicing.line / e.lines.length;
      const bar = h('i'); bar.style.width = `${done * 100}%`;
      top.replaceChildren(h('p', {}, `Recording turn ${e.voicing.line + 1} of ${e.lines.length}. You can leave this page; it keeps going.`), h('div', { class: 'meter' }, bar));
      mark(e.voicing.line);
      setTimeout(poll, 1500);
    } else top.replaceChildren(status.voices ? retry('Record the voices') : h('p', { class: 'soft' }, 'To hear this, run npm run get-voice-model and restart Cairn.'));
  }
  async function poll() {
    if (!top.isConnected) return;
    try { Object.assign(e, await api('GET', `${base()}/episodes/${e.id}`)); show(); } catch (err) { top.replaceChildren(h('p', { role: 'alert' }, err.message)); }
  }
  show();
  return h('div', { class: 'stack' }, h('h2', {}, e.title), top, h('ol', { class: 'script sheet wide' }, turns),
    h('p', { class: 'soft small' }, 'The script is AI-written and the voices are synthetic. Open the numbers to check a point against your material.'),
    h('div', { class: 'row' }, h('a', { href: `#/n/${nb.id}/podcast` }, 'All episodes'), h('button', { class: 'link bad', onclick: async () => { if (!confirm(`Delete “${e.title}”?`)) return; try { await api('DELETE', `${base()}/episodes/${e.id}`); go(`#/n/${nb.id}/podcast`); } catch (err) { toast(err.message); } } }, 'Delete episode')));
}
function player(s) {
  if (s.videoId) return youtube(h, s.videoId, s.name);
  if (s.media) return h(s.mime.startsWith('video') ? 'video' : 'audio', { controls: true, src: `/api${base()}/sources/${s.id}/media` });
  return null;
}
const removeSource = (s) => h('button', { class: 'link bad', onclick: async () => { if (!confirm(`Delete “${s.name}”? Links to its passages will stop working.`)) return; try { if (adopt(await api('DELETE', `${base()}/sources/${s.id}`))) { unguard(); go(`#/n/${nb.id}/sources`); } } catch (e) { toast(e.message); } } }, 'Delete source');

function reviewSource(s) {
  const name = h('input', { type: 'text', value: s.name, maxlength: 200 }), area = h('textarea', { value: s.text, placeholder: s.kind === 'youtube' ? 'Write notes as you watch, or paste text you have for this video.' : '' });
  // Resolves to true only if the student is still here and typed nothing more while it saved.
  const put = async (approve) => { const sent = area.value, data = await api('PUT', `${base()}/sources/${s.id}`, { name: name.value, text: sent, approve }); if (!area.isConnected || !adopt(data)) return false; s = nb.sources.find((x) => x.id === s.id); saved = sent; return area.value === sent; };
  const missing = s.kind === 'audio' && (!s.parts.length || s.parts.includes(null));
  let saved = s.text;
  const watch = () => guard(() => area.isConnected && (area.value !== saved || name.value !== s.name), 'Leave without saving your changes?');
  watch();
  const progress = h('span', { class: 'soft', role: 'status' }), problem = h('p', { role: 'alert' });
  const lang = h('select', { 'aria-label': 'Language spoken' }, Object.entries(status.languages || { en: 'English' }).map(([k, l]) => h('option', { value: k }, l)));
  const transcribe = missing && h('button', { class: 'btn go', onclick: (e) => busy(e.target, 'Transcribing', async () => {
    if (!await put(false)) return;
    const book = nb; watch();
    problem.textContent = ''; progress.textContent = 'Preparing the audio';
    const raw = await (await fetch(`/api/notebooks/${book.id}/sources/${s.id}/media`)).arrayBuffer();
    let audio; try { audio = await toParts(raw); } catch { throw new Error('This browser could not read that audio file. Try MP3, M4A or WAV.'); }
    area.disabled = true;
    try {
      for (let i = 0; i < audio.total; i++) {
        if (typeof s.parts[i] === 'string') continue;
        progress.textContent = `Part ${i + 1} of ${audio.total}${status.localSpeech ? '. Keep this page open; each part takes a minute or two.' : ''}`;
        Object.assign(s, await api('POST', `/notebooks/${book.id}/sources/${s.id}/part/${i}/${audio.total}?lang=${lang.value}`, audio.part(i)));
        saved = area.value = s.text;
      }
    } catch (err) { problem.textContent = err.message; return; } finally { area.disabled = false; progress.textContent = ''; }
    if (area.isConnected) paint();
  }) }, s.parts.length ? 'Transcribe the missing parts' : status.localSpeech ? 'Transcribe on this computer' : 'Transcribe with AI');
  return [h('div', { class: 'review' },
    h('div', { class: 'notice' }, h('strong', {}, 'Check this before you study from it. '), { audio: 'AI mishears names, numbers and technical words. Play the recording and fix what is wrong.', topic: 'The AI wrote this from general knowledge, so it can be wrong. Correct it or cut what you do not need.', youtube: 'Your lessons, notes and cards are made from the text below.' }[s.kind] || 'Fix anything that was read badly and cut parts you do not need.'),
    player(s), transcribe && h('div', { class: 'row' }, lang, transcribe, progress), problem,
    h('label', { class: 'field' }, 'Name', name), h('label', { class: 'field' }, 'Text', area),
    h('div', { class: 'row' }, h('button', { class: 'btn' + (missing ? '' : ' go'), onclick: (e) => { if (missing && s.parts.length && !confirm('Some parts are not transcribed yet. Use it anyway?')) return; busy(e.target, 'Saving', async () => { const ok = await put(true); drawShelf(); if (ok) { unguard(); go(`#/n/${nb.id}/route`); } }); } }, 'Looks right, use it'),
      h('button', { class: 'btn', onclick: (e) => busy(e.target, 'Saving', async () => { if (await put(false)) paint(); toast('Draft saved.'); }) }, 'Save draft'), removeSource(s)))];
}
function readSource(s, lit) {
  const list = nb.passages.filter((p) => p.source_id === s.id);
  const body = h('div', { class: 'sheet stack' }, list.map((p) => h('div', { class: 'wide' }, h('small', { class: 'soft' }, String(p.n)), passageText(p, s, p.n === lit))));
  if (lit) requestAnimationFrame(() => body.querySelector('.lit')?.scrollIntoView({ block: 'center' }));
  return [h('div', { class: 'row between' }, h('h2', {}, s.name), removeSource(s)), player(s), body];
}

// ---------- daily goal, textbooks and review ----------
const day = daily({ h, api, toast, icon });
const focus = createFocus({ h, icon, toast });
const account = createAccount({ h, api, toast, icon });
const shelves = library({ h, api, busy, go, prose, inline, terrain, plural, cheer: () => confetti(), name: () => account.name() ?? '' });
const lookup = desk({ h, inline, print: true, link: (id) => `#/desk/${id}` });
const search = finder({ h, api, icon, desk: lookup, openBoard: (id) => wall.open(id) });
// ---------- homework planner ----------
async function plannerPage(books) {
  const tasks = await api('GET', '/tasks'), d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const keep = { add: (t) => api('POST', '/tasks', t), change: (id, what) => api('PATCH', `/tasks/${id}`, what), remove: (id) => api('DELETE', `/tasks/${id}`) };
  return h('div', { class: 'page' }, h('header', { class: 'hero low sky' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 83, true), h('h1', {}, 'Planner'), h('p', {}, 'Homework, projects and tests, soonest first.')),
    planner(h, tasks, today, keep, { subjects: [...new Set([...books.map((b) => b.title), ...tasks.map((t) => t.about).filter(Boolean)])], trouble: (e) => toast(e.message) }));
}
const dueBox = (x) => x.due?.length > 0 && h('section', { class: 'group' }, h('h2', {}, 'Due soon'), h('div', { class: 'sheet wide stack' }, h('ul', { class: 'due-soon wide' }, x.due.map((t) => h('li', {}, h('span', {}, h('strong', {}, t.title), t.about && `, ${t.about}`), h('small', { class: t.due < x.today ? 'late' : '' }, dueText(t.due, x.today))))), h('a', { class: 'btn', href: '#/planner' }, 'Open planner')));
// ---------- the daily mix and milestones ----------
async function mixPage() {
  const m = await api('GET', '/mix'), note = h('p', { class: 'soft' }, m.last ? `Today’s best: ${m.last[0]} of ${m.last[1]}. New questions come tomorrow.` : 'Ten questions, most of them from the textbooks you have started. New ones come every day.');
  return h('div', { class: 'page' }, h('a', { class: 'back-link', href: '#/' }, '‹ Home'), h('div', {}, h('h1', {}, 'Daily mix'), note), h('div', { class: 'wide' }, drill({ h, inline }, () => m.questions, { done: async (right, total) => { try { const { last } = await api('POST', '/mix', { right, total }); note.textContent = `Today’s best: ${last[0]} of ${last[1]}. New questions come tomorrow.`; if (right === total) celebrate('A perfect mix!', `All ${total} right.`); } catch (e) { toast(e.message); } } })),
    h('p', { class: 'soft' }, 'Mixing subjects feels harder than doing one at a time, and it helps you remember more.'));
}
async function medalPage() {
  const m = await api('GET', '/milestones'), n = Object.keys(m.got).length;
  return h('div', { class: 'page' }, h('header', { class: 'hero low gold' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 61, true), h('h1', {}, 'Milestones'), h('p', {}, n ? `${plural(n, 'medal')} earned so far.` : 'Medals for lessons, streaks, quizzes and more. Your first one is one lesson away.')), medalWall(h, m.got, m.counts));
}
// After anything is saved, see whether it earned a medal. Checks are grouped so that a burst of saves asks once.
let medalTimer;
function lookForMedals() {
  clearTimeout(medalTimer);
  medalTimer = setTimeout(async () => { const m = await api('GET', '/milestones').catch(() => null); if (!m?.fresh.length) return; celebrate(m.fresh.length > 1 ? `${m.fresh.length} new medals!` : `New medal: ${m.fresh[0].title}`, m.fresh.map((x) => x.about).join('. ') + '.', true); if (location.hash === '#/milestones') render(); }, 1500);
}
const workout = gym({ h, inline, link: (id) => `#/practice/${id}` }, (id) => suits(id).length > 0 && { id, title: 'Practice for your textbook' });
const lab = labs({ h, link: (id) => `#/lab/${id}` });
function labPage(id) {
  const p = id && lab.page(id);
  return p ? h('div', { class: 'page' }, h('a', { class: 'back-link', href: '#/lab' }, '‹ All experiments'), h('div', {}, h('h1', {}, p.title), h('p', { class: 'soft' }, p.about)), p.body)
    : h('div', { class: 'page' }, h('header', { class: 'hero low sky' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 57, true), h('h1', {}, 'The lab'), h('p', {}, 'Experiments you can play with. Change one thing at a time and watch what happens.')), lab.index());
}
function gymPage(id) {
  const p = id && workout.page(id);
  return p ? h('div', { class: 'page' }, h('a', { class: 'back-link', href: '#/practice' }, '‹ All practice'), h('h1', {}, p.title), p.body)
    : h('div', { class: 'page' }, h('header', { class: 'hero low sky' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 23, true), h('h1', {}, 'Practice problems'), h('p', {}, 'New questions every time, with the working shown: math, science, verbs, capitals and words.')), workout.index());
}
function lookPage() {
  let l; try { l = JSON.parse(localStorage.getItem('look')); } catch { /* the usual look */ }
  return h('div', { class: 'page' }, h('div', {}, h('h1', {}, 'Colors and text'), h('p', { class: 'soft' }, 'Make Cairn comfortable to read. This device remembers your choice.')), lookPanel(h, l, (x) => localStorage.setItem('look', JSON.stringify(x))));
}
function deskPage(id) {
  const p = id && lookup.page(id);
  return p ? h('div', { class: 'page' }, h('a', { class: 'back-link', href: '#/desk' }, '‹ Reference desk'), h('div', {}, h('h1', {}, p.title), h('p', { class: 'soft' }, p.about)), p.body)
    : h('div', { class: 'page' }, h('header', { class: 'hero low dusk' }, terrain(h('canvas', { 'aria-hidden': 'true' }), 41, true), h('h1', {}, 'Reference desk'), h('p', {}, 'Formulas, dates, verbs and handy tools for homework.')), lookup.index());
}
addEventListener('studychange', () => { $('#chip')?.replaceChildren(...[day.chip()].filter(Boolean)); $('#today')?.replaceChildren(...[day.card()].filter(Boolean)); });
addEventListener('lessonopen', () => render());
const clockWords = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), two = (n) => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; };
async function reviewPage() {
  const cards = await api('GET', '/review');
  return h('div', { class: 'page' }, h('h1', {}, 'Review'), h('p', { class: 'soft' }, 'Cards from all your notebooks, starting with the ones you are closest to forgetting.'),
    cards.length ? reviewer(cards) : h('div', { class: 'notice row' }, pebble('happy'), h('div', { class: 'stack' }, h('h2', {}, 'You’re all caught up'), h('p', {}, 'Nothing is due. Finish a lesson and its questions turn up here tomorrow.'))), h('a', { href: '#/' }, 'Back to Home'));
}

// Flashcards from a new source are written in the background; say so when they are ready.
const watching = new Set();
async function watchCards(id) {
  if (watching.has(id)) return;
  watching.add(id); toast('Making flashcards from what you added.');
  try {
    let j;
    do { await new Promise((r) => setTimeout(r, 2000)); j = await api('GET', `/notebooks/${id}/card-job`); } while (j.busy);
    const got = await api('GET', `/notebooks/${id}`), here = nb?.id === id, none = here && !nb.cards.length;
    if (here) { nb.cards = got.cards; nb.cardJob = got.cardJob; }
    if (j.made) toast(`${plural(j.made, 'flashcard')} ready in “${got.title}”.`); else if (j.error) toast(`The flashcards could not be made: ${j.error}`);
    if (none && /\/(cards|games)$/.test(location.hash)) paint();
    drawShelf();
  } catch { /* the notebook was deleted, or the app stopped */ } finally { watching.delete(id); }
}

// ---------- routing ----------
let current = location.hash;
function paint() {
  unguard();
  const [, , , tab = 'route', ...rest] = location.hash.split('/');
  main.replaceChildren(shell(pages[tab] ? tab : 'route', ...(pages[tab] || pages.route)(...rest).filter(Boolean)));
  document.title = `${nb.title} · Cairn`;
  const pill = $('.tabs .pill'), r = pill.getBoundingClientRect(), old = lastPill;
  lastPill = r;
  if (old && Math.abs(old.top - r.top) < 4 && old.left !== r.left && !matchMedia('(prefers-reduced-motion: reduce)').matches) pill.animate([{ transform: `translateX(${old.left - r.left}px) scaleX(${old.width / r.width})` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
// Entrance motion plays when you move to a page, not each time part of it redraws.
let lastPill, entering;
function enter() { main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter'); clearTimeout(entering); entering = setTimeout(() => main.classList.remove('enter'), 900); }
async function render() {
  const mine = ++renderId, [, page, id] = location.hash.split('/');
  try {
    if (page === 'n') {
      const got = await api('GET', `/notebooks/${Number(id)}`);
      if (mine !== renderId) return;
      nb = got;
      if (got.cardJob?.busy) watchCards(got.id); if (!shelf.childElementCount) allFolders = await api('GET', '/folders'); paint(); enter(); await drawShelf();
    } else {
      nb = null; unguard();
      const [books] = await Promise.all([drawShelf(), day.load()]);
      const view = page === 'textbooks' ? await (id ? shelves.book(id, location.hash.split('/')[3]) : shelves.shelf()) : page === 'lab' ? labPage(id) : page === 'paths' ? await shelves.trails(id) : page === 'desk' ? deskPage(id) : page === 'practice' ? gymPage(id) : page === 'look' ? lookPage() : page === 'planner' ? await plannerPage(books) : page === 'mix' ? await mixPage() : page === 'milestones' ? await medalPage() : page === 'review' ? await reviewPage() : page === 'new' ? h('div', { class: 'page' }, h('h1', {}, 'New notebook'), h('p', { class: 'soft' }, 'What do you want to study from?'), intake()) : home(books, (await api('GET', '/review').catch(() => []))[0], await api('GET', '/home').catch(() => null));
      if (mine !== renderId) return;
      main.replaceChildren(view); enter(); dispatchEvent(new Event('studychange')); document.title = { new: 'New notebook · Cairn', textbooks: 'Textbooks · Cairn', desk: 'Reference desk · Cairn', paths: 'Learning paths · Cairn', lab: 'The lab · Cairn', review: 'Review · Cairn', planner: 'Planner · Cairn', practice: 'Practice · Cairn', look: 'Colors and text · Cairn', mix: 'Daily mix · Cairn', milestones: 'Milestones · Cairn' }[page] ?? 'Cairn';
    }
  } catch (e) {
    if (mine !== renderId) return;
    main.replaceChildren(h('div', { class: 'page' }, h('h1', {}, 'This page could not be opened'), h('p', {}, e.message), h('a', { href: '#/' }, 'Back to Home')));
  }
}
addEventListener('hashchange', () => {
  if (location.hash === current || account.locked()) return;
  if (leave && !leave()) { history.replaceState(null, '', current || '#/'); return; }
  current = location.hash; shelf.classList.remove('open'); unguard(); $('#toast').textContent = ''; render().then(() => scrollTo(0, location.hash.split('/').length > 5 ? scrollY : 0));
});
// Cairn opens on the home page, and a refresh goes there too. Only a link opened in a new tab from another Cairn tab keeps its place.
const HOUR = 3600000, stamp = (k) => { try { localStorage.setItem(k, String(Date.now())); } catch { /* private browsing */ } }, since = (k) => { try { return Date.now() - (Number(localStorage.getItem(k)) || 0); } catch { return Infinity; } };
if (/^#\/./.test(location.hash) && (performance.getEntriesByType('navigation')[0]?.type === 'reload' || since('alive') > 15000)) { history.replaceState(null, '', '#/'); current = location.hash; }
// Left open and forgotten for hours, it goes home too, unless something is going on.
let used = Date.now();
const goHome = () => { if (Date.now() - used > 3 * HOUR && /^#\/(n|review)\b/.test(location.hash) && !leave && !dirty?.() && !document.querySelector('dialog[open], .playing')) go('#/'); };
setInterval(() => { if (document.hidden) return; goHome(); used = Date.now(); stamp('alive'); }, 10000);
addEventListener('visibilitychange', () => { if (!document.hidden) { goHome(); used = Date.now(); } });
addEventListener('pagehide', () => { try { localStorage.removeItem('alive'); } catch { /* private browsing */ } });
addEventListener('beforeunload', (e) => { if (dirty?.()) e.preventDefault(); });
await account.load(); cookieNotice(h);
scene($('#scene'));
if (account.locked()) { document.body.classList.add('locked'); main.replaceChildren(account.gate()); await new Promise(() => {}); }
status = await api('GET', '/status').catch(() => ({}));
await day.load().catch(() => {});
await render();
const askGoal = () => { if (study && !study.goal && !sessionStorage.getItem('goal-later')) day.chooseGoal(true); };
if (account.isNew()) account.welcome(askGoal); else askGoal();
