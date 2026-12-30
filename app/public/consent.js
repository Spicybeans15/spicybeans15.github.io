// The cookie notice, and asking before a YouTube video connects to Google.
// Cairn's own cookies only keep people signed in, so the choice here is about YouTube.
const KEY = 'videos', kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } }, keep = (v) => { try { localStorage.setItem(KEY, v); } catch { /* private browsing */ } };
export function cookieNotice(h, again = false) {
  document.querySelector('.cookies')?.remove(); if (kept() && !again) return;
  const back = document.activeElement, pick = (v) => { keep(v); box.remove(); if (again) back?.focus?.(); };
  const box = h('section', { class: 'cookies', role: 'region', 'aria-label': 'Cookie choices' }, h('p', {}, h('strong', {}, 'Cookies in Cairn'), h('span', {}, 'Cairn’s own cookies only keep you signed in. Playing a YouTube video lets Google store data in your browser too. May videos load without asking? ', h('a', { href: '/cookies', target: '_blank', rel: 'noopener' }, 'Cookie policy'))),
    h('div', {}, h('button', { class: 'btn', type: 'button', onclick: () => pick('ask') }, 'Ask me each time'), h('button', { class: 'btn', type: 'button', onclick: () => pick('yes') }, 'Allow videos')));
  document.body.append(box); if (again) box.querySelector('button').focus();
}
export function youtube(h, id, title) {
  const frame = (auto) => h('iframe', { src: `https://www.youtube-nocookie.com/embed/${id}${auto ? '?autoplay=1' : ''}`, title, allow: 'fullscreen; encrypted-media; autoplay', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' });
  if (kept() === 'yes') return frame(false);
  const box = h('div', { class: 'yt-ask' }, h('strong', {}, title), h('p', {}, 'This video comes from YouTube. Playing it connects you to Google, which may store data in your browser.'), h('button', { class: 'btn go', type: 'button', onclick: () => { const f = frame(true); box.replaceWith(f); f.focus(); } }, 'Play the video'));
  return box;
}
