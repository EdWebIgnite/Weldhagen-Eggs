/* Version 1: the paper form, cell for cell */
(function () {
  'use strict';
  const { HOUSES: H, L, F, FORM_DAYS, CONTROLS } = DK;
  const C = (k, f) => `<output data-c="${k}" data-fmt="${f || 'plain'}"></output>`;
  const lab = (h, s) => `${L(h)} · ${s}`;

  const prodRow = h => `<tr>
    <th class="hn">${L(h)}</th>
    <td>${F('counter_' + h, 'int', lab(h, 'Counter total'))}</td>
    <td>${F('n_pal_' + h, 'int', lab(h, 'Normal · 5 tier pallets (60 stacks)'))}</td>
    <td>${F('n_stk_' + h, 'int', lab(h, 'Normal · Stacks'))}</td>
    <td>${F('n_tray_' + h, 'int', lab(h, 'Normal · Trays'))}</td>
    <td>${F('n_egg_' + h, 'int', lab(h, 'Normal · Eggs'))}</td>
    <td class="calc">${C('n_sub_' + h)}</td>
    <td>${F('u_pal_' + h, 'int', lab(h, 'Undergrade · 5 tier pallets (60 stacks)'))}</td>
    <td>${F('u_stk_' + h, 'int', lab(h, 'Undergrade · Stacks'))}</td>
    <td>${F('u_tray_' + h, 'int', lab(h, 'Undergrade · Trays'))}</td>
    <td>${F('u_egg_' + h, 'int', lab(h, 'Undergrade · Eggs'))}</td>
    <td class="calc">${C('u_sub_' + h)}</td>
    <td class="calc">${C('all_' + h)}</td>
    <td>${F('time_' + h, 'time', lab(h, 'Time completed'))}</td>
  </tr>`;

  const readRow = h => `<tr>
    <th class="hn">${L(h)}</th>
    <td>${F('mort_' + h, 'int', lab(h, 'Mortalities'))}</td>
    <td>${F('eggwt_' + h, 'dec', lab(h, 'Egg weight (g)'))}</td>
    <td>${F('tmin_' + h, 'dec', lab(h, 'Min temp °C'))}</td>
    <td>${F('tmax_' + h, 'dec', lab(h, 'Max temp °C'))}</td>
    <td>${F('water_' + h, 'meter', lab(h, 'Water usage (09h00)'))}</td>
    <td>${F('feed_' + h, 'dec', lab(h, 'Feed (ton) end of day'))}</td>
    <td>${F('recv_' + h, 'dec', lab(h, 'Ton received'))}</td>
    <td class="doc">${F('doc1_' + h, 'meter', lab(h, 'Doc Nr (1)'))}${F('doc2_' + h, 'meter', lab(h, 'Doc Nr (2)'))}</td>
    <td class="left">${F('vac_' + h, 'text', lab(h, 'Vaccine / medication'))}</td>
    <td><div class="qtycell">${F('qty_' + h, 'dec', lab(h, 'Qty'))}${F('qtyu_' + h, 'unit', lab(h, 'Qty unit'))}</div></td>
    <td>${F('lot_' + h, 'text', lab(h, 'Lot # / Doc #'))}</td>
    <td class="exp">${F('exp_' + h, 'dmy', lab(h, 'Expiry date'), 'placeholder="___/___/20___"')}</td>
  </tr>`;

  document.getElementById('sheet').innerHTML = `
  <h1>DOORNKRAAL POULTRY FARM SITE A - DAILY PRODUCTION FORM</h1>

  <table class="t datet">
    <colgroup><col style="width:150px">${FORM_DAYS.map(() => '<col>').join('')}</colgroup>
    <tr><th></th>${FORM_DAYS.map(d => `<th>${d}</th>`).join('')}</tr>
    <tr><th class="right">Date:</th>${FORM_DAYS.map(d => `<td class="daycell"><button type="button" class="daybtn" aria-label="Pick the date">${C('date_' + d)}</button></td>`).join('')}</tr>
  </table>
  <input type="date" class="date-native" data-f="date" aria-label="Date" tabindex="-1">

  <table class="t main">
    <colgroup>
      <col style="width:78px"><col style="width:104px">
      <col style="width:94px"><col style="width:76px"><col style="width:76px"><col style="width:76px"><col style="width:120px">
      <col style="width:78px"><col style="width:58px"><col style="width:68px"><col style="width:76px"><col style="width:90px">
      <col style="width:98px"><col style="width:96px">
    </colgroup>
    <thead>
      <tr><th colspan="2"></th><th colspan="5">“Normal” Eggs</th><th colspan="5">“Farm Undergrade” Eggs</th><th>All Eggs</th><th rowspan="2" class="vtop">Time Completed</th></tr>
      <tr><th>House Nr.</th><th>Counter Total</th>
        <th>5 Tier Pallets (60 Stacks)</th><th>Stacks</th><th>Trays</th><th>Eggs</th><th>Sub-Total</th>
        <th>5 Tier Pallets (60 Stacks)</th><th>Stacks</th><th>Trays</th><th>Eggs</th><th>Sub-Total</th>
        <th>Total</th></tr>
    </thead>
    <tbody>
      ${H.map(prodRow).join('')}
      <tr class="totrow">
        <th class="hn">Total</th>
        <td class="calc">${C('tot_counter')}</td>
        <td class="calc">${C('tot_n_pal', 'dash')}</td><td class="calc">${C('tot_n_stk', 'dash')}</td>
        <td class="calc">${C('tot_n_tray', 'dash')}</td><td class="calc">${C('tot_n_egg', 'dash')}</td>
        <td class="calc">${C('tot_n_sub')}</td>
        <td class="calc">${C('tot_u_pal', 'dash')}</td><td class="calc">${C('tot_u_stk', 'dash')}</td>
        <td class="calc">${C('tot_u_tray', 'dash')}</td><td class="calc">${C('tot_u_egg', 'dash')}</td>
        <td class="calc">${C('tot_u_sub')}</td>
        <td class="calc">${C('tot_all')}</td>
        <td></td>
      </tr>
      <tr class="sigrow">
        <th colspan="6" class="sigcell"><span>Signed Supervisor</span><div class="sig inline" data-sig="sig_sup" data-label="Signed Supervisor"></div></th>
        <th>*Egg Room Temp °C</th>
        <td colspan="2" class="mm"><span>Min</span>${F('er_min', 'dec', 'Egg room temp · Min °C')}</td>
        <td colspan="2" class="mm"><span>Max</span>${F('er_max', 'dec', 'Egg room temp · Max °C')}</td>
        <th>*Outside Temp °C</th>
        <td class="mm"><span>Min</span>${F('out_min', 'dec', 'Outside temp · Min °C')}</td>
        <td class="mm"><span>Max</span>${F('out_max', 'dec', 'Outside temp · Max °C')}</td>
      </tr>
    </tbody>
  </table>

  <table class="t second">
    <colgroup>
      <col style="width:78px"><col style="width:70px"><col style="width:56px"><col style="width:80px"><col style="width:80px">
      <col style="width:106px"><col style="width:72px"><col style="width:82px"><col style="width:72px">
      <col style="width:184px"><col style="width:96px"><col style="width:90px"><col style="width:100px">
    </colgroup>
    <thead><tr>
      <th>House Nr.</th><th>Mortali&shy;ties</th><th>Egg Wt (g)</th><th>Min Temp °C</th><th>Max Temp °C</th>
      <th>Water Usage (09h00)</th><th>Feed (ton) end of day</th><th>Ton received</th><th>Doc Nr</th>
      <th class="mon-col">Vaccine/Medication Routine Test Name Pest Control/ Fly Count(Mondays)</th>
      <th>Qty</th><th>Lot # Doc #</th><th>Expiry</th>
    </tr></thead>
    <tbody>
      ${H.map(readRow).join('')}
      <tr class="foot">
        <th colspan="4" class="sigcell"><span>Signed Farm Supervisor</span><div class="sig inline" data-sig="sig_farm" data-label="Signed Farm Supervisor"></div></th>
        <th colspan="5" class="remarks"><span>Remarks</span>${F('remarks', 'area', 'Remarks', 'rows="2"')}<span>Paste vaccine stickers on back of this form</span></th>
        <th colspan="4" class="trays thu-only"><span>Egg Trays on Hand (Only on Thursdays):</span>${F('trays_on_hand', 'int', 'Egg trays on hand (Thursdays)')}</th>
      </tr>
    </tbody>
  </table>

  <div class="bottom">
    <div class="controls">
      <b>Supervisor Controls:</b>
      <b>Note: Temp &amp; Water readings to be taken @ 09h00, including Sundays</b>
      <p class="ctrl">${CONTROLS.map((q, i) => `<label><input type="checkbox" data-f="chk_${i + 1}">${q.replace(/^./, s => s.toUpperCase())}</label>`).join(' ')}
        This Document: After Completion, this form, The “Delivery Note” as well as all other relevant documentation (E.g. other delivery notes) must be delivered to the office the next morning. *On “Engel” thermometer, Ambient=Egg Room &amp; Fridge = Outside</p>
    </div>
    <div class="pm"><div class="sig inline" data-sig="sig_pm" data-label="Production Manager"></div><span>Production Manager</span></div>
  </div>`;

  // the paper has no "unit" placeholder, keep the cell clean
  document.querySelectorAll('.qtycell option[value=""]').forEach(o => { o.textContent = ''; });

  // date row: tap any day cell to pick the date
  const native = document.querySelector('.date-native');
  document.querySelectorAll('.daybtn').forEach(b => b.addEventListener('click', () => {
    DK.Numpad.close();
    try { native.showPicker(); } catch (e) { native.focus(); native.click(); }
  }));

  // zoom controls
  const sheet = document.getElementById('sheet');
  const wrap = document.querySelector('.sheet-wrap');
  const zl = document.getElementById('zoomval');
  const ZKEY = 'dkrA_zoom';
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  let zoom = parseFloat(store.get(ZKEY)) || 0;
  const SHEET_W = 1300, MIN_TAP = .8; // sheet width in exact.css; below 80% the cells are too small for a finger
  let fitted = false;
  const fitZoom = () => Math.min(1, (wrap.clientWidth - 20) / SHEET_W);
  function applyZoom(z, keep) {
    if (!z) z = window.innerWidth >= 700 ? Math.max(MIN_TAP, fitZoom()) : 1;
    z = Math.max(.2, Math.min(1.6, z));
    sheet.style.zoom = z;
    zl.textContent = Math.round(z * 100) + '%';
    if (keep) store.set(ZKEY, z);
  }
  document.getElementById('zoomout').onclick = () => applyZoom((parseFloat(sheet.style.zoom) || 1) - .1, true);
  document.getElementById('zoomin').onclick = () => applyZoom((parseFloat(sheet.style.zoom) || 1) + .1, true);
  document.getElementById('zoomfit').onclick = () => { store.del(ZKEY); fitted = true; applyZoom(fitZoom(), false); };
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === lastW) return;
    lastW = window.innerWidth;
    if (!store.get(ZKEY)) applyZoom(fitted ? fitZoom() : 0, false);
  });
  document.getElementById('printbtn').onclick = () => { DK.Numpad.close(); window.print(); };

  DK.init('exact');
  applyZoom(zoom, false);
  if (location.hash === '#print') {
    history.replaceState(null, '', location.pathname);
    setTimeout(() => window.print(), 400);
  }
})();
