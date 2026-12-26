    /**
     * V10: sheets and generators that became part of another one. Old share links, settings files, saved pages (the setup in
     * a PDF or SVG), favourites, notes and the last session still name the old ones: this turns them into the replacement,
     * with the settings that draw the same thing. A search for an old number or name finds the replacement (library.js).
     */
    const MERGED_SHEETS = {
      'weaving-draft': { n: 94, name: 'Weaving draft paper', to: 'weaving-draft-pattern', vals: v => Object.assign({ orient: 'landscape' }, v, { wdSheet: 'paper' }) },
      'loomis-heads': { n: 192, name: 'Loomis head proportion sheet', to: 'loomis-any-angle', vals: v => Object.assign({ view: 'both' }, v, { pitch: 0, steps: false, example: false, hidden: false }) },
      'snowflake-cut': { n: 235, name: 'Paper snowflake fold-and-cut template', to: 'paper-snowflake', vals: v => Object.assign({}, v, { sfMode: 'blank' }) }
    };
    // was: the old settings' place and what they were at first; vals: the new settings from them
    const MERGED_GENS = {
      'chladni-nodal': { code: 'G6', name: 'Chladni & Cymatic Nodal Figures', to: 'chladni-lab', key: 'chladni', was: { m: 3, n: 5, shape: 'square', sharpness: 0.08 },
        vals: v => ({ m: v.m, n: v.n, shape: v.shape === 'square' ? 'rect' : v.shape, mix: v.m === v.n ? 'plus' : 'minus', aspect: 1, view: 'bands', sharp: v.sharpness }) },
      'phyllotaxis': { code: 'G7', name: 'Phyllotaxis & Parastichies', to: 'phyllo-lab', key: 'phyllo', was: { count: 180, angleDeg: 137.508, spirals: true },
        vals: v => ({ count: v.count, angle: v.angleDeg, arms: v.spirals, surface: 'disc', size: 35 }) },
      'kaleidoscope': { code: 'G8', name: 'Kaleidoscope & Wallpaper', to: 'kaleido-studio', key: 'kaleido', was: { n: 8, mode: 'dihedral', complexity: 5, showLines: true },
        vals: v => ({ mode: v.mode, n: v.n, motif: 'classic', strokes: v.complexity, seed: 5, lines: v.showLines, colour: false, cell: 30 }) }
    };
    const mergedInto = id => (Object.hasOwn(MERGED_SHEETS, id) ? MERGED_SHEETS[id].to : id);
    const gxDefaults = id => { const P = {}; GX[id].params.forEach(p => { if (p.t !== 'presets') P[p.k] = p.def; }); return P; };

    // one sheet's own settings: { id, vals } under the old name, returned under the new
    function upgradeSheet(id, vals) {
      const M = Object.hasOwn(MERGED_SHEETS, id) ? MERGED_SHEETS[id] : null;
      return M ? { id: M.to, vals: keepOldLook(M.to, M.vals(vals || {})) } : { id, vals };
    }
    function upgradeGenerators(G) {
      if (!G || typeof G !== 'object') return;
      const ext = G.ext && typeof G.ext === 'object' ? G.ext : (G.ext = {});
      // V11: a generator that this version does not have (a file or link from a newer one): the one on screen stays
      if (G.activeId != null && !Object.hasOwn(MERGED_GENS, G.activeId) && !GENERATORS_LIST.some(g => g.id === G.activeId)) delete G.activeId;
      const same = (a, b) => Object.keys(b).every(k => a[k] === undefined || a[k] === b[k]);
      Object.keys(MERGED_GENS).forEach(id => {
        const M = MERGED_GENS[id], own = G[M.key], on = G.activeId === id;
        // the one on screen; or settings changed from the first ones, where the replacement's own were not
        if (on || (own && !same(own, M.was) && same(ext[M.to] || {}, gxDefaults(M.to)))) ext[M.to] = M.vals(Object.assign({}, M.was, own));
        if (on) G.activeId = M.to;
        delete G[M.key];
      });
      // settings that a generator got since: their first values, not whatever is on screen now
      Object.keys(ext).forEach(id => { if (GX[id] && ext[id] && typeof ext[id] === 'object') ext[id] = Object.assign(gxDefaults(id), ext[id]); });
      Object.keys(CLASSIC_ADV).forEach(id => { ext[id] = ctlFilled(CLASSIC_ADV[id], ext[id]); });
    }
    // the whole studio's settings (a settings file, a share link, a favourite, the last session)
    function upgradeSettings(data) {
      const st = data && data.state;
      if (!st || typeof st !== 'object') return data;
      upgradeGenerators(st.generators);
      st.adv = ctlFillAdv(st.adv);   // V11: advanced settings; from before, the standard ones
      st.fx = fxFill(st.fx);         // V11: effects; from before, all off
      const pp = st.paper;
      if (pp && typeof pp === 'object') {
        const vals = pp.vals && typeof pp.vals === 'object' ? pp.vals : {};
        Object.keys(MERGED_SHEETS).forEach(id => {
          const to = MERGED_SHEETS[id].to, on = pp.id === id;
          if (on || (vals[id] && !Object.keys(vals[to] || {}).length)) { vals[to] = upgradeSheet(id, vals[id]).vals; pp.vals = vals; }
          delete vals[id];
          if (on) pp.id = to;
        });
      }
      return data;
    }
    function upgradeFav(f) {
      if (f.kind === 'tpl' && Object.hasOwn(MERGED_SHEETS, f.ref)) { const u = upgradeSheet(f.ref, f.vals); return Object.assign({}, f, { v: 10, ref: u.id, vals: u.vals }); }
      const G = f.kind === 'generators' && f.snap && f.snap.state && f.snap.state.generators;
      if (G && Object.hasOwn(MERGED_GENS, G.activeId)) {
        const snap = upgradeSettings(JSON.parse(JSON.stringify(f.snap)));
        return Object.assign({}, f, { snap, label: GX[snap.state.generators.activeId].name });
      }
      if (f.kind === 'tpl' && !f.v) return Object.assign({}, f, { v: 10, vals: keepOldLook(f.ref, f.vals) }); // saved before V10
      return f;
    }
    // notes by sheet: moved to the replacement; where it has notes of its own, the old ones join its saved notes
    function upgradeNotes(notes, saved) {
      let changed = false;
      Object.keys(MERGED_SHEETS).forEach(id => {
        const M = MERGED_SHEETS[id];
        saved.forEach(s => { if (s && s.tpl === id) { s.tpl = M.to; changed = true; } });
        if (!notes[id]) return;
        changed = true;
        if (Object.keys(notes[M.to] || {}).length) saved.unshift({ id: 'n-old-' + M.n, tpl: M.to, name: M.name, saved: Date.now(), pages: notes[id] });
        else notes[M.to] = notes[id];
        delete notes[id];
      });
      return changed;
    }
