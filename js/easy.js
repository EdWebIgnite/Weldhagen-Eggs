/* Easy version 1: one question per screen, big keypad, can't get lost */
(function () {
  'use strict';
  const { t, esc, icon, QS, visible, renderQ } = EZ;
  const SKEY = 'dkrA_easy_q';
  const LANGQ = { id: 'lang', type: 'lang' };
  let langChosen = false;
  try { langChosen = !!localStorage.getItem('dkrA_lang'); } catch (e) { /* storage blocked */ }
  if (!EZ.langOn) langChosen = true;

  const list = () => [...(langChosen ? [] : [LANGQ]), ...QS.filter(visible)];
  let curId = null;
  try { curId = sessionStorage.getItem(SKEY); } catch (e) { /* storage blocked */ }

  const main = document.getElementById('ezq');
  const back = document.getElementById('back'), next = document.getElementById('next');

  function langScreen() {
    return `<section class="q q-lang" data-q="lang">
      <div class="q-head">${icon('lang')}<div><h2>Choose your language<br><span class="alt">Kies jou taal</span></h2></div></div>
      <div class="choice">
        <button type="button" class="big-btn" data-lang="en">English</button>
        <button type="button" class="big-btn" data-lang="af">Afrikaans</button>
      </div></section>`;
  }

  function show(id, dir) {
    const L = list();
    let i = L.findIndex(q => q.id === id);
    if (i < 0) i = 0;
    const q = L[i];
    curId = q.id;
    try { sessionStorage.setItem(SKEY, curId); } catch (e) { /* storage blocked */ }
    main.innerHTML = q.type === 'lang' ? langScreen() : renderQ(q);
    main.classList.remove('in-l', 'in-r'); void main.offsetWidth;
    main.classList.add(dir < 0 ? 'in-l' : 'in-r');
    EZ.bind(main);
    // progress
    const n = L.length, pos = i + 1;
    document.getElementById('ezbar').style.width = Math.round(pos / n * 100) + '%';
    document.getElementById('ezstep').textContent = t('step', { a: pos, b: n });
    back.disabled = i === 0;
    back.innerHTML = DKIcon('chevron-left') + esc(t('back'));
    next.innerHTML = esc(q.type === 'done' ? t('home') : (L[i + 1] && L[i + 1].type === 'done' ? t('finish') : t('next'))) + DKIcon('chevron-right');
    next.hidden = q.type === 'lang';
    window.scrollTo(0, 0);
  }

  function go(step) {
    const L = list();
    const i = L.findIndex(q => q.id === curId);
    if (step > 0 && L[i] && L[i].type === 'done') { location.href = 'index.html'; return; }
    const j = Math.max(0, Math.min(L.length - 1, i + step));
    show(L[j].id, step);
  }

  back.onclick = () => go(-1);
  next.onclick = () => go(1);
  EZ.onGate = () => setTimeout(() => go(1), 250);
  EZ.onToday = () => setTimeout(() => go(1), 250);
  EZ.onNewForm = () => show('date');
  EZ.onLang = () => {
    const was = curId;
    langChosen = true;
    EZ.langSwitch();
    if (was === 'lang') show(list()[0].id, 1); else show(was, 0);
  };
  // review rows jump straight to the question
  main.addEventListener('click', e => {
    const g = e.target.closest('[data-goto]');
    if (!g) return;
    const id = g.dataset.goto;
    if (list().some(q => q.id === id)) show(id, -1);
  });
  // if the example or a new form is loaded from the menu, redraw
  window.addEventListener('dk-replaced', () => show(curId, 0));

  EZ.init('easy');
  show(curId, 1);
})();
