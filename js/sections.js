/* Version 2: one long page split into sections, with a sticky jump bar */
(function () {
  'use strict';
  const { HOUSES: H, L, tpl } = DK;
  const card = (h, inner, extra) => `<div class="hcard"><div class="hcard-h"><b>${L(h)}</b>${extra || ''}</div>${inner}</div>`;
  const others = h => H.filter(x => x !== h).join(',');

  const SECS = [
    { id: 'date', t: 'Date', html: tpl.dateBlock() },
    { id: 'normal', t: '“Normal” eggs', html: `<div class="hgrid">${H.map(h => card(h, tpl.prod('n', h))).join('')}</div>` },
    { id: 'under', t: '“Farm undergrade” eggs', html: `<div class="hgrid">${H.map(h => card(h, tpl.prod('u', h))).join('')}</div>` },
    { id: 'counter', t: 'Counter & time', html: `<div class="hgrid">${H.map(h => card(h, tpl.houseTop(h))).join('')}</div>` },
    { id: 'totals', t: 'Totals', html: tpl.summary() },
    { id: 'temps', t: 'Egg room & outside temp', html: tpl.temps() },
    { id: 'readings', t: 'House readings', html: `<div class="hgrid">${H.map(h => card(h, tpl.readings(h))).join('')}</div>` },
    {
      id: 'treat', t: 'Vaccine / medication / pest control',
      html: `<p class="hint mon-hint">Monday: fly count due today.</p>
        <div class="hgrid">${H.map(h => card(h, tpl.treat(h),
          h === 'A1' ? `<button type="button" class="btn sm" data-copy-treat="A1>${others('A1')}">Copy to all houses</button>` : '')).join('')}</div>`
    },
    { id: 'sign', t: 'Checks & sign-off', html: tpl.controls() + '<h3>Sign-off</h3>' + tpl.signoff() }
  ];

  document.getElementById('jump').innerHTML = SECS.map((s, i) =>
    `<a href="#s-${s.id}" data-sec="${s.id}"><span class="n">${i + 1}</span>${s.t.replace(/[“”]/g, '')}<em></em></a>`).join('');
  document.getElementById('secs').innerHTML = SECS.map((s, i) =>
    `<section class="card sec" id="s-${s.id}" data-sec="${s.id}">
      <h2><span class="n">${i + 1}</span>${s.t}<em class="sec-count"></em></h2>
      ${s.html}
    </section>`).join('');

  DK.init('sections');

  // progress per section
  const keysIn = el => [...el.querySelectorAll('[data-f]')].map(x => x.dataset.f)
    .concat([...el.querySelectorAll('[data-sig]')].map(x => x.dataset.sig))
    .filter((k, i, a) => a.indexOf(k) === i);
  const secKeys = {};
  document.querySelectorAll('section.sec').forEach(s => { secKeys[s.dataset.sec] = keysIn(s); });
  const all = Object.values(secKeys).flat();
  function progress() {
    Object.entries(secKeys).forEach(([id, keys]) => {
      const done = keys.filter(DK.has).length;
      const txt = keys.length ? `${done}/${keys.length}` : 'auto';
      document.querySelector(`section[data-sec="${id}"] .sec-count`).textContent = txt;
      const chip = document.querySelector(`#jump a[data-sec="${id}"]`);
      chip.querySelector('em').textContent = txt;
      chip.classList.toggle('done', keys.length > 0 && done === keys.length);
      chip.classList.toggle('some', done > 0 && done < keys.length);
    });
    const pct = Math.round(all.filter(DK.has).length / all.length * 100);
    document.getElementById('progbar').style.width = pct + '%';
  }
  DK.onRender(progress);
  progress();

  // highlight the section on screen
  const chips = document.getElementById('jump');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      chips.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.sec === e.target.dataset.sec));
      const on = chips.querySelector('a.on');
      if (on) chips.scrollTo({ left: on.offsetLeft - 12, behavior: 'smooth' });
    });
  }, { rootMargin: '-35% 0px -60% 0px' });
  document.querySelectorAll('section.sec').forEach(s => io.observe(s));
})();
