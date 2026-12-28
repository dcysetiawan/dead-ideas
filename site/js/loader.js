// Runs before everything else: Gus digs, and the hole is as deep as the share of the cemetery that has arrived.
const loader = (() => {
  const $ = (id) => document.getElementById(id), box = $('load'), FILES = 9, born = performance.now(), DEEP = 74;
  const LINES = [[0, 'Digging'], [.3, 'Found a shoe. Not it.'], [.62, 'Mind the mole'], [.97, 'Clonk.']];
  let goal = .06, shown = 0, seen = 0, over = false, line = -1, last = born;
  const files = new PerformanceObserver((l) => { seen += l.getEntries().filter((e) => /\.js(\?|$)/.test(e.name) && !/loader\.js/.test(e.name)).length; api.set(.06 + .64 * Math.min(1, seen / FILES)); });
  try { files.observe({ type: 'resource', buffered: true }); } catch {}
  function show() {
    const d = shown * DEEP; $('pit').setAttribute('height', 6 + d); $('digger').setAttribute('transform', `translate(0 ${d})`); $('heap').setAttribute('transform', `translate(236 132) scale(${.25 + shown * .75} ${.12 + shown * .88})`);
    const n = LINES.findLastIndex((l) => shown >= l[0]); if (n !== line) { line = n; $('loadText').textContent = LINES[n][1]; if (n === 3) box.classList.add('clonk'); }
  }
  function step(now) { if (over) return; requestAnimationFrame(step); const dt = Math.min(.1, (now - last) / 1000); last = now; shown = Math.min(goal, shown + Math.max(0, dt) * .42); show(); }
  requestAnimationFrame(step);
  const api = {
    set(v) { goal = Math.max(goal, v); },
    fail(text = 'The cemetery could not load. Check your connection.') { if (over) return; over = true; box.classList.add('fail'); $('loadText').textContent = text; $('reload').hidden = false; $('reload').onclick = () => location.reload(); },
    // resolves once the shovel has reached the coffin, so a fast connection still sees it
    async full() { goal = 1; while (!over && shown < 1) await new Promise((r) => setTimeout(r, 40)); if (!over) await new Promise((r) => setTimeout(r, 420)); },
    open(now) { if (over) return; over = true; files.disconnect(); if (now) return box.remove(); const r = $('pit').getBoundingClientRect(); box.style.setProperty('--cx', r.x + r.width / 2 + 'px'); box.style.setProperty('--cy', r.y + r.height * .62 + 'px'); box.classList.add('open'); setTimeout(() => box.remove(), 1700); },
  };
  // only our own failures count, not those of a browser extension
  const ours = (from) => /cdn\.jsdelivr\.net/.test(from) || String(from).includes(location.host), sorry = () => api.fail('This browser could not start the 3D cemetery. Try again, or open it in another browser.');
  addEventListener('error', (e) => { if (ours(e.filename || e.error?.stack || '')) sorry(); });
  addEventListener('unhandledrejection', (e) => { if (ours(e.reason?.stack || '')) sorry(); });
  return api;
})();
