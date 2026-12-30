// Runs before the page paints, so the chosen theme never flashes. Dark unless the person picked light.
document.documentElement.dataset.theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
try { const l = JSON.parse(localStorage.getItem('look') || '{}'), d = document.documentElement.dataset; if (/^[a-z]+$/.test(l.color)) d.look = l.color; if (/^[a-z]+$/.test(l.size)) d.size = l.size; if (l.roomy) d.roomy = 'yes'; } catch { /* the usual look */ }
