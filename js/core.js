/* Doornkraal Site A daily production form: shared state, maths, numpad and signatures.
   All three versions of the form use this file and share one saved draft. */
(function () {
  'use strict';

  const STORE = 'dkrA_daily_v1';
  const HOUSES = ['A1', 'A2', 'A3', 'A4'];
  const EGGS_PER_TRAY = 30;
  const TRAYS_PER_STACK = 6;     // 6 trays x 30 = 180 eggs per stack
  const STACKS_PER_PALLET = 60;  // "5 Tier Pallets (60 Stacks)" = 10 800 eggs
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const FORM_DAYS = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  const UNITS = ['kg', 'g', 'L', 'ml', 'doses', 'units', 'bags'];
  const NUMPAD_KINDS = ['int', 'dec', 'meter', 'time', 'dmy'];
  const MAXLEN = { int: 7, dec: 6, meter: 10, time: 4, dmy: 6 };
  const L = h => 'DKR-' + h;

  let state = load();
  const hooks = [];

  /* ---------- storage ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; }
  }
  function save() {
    state._saved = Date.now();
    try { localStorage.setItem(STORE, JSON.stringify(state)); }
    catch (e) { toast('Could not save on this device'); }
    updateSaved();
  }
  const has = k => state[k] !== undefined && state[k] !== null && state[k] !== '' && state[k] !== false;
  const num = k => {
    if (!has(k)) return 0;
    const n = parseFloat(String(state[k]).replace(',', '.'));
    return isNaN(n) ? 0 : n;
  };

  function parseDate(v) {
    if (!v) return null;
    const [y, m, d] = v.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }
  const pad = n => String(n).padStart(2, '0');
  const fmtDate = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

  /* ---------- maths ---------- */
  function compute() {
    const c = {};
    ['n', 'u'].forEach(cat => {
      let P = 0, S = 0, T = 0, E = 0, SUB = 0, any = false;
      HOUSES.forEach(h => {
        const k = f => `${cat}_${f}_${h}`;
        const rowAny = ['pal', 'stk', 'tray', 'egg'].some(f => has(k(f)));
        const p = num(k('pal')), s = num(k('stk')), t = num(k('tray')), e = num(k('egg'));
        const sub = ((p * STACKS_PER_PALLET + s) * TRAYS_PER_STACK + t) * EGGS_PER_TRAY + e;
        c[`${cat}_sub_${h}`] = rowAny ? sub : null;
        if (rowAny) { any = true; P += p; S += s; T += t; E += e; SUB += sub; }
      });
      // Totals row carries over like the paper form: 30 eggs -> 1 tray, 6 trays -> 1 stack, 60 stacks -> 1 pallet
      if (any) {
        T += Math.floor(E / EGGS_PER_TRAY); E %= EGGS_PER_TRAY;
        S += Math.floor(T / TRAYS_PER_STACK); T %= TRAYS_PER_STACK;
        P += Math.floor(S / STACKS_PER_PALLET); S %= STACKS_PER_PALLET;
      }
      c[`tot_${cat}_pal`] = any ? P : null;
      c[`tot_${cat}_stk`] = any ? S : null;
      c[`tot_${cat}_tray`] = any ? T : null;
      c[`tot_${cat}_egg`] = any ? E : null;
      c[`tot_${cat}_sub`] = any ? SUB : null;
    });

    let allAny = false, allSum = 0, cntAny = false, cntSum = 0, diffAny = false, diffSum = 0, mortAny = false, mortSum = 0;
    HOUSES.forEach(h => {
      const a = c['n_sub_' + h], b = c['u_sub_' + h];
      const all = (a === null && b === null) ? null : (a || 0) + (b || 0);
      c['all_' + h] = all;
      if (all !== null) { allAny = true; allSum += all; }
      if (has('counter_' + h)) { cntAny = true; cntSum += num('counter_' + h); }
      c['diff_' + h] = (all !== null && has('counter_' + h)) ? all - num('counter_' + h) : null;
      if (c['diff_' + h] !== null) { diffAny = true; diffSum += c['diff_' + h]; }
      if (has('mort_' + h)) { mortAny = true; mortSum += num('mort_' + h); }
    });
    c.tot_all = allAny ? allSum : null;
    c.tot_counter = cntAny ? cntSum : null;
    c.tot_diff = diffAny ? diffSum : null;
    c.tot_mort = mortAny ? mortSum : null;

    const d = parseDate(state.date);
    c.weekday = d ? DAYS[d.getDay()] : null;
    c.date_fmt = d ? fmtDate(d) : null;
    FORM_DAYS.forEach(day => { c['date_' + day] = (d && DAYS[d.getDay()] === day) ? fmtDate(d) : null; });
    return c;
  }

  function warnings() {
    const w = {};
    ['n', 'u'].forEach(cat => HOUSES.forEach(h => {
      if (num(`${cat}_egg_${h}`) >= EGGS_PER_TRAY) w[`${cat}_egg_${h}`] = '30 or more loose eggs make a full tray';
      if (num(`${cat}_tray_${h}`) >= TRAYS_PER_STACK) w[`${cat}_tray_${h}`] = '6 trays make a full stack';
      if (num(`${cat}_stk_${h}`) >= STACKS_PER_PALLET) w[`${cat}_stk_${h}`] = '60 stacks make a full pallet';
    }));
    const pair = (a, b) => {
      if (has(a) && has(b) && num(a) > num(b)) w[a] = w[b] = 'Min is higher than max';
    };
    HOUSES.forEach(h => pair('tmin_' + h, 'tmax_' + h));
    pair('er_min', 'er_max');
    pair('out_min', 'out_max');
    HOUSES.forEach(h => {
      const t = state['time_' + h];
      if (t && /^\d{2}H\d{2}$/.test(t)) {
        const [hh, mm] = t.split('H').map(Number);
        if (hh > 23 || mm > 59) w['time_' + h] = 'Not a valid time';
      }
      const x = state['exp_' + h];
      if (x && /^\d{2}\/\d{2}\/\d{4}$/.test(x)) {
        const [dd, mo] = x.split('/').map(Number);
        if (dd < 1 || dd > 31 || mo < 1 || mo > 12) w['exp_' + h] = 'Not a valid date';
      }
    });
    return w;
  }

  function fmt(v, f) {
    if (v === null || v === undefined) return '';
    if (typeof v !== 'number') return v;
    switch (f) {
      case 'dash': return v === 0 ? '-' : String(v);
      case 'za': return v.toLocaleString('en-ZA');
      case 'diff': return (v > 0 ? '+' : '') + v.toLocaleString('en-ZA');
      default: return String(v);
    }
  }

  /* ---------- rendering & binding ---------- */
  function render() {
    const c = compute();
    DK.calc = c;
    document.querySelectorAll('[data-c]').forEach(el => {
      const v = c[el.dataset.c];
      el.textContent = fmt(v, el.dataset.fmt);
      if (el.dataset.fmt === 'diff') {
        el.classList.toggle('pos', typeof v === 'number' && v > 0);
        el.classList.toggle('neg', typeof v === 'number' && v < 0);
      }
    });
    const w = warnings();
    document.querySelectorAll('[data-f]').forEach(el => {
      const m = w[el.dataset.f];
      el.classList.toggle('warn', !!m);
      if (m) el.title = m; else el.removeAttribute('title');
    });
    document.querySelectorAll('[data-warn-for]').forEach(el => {
      const m = el.dataset.warnFor.split(' ').map(k => w[k]).find(Boolean);
      el.textContent = m || '';
      el.hidden = !m;
    });
    document.body.dataset.weekday = c.weekday || '';
    hooks.forEach(fn => fn(c, w));
  }

  function writeEl(el) {
    const v = state[el.dataset.f];
    if (el.type === 'checkbox') el.checked = !!v;
    else el.value = (v === undefined || v === null) ? '' : v;
  }

  function set(key, val, src) {
    if (val === '' || val === null || val === undefined || val === false) delete state[key];
    else state[key] = val;
    document.querySelectorAll(`[data-f="${key}"]`).forEach(el => { if (el !== src) writeEl(el); });
    if (key.startsWith('sig_')) renderSigs();
    save();
    render();
  }

  function bind(root) {
    root = root || document;
    root.querySelectorAll('[data-f]').forEach(el => {
      if (el._dkBound) return;
      el._dkBound = true;
      writeEl(el);
      const key = el.dataset.f;
      if (el.type === 'checkbox') {
        el.addEventListener('change', () => set(key, el.checked ? true : '', el));
      } else if (NUMPAD_KINDS.includes(el.dataset.kind)) {
        el.readOnly = true;
        el.setAttribute('inputmode', 'none');
        el.setAttribute('autocomplete', 'off');
        el.addEventListener('click', () => Numpad.open(el));
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); Numpad.open(el); } });
      } else {
        el.addEventListener('input', () => set(key, el.value, el));
        el.addEventListener('change', () => set(key, el.value, el));
      }
    });
    root.querySelectorAll('[data-sig]').forEach(el => {
      if (el._dkBound) return;
      el._dkBound = true;
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
      const open = () => { Sig.open(el.dataset.sig, el.dataset.label || 'Signature'); };
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    labelCells(root);
    renderSigs();
    render();
  }

  // copy each column heading onto its cells; responsive.css shows it when a table becomes blocks
  function labelCells(root) {
    root.querySelectorAll('.sumtable, .rev').forEach(tb => {
      const heads = [...tb.tHead.rows[0].cells].map(c => c.textContent);
      tb.querySelectorAll('td').forEach(td => { td.dataset.l = heads[td.cellIndex]; });
    });
  }

  function resyncAll() {
    document.querySelectorAll('[data-f]').forEach(writeEl);
    renderSigs();
    render();
    updateSaved();
  }

  function renderSigs() {
    document.querySelectorAll('[data-sig]').forEach(el => {
      const k = el.dataset.sig;
      const at = state[k + '_at'] ? new Date(state[k + '_at']) : null;
      el.classList.toggle('signed', has(k));
      el.innerHTML = has(k)
        ? `<img src="${state[k]}" alt="Signature">${at ? `<small>${pad(at.getDate())}/${pad(at.getMonth() + 1)} ${pad(at.getHours())}:${pad(at.getMinutes())}</small>` : ''}`
        : `<span class="sig-ph">${DKIcon('pen-line')}Tap to sign</span>`;
    });
  }

  /* ---------- numpad ---------- */
  // What the pop-up shows for each field: icon, short help, unit
  const FIELD_INFO = {
    pal: ['boxes', 'Full pallets only. 1 pallet = 60 stacks.', 'pallets'],
    stk: ['layers', 'Full stacks only. 1 stack = 6 trays.', 'stacks'],
    tray: ['grid-3x3', 'Full trays only. 1 tray = 30 eggs.', 'trays'],
    egg: ['egg', 'Loose eggs only. Less than 30.', 'eggs'],
    counter: ['calculator', 'Read the number on the egg counter.', 'eggs'],
    time: ['clock', 'Hours, then minutes. Or tap Now.', ''],
    mort: ['bird', 'Type 0 if no hens died.', 'hens'],
    eggwt: ['weight', 'Leave empty if the eggs were not weighed.', 'g'],
    tmin: ['thermometer', 'Read the house thermometer at 09h00.', '°C'],
    tmax: ['thermometer', 'Read the house thermometer at 09h00.', '°C'],
    water: ['droplet', 'Read the meter at 09h00. Type all the numbers.', ''],
    feed: ['wheat', 'Feed left at the end of the day.', ''],
    recv: ['wheat', 'Feed received today.', ''],
    doc1: ['file-text', 'The number on the delivery note.', ''],
    doc2: ['file-text', 'The number on the delivery note.', ''],
    qty: ['syringe', 'How much was given.', ''],
    exp: ['calendar-days', 'Day, month, then year.', ''],
    er_min: ['thermometer', 'AMBIENT on the Engel thermometer.', '°C'],
    er_max: ['thermometer', 'AMBIENT on the Engel thermometer.', '°C'],
    out_min: ['thermometer', 'FRIDGE on the Engel thermometer.', '°C'],
    out_max: ['thermometer', 'FRIDGE on the Engel thermometer.', '°C'],
    trays_on_hand: ['layers', 'Count the trays. Only on Thursdays.', 'trays']
  };

  // Pop-up number pad. Works for inputs (data-f) and the big boxes in the easy versions (data-k).
  // One field at a time: Save keeps the number, Cancel puts the old one back.
  const Numpad = {
    el: null, input: null, key: '', before: undefined, buf: '', fresh: true, isOpen: false,

    init() {
      const el = document.createElement('div');
      el.className = 'np';
      el.hidden = true;
      el.innerHTML = `
        <div class="np-box" role="dialog" aria-modal="true" aria-labelledby="np-label" tabindex="-1">
          <div class="np-head">
            <div class="np-ico"></div>
            <div class="np-info">
              <div class="np-where"><b class="np-house"></b><span class="np-group"></span></div>
              <div class="np-label" id="np-label"></div>
            </div>
          </div>
          <div class="np-screen">
            <div class="np-val" aria-live="polite"><b></b><span></span></div>
            <button type="button" class="btn np-clear" data-n="clear">${DKIcon('eraser')}Clear</button>
            <p class="np-help"></p>
          </div>
          <div class="np-keys">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('')}
            <button type="button" class="np-special"></button>
            <button type="button" data-n="0">0</button>
            <button type="button" data-n="back" aria-label="Delete last number">${DKIcon('delete')}</button>
          </div>
          <div class="np-nav">
            <button type="button" class="btn" data-n="cancel">${DKIcon('x')}Cancel</button>
            <button type="button" class="btn primary" data-n="save">${DKIcon('check')}Save</button>
          </div>
        </div>`;
      document.body.appendChild(el);
      this.el = el;
      this.box = el.firstElementChild;
      this.special = el.querySelector('.np-special');
      // a tap on a key must not move the focus, or Enter would press that key again
      el.addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });
      // taps outside the box do nothing, so a number can't be lost by accident
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-n]');
        if (b) this.press(b.dataset.n);
      });
      document.addEventListener('keydown', e => this.onKey(e));
    },

    open(input) {
      if (this.isOpen) return;
      const kind = input.dataset.kind, $ = s => this.el.querySelector(s);
      this.input = input;
      this.key = input.dataset.f || input.dataset.k;
      this.before = state[this.key];
      this.buf = toRaw(kind, this.before);
      this.fresh = true;

      // labels look like "DKR-A1 · Normal · Trays": house, group, field
      const parts = (input.dataset.label || '').split(' · ');
      const house = /^DKR-/.test(parts[0]) ? parts.shift() : '';
      const label = parts.pop() || '';
      const cat = /^[nu]_/.test(this.key) ? this.key[0] : '';
      const group = cat === 'n' ? 'Normal eggs' : cat === 'u' ? 'Undergrade eggs' : parts.join(' · ');
      const field = this.key.replace(/_A\d$/, '').replace(/^[nu]_/, '');
      this.info = FIELD_INFO[field] || ['calculator', '', ''];
      $('.np-house').textContent = house;
      $('.np-house').hidden = !house;
      $('.np-group').textContent = group;
      $('.np-where').hidden = !house && !group;
      $('.np-label').textContent = label;
      $('.np-ico').innerHTML = DKIcon(this.info[0]);
      this.el.classList.toggle('under', cat === 'u');

      const sp = { dec: ['.', '.'], time: ['now', 'Now'] }[kind];
      this.special.classList.toggle('empty', !sp);
      this.special.dataset.n = sp ? sp[0] : '';
      this.special.textContent = sp ? sp[1] : '';

      input.classList.add('np-active');
      this.isOpen = true;
      this.el.hidden = false;
      document.body.classList.add('modal-open');
      this.show();
      this.box.focus({ preventScroll: true });
    },

    press(k) {
      if (!this.isOpen || !k) return;
      if (k === 'save') return this.close();
      if (k === 'cancel') return this.cancel();
      const kind = this.input.dataset.kind;
      if (k === 'clear') this.buf = '';
      else if (k === 'back') this.buf = this.buf.slice(0, -1);
      else if (k === 'now') { const d = new Date(); this.buf = pad(d.getHours()) + pad(d.getMinutes()); }
      else {
        let b = this.fresh ? '' : this.buf;
        if (k === '.') {
          if (kind !== 'dec' || b.includes('.')) return;
          if (b === '') b = '0';
        } else if (kind === 'dec' && b.includes('.') && b.split('.')[1].length >= 2) return;
        if ((b + k).replace('.', '').length > MAXLEN[kind]) return;
        b += k;
        if (kind === 'int' || (kind === 'dec' && !b.startsWith('0.'))) b = b.replace(/^0+(?=\d)/, '');
        this.buf = b;
      }
      this.fresh = false;
      set(this.key, fromRaw(kind, this.buf));
      this.show();
    },

    onKey(e) {
      if (!this.isOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Tab') {
        // keep the keyboard inside the pop-up
        const list = [...this.box.querySelectorAll('button:not(.empty)')];
        const i = list.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
        e.preventDefault();
        list[(i + list.length) % list.length].focus();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.closest('.np button')) return;
      let k = null;
      if (/^[0-9]$/.test(e.key)) k = e.key;
      else if (e.key === '.' || e.key === ',') k = '.';
      else if (e.key === 'Backspace') k = 'back';
      else if (e.key === 'Delete') k = 'clear';
      else if (e.key === 'Enter') k = 'save';
      else if (e.key === 'Escape') k = 'cancel';
      if (k) { e.preventDefault(); this.press(k); }
    },

    show() {
      const kind = this.input.dataset.kind, has = this.buf !== '';
      const [val, unit] = this.el.querySelector('.np-val').children;
      val.textContent = kind === 'dmy' ? dmyTemplate(this.buf)
        : kind === 'time' ? (has ? fromRaw(kind, this.buf) : '--H--')
        : (has ? this.buf : 'Type the number');
      unit.textContent = has ? this.info[2] : '';
      val.parentElement.classList.toggle('none', !has);
      val.parentElement.classList.toggle('fresh', this.fresh && has);
      // a half-typed temperature is not a mistake yet
      const warn = kind === 'dec' && this.buf.length < 2 ? '' : warnings()[this.key];
      const help = this.el.querySelector('.np-help');
      help.textContent = warn || this.info[1];
      help.classList.toggle('bad', !!warn);
    },

    // tidy a half-typed time or decimal
    leave() {
      const kind = this.input.dataset.kind;
      let v = state[this.key];
      if (!v) return;
      if (kind === 'time') {
        const d = String(v).replace(/\D/g, '');
        const n = d.length <= 2 ? pad(d) + '00' : d.length === 3 ? '0' + d : d;
        v = n.slice(0, 2) + 'H' + n.slice(2);
      }
      if (kind === 'dec' && String(v).endsWith('.')) v = String(v).slice(0, -1);
      if (v !== state[this.key]) set(this.key, v);
    },

    cancel() {
      if (state[this.key] !== this.before) set(this.key, this.before);
      this.hide();
    },

    close() {
      if (!this.isOpen) return;
      this.leave();
      this.hide();
    },

    hide() {
      this.isOpen = false;
      this.el.hidden = true;
      document.body.classList.remove('modal-open');
      this.input.classList.remove('np-active');
      this.input.focus({ preventScroll: true });
      this.input = null;
    }
  };

  function toRaw(kind, v) {
    if (v === undefined || v === null) return '';
    v = String(v);
    if (kind === 'time') return v.replace(/\D/g, '').slice(0, 4);
    if (kind === 'dmy') { const d = v.replace(/\D/g, ''); return d.length === 8 ? d.slice(0, 4) + d.slice(6) : d.slice(0, 6); }
    return v;
  }
  function fromRaw(kind, b) {
    if (!b) return '';
    if (kind === 'time') return b.length <= 2 ? b : b.slice(0, 2) + 'H' + b.slice(2);
    if (kind === 'dmy') {
      if (b.length <= 2) return b;
      if (b.length <= 4) return b.slice(0, 2) + '/' + b.slice(2);
      return b.slice(0, 2) + '/' + b.slice(2, 4) + '/20' + b.slice(4);
    }
    return b;
  }
  function dmyTemplate(b) {
    const s = (b + '______').slice(0, 6);
    return s.slice(0, 2) + '/' + s.slice(2, 4) + '/20' + s.slice(4);
  }

  /* ---------- signature pad ---------- */
  const Sig = {
    init() {
      const m = document.createElement('div');
      m.className = 'sig-modal';
      m.hidden = true;
      m.innerHTML = `
        <div class="sig-box" role="dialog" aria-modal="true">
          <div class="sig-head"><b class="sig-title"></b><span>Sign with your finger, pen or mouse</span></div>
          <canvas></canvas>
          <div class="sig-actions">
            <button type="button" class="btn" data-a="clear">${DKIcon('eraser')}Clear</button>
            <span class="grow"></span>
            <button type="button" class="btn" data-a="cancel">Cancel</button>
            <button type="button" class="btn primary" data-a="save">${DKIcon('check')}Save signature</button>
          </div>
        </div>`;
      document.body.appendChild(m);
      this.m = m;
      this.cv = m.querySelector('canvas');
      this.ctx = this.cv.getContext('2d');
      let drawing = false, last = null;
      const pos = e => { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left) * this.w / r.width, (e.clientY - r.top) * this.h / r.height]; };
      this.cv.addEventListener('pointerdown', e => {
        drawing = true; last = pos(e); this.dirty = true;
        this.cv.setPointerCapture(e.pointerId);
        this.ctx.beginPath(); this.ctx.arc(last[0], last[1], 1.3, 0, Math.PI * 2); this.ctx.fill();
      });
      this.cv.addEventListener('pointermove', e => {
        if (!drawing) return;
        const p = pos(e);
        this.ctx.beginPath(); this.ctx.moveTo(last[0], last[1]); this.ctx.lineTo(p[0], p[1]); this.ctx.stroke();
        last = p;
      });
      ['pointerup', 'pointercancel'].forEach(t => this.cv.addEventListener(t, () => { drawing = false; }));
      m.addEventListener('click', e => {
        const a = e.target.closest('[data-a]');
        if (e.target === m) return this.hide();
        if (!a) return;
        if (a.dataset.a === 'clear') { this.clear(); this.dirty = true; this.cleared = true; }
        if (a.dataset.a === 'cancel') this.hide();
        if (a.dataset.a === 'save') {
          if (this.cleared && !this.hasInk()) { set(this.key + '_at', ''); set(this.key, ''); }
          else if (this.dirty && this.hasInk()) {
            state[this.key + '_at'] = Date.now();
            set(this.key, this.cv.toDataURL('image/png'));
          }
          this.hide();
        }
      });
      document.addEventListener('keydown', e => { if (!m.hidden && e.key === 'Escape') this.hide(); });
    },
    open(key, title) {
      this.key = key; this.dirty = false; this.cleared = false;
      this.m.querySelector('.sig-title').textContent = title;
      this.m.hidden = false;
      document.body.classList.add('modal-open');
      const r = this.cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      this.w = r.width; this.h = r.height;
      this.cv.width = r.width * dpr; this.cv.height = r.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.lineWidth = 2.6; this.ctx.lineCap = 'round'; this.ctx.lineJoin = 'round';
      this.ctx.strokeStyle = this.ctx.fillStyle = '#10204a';
      this.clear();
      if (has(key)) {
        const img = new Image();
        img.onload = () => {
          const s = Math.min(r.width / img.width, r.height / img.height);
          this.ctx.drawImage(img, 0, 0, img.width * s, img.height * s);
        };
        img.src = state[key];
      }
    },
    clear() { this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); },
    hasInk() {
      const d = this.ctx.getImageData(0, 0, this.cv.width, this.cv.height).data;
      for (let i = 3; i < d.length; i += 16) if (d[i]) return true;
      return false;
    },
    hide() { this.m.hidden = true; document.body.classList.remove('modal-open'); }
  };

  /* ---------- toast, saved label ---------- */
  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  function updateSaved() {
    const el = document.querySelector('.saved');
    if (!el) return;
    if (!state._saved) { el.textContent = 'Not saved yet'; return; }
    const d = new Date(state._saved);
    el.textContent = `Saved on this device ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  /* ---------- in-page confirm (browser pop-ups are blocked in some hosts) ---------- */
  function ask(msg, okLabel) {
    return new Promise(res => {
      const m = document.createElement('div');
      m.className = 'sig-modal ask-modal';
      m.innerHTML = `<div class="sig-box ask-box" role="alertdialog" aria-modal="true">
          <p></p>
          <div class="sig-actions"><span class="grow"></span>
            <button type="button" class="btn" data-a="no">Cancel</button>
            <button type="button" class="btn primary" data-a="yes"></button></div></div>`;
      m.querySelector('p').textContent = msg;
      m.querySelector('[data-a=yes]').textContent = okLabel || 'OK';
      const done = v => { m.remove(); document.removeEventListener('keydown', key); res(v); };
      const key = e => { if (e.key === 'Escape') done(false); };
      m.addEventListener('click', e => {
        const a = e.target.closest('[data-a]');
        if (e.target === m) done(false);
        else if (a) done(a.dataset.a === 'yes');
      });
      document.addEventListener('keydown', key);
      document.body.appendChild(m);
      m.querySelector('[data-a=yes]').focus();
    });
  }

  /* ---------- actions ---------- */
  const EXAMPLE = {
    date: '2026-11-26',
    counter_A1: '26730', n_pal_A1: '2', n_stk_A1: '30', u_tray_A1: '5', u_egg_A1: '22', time_A1: '10H30',
    counter_A2: '25680', n_pal_A2: '2', n_stk_A2: '24', n_tray_A2: '3', n_egg_A2: '25', u_tray_A2: '3', u_egg_A2: '26', time_A2: '11H35',
    counter_A3: '25536', n_pal_A3: '2', n_stk_A3: '23', n_tray_A3: '1', n_egg_A3: '16', u_stk_A3: '1', u_egg_A3: '14', time_A3: '12H40',
    counter_A4: '25374', n_pal_A4: '2', n_stk_A4: '23', n_tray_A4: '1', n_egg_A4: '15', u_tray_A4: '3', u_egg_A4: '24', time_A4: '13H48',
    er_min: '21.9', er_max: '25.5', out_min: '19.0', out_max: '21.1',
    mort_A1: '4', tmin_A1: '22.0', tmax_A1: '28.3', water_A1: '34940278', feed_A1: '18531', recv_A1: '11434', doc1_A1: '23313', doc2_A1: '23320',
    mort_A2: '2', tmin_A2: '22.1', tmax_A2: '26.3', water_A2: '35966742', feed_A2: '22515', recv_A2: '12077', doc1_A2: '23321', doc2_A2: '23222',
    mort_A3: '7', tmin_A3: '24.5', tmax_A3: '25.1', water_A3: '20303900', feed_A3: '15589', recv_A3: '10754', doc1_A3: '23314', doc2_A3: '23315',
    mort_A4: '0', tmin_A4: '23.3', tmax_A4: '26.5', water_A4: '00813620', feed_A4: '17439', recv_A4: '14196', doc1_A4: '23316', doc2_A4: '23317',
    vac_A1: 'Feed limestone', qty_A1: '40', qtyu_A1: 'kg',
    vac_A2: 'Feed limestone', qty_A2: '40', qtyu_A2: 'kg',
    vac_A3: 'Feed limestone', qty_A3: '40', qtyu_A3: 'kg',
    vac_A4: 'Feed limestone', qty_A4: '40', qtyu_A4: 'kg',
    trays_on_hand: '10980'
  };

  function replaceState(obj) {
    Numpad.close();
    state = Object.assign({}, obj);
    save();
    resyncAll();
    window.dispatchEvent(new Event('dk-replaced'));
  }

  const actions = {
    async example() {
      if (Object.keys(state).filter(k => k !== '_saved').length && !(await ask('Replace what is on the form with the example from the 26/11/2026 sheet?', 'Load example'))) return;
      replaceState(EXAMPLE);
      toast('Example loaded');
    },
    async clear() {
      if (!(await ask('Start a new blank form? This clears the current form on this device.', 'Clear form'))) return;
      replaceState({});
      toast('Blank form ready');
    },
    async copy() {
      const data = { form: 'Doornkraal Site A - Daily Production Form', exported: new Date().toISOString(), values: state, totals: compute() };
      const text = JSON.stringify(data, null, 2);
      try { await navigator.clipboard.writeText(text); toast('Form data copied'); }
      catch (e) { toast('Copy was blocked on this device'); }
    },
    export() {
      const data = { form: 'Doornkraal Site A - Daily Production Form', exported: new Date().toISOString(), values: state, totals: compute() };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `doornkraal-site-a-${state.date || 'undated'}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    print() {
      Numpad.close();
      if (document.body.classList.contains('exact')) window.print();
      else location.href = 'exact.html#print';
    }
  };

  function appbar(current) {
    const host = document.getElementById('appbar');
    if (!host) return;
    const v = (id, href, label) => `<a href="${href}" class="${id === current ? 'on' : ''}">${label}</a>`;
    const LINKS = [['guided', 'form.html', 'Daily form', 'list-checks'], ['easy', 'easy.html', 'Easy', 'smile'], ['check', 'checklist.html', 'Checklist', 'clipboard-list'], ['exact', 'exact.html', 'Paper form', 'file-spreadsheet'], ['sections', 'sections.html', 'Sections', 'rows-3'], ['wizard', 'wizard.html', 'Step by step', 'footprints']];
    const simple = current === 'easy' || current === 'check' || current === 'guided';
    host.className = 'appbar' + (simple ? ' simple' : '');
    host.innerHTML = `
      <div class="appbar-in">
        ${current === 'home' ? '' : `<a class="btn all-forms" href="index.html">${DKIcon('layout-grid')}All forms</a>`}
        <a class="brand" href="index.html">
          <img src="assets/suikerboschfontein-lockup-on-dark.png" alt="Suikerboschfontein Poultry Farm" width="167" height="28">
          <span>Doornkraal Site A<small>Daily Production Form</small></span>
        </a>
        ${simple ? '<div class="lang-slot"></div>' : `<nav class="views" aria-label="Form version">${LINKS.map(x => v(...x)).join('')}</nav>`}
        <span class="saved"></span>
        <details class="menu">
          <summary aria-label="More actions">${DKIcon('ellipsis-vertical')}</summary>
          <div class="menu-pop">
            ${current !== 'home' ? `<div class="menu-links${simple ? '' : ' small-only'}">${LINKS.filter(x => x[0] !== current).map(x => `<a href="${x[1]}">${DKIcon(x[3])}${x[2]}</a>`).join('')}</div>` : ''}
            <button type="button" data-act="print">${DKIcon('printer')}Print / save as PDF</button>
            <button type="button" data-act="export">${DKIcon('download')}Download data (JSON)</button>
            <button type="button" data-act="copy">${DKIcon('copy')}Copy data</button>
            <button type="button" data-act="example">${DKIcon('file-text')}Load the example sheet</button>
            <button type="button" data-act="clear" class="danger">${DKIcon('file-plus')}New blank form</button>
          </div>
        </details>
      </div>`;
    host.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      host.querySelector('details').open = false;
      actions[b.dataset.act]();
    });
    document.addEventListener('click', e => {
      const d = host.querySelector('details');
      if (d.open && !d.contains(e.target)) d.open = false;
    });
    const setH = () => document.documentElement.style.setProperty('--ab', host.offsetHeight + 'px');
    setH();
    if (window.ResizeObserver) new ResizeObserver(setH).observe(host);
    updateSaved();
  }

  /* ---------- copy treatment rows ---------- */
  function copyTreat(from, to) {
    ['vac', 'qty', 'qtyu', 'lot', 'exp'].forEach(f => {
      to.forEach(h => { if (has(`${f}_${from}`)) set(`${f}_${h}`, state[`${f}_${from}`]); });
    });
    toast(`Copied ${L(from)} to ${to.map(L).join(', ')}`);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy-treat]');
    if (!b) return;
    const [from, to] = b.dataset.copyTreat.split('>');
    copyTreat(from, to.split(','));
  });

  /* ---------- HTML builders shared by the Sections and Step versions ---------- */
  const PH = { dmy: '__/__/20__', time: '00H00' };
  function F(key, kind, label, attrs) {
    attrs = attrs || '';
    if (kind === 'text') return `<input class="f f-text" type="text" data-f="${key}" data-label="${label}" aria-label="${label}" autocomplete="off" ${attrs}>`;
    if (kind === 'cal') return `<input class="f f-cal" type="date" data-f="${key}" aria-label="${label}" ${attrs}>`;
    if (kind === 'area') return `<textarea class="f f-area" data-f="${key}" aria-label="${label}" rows="3" ${attrs}></textarea>`;
    if (kind === 'unit') return `<select class="f f-unit" data-f="${key}" aria-label="${label}" ${attrs}><option value="">unit</option>${UNITS.map(u => `<option>${u}</option>`).join('')}</select>`;
    return `<input class="f f-num f-${kind}" type="text" data-f="${key}" data-kind="${kind}" data-label="${label}" aria-label="${label}" ${attrs}>`;
  }
  const LF = (key, kind, label, short, cls) =>
    `<label class="lf ${cls || ''}"><span class="lf-l">${short}</span>${F(key, kind, label, PH[kind] ? `placeholder="${PH[kind]}"` : '')}</label>`;
  const CF = (ckey, short, fmtName, cls) =>
    `<div class="lf calc ${cls || ''}"><span class="lf-l">${short}</span><output data-c="${ckey}" data-fmt="${fmtName || 'za'}"></output></div>`;

  const tpl = {
    dateBlock() {
      return `<div class="grid2">
        <label class="lf"><span class="lf-l">Date</span>${F('date', 'cal', 'Date')}</label>
        ${CF('weekday', 'Day', 'plain')}
      </div>
      <p class="hint mon-hint">Monday: remember the pest control / fly count.</p>
      <p class="hint thu-hint">Thursday: count the egg trays on hand.</p>`;
    },
    prod(cat, h) {
      const nm = cat === 'n' ? 'Normal' : 'Farm undergrade';
      const lab = f => `${L(h)} · ${nm} · ${f}`;
      return `<div class="grid4">
          ${LF(`${cat}_pal_${h}`, 'int', lab('5 tier pallets (60 stacks)'), 'Pallets')}
          ${LF(`${cat}_stk_${h}`, 'int', lab('Stacks'), 'Stacks')}
          ${LF(`${cat}_tray_${h}`, 'int', lab('Trays'), 'Trays')}
          ${LF(`${cat}_egg_${h}`, 'int', lab('Eggs'), 'Eggs')}
        </div>
        <p class="warnline" data-warn-for="${cat}_pal_${h} ${cat}_stk_${h} ${cat}_tray_${h} ${cat}_egg_${h}" hidden></p>
        <div class="subline"><span>${nm} sub-total</span><output data-c="${cat}_sub_${h}" data-fmt="za"></output></div>`;
    },
    houseTop(h) {
      return `<div class="grid2">
          ${LF('counter_' + h, 'int', `${L(h)} · Counter total`, 'Counter total')}
          ${LF('time_' + h, 'time', `${L(h)} · Time completed`, 'Time completed')}
        </div>
        <div class="grid2 mt">
          ${CF('all_' + h, 'All eggs total', 'za', 'big')}
          ${CF('diff_' + h, 'All eggs vs counter', 'diff')}
        </div>`;
    },
    readings(h) {
      const lab = f => `${L(h)} · ${f}`;
      return `<div class="gridauto">
          ${LF('mort_' + h, 'int', lab('Mortalities'), 'Mortalities')}
          ${LF('eggwt_' + h, 'dec', lab('Egg weight (g)'), 'Egg wt (g)')}
          ${LF('tmin_' + h, 'dec', lab('Min temp °C'), 'Min temp °C')}
          ${LF('tmax_' + h, 'dec', lab('Max temp °C'), 'Max temp °C')}
          ${LF('water_' + h, 'meter', lab('Water usage (09h00 meter)'), 'Water (09h00)')}
          ${LF('feed_' + h, 'dec', lab('Feed (ton) end of day'), 'Feed end of day')}
          ${LF('recv_' + h, 'dec', lab('Ton received'), 'Ton received')}
          ${LF('doc1_' + h, 'meter', lab('Doc Nr (1)'), 'Doc Nr 1')}
          ${LF('doc2_' + h, 'meter', lab('Doc Nr (2)'), 'Doc Nr 2')}
        </div>
        <p class="warnline" data-warn-for="tmin_${h}" hidden></p>`;
    },
    treat(h) {
      const lab = f => `${L(h)} · ${f}`;
      return `<div class="gridtreat">
          <label class="lf wide"><span class="lf-l">Vaccine / medication / routine test / pest control</span>${F('vac_' + h, 'text', lab('Vaccine / medication'))}</label>
          <div class="lf"><span class="lf-l">Qty</span><div class="qty">${F('qty_' + h, 'dec', lab('Qty'))}${F('qtyu_' + h, 'unit', lab('Qty unit'))}</div></div>
          <label class="lf"><span class="lf-l">Lot # / Doc #</span>${F('lot_' + h, 'text', lab('Lot # / Doc #'))}</label>
          ${LF('exp_' + h, 'dmy', lab('Expiry date'), 'Expiry')}
        </div>
        <p class="warnline" data-warn-for="exp_${h}" hidden></p>`;
    },
    temps() {
      return `<div class="temps">
          <div class="tgroup"><h4>*Egg room temp °C</h4><div class="grid2">
            ${LF('er_min', 'dec', 'Egg room temp · Min °C', 'Min')}${LF('er_max', 'dec', 'Egg room temp · Max °C', 'Max')}</div>
            <p class="warnline" data-warn-for="er_min" hidden></p></div>
          <div class="tgroup"><h4>*Outside temp °C</h4><div class="grid2">
            ${LF('out_min', 'dec', 'Outside temp · Min °C', 'Min')}${LF('out_max', 'dec', 'Outside temp · Max °C', 'Max')}</div>
            <p class="warnline" data-warn-for="out_min" hidden></p></div>
        </div>
        <p class="hint">*On the "Engel" thermometer, Ambient = Egg Room and Fridge = Outside. Temp and water readings at 09h00, including Sundays.</p>`;
    },
    summary() {
      const row = h => `<tr><th>${L(h)}</th>
          <td><output data-c="n_sub_${h}" data-fmt="za"></output></td>
          <td><output data-c="u_sub_${h}" data-fmt="za"></output></td>
          <td class="strong"><output data-c="all_${h}" data-fmt="za"></output></td>
          <td><output data-c="counter_view_${h}"></output></td>
          <td><output data-c="diff_${h}" data-fmt="diff"></output></td></tr>`;
      const brk = cat => `<div class="brk"><b>${cat === 'n' ? '"Normal"' : '"Farm undergrade"'} total</b>
          <span><output data-c="tot_${cat}_pal" data-fmt="dash"></output> pallets</span>
          <span><output data-c="tot_${cat}_stk" data-fmt="dash"></output> stacks</span>
          <span><output data-c="tot_${cat}_tray" data-fmt="dash"></output> trays</span>
          <span><output data-c="tot_${cat}_egg" data-fmt="dash"></output> eggs</span>
          <span class="eq">= <output data-c="tot_${cat}_sub" data-fmt="za"></output></span></div>`;
      return `<div class="tablewrap"><table class="sumtable">
          <thead><tr><th>House</th><th>Normal</th><th>Undergrade</th><th>All eggs</th><th>Counter</th><th>vs counter</th></tr></thead>
          <tbody>${HOUSES.map(row).join('')}</tbody>
          <tfoot><tr><th>Total</th><td><output data-c="tot_n_sub" data-fmt="za"></output></td><td><output data-c="tot_u_sub" data-fmt="za"></output></td>
          <td class="strong"><output data-c="tot_all" data-fmt="za"></output></td><td><output data-c="tot_counter" data-fmt="za"></output></td>
          <td><output data-c="tot_diff" data-fmt="diff"></output></td></tr></tfoot>
        </table></div>
        ${brk('n')}${brk('u')}
        <div class="brk"><b>Mortalities (all houses)</b><span class="eq"><output data-c="tot_mort" data-fmt="za"></output></span></div>`;
    },
    controls() {
      return `<h3>Supervisor controls</h3><div class="checks">${CONTROLS.map((q, i) =>
        `<label class="chk"><input type="checkbox" data-f="chk_${i + 1}"><span>${q}</span></label>`).join('')}</div>`;
    },
    signoff() {
      return `<label class="lf"><span class="lf-l">Remarks</span>${F('remarks', 'area', 'Remarks')}</label>
        <p class="hint">Paste vaccine stickers on the back of the printed form.</p>
        <div class="lf thu-only mt"><span class="lf-l">Egg trays on hand (only on Thursdays)</span>${F('trays_on_hand', 'int', 'Egg trays on hand (Thursdays)')}</div>
        <div class="sigs mt">
          <div class="lf"><span class="lf-l">Signed supervisor</span><div class="sig" data-sig="sig_sup" data-label="Signed Supervisor"></div></div>
          <div class="lf"><span class="lf-l">Signed farm supervisor</span><div class="sig" data-sig="sig_farm" data-label="Signed Farm Supervisor"></div></div>
          <div class="lf"><span class="lf-l">Production manager</span><div class="sig" data-sig="sig_pm" data-label="Production Manager"></div></div>
        </div>
        <p class="hint">After completion, this form, the "Delivery Note" and all other relevant documentation (e.g. other delivery notes) must be delivered to the office the next morning.</p>`;
    }
  };
  const CONTROLS = ['Eggs produced (this form) correct?', 'Total for all sheds correct?', '"Delivery Note" correct?',
    'Qty tally with counter?', 'Mortalities correct?', 'Delivery notes added?'];

  // counter shown read-only in the summary table
  hooks.push(c => HOUSES.forEach(h => {
    document.querySelectorAll(`[data-c="counter_view_${h}"]`).forEach(el => {
      el.textContent = has('counter_' + h) ? num('counter_' + h).toLocaleString('en-ZA') : '';
    });
  }));

  /* ---------- boot ---------- */
  window.addEventListener('storage', e => { if (e.key === STORE) { state = load(); resyncAll(); } });

  const DK = window.DK = {
    HOUSES, FORM_DAYS, CONTROLS, UNITS, L, tpl, F, LF, CF,
    get state() { return state; }, has, num,
    set, bind, render, toast, appbar, ask, labelCells, copyTreat, compute,
    onRender: fn => hooks.push(fn),
    Numpad, Sig, calc: {},
    init(current) {
      appbar(current);
      Numpad.init();
      Sig.init();
      bind(document);
    }
  };
})();
