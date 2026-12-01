/* Daily form: checklist home screen + step by step.
   Home shows every step as a tile. Tap any tile to jump in, or press Start and use Back / Next. */
(function () {
  'use strict';
  const { t, esc, icon, QS, visible, isDone, renderQ, KP } = EZ;
  const { HOUSES: H, L } = DK;
  const VKEY = 'dkrA_guided_view';

  // 7 steps, same as the Step by step version. Each step pulls in one or more groups of questions.
  const STEPS = [
    { id: 'start', title: 'Date and temperatures', icon: 'cal', tiles: [['date', 'Date'], ['temps', 'Egg room and outside temperature']] },
    ...H.map(h => ({ id: h, title: `House ${L(h)}`, icon: 'house', tiles: [[h]], house: true })),
    { id: 'totals', title: 'Check totals', icon: 'eggs', tiles: [['totals']] },
    { id: 'sign', title: 'Sign-off', icon: 'pen', tiles: [['trays', 'Egg trays (Thursdays)'], ['remarks', 'Remarks'], ['sign', 'Checks and signatures']] }
  ];
  const stepQs = st => st.tiles.flatMap(([tile]) => QS.filter(q => q.tile === tile && !q.linear));
  function progress(st) {
    const qs = stepQs(st).filter(q => q.req && visible(q));
    return { done: qs.filter(isDone).length, total: qs.length };
  }
  const finished = st => { const p = progress(st); return p.total === 0 ? false : p.done === p.total; };

  const app = document.getElementById('app');
  const padHost = document.getElementById('ckpad');
  const nav = document.getElementById('gdnav');
  padHost.innerHTML = KP.html();
  KP.attach(padHost.firstElementChild);
  let view = 'home';
  try { view = sessionStorage.getItem(VKEY) || 'home'; } catch (e) { /* storage blocked */ }
  if (view !== 'home' && !STEPS.some(s => s.id === view)) view = 'home';

  /* ---------- home ---------- */
  function startButton() {
    const anyDone = STEPS.some(s => progress(s).done > 0);
    const next = STEPS.find(s => s.id !== 'totals' && !finished(s));
    if (!next) return `<button type="button" class="big-btn gd-start" data-print>All done · Print form</button>`;
    const n = STEPS.indexOf(next) + 1;
    return `<button type="button" class="big-btn gd-start" data-step-go="${next.id}">
      ${anyDone ? `Continue: step ${n}, ${esc(next.title)}` : 'Start'} &#8250;</button>`;
  }
  function homeHTML() {
    return `<div class="ck-home">
      <div class="ck-total"><span>${esc(t('totalToday'))}</span><output data-ez="sub:tot_all"></output></div>
      <div class="gd-startwrap">${startButton()}</div>
      <p class="gd-hint">Or tap any step below to go straight to it.</p>
      <div class="tiles">${STEPS.map((s, i) => `
        <button type="button" class="tile${s.house ? ' house' : ''}" data-step-go="${s.id}">
          <span class="gd-num">${i + 1}</span>
          ${icon(s.icon)}<b>${esc(s.title)}</b><span class="tp" data-tp="${s.id}"></span>
          ${s.house ? `<span class="tile-eggs"><output data-ez="sub:all_${s.id}"></output></span>` : ''}
        </button>`).join('')}</div></div>`;
  }

  /* ---------- one step ---------- */
  function stepHTML(st) {
    const i = STEPS.indexOf(st);
    let html = '';
    st.tiles.forEach(([tile, heading]) => {
      const qs = QS.filter(q => q.tile === tile && !q.linear && visible(q));
      if (!qs.length) return;
      if (heading) html += `<h3 class="ck-sec">${esc(heading)}</h3>`;
      let sec = null;
      qs.forEach(q => {
        if (q.sec && q.sec !== sec) { sec = q.sec; html += `<h3 class="ck-sec">${esc(t(q.sec))}</h3>`; }
        html += renderQ(q);
      });
    });
    return `<div class="ck-task">
      <div class="gd-top">
        <button type="button" class="btn ck-home-btn" data-home>&#8249; Home</button>
        <div class="gd-title"><small>Step ${i + 1} of ${STEPS.length}</small><h1>${icon(st.icon, 'sm')}${esc(st.title)}</h1></div>
        <span class="tp big" data-tp="${st.id}"></span>
      </div>
      <nav class="gd-dots" aria-label="Steps">${STEPS.map((s, j) =>
        `<button type="button" data-step-go="${s.id}" class="${j === i ? 'on' : ''}" data-dot="${s.id}" aria-label="Step ${j + 1}: ${esc(s.title)}">${j + 1}</button>`).join('')}</nav>
      <div class="ck-qs" data-scope>${html}</div>
    </div>`;
  }

  function navHTML(st) {
    const i = STEPS.indexOf(st);
    const prev = STEPS[i - 1], next = STEPS[i + 1];
    return `<div class="ez-nav-in">
      ${prev ? `<button type="button" class="big-btn ghost" data-step-go="${prev.id}">&#8249; Back</button>`
             : `<button type="button" class="big-btn ghost" data-home>&#8249; Home</button>`}
      ${next ? `<button type="button" class="big-btn" data-step-go="${next.id}">Next: ${esc(next.title)} &#8250;</button>`
             : `<button type="button" class="big-btn" data-home>Finish &#8250;</button>`}
    </div>`;
  }

  /* ---------- drawing ---------- */
  function draw(keepScroll) {
    const y = window.scrollY;
    KP.select(null);
    try { sessionStorage.setItem(VKEY, view); } catch (e) { /* storage blocked */ }
    const st = STEPS.find(s => s.id === view);
    document.body.classList.toggle('ck-in-task', !!st);
    document.body.classList.toggle('gd-in-step', !!st);
    app.innerHTML = st ? stepHTML(st) : homeHTML();
    nav.innerHTML = st ? navHTML(st) : '';
    nav.hidden = !st;
    padHost.hidden = !st || !app.querySelector('.disp');
    EZ.bind(app);
    window.scrollTo(0, keepScroll ? y : 0);
    if (st) { const on = app.querySelector('.gd-dots .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  }

  function updateProgress() {
    document.querySelectorAll('[data-tp]').forEach(el => {
      const st = STEPS.find(s => s.id === el.dataset.tp);
      const p = progress(st);
      const done = p.total > 0 && p.done === p.total;
      el.textContent = p.total === 0 ? '' : done ? '✓ Done' : `${p.done} of ${p.total} done`;
      el.classList.toggle('done', done);
      const tile = el.closest('.tile');
      if (tile) { tile.classList.toggle('done', done); tile.classList.toggle('some', p.done > 0 && !done); }
    });
    document.querySelectorAll('[data-dot]').forEach(b => b.classList.toggle('done', finished(STEPS.find(s => s.id === b.dataset.dot))));
    const sw = document.querySelector('.gd-startwrap');
    if (sw) sw.innerHTML = startButton();
  }

  function go(id) { view = id; draw(); }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-step-go]');
    if (g) { KP.leave(); go(g.dataset.stepGo); return; }
    if (e.target.closest('[data-home]')) { KP.leave(); go('home'); return; }
    const to = e.target.closest('[data-goto]');
    if (to) {
      const q = QS.find(x => x.id === to.dataset.goto);
      const st = q && STEPS.find(s => s.tiles.some(([tile]) => tile === q.tile));
      if (st) { go(st.id); const el = app.querySelector(`[data-q="${q.id}"]`); if (el) el.scrollIntoView({ block: 'center' }); }
    }
  });

  EZ.onRefresh = updateProgress;
  EZ.onGate = () => draw(true);
  EZ.onToday = () => {};
  EZ.onOk = () => {};
  EZ.onNewForm = () => go('home');
  window.addEventListener('dk-replaced', () => draw(true));

  EZ.init('guided');
  draw();
})();
