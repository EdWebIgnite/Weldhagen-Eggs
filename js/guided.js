/* Daily form: checklist home screen + step by step.
   Home shows every step as a tile. Tap any tile to jump in, or press Start and use Back / Next. */
(function () {
  'use strict';
  const { t, esc, icon, QS, visible, isDone, renderQ } = EZ;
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
  const nav = document.getElementById('gdnav');
  let view = 'home';
  try { view = sessionStorage.getItem(VKEY) || 'home'; } catch (e) { /* storage blocked */ }
  if (view !== 'home' && !STEPS.some(s => s.id === view)) view = 'home';

  /* ---------- home ---------- */
  // bottom bar on the home screen: what is next, and a button to go there
  function startBar() {
    const anyDone = STEPS.some(s => progress(s).done > 0);
    const next = STEPS.find(s => s.id !== 'totals' && !finished(s));
    if (!next) return `<div class="gd-next"><small>All steps done</small><b>Ready to print</b></div>
      <button type="button" class="big-btn gd-start" data-print>${DKIcon('printer')}Print form</button>`;
    return `<div class="gd-next"><small>${anyDone ? 'Next' : 'First'}: step ${STEPS.indexOf(next) + 1}</small><b>${esc(next.title)}</b></div>
      <button type="button" class="big-btn gd-start" data-step-go="${next.id}">${anyDone ? 'Continue' : 'Start'}${DKIcon('arrow-right')}</button>`;
  }
  function homeHTML() {
    return `<div class="ck-home">
      <div class="ck-total gd-hero">
        <div><span>${esc(t('totalToday'))}</span><output data-ez="sub:tot_all"></output><span class="gd-date"></span></div>
        <div class="gd-ring"><b></b><span>done</span></div>
      </div>
      <p class="gd-hint"></p>
      <div class="tiles gd-tiles">${STEPS.map((s, i) => `
        <button type="button" class="tile ${s.house ? 'house' : 'wide'}" data-step-go="${s.id}" style="animation-delay:${i * 35}ms">
          <span class="gd-num">${i + 1}</span>
          ${icon(s.icon)}<b>${esc(s.title)}</b><span class="tp" data-tp="${s.id}"></span>
          <span class="gd-meter" aria-hidden="true"><i data-meter="${s.id}"></i></span>
          ${s.house ? `<span class="tile-eggs"><output data-ez="sub:all_${s.id}"></output> eggs</span>` : ''}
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
        <button type="button" class="btn ck-home-btn" data-home>${DKIcon('house')}Home</button>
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
      ${prev ? `<button type="button" class="big-btn ghost" data-step-go="${prev.id}">${DKIcon('chevron-left')}<span>Back</span></button>`
             : `<button type="button" class="big-btn ghost" data-home>${DKIcon('house')}<span>Home</span></button>`}
      ${next ? `<button type="button" class="big-btn" data-step-go="${next.id}"><span>Next: ${esc(next.title)}</span>${DKIcon('chevron-right')}</button>`
             : `<button type="button" class="big-btn" data-home><span>Finish</span>${DKIcon('check')}</button>`}
    </div>`;
  }

  /* ---------- drawing ---------- */
  function draw(keepScroll) {
    const y = window.scrollY;
    try { sessionStorage.setItem(VKEY, view); } catch (e) { /* storage blocked */ }
    const st = STEPS.find(s => s.id === view);
    document.body.classList.toggle('ck-in-task', !!st);
    document.body.classList.toggle('gd-in-step', !!st);
    app.innerHTML = st ? stepHTML(st) : homeHTML();
    nav.innerHTML = st ? navHTML(st) : `<div class="ez-nav-in gd-startwrap">${startBar()}</div>`;
    nav.hidden = false;
    EZ.bind(app);
    window.scrollTo(0, keepScroll ? y : 0);
    if (st) { const on = app.querySelector('.gd-dots .on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  }

  function updateProgress() {
    document.querySelectorAll('[data-tp]').forEach(el => {
      const st = STEPS.find(s => s.id === el.dataset.tp);
      const p = progress(st);
      const done = p.total > 0 && p.done === p.total;
      el.innerHTML = p.total === 0 ? '' : done ? `${DKIcon('check')}Done` : `${p.done} of ${p.total} done`;
      el.classList.toggle('done', done);
      const tile = el.closest('.tile');
      if (tile && p.total === 0) el.textContent = 'Look over the numbers';
      if (tile) { tile.classList.toggle('done', done); tile.classList.toggle('some', p.done > 0 && !done); }
    });
    document.querySelectorAll('[data-meter]').forEach(el => {
      const p = progress(STEPS.find(s => s.id === el.dataset.meter));
      el.style.width = p.total ? `${Math.round(p.done / p.total * 100)}%` : '0';
      el.parentElement.hidden = !p.total;
    });
    document.querySelectorAll('[data-dot]').forEach(b => {
      const i = STEPS.findIndex(s => s.id === b.dataset.dot), done = finished(STEPS[i]);
      b.classList.toggle('done', done);
      b.innerHTML = done ? DKIcon('check') : String(i + 1);
    });
    const sw = document.querySelector('.gd-startwrap');
    if (sw) sw.innerHTML = startBar();
    const ring = document.querySelector('.gd-ring');
    if (ring) {
      const ps = STEPS.map(progress), sum = k => ps.reduce((n, p) => n + p[k], 0);
      const pct = Math.floor(sum('done') / sum('total') * 100);
      ring.style.setProperty('--p', pct);
      ring.querySelector('b').textContent = pct + '%';
      const allDone = pct === 100, hint = document.querySelector('.gd-hint');
      ring.classList.toggle('all', allDone);
      hint.classList.toggle('finish', allDone);
      hint.textContent = allDone ? t('doneHelp') : 'Tap any step to open it.';
      const c = DK.calc;
      document.querySelector('.gd-date').textContent = c.date_fmt ? `${c.weekday} ${c.date_fmt}` : 'No date chosen yet';
    }
  }

  function go(id) { view = id; draw(); }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-step-go]');
    if (g) { go(g.dataset.stepGo); return; }
    if (e.target.closest('[data-home]')) { go('home'); return; }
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
  EZ.onNewForm = () => go('home');
  window.addEventListener('dk-replaced', () => draw(true));

  EZ.init('guided');
  draw();
})();
