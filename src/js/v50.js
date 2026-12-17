    /**
     * V5.0: the Figure Studio button. It opens Paper & Templates filtered to the Figure drawing category.
     */
    function openFigureStudio() {
      state.paper.cat = FIGURE_CAT;
      state.paper.search = '';
      const search = document.getElementById('paper-search'); if (search) search.value = '';
      if (state.mode !== 'paper') setStudioMode('paper');
      const cur = TEMPLATES.find(t => t.id === state.paper.id);
      if (!cur || cur.cat !== FIGURE_CAT) selectTemplate(TEMPLATES.find(t => t.cat === FIGURE_CAT).id);
      else { renderPaperCatalog(); buildPaperControls(); updateHUD(); }
      syncFigureButton();
    }
    function syncFigureButton() {
      const fig = state.mode === 'paper' && state.paper.cat === FIGURE_CAT;
      document.getElementById('mode-figure-btn')?.classList.toggle('active', fig);
      if (state.mode === 'paper') document.getElementById('mode-paper-btn')?.classList.toggle('active', !fig);
      const pc = document.getElementById('paper-cat'); if (pc && pc.options.length && pc.value !== state.paper.cat) pc.value = state.paper.cat;
    }
    function wireV50() {
      document.getElementById('mode-figure-btn')?.addEventListener('click', openFigureStudio);
      document.getElementById('mode-paper-btn')?.addEventListener('click', () => { if (state.paper.cat === FIGURE_CAT) { state.paper.cat = 'all'; renderPaperCatalog(); } syncFigureButton(); });
      document.getElementById('paper-cat')?.addEventListener('change', syncFigureButton);
      ['mode-guided-btn', 'mode-perspective-btn', 'mode-generators-btn'].forEach(id => document.getElementById(id)?.addEventListener('click', syncFigureButton));
      document.addEventListener('keydown', e => { if (e.key === '5' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '') && !e.ctrlKey && !e.metaKey && !e.altKey) openFigureStudio(); });
    }

    /**
     * V5.0 (plans 2.7 and 4.8): turn the Platonic solids in 3D, with their duals, geodesic spheres and the globe.
     * Our own small renderer: back-face test, painter's order, hidden edges dashed.
     */
    const SOLID3D = [['tetra', 'Tetrahedron (fire)'], ['cube', 'Cube (earth)'], ['octa', 'Octahedron (air)'], ['dodeca', 'Dodecahedron (ether)'], ['icosa', 'Icosahedron (water)'],
      ['geo2', 'Geodesic sphere, frequency 2'], ['geo3', 'Geodesic sphere, frequency 3'], ['geo4', 'Geodesic sphere, frequency 4'], ['globe', 'Globe: latitude and longitude']];
    const SOLID_DUAL = { tetra: 'tetraD', cube: 'octa', octa: 'cube', dodeca: 'icosa', icosa: 'dodeca' };
    const PLATE_SOLID = { 'platonic-tetrahedron': 'tetra', 'platonic-cube-octa': 'cube', 'platonic-dodecahedron': 'dodeca', 'platonic-icosahedron': 'icosa', 'kepler-solids': 'cube' };
    const s3 = {
      sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len: a => Math.hypot(a[0], a[1], a[2])
    };
    const solidMeshCache = {};
    function solidMesh(key) {
      if (solidMeshCache[key]) return solidMeshCache[key];
      let V = [], F = [];
      const geo = /^geo(\d)$/.exec(key);
      if (geo) {
        const f = +geo[1], H = hullOf('icosa'), map = new Map();
        const add = p => { const l = s3.len(p), q = p.map(x => x / l), k = q.map(x => Math.round(x * 1e6)).join(','); if (!map.has(k)) { map.set(k, V.length); V.push(q); } return map.get(k); };
        H.faces.forEach(fc => {
          const [A, B, C] = fc.idx.map(i => H.V[i]), P = (i, j) => [0, 1, 2].map(d => A[d] + (B[d] - A[d]) * i / f + (C[d] - A[d]) * j / f);
          for (let i = 0; i < f; i++) for (let j = 0; j < f - i; j++) {
            F.push([add(P(i, j)), add(P(i + 1, j)), add(P(i, j + 1))]);
            if (i + j < f - 1) F.push([add(P(i + 1, j)), add(P(i + 1, j + 1)), add(P(i, j + 1))]);
          }
        });
      } else {
        const H = hullOf(key === 'tetraD' ? 'tetra' : key), sg = key === 'tetraD' ? -1 : 1, sc = sg / s3.len(H.V[0]);
        V = H.V.map(p => p.map(x => x * sc)); F = H.faces.map(fc => fc.idx.slice());
      }
      F = F.map(f => { const c = f.reduce((s, i) => [s[0] + V[i][0], s[1] + V[i][1], s[2] + V[i][2]], [0, 0, 0]); return s3.dot(s3.cross(s3.sub(V[f[1]], V[f[0]]), s3.sub(V[f[2]], V[f[0]])), c) < 0 ? f.slice().reverse() : f; });
      const E = new Map();
      F.forEach((f, fi) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], k = a < b ? a + ',' + b : b + ',' + a; if (!E.has(k)) E.set(k, { a, b, f: [] }); E.get(k).f.push(fi); }));
      const edges = [...E.values()], mid = e => s3.len(V[e.a].map((x, i) => (x + V[e.b][i]) / 2));
      return (solidMeshCache[key] = { V, F, E: edges, midR: mid(edges[0]) });
    }
    function draw3DSolid(c, W, H, o) {
      const D = 6, R = Math.min(W, H) * 0.36, cx = W / 2, cy = H / 2;
      const cyw = Math.cos(o.yaw), syw = Math.sin(o.yaw), cp = Math.cos(o.pitch), sp = Math.sin(o.pitch);
      const rot = p => { const x = p[0] * cyw + p[2] * syw, z = -p[0] * syw + p[2] * cyw; return [x, p[1] * cp - z * sp, p[1] * sp + z * cp]; };
      const proj = q => { const k = D / (D - q[2]); return [cx + q[0] * R * k, cy - q[1] * R * k]; };
      c.save(); c.fillStyle = '#f6ecd2'; c.fillRect(0, 0, W, H);
      c.lineCap = 'round'; c.lineJoin = 'round';
      const seg = (a, b, col, w, dash, alpha) => { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.globalAlpha = alpha == null ? 1 : alpha; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.globalAlpha = 1; };
      const silR = R * D / Math.sqrt(D * D - 1);
      if (o.sphere || o.key === 'globe') { c.setLineDash([4, 4]); c.strokeStyle = 'rgba(90,60,30,0.45)'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, silR, 0, TAU); c.stroke(); c.setLineDash([]); }
      if (o.key === 'globe') {
        const vis = q => q[2] > 1 / D, line = (fn, col, w) => {
          let prev = null;
          for (let i = 0; i <= 180; i++) { const q = rot(fn(i / 180)), s = proj(q); if (prev) { const v = vis(q) && vis(prev.q); if (v || o.hidden) seg(prev.s, s, col, v ? w : w * 0.6, v ? [] : [3, 4], v ? 1 : 0.45); } prev = { q, s }; }
        };
        for (let lat = -75; lat <= 75; lat += 15) { const f = lat * DEG; line(t => [Math.cos(f) * Math.cos(t * TAU), Math.sin(f), Math.cos(f) * Math.sin(t * TAU)], lat ? '#7a5230' : '#c0504d', lat ? 1 : 2); }
        for (let lon = 0; lon < 180; lon += 15) { const l = lon * DEG; line(t => { const a = t * TAU; return [Math.cos(a) * Math.cos(l), Math.sin(a), Math.cos(a) * Math.sin(l)]; }, lon ? '#7a5230' : '#c0504d', lon ? 1 : 2); }
        [23.44, -23.44, 66.56, -66.56].forEach(d => { const f = d * DEG; line(t => [Math.cos(f) * Math.cos(t * TAU), Math.sin(f), Math.cos(f) * Math.sin(t * TAU)], '#4f81bd', 1); });
        c.beginPath(); c.strokeStyle = '#7a5230'; c.lineWidth = 2; c.arc(cx, cy, silR, 0, TAU); c.stroke();
        const np = proj(rot([0, 1.18, 0])), sp2 = proj(rot([0, -1.18, 0])); seg(np, proj(rot([0, 1, 0])), '#3a2414', 2); seg(sp2, proj(rot([0, -1, 0])), '#3a2414', 2);
        c.fillStyle = '#3a2414'; c.font = '13px Georgia, serif'; c.textAlign = 'center'; c.fillText('N', np[0], np[1] - 6); c.fillText('S', sp2[0], sp2[1] + 15);
        c.restore(); return 'Red: the equator and the prime meridian. Blue: the tropics and polar circles.';
      }
      const drawMesh = (M, scale, col, fill) => {
        const Q = M.V.map(v => rot(v.map(x => x * scale))), S = Q.map(proj);
        const front = M.F.map(f => { const a = Q[f[0]]; return s3.dot(s3.cross(s3.sub(Q[f[1]], a), s3.sub(Q[f[2]], a)), s3.sub([0, 0, D], a)) > 0; });
        if (o.hidden) M.E.forEach(e => { if (!e.f.some(i => front[i])) seg(S[e.a], S[e.b], col, 1, [4, 4], 0.5); });
        if (fill) {
          const L = [-0.45, 0.6, 0.66], order = M.F.map((f, i) => i).filter(i => front[i]).sort((i, j) => M.F[i].reduce((s, k) => s + Q[k][2], 0) / M.F[i].length - M.F[j].reduce((s, k) => s + Q[k][2], 0) / M.F[j].length);
          order.forEach(i => {
            const f = M.F[i], a = Q[f[0]], n = s3.cross(s3.sub(Q[f[1]], a), s3.sub(Q[f[2]], a)), b = 0.55 + 0.45 * Math.max(0, s3.dot(n, L) / s3.len(n));
            c.fillStyle = `rgba(${Math.round(fill[0] * b)},${Math.round(fill[1] * b)},${Math.round(fill[2] * b)},${fill[3]})`;
            c.beginPath(); f.forEach((k, j) => (j ? c.lineTo(S[k][0], S[k][1]) : c.moveTo(S[k][0], S[k][1]))); c.closePath(); c.fill();
          });
        }
        M.E.forEach(e => { if (e.f.some(i => front[i])) seg(S[e.a], S[e.b], col, 2); });
        c.fillStyle = col; S.forEach((s, i) => { if (Q[i][2] > 0 || !o.hidden) { c.beginPath(); c.arc(s[0], s[1], 2.2, 0, TAU); c.fill(); } });
      };
      const M = solidMesh(o.key), dualKey = o.dual && SOLID_DUAL[o.key];
      drawMesh(M, 1, '#3a2414', o.shade ? [222, 184, 120, dualKey ? 0.55 : 0.82] : null);
      if (dualKey) { const Dm = solidMesh(dualKey); drawMesh(Dm, M.midR / Dm.midR, '#c0504d', null); }
      c.restore();
      const v = M.V.length, e = M.E.length, f = M.F.length;
      return `${v} vertices − ${e} edges + ${f} faces = ${v - e + f} (Euler).` + (dualKey ? ` The dual (red) swaps faces and vertices; their edges cross at right angles.` : '');
    }
    function open3DSolids(startKey) {
      const st = { key: startKey || PLATE_SOLID[(currentPattern() || {}).id] || 'icosa', yaw: 0.5, pitch: 0.35, dual: false, hidden: true, shade: true, spin: true, sphere: false };
      atelierDialog('Turn the solid in 3D', (body, close) => {
        body.parentElement.style.maxWidth = 'min(36rem,94vw)';
        body.innerHTML = `<div class="flex flex-wrap gap-2 items-center"><select class="rounded px-2 py-1 text-xs text-amber-950" style="background:#f6ecd2" aria-label="Solid">${SOLID3D.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
          <label class="text-xs flex items-center gap-1"><input type="checkbox" data-k="dual"> Dual</label><label class="text-xs flex items-center gap-1"><input type="checkbox" data-k="hidden"> Hidden edges</label>
          <label class="text-xs flex items-center gap-1"><input type="checkbox" data-k="shade"> Shaded faces</label><label class="text-xs flex items-center gap-1"><input type="checkbox" data-k="sphere"> Circumsphere</label>
          <label class="text-xs flex items-center gap-1"><input type="checkbox" data-k="spin"> Spin</label></div>
          <canvas tabindex="0" style="width:100%;aspect-ratio:1;border-radius:6px;touch-action:none;cursor:grab" aria-label="The solid in 3D. Drag, or use the arrow keys, to turn it."></canvas>
          <p class="text-xs text-amber-100/80" data-info></p>
          <div class="flex flex-wrap gap-2"><button type="button" class="brass-btn px-3 py-1 rounded text-xs" data-net>Print its net</button><button type="button" class="brass-btn px-3 py-1 rounded text-xs" data-png>Save PNG</button>
          <span class="text-[11px] text-amber-100/60 self-center">Drag or use the arrow keys to turn it.</span></div>`;
        const sel = body.querySelector('select'), cv = body.querySelector('canvas'), info = body.querySelector('[data-info]'), netBtn = body.querySelector('[data-net]');
        sel.value = st.key;
        body.querySelectorAll('input[data-k]').forEach(inp => { inp.checked = !!st[inp.dataset.k]; inp.addEventListener('change', () => { st[inp.dataset.k] = inp.checked; dirty = true; }); });
        const syncCtl = () => { const plat = !!SOLID_DUAL[st.key]; body.querySelector('input[data-k="dual"]').disabled = !plat; netBtn.style.display = plat ? '' : 'none'; };
        sel.addEventListener('change', () => { st.key = sel.value; syncCtl(); dirty = true; }); syncCtl();
        let dirty = true, drag = null, last = performance.now();
        const size = () => { const w = Math.round(cv.clientWidth * (window.devicePixelRatio || 1)); if (w && cv.width !== w) { cv.width = w; cv.height = w; dirty = true; } };
        cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
        cv.addEventListener('pointermove', e => { if (!drag) return; st.yaw += (e.clientX - drag.x) * 0.01; st.pitch = Math.max(-1.5, Math.min(1.5, st.pitch + (e.clientY - drag.y) * 0.01)); drag = { x: e.clientX, y: e.clientY }; dirty = true; });
        const up = () => { drag = null; cv.style.cursor = 'grab'; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (!d) return; e.preventDefault(); st.yaw += d[0]; st.pitch = Math.max(-1.5, Math.min(1.5, st.pitch + d[1])); dirty = true; });
        netBtn.addEventListener('click', () => {
          close();
          if (state.mode !== 'paper') setStudioMode('paper');
          const tpl = TEMPLATES.find(t => t.id === 'platonic-nets'); if (!tpl) return;
          if (state.paper.cat !== 'all' && state.paper.cat !== tpl.cat) state.paper.cat = 'all';
          setPaperParam(tpl, 'plat', st.key); selectTemplate(tpl.id); syncFigureButton();
        });
        body.querySelector('[data-png]').addEventListener('click', () => {
          cv.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `atelier-3d-${st.key}.png`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
        });
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; if (reduce) { st.spin = false; body.querySelector('input[data-k="spin"]').checked = false; }
        const frame = now => {
          if (!cv.isConnected) return;
          size();
          const dt = Math.min(0.1, (now - last) / 1000); last = now;
          if (st.spin && !drag) { st.yaw += dt * 0.5; dirty = true; }
          if (dirty && cv.width) { info.textContent = draw3DSolid(cv.getContext('2d'), cv.width, cv.height, st); dirty = false; }
          requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      });
    }
    function sync3DButton() {
      const b = document.getElementById('plate-3d-btn'); if (!b) return;
      const pat = typeof currentPattern === 'function' ? currentPattern() : null;
      b.style.display = pat && PLATE_SOLID[pat.id] ? '' : 'none';
    }
    function wire3D() {
      const bar = document.getElementById('plate-zoom-bar'); if (!bar || document.getElementById('plate-3d-btn')) return;
      const b = document.createElement('button');
      b.id = 'plate-3d-btn'; b.type = 'button'; b.className = 'brass-btn px-2 py-0.5 rounded font-mono-tech text-xs'; b.textContent = '3D';
      b.title = 'Turn this solid in 3D, with its dual, and print its net'; b.addEventListener('click', () => open3DSolids());
      bar.appendChild(b);
      const orig = rebuildGeometry;
      rebuildGeometry = function () { const r = orig.apply(this, arguments); sync3DButton(); return r; };
      sync3DButton();
    }
    /* ---------- stored lists: a "My lists" button by every list chooser; typed names stay out of share links ---------- */
    function wireLists() {
      const origMC = makeControl;
      makeControl = function (tpl, p, P) {
        const w = origMC(tpl, p, P);
        if (p.dyn) {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn px-2 py-0.5 rounded text-[11px] mt-1';
          b.textContent = p.dyn === 'names' ? 'My class lists…' : 'My word lists…';
          b.title = p.dyn === 'names' ? 'Type, save, load and choose class lists. They stay in this browser.' : 'Type, save, load and choose your own word and spelling lists.';
          b.addEventListener('click', () => openListsDialog(p.dyn, { kind: p.dyn, k: p.k }));
          w.appendChild(b);
        }
        if (tpl.id === 'seating-chart' && p.k === 'fill') {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn px-2 py-0.5 rounded text-[11px] mt-1';
          b.textContent = 'Save this desk order as a class list';
          b.title = 'Keeps who sits where, so another seating chart, name plates or labels can use the same order. A PDF of this chart also carries it.';
          b.addEventListener('click', () => saveSeatOrder(tpl));
          w.appendChild(b);
        }
        return w;
      };
      const origLP = linkPayload;
      linkPayload = function () {
        const o = origLP.apply(this, arguments);
        if (o && o.Pa) { o.Pa = JSON.parse(JSON.stringify(o.Pa)); Object.values(o.Pa.vals || {}).forEach(v => { if (v && typeof v === 'object') { delete v.nameText; delete v.teacher; } }); }
        return o;
      };
      refreshListOptions();
    }
    wireV50();
    wire3D();
    wireLists();
