    /**
     * ============================================================================
     * v4.1 FEATURES
     *  - QR codes (own encoder: byte mode, error correction M, versions 1 to 20)
     *  - Shareable settings links (#a=…): the settings travel in the address, nothing is uploaded
     *  - Colouring-book pages: the pattern lines only, A4 or Letter
     *  - Printable step sheets: the lesson as a workbook page of numbered diagrams
     *  - Side-by-side comparison of two plates, or one plate at two θ values, at the same scale
     * ============================================================================
     */

    /* ---------------- QR code ---------------- */
    const QR = (() => {
      // [ecc codewords per block, blocks] for error correction level M, versions 1..20
      const ECC = [null, [10, 1], [16, 1], [26, 1], [18, 2], [24, 2], [16, 4], [18, 4], [22, 4], [22, 5], [26, 5], [30, 5], [22, 8], [22, 9], [24, 9], [24, 10], [28, 10], [28, 11], [26, 13], [26, 14], [26, 16]];
      const rawModules = ver => { let r = (16 * ver + 128) * ver + 64; if (ver >= 2) { const na = Math.floor(ver / 7) + 2; r -= (25 * na - 10) * na - 55; if (ver >= 7) r -= 36; } return r; };
      const dataCodewords = ver => Math.floor(rawModules(ver) / 8) - ECC[ver][0] * ECC[ver][1];
      const gmul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z & 0xff; };
      const divisor = deg => { const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { r[j] = gmul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = gmul(root, 2); } return r; };
      const remainder = (data, div) => { const r = new Array(div.length).fill(0); data.forEach(b => { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= gmul(c, f); }); }); return r; };
      const alignPos = (ver, size) => { if (ver === 1) return []; const na = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2, r = [6]; for (let p = size - 7; r.length < na; p -= step) r.splice(1, 0, p); return r; };
      function encode(text) {
        const bytes = Array.from(new TextEncoder().encode(String(text)));
        let ver = 1;
        for (; ver <= 20; ver++) { const cap = dataCodewords(ver) * 8, need = 4 + (ver < 10 ? 8 : 16) + bytes.length * 8; if (need <= cap) break; }
        if (ver > 20) return null;
        // data bits
        const bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
        put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
        const capBits = dataCodewords(ver) * 8;
        put(0, Math.min(4, capBits - bits.length));
        while (bits.length % 8) bits.push(0);
        const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
        for (let pad = 0xec; data.length < dataCodewords(ver); pad ^= 0xec ^ 0x11) data.push(pad);
        // error correction and interleaving
        const [eccLen, nBlocks] = ECC[ver], raw = Math.floor(rawModules(ver) / 8), nShort = nBlocks - raw % nBlocks, shortLen = Math.floor(raw / nBlocks), div = divisor(eccLen);
        const blocks = []; let k = 0;
        for (let i = 0; i < nBlocks; i++) { const len = shortLen - eccLen + (i < nShort ? 0 : 1), dat = data.slice(k, k + len); k += len; const ec = remainder(dat, div); if (i < nShort) dat.push(0); blocks.push(dat.concat(ec)); }
        const all = [];
        for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - eccLen || j >= nShort) all.push(b[i]); });
        // the grid
        const size = ver * 4 + 17, mod = [], fn = [];
        for (let y = 0; y < size; y++) { mod.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
        const setF = (x, y, d) => { mod[y][x] = d; fn[y][x] = true; };
        for (let i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
        [[3, 3], [size - 4, 3], [3, size - 4]].forEach(([x, y]) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < size && yy >= 0 && yy < size) setF(xx, yy, d !== 2 && d !== 4); } });
        const ap = alignPos(ver, size), na = ap.length;
        for (let i = 0; i < na; i++) for (let j = 0; j < na; j++) { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
        const drawFormat = mask => {
          const d = (0 << 3) | mask; let rem = d; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
          const b = ((d << 10) | rem) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1;
          for (let i = 0; i <= 5; i++) setF(8, i, bit(i));
          setF(8, 7, bit(6)); setF(8, 8, bit(7)); setF(7, 8, bit(8));
          for (let i = 9; i < 15; i++) setF(14 - i, 8, bit(i));
          for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, bit(i));
          for (let i = 8; i < 15; i++) setF(8, size - 15 + i, bit(i));
          setF(8, size - 8, true);
        };
        drawFormat(0);
        if (ver >= 7) { let rem = ver; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25); const b = (ver << 12) | rem; for (let i = 0; i < 18; i++) { const bt = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); setF(a, c, bt); setF(c, a, bt); } }
        // place the codewords in the zig-zag
        let bi = 0;
        for (let right = size - 1; right >= 1; right -= 2) {
          if (right === 6) right = 5;
          for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
            const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
            if (!fn[y][x] && bi < all.length * 8) { mod[y][x] = ((all[bi >>> 3] >>> (7 - (bi & 7))) & 1) === 1; bi++; }
          }
        }
        const maskFn = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
        const applyMask = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && maskFn[m](x, y)) mod[y][x] = !mod[y][x]; };
        const penalty = () => {
          let p = 0, dark = 0;
          const line = get => { let run = 1, prev = get(0); const seq = [prev ? 1 : 0]; for (let i = 1; i < size; i++) { const c = get(i); seq.push(c ? 1 : 0); if (c === prev) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { run = 1; prev = c; } } const s = seq.join(''); [/10111010000/g, /00001011101/g].forEach(re => { const m = s.match(re); if (m) p += 40 * m.length; }); };
          for (let y = 0; y < size; y++) line(i => mod[y][i]);
          for (let x = 0; x < size; x++) line(i => mod[i][x]);
          for (let y = 0; y + 1 < size; y++) for (let x = 0; x + 1 < size; x++) { const c = mod[y][x]; if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) p += 3; }
          mod.forEach(r => r.forEach(c => { if (c) dark++; }));
          const total = size * size; p += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
          return p;
        };
        let best = 0, bestP = Infinity;
        for (let m = 0; m < 8; m++) { applyMask(m); drawFormat(m); const p = penalty(); if (p < bestP) { bestP = p; best = m; } applyMask(m); }
        applyMask(best); drawFormat(best);
        return { size, version: ver, get: (x, y) => mod[y][x] };
      }
      return { encode };
    })();

    // Draws a QR code (with its quiet zone) into any 2D context; false if the text is too long
    function drawQR(c, x, y, sizePx, text) {
      const q = QR.encode(text);
      if (!q) return false;
      const n = q.size + 8, m = sizePx / n;
      c.save();
      c.fillStyle = '#ffffff'; c.fillRect(x, y, sizePx, sizePx);
      c.fillStyle = '#000000';
      c.beginPath();
      for (let j = 0; j < q.size; j++) for (let i = 0; i < q.size; i++) if (q.get(i, j)) c.rect(x + (i + 4) * m, y + (j + 4) * m, m * 1.01, m * 1.01);
      c.fill();
      c.restore();
      return true;
    }

    /* ---------------- shareable settings links ---------------- */
    const SHARE_BASE = 'https://guyanonymous-x.github.io/GuyanonymousAtelier/';
    const b64urlEncode = str => { const b = new TextEncoder().encode(str); let s = ''; b.forEach(x => { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
    const b64urlDecode = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)); return new TextDecoder().decode(Uint8Array.from(s, ch => ch.charCodeAt(0))); };
    function linkPayload() {
      const m = state.mode, o = { m };
      if (m === 'guided' || m === 'practice') {
        const pat = currentPattern();
        o.p = pat.id;
        if (state.variationIndex) o.v = state.variationIndex;
        if (state.customFold != null) o.f = state.customFold;
        if (state.thetaOverride != null) o.t = state.thetaOverride;
        if (state.deltaOverride != null) o.d = state.deltaOverride;
        if (state.currentStep < (pat.steps || []).length - 1) o.s = state.currentStep;
        if (state.baseRadiusMM !== 45) o.r = state.baseRadiusMM;
        if (state.tileCount !== 1) o.tc = state.tileCount;
        if (state.illumination !== 'none') o.il = state.illumination;
        if (state.inkColor !== '#241f1c') o.ik = state.inkColor;
        if (state.strapwork) o.sw = 1;
        if (state.showDual) o.du = 1;
        const adv = ctlChanged(PLATE_ADV, state.adv.plate); if (adv) o.A = { plate: adv };
      } else if (m === 'perspective') { o.P = Object.assign({}, state.perspective); delete o.P.draggingHandle; }
      else if (m === 'lissajous') { o.L = state.lissajous; const adv = ctlChanged(LISS_ADV, state.adv.liss); if (adv) o.A = { liss: adv }; }
      else if (m === 'generators') {
        // V11: the generator on screen only, and of its settings what differs from the standard: a short link
        const G = state.generators, id = G.activeId, own = { 'rose-trochoid': 'rose', 'maurer-star': 'rose', 'celtic-knots': 'celtic', 'truchet-tiles': 'truchet', 'penrose-girih': 'penrose' }[id];
        o.G = { activeId: id, stepIndex: G.stepIndex, ext: { [id]: ctlChanged(GX[id] ? GX[id].params : CLASSIC_ADV[id], G.ext[id] || {}) || {} } };
        if (own) o.G[own] = G[own];
      }
      else if (m === 'paper') o.Pa = state.paper;
      if (m === 'lissajous' || m === 'generators') {   // V11: these too take the ink, the colouring and the number of copies along
        if (state.tileCount !== 1) o.tc = state.tileCount;
        if (state.illumination !== 'none') o.il = state.illumination;
        if (state.inkColor !== '#241f1c') o.ik = state.inkColor;
      }
      if (FX.modes.includes(m)) { const fx = fxChanged(); if (fx) o.X = fx; }
      return o;
    }
    function shareBase() {
      const web = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
      return web ? location.origin + location.pathname : SHARE_BASE;
    }
    function shareLink() { return shareBase() + '#a=' + b64urlEncode(JSON.stringify(linkPayload())); }
    // Opens the settings carried in a link (#a=…). Returns true if it did.
    function openLinkSettings(hash) {
      const mt = /^#a=([A-Za-z0-9_-]+)/.exec(hash || '');
      if (!mt) return false;
      let o;
      try { o = JSON.parse(b64urlDecode(mt[1])); } catch (e) { showToast('That link is damaged: its settings could not be read.'); return false; }
      const data = settingsSnapshot(), st = data.state;
      st.mode = o.m || 'guided';
      if (o.p) {
        const idx = PATTERNS.findIndex(p => p.id === o.p);
        if (idx < 0) { showToast('That link names a plate this version does not have.'); return false; }
        Object.assign(st, { patternIndex: idx, variationIndex: o.v || 0, customFold: o.f != null ? o.f : null, thetaOverride: o.t != null ? o.t : null, deltaOverride: o.d != null ? o.d : null, currentStep: o.s != null ? o.s : 999, stepProgress: 1, baseRadiusMM: o.r || 45, tileCount: o.tc || 1, illumination: o.il || 'none', inkColor: o.ik || '#241f1c', strapwork: !!o.sw, showDual: !!o.du, userStrokes: [] });
        if (st.compare) st.compare.on = false;
      }
      if (o.P) Object.assign(st.perspective, o.P);
      if (o.L) Object.assign(st.lissajous, o.L);
      if (o.L || o.G) Object.assign(st, { tileCount: o.tc || 1, illumination: o.il || 'none', inkColor: o.ik || '#241f1c' });
      st.adv = ctlFillAdv(o.A);
      st.fx = fxFill(o.X);
      if (o.G) Object.assign(st.generators, o.G);
      if (o.Pa) Object.assign(st.paper, o.Pa);
      applySettings(data);
      const pat = currentPattern(), n = (pat.steps || []).length;
      if (state.currentStep > n - 1) { state.currentStep = Math.max(0, n - 1); state.stepProgress = 1; }
      if (typeof fitPlate === 'function' && (state.mode === 'guided' || state.mode === 'practice')) fitPlate(true);
      updateHUD();
      LIB_UI.linked = true;
      if (o.door && !DOOR && DOORS.some(one => one.id === o.door)) { DOOR = o.door; try { localStorage.setItem(DOOR_KEY, DOOR); } catch (e) { /* ignore */ } }   // V12.2: after "Update now" (install.js); a shared link has no door
      libReveal();
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* file:// may refuse */ }
      showToast('Opened the settings from the link.');
      return true;
    }

    /* ---------------- small modal dialogs ---------------- */
    // wide (optional): the width of a larger dialog in rem
    function atelierDialog(title, build, wide, more) {
      more = more || {};   // name; stay: a click beside it does not close it; after: once it is closed; first: what gets the focus
      const back = document.createElement('div'); back.dataset.dialog = more.name || '';
      back.className = 'fixed inset-0 z-50 flex items-center justify-center pointer-events-auto';
      back.style.background = 'rgba(0,0,0,0.6)';
      const box = document.createElement('div');
      box.className = 'wood-panel rounded-xl border border-amber-400/50 p-4 text-amber-100 shadow-2xl';
      box.style.cssText = 'max-width:min(30rem,94vw);max-height:92vh;overflow:auto';
      if (wide) { box.style.width = '100%'; box.style.maxWidth = wide + 'rem'; }
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
      const h = document.createElement('div'); h.className = 'flex items-center justify-between mb-3 gap-4';
      h.innerHTML = `<h2 class="font-display text-sm tracking-wider uppercase text-amber-300"></h2><button type="button" class="brass-btn px-2 py-0.5 rounded text-xs" aria-label="Close">✕</button>`;
      h.querySelector('h2').textContent = title;
      box.appendChild(h);
      const body = document.createElement('div'); body.className = 'space-y-3 text-sm';
      box.appendChild(body); back.appendChild(box); document.body.appendChild(back);
      const close = () => { back.remove(); document.removeEventListener('keydown', onKey, true); if (more.after) more.after(); };
      const onKey = e => { if (e.key === 'Escape' && [...document.querySelectorAll('[data-dialog]')].pop() === back) { e.stopPropagation(); close(); } };
      document.addEventListener('keydown', onKey, true);
      h.querySelector('button').addEventListener('click', close);
      back.addEventListener('click', e => { if (e.target === back && !more.stay) close(); });
      build(body, close);
      const first = more.first ? box.querySelector(more.first) : box.querySelector('select, input, button:not([aria-label="Close"])'); if (first) first.focus();
      return close;
    }
    const PAPERS = { a4: { w: 210, h: 297, name: 'A4' }, letter: { w: 215.9, h: 279.4, name: 'US Letter' } };
    function defaultPaper() {
      try { const s = localStorage.getItem('atelier-paper-size'); if (PAPERS[s]) return s; } catch (e) { /* ignore */ }
      return /^(en-(US|CA|PH)|es-(MX|US|CO|VE|CL)|fr-CA)/i.test(navigator.language || '') ? 'letter' : 'a4';
    }
    const radioRow = (name, opts, sel) => `<div class="flex flex-wrap gap-3">${opts.map(([v, label]) => `<label class="flex items-center gap-1.5 cursor-pointer"><input type="radio" name="${name}" value="${v}" ${v === sel ? 'checked' : ''}> ${label}</label>`).join('')}</div>`;

    /* ---------------- building another plate without disturbing the view ---------------- */
    const PLATE_KEYS = ['patternIndex', 'variationIndex', 'customFold', 'thetaOverride', 'deltaOverride', 'currentStep', 'stepProgress', 'mode', 'userStrokes'];
    function withPlateState(cfg, fn) {
      const keep = {}; PLATE_KEYS.forEach(k => { keep[k] = state[k]; });
      const keepGeom = currentGeom;
      let built = null;
      try {
        PLATE_KEYS.forEach(k => { if (k in cfg) state[k] = cfg[k]; });
        if (!('userStrokes' in cfg)) state.userStrokes = [];
        const pat = currentPattern();
        currentGeom = cfg.geom || pat.build(state.baseRadiusMM, state.variationIndex, activeFoldFor(pat));
        built = cfg.geom ? null : pat;
        return fn(pat, currentGeom);
      } finally {
        Object.assign(state, keep);
        currentGeom = keepGeom;
        // a build refreshes the plate's own step list: put the current plate's back
        if (built && built === currentPattern()) { try { currentGeom = built.build(state.baseRadiusMM, state.variationIndex, activeFoldFor(built)); } catch (e) { currentGeom = keepGeom; } }
      }
    }
    function geomExtent(g, primaryOnly) {
      const keep = currentGeom;
      if (!primaryOnly) { currentGeom = g; try { return plateExtent(); } finally { currentGeom = keep; } }
      currentGeom = { primary: g.primary, guides: [], polygons: [], dualLines: [], clip: g.clip };
      try { return plateExtent() || (currentGeom = g, plateExtent()); } finally { currentGeom = keep; }
    }
    const isPlateMode = () => state.mode === 'guided' || state.mode === 'practice';
    function plateCaption(pat, vIdx, g) {
      let t = `${pat.plate}. ${pat.name}`;
      const th = pat.islamic && g && g.theta != null;
      let vn = String(pat.variations[vIdx] || '');
      if (th) vn = vn.replace(/θ\s*[\d.]+°\s*[•·,]?\s*/, '').trim();
      if (vn) t += ` · ${vn}`;
      if (th) t += ` · θ ${(+g.theta).toFixed(1)}°`;
      return t;
    }
    async function savePagesPDF(pages, meta, filename) {
      const k = MM_TO_PT / state.pxPerMM, gsTable = new Map(), layerTable = new Map();
      const pdfPages = pages.map(p => ({ wPt: p.wPx * k, hPt: p.hPx * k, content: opsToPDFContent(p.rec.ops, k, p.hPx * k, gsTable, layerTable) }));
      const blob = await buildPDF(pdfPages, gsTable, meta, layerTable);
      triggerBlobDownload(blob, filename);
      return pdfPages.length;
    }
    const slugTime = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

    /* ---------------- colouring-book pages ---------------- */
    function colouringPage(paper, pat, vIdx, g, link) {
      const ppm = state.pxPerMM, W = paper.w * ppm, H = paper.h * ppm, mg = 14 * ppm, foot = 20 * ppm;
      const rec = new VectorRecorder();
      const e = geomExtent(g, true) || { x0: -50, y0: -50, x1: 50, y1: 50 };
      const bw = W - 2 * mg, bh = H - 2 * mg - foot;
      const s = Math.min(bw / Math.max(1e-6, e.x1 - e.x0), bh / Math.max(1e-6, e.y1 - e.y0));
      const cx = W / 2 - (e.x0 + e.x1) / 2 * s, cy = mg + bh / 2 - (e.y0 + e.y1) / 2 * s;
      rec.save(); rec.translate(cx, cy);
      const clip = g.clip;
      if (clip) { rec.save(); rec.beginPath(); if (clip.type === 'circle') rec.arc(0, 0, clip.r * s, 0, TAU); else rec.rect(-clip.hw * s, -clip.hh * s, clip.hw * 2 * s, clip.hh * 2 * s); rec.clip(); }
      rec.strokeStyle = '#000000'; rec.lineCap = 'round'; rec.lineJoin = 'round';
      rec.lineWidth = Math.max(0.35, Math.min(0.7, 0.012 * Math.min(bw, bh) / ppm)) * ppm;
      rec.beginPath(); (g.primary || []).forEach(p => tracePrim(rec, p, s)); rec.stroke();
      if (clip) {
        rec.restore();
        rec.beginPath(); if (clip.type === 'circle') rec.arc(0, 0, clip.r * s, 0, TAU); else rec.rect(-clip.hw * s, -clip.hh * s, clip.hw * 2 * s, clip.hh * 2 * s); rec.stroke();
      }
      rec.restore();
      // footer: title, credit and a QR code that opens this plate
      const fy = H - mg - foot + 4 * ppm, qs = 16 * ppm;
      rec.fillStyle = '#000000'; rec.textAlign = 'left'; rec.textBaseline = 'alphabetic';
      rec.font = `bold ${3.6 * ppm}px Georgia`; rec.fillText(`${pat.name}`, mg, fy + 4 * ppm);
      rec.font = `italic ${2.6 * ppm}px Georgia`; rec.fillText((plateCaption(pat, vIdx, g).split(' · ').slice(1)).join(' · '), mg, fy + 8.5 * ppm);
      rec.font = `${2.4 * ppm}px Georgia`; rec.fillText(`Plate ${pat.plate} · Guy's Atelier colouring page${link ? ' · scan the code to draw it step by step' : ''}`, mg, fy + 13 * ppm);
      if (link) drawQR(rec, W - mg - qs, H - mg - qs, qs, link);
      return { rec, wPx: W, hPx: H };
    }
    function coverPage(paper, title, lines) {
      const ppm = state.pxPerMM, W = paper.w * ppm, H = paper.h * ppm, rec = new VectorRecorder();
      rec.strokeStyle = '#000000'; rec.lineWidth = 0.6 * ppm;
      rec.strokeRect(14 * ppm, 14 * ppm, W - 28 * ppm, H - 28 * ppm);
      rec.fillStyle = '#000000'; rec.textAlign = 'center'; rec.textBaseline = 'alphabetic';
      rec.font = `bold ${9 * ppm}px Georgia`; rec.fillText(title, W / 2, H * 0.3);
      rec.font = `italic ${4.2 * ppm}px Georgia`; rec.fillText('A colouring book from Guy\'s Atelier', W / 2, H * 0.3 + 12 * ppm);
      rec.font = `${3.2 * ppm}px Georgia`;
      lines.slice(0, 44).forEach((ln, i) => rec.fillText(ln, W / 2, H * 0.42 + i * 5 * ppm));
      if (lines.length > 44) rec.fillText(`… and ${lines.length - 44} more`, W / 2, H * 0.42 + 44 * 5 * ppm);
      return { rec, wPx: W, hPx: H };
    }
    async function exportColouringBook(paperKey, scope, withQR) {
      const paper = PAPERS[paperKey] || PAPERS.a4, cur = currentPattern(), pages = [], names = [];
      const link = cfg => (withQR ? withPlateState(cfg, () => shareLink()) : null);
      let jobs;
      if (scope === 'variations') jobs = cur.variations.map((_, v) => ({ patternIndex: state.patternIndex, variationIndex: v, thetaOverride: null, deltaOverride: null, customFold: state.customFold }));
      else if (scope === 'section') jobs = PATTERNS.map((p, i) => ({ p, i })).filter(o => o.p.category === cur.category).map(o => ({ patternIndex: o.i, variationIndex: 0, thetaOverride: null, deltaOverride: null, customFold: null }));
      else jobs = [{ patternIndex: state.patternIndex, variationIndex: state.variationIndex }];
      for (const cfg of jobs) {
        const job = Object.assign({ mode: 'guided', currentStep: 999, stepProgress: 1 }, cfg);
        withPlateState(job, (pat, g) => { pages.push(colouringPage(paper, pat, state.variationIndex, g, link(job))); names.push(plateCaption(pat, state.variationIndex, g)); });
      }
      if (pages.length > 1) {
        const title = scope === 'section' ? `${cur.category.charAt(0).toUpperCase() + cur.category.slice(1)} Patterns` : cur.name;
        pages.unshift(coverPage(paper, title, names));
      }
      const meta = { title: `Colouring book: ${cur.name}`, subtitle: '', params: '', stamp: new Date().toLocaleString() };
      const n = await savePagesPDF(pages, meta, `colouring-${scope === 'section' ? cur.category : cur.id}-${paperKey}-${slugTime()}.pdf`);
      showToast(`Saved a ${n}-page colouring book (${paper.name}).`);
    }
    function openColouringDialog() {
      if (!isPlateMode()) { showToast('Colouring pages are made from the plates: open a plate first.'); return; }
      const cur = currentPattern(), nSec = PATTERNS.filter(p => p.category === cur.category).length;
      atelierDialog('Colouring book', (body, close) => {
        body.innerHTML = `<p class="text-amber-100/85">The pattern lines only, in black on white, filling the page.</p>
          <div><div class="text-xs uppercase tracking-wider text-amber-300 mb-1">Paper</div>${radioRow('cb-paper', [['a4', 'A4'], ['letter', 'US Letter']], defaultPaper())}</div>
          <div><div class="text-xs uppercase tracking-wider text-amber-300 mb-1">Pages</div>
            <div class="space-y-1">${[['plate', `This plate as shown (1 page)`], ['variations', `Every variation of this plate (${cur.variations.length} pages and a cover)`], ['section', `Every plate in this section (${nSec} pages and a cover)`]].map(([v, l], i) => `<label class="flex items-center gap-1.5 cursor-pointer"><input type="radio" name="cb-scope" value="${v}" ${i ? '' : 'checked'}> ${l}</label>`).join('')}</div></div>
          <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" id="cb-qr" checked> Print a QR code on each page that opens the plate in the Atelier</label>
          <div class="flex justify-end"><button type="button" class="brass-btn px-3 py-1.5 rounded text-xs font-mono-tech" id="cb-go">Save PDF</button></div>`;
        body.querySelector('#cb-go').addEventListener('click', async () => {
          const paperKey = body.querySelector('input[name="cb-paper"]:checked').value, scope = body.querySelector('input[name="cb-scope"]:checked').value, qr = body.querySelector('#cb-qr').checked;
          try { localStorage.setItem('atelier-paper-size', paperKey); } catch (e) { /* ignore */ }
          close();
          showToast('Drawing the colouring pages…');
          try { await exportColouringBook(paperKey, scope, qr); } catch (err) { console.error(err); showToast('Colouring book failed: ' + err.message); }
        });
      });
    }

    /* ---------------- printable step sheets ---------------- */
    function exportStepSheets(paperKey) {
      const paper = PAPERS[paperKey] || PAPERS.a4, ppm = state.pxPerMM, pat = currentPattern(), steps = pat.steps || [];
      const meta = getActiveExportContext();
      const W = paper.w * ppm, H = paper.h * ppm, mg = 12 * ppm, head = 16 * ppm, foot = 8 * ppm, gap = 5 * ppm, cols = 2, rows = 3, per = cols * rows;
      const cw = (W - 2 * mg - gap * (cols - 1)) / cols, ch = (H - 2 * mg - head - foot - gap * (rows - 1)) / rows, textH = 17 * ppm, dh = ch - textH;
      const e = plateExtent() || { x0: -50, y0: -50, x1: 50, y1: 50 };
      const s = 0.92 * Math.min((cw - 4 * ppm) / Math.max(1e-6, e.x1 - e.x0), (dh - 4 * ppm) / Math.max(1e-6, e.y1 - e.y0));
      const nPages = Math.ceil(steps.length / per), pages = [], link = shareLink(), small = 2.3 * ppm;
      for (let pg = 0; pg < nPages; pg++) {
        const rec = new VectorRecorder();
        rec.fillStyle = '#241f1c'; rec.textAlign = 'left'; rec.textBaseline = 'alphabetic';
        rec.font = `bold ${4.2 * ppm}px Georgia`; rec.fillText(meta.title, mg, mg + 5 * ppm);
        rec.font = `italic ${2.6 * ppm}px Georgia`; rec.fillText(`${meta.subtitle || ''}`, mg, mg + 9.5 * ppm);
        rec.font = `${2.4 * ppm}px Georgia`; rec.fillText(`Workbook · ${meta.params}`, mg, mg + 13.5 * ppm);
        if (pg === 0) drawQR(rec, W - mg - 14 * ppm, mg - 1 * ppm, 14 * ppm, link);
        for (let k = 0; k < per; k++) {
          const i = pg * per + k; if (i >= steps.length) break;
          const col = k % cols, row = Math.floor(k / cols), x = mg + col * (cw + gap), y = mg + head + row * (ch + gap);
          rec.save(); rec.strokeStyle = '#8b6c42'; rec.lineWidth = 0.3 * ppm; rec.strokeRect(x, y, cw, dh); rec.restore();
          rec.save(); rec.beginPath(); rec.rect(x, y, cw, dh); rec.clip();
          withPlateState({ mode: 'guided', currentStep: i, stepProgress: 1, geom: currentGeom, userStrokes: [] }, () => renderPlate(rec, x + cw / 2 - (e.x0 + e.x1) / 2 * s, y + dh / 2 - (e.y0 + e.y1) / 2 * s, s, { forExport: true }));
          rec.restore();
          // the step number in a circle, the title and the instructions
          const st = steps[i], num = String(i + 1), title = String(st.title || '').replace(/^\d+\.\s*/, '');
          rec.save();
          rec.fillStyle = '#241f1c'; rec.beginPath(); rec.arc(x + 3.2 * ppm, y + dh + 3.6 * ppm, 2.6 * ppm, 0, TAU); rec.fill();
          rec.fillStyle = '#ffffff'; rec.textAlign = 'center'; rec.font = `bold ${2.6 * ppm}px Georgia`; rec.fillText(num, x + 3.2 * ppm, y + dh + 4.5 * ppm);
          rec.fillStyle = '#241f1c'; rec.textAlign = 'left'; rec.font = `bold ${2.7 * ppm}px Georgia`;
          rec.fillText(wrapText(title, cw - 8 * ppm, 2.7 * ppm)[0] || '', x + 7 * ppm, y + dh + 4.5 * ppm);
          rec.font = `${small}px Georgia`;
          const lines = wrapText(st.desc || '', cw, small), maxL = 4;
          lines.slice(0, maxL).forEach((ln, li) => rec.fillText(li === maxL - 1 && lines.length > maxL ? ln.replace(/\s*\S*$/, ' …') : ln, x, y + dh + (8.6 + li * 2.75) * ppm));
          rec.restore();
        }
        rec.fillStyle = '#6b5a45'; rec.textAlign = 'center'; rec.font = `${2.3 * ppm}px Georgia`;
        rec.fillText(`Page ${pg + 1} of ${nPages} · Guy's Atelier V${APP_VERSION} · red marks what each step adds`, W / 2, H - mg + 1 * ppm);
        pages.push({ rec, wPx: W, hPx: H });
      }
      return savePagesPDF(pages, meta, `${meta.slug}-workbook-${paperKey}.pdf`).then(n => showToast(`Saved a ${n}-page workbook (${steps.length} steps, ${paper.name}).`));
    }
    function openStepSheetDialog() {
      if (!isPlateMode()) { showToast('Step sheets are made from the plate lessons: open a plate first.'); return; }
      const pat = currentPattern(), n = (pat.steps || []).length;
      atelierDialog('Step sheets', (body, close) => {
        body.innerHTML = `<p class="text-amber-100/85">The lesson as a workbook: every step as a small numbered diagram with its instructions, six to a page (${n} steps, ${Math.ceil(n / 6)} page${n > 6 ? 's' : ''}).</p>
          <div><div class="text-xs uppercase tracking-wider text-amber-300 mb-1">Paper</div>${radioRow('ss-paper', [['a4', 'A4'], ['letter', 'US Letter']], defaultPaper())}</div>
          <div class="flex justify-end"><button type="button" class="brass-btn px-3 py-1.5 rounded text-xs font-mono-tech" id="ss-go">Save PDF</button></div>`;
        body.querySelector('#ss-go').addEventListener('click', async () => {
          const paperKey = body.querySelector('input[name="ss-paper"]:checked').value;
          try { localStorage.setItem('atelier-paper-size', paperKey); } catch (e) { /* ignore */ }
          close();
          try { await exportStepSheets(paperKey); } catch (err) { console.error(err); showToast('Step sheets failed: ' + err.message); }
        });
      });
    }

    /* ---------------- the share dialog ---------------- */
    function openShareDialog() {
      const link = shareLink();
      atelierDialog('Share these settings', body => {
        body.innerHTML = `<p class="text-amber-100/85">This link carries the settings in the address itself: nothing is uploaded or stored anywhere. Anyone who opens it sees ${isPlateMode() ? 'this plate, variation and step' : 'this view'} exactly as you have it.</p>
          <div class="flex gap-2"><input type="text" readonly class="flex-1 min-w-0 rounded px-2 py-1 text-xs font-mono-tech text-amber-950" style="background:#f6ecd2" aria-label="Link to these settings"><button type="button" class="brass-btn px-3 py-1 rounded text-xs font-mono-tech" id="sh-copy">Copy</button></div>
          <div class="flex justify-center"><canvas width="220" height="220" style="width:220px;height:220px;border-radius:6px" aria-label="QR code of the link"></canvas></div>
          <p class="text-xs text-amber-100/70">Point a phone camera at the code to open the same view. The QR code is also printed on Pattern and Lesson PDFs. The link opens the online Atelier${/^https?:$/.test(location.protocol) ? '' : ' on GitHub Pages; on your own copy, paste the part from # onwards after its address'}.</p>`;
        const inp = body.querySelector('input'); inp.value = link;
        const cv = body.querySelector('canvas');
        if (!drawQR(cv.getContext('2d'), 0, 0, 220, link)) { cv.replaceWith(Object.assign(document.createElement('p'), { className: 'text-xs text-amber-200', textContent: 'These settings are too long for a QR code; use the link instead.' })); }
        body.querySelector('#sh-copy').addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(link); showToast('Link copied.'); }
          catch (e) { inp.select(); try { document.execCommand('copy'); showToast('Link copied.'); } catch (e2) { showToast('Select the link and copy it with Ctrl+C.'); } }
        });
      });
    }

    /* ---------------- side-by-side comparison ---------------- */
    let compareCache = { key: '', geom: null, caption: '', theta: null, islamic: false };
    function compareGeom() {
      const cmp = state.compare;
      if (!PATTERNS[cmp.patternIndex]) cmp.patternIndex = state.patternIndex;
      const key = JSON.stringify([cmp.patternIndex, cmp.variationIndex, cmp.theta, state.baseRadiusMM, state.tileCount]);
      if (key !== compareCache.key) {
        withPlateState({ patternIndex: cmp.patternIndex, variationIndex: cmp.variationIndex || 0, thetaOverride: cmp.theta, deltaOverride: null, customFold: null, currentStep: 999 }, (pat, g) => {
          compareCache = { key, geom: g, caption: plateCaption(pat, state.variationIndex, g), theta: g.theta, islamic: !!pat.islamic };
        });
      }
      return compareCache;
    }
    function drawCompare(c, w, h, opts) {
      opts = opts || {};
      const right = compareGeom(), pat = currentPattern();
      const e1 = plateExtent() || { x0: -50, y0: -50, x1: 50, y1: 50 }, e2 = geomExtent(right.geom) || e1;
      let top = 14, bottom = h - 14, left = 14, rightX = w - 14;
      if (!opts.forExport) { const R = plateRegion(); top = R.top + (compareCache.panelH || 0); bottom = R.bottom; left = R.left; rightX = R.right; }
      if (bottom - top < 140) top = Math.max(4, bottom - 140);
      const capH = 24, halfW = Math.max(40, (rightX - left) / 2), boxH = Math.max(60, bottom - top - capH);
      const fit = 0.9 * Math.min(halfW / (e1.x1 - e1.x0), boxH / (e1.y1 - e1.y0), halfW / (e2.x1 - e2.x0), boxH / (e2.y1 - e2.y0));
      const fitOK = Number.isFinite(fit) && fit > 0 ? fit : state.pxPerMM * 0.2;
      const s = opts.forExport ? Math.min(fitOK, state.pxPerMM) : fitOK;
      const cy = e => top + boxH / 2 - (e.y0 + e.y1) / 2 * s;
      const cx1 = left + halfW / 2 - (e1.x0 + e1.x1) / 2 * s, cx2 = left + halfW * 1.5 - (e2.x0 + e2.x1) / 2 * s;
      renderPlate(c, cx1, cy(e1), s, opts);
      withPlateState({ patternIndex: state.compare.patternIndex, variationIndex: state.compare.variationIndex || 0, thetaOverride: state.compare.theta, deltaOverride: null, customFold: null, currentStep: 999, stepProgress: 1, geom: right.geom }, () => renderPlate(c, cx2, cy(e2), s, opts));
      c.save();
      c.strokeStyle = 'rgba(122, 88, 28, 0.45)'; c.lineWidth = 1; c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(left + halfW, top + 6); c.lineTo(left + halfW, bottom - 6); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#3a2a18'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '13px Georgia';
      const fitText = (t, maxW) => { let s2 = t; while (s2.length > 8 && c.measureText(s2).width > maxW) s2 = s2.slice(0, -2); return s2 === t ? t : s2 + '…'; };
      c.fillText(fitText(plateCaption(pat, state.variationIndex, currentGeom), halfW - 16), left + halfW / 2, bottom - 8);
      c.fillText(fitText(right.caption, halfW - 16), left + halfW * 1.5, bottom - 8);
      c.font = 'italic 11px Georgia'; c.fillStyle = 'rgba(58,42,24,0.7)';
      c.fillText(`same scale: ${(s / state.pxPerMM * 100).toFixed(0)} % of true size`, left + halfW, top + 12);
      c.restore();
    }
    // the floating panel over the canvas that chooses the right-hand plate
    let comparePanel = null;
    function buildComparePanel() {
      const wrap = document.getElementById('canvas-wrapper');
      if (!wrap) return null;
      const p = document.createElement('div');
      p.id = 'compare-panel';
      p.className = 'pointer-events-auto text-amber-100 text-xs font-mono-tech';
      p.style.cssText = 'position:absolute;top:10px;left:10px;z-index:21;display:none;gap:6px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 200px);background:rgba(38,25,16,0.9);border:1px solid rgba(251,191,36,0.4);border-radius:8px;padding:4px 6px';
      const groups = {};
      PATTERNS.forEach((pt, i) => { (groups[pt.category] = groups[pt.category] || []).push(`<option value="${i}">${pt.plate}. ${pt.name.replace(/[<&]/g, '')}</option>`); });
      p.innerHTML = `<span class="text-amber-300">Compare with</span>
        <select id="cmp-plate" class="rounded px-1 py-0.5 text-amber-950" style="max-width:15rem;background:#f6ecd2" aria-label="Plate shown on the right">${Object.keys(groups).map(k => `<optgroup label="${k}">${groups[k].join('')}</optgroup>`).join('')}</select>
        <select id="cmp-var" class="rounded px-1 py-0.5 text-amber-950" style="max-width:12rem;background:#f6ecd2" aria-label="Variation shown on the right"></select>
        <span id="cmp-theta-wrap" class="flex items-center gap-1"><span>θ</span><input type="range" id="cmp-theta" min="10" max="85" step="0.5" style="width:7rem" aria-label="Contact angle θ on the right"></span>
        <button type="button" id="cmp-same" class="brass-btn px-1.5 py-0.5 rounded" title="Show this plate on the right too">This plate</button>
        <button type="button" id="cmp-close" class="brass-btn px-1.5 py-0.5 rounded" aria-label="Stop comparing">✕</button>`;
      wrap.appendChild(p);
      const plateSel = p.querySelector('#cmp-plate'), varSel = p.querySelector('#cmp-var'), th = p.querySelector('#cmp-theta');
      plateSel.addEventListener('change', () => { state.compare.patternIndex = +plateSel.value; state.compare.variationIndex = 0; state.compare.theta = null; syncComparePanel(true); requestRedraw(); });
      varSel.addEventListener('change', () => { state.compare.variationIndex = +varSel.value; state.compare.theta = null; syncComparePanel(true); requestRedraw(); });
      th.addEventListener('input', () => { state.compare.theta = parseFloat(th.value); syncComparePanel(true); requestRedraw(); });
      p.querySelector('#cmp-same').addEventListener('click', () => { Object.assign(state.compare, { patternIndex: state.patternIndex, variationIndex: state.variationIndex, theta: null }); syncComparePanel(true); requestRedraw(); });
      p.querySelector('#cmp-close').addEventListener('click', () => toggleCompare(false));
      return p;
    }
    let compareShown = null;
    function syncComparePanel(force) {
      const show = !!(state.compare && state.compare.on && isPlateMode());
      if (!comparePanel) comparePanel = buildComparePanel();
      if (!comparePanel) return;
      if (show !== compareShown) { comparePanel.style.display = show ? 'flex' : 'none'; compareShown = show; force = true; document.getElementById('btn-compare')?.classList.toggle('active', show); }
      if (!show || !force) return;
      const cmp = state.compare, pat = PATTERNS[cmp.patternIndex] || currentPattern();
      comparePanel.querySelector('#cmp-plate').value = String(cmp.patternIndex);
      const varSel = comparePanel.querySelector('#cmp-var');
      varSel.innerHTML = pat.variations.map((v, i) => `<option value="${i}">${String(v).replace(/[<&]/g, '')}</option>`).join('');
      varSel.value = String(cmp.variationIndex || 0);
      const info = compareGeom();
      const tw = comparePanel.querySelector('#cmp-theta-wrap');
      tw.style.display = info.islamic ? 'flex' : 'none';
      if (info.islamic && info.theta != null) { const r = comparePanel.querySelector('#cmp-theta'), nb = r.parentNode.querySelector('.num-box'); r.value = String(info.theta); if (nb && document.activeElement !== nb) nb.value = (+info.theta).toFixed(1); }
      compareCache.panelH = comparePanel.offsetHeight + 6;
    }
    function toggleCompare(on) {
      const cmp = state.compare;
      cmp.on = on == null ? !cmp.on : !!on;
      if (cmp.on) {
        const pat = currentPattern();
        // start with this plate at another θ (Islamic) or the next variation
        cmp.patternIndex = state.patternIndex;
        if (pat.islamic) { cmp.variationIndex = state.variationIndex; const t = currentGeom && currentGeom.theta != null ? +currentGeom.theta : 60; cmp.theta = t + (t <= 60 ? 15 : -15); }
        else { cmp.variationIndex = pat.variations.length > 1 ? (state.variationIndex + 1) % pat.variations.length : 0; cmp.theta = null; }
      }
      syncComparePanel(true);
      requestRedraw();
      showToast(cmp.on ? 'Comparing side by side at the same scale. Choose the right-hand plate above the drawing.' : 'Comparison closed.');
    }

    /* ---------------- wiring ---------------- */
    function wireV41() {
      const on = (id, fn) => document.getElementById(id)?.addEventListener('click', fn);
      on('btn-colouring', openColouringDialog);
      on('btn-step-sheets', openStepSheetDialog);
      on('btn-make', openMakeDialog);
      v11Start(); OUTPUTS.start();
      on('btn-share', openShareDialog);
      on('btn-compare', () => { if (!isPlateMode()) { showToast('Comparison works on the plates.'); return; } toggleCompare(); });
      syncComparePanel(true);
      // a link in the address opens after the last session is restored (initAtelier, also on DOMContentLoaded), or that would replace it
      const openAddress = () => { if (/^#a=/.test(location.hash || '')) openLinkSettings(location.hash); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', openAddress); else openAddress();
      window.addEventListener('hashchange', () => { if (/^#a=/.test(location.hash || '')) openLinkSettings(location.hash); });
    }
    wireV41();
