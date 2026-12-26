    /**
     * ============================================================================
     * V11 CONTROLS: one way to show every setting of a drawing.
     *  - basic settings first, then an "Advanced" area that opens on request
     *  - every setting explains itself: on hover, on keyboard focus, or with its "?"
     * A setting is declared as in gen-ext.js (gR, gS, gB, gT, gP) with two extras:
     *    tip: 'One short sentence'   what the setting does (every setting needs one)
     *    adv: true                   shown in the Advanced area
     * The standard value of an advanced setting must give the drawing without it.
     * ============================================================================
     */
    const CTL = { open: false, count: 0, bubble: null, owner: null, pinned: false, timer: 0 };

    /* ---------------- settings every generator has ---------------- */
    // A new list per call, since each generator keeps its own
    const lookParams = () => [
      { k: '_w', label: 'Line thickness (×)', t: 'range', def: 1, min: 0.25, max: 4, step: 0.05, adv: true, tip: 'Makes the ink lines thinner or thicker. 1 is the standard line.' },
      { k: '_d', label: 'Line style', t: 'sel', def: 'solid', opts: [['solid', 'Solid'], ['dash', 'Dashed'], ['dot', 'Dotted']], adv: true, tip: 'Draws the ink lines solid, dashed or dotted.' },
      { k: '_s', label: 'Size of the whole drawing (%)', t: 'range', def: 100, min: 30, max: 150, step: 1, adv: true, tip: 'Makes the whole drawing smaller or larger on the page.' },
      { k: '_t', label: 'Turn the whole drawing (°)', t: 'range', def: 0, min: -180, max: 180, step: 1, adv: true, tip: 'Turns the whole drawing round its centre. A plus value turns it clockwise.' }
    ];
    // The line thickness and style in force while something is drawn (genInk and h.colour use them)
    const GEN_LOOK = { w: 1, dash: null };
    // Draws with a look: size, turn and lines. draw(k) gets the factor for its scale
    function withLook(c, P, draw) {
      const k = (P._s || 100) / 100, turn = P._t || 0, was = { w: GEN_LOOK.w, dash: GEN_LOOK.dash };
      GEN_LOOK.w = P._w || 1;
      GEN_LOOK.dash = P._d === 'dash' ? [7, 4] : P._d === 'dot' ? [0.1, 3.5] : null;
      try {
        if (!turn) return draw(k);
        c.save();
        c.rotate(turn * DEG);
        try { return draw(k); } finally { c.restore(); }
      } finally { Object.assign(GEN_LOOK, was); }
    }
    const lookDash = w => (GEN_LOOK.dash ? GEN_LOOK.dash.map(x => x * Math.max(1, (w || 1.6) * GEN_LOOK.w / 1.6)) : []);

    /* ---------------- extra settings of the first five generators, the plates and the Lissajous Lab ---------------- */
    const copiesTips = [
      { k: 'spread', label: 'Turn between copies (°, 0 = even)', t: 'range', def: 0, min: 0, max: 90, step: 0.5, adv: true, on: () => state.generators.rose.loops > 1, tip: 'Turns each copy by this angle from the one before. At 0 the copies are spaced evenly.' },
      { k: 'shrink', label: 'Each copy smaller by (%)', t: 'range', def: 0, min: 0, max: 30, step: 1, adv: true, on: () => state.generators.rose.loops > 1, tip: 'Makes every copy a little smaller than the one before, so that they nest.' }
    ];
    const CLASSIC_ADV = {
      'rose-trochoid': [
        { k: 'core', label: 'Open the centre (rose)', t: 'range', def: 0, min: 0, max: 2, step: 0.05, adv: true, on: () => state.generators.rose.kind === 'rose', tip: 'Adds a fixed length to the radius, so that the petals no longer all meet in the centre.' },
        { k: 'joins', label: 'Lines joined (Maurer)', t: 'range', def: 360, min: 30, max: 720, step: 1, adv: true, on: () => state.generators.rose.kind === 'maurer', tip: 'How many straight lines are drawn from point to point.' },
        ...copiesTips
      ],
      'maurer-star': [
        { k: 'joins', label: 'Lines joined', t: 'range', def: 360, min: 30, max: 720, step: 1, adv: true, tip: 'How many straight lines are drawn from point to point.' },
        { k: 'keep', label: 'Keep the rose curve', t: 'bool', def: false, adv: true, tip: 'Draws the smooth rose in ink as well, under the straight lines.' },
        ...copiesTips
      ],
      'celtic-knots': [
        { k: 'band', label: 'Band width (%)', t: 'range', def: 38, min: 10, max: 60, step: 1, adv: true, on: () => state.generators.celtic.weave, tip: 'How wide the woven bands are, compared with one step of the grid.' },
        { k: 'edge', label: 'Outline of the bands (%)', t: 'range', def: 20, min: 5, max: 50, step: 1, adv: true, on: () => state.generators.celtic.weave, tip: 'How thick the dark line on both sides of a band is, compared with the band.' },
        { k: 'flip', label: 'Swap over and under', t: 'bool', def: false, adv: true, on: () => state.generators.celtic.weave, tip: 'Every band that went over a crossing now goes under it.' },
        { k: 'breaks', label: 'Scattered breaks (%)', t: 'range', def: 22, min: 0, max: 60, step: 1, adv: true, on: () => state.generators.celtic.strands === 4, tip: 'How many crossings are broken in the scattered pattern.' },
        { k: 'seed', label: 'Scatter number', t: 'range', def: 5, min: 1, max: 999, step: 1, adv: true, on: () => state.generators.celtic.strands === 4, tip: 'Another number puts the scattered breaks in other places.' }
      ],
      'truchet-tiles': [
        { k: 'lean', label: 'Tiles turned one way (%)', t: 'range', def: 50, min: 0, max: 100, step: 1, adv: true, on: () => state.generators.truchet.mode !== 'diagonals', tip: 'How many tiles lie the first way. At 0 or 100 all tiles lie the same way and the pattern is regular.' },
        { k: 'line', label: 'Arc thickness (% of a tile)', t: 'range', def: 9, min: 1, max: 40, step: 1, adv: true, on: () => state.generators.truchet.mode === 'arcs', tip: 'How thick the arcs are, compared with the side of a tile.' },
        { k: 'split', label: 'Tiles cut into four (%)', t: 'range', def: 38, min: 0, max: 100, step: 1, adv: true, on: () => state.generators.truchet.mode === 'multiscale', tip: 'How many of the large tiles are cut into four smaller ones.' },
        { k: 'frame', label: 'Frame', t: 'bool', def: true, adv: true, tip: 'Draws a line round the whole square.' }
      ],
      'penrose-girih': [
        { k: 'theta', label: 'Contact angle (°, 0 = standard)', t: 'range', def: 0, min: 0, max: 80, step: 1, adv: true, on: () => state.generators.penrose.girih, tip: 'The angle at which the girih lines leave the edge of a tile. 0 keeps the standard angle: 54° for rhombs, 36° for kites and darts.' },
        { k: 'split', label: 'Split the lines (offset)', t: 'range', def: 0, min: 0, max: 0.3, step: 0.01, adv: true, on: () => state.generators.penrose.girih, tip: 'Starts the two lines at each edge a little apart, which makes a double line.' },
        { k: 'tiles', label: 'Show the tiles under the lines', t: 'bool', def: true, adv: true, on: () => state.generators.penrose.girih, tip: 'Keeps the tile edges visible under the girih lines.' },
        { k: 'frame', label: 'Frame', t: 'bool', def: true, adv: true, tip: 'Draws the circle round the pattern.' }
      ]
    };
    Object.keys(CLASSIC_ADV).forEach(id => { CLASSIC_ADV[id].push(...lookParams()); state.generators.ext[id] = ctlDefaults(CLASSIC_ADV[id]); });
    const classicAdv = id => ctlFilled(CLASSIC_ADV[id], state.generators.ext[id]);

    const isIslamic = () => !!(currentPattern() || {}).islamic;
    const PLATE_ADV = [
      { k: 'tile', label: 'Size of the tiles (%)', t: 'range', def: 100, min: 50, max: 200, step: 5, adv: true, geom: true, on: () => isIslamic() && !currentPattern().single, tip: 'Smaller tiles show more of the pattern in the same frame, larger ones show less of it.' },
      { k: 'turn', label: 'Turn the pattern in its frame (°)', t: 'range', def: 0, min: -90, max: 90, step: 1, adv: true, geom: true, on: isIslamic, tip: 'Turns the tiles and the star lines, while the frame stays where it is.' },
      { k: 'w', label: 'Line thickness (×)', t: 'range', def: 1, min: 0.25, max: 4, step: 0.05, adv: true, tip: 'Makes the ink lines thinner or thicker. 1 is the standard line.' },
      { k: 'band', label: 'Width of the woven bands (×)', t: 'range', def: 1, min: 0.4, max: 2.5, step: 0.05, adv: true, on: () => state.strapwork, tip: 'How wide the bands are when woven strapwork is switched on.' },
      { k: 'edge', label: 'Outline of the bands (×)', t: 'range', def: 1, min: 0.3, max: 3, step: 0.1, adv: true, on: () => state.strapwork, tip: 'How thick the dark line on both sides of a woven band is.' },
      { k: 'frame', label: 'Frame', t: 'bool', def: true, adv: true, on: isIslamic, tip: 'Draws a line round the pattern.' }
    ];
    const LISS_ADV = [
      { k: 'wide', label: 'Width (%)', t: 'range', def: 100, min: 10, max: 100, step: 1, adv: true, tip: 'How far the figure swings from left to right.' },
      { k: 'high', label: 'Height (%)', t: 'range', def: 100, min: 10, max: 100, step: 1, adv: true, tip: 'How far the figure swings up and down.' },
      { k: 'ripple', label: 'Overtone speed (×)', t: 'range', def: 1, min: 1, max: 8, step: 1, adv: true, on: () => state.lissajous.overtone > 0, tip: 'How quickly the overtone ripples along the curve.' },
      { k: 'turns', label: 'Rounds before it stops (0 = automatic)', t: 'range', def: 0, min: 0, max: 60, step: 1, adv: true, on: () => state.lissajous.damping > 0, tip: 'How many full rounds the fading pendulum draws.' },
      { k: 'ticks', label: 'Drop-lines from the wheels', t: 'range', def: 8, min: 4, max: 24, step: 1, adv: true, on: () => state.lissajous.showWheels, tip: 'How many dashed lines join each wheel to the curve.' },
      ...lookParams()
    ];
    state.adv = { plate: ctlDefaults(PLATE_ADV), liss: ctlDefaults(LISS_ADV) };
    // Settings from before V11, or from a link that names only what was changed: the rest at the standard values
    function ctlFillAdv(adv) { const a = adv && typeof adv === 'object' ? adv : {}; return { plate: ctlFilled(PLATE_ADV, a.plate), liss: ctlFilled(LISS_ADV, a.liss) }; }

    function ctlDefaults(params) { const P = {}; params.forEach(p => { if (p.t !== 'presets') P[p.k] = p.def; }); return P; }
    function ctlFilled(params, vals) { return Object.assign(ctlDefaults(params), vals && typeof vals === 'object' ? vals : {}); }
    // Only what differs from the standard, or null (for share links)
    function ctlChanged(params, vals) { const out = {}; params.forEach(p => { if (p.t !== 'presets' && vals[p.k] !== undefined && (p.t === 'data' ? JSON.stringify(vals[p.k]) !== JSON.stringify(p.def) : vals[p.k] !== p.def)) out[p.k] = vals[p.k]; }); return Object.keys(out).length ? out : null; }

    /* ---------------- the explanation of a setting ---------------- */
    function ctlHide(owner) {
      clearTimeout(CTL.timer);
      if (owner && CTL.owner !== owner) return;
      if (CTL.owner && CTL.owner.__q) CTL.owner.__q.setAttribute('aria-expanded', 'false');
      if (CTL.bubble) CTL.bubble.classList.add('hidden');
      CTL.owner = null; CTL.pinned = false;
    }
    function ctlShow(row, text, pinned) {
      clearTimeout(CTL.timer);
      if (!row.isConnected) return;
      if (!CTL.bubble) { CTL.bubble = document.createElement('div'); CTL.bubble.className = 'ctl-bubble hidden'; CTL.bubble.setAttribute('aria-hidden', 'true'); document.body.appendChild(CTL.bubble); }
      if (CTL.owner && CTL.owner !== row) ctlHide();
      const b = CTL.bubble;
      b.textContent = text;
      b.classList.remove('hidden');
      CTL.owner = row; CTL.pinned = !!pinned;
      if (row.__q) row.__q.setAttribute('aria-expanded', 'true');
      // beside the panel where there is room, else above or under the setting
      const r = row.getBoundingClientRect(), wide = b.offsetWidth, high = b.offsetHeight;
      let x = r.left - wide - 24, y = r.top + r.height / 2 - high / 2;
      if (x < 6) { x = Math.max(6, Math.min(r.left, innerWidth - wide - 6)); y = r.top - high - 6 >= 6 ? r.top - high - 6 : r.bottom + 6; }
      b.style.left = Math.round(x) + 'px';
      b.style.top = Math.round(Math.max(6, Math.min(y, innerHeight - high - 6))) + 'px';
    }
    // Gives a setting its explanation. line: where the "?" goes (behind the name of the setting)
    function ctlTip(row, text, line) {
      if (!text || row.__tip) return;
      row.__tip = text;
      const id = 'ctl-tip-' + (++CTL.count);
      const words = document.createElement('span'); words.id = id; words.hidden = true; words.textContent = text;
      const q = document.createElement('button'); q.type = 'button'; q.className = 'ctl-q'; q.textContent = '?'; q.tabIndex = -1;
      q.setAttribute('aria-label', 'What does this do?'); q.setAttribute('aria-expanded', 'false'); q.setAttribute('aria-describedby', id);
      row.__q = q;
      if (line) line.appendChild(q); else row.insertBefore(q, row.firstChild);
      row.appendChild(words);
      row.classList.add('ctl-row');
      const said = () => words.textContent || text;   // the page translates it in its place
      row.querySelectorAll('input, select, button:not(.ctl-q)').forEach(el => el.setAttribute('aria-describedby', id));
      q.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (CTL.owner === row && CTL.pinned) ctlHide(row); else ctlShow(row, said(), true); });
      row.addEventListener('pointerenter', e => { if (e.pointerType === 'touch' || CTL.pinned) return; clearTimeout(CTL.timer); CTL.timer = setTimeout(() => ctlShow(row, said()), 350); });
      row.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; clearTimeout(CTL.timer); if (!CTL.pinned) ctlHide(row); });
      row.addEventListener('focusin', e => { let seen = false; try { seen = e.target.matches(':focus-visible') && e.target.type !== 'number'; } catch (err) { /* older browser */ } if (seen) ctlShow(row, said()); });
      row.addEventListener('focusout', () => { if (!CTL.pinned) ctlHide(row); });
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && CTL.owner) ctlHide(); });
    document.addEventListener('pointerdown', e => { if (CTL.owner && !CTL.owner.contains(e.target)) ctlHide(); });
    document.addEventListener('scroll', () => { if (CTL.owner) ctlHide(); }, true);

    /* ---------------- the panel ---------------- */
    // One setting as a row. api: { get() -> settings, set(key, value), many({key: value}) }
    function ctlRow(p, api) {
      const row = document.createElement('div'), P = api.get(), name = escapeXML(p.label);
      const title = `<span class="ctl-name"><span>${name}</span></span>`;
      let sync = () => {};
      if (p.t === 'range') {
        const fmt = v => (p.fmt ? p.fmt(v) : String(+(+v).toFixed(4)));
        row.innerHTML = `<div class="flex justify-between items-center mb-0.5 gap-2">${title}<input type="number" class="gx-num w-20 bg-stone-950 border border-amber-500/30 rounded px-1 text-right font-mono-tech text-amber-300" step="${p.step}" min="${p.min}" max="${p.max}" aria-label="${name}"></div><input type="range" class="w-full" min="${p.min}" max="${p.max}" step="${p.step}" aria-label="${name}">`;
        const num = row.querySelector('input[type=number]'), rng = row.querySelector('input[type=range]');
        num.value = fmt(P[p.k]); rng.value = P[p.k];
        rng.addEventListener('input', () => { num.value = fmt(+rng.value); api.set(p.k, +rng.value); });
        num.addEventListener('change', () => { let v = +num.value; if (!Number.isFinite(v)) v = p.def; v = Math.max(p.min, Math.min(p.max, v)); num.value = fmt(v); rng.value = v; api.set(p.k, v); });
        sync = Q => { if (document.activeElement !== num) num.value = fmt(Q[p.k]); rng.value = Q[p.k]; };
      } else if (p.t === 'sel') {
        row.innerHTML = `<div class="mb-0.5">${title}</div><select class="w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100" aria-label="${name}">${p.opts.map(o => `<option value="${escapeXML(String(o[0]))}">${escapeXML(o[1])}</option>`).join('')}</select>`;
        const sel = row.querySelector('select'); sel.value = String(P[p.k]);
        sel.addEventListener('change', () => { const o = p.opts.find(o => String(o[0]) === sel.value); api.set(p.k, o ? o[0] : p.def); });
        sync = Q => { sel.value = String(Q[p.k]); };
      } else if (p.t === 'bool') {
        row.innerHTML = `<label class="flex items-center justify-between bg-stone-950/60 px-2 py-1 rounded border border-amber-500/20 cursor-pointer">${title}<input type="checkbox" class="accent-amber-500 w-3.5 h-3.5"></label>`;
        const cb = row.querySelector('input'); cb.checked = !!P[p.k];
        cb.addEventListener('change', () => api.set(p.k, cb.checked));
        sync = Q => { cb.checked = !!Q[p.k]; };
      } else if (p.t === 'text') {
        row.innerHTML = `<div class="mb-0.5">${title}</div><input type="text" class="w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100 font-mono-tech" aria-label="${name}">`;
        const tx = row.querySelector('input'); tx.value = P[p.k];
        tx.addEventListener('input', () => api.set(p.k, tx.value));
        sync = Q => { if (document.activeElement !== tx) tx.value = Q[p.k]; };
      } else if (p.t === 'presets') {
        row.innerHTML = `<div class="mb-0.5">${title}</div><div class="grid grid-cols-2 gap-1 font-mono-tech text-[11px]"></div>`;
        const grid = row.querySelector('div.grid');
        p.presets.forEach(pr => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn py-1 px-1 rounded'; b.textContent = pr.label;
          if (pr.title) b.title = pr.title;
          b.addEventListener('click', () => api.many(pr.set));
          grid.appendChild(b);
        });
      }
      ctlTip(row, p.tip, row.querySelector('.ctl-name'));
      const grey = () => { if (!p.on) return; const on = !!p.on(api.get()); row.classList.toggle('ctl-off', !on); if (p.hide) row.classList.toggle('hidden', !on); row.querySelectorAll('input,select,button:not(.ctl-q)').forEach(el => { el.disabled = !on; }); };
      grey();
      return { el: row, sync: Q => { sync(Q); grey(); } };
    }
    // Builds the settings in host: the basic ones, then the Advanced area. api: { get(), set({key: value}) }. Returns { sync() }
    function ctlPanel(host, params, api) {
      ctlHide();
      const rows = [];
      const sync = () => { const Q = api.get(); rows.forEach(r => r.sync(Q)); };
      const own = { get: api.get, set: (k, v) => own.many({ [k]: v }), many: o => { api.set(o); sync(); } };
      const add = (box, p) => { const r = ctlRow(p, own); rows.push(r); box.appendChild(r.el); };
      params = params.filter(p => p.t !== 'data');
      params.filter(p => !p.adv).forEach(p => add(host, p));
      const adv = params.filter(p => p.adv);
      if (adv.length) {
        const box = document.createElement('details'); box.className = 'ctl-adv'; box.open = CTL.open;
        const head = document.createElement('summary'); head.textContent = 'Advanced'; head.title = 'More settings for this drawing';
        const body = document.createElement('div'); body.className = 'ctl-adv-body space-y-2';
        box.append(head, body);
        head.addEventListener('click', () => { CTL.open = !box.open; ctlHide(); });
        adv.forEach(p => add(body, p));
        const back = document.createElement('button'); back.type = 'button'; back.className = 'brass-btn w-full py-1 rounded text-[11px] font-mono-tech'; back.textContent = 'Reset the advanced settings';
        back.addEventListener('click', () => own.many(ctlDefaults(adv)));
        body.appendChild(back);
        host.appendChild(box);
      }
      return { sync, box: host.querySelector('details') };
    }

    /* ---------------- the first five generators, the plates and the Lissajous Lab ---------------- */
    const CTL_FIXED = {};   // the panels that stay in the page: name -> { sync }
    function ctlClassicPanel(id) {
      const host = document.getElementById('gen-adv-classic');
      if (!host) return;
      host.innerHTML = '';
      CTL_FIXED.classic = null;
      if (CLASSIC_ADV[id]) CTL_FIXED.classic = ctlPanel(host, CLASSIC_ADV[id], { get: () => classicAdv(id), set: o => { Object.assign(state.generators.ext[id], o); updateHUD(); requestRedraw(); } });
    }
    function ctlFixedPanels() {
      const plate = document.getElementById('plate-adv'), liss = document.getElementById('liss-adv');
      if (plate) CTL_FIXED.plate = ctlPanel(plate, PLATE_ADV, { get: () => state.adv.plate, set: o => { Object.assign(state.adv.plate, o); if (PLATE_ADV.some(p => p.geom && p.k in o)) rebuildGeometry(); requestRedraw(); } });
      if (liss) CTL_FIXED.liss = ctlPanel(liss, LISS_ADV, { get: () => state.adv.liss, set: o => { Object.assign(state.adv.liss, o); requestRedraw(); } });
      ctlPageTips();
      // a switch or button elsewhere in the panel can make an advanced setting usable or not
      const side = plate && plate.closest && plate.closest('aside');
      if (side) ctlSmallScreen(side);
      if (side) ['input', 'change', 'click'].forEach(kind => side.addEventListener(kind, () => setTimeout(ctlSyncFixed, 0)));
    }
    // On a phone the panel with the settings is not beside the drawing: a button opens it over the page
    function ctlSmallScreen(side) {
      const by = document.getElementById('toggle-catalog-btn');
      if (!by || !by.parentNode || side.__small) return;
      side.__small = true;
      side.classList.add('ctl-side');
      if (!side.id) side.id = 'settings-side';
      const open = document.createElement('button'); open.type = 'button'; open.className = 'ctl-side-open brass-btn px-2.5 py-1.5 rounded text-xs font-mono-tech'; open.textContent = '⚙ Settings';
      open.setAttribute('aria-expanded', 'false'); open.setAttribute('aria-controls', side.id);
      const shut = document.createElement('button'); shut.type = 'button'; shut.className = 'ctl-side-shut brass-btn px-2.5 py-1.5 rounded text-xs font-mono-tech'; shut.textContent = '✕ Close the settings';
      const set = on => { side.classList.toggle('ctl-side-on', on); side.parentNode.classList.toggle('ctl-side-lift', on); open.setAttribute('aria-expanded', String(on)); ctlHide(); (on ? shut : open).focus(); };
      open.addEventListener('click', () => set(!side.classList.contains('ctl-side-on')));
      shut.addEventListener('click', () => set(false));
      side.addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('ctl-side-on')) set(false); });
      by.after(open);
      side.insertBefore(shut, side.firstChild);
    }
    // Values changed from elsewhere (another plate, a favourite, a settings file, a switch that greys a setting)
    function ctlSyncFixed() { Object.values(CTL_FIXED).forEach(p => { if (!p) return; p.sync(); if (p.box) p.box.open = CTL.open; }); }

    // The settings written in body.part.html: [the control, what it does, a name for a group of buttons]
    const PAGE_TIPS = [
      ['#rose-k-slider', 'The main number of the curve: the petals of a rose, or how often the rolling circle fits round the fixed one.'],
      ['#rose-d-slider', 'For Maurer roses, the step in degrees from one point to the next. For trochoids, how far the pen sits from the centre of the rolling circle.'],
      ['#rose-phase-slider', 'Draws the finished curve several times, turned round the centre.'],
      ['.rose-kind-btn', 'Which curve is drawn: a rose, a circle rolling inside or outside another, or a rose joined with straight lines.', 'Kind of curve'],
      ['#celtic-rows-slider', 'How many squares the knot has from top to bottom.'],
      ['#celtic-cols-slider', 'How many squares the knot has from side to side.'],
      ['#celtic-strands-slider', 'Where the bands turn back instead of crossing. This is what changes a plain plait into a knot.'],
      ['#celtic-weave-toggle', 'Shows wide bands that pass over and under each other, instead of single lines.'],
      ['#truchet-grid-slider', 'How many tiles there are along each side.'],
      ['.truchet-mode-btn', 'What is drawn on each tile.', 'Tile design'],
      ['#truchet-seed-slider', 'Another number turns the tiles in another way. The same number always gives the same pattern.'],
      ['.penrose-kind-btn', 'The pair of tiles that is used. Both pairs can cover a surface without ever repeating.', 'Tile shapes'],
      ['#penrose-iter-slider', 'How often the tiles are cut into smaller ones. Higher gives more and smaller tiles.'],
      ['#penrose-girih-toggle', 'Draws star lines over the tiles, as in Islamic girih patterns.'],
      ['#liss-preset-select', 'Ready combinations of the settings below.'],
      ['#liss-a-slider', 'How many times the figure swings from side to side in one round.'],
      ['#liss-b-slider', 'How many times the figure swings up and down in one round.'],
      ['#liss-phase-slider', 'How far one swing is ahead of the other. It opens, closes and turns the figure.'],
      ['#liss-damp-slider', 'Lets the swing die away slowly, like a real pendulum, so that the line spirals inwards.'],
      ['#liss-overtone-slider', 'Adds a quick ripple to the line.'],
      ['#toggle-liss-drift', 'Lets the phase move by itself, so that the figure turns on the screen.'],
      ['#toggle-liss-wheels', 'Shows the two turning wheels and the lines that make the figure.'],
      ['#variation-buttons', 'Other versions of this plate, with their own angles or proportions.', 'Versions of this plate'],
      ['#nfold-slider', 'How many equal parts the circle is divided into.'],
      ['#theta-slider', 'The angle at which the star lines leave the edge of a tile. It makes the stars flatter or sharper.'],
      ['#delta-slider', 'Starts the two lines at each edge a little apart, which makes a double line.'],
      ['#guide-opacity-slider', 'How clearly the construction lines show. At 0 only the finished lines are left.'],
      ['#speed-slider', 'How fast the steps are drawn when you press Animate.'],
      ['#toggle-strapwork', 'Draws the lines as wide bands that pass over and under each other.'],
      ['#toggle-dual', 'Shows the second tiling, made by joining the centres of neighbouring tiles.'],
      ['#toggle-instruments', 'Shows the compass and ruler at work during the steps.'],
      ['.ink-btn', 'The colour of the finished lines.', 'Colour of the ink'],
      ['.illum-btn', 'The colours that fill the shapes.', 'Colours'],
      ['.tile-btn', 'Shows the pattern once, or repeated side by side.', 'Repeat'],
      ['#persp-hl-slider', 'How high the horizon is. The horizon is always at the height of your eye.'],
      ['#persp-vp-slider', 'How far your eye is from the picture. A short distance gives a stronger effect of depth.'],
      ['#persp-tilt-slider', 'How far the view looks up or down, or how steep the slope is in the lesson on slopes.'],
      ['#toggle-persp-guides', 'Shows the lines that run to the vanishing points.'],
      ['#toggle-persp-drag', 'Lets you drag the horizon and the vanishing points on the drawing.']
    ];
    function ctlPageTips() {
      PAGE_TIPS.forEach(([sel, tip, name]) => {
        const el = document.querySelector(sel);
        if (!el || !el.parentNode || !el.closest) return;
        if (name) {
          // a group of buttons: the line of text above it, or a new line with its name
          const grid = sel[0] === '#' ? el : el.parentNode, before = grid.previousElementSibling;
          let head = before && !before.querySelector('input,select,button') && before.textContent.trim() ? before : null;
          const row = document.createElement('div');
          grid.parentNode.insertBefore(row, head || grid);
          if (!head) { head = document.createElement('div'); head.className = 'text-xs text-amber-100/80 mb-0.5'; const words = document.createElement('span'); words.textContent = name; head.appendChild(words); }
          row.append(head, grid);
          grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', name);
          ctlTip(row, tip, head.querySelector('h2, span') || head);
          return;
        }
        const label = el.closest('label');
        if (label) { ctlTip(label, tip, label.querySelector('span')); return; }
        const pair = el.closest('.range-pair'), row = (pair || el).parentNode;
        ctlTip(row, tip, row.querySelector('span, label'));
      });
    }
