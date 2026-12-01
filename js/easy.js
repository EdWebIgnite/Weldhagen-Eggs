/* Easy version 1: one question per screen, big keypad, can't get lost */
(function () {
  'use strict';
  const { t, esc, icon, QS, visible, renderQ, needsPad, KP } = EZ;
  const SKEY = 'dkrA_easy_q';
  const LANGQ = { id: 'lang', type: 'lang' };
  let langChosen = false;
  try { langChosen = !!localStorage.getItem('dkrA_lang'); } catch (e) { /* storage blocked */ }
  if (!EZ.langOn) langChosen = true;

  const list = () => [...(langChosen ? [] : [LANGQ]), ...QS.filter(visible)];
  let curId = null;
  try { curId = sessionStorage.getItem(SKEY); } catch (e) { /* storage blocked */ }

  const main = document.getElementById('ezq');
  const padHost = document.getElementById('ezpad');
  const back = document.getElementById('back'), next = document.getElementById('next');
  padHost.innerHTML = KP.html();
  KP.attach(padHost.firstElementChild);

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
    KP.select(null);
    main.innerHTML = q.type === 'lang' ? langScreen() : renderQ(q);
    main.classList.remove('in-l', 'in-r'); void main.offsetWidth;
    main.classList.add(dir < 0 ? 'in-l' : 'in-r');
    EZ.bind(main);
    const pad = needsPad(q);
    document.body.classList.toggle('has-pad', pad);
    padHost.hidden = !pad;
    // progress
    const n = L.length, pos = i + 1;
    document.getElementById('ezbar').style.width = Math.round(pos / n * 100) + '%';
    document.getElementById('ezstep').textContent = t('step', { a: pos, b: n });
    back.disabled = i === 0;
    back.textContent = t('back');
    next.textContent = q.type === 'done' ? t('home') : (L[i + 1] && L[i + 1].type === 'done' ? t('finish') : t('next'));
    next.hidden = q.type === 'lang';
    window.scrollTo(0, 0);
    if (pad && window.matchMedia('(min-width: 900px)').matches) {
      const first = main.querySelector('.disp.empty') || main.querySelector('.disp');
      if (first) KP.select(first);
    }
  }

  function go(step) {
    KP.leave();
    const L = list();
    const i = L.findIndex(q => q.id === curId);
    if (step > 0 && L[i] && L[i].type === 'done') { location.href = 'index.html'; return; }
    const j = Math.max(0, Math.min(L.length - 1, i + step));
    show(L[j].id, step);
  }

  back.onclick = () => go(-1);
  next.onclick = () => go(1);
  EZ.onOk = () => go(1);
  EZ.onGate = () => setTimeout(() => go(1), 250);
  EZ.onToday = () => setTimeout(() => go(1), 250);
  EZ.onNewForm = () => show('date');
  EZ.onLang = () => {
    const was = curId;
    langChosen = true;
    EZ.langSwitch();
    padHost.innerHTML = KP.html();
    KP.attach(padHost.firstElementChild);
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
