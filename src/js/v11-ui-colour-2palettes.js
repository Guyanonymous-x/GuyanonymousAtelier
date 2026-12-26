    /**
     * ============================================================================
     * V11 COLOUR, PART 2: palettes
     * The palette in use is a setting of the effect "Colours" (cols: six signs per colour, pname: its name), so it is saved, shared and
     * restored with the rest. The palettes a person makes are kept in this browser under 'atelier-palettes'; with "Forget everything when
     * I close the window" on, store.js turns that into the memory of this window, and "Stored in this browser" lists them.
     * ============================================================================
     */
    const CLK_READY = [
      ['Tile workshop', CLK_COLS], ['Blue and gold', '#16325c #2f6fa8 #d9a441 #f3e3b3'], ['Peacock', '#0b3c49 #127475 #562c7c #e8ae34 #f2efe9'], ['Rose window', '#7a1f3d #1f3b8c #2e8b57 #e9b824 #f4d9d0 #c9502b'],
      ['Desert evening', '#5b2a4a #b4513c #e58a4e #f4c67a #2f4b6e'], ['Terracotta', '#6b2d1e #a84b2f #d6885f #efd2b0 #587b7f'], ['Autumn leaves', '#4a2c17 #963a1d #d9822b #e8c14f #6b7a2a'], ['Honey', '#5a3a0e #b5761a #e9b44c #f8dd9a #fff5dc'],
      ['Herb garden', '#23402b #4f7d43 #a3b86c #dde2b0 #b86b4b'], ['Stone and moss', '#3b3f3a #6f7a5c #a9ab8f #d9d3c1 #8a5a3c'], ['Spring meadow', '#2e6f40 #f2c84b #eb7a9b #8fc9e8 #f7f3df'], ['Citrus', '#2d5a27 #f28c28 #f9d74c #e7552f #f4f1d0'],
      ['Sea glass', '#134e5e #3a8f93 #a8d5ba #e9f1dc #f0a868'], ['Coral reef', '#0f4c5c #fb8b6b #f5d6c6 #2ea6a1 #b8405e'], ['Winter sky', '#22314f #5878a4 #a5bfd8 #e6edf3 #c98b8b'], ['Deep night', '#0d1b2a #2b3f6b #6a5acd #d4a5d8 #f3e9c5'],
      ['Berry jam', '#3d0f2f #8a1c4f #d0587e #efb6c3 #f7ebe1'], ['Lavender field', '#40335f #7b68a6 #b9a7d9 #ebe3f4 #a8b66a'], ['Old map', '#4b3a26 #a47c4c #d8bd8a #e9dfc3 #6c8a88'], ['Soft pastels', '#f3b8b8 #f7dca6 #c5e1b6 #b3d7e8 #cfc0e6 #f6f0e6'],
      ['Strong and simple', '#c8281e #f2b80c #1d4fa3 #ffffff #1b1b1b'], ['Rainbow', '#d43d3d #f08c2e #f4d03f #4faa52 #269c9b #2f62b0 #6e44a0 #c2559b'], ['Easy to tell apart', '#132643 #004a83 #bc354a #48aa92 #f4b236 #f0ebda'], ['Greys', '#1f1f1f #5a5a5a #969696 #c9c9c9 #f2f2f2'], ['Black and white', '#111111 #ffffff']
    ].map(([name, cols]) => [name, cols.replace(/[# ]/g, '')]);
    const CLK_PAL_KEY = 'atelier-palettes';
    let clkOwn = [];
    const clkCleanPal = p => (p && typeof p === 'object' ? { id: String(p.id || favId()), name: String(p.name || '').slice(0, 60), cols: clkSplit(Array.isArray(p.colours || p.cols) ? (p.colours || p.cols).join(' ') : p.cols).map(h => h.slice(1)).join('') } : null);
    function clkLoadPals() { try { const d = JSON.parse(localStorage.getItem(CLK_PAL_KEY) || 'null'); clkOwn = d && Array.isArray(d.items) ? d.items.map(clkCleanPal).filter(p => p && p.cols) : []; } catch (e) { clkOwn = []; } }
    clkLoadPals();
    function clkSavePals() {
      try { if (clkOwn.length) localStorage.setItem(CLK_PAL_KEY, JSON.stringify({ app: "Guy's Atelier", palettes: 1, items: clkOwn })); else localStorage.removeItem(CLK_PAL_KEY); }
      catch (e) { showToast('Could not store the palettes in this browser (its storage may be full or blocked). Save them to a file to keep them.'); }
    }
    STORE_KINDS.splice(3, 0, { id: 'palettes', name: 'Palettes', desc: 'The colour palettes you made', keys: k => k === CLK_PAL_KEY });

    /* ---------------- harmonies, and the check ---------------- */
    const CLK_HARMONY = [['near', 'Neighbours on the colour wheel'], ['opposite', 'Opposite colours'], ['split', 'Beside the opposite'], ['triad', 'Three evenly round the wheel'], ['square', 'Four evenly round the wheel'], ['wheel', 'All round the wheel'], ['shades', 'Light and dark of one colour'], ['soft', 'Soft tints']];
    // n colours that go with one, the first is that colour itself
    function clkHarmony(hex, kind, n) {
      const [L, a, b] = clkLab(hex), C = Math.max(0.02, Math.hypot(a, b)), h = Math.atan2(b, a), make = (light, strong, turn) => clkHex([light, strong * Math.cos(h + turn * DEG), strong * Math.sin(h + turn * DEG)]), out = [hex];
      const turns = { opposite: [0, 180], split: [0, 150, 210], triad: [0, 120, 240], square: [0, 90, 180, 270] }[kind];
      // steps of lightness from dark to light: the first colour has the one nearest to its own, the others take the rest, the farthest first
      const steps = Array.from({ length: n }, (_, i) => 0.26 + 0.68 * i / Math.max(1, n - 1)), own = steps.reduce((best, v, i) => (Math.abs(v - L) < Math.abs(steps[best] - L) ? i : best), 0), rest = steps.filter((_, i) => i !== own), order = [];
      while (rest.length) order.push(L > 0.6 === (order.length % 2 === 0) ? rest.shift() : rest.pop());
      for (let i = 1; i < n; i++) {
        const light = order[i - 1], strong = Math.max(0.045, C) * (light > 0.85 ? 0.45 : light < 0.32 ? 0.8 : 1);
        if (kind === 'shades') out.push(make(light, C * (light > 0.85 ? 0.45 : 0.9), 0));
        else if (kind === 'soft') out.push(make(0.93 - 0.05 * (i % 3), Math.max(0.03, Math.min(0.07, C * 0.6)), 360 * i / n));
        else if (kind === 'wheel') out.push(make(Math.max(0.35, Math.min(0.88, L + [0, 0.16, -0.12][i % 3])), Math.max(0.08, C), 360 * i / n));
        else out.push(make(light, strong, turns ? turns[i % turns.length] : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 60 / Math.ceil((n - 1) / 2)));
      }
      return out;
    }
    // How colours look to people without the cones for red or for green (the matrices of Machado, Oliveira and Fernandes, 2009, for linear light)
    const CLK_SEEN = { red: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]], green: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]] };
    const clkSeenLin = (hex, how) => { const c = clkRgb(hex).map(clkLin); return CLK_SEEN[how] ? CLK_SEEN[how].map(row => Math.max(0, Math.min(1, row[0] * c[0] + row[1] * c[1] + row[2] * c[2]))) : c; };
    const clkLight = hex => { const [r, g, b] = clkRgb(hex).map(clkLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    function clkSeen(hex, how) { const lin = how === 'grey' ? [1, 1, 1].map(() => clkLight(hex)) : clkSeenLin(hex, how); return '#' + lin.map(v => Math.round(clkGam(v)).toString(16).padStart(2, '0')).join(''); }
    const clkFar = (one, two) => Math.hypot(one[0] - two[0], one[1] - two[1], one[2] - two[2]);
    // What is wrong with each pair of colours: 'same' (hardly differ), 'eyes' (hardly differ for people who confuse red and green), 'grey' (the same grey)
    function clkPair(one, two) {
      const plain = clkFar(clkLab(one), clkLab(two)), eyes = Math.min(...['red', 'green'].map(how => clkFar(clkLabOf(clkSeenLin(one, how)), clkLabOf(clkSeenLin(two, how))))), a = clkLight(one), b = clkLight(two), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      return { one, two, ratio, plain, eyes, fault: plain < 0.09 ? 'same' : eyes < 0.08 ? 'eyes' : ratio < 1.25 ? 'grey' : '' };
    }
    // Which colours really touch in the drawing on the screen, or null when it has none
    function clkTouching() {
      const got = CLK.last && CLK.last.name === clkDrawing() && CLK.last.clk.col ? CLK.last.got : null; if (!got) return null;
      const near = clkNear(got), pairs = new Map(); near.forEach((list, i) => list.forEach(j => { const a = clkColAt(i), b = clkColAt(j); if (j > i && a && b && a !== b && pairs.size < 3000) pairs.set(a < b ? a + b : b + a, a < b ? [a, b] : [b, a]); }));
      return pairs.size ? [...pairs.values()] : null;
    }
    function clkCheck(cols) {
      const touching = clkTouching(), pairs = touching || []; if (!touching) cols.forEach((a, i) => cols.slice(i + 1).forEach(b => pairs.push([a, b])));
      const rank = { same: 0, eyes: 1, grey: 2 }, list = pairs.map(([a, b]) => clkPair(a, b)), bad = list.filter(p => p.fault).sort((p, q) => rank[p.fault] - rank[q.fault] || p.eyes - q.eyes);
      return { touching: !!touching, count: pairs.length, bad, least: list.reduce((low, p) => Math.min(low, p.ratio), Infinity) };
    }
    // The same hues, with their lightness spread evenly: then nobody has to tell them apart by hue alone
    function clkSpread(cols) {
      const labs = cols.map(clkLab), order = labs.map((_, i) => i).sort((i, j) => labs[i][0] - labs[j][0] || i - j), n = cols.length, out = cols.slice();
      order.forEach((i, k) => { const L = n > 1 ? 0.27 + 0.67 * k / (n - 1) : labs[i][0]; out[i] = clkHex([L, labs[i][1] * (L > 0.88 ? 0.6 : 1), labs[i][2] * (L > 0.88 ? 0.6 : 1)]); }); return out;
    }

    /* ---------------- files ---------------- */
    // Our own file, a GIMP palette (.gpl), or any text with colour codes in it
    function clkReadPals(text, name) {
      text = String(text); const plain = String(name || '').replace(/\.\w+$/, '').slice(0, 60);
      try {
        const d = JSON.parse(text), list = Array.isArray(d) ? d : d && (d.items || d.palettes); if (Array.isArray(list)) { const out = list.every(v => typeof v === 'string') ? [clkCleanPal({ name: plain, cols: list.join(' ') })] : list.map(p => (Array.isArray(p) ? clkCleanPal({ name: plain, cols: p.join(' ') }) : clkCleanPal(Object.assign({}, p, { id: '' })))); return out.filter(p => p && p.cols); }
        if (d && (d.colours || d.colors || d.cols)) { const p = clkCleanPal({ name: d.name || plain, colours: d.colours || d.colors || [d.cols] }); return p.cols ? [p] : []; }
      } catch (e) { /* not JSON */ }
      if (/^\s*GIMP Palette/.test(text)) {
        const title = (/^Name:\s*(.+)$/m.exec(text) || [])[1], cols = [...text.matchAll(/^\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\b/gm)].map(m => m.slice(1, 4).map(v => Math.min(255, +v).toString(16).padStart(2, '0')).join('')); const p = clkCleanPal({ name: (title || plain).trim(), cols: cols.join(' ') }); return p.cols ? [p] : [];
      }
      const codes = [...text.matchAll(/(?:^|[^0-9a-z])#?([0-9a-f]{6})(?![0-9a-z])/gi)].map(m => m[1]), p = clkCleanPal({ name: plain, cols: codes.join(' ') }); return p.cols ? [p] : [];
    }
    const clkFileName = name => String(name || 'palette').normalize('NFD').replace(/[^\w -]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'palette';
    const clkGpl = p => `GIMP Palette\nName: ${p.name}\nColumns: ${Math.min(8, p.cols.length / 6)}\n#\n` + clkSplit(p.cols).map((hex, i) => clkRgb(hex).map(v => String(v).padStart(3)).join(' ') + '\t' + (i + 1)).join('\n') + '\n';

    /* ---------------- the palette in use ---------------- */
    // Two palettes are the same when their colours are; a name of one's own is kept as it was typed
    function clkInUse() { const F = state.fx.colour, cols = F.cols, own = clkOwn.find(p => p.cols === cols && p.name === F.pname) || clkOwn.find(p => p.cols === cols); if (own) return { own, name: own.name, cols }; const ready = CLK_READY.find(p => p[1] === cols); return { ready, name: ready ? ready[0] : F.pname, cols, loose: !ready }; }
    function clkUsePal(name, cols) { fxSet('colour', { cols, pname: name }); if (CLK_PAINT.open) { CLK_PAINT.brush.what = CLK_PAINT.brush.what[0] === '*' ? CLK_PAINT.brush.what : clkSplit(cols)[0] || '#1f4e79'; clkBarSync(); } }
    function clkStrip(cols, high) { const s = document.createElement('span'); s.style.cssText = `display:flex;height:${high || 16}px;border-radius:4px;overflow:hidden;border:1px solid rgba(0,0,0,0.45)`; s.setAttribute('aria-hidden', 'true'); cols.forEach(hex => { const i = document.createElement('i'); i.style.cssText = `background:${hex};flex:1`; s.appendChild(i); }); return s; }
    const clkOwnText = (el, text) => { el.dataset.notr = ''; el.textContent = text; return el; };      // a name that somebody typed is never translated
    // In the settings: the list, the colours, and the button to the window
    function clkPalettePart(body) {
      const box = document.createElement('div'); box.className = 'space-y-2';
      const label = document.createElement('div'); label.textContent = 'Palette';
      const pick = document.createElement('select'); pick.className = 'w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100'; pick.setAttribute('aria-label', 'Palette'); pick.title = 'The colours that are used. Your own palettes stand under the ready ones.';
      const strip = document.createElement('div'); let shown = '';
      const show = () => {
        const use = clkInUse(), key = JSON.stringify([clkOwn, use.cols, use.name, I18N.menu]); if (key === shown) return; shown = key; pick.innerHTML = '';
        const add = (host, value, text, own) => { const o = document.createElement('option'); o.value = value; if (own) clkOwnText(o, text); else o.textContent = text; host.appendChild(o); }, group = name => { const g = document.createElement('optgroup'); g.label = I18N.T(name); pick.appendChild(g); return g; };
        if (use.loose) add(pick, 'use', use.name || I18N.T('In use, not kept'), true);
        const ready = group('Ready palettes'); CLK_READY.forEach((p, i) => add(ready, 'r' + i, p[0]));
        if (clkOwn.length) { const mine = group('My palettes'); clkOwn.forEach(p => add(mine, 'o' + p.id, p.name, true)); }
        pick.value = use.own ? 'o' + use.own.id : use.ready ? 'r' + CLK_READY.indexOf(use.ready) : 'use';
        strip.innerHTML = ''; strip.appendChild(clkStrip(clkSplit(use.cols), 20));
      };
      pick.addEventListener('change', () => { const v = pick.value, own = v[0] === 'o' && clkOwn.find(p => p.id === v.slice(1)), ready = v[0] === 'r' && CLK_READY[+v.slice(1)]; if (own) clkUsePal(own.name, own.cols); else if (ready) clkUsePal(ready[0], ready[1]); });
      box.append(label, pick, strip, clkButton('Make and change palettes…', 'Your own palettes, colours that go together, and a check whether they can be told apart', () => clkPaletteDialog()));
      body.appendChild(box); FX.sync.push(show); CLK.palShow = () => { shown = ''; show(); }; show();
    }

    /* ---------------- the window ---------------- */
    function clkPaletteDialog() {
      const opener = document.activeElement;
      atelierDialog('Palettes', body => {
        const grid = document.createElement('div'); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start'; body.appendChild(grid);
        const left = document.createElement('div'), right = document.createElement('div'); left.style.cssText = 'flex:1 1 13rem;max-height:62vh;overflow:auto;min-width:12rem'; right.style.cssText = 'flex:2 1 20rem;min-width:min(17rem,100%)'; grid.append(left, right);
        let gone = null; const field = 'bg-stone-950 border border-amber-500/30 rounded px-2 py-1 text-amber-100';
        const cur = () => clkInUse(), cols = () => clkSplit(state.fx.colour.cols), sync = () => { if (CLK.palShow) CLK.palShow(); };
        const freeName = name => { let n = 2, text = name; while (clkOwn.some(p => p.name === text)) text = name + ' ' + n++; return text; };
        const add = (name, list) => { const p = { id: favId(), name: freeName(name), cols: list.map(h => h.slice(1)).join('') }; clkOwn.push(p); clkSavePals(); clkUsePal(p.name, p.cols); draw(); return p; };
        // changing a ready palette, or one that came with a link, makes an own copy of it first
        const change = list => { const use = cur(); if (!list.length) return; if (!use.own) { add(clkT('{1} (my own)', use.ready ? I18N.T(use.name) : use.name || I18N.T('Palette')), list); return; } use.own.cols = list.map(h => h.slice(1)).join(''); clkSavePals(); clkUsePal(use.own.name, use.own.cols); draw(); };
        const head = (host, text) => { const h = document.createElement('h3'); h.className = 'text-xs text-amber-300'; h.style.margin = '10px 0 4px'; h.textContent = text; host.appendChild(h); }, line = host => { const r = document.createElement('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0'; host.appendChild(r); return r; };
        const drawList = () => {
          const top = left.scrollTop; left.innerHTML = ''; const use = cur();
          const one = (name, text, own, on) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn rounded' + (on ? ' active' : ''); b.style.cssText = 'display:block;width:100%;text-align:left;padding:4px 7px;margin-bottom:4px;border-radius:4px'; b.setAttribute('aria-pressed', String(on)); const s = document.createElement('span'); s.style.cssText = 'display:block;font-size:12px;margin-bottom:3px'; if (own) clkOwnText(s, name); else s.textContent = name; b.append(s, clkStrip(clkSplit(text), 14)); b.addEventListener('click', () => { clkUsePal(name, text); draw(); const now = left.querySelector('[aria-pressed="true"]'); if (now) now.focus({ preventScroll: true }); }); left.appendChild(b); };
          head(left, 'My palettes'); if (!clkOwn.length) { const p = document.createElement('p'); p.className = 'text-xs'; p.textContent = 'None yet. Change a colour of any palette, or make one from a single colour.'; left.appendChild(p); }
          clkOwn.forEach(p => one(p.name, p.cols, true, use.own === p)); head(left, 'Ready palettes'); CLK_READY.forEach(p => one(p[0], p[1], false, use.ready === p)); left.scrollTop = top;
        };
        const drawEdit = () => {
          right.innerHTML = ''; const use = cur(), list = cols(), row = line(right);
          const name = document.createElement('input'); name.type = 'text'; name.maxLength = 60; name.className = field; name.style.cssText = 'flex:1 1 10rem'; name.setAttribute('aria-label', 'Name of the palette'); name.title = 'Name of the palette'; name.value = use.ready ? I18N.T(use.name) : use.name || I18N.T('Palette'); name.dataset.notr = '';
          name.addEventListener('change', () => { const text = name.value.trim(); if (!text) { name.value = use.name; return; } if (use.own) { use.own.name = text; clkSavePals(); clkUsePal(text, use.own.cols); draw(); } else add(text, list); });
          row.append(name, clkButton(use.own ? 'Copy' : 'Keep as my own', 'Makes a copy of this palette among your own', () => add(use.own ? use.name : name.value.trim() || I18N.T('Palette'), list)));
          if (use.own) row.append(clkButton('Delete', 'Takes this palette away. You can bring it back while this window is open.', () => { gone = { p: use.own, at: clkOwn.indexOf(use.own) }; clkOwn.splice(gone.at, 1); clkSavePals(); sync(); draw(); }));
          if (gone) row.append(clkButton('Undo the deletion', 'Brings the deleted palette back', () => { clkOwn.splice(gone.at, 0, gone.p); clkSavePals(); const p = gone.p; gone = null; clkUsePal(p.name, p.cols); draw(); }));
          const swatches = line(right); swatches.style.alignItems = 'flex-start';
          list.forEach((hex, i) => {
            const cell = document.createElement('div'); cell.style.cssText = 'flex:none;width:62px;text-align:center'; const well = document.createElement('input'); well.type = 'color'; well.value = hex; well.style.cssText = 'width:62px;height:44px;padding:1px;border-radius:6px;background:#2a1b0f;border:1px solid #c79b4b;cursor:pointer'; well.title = clkName(hex) + ' ' + hex; well.setAttribute('aria-label', clkT('Colour {1}: {2}', i + 1, clkName(hex)));
            well.addEventListener('input', () => { const now = cols(); now[i] = well.value; if (cur().own) { const p = cur().own; p.cols = now.map(h => h.slice(1)).join(''); clkUsePal(p.name, p.cols); } }); well.addEventListener('change', () => { const now = cols(); now[i] = well.value; change(now); });
            const code = document.createElement('input'); code.type = 'text'; code.value = hex; code.dataset.notr = ''; code.className = 'bg-stone-950 border border-amber-500/30 rounded text-amber-100 font-mono-tech'; code.style.cssText = 'width:62px;font-size:10px;text-align:center;margin-top:2px'; code.setAttribute('aria-label', clkT('Code of colour {1}', i + 1));
            code.addEventListener('change', () => { const got = clkSplit(code.value)[0]; if (!got) { code.value = hex; return; } const now = cols(); now[i] = got; change(now); });
            const small = document.createElement('div'); small.style.cssText = 'display:flex;gap:2px;justify-content:center;margin-top:2px'; const tiny = (sign, title, run, off) => { const b = clkButton(sign, title, run); b.style.cssText = 'flex:none;min-width:0;padding:1px 5px'; b.setAttribute('aria-label', title); b.disabled = !!off; if (off) b.style.opacity = 0.35; small.appendChild(b); };
            const move = by => { const now = cols(); [now[i], now[i + by]] = [now[i + by], now[i]]; change(now); };
            tiny('◀', 'Move this colour to the front', () => move(-1), i === 0); tiny('✕', 'Take this colour out', () => { const now = cols(); now.splice(i, 1); change(now); }, list.length < 2); tiny('▶', 'Move this colour to the back', () => move(1), i === list.length - 1);
            cell.append(well, code, small); swatches.appendChild(cell);
          });
          const more = line(right), plus = clkButton('Add a colour', 'Adds one more colour, up to twelve', () => { const now = cols(); now.push(clkMix(now[now.length - 1], clkLab(now[now.length - 1])[0] > 0.6 ? '#000000' : '#ffffff', 0.35)); change(now); }); plus.disabled = list.length >= 12;
          more.append(plus, clkButton('Other order', 'Turns the row of colours round', () => change(cols().reverse())));
          // colours that go with one
          head(right, 'A palette from one colour'); const har = line(right), base = document.createElement('input'), kind = document.createElement('select'), many = document.createElement('select');
          base.type = 'color'; base.value = CLK.harBase || list[0] || '#1f4e79'; base.style.cssText = 'width:44px;height:30px;padding:1px;border-radius:6px;background:#2a1b0f;border:1px solid #c79b4b'; base.setAttribute('aria-label', 'The colour to start from'); base.title = 'The colour to start from'; base.addEventListener('input', () => { CLK.harBase = base.value; preview(); });
          kind.className = field; kind.setAttribute('aria-label', 'Which colours go with it'); kind.title = 'Which colours go with it'; CLK_HARMONY.forEach(([id, label]) => { const o = document.createElement('option'); o.value = id; o.textContent = label; kind.appendChild(o); }); kind.value = CLK.harKind || 'near';
          many.className = field; many.setAttribute('aria-label', 'How many colours'); many.title = 'How many colours'; for (let n = 2; n <= 8; n++) { const o = document.createElement('option'); o.value = String(n); o.textContent = String(n); many.appendChild(o); } many.value = String(CLK.harMany || 5);
          const look = document.createElement('div'); look.style.margin = '4px 0'; const made = () => clkHarmony(base.value, kind.value, +many.value), preview = () => { CLK.harKind = kind.value; CLK.harMany = +many.value; look.innerHTML = ''; look.appendChild(clkStrip(made(), 22)); };
          kind.addEventListener('change', preview); many.addEventListener('change', preview); har.append(base, kind, many, clkButton('Make this palette', 'Puts these colours among your own palettes', () => add(I18N.T((CLK_HARMONY.find(k => k[0] === kind.value) || [])[1]), made()))); right.appendChild(look); preview();
          // can they be told apart?
          head(right, 'Can the colours be told apart?'); const test = clkCheck(list), say = document.createElement('div'); say.className = 'text-xs'; right.appendChild(say);
          [['Without the cones for red', 'red'], ['Without the cones for green', 'green'], ['Printed in grey', 'grey']].forEach(([text, how]) => { const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:8px;align-items:center;margin:3px 0'; const s = document.createElement('span'); s.style.cssText = 'flex:0 0 11rem'; s.textContent = text; const strip = clkStrip(list.map(hex => clkSeen(hex, how)), 14); strip.style.flex = '1'; r.append(s, strip); say.appendChild(r); });
          const result = document.createElement('p'); result.style.margin = '6px 0'; result.setAttribute('role', 'status'); say.appendChild(result);
          const which = test.touching ? 'Pairs of colours that touch in this drawing: {1}.' : 'Pairs of colours in this palette: {1}.';
          result.textContent = clkT(which, test.count) + ' ' + (test.count ? (test.bad.length ? clkT('Too much alike: {1}.', test.bad.length) : clkT('They all differ enough. The least contrast is {1} to 1.', Math.round(test.least * 10) / 10)) : ''); result.style.color = test.bad.length ? '#ffb4a2' : '#bfe3b4';
          test.bad.slice(0, 6).forEach(p => { const r = document.createElement('div'); r.style.cssText = 'display:flex;gap:8px;align-items:center;margin:2px 0'; const two = clkStrip([p.one, p.two], 14); two.style.cssText += ';flex:0 0 44px'; const s = document.createElement('span'); s.textContent = p.fault === 'same' ? 'They look nearly the same to everybody.' : p.fault === 'eyes' ? 'Hard to tell apart for people who confuse red and green.' : 'Nearly the same grey: hard to tell apart in a black-and-white print.'; r.append(two, s); say.appendChild(r); });
          if (test.bad.length && list.length > 1) say.appendChild(clkButton('Make them easier to tell apart', 'Keeps the hues and spreads the colours evenly from dark to light, as a palette of your own', () => change(clkSpread(cols()))));
          // files
          head(right, 'Files'); const files = line(right), input = document.createElement('input'); input.type = 'file'; input.accept = ['.json,.gpl,.txt,.hex,.css', 'text/plain', 'application/json'].join(); input.style.display = 'none'; input.setAttribute('aria-label', 'Bring in palettes');
          input.addEventListener('change', () => { const f = input.files && input.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const got = clkReadPals(rd.result, f.name); if (!got.length) { showToast('No colours were found in that file.'); return; } got.forEach(p => { p.name = freeName(p.name || I18N.T('Palette')); clkOwn.push(p); }); clkSavePals(); clkUsePal(got[0].name, got[0].cols); draw(); showToast(clkT('{1} palettes brought in.', got.length)); }; rd.onerror = () => showToast('That file could not be read.'); rd.readAsText(f); });
          const all = clkButton('Save my palettes', 'One file with all your own palettes, to bring in here or in another browser', () => triggerBlobDownload(new Blob([JSON.stringify({ app: "Guy's Atelier", palettes: 1, saved: new Date().toISOString(), items: clkOwn.map(p => ({ name: p.name, colours: clkSplit(p.cols) })) }, null, 1)], { type: 'application/json' }), 'atelier-palettes.json')); all.disabled = !clkOwn.length; if (all.disabled) all.style.opacity = 0.45;
          files.append(clkButton('Bring in…', 'Palettes saved here, a .gpl palette, or a text with colour codes such as #1f4e79', () => input.click()), all, clkButton('Save this one (.gpl)', 'A palette file that GIMP, Inkscape and Krita can open', () => triggerBlobDownload(new Blob([clkGpl({ name: use.ready ? I18N.T(use.name) : use.name || 'Palette', cols: use.cols })], { type: 'text/plain' }), clkFileName(use.ready ? I18N.T(use.name) : use.name) + '.gpl')), input);
        };
        const draw = () => { const at = document.activeElement, spot = at && right.contains(at) ? [...right.querySelectorAll('input, select, button')].indexOf(at) : -1; drawList(); drawEdit(); sync(); if (spot >= 0) { const el = right.querySelectorAll('input, select, button')[spot]; if (el) el.focus({ preventScroll: true }); } };
        draw();
      }, 56);
      if (opener && opener.blur) opener.blur();
    }
