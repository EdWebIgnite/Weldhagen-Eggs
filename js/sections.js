/* Version 2: one long page split into sections, with a sticky jump bar */
(function () {
  'use strict';
  const { HOUSES: H, L, tpl } = DK;
  const card = (h, inner, extra) => `<div class="hcard"><div class="hcard-h"><b>${L(h)}</b>${extra || ''}</div>${inner}</div>`;
  const others = h => H.filter(x => x !== h).join(',');

  const { F, LF, CF } = DK;
  const sig = (k, label) => `<div class="lf"><span class="lf-l">${label}</span><div class="sig" data-sig="${k}" data-label="${label}"></div></div>`;
  const brk = (cat, name) => `<div class="brk"><b>${name}</b>
      <span><output data-c="tot_${cat}_pal" data-fmt="dash"></output> pallets</span>
      <span><output data-c="tot_${cat}_stk" data-fmt="dash"></output> stacks</span>
      <span><output data-c="tot_${cat}_tray" data-fmt="dash"></output> trays</span>
      <span><output data-c="tot_${cat}_egg" data-fmt="dash"></output> eggs</span>
      <span class="eq">Sub-total <output data-c="tot_${cat}_sub" data-fmt="za"></output></span></div>`;

  // Same order as the printed form, top to bottom
  const SECS = [
    { id: 'date', t: 'Date', html: tpl.dateBlock() },
    { id: 'counter', t: 'Counter total', html: `<div class="hgrid">${H.map(h => card(h, LF('counter_' + h, 'int', `${L(h)} · Counter total`, 'Counter total'))).join('')}</div>` },
    { id: 'normal', t: '“Normal” eggs', html: `<div class="hgrid">${H.map(h => card(h, tpl.prod('n', h))).join('')}</div>` },
    { id: 'under', t: '“Farm undergrade” eggs', html: `<div class="hgrid">${H.map(h => card(h, tpl.prod('u', h))).join('')}</div>` },
    {
      id: 'total', t: 'All eggs total & time completed',
      html: `<div class="hgrid">${H.map(h => card(h, `<div class="grid2">
          ${CF('all_' + h, 'All eggs total', 'za', 'big')}
          ${LF('time_' + h, 'time', `${L(h)} · Time completed`, 'Time completed')}</div>`)).join('')}</div>
        <div class="hcard mt"><div class="hcard-h"><b>Total</b></div>
          <div class="grid2">${CF('tot_counter', 'Counter total')}${CF('tot_all', 'All eggs total', 'za', 'big')}</div>
          ${brk('n', '“Normal” eggs')}${brk('u', '“Farm undergrade” eggs')}
        </div>`
    },
    { id: 'temps', t: 'Signed supervisor & temperatures', html: `<div class="sigs">${sig('sig_sup', 'Signed supervisor')}</div><div class="mt">${tpl.temps()}</div>` },
    { id: 'readings', t: 'House readings', html: `<div class="hgrid">${H.map(h => card(h, tpl.readings(h))).join('')}</div>` },
    {
      id: 'treat', t: 'Vaccine / medication / pest control',
      html: `<p class="hint mon-hint">Monday: fly count due today.</p>
        <div class="hgrid">${H.map(h => card(h, tpl.treat(h),
          h === 'A1' ? `<button type="button" class="btn sm" data-copy-treat="A1>${others('A1')}">${DKIcon('copy')}Copy to all houses</button>` : '')).join('')}</div>`
    },
    {
      id: 'farm', t: 'Farm supervisor, remarks & egg trays',
      html: `<div class="sigs">${sig('sig_farm', 'Signed farm supervisor')}</div>
        <label class="lf mt"><span class="lf-l">Remarks</span>${F('remarks', 'area', 'Remarks')}</label>
        <p class="hint">Paste vaccine stickers on the back of the printed form.</p>
        <div class="lf thu-only mt"><span class="lf-l">Egg trays on hand (only on Thursdays)</span>${F('trays_on_hand', 'int', 'Egg trays on hand (Thursdays)')}</div>`
    },
    {
      id: 'sign', t: 'Supervisor controls & production manager',
      html: `${tpl.controls()}
        <p class="hint">Temp and water readings to be taken at 09h00, including Sundays. After completion, this form, the "Delivery Note" and all other relevant documentation (e.g. other delivery notes) must be delivered to the office the next morning.</p>
        <div class="sigs mt">${sig('sig_pm', 'Production manager')}</div>`
    }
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
