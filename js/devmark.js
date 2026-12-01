/* Mark mode: a development helper for talking to Claude about the page.
   Tap the "Mark" tab on the left, then tap anything on the page. A short reference
   (page, element, selector, matching CSS rules) is copied so you can paste it into the chat.
   Only shows on a local preview (localhost / 127.0.0.1 / file), or with ?mark in the address. */
(function () {
  'use strict';
  const local = ['localhost', '127.0.0.1', '', '0.0.0.0'].includes(location.hostname) ||
    /^192\.168\.|^10\./.test(location.hostname) || location.protocol === 'file:' || /[?&]mark\b/.test(location.search);
  if (!local) return;

  const css = `
  .dm-tab { position: fixed; left: 0; top: 50%; transform: translateY(-50%); z-index: 2147483000; border: 0; border-radius: 0 8px 8px 0;
    background: #212934; color: #fff; font: 700 13px/1 "Roboto Condensed", Arial, sans-serif; letter-spacing: .5px; text-transform: uppercase;
    padding: 14px 8px; writing-mode: vertical-rl; cursor: pointer; box-shadow: 2px 2px 10px rgba(0,0,0,.25); opacity: .85; }
  .dm-tab:hover { opacity: 1; }
  .dm-tab.on { background: #ff8300; color: #000; opacity: 1; }
  .dm-box { position: fixed; z-index: 2147482999; pointer-events: none; border: 2px dashed #ff8300; background: rgba(255,131,0,.08); border-radius: 3px; display: none; }
  .dm-box.sel { border-style: solid; background: rgba(255,131,0,.15); }
  .dm-tag { position: fixed; z-index: 2147483000; pointer-events: none; background: #212934; color: #fff; font: 12px/1.3 Consolas, monospace;
    padding: 3px 6px; border-radius: 3px; display: none; max-width: 60vw; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dm-note { position: fixed; left: 50%; bottom: 20px; transform: translateX(-50%); z-index: 2147483001; background: #212934; color: #fff;
    border-left: 4px solid #ff8300; font: 14px/1.4 "Roboto Condensed", Arial, sans-serif; padding: 10px 14px; max-width: min(560px, 92vw);
    box-shadow: 0 8px 24px rgba(0,0,0,.3); display: none; }
  .dm-note pre { margin: 6px 0 0; font: 12px/1.35 Consolas, monospace; white-space: pre-wrap; color: #ffd9b0; max-height: 40vh; overflow: auto; }
  body.dm-on, body.dm-on * { cursor: crosshair !important; }`;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const tab = el('button', 'dm-tab', 'Mark');
  tab.type = 'button';
  tab.title = 'Mark mode: tap an element to copy a reference for Claude (Esc to stop)';
  const box = el('div', 'dm-box'), tag = el('div', 'dm-tag'), note = el('div', 'dm-note');
  document.body.append(tab, box, tag, note);

  let on = false, last = null, noteTimer;
  const ours = n => n && n.closest && n.closest('.dm-tab, .dm-note');

  function el(t, c, txt) { const e = document.createElement(t); e.className = c; if (txt) e.textContent = txt; return e; }

  function toggle(v) {
    on = v === undefined ? !on : v;
    tab.classList.toggle('on', on);
    tab.textContent = on ? 'Marking… (Esc)' : 'Mark';
    document.body.classList.toggle('dm-on', on);
    if (!on) { box.style.display = 'none'; tag.style.display = 'none'; box.classList.remove('sel'); }
  }
  tab.addEventListener('click', e => { e.stopPropagation(); toggle(); });

  function place(t, sel) {
    const r = t.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', left: r.left - 2 + 'px', top: r.top - 2 + 'px', width: r.width + 4 + 'px', height: r.height + 4 + 'px' });
    box.classList.toggle('sel', !!sel);
    tag.textContent = short(t);
    tag.style.display = 'block';
    const ty = r.top > 26 ? r.top - 24 : r.bottom + 4;
    Object.assign(tag.style, { left: Math.max(4, r.left) + 'px', top: ty + 'px' });
  }

  function short(t) {
    let s = t.tagName.toLowerCase();
    if (t.id) s += '#' + t.id;
    const cls = [...t.classList].filter(c => !/^(on|sel|empty|np-active|warn|dm-)/.test(c)).slice(0, 3);
    if (cls.length) s += '.' + cls.join('.');
    return s;
  }

  function selector(t) {
    const parts = [];
    let n = t;
    while (n && n.nodeType === 1 && n !== document.body && parts.length < 5) {
      if (n.id) { parts.unshift('#' + n.id); break; }
      let p = short(n);
      const sib = n.parentElement ? [...n.parentElement.children].filter(x => x.tagName === n.tagName) : [];
      if (sib.length > 1 && !n.classList.length) p += `:nth-of-type(${sib.indexOf(n) + 1})`;
      parts.unshift(p);
      n = n.parentElement;
    }
    return parts.join(' > ');
  }

  function label(t) {
    const a = t.getAttribute('aria-label') || t.dataset.label || t.getAttribute('title') || t.getAttribute('placeholder');
    if (a) return a.trim();
    const txt = (t.innerText || t.value || '').replace(/\s+/g, ' ').trim();
    return txt.length > 60 ? txt.slice(0, 57) + '...' : txt;
  }

  function cssRules(t) {
    const out = {};
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch (e) { continue; }
      const file = sheet.href ? sheet.href.replace(location.origin + '/', '').replace(/^.*\/(css\/)/, '$1').split('?')[0] : 'inline <style>';
      if (file === 'inline <style>' && sheet.ownerNode === style) continue;
      walk(rules, file);
    }
    function walk(rules, file) {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) { // @media etc.
          if (r.media && !window.matchMedia(r.media.mediaText).matches) continue;
          walk(r.cssRules, file); continue;
        }
        if (!r.selectorText) continue;
        const hits = r.selectorText.split(',').map(s => s.trim()).filter(s => !/^(\*|[a-z]+)$/i.test(s)).filter(s => { try { return t.matches(s.replace(/::?(before|after|placeholder)/g, '')); } catch (e) { return false; } });
        if (hits.length) (out[file] = out[file] || new Set()).add(hits[0]);
      }
    }
    return Object.entries(out).map(([f, set]) => `  ${f}: ${[...set].slice(-6).join(' | ')}`).join('\n');
  }

  function reference(t) {
    const page = location.pathname.split('/').pop() || 'index.html';
    const data = [...t.attributes].filter(a => a.name.startsWith('data-') && a.value.length < 60).map(a => `${a.name}="${a.value}"`).join(' ');
    const lab = label(t);
    const rules = cssRules(t);
    return [
      '[Marked element]',
      `Page: ${page}${location.hash} (screen ${window.innerWidth}x${window.innerHeight})`,
      `Element: ${short(t)}${lab ? `  "${lab}"` : ''}`,
      `Selector: ${selector(t)}`,
      data ? `Data: ${data}` : '',
      rules ? `CSS rules that style it:\n${rules}` : ''
    ].filter(Boolean).join('\n');
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (err) { /* ignore */ }
      ta.remove(); return ok;
    }
  }

  function show(msg, text) {
    note.innerHTML = '';
    note.append(document.createTextNode(msg));
    if (text) { const pre = document.createElement('pre'); pre.textContent = text; note.append(pre); }
    note.style.display = 'block';
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.style.display = 'none'; }, 6000);
  }

  // follow the pointer while marking
  document.addEventListener('pointermove', e => {
    if (!on) return;
    const t = document.elementFromPoint(e.clientX, e.clientY);
    if (!t || ours(t) || t === last) return;
    last = t; place(t, false);
  }, true);

  // block the page's own reaction while marking, and mark on click
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(type =>
    document.addEventListener(type, e => { if (on && !ours(e.target)) { e.preventDefault(); e.stopPropagation(); } }, { capture: true, passive: false }));
  document.addEventListener('click', async e => {
    if (!on || ours(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    const t = document.elementFromPoint(e.clientX, e.clientY) || e.target;
    place(t, true);
    const ref = reference(t);
    const ok = await copy(ref);
    show(ok ? 'Copied. Paste it into the Claude chat and add what you want changed.' : 'Could not copy automatically. Select the text below and copy it:', ref);
    if (!e.shiftKey) setTimeout(() => toggle(false), 150); // hold Shift to keep marking
  }, true);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && on) { toggle(false); }
    if (e.altKey && e.shiftKey && (e.key === 'M' || e.key === 'm')) { e.preventDefault(); toggle(); }
  }, true);
  window.addEventListener('scroll', () => { if (on) { box.style.display = 'none'; tag.style.display = 'none'; last = null; } }, true);
})();
