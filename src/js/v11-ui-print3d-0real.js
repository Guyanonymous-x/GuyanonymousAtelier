    /**
     * ============================================================================
     * V11 3D PRINT, THE REAL SHAPES: when the drawing is itself a picture of something three-dimensional, the tab 3D print offers THAT shape
     *
     *   P3D_REAL[id of the generator] = {
     *     size      'Finished width (mm)': what the width of the panel means (with "(mm)" in it)
     *     wide      P => the width in mm that the drawing itself asks for, or null for 100. P = gxParams(id)
     *     kinds     [['id', 'Label'] ...]: the ways to make it, the best one to print first
     *     settings  [{ k, label, t, def, min, max, step, tip, adv, on }]: its own settings in mm. k begins with an own prefix; on: V => ... gets the values of the panel
     *     make      (P, V, width) -> data. No drawing on screen, no change of state. width: the largest horizontal measure of the print in mm.
     *               V: the values of the settings, and V.kind; V.tol: how far a flattened curve may lie from the true one, V.thin: the thinnest wall, both in mm
     *   }
     *   data = { W, D, H (mm, the box), volume (mm³), bodies: [{ name, col, mesh }], single: mesh, notes: [text | { text, kind: 'warn' } | size => either of them], none: 'why not', wall }
     *     mesh    { pts: [x, y, z ...] in whole thousandths of a mm, tri: [a, b, c ...] }: closed, standing on 0, not mirrored, normals outwards
     *     notes   as a function they get the factors of the output size { x, y, z } (1 = as made), for heights and thicknesses in the text
     *     wall    optional: the thinnest wall that was made, in mm
     *   Not needed, for shapes that take longer or are kept with their drawing (see v11-ui-print3d-7rope-3use.js):
     *     begin(P, V, width)      the same as make, in small pieces: { step(ms) -> data, or null when more is to do, part: 0 to 1, look() -> bodies on their way, or null }.
     *                             The tab shows them as they come, and stays usable. make then does all of it at once
     *     load(P, vals, kindKey)  when the tab is opened: may set the values of its own settings in vals; save(P, V) after each change
     *     params()                for a generator without gxParams: what P is
     *     soft: true              in a body: a finely rounded skin, drawn without lines along its edges
     *     data.show               bodies that only the picture shows, not the files
     *     data.shells: true       single, and each body, is a list of closed shells that run a hair into each other where they touch: slicers join these.
     *                             Only for things that cannot be cut exactly, and only when it was proved in OrcaSlicer and Bambu Studio
     *   A plate has its entry as P3D_REAL[id of the plate] with plate: true; P is then what the entry's params(number of the variation) gives, or { variation: number }.
     *
     *   P3D_SHEETS[id of the printable sheet] is the same for the sheets, and P = getPaperParams(sheet). The French and Spanish twins of a sheet have the same entry.
     *   More for all of them, mostly for sheets:
     *     size, kinds, settings   may also be functions of P: P => ...
     *     wide(P, V)              V: the settings of the tab, V.kind too. It may look at lists and boxes, not at sliders: the width follows when they change
     *     keep: true              the tab opens at exactly that size, also under 20 and over 180 mm (else it is kept between them). size may then be the measure of
     *                             one part, like 'Edge of a die (mm)': the framework measures the finished print itself
     *     span: [least, most]     mm, the limits of that size
     *     V.lang                  'en', 'fr' or 'es': the language of the sheet, for words that stand on the print (I18N.withLang(V.lang, () => ...))
     *     data.loose: true        the bodies lie apart on the bed, and each is a part of its own in the 3MF. Bodies that belong together (one part in two colours) have the
     *                             same number in part. single holds all parts as one list of closed shells; p3sSet in v11-ui-print3d-0shape.js makes all of this
     *
     *   P3D_WAYS[own name] is one more choice of "Shape" for EVERY flat drawing: ways to give it depth (v11-ui-print3d-8pieces.js, -8round.js). As above, but
     *     name     the words in the list "Shape". The list "How it is made" (kinds) stands under it
     *     settings(P, kind)            only the settings of that kind; without a kind all of them (a setting is for the kinds in its list by, see fpOwn)
     *     size, span, wide             may be functions too; size(P, V) and span(V) get the values of the panel, so that each kind has its own measure
     *     suits()                      optional: only offered for a drawing for which it is true. kinds may be a getter for the same reason
     *     make(P, V, width, ctx)       ctx.capture(opts) gives the drawing on screen. P is {}. A way that does not suit the drawing says why in none
     *
     * Here too: what both the flat drawing and the real shapes need: precision and thinnest wall (p3dLimits), the output size (p3dStretch, p3dSizeBox),
     * and the picture of any mesh with its hidden parts hidden (p3dRaster). Names that start with p3d belong to the tab 3D print.
     * ============================================================================
     */
    const P3D_REAL = {};
    const P3D_WAYS = {};     // ways to give any flat drawing depth, by their own name
    const P3D_SHEETS = {};   // the same for the printable sheets, by template id

    // tol: mm between a flattened curve and the true one; thin: mm, the usual thinnest wall
    const P3D_FINE = { normal: { tol: 0.02, thin: 0.8 }, fine: { tol: 0.005, thin: 0.4 }, extreme: { tol: 0.002, thin: 0.2 } };
    const P3D_MOST = 180;            // mm: a drawing that asks for more gets this width at first
    /**
     * What the drawing, plate or sheet on screen is as a real thing, or null: { R: its entry, key: its own name in the memory of the tab, sheet: the template or null,
     *   lang: the language of the sheet, params(): its settings }
     */
    let p3dAsked = null;       // a solid that another window asked for (the 3D viewer), only while the window is being opened
    function p3dThing() {
      if (p3dAsked) return p3dAsked;
      const { mode } = state;
      if (mode === 'generators') { const id = state.generators.activeId, R = P3D_REAL[id]; return R && !R.plate ? { R, key: id, sheet: null, lang: I18N.lang, params: () => (R.params ? R.params() : gxParams(id)) } : null; }
      if (mode === 'guided' || mode === 'practice') {
        const { id } = currentPattern() || {}, R = P3D_REAL[id], v = state.variationIndex;
        return R && R.plate ? { R, key: 'plate' + ':' + id, sheet: null, lang: I18N.lang, params: () => (R.params ? R.params(v) : { variation: v }) } : null;
      }
      if (mode === 'paper') { const sheet = currentTemplate(), id = p3dSheetId(sheet), R = P3D_SHEETS[id]; return R ? { R, key: 'sheet' + ':' + id, sheet, lang: sheet.lang || I18N.lang, params: () => getPaperParams(sheet) } : null; }
      return null;
    }
    const p3dSheetId = tpl => (tpl.lang ? tpl.id.replace(new RegExp(`-${tpl.lang}$`), '') : tpl.id);
    const p3dOf = (what, P) => (typeof what === 'function' ? what(P) : what);

    /**
     * What the finished print must keep to, turned back to the size before the output size box stretches it. scale: [x, y, z], 1 = as made
     *   { tol, xy: thinnest upright wall, z: thinnest plate or roof, all: thinnest wall for a shape that does not tell them apart, thin: as asked }
     */
    function p3dLimits(P, scale) {
      const lvl = P3D_FINE[P.fine] || P3D_FINE.normal, [x, y, z] = scale || [1, 1, 1], thin = +P.thin > 0 ? +P.thin : lvl.thin;
      return { tol: lvl.tol / Math.max(1, x, y, z), xy: thin / Math.min(x, y), z: thin / z, all: thin / Math.min(x, y, z), thin };
    }
    const p3dMm = v => I18N.num(+v.toFixed(2)), p3dPer = v => I18N.num(+(v * 100).toFixed(1)) + (I18N.lang === 'en' ? '%' : '\u00a0%');

    /* ======================== The size of the finished print ======================== */

    // A mesh stretched by [x, y, z], in ten-thousandths of a mm, or null when corners fall together or a triangle turns over
    function p3dStretch(mesh, scale) {
      if (scale.every(v => v === 1)) return mesh;
      const unit = 10 * P3D_UNIT, from = mesh.pts, tri = mesh.tri, k = scale.map(v => v * unit / (mesh.unit || P3D_UNIT)), pts = new Array(from.length), seen = new Set();
      for (let i = 0; i < from.length; i++) pts[i] = Math.round(from[i] * k[i % 3]);
      for (let i = 0; i < pts.length; i += 3) { const key = Math.fround(pts[i] / unit) + ' ' + Math.fround(pts[i + 1] / unit) + ' ' + Math.fround(pts[i + 2] / unit); if (seen.has(key)) return null; seen.add(key); }
      const cross = (list, t) => { const a = 3 * tri[t], b = 3 * tri[t + 1], c = 3 * tri[t + 2], ux = list[b] - list[a], uy = list[b + 1] - list[a + 1], uz = list[b + 2] - list[a + 2], vx = list[c] - list[a], vy = list[c + 1] - list[a + 1], vz = list[c + 2] - list[a + 2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
      for (let t = 0; t < tri.length; t += 3) { const m = cross(from, t), n = cross(pts, t); if (!(m[0] * n[0] / k[0] + m[1] * n[1] / k[1] + m[2] * n[2] / k[2] > 0)) return null; }
      return p3dClosed(pts, tri) ? { pts, tri, unit } : null;
    }
    // The box and the volume of a mesh, in mm
    function p3dFacts(mesh) {
      const { pts, tri } = mesh, unit = mesh.unit || P3D_UNIT, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; let sum = 0;
      for (let i = 0; i < pts.length; i++) { const a = i % 3, v = pts[i]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
      for (let t = 0; t < tri.length; t += 3) { const a = 3 * tri[t], b = 3 * tri[t + 1], c = 3 * tri[t + 2]; sum += ((pts[b] - pts[a]) * (pts[c + 1] - pts[a + 1]) - (pts[b + 1] - pts[a + 1]) * (pts[c] - pts[a])) * (pts[a + 2] + pts[b + 2] + pts[c + 2]); }
      return { W: (hi[0] - lo[0]) / unit, D: (hi[1] - lo[1]) / unit, H: (hi[2] - lo[2]) / unit, volume: sum / 6 / unit / unit / unit };
    }

    /**
     * The box "Output size": three numbers in mm that show the size of the finished print and can be typed in. api:
     *   size() -> [x, y, z] in mm as made (before stretching), or null    scale: [x, y, z], changed in place    keep: true, all three together
     *   change(axis, mm)   runs after a number was typed; axis -1 after "Back to 100%"
     * Gives { sync() }: shows the numbers of now
     */
    function p3dSizeBox(host, api) {
      const box = document.createElement('div'), names = [['X', 'Width X (mm)'], ['Y', 'Depth Y (mm)'], ['Z', 'Height Z (mm)']], id = 'p3d-size-' + (++CTL.count), head = 'Output size (mm)', both = 'Keep the proportions', reset = 'Back to 100%';
      box.className = 'space-y-2'; box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', id);
      box.innerHTML = `<div class="mb-0.5"><span class="ctl-name"><span id="${id}">${head}</span></span></div><div class="grid grid-cols-3 gap-1">${names.map(([axis, label]) => `<label class="block"><span class="font-mono-tech text-amber-300">${axis}</span><input type="number" class="w-full bg-stone-950 border border-amber-500/30 rounded px-1 text-right font-mono-tech text-amber-300" min="1" max="1000" step="0.01" aria-label="${label}"><span class="block text-right font-mono-tech"></span></label>`).join('')}</div><label class="flex items-center justify-between bg-stone-950/60 px-2 py-1 rounded border border-amber-500/20 cursor-pointer"><span>${both}</span><input type="checkbox" class="accent-amber-500 w-3.5 h-3.5"></label><button type="button" class="brass-btn w-full py-1 rounded text-[11px] font-mono-tech">${reset}</button>`;
      host.appendChild(box); ctlTip(box, 'Stretches the finished model, walls too, as in a slicer: X is the width, Y the depth, Z the height. The thinnest wall is still kept. A new finished width sets this back to 100%.', box.querySelector('.ctl-name'));
      const nums = [...box.querySelectorAll('input[type=number]')], keep = box.querySelector('input[type=checkbox]'), back = box.querySelector('button.brass-btn'), shares = nums.map(el => el.nextElementSibling);
      const sync = () => {
        const made = api.size(), { scale } = api; keep.checked = api.keep; back.disabled = scale.every(v => v === 1); back.style.opacity = back.disabled ? 0.45 : '';
        nums.forEach((el, i) => { el.disabled = !made; el.value = made ? (made[i] * scale[i]).toFixed(2) : ''; shares[i].textContent = p3dPer(scale[i]); });
      };
      nums.forEach((el, i) => el.addEventListener('change', () => {
        const made = api.size(); if (!made) return;
        const typed = parseFloat(el.value); if (!Number.isFinite(typed)) { sync(); return; }
        let goal = Math.max(1, Math.min(1000, typed)); const { scale } = api;
        if (api.keep) { const by = Math.min(goal / (made[i] * scale[i]), 1000 / Math.max(...made.map((v, j) => v * scale[j]))); goal = made[i] * scale[i] * by; for (let j = 0; j < 3; j++) scale[j] *= by; } else scale[i] = goal / made[i];
        sync(); api.change(i, goal);
      }));
      keep.addEventListener('change', () => { api.keep = keep.checked; });
      back.addEventListener('click', () => { api.scale.fill(1); sync(); api.change(-1); nums[0].focus(); });
      sync(); return { sync };
    }

    /* ======================== The picture of a mesh ======================== */

    // What stays the same for every view: corners round the middle, the direction and colour of every triangle, and the edges to draw
    function p3dLook(bodies, scale) {
      let nV = 0, nT = 0; bodies.forEach(({ mesh }) => { nV += mesh.pts.length; nT += mesh.tri.length; });
      const P = new Float32Array(nV), T = new Int32Array(nT), N = new Float32Array(nT), own = new Uint8Array(nT / 3), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], sharp = []; let v0 = 0, t0 = 0;
      const least = Math.cos(25 * DEG);
      bodies.forEach(({ mesh, soft }, no) => {
        const { pts, tri } = mesh, k = scale.map(v => v / (mesh.unit || P3D_UNIT)), V = pts.length / 3, ways = new Map();
        for (let i = 0; i < pts.length; i++) { const a = i % 3, v = pts[i] * k[a]; P[v0 + i] = v; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
        for (let t = 0; t < tri.length; t += 3) {
          const a = v0 + 3 * tri[t], b = v0 + 3 * tri[t + 1], c = v0 + 3 * tri[t + 2], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
          const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, len = Math.hypot(x, y, z) || 1, at = t0 + t; T[at] = a; T[at + 1] = b; T[at + 2] = c; N[at] = x / len; N[at + 1] = y / len; N[at + 2] = z / len; own[at / 3] = no;
          if (!soft) for (let j = 0; j < 3; j++) {
            const p = tri[t + j], q = tri[t + (j + 1) % 3], other = ways.get(q * V + p);
            if (other === undefined) { ways.set(p * V + q, at); continue; }
            ways.delete(q * V + p); if (N[at] * N[other] + N[at + 1] * N[other + 1] + N[at + 2] * N[other + 2] < least) sharp.push(v0 + 3 * p, v0 + 3 * q, at, other);
          }
        }
        v0 += pts.length; t0 += tri.length;
      });
      const mid = lo.map((v, i) => (v + hi[i]) / 2), size = lo.map((v, i) => hi[i] - v); for (let i = 0; i < nV; i++) P[i] -= mid[i % 3];
      return { P, T, N, own, sharp: Int32Array.from(sharp), size, cols: bodies.map(one => { const c = parseColour(one.col); return [c.r, c.g, c.b]; }) };
    }
    // How large the picture is in mm: the same for every turn, so that nothing jumps while it is dragged
    function p3dFrame(look, lift) { const wide = Math.hypot(look.size[0], look.size[1]), se = Math.abs(Math.sin(lift * DEG)), ce = Math.abs(Math.cos(lift * DEG)); return { w: wide, h: Math.max(wide * 0.2, wide * se + look.size[2] * ce) }; }
    /**
     * p3dRaster(look, W, H, k, turn, lift, line) -> bytes r, g, b, a of W x H pixels, clear where there is nothing
     * k: pixels in a mm; turn, lift in degrees as in p3dView, lift -90 (from straight below) to 90; line: how many pixels wide the edges are
     */
    function p3dRaster(look, W, H, k, turn, lift, line) {
      const { P, T, N, own, sharp, cols } = look, co = Math.cos(turn * DEG), si = Math.sin(turn * DEG), se = Math.sin(lift * DEG), ce = Math.cos(lift * DEG), nV = P.length / 3, X = new Float32Array(nV), Y = new Float32Array(nV), Z = new Float32Array(nV), deep = new Float32Array(W * H).fill(-1e9), who = new Int32Array(W * H), out = new Uint8ClampedArray(4 * W * H);
      for (let v = 0; v < nV; v++) { const x = P[3 * v], y = P[3 * v + 1], z = P[3 * v + 2], far = x * si + y * co; X[v] = W / 2 + (x * co - y * si) * k; Y[v] = H / 2 - (far * se + z * ce) * k; Z[v] = (z * se - far * ce) * k; }
      const front = t => N[t + 2] * se - (N[t] * si + N[t + 1] * co) * ce;       // above 0: it is turned to the eye
      for (let t = 0; t < T.length; t += 3) {
        const f = front(t); if (f <= 1e-6) continue;
        const a = T[t] / 3, b = T[t + 1] / 3, c = T[t + 2] / 3, xa = X[a], ya = Y[a], xb = X[b], yb = Y[b], xc = X[c], yc = Y[c], area = (xb - xa) * (yc - ya) - (yb - ya) * (xc - xa); if (area > -1e-9) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(xa, xb, xc) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(xa, xb, xc) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ya, yb, yc) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ya, yb, yc) - 0.5)); if (x0 > x1 || y0 > y1) continue;
        // the light comes from the upper left, over the shoulder of who looks
        const right = N[t] * co - N[t + 1] * si, up = (N[t] * si + N[t + 1] * co) * se + N[t + 2] * ce, light = 0.5 + 0.58 * Math.max(0, -0.46 * right + 0.55 * up + 0.7 * f) - 0.1 * Math.max(0, right * 0.7 - up * 0.5), col = cols[own[t / 3]], r = col[0] * light, g = col[1] * light, bl = col[2] * light;
        const gx = ((Z[b] - Z[a]) * (yc - ya) - (Z[c] - Z[a]) * (yb - ya)) / area, gy = ((Z[c] - Z[a]) * (xb - xa) - (Z[b] - Z[a]) * (xc - xa)) / area;
        for (let y = y0; y <= y1; y++) {
          // where this row of pixels runs through the triangle
          const yy = y + 0.5; let from = x0, to = x1;
          for (let e = 0; e < 3; e++) {
            const px = e === 0 ? xa : e === 1 ? xb : xc, py = e === 0 ? ya : e === 1 ? yb : yc, qx = e === 0 ? xb : e === 1 ? xc : xa, qy = e === 0 ? yb : e === 1 ? yc : ya, dy = qy - py;
            if (dy === 0) { if ((qx - px) * (yy - py) > 0) to = -1; continue; }
            const at = px + (qx - px) * (yy - py) / dy - 0.5; if (dy > 0) { const v = Math.ceil(at); if (v > from) from = v; } else { const v = Math.floor(at); if (v < to) to = v; }
          }
          let z = Z[a] + gx * (from + 0.5 - xa) + gy * (yy - ya), i = y * W + from;
          for (let x = from; x <= to; x++, i++, z += gx) if (z > deep[i]) { deep[i] = z; who[i] = t; const j = 4 * i; out[j] = r; out[j + 1] = g; out[j + 2] = bl; out[j + 3] = 255; }
        }
      }
      // the edges: a little darker, where nothing lies in front of them
      const slack = 0.8 + 0.004 * Math.hypot(W, H), same = (t, f) => t === f || (own[t / 3] === own[f / 3] && N[t] * N[f] + N[t + 1] * N[f + 1] + N[t + 2] * N[f + 2] > 0.9);
      for (let s = 0; s < sharp.length; s += 4) {
        const one = front(sharp[s + 2]), two = front(sharp[s + 3]); if (one <= 1e-6 && two <= 1e-6) continue;
        const a = sharp[s] / 3, b = sharp[s + 1] / 3, dx = X[b] - X[a], dy = Y[b] - Y[a], n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)))), flat = Math.abs(dx) > Math.abs(dy), rim = one <= 1e-6 || two <= 1e-6; if (n > 20000) continue;
        for (let m = 0; m <= n; m++) {
          const x = Math.floor(X[a] + dx * m / n), y = Math.floor(Y[a] + dy * m / n), z = Z[a] + (Z[b] - Z[a]) * m / n + slack;
          for (let w = 0; w < line; w++) {
            const px = flat ? x : x + w, py = flat ? y + w : y; if (px < 0 || py < 0 || px >= W || py >= H) continue;
            const i = py * W + px, j = 4 * i; if (z < deep[i]) continue;
            // well below what is seen there: only when that is the face of this edge itself, else edges under a thin layer would shine through
            if (z - slack + 0.4 < deep[i] && !same(who[i], sharp[s + 2]) && !same(who[i], sharp[s + 3])) continue;
            if (!out[j + 3]) { if (rim) { const col = cols[own[sharp[s + 2] / 3]]; out[j] = col[0] * 0.35; out[j + 1] = col[1] * 0.35; out[j + 2] = col[2] * 0.35; out[j + 3] = 255; } continue; }
            if (out[j + 3] === 254) continue;
            out[j] *= 0.5; out[j + 1] *= 0.5; out[j + 2] *= 0.5; out[j + 3] = 254;
          }
        }
      }
      return out;
    }
    // Draws it in the preview. quick: coarser, while it is dragged. Remembers how long it takes and draws only as fine as is quick enough
    function p3dPicture(ctx, look, turn, lift, quick) {
      const frame = p3dFrame(look, lift);
      ctx.show(frame.w, frame.h, (c, k, place) => {
        const dpr = Math.min(3, window.devicePixelRatio || 1), more = quick ? Math.min(1, look.pace || (look.T.length > 3e5 ? 0.4 : 0.6)) : dpr < 1.5 ? 2 : 1, W = Math.max(8, Math.round(place.w * more)), H = Math.max(8, Math.round(place.h * more)), from = Date.now();
        const bytes = p3dRaster(look, W, H, W / frame.w, turn, lift, Math.max(1, Math.round(more * dpr * 0.75))), off = document.createElement('canvas'); off.width = W; off.height = H; off.getContext('2d').putImageData(new ImageData(bytes, W, H), 0, 0);
        if (quick) { const took = Math.max(4, Date.now() - from); look.pace = Math.max(0.2, Math.min(1, more * Math.sqrt(30 / took))); }
        c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(off, place.x, place.y, place.w, place.h);
      }, { back: 'white' });
    }
