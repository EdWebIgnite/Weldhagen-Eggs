/* Easy version 2: big tiles, do the jobs in any order, green tick when done */
(function () {
  'use strict';
  const { t, esc, icon, QS, visible, isDone, renderQ } = EZ;
  const { HOUSES: H, L } = DK;
  const VKEY = 'dkrA_check_view';

  const TILES = [
    { id: 'date', title: () => t('tDate'), icon: 'cal' },
    ...H.map(h => ({ id: h, title: () => t('house', { h: L(h) }), icon: 'house', house: true })),
    { id: 'temps', title: () => t('tTemps'), icon: 'thermo' },
    { id: 'trays', title: () => t('tTrays'), icon: 'stack', thu: true },
    { id: 'remarks', title: () => t('tRemarks'), icon: 'note' },
    { id: 'totals', title: () => t('tTotals'), icon: 'eggs' },
    { id: 'sign', title: () => t('tSign'), icon: 'pen' }
  ];
  const qsFor = id => QS.filter(q => q.tile === id && !q.linear);
  const isThu = () => !DK.calc.weekday || DK.calc.weekday === 'Thursday';

  function progress(tile) {
    const qs = qsFor(tile.id).filter(q => q.req && visible(q));
    return { done: qs.filter(isDone).length, total: qs.length };
  }

  const app = document.getElementById('app');
  let view = 'home';
  try { view = sessionStorage.getItem(VKEY) || 'home'; } catch (e) { /* storage blocked */ }

  function homeHTML() {
    return `<div class="ck-home">
      <div class="ck-total"><span>${esc(t('totalToday'))}</span><output data-ez="sub:tot_all"></output></div>
      <div class="tiles">${TILES.map(tl => {
        const off = tl.thu && !isThu();
        return `<button type="button" class="tile${tl.house ? ' house' : ''}${off ? ' off' : ''}" data-tile="${tl.id}" ${off ? 'disabled' : ''}>
          ${icon(tl.icon)}<b>${esc(tl.title())}</b><span class="tp" data-tp="${tl.id}"></span>
          <span class="gd-meter" aria-hidden="true"><i></i></span>
          ${tl.house ? `<span class="tile-eggs"><output data-ez="sub:all_${tl.id}"></output></span>` : ''}</button>`;
      }).join('')}</div></div>`;
  }

  function taskHTML(id) {
    const tile = TILES.find(x => x.id === id);
    const qs = qsFor(id).filter(visible);
    let html = '', sec = null;
    qs.forEach(q => {
      if (q.sec && q.sec !== sec) { sec = q.sec; html += `<h3 class="ck-sec">${esc(t(q.sec))}</h3>`; }
      html += renderQ(q);
    });
    const i = TILES.findIndex(x => x.id === id);
    let nxt = TILES[i + 1];
    if (nxt && nxt.thu && !isThu()) nxt = TILES[i + 2];
    return `<div class="ck-task">
      <div class="ck-bar">
        <button type="button" class="btn ck-home-btn" data-home>${DKIcon('house')}${esc(t('home'))}</button>
        <h1>${icon(tile.icon, 'sm')}${esc(tile.title())}</h1>
        <span class="tp big" data-tp="${id}"></span>
      </div>
      <div class="ck-qs" data-scope>${html}</div>
      <div class="ck-foot">
        <button type="button" class="big-btn ghost" data-home>${esc(t('back2'))}</button>
        ${nxt ? `<button type="button" class="big-btn" data-tile="${nxt.id}">${esc(t('next'))}: ${esc(nxt.title())}${DKIcon('chevron-right')}</button>` : ''}
      </div></div>`;
  }

  function draw(keepScroll) {
    const y = window.scrollY;
    try { sessionStorage.setItem(VKEY, view); } catch (e) { /* storage blocked */ }
    const task = view !== 'home';
    document.body.classList.toggle('ck-in-task', task);
    app.innerHTML = task ? taskHTML(view) : homeHTML();
    EZ.bind(app);
    window.scrollTo(0, keepScroll ? y : 0);
  }

  function updateProgress() {
    document.querySelectorAll('[data-tp]').forEach(el => {
      const tile = TILES.find(x => x.id === el.dataset.tp);
      const p = progress(tile);
      const done = p.total > 0 && p.done === p.total;
      el.innerHTML = p.total === 0 ? '' : done ? DKIcon('check') + esc(t('allDone')) : esc(t('ofDone', { a: p.done, b: p.total }));
      if (tile.thu && !isThu()) el.textContent = t('thuOnly');
      const btn = el.closest('.tile');
      if (btn) {
        const m = btn.querySelector('.gd-meter');
        m.hidden = !p.total;
        m.firstElementChild.style.width = p.total ? `${p.done / p.total * 100}%` : 0;
      }
      if (btn) { btn.classList.toggle('done', done); btn.classList.toggle('some', p.done > 0 && !done); }
      el.classList.toggle('done', done);
    });
  }

  app.addEventListener('click', e => {
    const tl = e.target.closest('[data-tile]');
    if (tl) { view = tl.dataset.tile; draw(); return; }
    if (e.target.closest('[data-home]')) { view = 'home'; draw(); return; }
    const g = e.target.closest('[data-goto]');
    if (g) {
      const q = QS.find(x => x.id === g.dataset.goto);
      if (q && q.tile) { view = q.tile; draw(); const el = app.querySelector(`[data-q="${q.id}"]`); if (el) el.scrollIntoView({ block: 'center' }); }
    }
  });
  EZ.onRefresh = updateProgress;
  EZ.onGate = () => draw(true);
  EZ.onToday = () => {};
  EZ.onNewForm = () => { view = 'home'; draw(); };
  EZ.onLang = () => { EZ.langSwitch(); draw(true); };
  window.addEventListener('dk-replaced', () => draw(true));

  EZ.init('check');
  draw();
})();
