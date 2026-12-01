/* Easy versions: plain language (English / Afrikaans), pictures, big on-screen keypad.
   Built on top of core.js, so the data is the same form the other versions use. */
(function () {
  'use strict';
  const { HOUSES: H, L } = DK;
  const LKEY = 'dkrA_lang';
  const LANG_ON = false; // Afrikaans is parked for now; flip to true to bring the switch back
  let lang = 'en';
  if (LANG_ON) { try { lang = localStorage.getItem(LKEY) || 'en'; } catch (e) { /* storage blocked */ } }

  /* ---------- words ---------- */
  const S = {
    en: {
      title: 'Daily production form', next: 'Next', back: 'Back', finish: 'Finish', yes: 'Yes', no: 'No',
      clear: 'Clear', ok: 'OK', home: 'Home', house: 'House {h}', missing: 'Missing', optional: 'Optional',
      chooseLang: 'Choose your language',
      dateQ: 'What is the date of this form?', today: 'Today', otherDay: 'Other day',
      introQ: 'Now go to House {h}', introHelp: 'Answer the questions for this house.',
      normalQ: 'Count the NORMAL eggs', underGate: 'Were there any UNDERGRADE eggs?', underQ: 'Count the UNDERGRADE eggs',
      pal: 'Full pallets', palSub: '5 tiers, 60 stacks', stk: 'Stacks', stkSub: '6 trays each',
      tray: 'Trays', traySub: '30 eggs each', egg: 'Loose eggs', eggSub: 'less than 30',
      eggsLine: '{n} eggs', counted: 'Eggs counted',
      counterQ: 'What does the egg COUNTER show?', counterHelp: 'Read the number on the counter for this house.',
      timeQ: 'What time did you finish this house?', now: 'Now',
      mortQ: 'How many hens died?', eggwtQ: 'Egg weight (grams)', eggwtHelp: 'Leave empty if the eggs were not weighed.',
      tempQ: 'House temperature (°C)', tempHelp: 'Read the house thermometer at 09h00.', min: 'Lowest', max: 'Highest',
      waterQ: 'Water meter at 09h00', waterHelp: 'Type all the numbers on the meter.',
      feedQ: 'Feed (ton)', feedEnd: 'Left at end of day', feedRecv: 'Received today',
      docQ: 'Delivery note numbers', docHelp: 'The numbers on the feed delivery notes.', doc1: 'Number 1', doc2: 'Number 2',
      medGate: 'Did this house get vaccine, medicine, a test or pest control?',
      medName: 'What was given?', medHelp: 'Tap one, or type the name.', sameAs: 'Same as {h}',
      qtyQ: 'How much was given?', lotQ: 'Lot or doc number', expQ: 'Expiry date', lotExpQ: 'Lot number and expiry date',
      flyHint: 'It is Monday: do the fly count.',
      roomQ: 'Egg room temperature (°C)', roomHelp: 'On the Engel thermometer this is AMBIENT.',
      outQ: 'Outside temperature (°C)', outHelp: 'On the Engel thermometer this is FRIDGE.',
      traysQ: 'How many egg trays are on hand?', traysHelp: 'Count the trays. Only on Thursdays.',
      remarksQ: 'Anything to report?', remarksHelp: 'Leave empty if there is nothing.',
      reviewQ: 'Check the numbers', reviewHelp: 'Tap a row to fix it. Orange means something is missing.',
      checksQ: 'Supervisor checks', checksHelp: 'Tap each one after you have checked it.',
      sigSup: 'Supervisor signs here', sigFarm: 'Farm supervisor signs here', sigPm: 'Production manager signs here',
      sigHelp: 'Tap the box and sign with your finger.',
      doneQ: 'All done!', doneHelp: 'Take this form, the delivery note and all other papers to the office tomorrow morning.',
      totalToday: 'Total eggs today', print: 'Print form', newForm: 'Start a new form',
      warnEgg: '30 loose eggs make a full tray. Add 1 tray instead.', warnTray: '6 trays make a stack. Add 1 stack instead.',
      warnStk: '60 stacks make a pallet. Add 1 pallet instead.', warnMinMax: 'Lowest is higher than highest. Check again.',
      warnTime: 'That time is not right. Check again.', warnDate: 'That date is not right. Check again.',
      normal: 'Normal', under: 'Undergrade', all: 'All eggs', counter: 'Counter', time: 'Time', mort: 'Died',
      temp: 'Temp', water: 'Water', feed: 'Feed', med: 'Medicine', total: 'Total',
      tDate: 'Date', tTemps: 'Egg room and outside', tTrays: 'Egg trays', tRemarks: 'Remarks', tSign: 'Check and sign', tTotals: 'Totals',
      ofDone: '{a} of {b} done', allDone: 'Done', thuOnly: 'Thursdays only', notToday: 'Not today',
      secEggs: 'Eggs', secCounter: 'Counter and time', secRead: 'Readings', secMed: 'Vaccine and medicine',
      tapBox: 'Tap a box, then use the number keys.', step: 'Question {a} of {b}', back2: 'Back to home',
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      units: { kg: 'kg', g: 'g', L: 'litres', ml: 'ml', doses: 'doses', units: 'units', bags: 'bags' },
      controls: ['Eggs produced (this form) correct?', 'Total for all houses correct?', '"Delivery Note" correct?',
        'Quantity tallies with the counter?', 'Mortalities correct?', 'Delivery notes added?']
    },
    af: {
      title: 'Daaglikse produksievorm', next: 'Volgende', back: 'Terug', finish: 'Voltooi', yes: 'Ja', no: 'Nee',
      clear: 'Maak skoon', ok: 'OK', home: 'Tuis', house: 'Huis {h}', missing: 'Ontbreek', optional: 'Opsioneel',
      chooseLang: 'Kies jou taal',
      dateQ: 'Wat is die datum van hierdie vorm?', today: 'Vandag', otherDay: 'Ander dag',
      introQ: 'Gaan nou na Huis {h}', introHelp: 'Beantwoord die vrae vir hierdie huis.',
      normalQ: 'Tel die NORMALE eiers', underGate: 'Was daar enige ONDERGRAAD-eiers?', underQ: 'Tel die ONDERGRAAD-eiers',
      pal: 'Vol palette', palSub: '5 vlakke, 60 stapels', stk: 'Stapels', stkSub: '6 bakkies elk',
      tray: 'Bakkies', traySub: '30 eiers elk', egg: 'Los eiers', eggSub: 'minder as 30',
      eggsLine: '{n} eiers', counted: 'Eiers getel',
      counterQ: 'Wat wys die eier-TELLER?', counterHelp: 'Lees die nommer op die teller vir hierdie huis.',
      timeQ: 'Hoe laat was hierdie huis klaar?', now: 'Nou',
      mortQ: 'Hoeveel henne het gevrek?', eggwtQ: 'Eiergewig (gram)', eggwtHelp: 'Los leeg as die eiers nie geweeg is nie.',
      tempQ: 'Huistemperatuur (°C)', tempHelp: 'Lees die huis se termometer om 09h00.', min: 'Laagste', max: 'Hoogste',
      waterQ: 'Watermeter om 09h00', waterHelp: 'Tik al die nommers op die meter.',
      feedQ: 'Voer (ton)', feedEnd: 'Oor aan einde van die dag', feedRecv: 'Vandag ontvang',
      docQ: 'Afleweringsbrief-nommers', docHelp: 'Die nommers op die voer se afleweringsbriewe.', doc1: 'Nommer 1', doc2: 'Nommer 2',
      medGate: 'Het hierdie huis entstof, medisyne, ʼn toets of plaagbeheer gekry?',
      medName: 'Wat is gegee?', medHelp: 'Tik een, of tik die naam.', sameAs: 'Dieselfde as {h}',
      qtyQ: 'Hoeveel is gegee?', lotQ: 'Lot- of dok-nommer', expQ: 'Vervaldatum', lotExpQ: 'Lotnommer en vervaldatum',
      flyHint: 'Dit is Maandag: doen die vlieg-telling.',
      roomQ: 'Eierkamer-temperatuur (°C)', roomHelp: 'Op die Engel-termometer is dit AMBIENT.',
      outQ: 'Buitetemperatuur (°C)', outHelp: 'Op die Engel-termometer is dit FRIDGE.',
      traysQ: 'Hoeveel eierbakkies is daar?', traysHelp: 'Tel die bakkies. Net op Donderdae.',
      remarksQ: 'Enigiets om te meld?', remarksHelp: 'Los leeg as daar niks is nie.',
      reviewQ: 'Kontroleer die getalle', reviewHelp: 'Tik op ʼn ry om dit reg te maak. Oranje beteken iets ontbreek.',
      checksQ: 'Toesighouer-kontroles', checksHelp: 'Tik elkeen nadat jy dit nagegaan het.',
      sigSup: 'Toesighouer teken hier', sigFarm: 'Plaastoesighouer teken hier', sigPm: 'Produksiebestuurder teken hier',
      sigHelp: 'Tik op die blok en teken met jou vinger.',
      doneQ: 'Klaar!', doneHelp: 'Neem hierdie vorm, die afleweringsbrief en alle ander papiere môreoggend kantoor toe.',
      totalToday: 'Totale eiers vandag', print: 'Druk vorm', newForm: 'Begin ʼn nuwe vorm',
      warnEgg: '30 los eiers maak ʼn vol bakkie. Tel eerder 1 bakkie by.', warnTray: '6 bakkies maak ʼn stapel. Tel eerder 1 stapel by.',
      warnStk: '60 stapels maak ʼn palet. Tel eerder 1 palet by.', warnMinMax: 'Laagste is hoër as hoogste. Kyk weer.',
      warnTime: 'Daardie tyd is nie reg nie. Kyk weer.', warnDate: 'Daardie datum is nie reg nie. Kyk weer.',
      normal: 'Normaal', under: 'Ondergraad', all: 'Alle eiers', counter: 'Teller', time: 'Tyd', mort: 'Gevrek',
      temp: 'Temp', water: 'Water', feed: 'Voer', med: 'Medisyne', total: 'Totaal',
      tDate: 'Datum', tTemps: 'Eierkamer en buite', tTrays: 'Eierbakkies', tRemarks: 'Opmerkings', tSign: 'Kontroleer en teken', tTotals: 'Totale',
      ofDone: '{a} van {b} klaar', allDone: 'Klaar', thuOnly: 'Net Donderdae', notToday: 'Nie vandag nie',
      secEggs: 'Eiers', secCounter: 'Teller en tyd', secRead: 'Lesings', secMed: 'Entstof en medisyne',
      tapBox: 'Tik op ʼn blok, gebruik dan die nommers.', step: 'Vraag {a} van {b}', back2: 'Terug na tuis',
      days: ['Sondag', 'Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrydag', 'Saterdag'],
      units: { kg: 'kg', g: 'g', L: 'liter', ml: 'ml', doses: 'dosisse', units: 'eenhede', bags: 'sakke' },
      controls: ['Eiers geproduseer (hierdie vorm) korrek?', 'Totaal vir alle huise korrek?', '"Afleweringsbrief" korrek?',
        'Hoeveelheid klop met die teller?', 'Vrektes korrek?', 'Afleweringsbriewe bygevoeg?']
    }
  };
  function t(k, vars) {
    let s = S[lang][k] !== undefined ? S[lang][k] : (S.en[k] !== undefined ? S.en[k] : k);
    if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (m, n) => vars[n]);
    return s;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const za = n => Number(n).toLocaleString('en-ZA');

  /* ---------- pictures (the icons themselves are in icons.js) ---------- */
  const PICS = {
    egg: 'egg', eggs: 'egg', tray: 'grid-3x3', stack: 'layers', pallet: 'boxes', counter: 'calculator', clock: 'clock',
    hen: 'bird', scale: 'weight', thermo: 'thermometer', drop: 'droplet', bag: 'wheat', syringe: 'syringe', doc: 'file-text',
    cal: 'calendar-days', house: 'warehouse', note: 'notebook-pen', pen: 'signature', check: 'circle-check', lang: 'globe'
  };
  const icon = (k, cls) => DKIcon(PICS[k], `ico ${cls || ''}`);

  /* ---------- state helpers ---------- */
  const st = () => DK.state;
  const has = k => DK.has(k);
  function gateVal(g, clears) {
    // filled-in values win over a saved "no": they may have been added in another version
    if (clears.some(has)) return 'yes';
    return st()[g] || '';
  }
  const weekday = () => DK.calc.weekday || null; // English day name from core
  const isThu = () => !weekday() || weekday() === 'Thursday';

  /* ---------- the questions, in paper-form order ---------- */
  function questions() {
    const qs = [];
    qs.push({ id: 'date', type: 'date', icon: 'cal', title: 'dateQ', tile: 'date', req: true });
    H.forEach((h, i) => {
      const hv = { h: L(h) };
      const cnt = c => ['pal', 'stk', 'tray', 'egg'].map(f => `${c}_${f}_${h}`);
      const medKeys = ['vac', 'qty', 'qtyu', 'lot', 'exp'].map(f => `${f}_${h}`);
      const base = { h, tile: h, hv };
      qs.push({ ...base, id: 'intro_' + h, type: 'intro', icon: 'house', title: 'introQ', help: 'introHelp', linear: true });
      qs.push({ ...base, id: 'cnt_' + h, type: 'num', icon: 'counter', title: 'counterQ', help: 'counterHelp', sec: 'secCounter', req: true,
        fields: [['counter_' + h, 'int', 'counter']] });
      qs.push({ ...base, id: 'n_' + h, type: 'count', cat: 'n', icon: 'stack', title: 'normalQ', sec: 'secEggs', req: true, keys: cnt('n') });
      qs.push({ ...base, id: 'ug_' + h, type: 'gate', gate: 'gate_u_' + h, clears: cnt('u'), icon: 'eggs', title: 'underGate', sec: 'secEggs', req: true });
      qs.push({ ...base, id: 'u_' + h, type: 'count', cat: 'u', icon: 'stack', title: 'underQ', sec: 'secEggs', req: true, keys: cnt('u'),
        when: () => gateVal('gate_u_' + h, cnt('u')) === 'yes' });
      qs.push({ ...base, id: 'time_' + h, type: 'time', key: 'time_' + h, icon: 'clock', title: 'timeQ', sec: 'secCounter', req: true });
      qs.push({ ...base, id: 'mort_' + h, type: 'num', icon: 'hen', title: 'mortQ', sec: 'secRead', req: true, fields: [['mort_' + h, 'int', 'mort']], stepper: true });
      qs.push({ ...base, id: 'wt_' + h, type: 'num', icon: 'scale', title: 'eggwtQ', help: 'eggwtHelp', sec: 'secRead', fields: [['eggwt_' + h, 'dec', 'eggwtQ']] });
      qs.push({ ...base, id: 'temp_' + h, type: 'num', icon: 'thermo', title: 'tempQ', help: 'tempHelp', sec: 'secRead', req: true,
        fields: [['tmin_' + h, 'dec', 'min'], ['tmax_' + h, 'dec', 'max']] });
      qs.push({ ...base, id: 'water_' + h, type: 'num', icon: 'drop', title: 'waterQ', help: 'waterHelp', sec: 'secRead', req: true, fields: [['water_' + h, 'meter', 'water']] });
      qs.push({ ...base, id: 'feed_' + h, type: 'num', icon: 'bag', title: 'feedQ', sec: 'secRead', req: true,
        fields: [['feed_' + h, 'dec', 'feedEnd'], ['recv_' + h, 'dec', 'feedRecv', true]] });
      qs.push({ ...base, id: 'doc_' + h, type: 'num', icon: 'doc', title: 'docQ', help: 'docHelp', sec: 'secRead',
        fields: [['doc1_' + h, 'meter', 'doc1'], ['doc2_' + h, 'meter', 'doc2']] });
      qs.push({ ...base, id: 'mg_' + h, type: 'gate', gate: 'gate_m_' + h, clears: medKeys, icon: 'syringe', title: 'medGate', sec: 'secMed', req: true, fly: true });
      const medOn = () => gateVal('gate_m_' + h, medKeys) === 'yes';
      qs.push({ ...base, id: 'mn_' + h, type: 'text', key: 'vac_' + h, icon: 'syringe', title: 'medName', help: 'medHelp', sec: 'secMed', req: true, when: medOn, prev: H[i - 1] });
      qs.push({ ...base, id: 'mq_' + h, type: 'qty', key: 'qty_' + h, unit: 'qtyu_' + h, icon: 'syringe', title: 'qtyQ', sec: 'secMed', req: true, when: medOn });
      qs.push({ ...base, id: 'ml_' + h, type: 'lotexp', icon: 'doc', title: 'lotExpQ', sec: 'secMed', when: medOn });
    });
    qs.push({ id: 'room', type: 'num', icon: 'thermo', title: 'roomQ', help: 'roomHelp', tile: 'temps', req: true, fields: [['er_min', 'dec', 'min'], ['er_max', 'dec', 'max']] });
    qs.push({ id: 'out', type: 'num', icon: 'thermo', title: 'outQ', help: 'outHelp', tile: 'temps', req: true, fields: [['out_min', 'dec', 'min'], ['out_max', 'dec', 'max']] });
    qs.push({ id: 'trays', type: 'num', icon: 'stack', title: 'traysQ', help: 'traysHelp', tile: 'trays', req: true, fields: [['trays_on_hand', 'int', 'tTrays']], when: isThu });
    qs.push({ id: 'remarks', type: 'area', key: 'remarks', icon: 'note', title: 'remarksQ', help: 'remarksHelp', tile: 'remarks' });
    qs.push({ id: 'review', type: 'review', icon: 'eggs', title: 'reviewQ', help: 'reviewHelp', tile: 'totals' });
    qs.push({ id: 'checks', type: 'checks', icon: 'check', title: 'checksQ', help: 'checksHelp', tile: 'sign', req: true });
    qs.push({ id: 'sig_sup', type: 'sig', key: 'sig_sup', icon: 'pen', title: 'sigSup', help: 'sigHelp', tile: 'sign', req: true });
    qs.push({ id: 'sig_farm', type: 'sig', key: 'sig_farm', icon: 'pen', title: 'sigFarm', help: 'sigHelp', tile: 'sign', req: true });
    qs.push({ id: 'sig_pm', type: 'sig', key: 'sig_pm', icon: 'pen', title: 'sigPm', help: 'sigHelp', tile: 'sign', req: true });
    qs.push({ id: 'done', type: 'done', icon: 'check', title: 'doneQ', help: 'doneHelp', linear: true });
    return qs;
  }
  const QS = questions();
  const visible = q => !q.when || q.when();

  // is a question answered? (only required parts count)
  function isDone(q) {
    switch (q.type) {
      case 'date': return has('date');
      case 'count': return q.keys.some(has);
      case 'gate': return !!gateVal(q.gate, q.clears);
      case 'num': return q.fields.filter(f => !f[3]).every(f => has(f[0]));
      case 'time': case 'text': case 'sig': return has(q.key);
      case 'qty': return has(q.key);
      case 'checks': return [1, 2, 3, 4, 5, 6].every(i => has('chk_' + i));
      default: return true;
    }
  }

  /* ---------- rendering ---------- */
  const PH = { dmy: '__/__/20__', time: '--H--' };
  const disp = (k, kind, label, cls) =>
    `<button type="button" class="disp ${cls || ''}" data-k="${k}" data-kind="${kind}" data-label="${esc(label)}" aria-label="${esc(label)}"><span></span></button>`;

  function head(q) {
    const title = t(q.title, q.hv);
    const sub = q.h && q.type !== 'intro' ? `<span class="q-house">${esc(t('house', q.hv))}</span>` : '';
    return `<div class="q-head">${icon(q.icon)}<div>${sub}<h2>${esc(title)}</h2>${q.help ? `<p>${esc(t(q.help, q.hv))}</p>` : ''}</div></div>`;
  }

  function countRows(q) {
    const rows = [['pal', 'pallet', 'pal', 'palSub'], ['stk', 'stack', 'stk', 'stkSub'], ['tray', 'tray', 'tray', 'traySub'], ['egg', 'egg', 'egg', 'eggSub']];
    return `<div class="ez-total"><span>${esc(t('counted'))}</span><output data-ez="sub:${q.cat}_sub_${q.h}"></output></div>
    <div class="count">${rows.map(([f, ic, lab, sub]) => {
      const k = `${q.cat}_${f}_${q.h}`;
      return `<div class="crow">${icon(ic, 'sm')}<div class="clab"><b>${esc(t(lab))}</b><small>${esc(t(sub))}</small></div>
        <button type="button" class="sb" data-step="-1" data-k="${k}" aria-label="Less">${DKIcon('minus')}</button>
        ${disp(k, 'int', `${L(q.h)} · ${t(q.cat === 'n' ? 'normal' : 'under')} · ${t(lab)}`)}
        <button type="button" class="sb" data-step="1" data-k="${k}" aria-label="More">${DKIcon('plus')}</button></div>`;
    }).join('')}</div>
    <p class="ez-warn" data-warn="${q.keys.join(' ')}" hidden></p>`;
  }

  function body(q) {
    switch (q.type) {
      case 'intro':
        return `<div class="intro">${icon('house', 'xl')}<b>${esc(L(q.h))}</b></div>`;
      case 'date':
        return `<div class="bigval"><output data-ez="date"></output></div>
          <div class="choice">
            <button type="button" class="big-btn" data-today>${icon('cal', 'sm')}${esc(t('today'))}</button>
            <label class="big-btn ghost">${esc(t('otherDay'))}<input type="date" class="date-over" data-f="date" aria-label="${esc(t('otherDay'))}"></label>
          </div>
          <p class="hint mon-hint">${esc(t('flyHint'))}</p>`;
      case 'count': return countRows(q);
      case 'gate':
        return `<div class="choice">
            <button type="button" class="big-btn yes" data-gate="${q.gate}" data-val="yes">${DKIcon('check')}${esc(t('yes'))}</button>
            <button type="button" class="big-btn no" data-gate="${q.gate}" data-val="no">${DKIcon('x')}${esc(t('no'))}</button>
          </div>${q.fly ? `<p class="hint mon-hint">${esc(t('flyHint'))}</p>` : ''}`;
      case 'num':
        return `<div class="flds ${q.fields.length > 1 ? 'two' : ''}">${q.fields.map(([k, kind, lab, opt]) =>
          `<div class="fld"><span class="fld-l">${esc(t(lab))}${opt ? ` <i>(${esc(t('optional'))})</i>` : ''}</span>
            ${q.stepper ? `<div class="stepline"><button type="button" class="sb" data-step="-1" data-k="${k}" aria-label="Less">${DKIcon('minus')}</button>${disp(k, kind, `${q.h ? L(q.h) + ' · ' : ''}${q.fields.length > 1 ? t(q.title) + ' · ' + t(lab) : t(q.title)}`)}<button type="button" class="sb" data-step="1" data-k="${k}" aria-label="More">${DKIcon('plus')}</button></div>`
              : disp(k, kind, `${q.h ? L(q.h) + ' · ' : ''}${q.fields.length > 1 ? t(q.title) + ' · ' + t(lab) : t(q.title)}`, 'wide')}</div>`).join('')}</div>
          <p class="ez-warn" data-warn="${q.fields.map(f => f[0]).join(' ')}" hidden></p>`;
      case 'time':
        return `<div class="flds"><div class="fld">${disp(q.key, 'time', `${L(q.h)} · ${t(q.title)}`, 'wide')}</div></div>
          <button type="button" class="big-btn now" data-now="${q.key}">${icon('clock', 'sm')}${esc(t('now'))}</button>
          <p class="ez-warn" data-warn="${q.key}" hidden></p>`;
      case 'text': {
        const chips = medChips(q);
        return `<input class="ez-text" type="text" data-f="${q.key}" aria-label="${esc(t(q.title))}" autocomplete="off">
          <div class="chips">${chips}</div>`;
      }
      case 'qty':
        return `<div class="flds"><div class="fld">${disp(q.key, 'dec', `${L(q.h)} · ${t('secMed')} · ${t('qtyQ')}`, 'wide')}</div></div>
          <div class="chips units">${DK.UNITS.map(u => `<button type="button" class="chip" data-unit="${q.unit}" data-val="${u}">${esc(t('units')[u] || u)}</button>`).join('')}</div>`;
      case 'lotexp':
        return `<div class="flds two">
            <div class="fld"><span class="fld-l">${esc(t('lotQ'))}</span><input class="ez-text" type="text" data-f="lot_${q.h}" autocomplete="off" aria-label="${esc(t('lotQ'))}"></div>
            <div class="fld"><span class="fld-l">${esc(t('expQ'))}</span>${disp('exp_' + q.h, 'dmy', `${L(q.h)} · ${t('secMed')} · ${t('expQ')}`, 'wide')}</div>
          </div><p class="ez-warn" data-warn="exp_${q.h}" hidden></p>`;
      case 'area':
        return `<textarea class="ez-text area" data-f="${q.key}" rows="4" aria-label="${esc(t(q.title))}"></textarea>`;
      case 'checks':
        return `<div class="toggles">${t('controls').map((c, i) =>
          `<button type="button" class="tog" data-toggle="chk_${i + 1}"><span class="box"></span>${esc(c)}</button>`).join('')}</div>`;
      case 'sig':
        return `<div class="sig ez-sig" data-sig="${q.key}" data-label="${esc(t(q.title))}"></div>`;
      case 'review':
        return `<div data-ez-review></div>`;
      case 'done':
        return `<div class="done-total"><span>${esc(t('totalToday'))}</span><output data-ez="sub:tot_all"></output></div>
          <div class="choice">
            <button type="button" class="big-btn" data-print>${DKIcon('printer')}${esc(t('print'))}</button>
            <button type="button" class="big-btn ghost" data-newform>${DKIcon('file-plus')}${esc(t('newForm'))}</button>
          </div>`;
    }
    return '';
  }

  function medChips(q) {
    const seen = new Set(['Feed limestone']);
    H.forEach(h => { const v = st()['vac_' + h]; if (v) seen.add(v); });
    let html = [...seen].map(v => `<button type="button" class="chip" data-chip="${q.key}" data-val="${esc(v)}">${esc(v)}</button>`).join('');
    if (q.prev) html = `<button type="button" class="chip same" data-copy-treat="${q.prev}>${q.h}">${DKIcon('copy')}${esc(t('sameAs', { h: L(q.prev) }))}</button>` + html;
    return html;
  }

  function renderQ(q) {
    return `<section class="q q-${q.type}" data-q="${q.id}">${head(q)}<div class="q-body">${body(q)}</div></section>`;
  }

  const pad2 = n => String(n).padStart(2, '0');

  /* ---------- wiring (one listener for the whole page) ---------- */
  document.addEventListener('click', e => {
    const d = e.target.closest('.disp');
    if (d) { DK.Numpad.open(d); return; }
    const s = e.target.closest('[data-step]');
    if (s) {
      const k = s.dataset.k, v = Math.max(0, DK.num(k) + Number(s.dataset.step));
      DK.set(k, String(v));
      return;
    }
    const g = e.target.closest('[data-gate]');
    if (g) {
      const q = QS.find(x => x.gate === g.dataset.gate);
      if (g.dataset.val === 'no') q.clears.forEach(k => DK.set(k, ''));
      DK.set(g.dataset.gate, g.dataset.val);
      if (EZ.onGate) EZ.onGate(q, g.dataset.val);
      return;
    }
    const n = e.target.closest('[data-now]');
    if (n) { const d2 = new Date(); DK.set(n.dataset.now, pad2(d2.getHours()) + 'H' + pad2(d2.getMinutes())); return; }
    if (e.target.closest('[data-today]')) {
      const d2 = new Date();
      DK.set('date', `${d2.getFullYear()}-${pad2(d2.getMonth() + 1)}-${pad2(d2.getDate())}`);
      if (EZ.onToday) EZ.onToday();
      return;
    }
    const c = e.target.closest('[data-chip]');
    if (c) { DK.set(c.dataset.chip, c.dataset.val); return; }
    const u = e.target.closest('[data-unit]');
    if (u) { DK.set(u.dataset.unit, st()[u.dataset.unit] === u.dataset.val ? '' : u.dataset.val); return; }
    const tg = e.target.closest('[data-toggle]');
    if (tg) { DK.set(tg.dataset.toggle, has(tg.dataset.toggle) ? '' : true); return; }
    if (e.target.closest('[data-print]')) { location.href = 'exact.html#print'; return; }
    if (e.target.closest('[data-newform]')) {
      DK.ask(t('newForm') + '?', t('newForm')).then(ok => {
        if (!ok) return;
        Object.keys(st()).forEach(k => { if (k !== '_saved') DK.set(k, ''); });
        if (EZ.onNewForm) EZ.onNewForm();
      });
      return;
    }
    const lb = e.target.closest('[data-lang]');
    if (lb) { setLang(lb.dataset.lang); return; }
    const ov = e.target.closest('.date-over');
    if (ov) { try { ov.showPicker(); } catch (err) { /* opens natively */ } }
  });
  /* ---------- refresh everything shown from the form data ---------- */
  function warnText(keys) {
    for (const k of keys) {
      if (/_egg_/.test(k) && DK.num(k) >= 30) return t('warnEgg');
      if (/_tray_/.test(k) && DK.num(k) >= 6) return t('warnTray');
      if (/_stk_/.test(k) && DK.num(k) >= 60) return t('warnStk');
    }
    const pairs = [['tmin_', 'tmax_'], ['er_min', 'er_max'], ['out_min', 'out_max']];
    for (const k of keys) for (const [a, b] of pairs) {
      if (k.startsWith(a)) {
        const other = k.replace(a, b);
        if (has(k) && has(other) && DK.num(k) > DK.num(other)) return t('warnMinMax');
      }
    }
    for (const k of keys) {
      const v = st()[k];
      if (/^time_/.test(k) && v && /^\d{2}H\d{2}$/.test(v)) { const [a, b] = v.split('H').map(Number); if (a > 23 || b > 59) return t('warnTime'); }
      if (/^exp_/.test(k) && v && /^\d{2}\/\d{2}\/\d{4}$/.test(v)) { const [a, b] = v.split('/').map(Number); if (a < 1 || a > 31 || b < 1 || b > 12) return t('warnDate'); }
    }
    return '';
  }

  function dateText() {
    const c = DK.calc;
    if (!c.date_fmt) return '';
    const d = st().date.split('-').map(Number);
    return `${t('days')[new Date(d[0], d[1] - 1, d[2]).getDay()]} ${c.date_fmt}`;
  }

  function refresh() {
    const s = st(), c = DK.calc;
    document.querySelectorAll('.disp').forEach(d => {
      const v = s[d.dataset.k];
      const span = d.firstElementChild;
      const empty = v === undefined || v === '';
      span.textContent = empty ? (PH[d.dataset.kind] || 'Tap') : v;
      d.classList.toggle('empty', empty);
    });
    document.querySelectorAll('[data-ez]').forEach(o => {
      const k = o.dataset.ez;
      if (k === 'date') o.textContent = dateText() || '__/__/____';
      else if (k.startsWith('sub:')) { const v = c[k.slice(4)]; o.textContent = v === null || v === undefined ? '0' : za(v); }
    });
    document.querySelectorAll('[data-gate]').forEach(b => {
      const q = QS.find(x => x.gate === b.dataset.gate);
      b.classList.toggle('sel', gateVal(q.gate, q.clears) === b.dataset.val);
    });
    document.querySelectorAll('[data-chip]').forEach(b => b.classList.toggle('sel', s[b.dataset.chip] === b.dataset.val));
    document.querySelectorAll('[data-unit]').forEach(b => b.classList.toggle('sel', s[b.dataset.unit] === b.dataset.val));
    document.querySelectorAll('[data-toggle]').forEach(b => b.classList.toggle('sel', has(b.dataset.toggle)));
    document.querySelectorAll('[data-warn]').forEach(p => { const m = warnText(p.dataset.warn.split(' ')); p.textContent = m; p.hidden = !m; });
    document.querySelectorAll('[data-ez-review]').forEach(r => { r.innerHTML = reviewHTML(); DK.labelCells(r); });
    if (EZ.onRefresh) EZ.onRefresh();
  }

  function reviewHTML() {
    const c = DK.calc, s = st();
    const val = (v, req, q) => {
      const miss = req && (v === null || v === undefined || v === '');
      return `<td class="${miss ? 'miss' : ''}" data-goto="${q}">${miss ? esc(t('missing')) : esc(v === null || v === undefined ? '' : v)}</td>`;
    };
    const rows = H.map(h => {
      const ug = gateVal('gate_u_' + h, ['pal', 'stk', 'tray', 'egg'].map(f => `u_${f}_${h}`));
      return `<tr><th data-goto="intro_${h}">${esc(L(h))}</th>
        ${val(c['n_sub_' + h] !== null ? za(c['n_sub_' + h]) : null, true, 'n_' + h)}
        ${val(ug === 'no' ? '0' : (c['u_sub_' + h] !== null ? za(c['u_sub_' + h]) : null), true, ug === 'yes' ? 'u_' + h : 'ug_' + h)}
        <td class="strong">${c['all_' + h] !== null ? za(c['all_' + h]) : ''}</td>
        ${val(s['counter_' + h] ? za(DK.num('counter_' + h)) : null, true, 'cnt_' + h)}
        ${val(s['time_' + h], true, 'time_' + h)}
        ${val(s['mort_' + h], true, 'mort_' + h)}
        ${val(has('tmin_' + h) && has('tmax_' + h) ? `${s['tmin_' + h]} / ${s['tmax_' + h]}` : null, true, 'temp_' + h)}
        ${val(s['water_' + h], true, 'water_' + h)}
        ${val(has('feed_' + h) ? s['feed_' + h] : null, true, 'feed_' + h)}</tr>`;
    }).join('');
    return `<div class="tablewrap"><table class="rev">
      <thead><tr><th></th><th>${esc(t('normal'))}</th><th>${esc(t('under'))}</th><th>${esc(t('all'))}</th><th>${esc(t('counter'))}</th>
        <th>${esc(t('time'))}</th><th>${esc(t('mort'))}</th><th>${esc(t('temp'))}</th><th>${esc(t('water'))}</th><th>${esc(t('feed'))}</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><th>${esc(t('total'))}</th><td>${c.tot_n_sub !== null ? za(c.tot_n_sub) : ''}</td><td>${c.tot_u_sub !== null ? za(c.tot_u_sub) : ''}</td>
        <td class="strong">${c.tot_all !== null ? za(c.tot_all) : ''}</td><td>${c.tot_counter !== null ? za(c.tot_counter) : ''}</td>
        <td></td><td>${c.tot_mort !== null ? za(c.tot_mort) : ''}</td><td></td><td></td><td></td></tr></tfoot>
    </table></div>
    <div class="rev-temps">
      <div data-goto="room"><span>${esc(t('roomQ'))}</span>${has('er_min') && has('er_max') ? `<b>${esc(s.er_min)} / ${esc(s.er_max)}</b>` : `<b class="miss">${esc(t('missing'))}</b>`}</div>
      <div data-goto="out"><span>${esc(t('outQ'))}</span>${has('out_min') && has('out_max') ? `<b>${esc(s.out_min)} / ${esc(s.out_max)}</b>` : `<b class="miss">${esc(t('missing'))}</b>`}</div>
    </div>`;
  }

  /* ---------- language ---------- */
  function setLang(l) {
    lang = l;
    try { localStorage.setItem(LKEY, l); } catch (e) { /* storage blocked */ }
    document.documentElement.lang = l === 'af' ? 'af-ZA' : 'en-ZA';
    if (EZ.onLang) EZ.onLang();
  }
  function langSwitch() {
    if (!LANG_ON) return;
    const slot = document.querySelector('.lang-slot');
    if (!slot) return;
    slot.innerHTML = `<div class="lang-sw" role="group" aria-label="Language">
      <button type="button" data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button>
      <button type="button" data-lang="af" class="${lang === 'af' ? 'on' : ''}">Afrikaans</button></div>`;
  }

  const EZ = window.EZ = {
    t, esc, icon, QS, visible, isDone, renderQ, refresh, langSwitch, gateVal, langOn: LANG_ON,
    get lang() { return lang; }, setLang,
    init(view) {
      DK.init(view);
      document.documentElement.lang = lang === 'af' ? 'af-ZA' : 'en-ZA';
      langSwitch();
      DK.onRender(refresh);
    },
    bind(root) { DK.bind(root); refresh(); }
  };
})();
