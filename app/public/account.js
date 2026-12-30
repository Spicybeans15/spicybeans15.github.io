// Sign up, sign in and the profile picture. Each account keeps its own notebooks, cards, goal and streak.
import { avatar, nameOf } from './avatars.js';
import { pebble } from './mascot.js';

// The privacy policy and terms are plain pages that anyone can open without signing in.
export const legal = (h, tab) => h('p', { class: 'legal-links' }, [['/privacy', 'Privacy policy'], ['/terms', 'Terms of service'], ['/cookies', 'Cookies']].map(([href, words]) => h('a', { href, ...(tab && { target: '_blank', rel: 'noopener' }) }, words)));

export function createAccount({ h, api, toast, icon }) {
  let me = { user: null, avatars: [], work: false };
  const load = async () => { me = await api('GET', '/account').catch(() => me); };
  const restart = () => { sessionStorage.removeItem('goal-later'); location.hash = '#/'; location.reload(); };
  function sheet(label, ...kids) { const d = h('dialog', { class: 'goal account', 'aria-label': label }, ...kids); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); return d; }
  function pictures(chosen, onpick) {
    const all = me.avatars.map((id) => h('label', { class: 'portrait', title: nameOf(id) }, h('input', { type: 'radio', name: 'face', value: id, checked: id === chosen, 'aria-label': nameOf(id), onchange: () => onpick(id) }), avatar(id)));
    return h('fieldset', { class: 'faces' }, h('legend', {}, 'Pick your picture'), h('div', {}, all));
  }
  // --- Continue with Google. The person who runs Cairn sets it up once; until then the button explains how. ---
  const G = [['#4285F4', 'M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z'], ['#34A853', 'M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z'], ['#FBBC05', 'M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86z'], ['#EA4335', 'M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z']];
  const mark = () => { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); for (const [fill, d] of G) { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', fill); p.setAttribute('d', d); s.append(p); } return s; };
  const withGoogle = (more = () => ({}), problem = null, words = 'Continue with Google') => h('button', { class: 'btn google', type: 'button', onclick: async (e) => {
    if (!me.google) return setup(); const b = e.currentTarget; b.disabled = true;
    try { sessionStorage.removeItem('goal-later'); location.assign((await api('POST', '/account/google', more())).url); } catch (err) { if (problem) problem.textContent = err.message; else toast(err.message); b.disabled = false; }
  } }, mark(), words);
  const or = () => h('p', { class: 'or' }, h('span', {}, 'or'));
  async function setup() {
    let info; try { info = await api('GET', '/account/google'); } catch (e) { return toast(e.message); }
    const id = h('input', { type: 'text', autocomplete: 'off', required: true, placeholder: 'Ends in .apps.googleusercontent.com' }), secret = h('input', { type: 'password', autocomplete: 'off', required: true }), problem = h('p', { role: 'alert', class: 'wrong-note' });
    const go = (href, words) => h('a', { href, target: '_blank', rel: 'noopener' }, words);
    const d = sheet('Set up Google sign-in', h('h2', {}, 'Set up Google sign-in'), h('p', { class: 'soft' }, 'Google needs to know about Cairn once. It takes about five minutes and is free. After that, signing in is one click.'),
      h('ol', { class: 'steps-list' }, h('li', {}, 'Open ', go('https://console.cloud.google.com/auth/overview', 'Google Auth Platform'), ' and sign in. Make a project if it asks, and name it Cairn.'), h('li', {}, 'Press Get started. App name: Cairn. Audience: External. Fill in your own email where it asks.'), h('li', {}, 'Open ', go('https://console.cloud.google.com/auth/clients', 'Clients'), ', press Create client and choose Web application.'),
        h('li', {}, 'Under “Authorized redirect URIs”, add ', info.addresses.length > 1 ? 'both of these, exactly:' : 'this, exactly:', info.addresses.map((a) => h('code', { class: 'copy-me' }, a))), h('li', {}, 'Press Create. Copy the client ID and client secret into the boxes below.'), h('li', {}, 'Open ', go('https://console.cloud.google.com/auth/audience', 'Audience'), ' and press Publish app, or add yourself under Test users.')),
      h('form', { class: 'stack', onsubmit: async (e) => { e.preventDefault(); problem.textContent = ''; try { await api('POST', '/account/google/setup', { id: id.value, secret: secret.value }); await load(); d.close(); document.querySelectorAll('dialog.account').forEach((x) => x.close()); toast('Google sign-in is ready.'); door(me.user ? 'in' : 'up'); } catch (err) { problem.textContent = err.message; } } },
        h('label', { class: 'field' }, 'Client ID', id), h('label', { class: 'field' }, 'Client secret', secret), h('p', { class: 'soft small' }, 'These stay in Cairn’s data folder on this computer.'), problem, h('div', { class: 'row' }, h('button', { class: 'btn go', type: 'submit' }, 'Save'), h('button', { class: 'link', type: 'button', onclick: () => d.close() }, 'Not now'))));
  }
  function door(start = 'up', { first = false, after = () => {} } = {}) {
    let mode = start, face = me.avatars[Math.floor(Math.random() * me.avatars.length)], going = false;
    const body = h('div', { class: 'stack' }), d = sheet('Your account', body);
    d.addEventListener('close', () => { if (!going) after(); });
    function draw() {
      const up = mode === 'up';
      const name = h('input', { type: 'text', autocomplete: 'username', maxlength: 24, required: true }), pw = h('input', { type: 'password', autocomplete: up ? 'new-password' : 'current-password', maxlength: 200, required: true });
      const agree = h('input', { type: 'checkbox', required: up }), page = (href, words) => h('a', { href, target: '_blank', rel: 'noopener' }, words), keep = h('input', { type: 'checkbox', checked: true }), problem = h('p', { role: 'alert', class: 'wrong-note' }), send = h('button', { class: 'btn go', type: 'submit' }, up ? 'Create my account' : 'Sign in');
      body.replaceChildren(h('div', { class: 'row goal-top' }, pebble(up ? 'wave' : 'happy'), h('div', {}, h('h2', {}, up ? (first ? 'Welcome to Cairn. Want to save your progress?' : 'Create your account') : 'Welcome back'), h('p', { class: 'soft' }, up ? 'Your notebooks, cards, goal and streak stay with your account.' : 'Sign in to pick up where you left off.'))),
        up && h('label', { class: 'check' }, agree, h('span', {}, 'I am 13 or older, or a parent or guardian set this up with me. I agree to the ', page('/terms', 'terms'), ' and have read the ', page('/privacy', 'privacy policy'), '.')),
        withGoogle(() => { if (up && !agree.checked) { agree.focus(); throw new Error('Tick the box about your age and the terms first.'); } return { keep: me.work && keep.checked, avatar: face, agree: up && agree.checked }; }, problem), or(),
        h('form', { class: 'stack', onsubmit: async (e) => {
          e.preventDefault(); problem.textContent = ''; if (up && !agree.checked) { agree.focus(); problem.textContent = 'Tick the box about your age and the terms first.'; return; } send.disabled = true;
          try { await api('POST', `/account/${up ? 'signup' : 'signin'}`, up ? { name: name.value, password: pw.value, avatar: face, agree: agree.checked, keep: me.work && keep.checked } : { name: name.value, password: pw.value }); going = true; restart(); } catch (err) { problem.textContent = err.message; send.disabled = false; }
        } }, h('label', { class: 'field' }, 'Username', name), h('label', { class: 'field' }, up ? 'Password (at least 8 characters)' : 'Password', pw),
          up && pictures(face, (id) => { face = id; }),
          up && me.work && h('label', { class: 'check' }, keep, 'Move the notebooks already on this computer into my account'),
          up && h('p', { class: 'soft small' }, 'Accounts are kept on this computer for now. A lost password can’t be reset, so pick one you’ll remember and don’t use anywhere else.'),
          problem, h('div', { class: 'row' }, send, h('button', { class: 'btn', type: 'button', onclick: () => { mode = up ? 'in' : 'up'; draw(); } }, up ? 'I have an account' : 'Create an account'), h('button', { class: 'link', type: 'button', onclick: () => d.close() }, first ? 'Continue without one' : 'Cancel')), legal(h, true)));
      name.focus();
    }
    draw();
  }
  function profile() {
    let face = me.user.avatar; const big = h('div', { class: 'big-face' }, avatar(face));
    const d = sheet('Your profile', h('div', { class: 'row goal-top' }, big, h('div', {}, h('h2', {}, me.user.name), h('p', { class: 'soft' }, 'Your progress is saved to this account.'))), pictures(face, (id) => { face = id; big.replaceChildren(avatar(id)); }),
      me.user.google ? h('p', { class: 'soft small' }, 'Connected to Google.') : withGoogle(undefined, null, 'Connect Google'),
      h('div', { class: 'row' }, h('button', { class: 'btn go', type: 'button', onclick: async () => { try { me = await api('PATCH', '/account', { avatar: face }); slot(); d.close(); } catch (e) { toast(e.message); } } }, 'Save picture'), h('button', { class: 'btn', type: 'button', onclick: async () => { try { await api('POST', '/account/signout'); restart(); } catch (e) { toast(e.message); } } }, 'Sign out'), h('button', { class: 'link', type: 'button', onclick: () => d.close() }, 'Close')), h('p', {}, h('button', { class: 'link bad', type: 'button', onclick: () => { d.close(); erase(); } }, 'Delete my account and data')));
  }
  function erase() {
    const name = h('input', { type: 'text', autocomplete: 'off', required: true }), pw = h('input', { type: 'password', autocomplete: 'current-password' }), problem = h('p', { role: 'alert', class: 'wrong-note' });
    const d = sheet('Delete your account', h('h2', {}, 'Delete your account?'), h('p', {}, `This removes ${me.user.name} and everything in it: notebooks, recordings, cards, whiteboards, goals and streaks. It can’t be undone. To keep a copy, export your notebooks first.`),
      h('form', { class: 'stack', onsubmit: async (e) => { e.preventDefault(); problem.textContent = ''; try { await api('DELETE', '/account', { name: name.value, password: pw.value }); restart(); } catch (err) { problem.textContent = err.message; } } },
        h('label', { class: 'field' }, `Type ${me.user.name} to confirm`, name), h('label', { class: 'field' }, me.user.google ? 'Password (leave empty if you only use Google)' : 'Password', pw), problem, h('div', { class: 'row' }, h('button', { class: 'btn', type: 'submit' }, 'Delete everything'), h('button', { class: 'btn go', type: 'button', onclick: () => d.close() }, 'Keep my account'))));
  }
  // On another device, over the private link: a sign-in page and nothing else.
  function gate() {
    const name = h('input', { type: 'text', autocomplete: 'username', maxlength: 24, required: true }), pw = h('input', { type: 'password', autocomplete: 'current-password', maxlength: 200, required: true }), problem = h('p', { role: 'alert', class: 'wrong-note' }), send = h('button', { class: 'btn go', type: 'submit' }, 'Sign in');
    return h('div', { class: 'gate sheet' }, h('div', { class: 'row goal-top' }, pebble('wave'), h('div', {}, h('h1', {}, 'Welcome back'), h('p', { class: 'soft' }, 'Sign in to pick up where you left off.'))),
      me.google && [withGoogle(undefined, problem), or()],
      h('form', { class: 'stack', onsubmit: async (e) => { e.preventDefault(); problem.textContent = ''; send.disabled = true; try { await api('POST', '/account/signin', { name: name.value, password: pw.value }); restart(); } catch (err) { problem.textContent = err.message; send.disabled = false; } } },
        h('label', { class: 'field' }, 'Username', name), h('label', { class: 'field' }, 'Password', pw), problem, send, h('p', { class: 'soft small' }, 'No account yet? Make one in Cairn on the main computer, then come back here.')), legal(h));
  }
  const el = h('div', { class: 'who' });
  function slot() {
    el.replaceChildren(me.user ? h('button', { class: 'theme me', type: 'button', onclick: profile, 'aria-label': `${me.user.name}, your profile` }, avatar(me.user.avatar), h('span', {}, me.user.name)) : h('button', { class: 'theme', type: 'button', onclick: () => door('in') }, icon('user'), 'Sign in or sign up'));
    return el;
  }
  return { load, gate, locked: () => Boolean(me.link && !me.user), button: slot, name: () => me.user?.name, isNew: () => !me.user && me.avatars.length > 0 && !localStorage.getItem('no-account'), welcome: (after) => { localStorage.setItem('no-account', '1'); door('up', { first: true, after }); } };
}
