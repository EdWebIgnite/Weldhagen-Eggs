/* Version 3: one step at a time, a house per screen */
(function () {
  'use strict';
  const { HOUSES: H, L, tpl } = DK;
  const SKEY = 'dkrA_step';

  const houseStep = (h, i) => ({
    t: L(h), s: 'Production, readings and treatments',
    html: `
      <h3>“Normal” eggs</h3>${tpl.prod('n', h)}
      <h3>“Farm undergrade” eggs</h3>${tpl.prod('u', h)}
      <h3>Counter &amp; time</h3>${tpl.houseTop(h)}
      <h3>Readings (09h00)</h3>${tpl.readings(h)}
      <h3 class="row">Vaccine / medication / pest control
        ${i > 0 ? `<button type="button" class="btn sm" data-copy-treat="${H[i - 1]}>${h}">Same as ${L(H[i - 1])}</button>` : ''}</h3>
      <p class="hint mon-hint">Monday: fly count due today.</p>
      ${tpl.treat(h)}`
  });

  const STEPS = [
    { t: 'Date & temperatures', s: 'Start here', html: '<h3>Date</h3>' + tpl.dateBlock() + '<h3>Temperatures</h3>' + tpl.temps() },
    ...H.map(houseStep),
    { t: 'Check the totals', s: 'Everything adds up?', html: '<h3>Totals</h3>' + tpl.summary() + tpl.controls() },
    { t: 'Sign-off', s: 'Remarks and signatures', html: tpl.signoff() }
  ];

  document.getElementById('steps').innerHTML = STEPS.map((st, i) =>
    `<section class="card step" data-step="${i}" hidden>${st.html}</section>`).join('');
  document.getElementById('dots').innerHTML = STEPS.map((st, i) =>
    `<button type="button" data-go="${i}" aria-label="${st.t}"><span>${i + 1}</span><em>${st.t.replace(/^DKR-/, '')}</em></button>`).join('');

  let saved = 0; try { saved = parseInt(sessionStorage.getItem(SKEY), 10) || 0; } catch (e) {}
  let cur = Math.min(saved, STEPS.length - 1);
  const back = document.getElementById('back'), next = document.getElementById('next');

  function go(i, focusFirst) {
    DK.Numpad.close();
    cur = Math.max(0, Math.min(STEPS.length - 1, i));
    try { sessionStorage.setItem(SKEY, cur); } catch (e) {}
    document.querySelectorAll('.step').forEach(s => { s.hidden = +s.dataset.step !== cur; });
    document.querySelectorAll('#dots button').forEach((b, j) => {
      b.classList.toggle('on', j === cur);
      b.classList.toggle('past', j < cur);
    });
    document.getElementById('stitle').textContent = STEPS[cur].t;
    document.getElementById('ssub').textContent = `Step ${cur + 1} of ${STEPS.length} · ${STEPS[cur].s}`;
    back.disabled = cur === 0;
    next.textContent = cur === STEPS.length - 1 ? 'Print form' : 'Next';
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    const on = document.querySelector('#dots button.on');
    on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
    if (focusFirst) {
      const first = DK.Numpad.visible()[0];
      first && setTimeout(() => DK.Numpad.open(first), 120);
    }
  }

  back.onclick = () => go(cur - 1);
  next.onclick = () => cur === STEPS.length - 1 ? (location.href = 'exact.html#print') : go(cur + 1);
  document.getElementById('dots').addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b) go(+b.dataset.go);
  });
  // Next on the numpad's last field moves on to the next step
  DK.onNumpadEnd = () => { if (cur < STEPS.length - 1) go(cur + 1, true); };

  DK.init('wizard');
  go(cur);
})();
