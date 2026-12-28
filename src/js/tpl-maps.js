    /**
     * V5.0: printable maps for K-8 (world, continents, countries, Canada and the US), all vector. Data: Natural Earth
     * (public domain), trimmed in mapdata.js; projections: d3-geo and d3-geo-projection (vendor-d3geo.js).
     * Default projections: Equal Earth for the world, continents and continent-wide countries; Robinson for other
     * countries; Lambert conformal conic for Canada, the US and single provinces, territories and states.
     */
    (() => {
      const CAT = 'Maps & geography';
      /**
       * English names on the English maps (Dave, 23 December 2026: "use English names on the maps", "not lac. LAKE."). The map data
       * keep the names of their source, many of them French; here "Lac Saint-Jean" becomes "Lake Saint-Jean", "Rivière du Lièvre"
       * "Lièvre River", "Réservoir Gouin" "Gouin Reservoir". The French pages keep the French names.
       */
      // i18n-skip-start
      const EN_FIXED = {
        'Québec': 'Quebec', 'Québec City': 'Quebec City', 'Montréal': 'Montreal', 'København': 'Copenhagen',
        "Lac-à-l'Eau-Claire": 'Clearwater Lake', 'Lac des Deux Montagnes': 'Lake of Two Mountains', 'Lac Memphrémagog': 'Lake Memphremagog', 'Lac Moeru': 'Lake Mweru',
        'R. des Outaouais': 'Ottawa River', 'La Grande Rivière': 'La Grande River', 'Grande Rivière': 'Grande River', 'La Belle Rivière': 'La Belle River', 'Grande Rivière de la Baleine': 'Great Whale River',
        'Petite rivière de la Baleine': 'Little Whale River', 'Rivière à la Baleine': 'Whale River', 'Rivière aux Feuilles': 'Leaf River', 'Rivière aux Mélèzes': 'Larch River', 'Mélèzes River': 'Larch River',
        'Bénoué River': 'Benue River', 'Sénégal River': 'Senegal River', 'Kadéï River': 'Kadei River', 'Nakanbé River': 'White Volta', 'River Hébert': 'Hébert River', 'River aux Sables': 'Sables River',
      };
      const EN_SIDE = { nord: 'North', sud: 'South', est: 'East', ouest: 'West', 'nord-est': 'Northeast', 'nord-ouest': 'Northwest', 'sud-est': 'Southeast', 'sud-ouest': 'Southwest' };
      function englishPlace(n) {
        if (EN_FIXED[n]) return EN_FIXED[n];
        const m = /^(?:(grande?|petite?)s? )?(lacs?|r[ée]servoirs?|r[ée]s\.|rivi[èe]re|ruisseau|lago)\s+(.+)$/i.exec(n); if (!m) return null;
        const size = !m[1] ? '' : /^g/i.test(m[1]) ? 'Grand ' : 'Little ', kind = m[2].toLowerCase(); let rest = m[3].replace(/^(?:du |des |de la |de l['’]|de |d['’]|aux? |à la |à l['’]|à )/, ''), side = '';
        const of = rest !== m[3]; rest = rest.replace(/(?:^| )((?:nord|sud)(?:-est|-ouest)?|est|ouest)$/i, (t, d) => { side = EN_SIDE[d.toLowerCase()]; return ''; });
        rest = [side, rest && rest[0].toUpperCase() + rest.slice(1)].filter(Boolean).join(' ');
        if (kind === 'lago') return 'Lake ' + rest;
        if (kind[0] === 'l') return kind === 'lacs' ? `${size}${rest} Lakes` : of ? `${size}${rest} Lake` : `${size}Lake ${rest}`;
        return size + rest + (kind === 'ruisseau' ? ' Creek' : kind[2] === 's' ? ' Reservoir' : ' River');
      }
      // i18n-skip-end
      I18N.addNames({ en: () => {
        const all = new Map(Object.keys(EN_FIXED).map(n => [n, EN_FIXED[n]]));
        ['lakes', 'rivers', 'cwl', 'cwr'].forEach(k => ((MAPDATA[k] || {}).f || []).forEach(f => { const n = f.p.n && englishPlace(f.p.n); if (n) all.set(f.p.n, n); })); return all;
      } });
      /** The name of a capital: Quebec City, not the province's name, on the English maps. */
      const capName = n => (n === 'Québec' && I18N.cur === 'en' ? EN_FIXED['Québec City'] : n);
      const KEYC = '#c0392b';
      const _cache = {};
      /** [west, south, east, north] of a list of rings in degrees. */
      const llBox = rs => { let a = 180, b = 90, c = -180, d = -90; rs.forEach(r => r.forEach(q => { if (q[0] < a) a = q[0]; if (q[0] > c) c = q[0]; if (q[1] < b) b = q[1]; if (q[1] > d) d = q[1]; })); return [a, b, c, d]; };
      function layer(key) {
        if (_cache[key]) return _cache[key];
        const L = MAPDATA[key], s = L.s;
        const dec = a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x / s, y / s]); } return o; };
        const ringArea = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a / 2; };
        const fs = L.f.map(f => {
          const rings = f.g.map(dec), bb = llBox(rings), x180 = bb[0] < -179.5 || bb[2] > 179.5;
          if (key === 'rivers' || key === 'cwr' || key === 'roads' || key === 'rail') return { type: 'Feature', p: f.p, x180, bb, geometry: { type: 'MultiLineString', coordinates: rings } };
          const polys = []; rings.forEach(r => { if (r.length < 4) return; if (ringArea(r) < 0 || !polys.length) polys.push([r]); else polys[polys.length - 1].push(r); });
          return { type: 'Feature', p: f.p, x180, bb, geometry: { type: 'MultiPolygon', coordinates: polys } };
        });
        return (_cache[key] = fs);
      }
      const coll = fs => ({ type: 'FeatureCollection', features: fs });
      const boxGeo = ([x0, y0, x1, y1]) => { const c = []; for (let i = 0; i <= 24; i++) { const t = i / 24; c.push([x0 + (x1 - x0) * t, y0], [x0 + (x1 - x0) * t, y1], [x0, y0 + (y1 - y0) * t], [x1, y0 + (y1 - y0) * t]); } return { type: 'MultiPoint', coordinates: c }; };
      /** The largest parts of a feature (so France fits without French Guiana, the US without Guam). */
      function mainParts(f, frac) {
        const d3 = window.d3, polys = f.geometry.coordinates.map(c => ({ c, a: d3.geoArea({ type: 'Polygon', coordinates: c }) }));
        const big = Math.max(...polys.map(p => p.a));
        return { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: polys.filter(p => p.a >= big * frac).map(p => p.c) } };
      }

      const PROJ = [['auto', 'Automatic (best for the view)'], ['equalearth', 'Equal Earth'], ['robinson', 'Robinson'], ['winkel', 'Winkel Tripel'], ['mercator', 'Mercator'], ['natural', 'Natural Earth'], ['mollweide', 'Mollweide'], ['plate', 'Equirectangular (plate carrée)'], ['globe', 'Globe (view from space)'], ['polar', 'Polar (azimuthal equal-area)'], ['lambert', 'Lambert conformal conic'], ['albers', 'Albers equal-area conic']];
      const PNAME = Object.fromEntries(PROJ);
      function mkProj(id, o) {
        const d3 = window.d3, lon = o.lon || 0, lat = o.lat || 0; let p;
        switch (id) {
          case 'robinson': p = d3.geoRobinson(); break; case 'winkel': p = d3.geoWinkel3(); break; case 'mercator': p = d3.geoMercator(); break;
          case 'natural': p = d3.geoNaturalEarth1(); break; case 'mollweide': p = d3.geoMollweide(); break; case 'plate': p = d3.geoEquirectangular(); break;
          case 'globe': p = d3.geoOrthographic().clipAngle(90); break; case 'polar': p = d3.geoAzimuthalEqualArea().clipAngle(160); break;
          case 'lambert': p = d3.geoConicConformal().parallels(o.par || [lat - 10, lat + 10]); break; case 'albers': p = d3.geoConicEqualArea().parallels(o.par || [lat - 10, lat + 10]); break;
          default: p = d3.geoEqualEarth();
        }
        if (id === 'globe') p.rotate([-lon, -lat]); else if (id === 'polar') p.rotate([-lon, lat < 0 ? 90 : -90]); else p.rotate([-lon, 0]);
        return p;
      }
      /** Run d3.geoPath into plain point lists (page millimetres), so the app's pen draws them as vectors. */
      function rings(proj, geo) {
        const out = []; let cur = null;
        const ctx = { moveTo(x, y) { cur = [[x, y]]; out.push(cur); }, lineTo(x, y) { if (cur) cur.push([x, y]); }, closePath() { if (cur) cur.closed = true; }, beginPath() {},
          arc(x, y, r) { const c = []; for (let k = 0; k <= 12; k++) { const t = k / 12 * 2 * Math.PI; c.push([x + r * Math.cos(t), y + r * Math.sin(t)]); } out.push(c); } };
        // the map data is dense enough to draw without d3's curve refinement (two to three times faster); the sphere, the
        // graticule and anything cut at the 180th meridian keep it, so the map's outline and cut edges stay curved
        const fast = (geo.p || geo.dense) && !geo.x180, pr = fast ? proj.precision() : 0, V = proj._ll;
        if (V && geo.bb && (geo.bb[0] > V[2] || geo.bb[2] < V[0] || geo.bb[1] > V[3] || geo.bb[3] < V[1])) return out; // wholly off the map
        if (pr) proj.precision(0);
        try { window.d3.geoPath(proj, ctx)(geo); } finally { if (pr) proj.precision(pr); }
        return out;
      }
      const visible = (proj, ll, id) => { if (id === 'globe') { const r = proj.rotate(); return window.d3.geoDistance(ll, [-r[0], -r[1]]) < Math.PI / 2 - 0.02; } const q = proj(ll); return q && isFinite(q[0]); };

      /* ---------- detailed coast and borders for Canada and the US (the a1 layer) ---------- */
      /** Every edge of the province and state rings, once each: coast (b = -1) or the border between features a and b. */
      function a1Net() {
        if (_cache.net) return _cache.net;
        const L = MAPDATA.a1, s = L.s, fs = layer('a1'), own = new Map();
        const raw = L.f.map(f => f.g.map(a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([x, y]); } return o; }));
        raw.forEach((rs, fi) => rs.forEach(r => r.forEach(([x, y]) => { const k = x + ',' + y; let st = own.get(k); if (!st) own.set(k, st = new Set()); st.add(fi); })));
        const segs = [];
        raw.forEach((rs, fi) => rs.forEach(r => {
          let cur = null;
          for (let i = 1; i < r.length; i++) {
            const s0 = own.get(r[i - 1][0] + ',' + r[i - 1][1]), s1 = own.get(r[i][0] + ',' + r[i][1]);
            let b = -1; if (s0.size > 1 && s1.size > 1) for (const j of s0) if (j !== fi && s1.has(j)) { b = j; break; }
            if (b >= 0 && b < fi) { cur = null; continue; } // the neighbour already has this edge
            if (!cur || cur.b !== b) { cur = { a: fi, b, c: [[r[i - 1][0] / s, r[i - 1][1] / s]] }; segs.push(cur); }
            cur.c.push([r[i][0] / s, r[i][1] / s]);
          }
        }));
        segs.forEach(sg => { sg.geo = { type: 'LineString', coordinates: sg.c, dense: true, bb: llBox([sg.c]) }; });
        return (_cache.net = { fs, segs, idx: new Map(fs.map((f, i) => [f, i])) });
      }
      /** Coast, the Canada-US border and (optionally) province and state borders, drawn once each from the detailed layer. */
      function drawA1Lines(g, P, v, net, sty) {
        const tset = new Set(), pres = new Set();
        v.targets.forEach(f => { const i = net.idx.get(f); if (i != null) { tset.add(i); pres.add(i); } });
        (v.others || []).forEach(f => { const i = net.idx.get(f); if (i != null) pres.add(i); });
        const ST = sty || { coast: { c: '#222222', w: 0.45, join: 'round' }, grey: { c: '#8a8a8a', w: 0.25, join: 'round' }, edge: { c: '#222222', w: 0.4, join: 'round' },
          inT: { c: '#333333', w: 0.3, dash: [1.6, 0.9], join: 'round' }, inO: { c: '#a0a0a0', w: 0.2, dash: [1.2, 0.8], join: 'round' } };
        const groups = {};
        net.segs.forEach(s => {
          if (!pres.has(s.a) && !(s.b >= 0 && pres.has(s.b))) return;
          const a = pres.has(s.a) ? s.a : s.b, b = pres.has(s.a) && s.b >= 0 && pres.has(s.b) ? s.b : -1, tg = tset.has(a) || (b >= 0 && tset.has(b));
          let st;
          if (b < 0) st = tset.has(a) ? 'coast' : 'grey';
          else if (net.fs[a].p.a3 !== net.fs[b].p.a3) st = tg ? 'coast' : 'grey';
          else if (v.single && tg) st = 'edge';
          else if (P.a1Borders === false || (!tg && !v.single)) return; // the other country's inner borders only on one-region maps
          else st = tg ? 'inT' : 'inO';
          (groups[st] = groups[st] || []).push(s.geo);
        });
        ['inO', 'grey', 'inT', 'edge', 'coast'].forEach(st => { if (!groups[st]) return; const rs = []; groups[st].forEach(l => rings(v.proj, l).forEach(r => rs.push(r))); if (rs.length) { g.polys(rs, ST[st]); v.ink.push({ rs, w: ST[st].w }); } });
      }

      /**
       * The longitudes and latitudes a flat map frame can show (with a margin), so features wholly outside it are not projected;
       * null (no skipping) when the frame takes in a pole or does not invert cleanly.
       */
      function viewLL(proj, R) {
        if (!proj.invert) return null; const m = 3, pts = [];
        for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([R[0] - m + (R[2] + 2 * m) * t, R[1] - m], [R[0] - m + (R[2] + 2 * m) * t, R[1] + R[3] + m], [R[0] - m, R[1] - m + (R[3] + 2 * m) * t], [R[0] + R[2] + m, R[1] - m + (R[3] + 2 * m) * t]); }
        let a = 180, b = 90, c = -180, d = -90;
        for (const q of pts) { const l = proj.invert(q); if (!l || !isFinite(l[0]) || !isFinite(l[1])) return null; const back = proj(l); if (!back || Math.hypot(back[0] - q[0], back[1] - q[1]) > 0.5) return null; a = Math.min(a, l[0]); c = Math.max(c, l[0]); b = Math.min(b, l[1]); d = Math.max(d, l[1]); }
        for (const pole of [[0, 90], [0, -90]]) { const q = proj(pole); if (q && isFinite(q[0]) && q[0] > R[0] - m && q[0] < R[0] + R[2] + m && q[1] > R[1] - m && q[1] < R[1] + R[3] + m) return null; }
        if (c - a > 300) return null; // wraps round the 180th meridian
        return [a - 1, b - 1, c + 1, d + 1];
      }
      /** The data credit under a map: the Atlas of Canada and USGS data appear only on the detailed Canada and US maps. */
      let detailDrawn = false, extraCredit = '';
      const credit = det => { const d = det || detailDrawn, x = extraCredit; detailDrawn = false; extraCredit = '';
        const b = d ? 'Map data: Natural Earth; USGS; Atlas of Canada, Natural Resources Canada. Contains information licensed under the Open Government Licence \u2013 Canada.' : 'Map data: Natural Earth (public domain).';
        return x ? b + ' ' + x : b; };
      /** Notices printed at 6 pt in the bottom right corner (data credit, licence notices), in the page's language.
       *  Each is wrapped to the width rather than shrunk; the lines stack upward from the foot. Returns how many lines it took.
       *  Spanish pages print a licence's official English wording, then a Spanish translation marked as made with AI (Dave's wish). */
      function footNotes(g, A, texts) {
        const lines = [], w = A.w - 45; // short of the left edge, so a wrapped line keeps clear of the scale bar there
        texts.forEach(t => {
          const words = TX(t).split(' '); let cur = '';
          words.forEach(wd => { const next = cur ? cur + ' ' + wd : wd; if (cur && pdfTextWidth(next) * PT6 / 1000 > w) { lines.push(cur); cur = wd; } else cur = next; });
          if (cur) lines.push(cur);
        });
        lines.forEach((ln, i) => g.text(I18N.mark(ln), A.x + A.w, A.y + A.h - 0.6 - (lines.length - 1 - i) * 2.5, { size: PT6, align: 'right', c: '#777777' }));
        return lines.length;
      }
      const STATCAN = 'Population and density adapted from Statistics Canada, Census of Population, 2021. This does not constitute an endorsement by Statistics Canada of this product.';
      /** Kilometres on the ground for one millimetre on the page, near the middle of a view. */
      function kmPerMm(v) {
        if (v.kpm) return v.kpm;
        const R = v.rect, p = v.proj, c = p.invert && p.invert([R[0] + R[2] / 2, R[1] + R[3] / 2]); let k = 0;
        if (c && isFinite(c[0])) { const a = p(c), b = p([c[0], c[1] + 0.1]); if (a && b) k = 11.132 / Math.hypot(b[0] - a[0], b[1] - a[1]); }
        return (v.kpm = k > 0 && isFinite(k) ? k : 0);
      }
      /** False for a detailed lake whose size on the page is surely under mm millimetres (skips projecting it). */
      const lakeBigEnough = (v, f, mm) => { const k = kmPerMm(v); return !(f.p.a != null && k > 0 && Math.sqrt(f.p.a) * 1.6 / k < mm); };

      /* ---------- text only in open space ---------- */
      const tracePath = (c, list) => { c.beginPath(); list.forEach(r => r.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); };
      /** As tracePath, for the half-millimetre masks: points closer than 0.3 mm to the last one kept are skipped. */
      const traceLo = (c, list) => { c.beginPath(); list.forEach(r => { const n = r.length; if (!n) return; let lx = r[0][0], ly = r[0][1]; c.moveTo(lx, ly);
        for (let i = 1; i < n; i++) { const x = r[i][0], y = r[i][1]; if (i < n - 1 && Math.abs(x - lx) < 0.3 && Math.abs(y - ly) < 0.3) continue; c.lineTo(x, y); lx = x; ly = y; } }); };
      /** A raster (2 cells a millimetre) with a summed-area table: clear(box) is true when no cell under the box is set. */
      function rasterMask(x0, y0, x1, y1, draw, on, kk) {
        const k = kk || 2, W = Math.max(1, Math.ceil((x1 - x0) * k)), H = Math.max(1, Math.ceil((y1 - y0) * k));
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext && cv.getContext('2d'); if (!c || !c.getImageData || !c.setTransform) return null;
        c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); c.fillStyle = '#000'; c.strokeStyle = '#000'; c.lineJoin = 'round'; c.lineCap = 'round'; draw(c);
        const d = c.getImageData(0, 0, W, H).data; if (!d || d.length < W * H * 4) return null;
        const S = new Float64Array((W + 1) * (H + 1));
        for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += on(d[(y * W + x) * 4 + 3]) ? 1 : 0; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + row; } }
        return { box: [x0, y0, x1, y1], clear(b) { const i0 = Math.floor((b[0] - x0) * k), j0 = Math.floor((b[1] - y0) * k), i1 = Math.ceil((b[0] + b[2] - x0) * k), j1 = Math.ceil((b[1] + b[3] - y0) * k); if (i0 < 0 || j0 < 0 || i1 > W || j1 > H) return false; return S[j1 * (W + 1) + i1] - S[j0 * (W + 1) + i1] - S[j1 * (W + 1) + i0] + S[j0 * (W + 1) + i0] === 0; } };
      }
      /** Every line drawn in a view, widened by half a millimetre each side, plus any boxes in extra. */
      /** Clears every lake (each one on its own, its islands kept) from a mask being drawn. */
      function clearLakes(c, v) { c.globalCompositeOperation = 'destination-out'; (v.lakeSets || [v.lakeRings]).forEach(rs => { traceLo(c, rs); c.fill('evenodd'); }); c.globalCompositeOperation = 'source-over'; }
      function inkSpace(v, extra, hard, skip, fine, win) { const R = win || v.rect; return rasterMask(R[0], R[1], R[0] + R[2], R[1] + R[3], c => { (v.ink || []).forEach(({ rs, w, soft, river }) => { if (skip && skip.includes(rs) || (hard === 'rivers' ? river || soft : hard && soft)) return; c.lineWidth = w + (fine ? 0.7 : 1.1); traceLo(c, rs); c.stroke(); });
        // a filled lake hides whatever was drawn under it (borders through the Great Lakes): clear it, then keep only its shore
        if (v.lakeRings && v.lakeRings.length) { clearLakes(c, v); if (skip) { c.globalCompositeOperation = 'destination-out'; c.lineWidth = 3.4; skip.forEach(rs => { traceLo(c, rs); c.stroke(); }); c.globalCompositeOperation = 'source-over'; } /* the lake's own shore, also where a coast or a border runs along it */ c.lineWidth = fine ? 0.7 : 1.4; (v.lakeSets || [v.lakeRings]).forEach(rs => { if (skip && skip.includes(rs) || (hard && rs.soft)) return; traceLo(c, rs); c.stroke(); }); } (extra || []).forEach(b => c.fillRect(b[0], b[1], b[2], b[3])); }, a => a > 20, fine ? 4 : 2); }
      /** Inside a region (and out of its holes): set cells are the outside. */
      function regionFit(R, rs, holes, kk) {
        const b = bboxOf(rs), x0 = Math.max(R[0], b[0]), y0 = Math.max(R[1], b[1]), x1 = Math.min(R[0] + R[2], b[2]), y1 = Math.min(R[1] + R[3], b[3]); if (x1 - x0 < 1 || y1 - y0 < 1) return null;
        return rasterMask(x0, y0, x1, y1, c => { traceLo(c, rs); c.fill('evenodd'); if (holes && holes.length) { c.globalCompositeOperation = 'destination-out'; traceLo(c, holes); c.fill(); } }, a => a <= 127, kk);
      }
      /** The inside of a lake drawn in two halves, the seam between them closed. */
      function wholeFit(R, rs, parts) {
        const b = bboxOf(rs), x0 = Math.max(R[0], b[0]), y0 = Math.max(R[1], b[1]), x1 = Math.min(R[0] + R[2], b[2]), y1 = Math.min(R[1] + R[3], b[3]); if (x1 - x0 < 1 || y1 - y0 < 1) return null;
        return rasterMask(x0, y0, x1, y1, c => parts.forEach(p => { traceLo(c, p); c.fill('evenodd'); c.lineWidth = 0.6; c.stroke(); }), a => a <= 127, 4);
      }
      const hits = (used, b) => used.some(u => b[0] < u[0] + u[2] && b[0] + b[2] > u[0] && b[1] < u[1] + u[3] && b[1] + b[3] > u[1]);
      /** The open spot nearest q for a w x h box: inside the frame R, no ink under it (S), clear of used, inside region M when given, within maxD mm. */
      function openSpot(S, M, R, q, w, h, used, maxD, ok) {
        const lim = maxD == null ? 1e9 : maxD;
        const x0 = Math.max(R[0], M ? M.box[0] : -1e9, q[0] - lim - w), y0 = Math.max(R[1], M ? M.box[1] : -1e9, q[1] - lim - h), x1 = Math.min(R[0] + R[2], M ? M.box[2] : 1e9, q[0] + lim + w), y1 = Math.min(R[1] + R[3], M ? M.box[3] : 1e9, q[1] + lim + h);
        let best = null, bd = lim * lim; const st = Math.max(0.5, Math.min(1.2, (x1 - x0) / 300));
        for (let y = y0; y + h <= y1; y += st) for (let x = x0; x + w <= x1; x += st) {
          const dx = x + w / 2 - q[0], dy = y + h / 2 - q[1], dd = dx * dx + dy * dy; if (dd >= bd) continue;
          const b = [x, y, w, h]; if ((!S || S.clear(b)) && (!M || M.clear(b)) && !hits(used, b) && (!ok || ok(b))) { bd = dd; best = b; }
        }
        return best;
      }
      /** A region's name in open space inside it, shrinking it and then trying the next name (its code); false when nothing fits. */
      // which drawn region each spot belongs to (2 cells a millimetre): 0 none, -1 an edge, else 1 + its index
      const idsOf = v => {
        if (v.ids !== undefined) return v.ids; const R = v.rect, k = 2, W = Math.ceil(R[2] * k), H = Math.ceil(R[3] * k), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const c = cv.getContext && cv.getContext('2d'); if (!c || !c.getImageData || !c.setTransform) return (v.ids = null);
        c.setTransform(k, 0, 0, k, -R[0] * k, -R[1] * k); (v.drawnT || []).forEach((d, i) => { c.fillStyle = `rgb(${i + 1},0,0)`; traceLo(c, d.r); c.fill('evenodd'); }); if (v.lakeRings && v.lakeRings.length) clearLakes(c, v); // lakes are open water, not the province
        const dd = c.getImageData(0, 0, W, H).data; if (!dd || dd.length < W * H * 4) return (v.ids = null);
        const a = new Int16Array(W * H); for (let i = 0; i < W * H; i++) a[i] = dd[i * 4 + 3] >= 250 ? dd[i * 4] : dd[i * 4 + 3] > 0 ? -1 : 0;
        return (v.ids = { at(x, y) { const i = Math.floor((x - R[0]) * k), j = Math.floor((y - R[1]) * k); return i < 0 || j < 0 || i >= W || j >= H ? 0 : a[j * W + i]; } });
      };
      const along = (a, e, f) => { const L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.max(2, Math.ceil(L / 0.5)); for (let k = 0; k <= n; k++) if (f([a[0] + (e[0] - a[0]) * k / n, a[1] + (e[1] - a[1]) * k / n], k / n)) return true; return false; };
      const boxEnd = (a, b) => [Math.max(b[0], Math.min(a[0], b[0] + b[2])), Math.max(b[1], Math.min(a[1], b[1] + b[3]))];
      /** True when the line a-e passes through no drawn region except a's own (a few edge cells allowed). */
      const leadOk = (ids, a, e, ownMax) => { if (!ids) return true; const own = ids.at(a[0], a[1]); let bad = 0, mine = 0, lim = ownMax == null ? 1e9 : ownMax * 2; return !along(a, e, q => { const t = ids.at(q[0], q[1]); return (t > 0 && t !== own && ++bad > 2) || (t === own && ++mine > lim); }); };
      /** Where a leader from box edge e towards a starts: just inside a's region. */
      const leadStart = (ids, a, e) => { if (!ids) return a; const own = ids.at(a[0], a[1]); if (own <= 0) return a; let hit = null; along(e, a, (q, t) => { if (ids.at(q[0], q[1]) === own) { hit = t; return true; } return false; }); if (hit == null) return a; const L = Math.max(1e-6, Math.hypot(a[0] - e[0], a[1] - e[1])), t2 = Math.min(1, hit + 2 / L); return [e[0] + (a[0] - e[0]) * t2, e[1] + (a[1] - e[1]) * t2]; };
      /** A name split over two lines at the space nearest its middle. */
      // the name is translated first, so the break falls in the French or Spanish name
      const twoLines = t0 => { const t = TX(t0); const sp = [...t.matchAll(/[ -](?=.)/g)].map(m => m.index); if (!sp.length) return null; /* at a space, or after a hyphen (Virginie-/Occidentale) */ const k = sp.reduce((x, y) => Math.abs(y - t.length / 2) < Math.abs(x - t.length / 2) ? y : x); return [I18N.mark(t.slice(0, t[k] === '-' ? k + 1 : k)), I18N.mark(t.slice(k + 1))]; };
      /**
       * A region's name in open space inside it: on one line, then on two, shrinking down to 60 per cent; when it still
       * does not fit (and o.outside), just outside the region in open space with a short leader line into it. False when nowhere.
       */
      function labelIn(g, v, d, q, names, s0, used, style, o) {
        o = o || {}; const M = d.fit !== undefined && d.fitOf === v ? d.fit : (d.fitOf = v, d.fit = regionFit(v.rect, d.r, v.lakeRings)), minS = floorOf(s0), st = Object.assign({ align: 'center', base: 'middle', c: '#222222' }, style), wide = st.bold && o.must ? 1.08 : 1; // bold letters are wider than the measured ones
        const put = (ls, s, b, halo) => { used.push(b); const lh = s * 1.05; ls.forEach((l, i) => g.text(l, b[0] + b[2] / 2, b[1] + lh * (i + 0.5), Object.assign({ size: s }, st, halo ? { halo: st.haloC || HALO } : {}))); };
        const forms = txt => [[txt]].concat(twoLines(txt) ? [twoLines(txt)] : []);
        for (const txt of names) {
          if (!txt) continue;
          // open space; then space that only thin streams cross; then (a region's name before a river) space across rivers
          // (a province or state, o.must: at each size over the rivers too, before a smaller size is tried)
          const spaces = [v.space, hardSpace(v)].concat(v.hasRivers || (o.must && (v.ink || []).some(i => i.river)) ? [lakeSpace(v)] : []).filter(S => S || S === v.space), all = sizes(s0, minS);
          for (const [S, s] of o.must ? all.flatMap(z => spaces.map(S => [S, z])) : spaces.flatMap(S => all.map(z => [S, z]))) for (const ls of forms(txt)) {
            const w = Math.max(...ls.map(l => g.textWidth(l, s))) * wide + 0.6, h = s * 1.05 * ls.length; let b;
            if (M) b = openSpot(S, M, v.rect, q, w, h, used);
            else { const bb = bboxOf(d.r); b = w <= (bb[2] - bb[0]) * 1.1 && h <= (bb[3] - bb[1]) ? [q[0] - w / 2, q[1] - h / 2, w, h] : null; }
            if (b) { put(ls, s, b, S !== v.space); return true; }
          }
          if (o.outside && M) {
            const ids = idsOf(v), s1 = Math.max(minS, Math.min(s0, PT6), s0 * 0.8);
            for (const [s, reach] of o.must ? [[s0, 18], [s1, 22], [(s1 + PT6) / 2, 26], [PT6, 34]] : [[s1, 22]]) for (const ls of forms(txt)) {
              const w = Math.max(...ls.map(l => g.textWidth(l, s))) * wide + 0.6, h = s * 1.05 * ls.length;
              const b = openSpot(v.space, null, v.rect, q, w, h, used, reach, bx => leadOk(ids, q, boxEnd(q, bx)));
              if (!b) continue;
              const e = boxEnd(q, b), a = leadStart(ids, q, e); g.line(a[0], a[1], e[0], e[1], { c: '#666666', w: 0.18 }); put(ls, s, b); return true;
            }
          }
        }
        if (o.must) for (const txt of names) for (const ls of txt ? forms(txt).reverse() : []) {
          const s = minS + 2e-6, w = Math.max(...ls.map(l => g.textWidth(l, s))) * wide + 0.4, h = s * 1.05 * ls.length, ids = idsOf(v), own = ids ? ids.at(q[0], q[1]) : 0;
          const b = openSpot(null, null, v.rect, q, w, h, used, 9, bx => { if (!ids || own <= 0) return true; let n = 0; for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const fy of [0.2, 0.8]) if (ids.at(bx[0] + w * fx, bx[1] + h * fy) === own) n++; return n >= 5; });
          if (b) { put(ls, s, b, true); return 'over'; }
        }
        return false;
      }
      /** Work out the open space of each view (insets block the main map) once everything is drawn. */
      function prepSpace(views, extra) { const ins = views.filter(v => v.inset).map(v => [v.rect[0] - 0.5, v.rect[1] - 0.5, v.rect[2] + 1, v.rect[3] + 1]); views.forEach(v => { v.spaceExtra = (v.inset ? [] : ins).concat(extra || []); v.space = inkSpace(v, v.spaceExtra); v.spaceHard = undefined; v.spaceLake = undefined; }); }
      /** Where water names may go: open space, or on a dense river map (v.labelHard) open space that may cross the thin streams. */
      const nameSpace = v => (v.labelHard && hardSpace(v)) || v.space;
      /** For a lake's name inside it: the rivers drawn across the lake do not count (the name gets a halo). */
      // lake names: a finer mask (4 cells a millimetre) and a third of a millimetre clear of the shore, so a name that fits in the water goes there
      const lakeSpace = v => v.spaceLake !== undefined ? v.spaceLake : (v.spaceLake = inkSpace(v, v.spaceExtra || [], 'rivers', null, true));
      const HALO = 'rgba(255,255,255,0.9)';
      // map names shrink to fit as far as 6 pt (2.12 mm), never smaller; a name that starts below 6 pt keeps its size
      const PT6 = 6 * 25.4 / 72, floorOf = s0 => Math.min(s0, PT6) - 1e-6;
      // lake and river names may shrink further, to 4 pt, and a lake name goes on its lake whenever it fits there (Dave, 16 December 2026: "5pt is fine", "they can go smaller than that", "if they can fit, they should go on the lake itself")
      const PTW = 4 * 25.4 / 72, floorW = s0 => Math.min(s0, PTW) - 1e-6;
      // Dave, 23 December 2026: lake names in the lakes where they fit, "smaller fonts, down to 6pt"; river names "much smaller" than the province names. So lake names run from 7 pt down to 6 pt
      // and river names from 5 pt down to 4 pt, whatever the label size for the provinces, states and countries is
      // capitals 8 pt and provinces and states 11 pt ("the city/capital names should be smaller....8pt", "state/province names should be 11pt"), smaller only where there is no room
      const LAKE_MAX = 7 * 25.4 / 72, RIVER_MAX = 5 * 25.4 / 72, RIVER_MIN = 4 * 25.4 / 72, CAP_PT = 8 * 25.4 / 72, CAP_MIN = 5 * 25.4 / 72; // "city names can be smaller too, so they can fit by the city itself": down to 5 pt beside the city before a line leads the name away
      // sizes to try: down by a tenth at a time, the last one exactly at the floor
      const sizes = (s0, lo) => { const a = []; for (let s = s0; s >= lo; s *= 0.9) a.push(s); if (!a.length || a[a.length - 1] > lo + 0.02) a.push(lo + 1e-6); return a; };
      /** Open space that ignores the thin river lines (a name may cross a river when nothing else is free). */
      const hardSpace = v => v.spaceHard !== undefined ? v.spaceHard : (v.spaceHard = (v.ink || []).some(i => i.soft) ? inkSpace(v, v.spaceExtra || [], true) : null);

      const PAL = {
        pastel: ['#f6c8b0', '#f9e3a1', '#c9e4b4', '#b9d8ef', '#d8c6ea', '#f2bfd4', '#cfe8e2'],
        bright: ['#f4a259', '#f6d743', '#8fcf6b', '#5fb0e5', '#b28ce0', '#ef7aa5', '#5fd0b8'],
        safe: ['#f3c56b', '#9ccdf0', '#7fc9ad', '#f2eb9a', '#7fb2d9', '#ec9f73', '#e0a9c9'],
        grey: ['#e6e6e6', '#cccccc', '#b5b5b5', '#dadada', '#c2c2c2', '#f0f0f0', '#a8a8a8'],
      };
      const OCEAN = '#cfe5f5', LAND = '#e4edcc', WATERLINE = '#5b9bd5';
      /** Colours for provinces and states so neighbours differ (they share border points exactly). */
      function a1Colours(fs) {
        const own = new Map(); fs.forEach((f, i) => f.geometry.coordinates.forEach(pl => pl.forEach(r => r.forEach(([x, y]) => { const k = Math.round(x * 200) + ',' + Math.round(y * 200), s = own.get(k) || new Set(); s.add(i); own.set(k, s); }))));
        const nb = fs.map(() => new Set()); own.forEach(s => { if (s.size > 1) s.forEach(i => s.forEach(j => { if (i !== j) nb[i].add(j); })); });
        const col = new Array(fs.length).fill(-1); fs.map((f, i) => i).sort((a, b) => nb[b].size - nb[a].size).forEach(i => { for (let c = 0; c < 7; c++) if (![...nb[i]].some(j => col[j] === c)) { col[i] = c; break; } if (col[i] < 0) col[i] = 0; });
        return col;
      }

      /* ---------- shared settings ---------- */
      const HEAD = [pText('mapTitle', 'Title (blank = automatic)', ''), pBool('nameLine', 'Name and date line', true), pBool('showProj', 'Print the projection name', true)];
      const STYLE = [pSel('mapStyle', 'Style', 'outline', [['outline', 'Outline (for colouring in)'], ['political', 'Political (coloured)'], ['physical', 'Land and water']]),
        pSel('palette', 'Colours (political style)', 'pastel', [['pastel', 'Pastel'], ['bright', 'Bright'], ['safe', 'Colour-blind safe'], ['grey', 'Greyscale']]),
        pSel('labels', 'Labels', 'names', [['none', 'None'], ['names', 'Names'], ['codes', 'Codes (CAN, ON …)'], ['numbers', 'Numbers with a numbered list']]),
        pLen('labSize', 'Label size', 2.6, 1.8, 8, 0.1), pBool('a1Borders', 'Province and state borders (Canada and the US)', true), pSel('caps', 'Capitals​', 'national', [['none', 'None'], ['national', 'National'], ['all', 'National, provincial and state']]), pBool('capLabels', 'Name the capitals', false),
        pBool('lakes', 'Large lakes', true), pBool('lakeNames', 'Name the large lakes', true), pBool('rivers', 'Major rivers', false), Object.assign(pBool('riverNames', 'Name the rivers', false), { on: P => P.rivers }), pBool('grat', 'Latitude and longitude lines', false), pSel('gratStep', 'Line spacing', '30', [['10', '10°'], ['15', '15°'], ['30', '30°']]),
        pSel('scaleBar', 'Scale bar', 'auto', [['auto', 'Automatic'], ['off', 'Off'], ['km', 'Kilometres'], ['mi', 'Miles'], ['both', 'Kilometres and miles']]), pBool('north', 'North arrow (when there are no latitude lines)', true), pBool('legend', 'Legend', true)];

      // the title is translated whole, before "(answer key)" is added: in pieces, "Capitals" would come out as capital letters
      const keyTitle = (title, key) => (key ? I18N.mark(TX(title) + ' ' + TX('(answer key)')) : title);
      function header(g, P, A, title, sub) {
        let y = A.y;
        if (P.nameLine) { g.text('Name:', A.x, y + 4, { size: 3, bold: true, c: P.textCol }); g.line(A.x + 12, y + 4.6, A.x + A.w * 0.6, y + 4.6, { c: P.ink, w: 0.2 }); g.text('Date:', A.x + A.w * 0.65, y + 4, { size: 3, bold: true, c: P.textCol }); g.line(A.x + A.w * 0.65 + 11, y + 4.6, A.x + A.w, y + 4.6, { c: P.ink, w: 0.2 }); y += 7; }
        g.text(title, A.x + A.w / 2, y + 6, { size: 5.6, bold: true, align: 'center', c: P.textCol }); y += 8.5;
        if (sub) { g.text(sub, A.x + A.w / 2, y + 3, { size: 2.9, italic: true, align: 'center', c: '#555555' }); y += 5; }
        return y + 1;
      }
      function star(g, x, y, r, fill) { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); } g.poly(pts, { c: '#222222', w: 0.25 }, true, fill || '#222222'); }
      function provCap(g, x, y, r) { g.circle(x, y, r, { c: '#222222', w: 0.35 }, '#ffffff'); g.circle(x, y, r * 0.38, { c: '#222222', w: 0.1 }, '#222222'); }
      function niceLen(v) { const e = Math.pow(10, Math.floor(Math.log10(v))), m = v / e; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * e; }
      function scaleBar(g, P, proj, F, x, y, maxW) {
        const inv = proj.invert && proj.invert([F.x + F.w / 2, F.y + F.h / 2]); if (!inv || !isFinite(inv[0])) return 0;
        const la = Math.max(-88, Math.min(88, inv[1])), a = proj([inv[0], la]), b = proj([inv[0], la + (la > 0 ? -0.9 : 0.9)]); if (!a || !b) return 0;
        const mmPerKm = Math.hypot(b[0] - a[0], b[1] - a[1]) / 100.07; if (!(mmPerKm > 1e-6) || !isFinite(mmPerKm)) return 0;
        const units = P.scaleBar === 'both' ? ['km', 'mi'] : [P.scaleBar === 'mi' ? 'mi' : 'km'];
        let h = 0;
        units.forEach(u => {
          const per = u === 'km' ? mmPerKm : mmPerKm * 1.609344, L = niceLen(Math.min(maxW, 40) / per), w = L * per, yy = y + h;
          for (let i = 0; i < 4; i++) g.rect(x + i * w / 4, yy, w / 4, 1.6, { c: '#222222', w: 0.2 }, i % 2 ? '#ffffff' : '#222222');
          [0, L / 2, L].forEach((v, i) => g.text(String(+v.toFixed(3)), x + i * w / 2, yy + 4.6, { size: 2.4, align: 'center', c: P.textCol }));
          g.text(u, x + w + 2, yy + 1.6, { size: 2.6, c: P.textCol }); h += 7;
        });
        return h;
      }
      function northArrow(g, proj, F, col) {
        col = col || '#222222';
        const x = F.x + F.w - 8, y = F.y + 12, mx = F.x + F.w / 2, my = F.y + F.h / 2, inv = proj.invert && proj.invert([mx, my]); if (!inv || !isFinite(inv[0])) return;
        const q = proj([inv[0], Math.min(89, inv[1] + 0.5)]); if (!q) return; const a = Math.atan2(q[1] - my, q[0] - mx), c = Math.cos(a), s = Math.sin(a), L = 7;
        g.poly([[x + c * L / 2, y + s * L / 2], [x - c * L / 2 - s * 1.6, y - s * L / 2 + c * 1.6], [x - c * L / 4, y - s * L / 4], [x - c * L / 2 + s * 1.6, y - s * L / 2 - c * 1.6]], { c: col, w: 0.25 }, true, col);
        g.text('N', x + c * (L / 2 + 2.6), y + s * (L / 2 + 2.6), { size: 3.2, bold: true, align: 'center', base: 'middle', c: col });
      }

      /**
       * Draw one map view. v = { proj, projId, rect, targets (features to show), others (grey context), a1 (true when the
       * targets come from the detailed province and state layer), single (one province or state is the subject), world
       * (draw the globe outline), riverMax (largest river rank to draw) }. Records every line drawn in v.ink, so text can
       * later go only where the map is empty. Returns the projected targets.
       */
      function drawView(g, P, v) {
        const { proj, rect: R } = v, phys = P.mapStyle === 'physical', pol = P.mapStyle === 'political', pal = PAL[P.palette] || PAL.pastel;
        const coast = { c: '#222222', w: 0.45, join: 'round' }, net = v.a1 ? a1Net() : null, isA1 = f => !!net && net.idx.has(f);
        const cols = v.a1 && pol ? a1Colours(v.targets) : null, out = [];
        v.ink = []; v.lakeRings = []; v.lakeSets = []; v.otherDrawn = []; v.lakeOf = new Map(); if (!v.world) proj._ll = viewLL(proj, R); if (net) detailDrawn = true;
        g.clip(R[0], R[1], R[2], R[3], () => {
          if (v.world) { const sp = rings(proj, { type: 'Sphere' }); if (phys || P.oceanTint) g.shape(sp, null, OCEAN); }
          else if (phys) g.fillRect(R[0], R[1], R[2], R[3], OCEAN, 1);
          (v.others || []).forEach(f => {
            const r = rings(proj, f); if (!r.length) return; const fill = phys ? '#eef2e4' : '#ededed';
            if (isA1(f)) g.shape(r, { c: fill, w: 0.12 }, fill); else { g.shape(r, { c: '#8a8a8a', w: 0.25 }, fill); v.ink.push({ rs: r, w: 0.25 }); }
            v.otherDrawn.push({ f, r });
          });
          v.targets.forEach((f, i) => {
            const r = rings(proj, f); if (!r.length) return;
            const fill = phys ? LAND : pol ? (cols ? pal[cols[i]] : pal[((f.p.m || 1) - 1) % 7]) : (v.tint && v.tint(f)) || null;
            if (isA1(f)) { if (fill) g.shape(r, { c: fill, w: 0.12 }, fill); } else { g.shape(r, coast, fill); v.ink.push({ rs: r, w: 0.45 }); }
            out.push({ f, r });
          });
          if (net) drawA1Lines(g, P, v, net);
          const det = !!net && !!MAPDATA.cwr; v.lakeKey = det ? 'cwl' : 'lakes'; v.riverKey = det ? 'cwr' : 'rivers';
          if (P.lakes) layer(v.lakeKey).forEach(f => { if (!lakeBigEnough(v, f, P.lakeMin || 2)) return; const r = rings(proj, f), b = r.length && bboxOf(r); if (r.length && Math.max(b[2] - b[0], b[3] - b[1]) >= (P.lakeMin || 2)) { g.shape(r, { c: phys ? WATERLINE : '#222222', w: 0.25 }, phys ? OCEAN : '#ffffff'); r.soft = Math.max(b[2] - b[0], b[3] - b[1]) < 4; v.lakeOf.set(f, r); v.ink.push({ rs: r, w: 0.25, soft: r.soft }); r.forEach(x => v.lakeRings.push(x)); v.lakeSets.push(r); } }); // a small lake's shore may sit under a name (on a halo)
          if (P.rivers) {
            const max = v.riverMax || (det ? (v.single ? 9 : 7) : 6), byW = new Map();
            layer(v.riverKey).forEach(f => { if (f.p.r > max) return; const w = det ? Math.max(0.15, RIVW(f.p.r) * 0.75) : f.p.r <= 2 ? 0.45 : f.p.r <= 4 ? 0.35 : 0.25; rings(proj, f).forEach(r => { if (!byW.has(w)) byW.set(w, []); byW.get(w).push(r); }); });
            byW.forEach((lines, w) => { g.polys(lines, { c: WATERLINE, w, join: 'round', cap: 'round' }); v.ink.push({ rs: lines, w, soft: !det || w < 0.3, river: true }); v.hasRivers = true; });
            if (det) v.labelHard = true; // names may cross the thinner rivers, on a white halo
          }
          if (P.grat) { const st = +P.gratStep, gr = rings(proj, window.d3.geoGraticule().step([st, st])()); g.polys(gr, { c: '#7a9cc0', w: 0.15 }); v.ink.push({ rs: gr, w: 0.15 }); }
          if (v.world) { const sp = rings(proj, { type: 'Sphere' }); g.shape(sp, { c: '#222222', w: 0.4 }, null); v.ink.push({ rs: sp, w: 0.4 }); }
        });
        g.rect(R[0], R[1], R[2], R[3], { c: '#222222', w: 0.35 }); v.drawnT = out; v.ids = undefined;
        v.ink.push({ rs: [[[R[0], R[1]], [R[0] + R[2], R[1]], [R[0] + R[2], R[1] + R[3]], [R[0], R[1] + R[3]], [R[0], R[1]]]], w: 0.35 });
        return out;
      }
      /**
       * Lake names, in open space only: inside the lake when the name fits, otherwise just beside it where nothing is
       * drawn. The Great Lakes always carry their full names and are named as a group, so Lake Ontario is not left out.
       */
      const GREAT = { 'Lake Superior': 'Lake Superior', 'Lake Michigan': 'Lake Michigan', 'Lake Huron': 'Lake Huron', 'Lake Erie': 'Lake Erie', 'Lake Ontario': 'Lake Ontario' };
      /**
       * A lake's name inside it, letter by letter along the lake's middle line, so the name follows a long or curving lake.
       * The middle line is found by cutting the lake across its long axis every half millimetre or so and joining the
       * middles of the widest water at each cut. With bentOnly, only a line that bends under the name is used (a straight
       * one is left to tiltedIn, which sets the name as one piece of text).
       */
      function curvedIn(g, v, M, l, s, used, st, bentOnly) {
        const R = v.rect, S = lakeSpace(v), chars = [...TX(l.n)], cw = chars.map(ch => g.textWidth(ch, s)), w = cw.reduce((a, b) => a + b, 0), h = s, q = h * 0.8;
        const r0 = l.r.reduce((a, b) => b.length > a.length ? b : a); let sx = 0, sy = 0, n = 0; r0.forEach(([x, y]) => { sx += x; sy += y; n++; }); const cx = sx / n, cy = sy / n;
        let xx = 0, yy = 0, xy = 0; r0.forEach(([x, y]) => { xx += (x - cx) ** 2; yy += (y - cy) ** 2; xy += (x - cx) * (y - cy); });
        const a = 0.5 * Math.atan2(2 * xy, xx - yy), ux = Math.cos(a), uy = Math.sin(a);
        const T = p => (p[0] - cx) * ux + (p[1] - cy) * uy, O = p => (p[1] - cy) * ux - (p[0] - cx) * uy;
        let t0 = 1e9, t1 = -1e9; r0.forEach(p => { const t = T(p); if (t < t0) t0 = t; if (t > t1) t1 = t; });
        if (t1 - t0 < w * 1.05) return false;
        const N = Math.min(160, Math.max(12, Math.ceil((t1 - t0) / 0.5))), dt = (t1 - t0) / N, mids = [];
        for (let i = 1; i < N; i++) {
          const t = t0 + dt * i, xs = [];
          l.r.forEach(r => { for (let j = 0; j < r.length; j++) { const A = r[j ? j - 1 : r.length - 1], B = r[j], ta = T(A), tb = T(B); if ((ta <= t) !== (tb <= t)) xs.push(O(A) + (O(B) - O(A)) * (t - ta) / (tb - ta)); } });
          xs.sort((p, q) => p - q); const prev = mids[mids.length - 1]; let best = null;
          for (let j = 0; j + 1 < xs.length; j += 2) { const wd = xs[j + 1] - xs[j], o = (xs[j] + xs[j + 1]) / 2, sc = wd - (prev && prev.i === i - 1 ? Math.abs(o - prev.o) : 0); if (!best || sc > best.sc) best = { sc, o, wd, i, t }; }
          if (best && best.wd > h * 1.1) mids.push(best);
        }
        // runs of cuts that join up into one line
        const segs = []; let cur = [];
        mids.forEach(m => { const p = cur[cur.length - 1]; if (p && (m.i !== p.i + 1 || Math.abs(m.o - p.o) > 2.5 * dt)) { segs.push(cur); cur = []; } cur.push(m); }); if (cur.length) segs.push(cur);
        segs.sort((a, b) => b.length - a.length);
        for (const sg of segs) {
          if ((sg.length - 1) * dt < w * 1.05) break;
          let P0 = sg.map(m => [cx + ux * m.t - uy * m.o, cy + uy * m.t + ux * m.o]);
          const K = Math.max(1, Math.round(1.5 / dt)); // smoothed over about 3 mm: the name follows the lake, not its bays
          P0 = P0.map((_, i) => { let x = 0, y = 0, k = 0; for (let j = Math.max(0, i - K); j <= Math.min(P0.length - 1, i + K); j++) { x += P0[j][0]; y += P0[j][1]; k++; } return [x / k, y / k]; });
          const L = [0]; for (let i = 1; i < P0.length; i++) L.push(L[i - 1] + Math.hypot(P0[i][0] - P0[i - 1][0], P0[i][1] - P0[i - 1][1]));
          const tot = L[L.length - 1]; if (tot < w * 1.05) continue;
          const at = d => { d = Math.max(0, Math.min(tot, d)); let j = 1; while (j < L.length - 1 && L[j] < d) j++; const f = (d - L[j - 1]) / ((L[j] - L[j - 1]) || 1), A = P0[j - 1], B = P0[j]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; };
          for (const fr of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82]) {
            const c0 = tot * fr - w / 2; if (c0 < 0 || c0 + w > tot) continue;
            const pA = at(c0), pB = at(c0 + w), dx = pB[0] - pA[0], dy = pB[1] - pA[1];
            const rev = Math.abs(dx) > 0.17 * Math.hypot(dx, dy) ? dx < 0 : dy > 0; // read left to right; a name standing upright reads upward
            for (const off of [0, -0.35 * h, 0.35 * h]) {
              let d = 0, ok = true, lo = 0, hi = 0, m0 = null; const put = [];
              for (let c = 0; c < chars.length && ok; c++) {
                const along = rev ? c0 + w - d - cw[c] / 2 : c0 + d + cw[c] / 2; d += cw[c];
                const p = at(along), a1 = at(along - 0.8), a2 = at(along + 0.8); let tx = a2[0] - a1[0], ty = a2[1] - a1[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; if (rev) { tx = -tx; ty = -ty; }
                const ang = Math.atan2(ty, tx); if (m0 == null) m0 = ang; let da = ang - m0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; lo = Math.min(lo, da); hi = Math.max(hi, da);
                const x = p[0] - ty * off, y = p[1] + tx * off, bx = [x - q / 2, y - q / 2, q, q];
                if (hi - lo > 1.3 || bx[0] < R[0] || bx[1] < R[1] || bx[0] + q > R[0] + R[2] || bx[1] + q > R[1] + R[3] || !M.clear(bx) || (S && !S.clear(bx)) || hits(used, bx)) ok = false;
                put.push([chars[c], x, y, ang * 180 / Math.PI, bx]);
              }
              if (!ok || (bentOnly && hi - lo < 0.17)) continue;
              put.forEach(([ch, x, y, rot, bx]) => { used.push(bx); if (ch !== ' ') g.text(ch, x, y, Object.assign({}, st, { size: s, rot })); });
              return true;
            }
          }
        }
        return false;
      }
      /** A lake's name in a straight line along the lake's long axis, inside it and in open space. */
      function tiltedIn(g, v, M, l, s, used, st) {
        const r0 = l.r.reduce((a, b) => b.length > a.length ? b : a); let sx = 0, sy = 0, n = 0; r0.forEach(([x, y]) => { sx += x; sy += y; n++; }); const cx = sx / n, cy = sy / n;
        let xx = 0, yy = 0, xy = 0; r0.forEach(([x, y]) => { xx += (x - cx) ** 2; yy += (y - cy) ** 2; xy += (x - cx) * (y - cy); });
        let a = 0.5 * Math.atan2(2 * xy, xx - yy); if (Math.cos(a) < 0) a += Math.PI; const ux = Math.cos(a), uy = Math.sin(a);
        if (Math.abs(uy) < 0.17) return false; // nearly level: the plain tries have done it
        const w = g.textWidth(l.n, s) + 0.6, h = s * 1.0, k = Math.max(1, Math.ceil((w - h) / (h * 0.7)));
        for (const t0 of [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3]) for (const o of [0, -0.6, 0.6, -1.2, 1.2]) {
          const L = Math.sqrt(xx / n + yy / n) * 2, mx = cx + ux * t0 * L - uy * o * h, my = cy + uy * t0 * L + ux * o * h, sq = [];
          for (let i = 0; i <= k; i++) { const t = -w / 2 + h / 2 + (w - h) * i / k; sq.push([mx + ux * t - h / 2, my + uy * t - h / 2, h, h]); }
          const S = lakeSpace(v); if (sq.some(b => !M.clear(b) || (S && !S.clear(b)) || hits(used, b))) continue;
          sq.forEach(b => used.push(b)); g.text(l.n, mx, my, Object.assign({ size: s, rot: a * 180 / Math.PI }, st)); return true;
        }
        return false;
      }
      function lakeLabels(g, P, v, used, key, minSz, col, inOnly) {
        const R = v.rect, s0 = Math.min(LAKE_MAX, Math.max(PT6, P.labSize ? P.labSize * 0.8 : 2.4)), list = [], done = v.lakeNamed || (v.lakeNamed = new Set());
        layer(key || v.lakeKey || 'lakes').forEach(f => { const n = f.p.n; if (!n || !lakeBigEnough(v, f, Math.min(6, minSz || 10))) return; const r = rings(v.proj, f); if (!r.length) return; const b = bboxOf(r); if (b[2] < R[0] || b[0] > R[0] + R[2] || b[3] < R[1] || b[1] > R[1] + R[3]) return; list.push({ f, n: GREAT[n] || n, r, b, sz: Math.max(b[2] - b[0], b[3] - b[1]), great: !!GREAT[n] }); });
        const merged = new Map(); list.forEach(l => {
          l.fs = [l.f]; l.parts = [l.r]; const o = merged.get(l.n); if (!o) { merged.set(l.n, l); return; }
          if (!l.great) { if (l.sz > o.sz) merged.set(l.n, l); return; }
          o.r = o.r.concat(l.r); o.fs.push(l.f); o.parts.push(l.r); o.b = [Math.min(o.b[0], l.b[0]), Math.min(o.b[1], l.b[1]), Math.max(o.b[2], l.b[2]), Math.max(o.b[3], l.b[3])]; o.sz = Math.max(o.b[2] - o.b[0], o.b[3] - o.b[1]);   // Lake Huron: one half in each country
        });
        const all = [...merged.values()], greatOn = all.some(l => l.great && l.sz >= 6);
        all.sort((a, b) => (b.great - a.great) || b.sz - a.sz).forEach(l => {
          if (!(l.great ? greatOn : l.sz >= (minSz || 10)) || done.has(l.n)) return;
          const q = [(l.b[0] + l.b[2]) / 2, (l.b[1] + l.b[3]) / 2], fits = v.lakeFits || (v.lakeFits = new Map()), M = fits.has(l.n) ? fits.get(l.n) : (fits.set(l.n, l.fs.length > 1 ? wholeFit(R, l.r, l.parts) : regionFit(R, l.r, null, 4)), fits.get(l.n));
          const st = { italic: true, align: 'center', base: 'middle', c: col || '#1f5f99', halo: v.labelHard || v.hasRivers ? HALO : null }, sMin = floorOf(s0);
          // inside the lake: on one line, on two, following the lake's curve, or turned along its length; else just beside it
          if (M) for (const s of sizes(s0, sMin)) {
            for (const ls of [[l.n]].concat(twoLines(l.n) ? [twoLines(l.n)] : [])) {
              const w = Math.max(...ls.map(t => g.textWidth(t, s))) + 0.6, h = s * 1.05 * ls.length, b = openSpot(lakeSpace(v), M, R, q, w, h, used);
              if (b) { used.push(b); ls.forEach((t, i) => g.text(t, b[0] + b[2] / 2, b[1] + s * 1.05 * (i + 0.5), Object.assign({ size: s }, st))); done.add(l.n); return; }
            }
            // a bending lake: the name follows its curve; a straight one: turned along it; then letters along any middle line
            if (curvedIn(g, v, M, l, s, used, st, true) || tiltedIn(g, v, M, l, s, used, st) || curvedIn(g, v, M, l, s, used, st, false)) { done.add(l.n); return; }
          }
          // a little too long for the lake at 6 pt: still on the lake, level or along it, over a bit of its own shore (on a halo), when most of it is on the water
          const own = v.lakeOf && v.lakeOf.get(l.f) && l.fs.map(f => v.lakeOf.get(f)), inks = v.lakeInk || (v.lakeInk = new Map());
          if (own && !inks.has(l.n)) { const x = Math.max(R[0], l.b[0] - 24), y = Math.max(R[1], l.b[1] - 8); inks.set(l.n, inkSpace(v, v.spaceExtra || [], v.hasRivers ? 'rivers' : true, own, false, [x, y, Math.min(R[0] + R[2], l.b[2] + 24) - x, Math.min(R[1] + R[3], l.b[3] + 8) - y])); }   // everything round this lake but its own shore
          const O = own && inks.get(l.n);
          if (M && O) {
            const r0 = l.r.reduce((a, b) => b.length > a.length ? b : a), n = r0.length, cx = r0.reduce((a, p) => a + p[0], 0) / n, cy = r0.reduce((a, p) => a + p[1], 0) / n;
            let xx = 0, yy = 0, xy = 0; r0.forEach(([x, y]) => { xx += (x - cx) ** 2; yy += (y - cy) ** 2; xy += (x - cx) * (y - cy); });
            let turn = 0.5 * Math.atan2(2 * xy, xx - yy); if (Math.cos(turn) < 0) turn += Math.PI;
            const s = sMin + 2e-6, two = twoLines(l.n); let top = null;
            [[[l.n], 0], [two, 0], [[l.n], turn], [two, turn]].forEach(([ls, a]) => {
              if (!ls || (a && Math.abs(Math.sin(a)) < 0.12)) return;
              const ux = Math.cos(a), uy = Math.sin(a), lh = s * 1.05, ws = ls.map(t => g.textWidth(t, s) + 0.3), q0 = lh * 0.5;
              const st1 = Math.max(0.6, l.sz / 30);
              for (let mx = l.b[0]; mx <= l.b[2]; mx += st1) for (let my = l.b[1]; my <= l.b[3]; my += st1) {
                const sq = []; let on = 0, bad = false;
                ls.forEach((t, i) => { const o = (i - (ls.length - 1) / 2) * lh, m = Math.max(2, Math.ceil(ws[i] / q0)); for (let j = 0; j < m && !bad; j++) for (const k of [-0.25, 0.25]) { const d = -ws[i] / 2 + ws[i] * (j + 0.5) / m, x = mx + ux * d - uy * (o + k * lh), y = my + uy * d + ux * (o + k * lh), b = [x - q0 / 2, y - q0 / 2, q0, q0]; if (b[0] < R[0] || b[1] < R[1] || b[0] + q0 > R[0] + R[2] || b[1] + q0 > R[1] + R[3] || hits(used, b) || !O.clear(b)) { bad = true; break; } sq.push(b); if (M.clear(b)) on++; } });
                if (bad) continue; const share = on / sq.length - Math.hypot(mx - q[0], my - q[1]) * 0.004 - (ls.length - 1) * 0.04;
                if (!top || share > top.share) top = { share, ls, a, mx, my, sq, lh, ux, uy };
              }
            });
            if (top && top.share >= 0.55) { top.sq.forEach(b => used.push(b)); top.ls.forEach((t, i) => { const o = (i - (top.ls.length - 1) / 2) * top.lh; g.text(t, top.mx - top.uy * o, top.my + top.ux * o, Object.assign({ size: s, rot: top.a * 180 / Math.PI }, st, { halo: HALO })); }); done.add(l.n); return; }
          }
          if (inOnly) return;
          // right beside the lake: measured to its shore, not to the box around it (a slanted lake's box has wide empty corners)
          const pts = l.r.flat(), skip = Math.max(1, Math.floor(pts.length / 200)), shore = pts.filter((_, i) => i % skip === 0), to = bx => { let d = 1e9; for (const [x, y] of shore) { const dx = Math.max(bx[0] - x, 0, x - bx[0] - bx[2]), dy = Math.max(bx[1] - y, 0, y - bx[1] - bx[3]), e = dx * dx + dy * dy; if (e < d) d = e; } return Math.sqrt(d); };
          const box = bx => bx[0] < l.b[2] + 1.5 && bx[0] + bx[2] > l.b[0] - 1.5 && bx[1] < l.b[3] + 1.5 && bx[1] + bx[3] > l.b[1] - 1.5, near = bx => box(bx) && to(bx) <= 1.6, by = bx => to(bx) <= 2.5, last = bx => to(bx) <= 4.5;
          const SS = [nameSpace(v)]; if (!v.labelHard && hardSpace(v)) SS.push(hardSpace(v)); // then over thin streams and small lakes
          const besideForms = [[l.n]].concat(twoLines(l.n) ? [twoLines(l.n)] : []), spot = (S, s, ls, reach, where, halo) => {
            const w = Math.max(...ls.map(t => g.textWidth(t, s))) + 0.6, h = s * 1.05 * ls.length, b = openSpot(S, null, R, q, w, h, used, l.sz / 2 + w / 2 + reach, where); if (!b) return false;
            used.push(b); ls.forEach((t, i) => g.text(t, b[0] + b[2] / 2, b[1] + s * 1.05 * (i + 0.5), Object.assign({ size: s }, st, halo ? { halo: HALO } : {}))); done.add(l.n); return true;
          };
          for (const S of SS) for (const s of sizes(s0, sMin)) for (const ls of besideForms) if (spot(S, s, ls, 2, near, S !== v.space)) return;
          // a narrow lake on a small map: across its own shore, on a halo, still clear of every other line and name
          if (O) for (const where of l.great || l.sz >= 8 ? [near, by, last] : [near, by]) for (const s of sizes(s0, sMin)) for (const ls of besideForms) if (spot(O, s, ls, 4, where, true)) return;
        });
      }
      /** A river's name set along a fairly straight stretch of it, just beside the line, tilted with it, where nothing else is drawn. */
      /**
       * A river's name beside it, letter by letter along a smoothed copy of its line, where every letter is in open space.
       * Tries the middle of the run first, then further out; either side; a little smaller. False when there is no room.
       */
      function riverLabel(g, v, r, name, s0, used, st) {
        const R = v.rect, step = 0.5, S = nameSpace(v);
        // resample every half millimetre, then smooth over about 4 mm so the letters follow the river's course, not its wiggles
        const pts = [r[0]]; let carry = 0;
        for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = step - carry; while (d <= L) { pts.push([a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]); d += step; } carry = L - (d - step); }
        const n = pts.length; if (n < 8) return false;
        const W = 4, sm = pts.map((_, i) => { let x = 0, y = 0, k = 0; for (let j = Math.max(0, i - W); j <= Math.min(n - 1, i + W); j++) { x += pts[j][0]; y += pts[j][1]; k++; } return [x / k, y / k]; });
        const tan = i => { const a = sm[Math.max(0, i - 4)], b = sm[Math.min(n - 1, i + 4)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
        const total = (n - 1) * step, chars = [...name];
        // Dave, 23 December 2026: "hugging the river, a mm or at most 2mm away from the river itself": every letter is measured to the drawn line,
        // first within 1 mm on average (1.5 mm at most), at every size; only then within 2 mm; a name that cannot keep to that is left off
        const gapTo = (bx, i) => { let d = 1e9; for (let j = Math.max(0, i - 16); j <= Math.min(n - 1, i + 16); j++) { const dx = Math.max(bx[0] - pts[j][0], 0, pts[j][0] - bx[0] - bx[2]), dy = Math.max(bx[1] - pts[j][1], 0, pts[j][1] - bx[1] - bx[3]), e = dx * dx + dy * dy; if (e < d) d = e; } return Math.sqrt(d); };
        for (const [mean, most] of [[1, 1.5], [2, 2]]) for (const sz of sizes(s0, Math.min(s0, s0 > RIVER_MAX + 0.01 ? PTW : RIVER_MIN) - 1e-6)) {
          const cw = chars.map(ch => g.textWidth(ch, sz)), w = cw.reduce((a, b) => a + b, 0), h = sz; if (total < w * 1.3) continue;
          // as close to the river as the open space allows (from about 1.3 mm off its middle line outward), then nearest the middle of the run
          for (const gap of [0.2, 0.4, 0.65, 1.0, 1.5]) for (const fr of [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75, 0.2, 0.8, 0.15, 0.85, 0.1, 0.9]) {
            const i0 = Math.round((total * fr - w / 2) / step), i1 = Math.round((total * fr + w / 2) / step); if (i0 < 2 || i1 > n - 3) continue;
            // gently curving only: the river's direction under the name stays within about 70 degrees
            const m = tan((i0 + i1) >> 1); let lo = 0, hi = 0;
            for (let i = i0; i <= i1; i += 2) { const b = tan(i), a = Math.atan2(m[0] * b[1] - m[1] * b[0], m[0] * b[0] + m[1] * b[1]); lo = Math.min(lo, a); hi = Math.max(hi, a); }
            if (hi - lo > 1.25) continue;
            const rev = sm[i1][0] < sm[i0][0]; // read left to right
            for (const side of [-1, 1]) {
              const off = h * 0.5 + gap, put = [], q = h * 0.75;
              // the line the letters sit on: the smoothed river moved off to one side, read left to right; letters are spaced along it
              const ix = []; for (let i = rev ? Math.min(n - 1, i1 + 6) : Math.max(0, i0 - 6); rev ? i >= Math.max(0, i0 - 6) : i <= Math.min(n - 1, i1 + 6); i += rev ? -1 : 1) ix.push(i);
              const oc = ix.map(i => { let [tx, ty] = tan(i); if (rev) { tx = -tx; ty = -ty; } return [sm[i][0] + ty * off * side, sm[i][1] - tx * off * side, tx, ty]; });
              const oL = [0]; for (let i = 1; i < oc.length; i++) oL.push(oL[i - 1] + Math.hypot(oc[i][0] - oc[i - 1][0], oc[i][1] - oc[i - 1][1]));
              const s0L = (oL[oL.length - 1] - w) / 2; if (s0L < 0) continue;
              let d = s0L, ok = true, j = 1, far = 0;
              for (let c = 0; c < chars.length && ok; c++) {
                const along = d + cw[c] / 2; d += cw[c];
                while (j < oL.length - 1 && oL[j] < along) j++;
                const t = (along - oL[j - 1]) / ((oL[j] - oL[j - 1]) || 1), A = oc[j - 1], B = oc[j];
                const cx = A[0] + (B[0] - A[0]) * t, cy = A[1] + (B[1] - A[1]) * t, tx = A[2] + (B[2] - A[2]) * t, ty = A[3] + (B[3] - A[3]) * t;
                const bx = [cx - q / 2, cy - q / 2, q, q], bt = [bx[0] + 0.3, bx[1] + 0.3, q - 0.6, q - 0.6]; // the open-space test on the letter's body, so it may come close to lines
                if (bx[0] < R[0] || bx[1] < R[1] || bx[0] + q > R[0] + R[2] || bx[1] + q > R[1] + R[3] || (S && !S.clear(bt)) || hits(used, bx)) ok = false;
                if (ok) { const e = gapTo(bx, ix[j]); far += e; if (e > most) ok = false; }
                put.push([chars[c], cx, cy, Math.atan2(ty, tx) * 180 / Math.PI, bx]);
              }
              if (!ok || far / chars.length > mean) continue;
              put.forEach(([ch, x, y, rot, bx]) => { used.push(bx); if (ch !== ' ') g.text(ch, x, y, Object.assign({ size: sz, italic: true, align: 'center', base: 'middle', rot, halo: v.labelHard ? HALO : null }, st)); });
              return true;
            }
          }
        }
        return false;
      }
      const riverName = n => /^R\. |\b(river|creek|fleuve|rivi[eè]re|brook|bayou|fork|r[ií]o|run|stream|canal)\b/i.test(n) ? n : n + ' River';
      /** Names of the rivers drawn in a view, longest first, each once, wherever there is room beside it. */
      // French and Spanish: the river's own name in that language, or the bare name (Athabasca), never "Athabasca River"
      const riverText = n => (I18N.cur !== 'en' ? TX(n) : TX(riverName(n)));
      function riverNames(g, P, v, used, o) {
        o = o || {}; const key = o.key || v.riverKey || 'rivers', max = o.max != null ? o.max : key === 'cwr' ? (v.riverMax || (v.single ? 9 : 7)) : (v.riverMax || 6), R = v.rect, best = new Map();
        const inR = ([x, y]) => x > R[0] && x < R[0] + R[2] && y > R[1] && y < R[1] + R[3];
        const runs = new Map(); // name -> the runs of its lines inside the frame
        layer(key).forEach(f => { if (!f.p.n || f.p.r > max) return; rings(v.proj, f).forEach(r => {
          let run = []; const close = () => { if (run.length > 1) { if (!runs.has(f.p.n)) runs.set(f.p.n, []); runs.get(f.p.n).push(run); } run = []; };
          r.forEach(q => { if (!inR(q)) { close(); return; } run.push(q); }); close();
        }); });
        const len = r => { let L = 0; for (let i = 1; i < r.length; i++) L += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); return L; };
        const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.6;
        runs.forEach((list, n) => {
          // join pieces end to end (a river is often cut where a tributary or lake meets it); pieces share their end points
          const key = q => Math.round(q[0] * 4) + ',' + Math.round(q[1] * 4), ends = new Map(), done = new Set(), rs = [];
          list.forEach((r, i) => [r[0], r[r.length - 1]].forEach((q, e) => { const k = key(q); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([i, e]); }));
          const next = q => { const m = (ends.get(key(q)) || []).find(([j]) => !done.has(j)); if (!m) return null; done.add(m[0]); const r = list[m[0]]; return m[1] === 0 ? r : r.slice().reverse(); };
          list.forEach((r, i) => { if (done.has(i)) return; done.add(i); let C = r.slice(), N;
            while ((N = next(C[C.length - 1]))) C = C.concat(N.slice(1));
            while ((N = next(C[0]))) C = N.slice().reverse().slice(0, -1).concat(C);
            rs.push(C); });
          let bestRun = null, bestL = 0; rs.forEach(r => { const L = len(r); if (L > bestL) { bestL = L; bestRun = r; } });
          if (bestRun) best.set(n, { r: bestRun, L: bestL });
        });
        const s0 = o.size || RIVER_MAX;
        // rivers of the mapped country first: rank by the length that runs inside it
        const ids = idsOf(v); if (ids) best.forEach(it => { const r = it.r; let k = 0; r.forEach(q => { if (ids.at(q[0], q[1]) !== 0) k++; }); it.L *= 0.15 + 0.85 * k / r.length; });
        [...best.entries()].sort((a, b) => b[1].L - a[1].L).slice(0, o.limit || 60).forEach(([n, it]) => riverLabel(g, v, it.r, riverText(n), s0, used, { c: o.col || '#1f5f99' }));
      }
      /** Lake and river names for the main (not inset) view, when they are switched on. */
      /**
       * The names of a country's provinces or states with their capitals and lakes: lakes on the water, capitals at their markers, lakes
       * beside, then the regions (drawRegions). A region that would lose its name to a capital's is named before the capitals; a trial run finds those.
       */
      function nameAll(g, P, views, used, drawRegions) {
        const v = views.find(x => !x.inset) || views[0], lakes = (h, u, inOnly) => { if (P.lakes && P.lakeNames) lakeLabels(h, P, v, u, null, null, null, inOnly); };
        const run = (h, u, first) => {
          v.lakeNamed = new Set(); const lost = [], isFirst = d => first.includes(d.f);
          lakes(h, u, true); if (first.length) drawRegions(h, u, { only: isFirst, lost, must: true });
          capNamesAll(h, P, views, u); lakes(h, u, false); drawRegions(h, u, { only: d => !isFirst(d), lost, must: true }); return lost;
        };
        let first = [];
        if (P.capLabels && (P.labels === 'names' || P.labels === 'codes')) {
          // the trial is made once for the same settings, not again each time the page is moved or zoomed
          const key = [JSON.stringify(P), v.rect, I18N.lang, I18N.cur, I18N.spelling].join('|'), known = nameAll.known || (nameAll.known = new Map());
          if (known.has(key)) first = known.get(key);
          else {
            const dry = { textWidth: (a, b) => g.textWidth(a, b), text() {}, line() {}, circle() {} }, lost = run(dry, used.slice(), []);
            if (lost.length && run(dry, used.slice(), lost).length < lost.length) first = lost;
            if (known.size > 60) known.clear(); known.set(key, first);
          }
        }
        run(g, used, first);
      }
      function nameWater(g, P, views, used) {
        const v = views.find(x => !x.inset) || views[0];
        if (P.lakes && P.lakeNames) lakeLabels(g, P, v, used);
        if (P.rivers && P.riverNames) riverNames(g, P, v, used);
      }
      function ptIn(r, x, y) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
      const inRings = (rs, x, y) => rs.reduce((c, r) => ptIn(r, x, y) ? !c : c, false);
      const bboxOf = rs => { let b = [1e9, 1e9, -1e9, -1e9]; rs.forEach(r => r.forEach(([x, y]) => { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; })); return b; };
      function capsFor(P, a3s) {
        if (P.caps === 'none') return [];
        return MAPDATA.caps.filter(c => (c.k === 0 || P.caps === 'all') && (!a3s || a3s.includes(c.a3) || c.k === 0));
      }
      /** Capital markers; each one's spot goes into used so no text covers it. Their names come later (capNames). */
      function drawCaps(g, P, v, list, used) {
        const R = v.rect, done = []; v.capPts = v.capPts || [];
        list.forEach(c => {
          if (!visible(v.proj, [c.x, c.y], v.projId)) return; const q = v.proj([c.x, c.y]); if (!q || q[0] < R[0] || q[0] > R[0] + R[2] || q[1] < R[1] || q[1] > R[1] + R[3]) return;
          if (c.k === 0) star(g, q[0], q[1], 1.5); else provCap(g, q[0], q[1], 0.9);
          used.push([q[0] - 1.7, q[1] - 1.7, 3.4, 3.4]); v.capPts.push({ n: capName(c.n), q, k: c.k }); done.push(c.k);
        });
        return done;
      }
      /** Capital names beside their markers, in open space; a name with no room nearby is left off. */
      function capNames(g, P, views, used) {
        if (!P.capLabels) return;
        views.forEach(v => (v.capPts || []).forEach(({ n, q }) => {
          for (const s of sizes(Math.max(PT6, P.labSize * 0.75), PT6 - 1e-6)) {
            const w = g.textWidth(n, s) + 0.4, h = s * 1.05, b = openSpot(v.space, null, v.rect, [q[0] + w / 2 + 1.6, q[1]], w, h, used, w / 2 + 6);
            if (b) { used.push(b); g.text(n, b[0] + b[2] / 2, b[1] + b[3] / 2, { size: s, italic: true, align: 'center', base: 'middle', c: '#222222' }); return; }
          }
        }));
      }
      /**
       * The capital names of a country, province or state: every one of them, touching its marker, before the region names are
       * placed. Of all the places round the marker the best is taken: clear of other text always; then in its own region, off the
       * borders and coasts (else on a halo). Where the markers crowd, the name goes out to open space with a line to its marker.
       */
      function capNamesAll(g, P, views, used) {
        if (!P.capLabels) return;
        views.forEach(v => {
          const R = v.rect, S = v.space, ids = idsOf(v), leads = [], todo = (v.capPts || []).map(({ n, q, k }) => ({ n: n.replace(/\s+/g, ' '), q, r: k === 0 ? 1.7 : 1.15 }));
          const inside = b => b[0] >= R[0] + 0.3 && b[1] >= R[1] + 0.3 && b[0] + b[2] <= R[0] + R[2] - 0.3 && b[1] + b[3] <= R[1] + R[3] - 0.3 && !(v.spaceExtra || []).some(u => hits([u], b));
          const lineHits = (a, e, b) => { let t0 = 0, t1 = 1; for (const i of [0, 1]) { const d = e[i] - a[i], lo = b[i] - a[i], hi = lo + b[i + 2]; if (Math.abs(d) < 1e-9) { if (lo >= 0 || hi <= 0) return false; continue; } const p = Math.min(lo / d, hi / d), q = Math.max(lo / d, hi / d); t0 = Math.max(t0, p); t1 = Math.min(t1, q); } return t0 < t1; };
          const places = c => {
            const out = [], own = ids ? ids.at(c.q[0], c.q[1]) : 0, near = used.filter(u => u !== c.mark && Math.abs(u[0] + u[2] / 2 - c.q[0]) < u[2] / 2 + 40 && Math.abs(u[1] + u[3] / 2 - c.q[1]) < u[3] / 2 + 10);
            sizes(CAP_PT, CAP_MIN - 1e-6).forEach((s, si) => {
              const w = g.textWidth(c.n, s) + 0.5, h = s * 1.0, [x, y] = c.q, r = c.r + 0.15, d = r * 0.75;
              [[x + r, y - h / 2, 0], [x - r - w, y - h / 2, 0.3], [x - w / 2, y - r - h, 0.4], [x - w / 2, y + r, 0.4], [x + d, y - d - h, 0.5], [x + d, y + d, 0.5], [x - d - w, y - d - h, 0.6], [x - d - w, y + d, 0.6],
                [x - w * 0.25, y - r - h, 0.45], [x - w * 0.75, y - r - h, 0.45], [x - w * 0.25, y + r, 0.45], [x - w * 0.75, y + r, 0.45]].forEach(([bx, by, cost]) => {
                const b = [bx, by, w, h]; if (!inside(b) || hits(near, b) || leads.some(l => lineHits(l[0], l[1], b))) return;
                let ink = 0, away = 0; const n = Math.max(3, Math.ceil(w / 1.5));
                for (let i = 0; i < n; i++) { const p = [bx + w * i / n, by, w / n, h]; if (S && !S.clear(p)) ink++; if (ids) { const t = ids.at(bx + w * (i + 0.5) / n, by + h / 2); if (t > 0 && t !== own) away++; } }
                out.push({ s, b, ink, cost: cost + si * 0.3 + 4 * ink / n + 2.5 * away / n });
              });
            });
            return out.sort((a, b) => a.cost - b.cost);
          };
          todo.forEach(c => { c.mark = used.find(u => Math.abs(u[0] + u[2] / 2 - c.q[0]) < 1e-6 && Math.abs(u[1] + u[3] / 2 - c.q[1]) < 1e-6); });
          while (todo.length) {
            // the capital with the fewest good places left goes first
            let best = null; todo.forEach(c => { c.at = places(c); const good = c.at.filter(p => p.cost < 2).length; if (!best || good < best.good) best = { c, good }; });
            const c = best.c, p = c.at[0]; todo.splice(todo.indexOf(c), 1);
            const st = { italic: true, align: 'center', base: 'middle', c: '#222222' }, put = (b, s, halo) => { used.push(b); g.text(c.n, b[0] + b[2] / 2, b[1] + b[3] / 2, Object.assign({ size: s }, st, halo ? { halo: HALO } : {})); };
            if (p && p.cost < 3.2) { put(p.b, p.s, p.ink > 0); continue; }
            let s = PT6, w = 0, h = 0; const others = used.filter(u => u !== c.mark), set = z => { s = z; w = g.textWidth(c.n, s) + 0.5; h = s * 1.05; };
            const own = ids ? ids.at(c.q[0], c.q[1]) : 0, free = bx => { const e = boxEnd(c.q, bx); return !leads.some(l => crossed(c.q, e, l[0], l[1]) || lineHits(l[0], l[1], bx)) && !others.some(u => lineHits(c.q, e, u)); };
            const home = bx => { if (!ids) return true; for (const f of [0.05, 0.5, 0.95]) { const t = ids.at(bx[0] + bx[2] * f, bx[1] + bx[3] / 2); if (t > 0 && t !== own) return false; } return true; };
            // outward from the marker, a millimetre at a time, in 32 directions: the first open place
            const outward = (max, ok) => { for (let d = 2.5; d <= max; d++) for (let i = 0; i < 32; i++) { const t = i * Math.PI / 16, x = Math.cos(t), y = Math.sin(t), k = d + Math.min(w / 2 / Math.max(1e-6, Math.abs(x)), h / 2 / Math.max(1e-6, Math.abs(y))), bx = [c.q[0] + x * k - w / 2, c.q[1] + y * k - h / 2, w, h]; if (inside(bx) && (!S || S.clear(bx)) && !hits(others, bx) && ok(bx)) return bx; } return null; };
            let b = null; for (const z of sizes(CAP_PT, PT6 - 1e-6)) { set(z); b = outward(26, bx => home(bx) && free(bx) && leadOk(ids, c.q, boxEnd(c.q, bx))) || outward(18, bx => home(bx) && free(bx)); if (b) break; }
            if (!b && !p) b = outward(40, free);
            const far = b ? (z => Math.hypot(z[0] - c.q[0], z[1] - c.q[1]))(boxEnd(c.q, b)) : 0;
            if (b && (!p || 3.2 + far * 0.07 < p.cost)) {
              const e = boxEnd(c.q, b), L = Math.hypot(e[0] - c.q[0], e[1] - c.q[1]) || 1, a = [c.q[0] + (e[0] - c.q[0]) * c.r / L, c.q[1] + (e[1] - c.q[1]) * c.r / L];
              if (L > c.r) { g.line(a[0], a[1], e[0], e[1], { c: '#666666', w: 0.18 }); leads.push([a, e]); along(a, e, z => { used.push([z[0] - 0.3, z[1] - 0.3, 0.6, 0.6]); return false; }); }
              put(b, s, false); continue;
            }
            if (p) { put(p.b, p.s, true); continue; }
            put([Math.min(c.q[0] + c.r + 0.15, R[0] + R[2] - w - 0.3), c.q[1] - h / 2, w, h], s, true);
          }
        });
      }
      /** True when two line pieces cross. */
      const crossed = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
      /**
       * Names (or codes) of the drawn regions, each in open space inside its own region, smallest regions first so the
       * crowded ones get their room; numbers mode puts numbered circles instead. Returns the numbered names.
       */
      function labelFeatures(g, P, v, drawn, key, codeOf, nameOf, used, o) {
        if (P.labels === 'none') return [];
        o = o || {}; const list = [], s0 = P.labSize * (v.inset ? 0.85 : 1);
        drawn.map(d => ({ d, b: bboxOf(d.r) })).sort((a, b) => (a.b[2] - a.b[0]) * (a.b[3] - a.b[1]) - (b.b[2] - b.b[0]) * (b.b[3] - b.b[1])).forEach(({ d, b }) => {
          const f = d.f, q = key(f); if (!q) return;
          if (P.labels === 'numbers') { if (b[2] - b[0] < 1.5 && b[3] - b[1] < 1.5) return; list.push({ q, d }); return; }
          if (o.only && !o.only(d)) return;
          const got = labelIn(g, v, d, q, [P.labels === 'codes' ? codeOf(f) : nameOf(f)], s0, used, o.style, { outside: true, must: o.must && f.p.pc !== 'DC' }); if (o.lost && got !== true) o.lost.push(f);
        });
        if (P.labels === 'numbers') {
          list.sort((a, b) => a.q[1] - b.q[1] || a.q[0] - b.q[0]).forEach((it, i) => {
            const r = Math.max(1.3, P.labSize * 0.45), M = regionFit(v.rect, it.d.r, v.lakeRings), bx = (M && openSpot(v.space, M, v.rect, it.q, 2 * r, 2 * r, used)) || [it.q[0] - r, it.q[1] - r, 2 * r, 2 * r];
            used.push(bx); const cx = bx[0] + r, cy = bx[1] + r;
            g.circle(cx, cy, r, { c: '#222222', w: 0.2 }, '#ffffff'); g.text(String(i + 1), cx, cy, { size: Math.max(PT6, r * 1.15), align: 'center', base: 'middle', c: '#222222' });
          });
        }
        return list.map(it => nameOf(it.d.f));
      }
      function footer(g, P, A, F, proj, items, numbered, showScale) {
        let y = F.y + F.h + 2.5, x = A.x;
        if (showScale) { const h = scaleBar(g, P, proj, F, x, y, 45); if (h) x += 70; }
        if (P.legend && items.length) {
          let lx = x, ly = y; items.forEach(([kind, text]) => {
            if (lx + 9 + g.textWidth(text, 2.6) > A.x + A.w) { lx = x; ly += 4.4; } const cy = ly + 1.5;
            if (kind === 'star') star(g, lx + 1.5, cy, 1.5); else if (kind === 'prov') provCap(g, lx + 1.5, cy, 0.9);
            else if (kind === 'border') g.line(lx, cy, lx + 5, cy, { c: '#222222', w: 0.45 }); else if (kind === 'a1') g.line(lx, cy, lx + 5, cy, { c: '#333333', w: 0.25, dash: [1.2, 0.8] });
            else if (kind === 'water') g.rect(lx, cy - 1.3, 5, 2.6, { c: WATERLINE, w: 0.2 }, OCEAN);
            else if (kind === 'city') g.circle(lx + 1.5, cy, 0.9, { c: '#222222', w: 0.25 }, '#222222');
            else if (kind && kind.line) [].concat(kind.line).forEach(st => g.line(lx, cy, lx + 5, cy, st));
            g.text(text, lx + 6.5, cy + 1, { size: 2.6, c: P.textCol }); lx += 9 + g.textWidth(text, 2.6) + 4;
          });
        }
        footNotes(g, A, [credit()]);
        if (numbered && numbered.length) {
          const yy = y + 9, cols = Math.max(1, Math.floor(A.w / 52)), per = Math.ceil(numbered.length / cols);
          numbered.forEach((n, i) => g.text(`${i + 1}. ${n}`, A.x + Math.floor(i / per) * (A.w / cols), yy + (i % per) * 3.4, { size: 2.6, c: P.textCol }));
        }
      }
      function numberedHeight(P, n, A) { if (P.labels !== 'numbers' || !n) return 0; const cols = Math.max(1, Math.floor(A.w / 52)); return Math.ceil(n / cols) * 3.4 + 3; }
      function legendItems(P, caps, opts) {
        const it = [['border', opts.a1 != null ? 'Country border and coast' : 'Border and coast']];
        if (opts.a1) it.push(['a1', opts.a1]);
        if (caps.includes(0)) it.push(['star', 'National capital']); if (caps.includes(1)) it.push(['prov', 'Provincial, territorial or state capital']);
        if (P.rivers || P.mapStyle === 'physical') it.push(['water', 'Water']);
        return it;
      }
      function mapFrame(A, top, bottomH) { return { x: A.x, y: top, w: A.w, h: A.y + A.h - top - bottomH }; }

      /* ---------- 388 world and continents ---------- */
      const CONT = { Africa: [-20, -37, 55, 38], Europe: [-25, 34, 45, 72], Asia: [25, -12, 150, 78], 'North America': [-170, 7, -50, 84], 'South America': [-82, -56, -34, 13], Oceania: [110, -48, 180, 0], Antarctica: [-180, -90, 180, -60] };
      defTemplate(388, 'world-map', 'World and continent map', CAT,
        'The whole world or one continent, in Equal Earth by default, with Robinson, Winkel Tripel, Mercator, Mollweide, a globe and more to choose from. Outline for colouring, coloured political, or land and water; names, codes or numbers; capitals, lakes, rivers, latitude lines, legend and scale bar. All vector.',
        HEAD.concat([pSel('view', 'Show', 'world', [['world', 'The whole world']].concat(Object.keys(CONT).map(k => [k, k]))), pSel('proj', 'Projection', 'auto', PROJ), pSel('centre', 'Centre the world on', '0', [['0', 'Atlantic (Greenwich)'], ['150', 'Pacific']]), pBool('oceanTint', 'Tint the oceans', false)], STYLE.filter(p => p.k !== 'a1Borders').map(p => p.k === 'caps' ? Object.assign({}, p, { def: 'none' }) : p)),
        (g, P, A) => {
          if (!window.d3) return 'Map library missing.';
          const world = P.view === 'world', box = CONT[P.view], id = P.proj === 'auto' ? (P.view === 'Antarctica' ? 'polar' : 'equalearth') : P.proj;
          const lon = world ? +P.centre : (box[0] + box[2]) / 2, lat = world ? 0 : (box[1] + box[3]) / 2;
          const title = P.mapTitle || (world ? 'The World' : P.view), top = header(g, P, A, title, P.showProj ? 'Projection: ' + PNAME[id] : '');
          const fs = layer(world ? 'w110' : 'w50'), targets = world ? fs : fs.filter(f => f.p.c === P.view), others = world ? [] : fs.filter(f => f.p.c !== P.view);
          const F = mapFrame(A, top, 12 + numberedHeight(P, targets.length, A)), proj = mkProj(id, { lon, lat: id === 'globe' ? lat : lat });
          const pad = 3, ext = [[F.x + pad, F.y + pad], [F.x + F.w - pad, F.y + F.h - pad]];
          if (world) proj.fitExtent(ext, id === 'mercator' ? boxGeo([lon - 179.9, -60, lon + 179.9, 80]) : { type: 'Sphere' }); else proj.fitExtent(ext, boxGeo(box));
          const v = { proj, projId: id, rect: [F.x, F.y, F.w, F.h], targets, others, world: world && id !== 'mercator' && id !== 'plate', riverMax: world ? 3 : 5 };
          const drawn = drawView(g, P, v), used = []; prepSpace([v]);
          const caps = drawCaps(g, P, v, capsFor(P, null).filter(c => world || targets.some(t => t.p.a3 === c.a3)), used);
          const nums = labelFeatures(g, P, v, drawn, f => f.p.lx != null && visible(proj, [f.p.lx, f.p.ly], id) ? proj([f.p.lx, f.p.ly]) : null, f => f.p.a3, f => f.p.n, used);
          nameWater(g, P, [v], used);
          capNames(g, P, [v], used);
          if (P.north && !P.grat && !world) northArrow(g, proj, F);
          footer(g, P, A, F, proj, legendItems(P, caps, {}), nums, P.scaleBar !== 'off' && (P.scaleBar !== 'auto' || !world));
          return `${PNAME[id]}, ${drawn.length} countries.`;
        }, { page: { orient: 'landscape', wScale: 0.75 } });

      /* ---------- 389 one country ---------- */
      const COUNTRIES = () => layer('w50').map(f => [f.p.a3, f.p.n]).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).sort((a, b) => a[1].localeCompare(b[1]));
      defTemplate(389, 'country-map', 'Country map', CAT,
        'One country, large, with its neighbours in grey. Robinson by default, centred on the country; countries as wide as a continent (Canada, the US, Russia, China, Brazil, Australia …) use Equal Earth. Other projections, styles, labels, capitals, lakes and rivers, scale bar and north arrow as for the world map.',
        HEAD.concat([pSel('country', 'Country', 'CAN', MAPDATA.w50.f.map(f => [f.p.a3, f.p.n]).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).sort((a, b) => a[1].localeCompare(b[1]))), pSel('proj', 'Projection', 'auto', PROJ), pBool('neigh', 'Show neighbouring countries', true)], STYLE),
        (g, P, A) => {
          if (!window.d3) return 'Map library missing.';
          const d3 = window.d3, fs = layer('w50'), target = fs.find(f => f.p.a3 === P.country) || fs[0], main = mainParts(target, target.p.a3 === 'CAN' ? 0.01 : 0.2) /* Canada: with Newfoundland, so St. John’s is on the map */, b = d3.geoBounds(main);
          let span = b[1][0] - b[0][0]; if (span < 0) span += 360;
          const id = P.proj === 'auto' ? (span >= 40 ? 'equalearth' : 'robinson') : P.proj, c = d3.geoCentroid(main);
          const top = header(g, P, A, P.mapTitle || target.p.nl || target.p.n, P.showProj ? 'Projection: ' + PNAME[id] : '');
          const F = mapFrame(A, top, 12), proj = mkProj(id, { lon: c[0], lat: c[1], par: [b[0][1] + (b[1][1] - b[0][1]) / 6, b[1][1] - (b[1][1] - b[0][1]) / 6] });
          proj.fitExtent([[F.x + 6, F.y + 6], [F.x + F.w - 6, F.y + F.h - 6]], main);
          const det = target.p.a3 === 'CAN' || target.p.a3 === 'USA', a1 = A1(), other3 = target.p.a3 === 'CAN' ? 'USA' : 'CAN';
          const v = det ? { proj, projId: id, rect: [F.x, F.y, F.w, F.h], a1: true, targets: a1.filter(f => f.p.a3 === target.p.a3), others: P.neigh ? fs.filter(f => f.p.a3 !== 'CAN' && f.p.a3 !== 'USA').concat(a1.filter(f => f.p.a3 === other3)) : [] }
            : { proj, projId: id, rect: [F.x, F.y, F.w, F.h], targets: [target], others: P.neigh ? fs.filter(f => f !== target) : [] };
          const drawn = drawView(g, P, v), used = []; prepSpace([v]);
          const caps = drawCaps(g, P, v, capsFor(P, [target.p.a3]).filter(cp => cp.a3 === target.p.a3), used);
          nameAll(g, P, [v], used, (h, u, o) => {
            if (det && P.a1Borders !== false) labelFeatures(h, Math.abs(P.labSize - 2.6) < 1e-6 ? Object.assign({}, P, { labSize: 3.9 }) : P, v, drawn, f => proj(labelPt(f)), f => f.p.pc, f => f.p.n, u, Object.assign({ style: { bold: true } }, o)); // 11 pt as on 390
            else labelFeatures(h, P, v, [{ f: target, r: drawn.flatMap(d => d.r) }], f => proj([f.p.lx, f.p.ly]), f => f.p.a3, f => f.p.n, u, o);
          });
          nameWater(g, P, [v], used);
          if (P.north && !P.grat) northArrow(g, proj, F);
          footer(g, P, A, F, proj, legendItems(P, caps, det ? { a1: P.a1Borders === false ? '' : target.p.a3 === 'USA' ? 'State border' : 'Provincial or territorial border' } : {}), [], P.scaleBar !== 'off');
          return `${target.p.n}, ${PNAME[id]}.`;
        }, { page: { orient: 'landscape', wScale: 0.75 } });

      /* ---------- Canada and US helpers ---------- */
      const A1 = () => layer('a1');
      const usMain = f => f.p.a3 === 'USA' && f.p.pc !== 'AK' && f.p.pc !== 'HI';
      /** Where a region's name goes (Nunavut's and Newfoundland and Labrador's are moved onto their mainland). */
      const labelPt = f => f.p.pc === 'NU' ? [-95, 66] : f.p.pc === 'NL' ? [-61, 53.5] : [f.p.lx, f.p.ly];
      function a1Views(P, F, which, id) {
        const fs = A1(), w = layer('w50'), views = [], rest = w.filter(f => f.p.a3 !== 'CAN' && f.p.a3 !== 'USA');
        const pr = (pid, o) => mkProj(pid === 'auto' ? 'lambert' : pid, o);
        if (which === 'CAN') {
          const t = fs.filter(f => f.p.a3 === 'CAN'), proj = pr(id, { lon: -91.87, par: [49, 77] });
          proj.fitExtent([[F.x + 4, F.y + 4], [F.x + F.w - 4, F.y + F.h - 4]], mainParts(w.find(f => f.p.a3 === 'CAN'), 0.001));
          views.push({ proj, rect: [F.x, F.y, F.w, F.h], targets: t, others: rest.concat(fs.filter(f => f.p.a3 === 'USA')), a1: true });
        } else {
          const t = fs.filter(usMain), proj = pr(id, { lon: -96, par: [33, 45] });
          proj.fitExtent([[F.x + 4, F.y + 4], [F.x + F.w - 4, F.y + F.h - 4]], coll(t));
          views.push({ proj, rect: [F.x, F.y, F.w, F.h], targets: t, others: rest.concat(fs.filter(f => f.p.a3 === 'CAN')), a1: true });
          if (P.insets !== false) {
            const ak = fs.filter(f => f.p.pc === 'AK'), hi = fs.filter(f => f.p.pc === 'HI');
            const ra = [F.x + 1.5, F.y + F.h * 0.66, F.w * 0.22, F.h * 0.33 - 1.5], rh = [F.x + F.w * 0.24, F.y + F.h * 0.8, F.w * 0.14, F.h * 0.2 - 1.5];
            const pa = pr(id, { lon: -152, par: [55, 65] }); pa.fitExtent([[ra[0] + 2, ra[1] + 2], [ra[0] + ra[2] - 2, ra[1] + ra[3] - 2]], mainParts(ak[0], 0.05));
            const ph = pr(id, { lon: -157, par: [8, 18] }); ph.fitExtent([[rh[0] + 2, rh[1] + 2], [rh[0] + rh[2] - 2, rh[1] + rh[3] - 2]], mainParts(hi[0], 0.01));
            views.push({ proj: pa, rect: ra, targets: ak, others: fs.filter(f => f.p.a3 === 'CAN').concat(w.filter(f => f.p.a3 === 'RUS')), a1: true, inset: true }, { proj: ph, rect: rh, targets: hi, others: [], a1: true, inset: true });
          }
        }
        return views;
      }
      /** One province, territory or state, large, with its neighbours in grey. */
      function oneView(P, F, t, id, pad) {
        const d3 = window.d3, m = mainParts(t, 0.02), b = d3.geoBounds(m), c = d3.geoCentroid(m);
        const proj = mkProj(id, { lon: c[0], lat: c[1], par: [b[0][1] + (b[1][1] - b[0][1]) / 6, b[1][1] - (b[1][1] - b[0][1]) / 6] });
        proj.fitExtent([[F.x + pad, F.y + pad], [F.x + F.w - pad, F.y + F.h - pad]], m);
        return { proj, projId: id, rect: [F.x, F.y, F.w, F.h], targets: [t], others: A1().filter(f => f !== t).concat(layer('w50').filter(f => f.p.a3 !== 'CAN' && f.p.a3 !== 'USA')), a1: true, single: true };
      }
      function drawA1Views(g, P, views, projId, extra) {
        const drawn = []; views.forEach(v => { v.projId = projId; if (v.inset) g.fillRect(v.rect[0], v.rect[1], v.rect[2], v.rect[3], '#ffffff', 1); drawView(g, P, v).forEach(d => drawn.push(Object.assign(d, { v }))); v.drawnT = drawn.filter(d => d.v === v); });
        prepSpace(views, extra);
        return drawn;
      }
      /** Province and state choices, country by country: provinces then territories (Canada), states then D.C. (US). */
      const KIND = f => f.p.a3 === 'USA' ? (f.p.pc === 'DC' ? 1 : 0) : /territ/i.test(f.p.t || '') ? 1 : 0;
      const A1OPTS = a3 => MAPDATA.a1.f.filter(f => f.p.a3 === a3).sort((x, y) => KIND(x) - KIND(y) || x.p.n.localeCompare(y.p.n)).map(f => [f.p.pc, f.p.n + (a3 === 'CAN' && KIND(f) ? ' (territory)' : '')]);
      /** The chosen province or state; designs saved before the country-first lists used a1pick ('ON|CAN'). */
      function pickA1(P, a3, old) {
        const fs = A1(), pc = a3 === 'USA' ? P.a1pickUSA : P.a1pickCAN;
        if (old && P.a1pick) { const [pc0, a30] = String(P.a1pick).split('|'); const t0 = fs.find(f => f.p.pc === pc0 && f.p.a3 === a30); if (t0) return t0; }
        return fs.find(f => f.p.a3 === a3 && f.p.pc === pc) || fs.find(f => f.p.a3 === a3);
      }
      const pickParams = (showCAN, showUSA) => [Object.assign(pSel('a1pickCAN', 'Province or territory', 'ON', A1OPTS('CAN')), { show: showCAN }), Object.assign(pSel('a1pickUSA', 'State', 'CA', A1OPTS('USA')), { show: showUSA })];

      /* ---------- 390 Canada / US / one province or state ---------- */
      defTemplate(390, 'canada-us-map', 'Canada and US map (provinces, territories, states)', CAT,
        'Canada with its provinces and territories, the US with its states (Alaska and Hawaii in insets), or one province, territory or state with its neighbours. Lambert conformal conic by default, as the official maps of both countries use. Styles, labels (names or postal codes), capitals, lakes, rivers, scale bar and legend.',
        HEAD.concat([Object.assign(pSel('a1view', 'Show', 'CAN', [['CAN', 'Canada: provinces and territories'], ['USA', 'United States: states'], ['oneCAN', 'One province or territory of Canada'], ['oneUSA', 'One state of the US']]), { rebuild: true })],
          pickParams(P => P.a1view === 'oneCAN', P => P.a1view === 'oneUSA'), [pSel('proj', 'Projection', 'auto', PROJ), Object.assign(pBool('insets', 'Alaska and Hawaii insets', true), { show: P => P.a1view === 'USA' })], STYLE.map(p => p.k === 'caps' ? Object.assign({}, p, { def: 'all' }) : p.k === 'labSize' ? Object.assign({}, p, { def: 3.9 }) : p)),
        (g, P, A) => {
          if (!window.d3) return 'Map library missing.';
          const fs = A1(), id = P.proj === 'auto' ? 'lambert' : P.proj;
          let views, title, a3s, F;
          const one = P.a1view === 'oneCAN' || P.a1view === 'oneUSA' || P.a1view === 'one';
          if (one) {
            const t = pickA1(P, P.a1view === 'oneUSA' ? 'USA' : 'CAN', P.a1view === 'one');
            title = P.mapTitle || t.p.n; a3s = [t.p.a3];
            const top = header(g, P, A, title, P.showProj ? 'Projection: ' + PNAME[id] : ''); F = mapFrame(A, top, 12);
            views = [oneView(P, F, t, id, 6)];
          } else {
            title = P.mapTitle || (P.a1view === 'CAN' ? 'Canada: Provinces and Territories' : 'United States: States'); a3s = [P.a1view];
            const top = header(g, P, A, title, P.showProj ? 'Projection: ' + PNAME[id] : ''); F = mapFrame(A, top, 12);
            views = a1Views(P, F, P.a1view, P.proj);
          }
          const drawn = drawA1Views(g, P, views, id), used = [];
          let caps = []; views.forEach(v => { caps = caps.concat(drawCaps(g, P, v, capsFor(P, a3s).filter(c => c.k === 0 ? a3s.includes(c.a3) : a3s.includes(c.a3) && v.targets.concat(v.others || []).some(t => t.p && t.p.n === c.a1)), used)); });
          nameAll(g, P, views, used, (h, u, o) => views.forEach(v => labelFeatures(h, P, v, drawn.filter(d => d.v === v), f => v.proj(labelPt(f)), f => f.p.pc, f => f.p.n, u, Object.assign({ style: { bold: true } }, o))));
          if (one && P.labels !== 'none') { const v = views[0]; v.otherDrawn.filter(d => d.f.p.pc && d.f.p.n).forEach(d => { const q = v.proj(labelPt(d.f)); if (q && q[0] > v.rect[0] && q[0] < v.rect[0] + v.rect[2] && q[1] > v.rect[1] && q[1] < v.rect[1] + v.rect[3]) labelIn(g, v, d, q, [d.f.p.n], Math.min(2.6, P.labSize), used, { italic: true, c: '#8a8a8a' }); }); }
          nameWater(g, P, views, used);
          if (P.north && !P.grat) northArrow(g, views[0].proj, F);
          footer(g, P, A, F, views[0].proj, legendItems(P, caps, { a1: P.a1Borders === false ? '' : P.a1view === 'USA' || P.a1view === 'oneUSA' ? 'State border' : 'Provincial or territorial border' }), [], P.scaleBar !== 'off');
          return `${title}, ${PNAME[id]}.`;
        }, { page: { orient: 'landscape', wScale: 0.75 } });

      /* ---------- labelling worksheets ---------- */
      const CAN_INFO = {
        BC: ['British Columbia', 'Colombie-Britannique', 'Victoria', 'Victoria', -123.37, 48.43], AB: ['Alberta', 'Alberta', 'Edmonton', 'Edmonton', -113.49, 53.55],
        SK: ['Saskatchewan', 'Saskatchewan', 'Regina', 'Regina', -104.61, 50.45], MB: ['Manitoba', 'Manitoba', 'Winnipeg', 'Winnipeg', -97.14, 49.9],
        ON: ['Ontario', 'Ontario', 'Toronto', 'Toronto', -79.38, 43.65], QC: ['Quebec', 'Québec', 'Québec City', 'Québec', -71.21, 46.81],
        NB: ['New Brunswick', 'Nouveau-Brunswick', 'Fredericton', 'Fredericton', -66.64, 45.96], NS: ['Nova Scotia', 'Nouvelle-Écosse', 'Halifax', 'Halifax', -63.57, 44.65],
        PE: ['Prince Edward Island', 'Île-du-Prince-Édouard', 'Charlottetown', 'Charlottetown', -63.13, 46.24], NL: ['Newfoundland and Labrador', 'Terre-Neuve-et-Labrador', "St. John's", "St. John's", -52.71, 47.56],
        YT: ['Yukon', 'Yukon', 'Whitehorse', 'Whitehorse', -135.06, 60.72], NT: ['Northwest Territories', 'Territoires du Nord-Ouest', 'Yellowknife', 'Yellowknife', -114.37, 62.45],
        NU: ['Nunavut', 'Nunavut', 'Iqaluit', 'Iqaluit', -68.52, 63.75],
      };
      const lang = (P, en, fr) => P.wsLang === 'fr' ? fr : P.wsLang === 'both' && en !== fr ? `${en} / ${fr}` : en;
      /**
       * Answer boxes, only in open space: inside their own region where nothing is drawn if they fit there; otherwise
       * in the nearest empty sea, then the nearest empty spot, with a short leader line to the place they name.
       */
      function placeBoxes(views, items, used, mode) {
        const fillMask = (v, list) => rasterMask(v.rect[0], v.rect[1], v.rect[0] + v.rect[2], v.rect[1] + v.rect[3], c => list.forEach(d => { tracePath(c, d.r); c.fill(); }), x => x > 20);
        const landOf = v => v.land || (v.land = fillMask(v, (v.otherDrawn || []).concat(v.drawnT || []))), ownOf = v => v.own || (v.own = fillMask(v, v.drawnT || []));
        const pad = b => [b[0] - 0.8, b[1] - 0.8, b[2] + 1.6, b[3] + 1.6], leads = [];
        const end = (a, b) => [Math.max(b[0], Math.min(a[0], b[0] + b[2])), Math.max(b[1], Math.min(a[1], b[1] + b[3]))];
        const cross = (p1, p2, p3, p4) => { const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return d(p1, p2, p3) * d(p1, p2, p4) < 0 && d(p3, p4, p1) * d(p3, p4, p2) < 0; };
        const inBox = (q, u) => q[0] >= u[0] && q[0] <= u[0] + u[2] && q[1] >= u[1] && q[1] <= u[1] + u[3];
        // a leader line may not cross another leader, nor run through another box or marker
        const clearLead = (a, b, ids, ownMax) => { const e = end(a, b); if (leads.some(l => cross(a, e, l[0], l[1]))) return false;
          if (!leadOk(ids, a, e, ownMax)) return false;
          for (let k = 1; k < 12; k++) { const q = [a[0] + (e[0] - a[0]) * k / 12, a[1] + (e[1] - a[1]) * k / 12]; if (used.some(u => !inBox(a, u) && inBox(q, u))) return false; } return true; };
        items.forEach((it, i) => {
          if (it.num == null) it.num = i + 1;
          const v = it.v || views[0], R = v.rect, [ax, ay] = it.a, w = it.w, h = it.h; let b = null, lead = true;
          // a box that needs no line (the one region of a one-region map): inside it if it fits, else the nearest open space
          if (it.free) { const M = it.rings && regionFit(R, it.rings, v.lakeRings); b = (M && openSpot(v.space, M, R, it.a, w, h, used)) || openSpot(v.space, null, R, it.a, w, h, used) || openSpot(hardSpace(v), null, R, it.a, w, h, used); if (b) lead = false; }
          if (!b && it.rings) { const M = regionFit(R, it.rings, v.lakeRings); if (M) for (const ww of [w, w * 0.85, w * 0.72]) { b = openSpot(v.space, M, R, it.a, ww, h, used); if (b) { lead = false; break; } } }
          if (!b && it.near) b = openSpot(null, null, R, it.near, w, h, used, 1); // a place chosen by hand for the number
          if (!b) {
            const own = ownOf(v), land = landOf(v), ids = idsOf(v), ok = bx => clearLead(it.a, bx, ids, it.rings ? null : 8);
            const tries = it.rings ? [[own, 30, ok], [land, 40, ok], [null, 40, ok]] : [[null, 10, ok], [own, 25, ok], [land, 30, ok], [null, 30, ok]].concat(v.single ? [[own, 55, ok], [null, 55, ok]] : []);
            for (const [M, d, f] of tries) { b = openSpot(v.space, M, R, it.a, w, h, used, d, f); if (b) break; }
          }
          // numbers with an answer list: each number is on the map once, touching its place, with a line to it (which may run over a neighbour, never through another number or line), or on the place itself
          if (!b && mode === 'numbers') {
            const free = bx => clearLead(it.a, bx, null);
            for (const [S, d, f] of [[v.space, 4.6], [v.space, 30, free], [hardSpace(v), 4.6], [hardSpace(v), 30, free]]) { b = openSpot(S, null, R, it.a, w, h, used, d, f); if (b) break; }
            if (!b) { b = [ax - w / 2, ay - h / 2, w, h]; lead = false; }
          }
          // no short, clean leader: a numbered circle on the place and the same number in its box, in open space, with no line
          if (!b) {
            const c = 3.8, M = it.rings ? regionFit(R, it.rings, v.lakeRings) : null;
            const cb = (M && openSpot(v.space, M, R, it.a, c, c, used)) || openSpot(v.space, null, R, it.a, c, c, used, 8) || [ax - c / 2, ay - c / 2, c, c];
            used.push(cb); it.link = cb; it.prefix = it.num + '.' + (it.prefix ? ' ' + it.prefix : ''); it.w = w + 4; lead = false;
            b = openSpot(v.space, null, R, [cb[0] + c / 2, cb[1] + c / 2], it.w, h, used) || [ax - it.w / 2, ay - h / 2, it.w, h];
          }
          if (!b) b = [ax - w / 2, ay - h / 2, w, h];
          if (lead && ax >= b[0] - 1.5 && ax <= b[0] + b[2] + 1.5 && ay >= b[1] - 1.5 && ay <= b[1] + b[3] + 1.5) lead = false;
          if (lead) {
            leads.push([it.a, end(it.a, b)]);
            if (it.rings) it.lp = leadStart(idsOf(v), it.a, end(it.a, b)); // a name's leader starts just inside its region's edge
          }
          b.lead = lead; it.box = b; used.push(pad(b));
        });
        return items;
      }
      function drawBox(g, P, it, key, mode) {
        const [x, y, w, h] = it.box;
        if (it.box.lead) { const a = it.lp || it.a; let ex = Math.max(x, Math.min(it.a[0], x + w)), ey = Math.max(y, Math.min(it.a[1], y + h)); if (mode === 'numbers') { const mx = x + w / 2, my = y + h / 2, far = Math.max(1e-6, Math.hypot(a[0] - mx, a[1] - my)); ex = mx + (a[0] - mx) * h / 2 / far; ey = my + (a[1] - my) * h / 2 / far; } /* a round number: the line ends on the circle */ g.line(a[0], a[1], ex, ey, { c: '#444444', w: 0.25 }); if (!it.cap) g.circle(a[0], a[1], 0.45, { c: '#444444', w: 0.1 }, '#444444'); }
        if (it.link) { const [cx, cy, cw] = it.link, r = cw / 2; g.circle(cx + r, cy + r, r, { c: '#222222', w: 0.3 }, '#ffffff'); g.text(String(it.num), cx + r, cy + r, { size: Math.max(PT6, r * 1.1), bold: true, align: 'center', base: 'middle', c: '#222222' }); }
        if (mode === 'numbers') { const r = h / 2; g.circle(x + w / 2, y + h / 2, r, { c: '#222222', w: 0.3 }, '#ffffff'); g.text(String(it.num), x + w / 2, y + h / 2, { size: Math.max(PT6, r * 1.1), bold: true, align: 'center', base: 'middle', c: '#222222' }); return; }
        g.rect(x, y, w, h, { c: '#222222', w: 0.3 }, '#ffffff');
        if (it.prefix) g.text(it.prefix, x + 1.2, y + h / 2, { size: h * 0.42, bold: true, base: 'middle', c: '#222222' });
        const px = it.prefix ? g.textWidth(it.prefix, h * 0.42) + 2 : 0;
        if (key) { let s = h * 0.5; while (s > 1.6 && g.textWidth(it.ans, s) > w - 2 - px) s -= 0.1; g.text(it.ans, x + px + (w - px) / 2, y + h / 2, { size: s, bold: true, align: 'center', base: 'middle', c: KEYC }); }
        else if (mode === 'letter') g.text(it.ans[0], x + px + 1.4, y + h / 2, { size: h * 0.5, base: 'middle', c: '#9a9a9a' });
      }
      const bankX = g => Math.max(22, g.textWidth('Word bank', 2.9) * 1.1 + 6); // the words start after the heading, which is longer in French and Spanish
      function wordBank(g, P, A, y, words, seed) {
        const r = makeRng(seed), w = words.slice(); for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; }
        g.rect(A.x, y, A.w, A.y + A.h - y - 4, { c: '#888888', w: 0.25 });
        g.text('Word bank', A.x + 2, y + 3.6, { size: 2.9, bold: true, c: P.textCol });
        const x0 = A.x + bankX(g); let x = x0, yy = y + 3.6; w.forEach(t => { const tw = g.textWidth(t, 2.8) + 5; if (x + tw > A.x + A.w - 2) { x = x0; yy += 4.2; } g.text(t, x, yy, { size: 2.8, c: P.textCol }); x += tw; });
      }
      const bankH = (g, words, A) => { const x0 = bankX(g); let x = x0, rows = 1; words.forEach(t => { const tw = g.textWidth(t, 2.8) + 5; if (x + tw > A.w - 2) { x = x0; rows++; } x += tw; }); return rows * 4.2 + 6; };
      const WS = [pSel('include', 'Label', 'both', [['both', 'Names and capitals'], ['names', 'Names only'], ['capitals', 'Capitals only']]),
        pSel('boxMode', 'Answer boxes', 'blank', [['blank', 'Blank boxes'], ['letter', 'First letter shown (hint)'], ['numbers', 'Numbers with an answer list']]),
        pBool('wordBank', 'Word bank', false), pSel('mapStyle', 'Map style', 'outline', [['outline', 'Outline'], ['political', 'Coloured'], ['physical', 'Land and water']]),
        pSel('palette', 'Colours', 'pastel', [['pastel', 'Pastel'], ['bright', 'Bright'], ['safe', 'Colour-blind safe'], ['grey', 'Greyscale']]), pBool('lakes', 'Large lakes', true), pBool('rivers', 'Major rivers', false), Object.assign(pBool('riverNames', 'Name the rivers', false), { on: P => P.rivers }), pBool('a1Borders', 'Province and state borders', true),
        pSel('proj', 'Projection', 'auto', PROJ), pSel('scaleBar', 'Scale bar', 'km', [['off', 'Off'], ['km', 'Kilometres'], ['mi', 'Miles'], ['both', 'Kilometres and miles']]), pBool('north', 'North arrow', true), pBool('legend', 'Legend', true), pBool('key', 'Add an answer-key page', true)];
      const fixedStyle = P => Object.assign({}, P, { labels: 'none', caps: 'none', grat: false, labSize: 3, lakeNames: false });

      const longList = (P, cfg) => !!cfg.lists && P.boxMode === 'numbers' && P.include === 'both';
      /** The numbered answer list on a page of its own: two columns for the names, two for the capitals, with room to write. */
      function answerPage(g, P, A, top, cfg, words, key) {
        const all = cfg.items().map((it, i) => ({ n: i + 1, ans: it.ans, cap: it.cap })), low = words.length ? bankH(g, words, A) + 3 : 0, gap = 7, cw = (A.w - 3 * gap) / 4;
        const parts = [all.filter(it => !it.cap), all.filter(it => it.cap)], rows = Math.max(...parts.map(list => Math.ceil(list.length / 2))), y0 = top + 7, lh = Math.min(7.5, (A.y + A.h - 5 - low - y0) / rows), s = Math.max(PT6, Math.min(3.2, lh * 0.55));
        parts.forEach((list, k) => {
          const x0 = A.x + k * 2 * (cw + gap), half = Math.ceil(list.length / 2);
          g.text(cfg.lists[k], x0, top + 4.5, { size: 3.6, bold: true, c: P.textCol });
          list.forEach((it, i) => {
            const x = x0 + (i < half ? 0 : cw + gap), yy = y0 + (i % half + 0.8) * lh;
            g.text(`${it.n}.`, x + 6.5, yy, { size: s, align: 'right', c: P.textCol }); g.line(x + 8, yy + 0.5, x + cw, yy + 0.5, { c: P.ink, w: 0.2 });
            if (key) g.text(it.ans, x + 9, yy - 0.4, { size: s, bold: true, c: KEYC });
          });
        });
        if (words.length) wordBank(g, P, A, A.y + A.h - low + 1, words, 7);
        return `${all.length} answers.`;
      }
      function worksheet(g, P, A, pageIdx, cfg) {
        // too many answers for the list beside the map (all states and capitals): the map has page 1 to itself, the list is page 2 and its key page 3
        const listed = longList(P, cfg), listPage = listed && pageIdx > 0;
        const key = P.key && pageIdx === (listed ? 2 : 1), Q = fixedStyle(P), id = P.proj === 'auto' ? 'lambert' : P.proj;
        const top = header(g, P, A, keyTitle(P.mapTitle || cfg.title, key), P.showProj && !listPage ? 'Projection: ' + PNAME[id] : '');
        const numbered = P.boxMode === 'numbers', side = numbered && !listed ? 62 : 0;
        cfg.views(Q, { x: A.x, y: top, w: A.w - side, h: A.h / 2 }, id); // provisional view, only to list the answers
        const words = P.wordBank && (!listed || listPage) ? [...new Set(cfg.items().map(i => i.ans))] : [];
        if (listPage) return answerPage(g, P, A, top, cfg, words, key);
        const bottom = 12 + (words.length ? bankH(g, words, A) : 0);
        const F = { x: A.x, y: top, w: A.w - side, h: A.y + A.h - top - bottom };
        const views = cfg.views(Q, F, id); drawA1Views(g, Q, views, id); const items = cfg.items(), used = [];
        // markers
        items.filter(i => i.cap).forEach(i => { if (i.cap === 1) star(g, i.a[0], i.a[1], 1.8); else provCap(g, i.a[0], i.a[1], 1.05); used.push([i.a[0] - 2, i.a[1] - 2, 4, 4]); });
        items.forEach((it, i) => { it.num = i + 1; if (numbered) { it.w = it.h = 4.2; } });
        placeBoxes(views, items, used, P.boxMode).forEach(it => drawBox(g, P, it, key, P.boxMode));
        if (Q.rivers && Q.riverNames) riverNames(g, Q, views[0], used);
        if (numbered && !listed) {
          const x = F.x + F.w + 4, lh = Math.min(7, (F.h - 6) / items.length);
          g.text('Answers', x, F.y + 3, { size: 3.2, bold: true, c: P.textCol });
          items.forEach((it, i) => { const yy = F.y + 6 + (i + 0.8) * lh; g.text(`${i + 1}.`, x, yy, { size: Math.max(PT6, Math.min(2.9, lh * 0.55)), c: P.textCol }); g.line(x + 6, yy + 0.5, A.x + A.w, yy + 0.5, { c: P.ink, w: 0.2 }); if (key) g.text(it.ans, x + 7, yy - 0.4, { size: Math.max(PT6, Math.min(2.9, lh * 0.55)), bold: true, c: KEYC }); });
        }
        if (P.north) northArrow(g, views[0].proj, F);
        const leg = [['border', 'Coast and country border']].concat(P.a1Borders === false ? [] : [['a1', cfg.a1Label]], items.some(i => i.cap === 1) ? [['star', 'National capital']] : [], items.some(i => i.cap === 2) ? [['prov', cfg.capLabel]] : []);
        footer(g, P, A, F, views[0].proj, leg, [], P.scaleBar !== 'off');
        if (words.length) wordBank(g, P, A, A.y + A.h - bottom + 11, words, 7);
        return `${items.length} answers.`;
      }

      /* 391 Canada */
      defTemplate(391, 'canada-labelling', 'Canada labelling worksheet: provinces, territories and capitals', CAT,
        'Canada in Lambert conformal conic with blank boxes for the 13 provinces and territories and their capitals, and a box for Ottawa. Boxes sit inside large regions and out in the water, with a leader line, for small ones. Blank boxes, a first-letter hint or numbers with an answer list; optional word bank; English, French or both; answer key.',
        HEAD.concat(WS.map(p => p.k === 'boxMode' ? Object.assign({}, p, { def: 'numbers' }) : p), [pSel('wsLang', 'Answers and word bank in', 'en', [['en', 'English'], ['fr', 'French'], ['both', 'English and French']])]),
        (g, P, A, local, { pageIdx }) => {
          if (!window.d3) return 'Map library missing.';
          let views = null;
          return worksheet(g, P, A, pageIdx, {
            title: 'Canada: Provinces, Territories and Capitals', a1Label: 'Provincial or territorial border', capLabel: 'Provincial or territorial capital',
            views: (Q, F, id) => (views = a1Views(Q, F, 'CAN', P.proj)),
            items: () => {
              const v = views[0], fs = A1().filter(f => f.p.a3 === 'CAN'), out = [];
              if (P.include !== 'capitals') fs.forEach(f => { const inf = CAN_INFO[f.p.pc]; if (!inf) return; const lp = f.p.pc === 'PE' ? [-64.15, 46.68] : labelPt(f); /* the west of the island, clear of its capital */ out.push({ a: v.proj(lp), w: 30, h: 5.2, ans: lang(P, inf[0], inf[1]), rings: rings(v.proj, f), near: f.p.pc === 'NB' && P.boxMode === 'numbers' ? v.proj([-65.75, 47.3]) : null }); /* inside New Brunswick, which leaves the sea to Prince Edward Island */ });
              if (P.include !== 'names') {
                out.push({ a: v.proj([-75.7, 45.42]), w: 30, h: 5, ans: 'Ottawa', prefix: P.boxMode === 'numbers' ? '' : 'Capital:', cap: 1 });
                Object.values(CAN_INFO).forEach(inf => out.push({ a: v.proj([inf[4], inf[5]]), w: 22, h: 4.4, ans: lang(P, inf[2], inf[3]), cap: 2 }));
              }
              return out;
            },
          });
        }, { page: { orient: 'landscape', wScale: 0.75 }, pages: P => P.key ? 2 : 1 });

      /* 392 US */
      defTemplate(392, 'us-labelling', 'US labelling worksheet: states and capitals', CAT,
        'The 50 states in Lambert conformal conic with Alaska and Hawaii in insets, numbered (default) or with blank boxes, plus state capitals and Washington, D.C. Small north-eastern states get boxes out in the Atlantic. Answer list, word bank and answer key.',
        HEAD.concat(WS.map(p => p.k === 'boxMode' ? Object.assign({}, p, { def: 'numbers' }) : p.k === 'include' ? Object.assign({}, p, { def: 'names' }) : p), [pBool('insets', 'Alaska and Hawaii insets', true)]),
        (g, P, A, local, { pageIdx }) => {
          if (!window.d3) return 'Map library missing.';
          let views = null;
          return worksheet(g, P, A, pageIdx, {
            title: 'United States: States and Capitals', a1Label: 'State border', capLabel: 'State capital', lists: ['States', 'Capital cities'],
            views: (Q, F, id) => (views = a1Views(Q, F, 'USA', P.proj)),
            items: () => {
              const out = [], viewOf = f => views.find(v => v.targets.includes(f)), fs = A1().filter(f => f.p.a3 === 'USA' && f.p.pc !== 'DC' && viewOf(f));
              const small = f => { const b = bboxOf(rings(viewOf(f).proj, f)); return (b[2] - b[0]) * (b[3] - b[1]); };
              if (P.include !== 'capitals') fs.slice().sort((a, b) => small(b) - small(a)).forEach(f => { const v = viewOf(f); out.push({ a: v.proj([f.p.lx, f.p.ly]), w: 21, h: 4, ans: f.p.n, rings: rings(v.proj, f), v }); });
              if (P.include !== 'names') {
                out.push({ a: views[0].proj([-77.04, 38.9]), w: 30, h: 4.2, ans: 'Washington, D.C.', prefix: P.boxMode === 'numbers' ? '' : 'Capital:', cap: 1 });
                MAPDATA.caps.filter(c => c.a3 === 'USA' && c.k === 1).forEach(c => { const f = fs.find(t => t.p.n === c.a1); if (!f) return; const v = viewOf(f); out.push({ a: v.proj([c.x, c.y]), w: 18, h: 3.8, ans: c.n.replace(/\s+/g, ' '), cap: 2, v }); });
              }
              return out;
            },
          });
        }, { page: { orient: 'landscape', wScale: 0.75 }, pages: P => (P.boxMode === 'numbers' && P.include === 'both' ? 2 : 1) + (P.key ? 1 : 0) });

      /* 393 one province, territory or state */
      defTemplate(393, 'province-labelling', 'Province, territory or state labelling worksheet', CAT,
        'One province, territory or state, large, with its neighbours in grey. Boxes for its name and its capital, and a small locator map of the whole country with a box for the country’s name. Lambert conformal conic fitted to the region; answer key.',
        HEAD.concat([Object.assign(pSel('a1country', 'Country', 'CAN', [['CAN', 'Canada'], ['USA', 'United States']]), { rebuild: true })], pickParams(P => P.a1country !== 'USA', P => P.a1country === 'USA'), [pBool('neighNames', 'Name the neighbours (small, grey)', true), pBool('locator', 'Locator map of the country', true),
          pInt('wsCities', 'Other cities to label (largest first)', 0, 0, 5)],
          WS.filter(p => !['include', 'boxMode', 'wordBank'].includes(p.k))),
        (g, P, A, local, { pageIdx }) => {
          if (!window.d3) return 'Map library missing.';
          const d3 = window.d3, key = P.key && pageIdx === 1, Q = fixedStyle(P), id = P.proj === 'auto' ? 'lambert' : P.proj, fs = A1();
          const t = pickA1(P, P.a1country === 'USA' ? 'USA' : 'CAN', !P.a1country);
          const kind = t.p.a3 === 'USA' ? 'state' : /territ/i.test(t.p.t || '') ? 'territory' : 'province';
          const top = header(g, P, A, keyTitle(P.mapTitle || `Name the ${kind} and its capital`, key), P.showProj ? 'Projection: ' + PNAME[id] : '');
          const F = mapFrame(A, top, 12), locW = P.locator ? Math.min(F.w * 0.3, 62) : 0, locH = locW * 0.75, locR = [F.x + F.w - locW - 1, F.y + F.h - locH - 9, locW + 1, locH + 9];
          const v = oneView(Q, F, t, id, 14), proj = v.proj;
          drawA1Views(g, Q, [v], id, P.locator ? [locR] : []);
          const cap = t.p.a3 === 'CAN' ? (CAN_INFO[t.p.pc] ? { n: CAN_INFO[t.p.pc][2], x: CAN_INFO[t.p.pc][4], y: CAN_INFO[t.p.pc][5] } : null) : MAPDATA.caps.find(cp => cp.a3 === 'USA' && cp.k === 1 && cp.a1 === t.p.n);
          const items = [], used = P.locator ? [locR] : [];
          items.push({ a: proj(labelPt(t)), w: 44, h: 6.2, ans: t.p.n, prefix: kind === 'state' ? 'State:' : kind === 'territory' ? 'Territory:' : 'Province:', rings: rings(proj, t), free: true });
          if (cap) { const q = proj([cap.x, cap.y]); provCap(g, q[0], q[1], 1.2); used.push([q[0] - 2, q[1] - 2, 4, 4]); items.push({ a: q, w: 34, h: 5.4, ans: cap.n, prefix: 'Capital:' }); }
          // other big cities: a dot and a box each, skipping any close to the capital or to a bigger one already chosen
          const picked = [], kmApart = (a, b2) => d3.geoDistance([a.x, a.y], [b2.x, b2.y]) * 6371;
          if (P.wsCities > 0) MAPDATA.cities.forEach(ct => {
            if (picked.length >= P.wsCities || ct.a3 !== t.p.a3 || ct.a1 !== t.p.n || (cap && (ct.n === cap.n || kmApart(ct, cap) < 30)) || picked.some(o => kmApart(o, ct) < 30)) return;
            const q = proj([ct.x, ct.y]); if (!q || q[0] < F.x + 4 || q[0] > F.x + F.w - 4 || q[1] < F.y + 4 || q[1] > F.y + F.h - 4) return;
            picked.push(ct); g.circle(q[0], q[1], 0.9, { c: '#222222', w: 0.25 }, '#222222'); used.push([q[0] - 1.5, q[1] - 1.5, 3, 3]);
            items.push({ a: q, w: 28, h: 4.8, ans: ct.n, prefix: 'City:' });
          });
          placeBoxes([v], items, used).forEach(it => drawBox(g, P, it, key, 'blank'));
          if (Q.rivers && Q.riverNames) riverNames(g, Q, v, used);
          if (P.neighNames) v.otherDrawn.filter(d => d.f.p.pc && d.f.p.n).forEach(d => { const q = proj(labelPt(d.f)); if (q && q[0] > F.x && q[0] < F.x + F.w && q[1] > F.y && q[1] < F.y + F.h) labelIn(g, v, d, q, [d.f.p.n], 2.5, used, { italic: true, c: '#8a8a8a' }); });
          if (P.locator) {
            const R = [F.x + F.w - locW - 1, F.y + F.h - locH - 9, locW, locH], whole = layer('w50').find(f => f.p.a3 === t.p.a3), lp = t.p.a3 === 'CAN' ? mkProj('lambert', { lon: -91.87, par: [49, 77] }) : mkProj('lambert', { lon: -96, par: [33, 45] });
            lp.fitExtent([[R[0] + 2, R[1] + 2], [R[0] + R[2] - 2, R[1] + R[3] - 2]], t.p.a3 === 'CAN' ? mainParts(whole, 0.001) : coll(fs.filter(usMain)));
            g.fillRect(R[0], R[1], R[2], R[3], '#ffffff', 1);
            g.clip(R[0], R[1], R[2], R[3], () => { fs.filter(f => f.p.a3 === t.p.a3).forEach(f => { const r = rings(lp, f); if (r.length) g.shape(r, { c: '#555555', w: 0.15 }, f === t ? '#9a9a9a' : null); }); });
            g.rect(R[0], R[1], R[2], R[3], { c: '#222222', w: 0.3 });
            const by = R[1] + R[3] + 1.5; g.rect(R[0], by, R[2], 6, { c: '#222222', w: 0.3 }, '#ffffff'); g.text('Country:', R[0] + 1.2, by + 3, { size: 2.6, bold: true, base: 'middle', c: '#222222' });
            if (key) g.text(t.p.a3 === 'CAN' ? 'Canada' : 'United States', R[0] + R[2] / 2 + 6, by + 3, { size: 3, bold: true, align: 'center', base: 'middle', c: KEYC });
          }
          if (P.north) northArrow(g, proj, F);
          footer(g, P, A, F, proj, [['border', 'Coast and country border']].concat(P.a1Borders === false ? [] : [['a1', 'Border between provinces, territories or states']], cap ? [['prov', 'Capital']] : [], picked.length ? [['city', 'City']] : []), [], P.scaleBar !== 'off');
          return `${t.p.n}${cap ? ', capital ' + cap.n : ''}${picked.length ? '; cities: ' + picked.map(c2 => c2.n).join(', ') : ''}.`;
        }, { page: { orient: 'landscape', wScale: 0.75 }, pages: P => P.key ? 2 : 1 });

      /* ---------- 394 projection comparison ---------- */
      defTemplate(394, 'projection-compare', 'Compare two map projections', CAT,
        'The same world (or continent) in two projections, one above the other, to discuss why maps differ: Mercator against Equal Earth by default (why does Greenland look as big as Africa?). Optional questions and Tissot circles, which show how each projection stretches the same-sized circle.',
        [pText('mapTitle', 'Title', 'Why do maps look different?'), pBool('nameLine', 'Name and date line', true), pSel('projA', 'Top map', 'mercator', PROJ.slice(1)), pSel('projB', 'Bottom map', 'equalearth', PROJ.slice(1)),
          pSel('view', 'Show', 'world', [['world', 'The whole world']].concat(Object.keys(CONT).filter(k => k !== 'Antarctica').map(k => [k, k]))), pBool('tissot', 'Tissot circles (same-sized circles on the ground)', true), pBool('compareQ', 'Questions to answer', true),
          pSel('mapStyle', 'Style', 'outline', [['outline', 'Outline'], ['physical', 'Land and water']]), pBool('lakes', 'Large lakes', false)],
        (g, P, A) => {
          if (!window.d3) return 'Map library missing.';
          const Q = Object.assign({}, P, { labels: 'none', caps: 'none', rivers: false, grat: true, gratStep: '30', palette: 'pastel' });
          const top = header(g, P, A, P.mapTitle || 'Why do maps look different?', ''), qh = P.compareQ ? 26 : 0, mh = (A.y + A.h - top - qh - 8) / 2;
          const world = P.view === 'world', box = CONT[P.view], fs = layer(world ? 'w110' : 'w50');
          [P.projA, P.projB].forEach((id, k) => {
            const y = top + k * (mh + 4), F = { x: A.x, y: y + 5, w: A.w, h: mh - 5 }, lon = world ? 0 : (box[0] + box[2]) / 2, lat = world ? 0 : (box[1] + box[3]) / 2;
            g.text(PNAME[id], A.x, y + 3.5, { size: 3.6, bold: true, c: P.textCol });
            const proj = mkProj(id, { lon, lat }); proj.fitExtent([[F.x + 2, F.y + 2], [F.x + F.w - 2, F.y + F.h - 2]], world ? (id === 'mercator' ? boxGeo([-179.9, -60, 179.9, 80]) : { type: 'Sphere' }) : boxGeo(box));
            drawView(g, Q, { proj, projId: id, rect: [F.x, F.y, F.w, F.h], targets: world ? fs : fs.filter(f => f.p.c === P.view), others: world ? [] : fs.filter(f => f.p.c !== P.view), world: world && id !== 'mercator' && id !== 'plate' });
            if (P.tissot) g.clip(F.x, F.y, F.w, F.h, () => { const circ = window.d3.geoCircle().radius(5); for (let la = -60; la <= 60; la += 30) for (let lo = -150; lo <= 180; lo += 30) { const r = rings(proj, circ.center([lo, la])()); if (r.length) g.shape(r, { c: '#c0392b', w: 0.2 }, 'rgba(192,57,43,0.25)'); } });
          });
          if (P.compareQ) {
            const y0 = A.y + A.h - qh - 4, qs = ['1. Find Greenland and Africa on both maps. Which map shows their true sizes? How can you tell?', '2. Look at the red circles. They are all the same size on the real Earth. Where does each map stretch them most?', '3. Why might sailors use one of these maps, and a classroom the other?'];
            qs.forEach((q, i) => { g.text(q, A.x, y0 + 4 + i * 8, { size: 3, c: P.textCol }); g.line(A.x + 4, y0 + 7.5 + i * 8, A.x + A.w, y0 + 7.5 + i * 8, { c: P.ink, w: 0.15 }); });
          }
          footNotes(g, A, [credit()]);
          return `${PNAME[P.projA]} and ${PNAME[P.projB]}.`;
        }, { page: { orient: 'portrait', wScale: 0.75 } });

      /* ---------- 395 where Canadians live ---------- */
      // Statistics Canada, Census of Population 2021: population and land area (km²) of each province and territory.
      const CAN_POP = { NL: [510550, 370514], PE: [154331, 5686], NS: [969383, 52824], NB: [775610, 71248], QC: [8501833, 1298599], ON: [14223942, 892412],
        MB: [1342153, 552371], SK: [1132505, 577060], AB: [4262635, 634658], BC: [5000879, 920686], YT: [40232, 474712], NT: [41070, 1143793], NU: [36858, 1836994] };
      const DENS = [[0, 0.1], [0.1, 1], [1, 5], [5, 10], [10, 20], [20, Infinity]];
      const DCOL = { warm: ['#fff5e6', '#fde0b8', '#fbbf80', '#f59a4f', '#e06c2c', '#b4441a'], cool: ['#f2f8fc', '#d3e6f3', '#a7cde6', '#6fadd4', '#3f86bd', '#1d5d97'], grey: ['#ffffff', '#e4e4e4', '#c6c6c6', '#a2a2a2', '#7c7c7c', '#555555'] };
      const fmt = n => Math.round(n).toLocaleString('en-CA');
      defTemplate(395, 'canada-population', 'Where Canadians live: population and density map', CAT,
        'Canada in Lambert conformal conic with each province and territory shaded by population density (people per km²) and its cities drawn as circles sized by population, so pupils can see where the population centres are. Optional table of population, land area and density (2021 census), and questions.',
        HEAD.concat([pBool('shade', 'Shade by population density', true), pSel('ramp', 'Shading colours', 'warm', [['warm', 'Warm (yellow to red)'], ['cool', 'Cool (blues)'], ['grey', 'Greyscale']]),
          pInt('nCities', 'Cities shown as circles', 25, 0, 70), pInt('nCityLabels', 'Cities named', 10, 0, 40), pSel('labels', 'Province and territory labels', 'codes', [['none', 'None'], ['codes', 'Codes (ON, QC …)'], ['names', 'Names']]),
          pBool('popTable', 'Table of population, area and density', true), pBool('popQ', 'Questions to answer', true), pBool('lakes', 'Large lakes', true), pBool('lakeNames', 'Name the large lakes', true), pBool('rivers', 'Major rivers', false), Object.assign(pBool('riverNames', 'Name the rivers', false), { on: P => P.rivers }), pBool('a1Borders', 'Province and territory borders', true),
          pSel('proj', 'Projection', 'auto', PROJ), pSel('scaleBar', 'Scale bar', 'km', [['off', 'Off'], ['km', 'Kilometres'], ['mi', 'Miles'], ['both', 'Kilometres and miles']]), pBool('north', 'North arrow', true)]),
        (g, P, A) => {
          if (!window.d3) return 'Map library missing.';
          const id = P.proj === 'auto' ? 'lambert' : P.proj, ramp = DCOL[P.ramp] || DCOL.warm;
          const top = header(g, P, A, P.mapTitle || 'Where Do Canadians Live?', (P.showProj ? 'Projection: ' + PNAME[id] + '. ' : '') + 'Population: Statistics Canada, 2021 Census');
          const side = P.popTable ? 74 : 0, qh = P.popQ ? 20 : 0;
          const F = { x: A.x, y: top, w: A.w - side, h: A.y + A.h - top - 20 - qh };
          const Q = Object.assign({}, P, { mapStyle: 'outline', labels: 'none', caps: 'none', grat: false, lakeNames: false });
          const dIdx = pc => { const v = CAN_POP[pc]; if (!v) return -1; const d = v[0] / v[1]; return DENS.findIndex(([a, b]) => d >= a && d < b); };
          const views = a1Views(Q, F, 'CAN', P.proj); views[0].tint = f => P.shade && dIdx(f.p.pc) >= 0 ? ramp[dIdx(f.p.pc)] : null;
          const drawn = drawA1Views(g, Q, views, id), proj = views[0].proj;
          // cities: circle area proportional to population
          const cities = [], near = (a, c) => window.d3.geoDistance([a.x, a.y], [c.x, c.y]) * 6371 < 50, rOf = p => 0.8 + Math.sqrt(p / 1e6) * 2.5, used = [], v = views[0];
          MAPDATA.cities.filter(c => c.a3 === 'CAN').forEach(c => { if (cities.length < P.nCities && !cities.some(k => near(k, c))) cities.push(c); });
          g.clip(F.x, F.y, F.w, F.h, () => cities.slice().reverse().forEach(c => { const q = proj([c.x, c.y]); if (!q) return; const r = rOf(c.p); g.circle(q[0], q[1], r, { c: '#222222', w: 0.25 }, 'rgba(255,255,255,0.75)'); used.push([q[0] - r, q[1] - r, 2 * r, 2 * r]); }));
          if (P.labels !== 'none') labelFeatures(g, Object.assign({}, P, { labSize: 2.8 }), v, drawn, f => proj(labelPt(f)), f => f.p.pc, f => f.p.n, used, { style: { bold: true } });
          // a city's name beside its circle, in its own province or outside Canada, never in a neighbouring province
          const ids = idsOf(v);
          cities.slice(0, P.nCityLabels).forEach(c => { const q = proj([c.x, c.y]); if (!q) return; const r = rOf(c.p), home = ids ? ids.at(q[0], q[1]) : 0;
            const ok = bx => { if (!ids) return true; const t = ids.at(bx[0] + bx[2] / 2, bx[1] + bx[3] / 2); return t <= 0 || t === home; };
            for (const sz of sizes(2.5, PT6 - 1e-6)) { const nm = capName(c.n), w = g.textWidth(nm, sz) + 0.4, h = sz * 1.05, b = openSpot(v.space, null, v.rect, q, w, h, used, r + w / 2 + 4, ok);
              if (b) { used.push(b); g.text(nm, b[0] + b[2] / 2, b[1] + b[3] / 2, { size: sz, italic: true, align: 'center', base: 'middle', c: '#111111' }); break; } } });
          nameWater(g, P, [v], used);
          if (P.north) northArrow(g, proj, F);
          // legend: density classes and circle sizes
          let y = F.y + F.h + 3, x = A.x;
          if (P.scaleBar !== 'off') { scaleBar(g, P, proj, F, x, y, 40); x += 62; }
          if (P.shade) { g.text('People per km²', x, y + 1, { size: 2.6, bold: true, c: P.textCol }); const lab = ['under 0.1', '0.1 to 1', '1 to 5', '5 to 10', '10 to 20', '20 or more'];
            lab.forEach((t, i) => { const xx = x + i * 19; g.rect(xx, y + 2.6, 5, 3.2, { c: '#444444', w: 0.2 }, ramp[i]); g.text(t, xx + 6, y + 5, { size: 2.2, c: P.textCol }); }); x += 6 * 19 + 4; }
          if (P.nCities) { g.text('City population', x, y + 1, { size: 2.6, bold: true, c: P.textCol }); let xx = x; [[100000, '100,000'], [1e6, '1 million'], [5e6, '5 million']].forEach(([p, t]) => { const r = rOf(p); g.circle(xx + r, y + 9 - r, r, { c: '#222222', w: 0.25 }, '#ffffff'); g.text(t, xx + 2 * r + 1, y + 8.5, { size: 2.2, c: P.textCol }); xx += 2 * r + g.textWidth(t, 2.2) + 4; }); }
          if (P.popTable) {
            const tx = F.x + F.w + 4, tw = side - 4, rows = Object.entries(CAN_POP).sort((a, b) => b[1][0] - a[1][0]), lh = Math.min(5.6, (F.h - 12) / (rows.length + 2));
            g.text('Province or territory', tx, F.y + 3, { size: 2.4, bold: true, c: P.textCol }); g.text('People', tx + tw * 0.62, F.y + 3, { size: 2.4, bold: true, align: 'right', c: P.textCol }); g.text('per km²', tx + tw, F.y + 3, { size: 2.4, bold: true, align: 'right', c: P.textCol });
            let tot = 0, area = 0;
            rows.forEach(([pc, [pop, ar]], i) => { const yy = F.y + 4.5 + (i + 1) * lh; tot += pop; area += ar; if (i % 2 === 0) g.fillRect(tx - 1, yy - lh * 0.72, tw + 1, lh, '#f3f3f3', 1);
              if (P.shade) g.rect(tx, yy - 2.4, 2.6, 2.6, { c: '#444444', w: 0.15 }, ramp[dIdx(pc)]);
              g.text(CAN_INFO[pc][0], tx + (P.shade ? 3.6 : 0), yy, { size: 2.3, c: P.textCol }); g.text(fmt(pop), tx + tw * 0.62, yy, { size: 2.3, align: 'right', c: P.textCol }); const d = pop / ar; g.text(d < 1 ? d.toFixed(2) : d.toFixed(1), tx + tw, yy, { size: 2.3, align: 'right', c: P.textCol }); });
            const yy = F.y + 4.5 + (rows.length + 1.3) * lh; g.line(tx, yy - lh * 0.7, tx + tw, yy - lh * 0.7, { c: '#444444', w: 0.2 });
            g.text('Canada', tx, yy, { size: 2.4, bold: true, c: P.textCol }); g.text(fmt(tot), tx + tw * 0.62, yy, { size: 2.4, bold: true, align: 'right', c: P.textCol }); g.text((tot / area).toFixed(1), tx + tw, yy, { size: 2.4, bold: true, align: 'right', c: P.textCol });
          }
          // the Statistics Canada Open Licence asks for this notice, word for word, on any product made from its figures;
          // the questions move up when the notices take more than their two lines (the Spanish page adds a translation)
          const noteLines = footNotes(g, A, [STATCAN, credit(true)]);
          if (P.popQ) {
            const y0 = A.y + A.h - qh - 5.5 - Math.max(0, noteLines - 2) * 2.5, qs /* 2.5 mm higher than before, to leave room for the two notice lines under the last answer line */ = ['1. Where are most of the big circles? What do you notice about where they are?', '2. Which province or territory has the most people? Which has the most people per square kilometre?', '3. Why do you think so few people live in the North? Give two reasons.'];
            qs.forEach((q, i) => { g.text(q, A.x, y0 + 3.5 + i * 6.4, { size: 2.8, c: P.textCol }); g.line(A.x + 4, y0 + 6.4 + i * 6.4, A.x + A.w, y0 + 6.4 + i * 6.4, { c: P.ink, w: 0.15 }); });
          }
          return `${cities.length} cities, ${PNAME[id]}.`;
        }, { page: { orient: 'landscape', wScale: 0.75 } });

      /* ---------- 396 Canada's rivers and lakes ---------- */
      const OCEANS = [['Pacific Ocean', -136, 49.5], ['Beaufort Sea', -138, 71.5], ['Arctic Ocean', -125, 78.5], ['Baffin Bay', -66, 73], ['Hudson Bay', -86, 59], ['Labrador Sea', -55.5, 57.5], ['Atlantic Ocean', -57, 43.6], ['James Bay', -80.5, 53]];
      const RIVW = r => r <= 4 ? 0.6 : r <= 7 ? 0.45 : r <= 9 ? 0.32 : r <= 10 ? 0.24 : r <= 11 ? 0.18 : 0.13;
      defTemplate(396, 'canada-waterways', 'Canada’s rivers and lakes (waterways map)', CAT,
        'Every river, stream and lake in Natural Earth’s detailed North American set for Canada (about 2,500 river pieces and 1,250 lakes), on all of Canada or one province or territory. Show every stream, or only the larger ones; name the main rivers, the lakes and the oceans and bays. The Great Lakes always carry their full names. Lambert conformal conic by default.',
        HEAD.concat([Object.assign(pSel('wwView', 'Show', 'CAN', [['CAN', 'All of Canada'], ['one', 'One province or territory']]), { rebuild: true }), pickParams(P => P.wwView === 'one', () => false)[0],
          pSel('wwDetail', 'Rivers and streams', 'all', [['all', 'All of them, down to small streams'], ['more', 'Medium and large rivers'], ['major', 'Major rivers only']]),
          pSel('wwStyle', 'Style', 'colour', [['colour', 'Blue water on tinted land'], ['outline', 'Black and white (for colouring)']]),
          pBool('riverNames', 'Name the main rivers', true), pBool('lakeNames', 'Name the large lakes', true), pBool('oceanNames', 'Name the oceans and bays', true), pBool('provNames', 'Name the provinces and territories', false), pBool('a1Borders', 'Province and territory borders', true),
          pSel('proj', 'Projection', 'auto', PROJ), pSel('scaleBar', 'Scale bar', 'km', [['off', 'Off'], ['km', 'Kilometres'], ['mi', 'Miles'], ['both', 'Kilometres and miles']]), pBool('north', 'North arrow', true), pBool('legend', 'Legend', true)]),
        (g, P, A) => {
          if (!window.d3 || !MAPDATA.cwr) return 'Map library missing.';
          const id = P.proj === 'auto' ? 'lambert' : P.proj, bw = P.wwStyle === 'outline', WC = bw ? '#222222' : '#2b6cb0', fs = A1();
          const Q = Object.assign({}, P, { mapStyle: bw ? 'outline' : 'physical', labels: 'none', caps: 'none', grat: false, lakes: false, rivers: false });
          let views, title, t = null;
          if (P.wwView === 'one') {
            t = pickA1(P, 'CAN', !P.a1pickCAN && /\|CAN$/.test(String(P.a1pick || '')));
            title = P.mapTitle || `Rivers and Lakes of ${t.p.n}`;
          } else title = P.mapTitle || 'Rivers and Lakes of Canada';
          const top = header(g, P, A, title, P.showProj ? 'Projection: ' + PNAME[id] : ''), F = mapFrame(A, top, 12);
          views = t ? [oneView(Q, F, t, id, 6)] : a1Views(Q, F, 'CAN', P.proj);
          const drawn = drawA1Views(g, Q, views, id), v = views[0], proj = v.proj, maxR = P.wwDetail === 'major' ? 8 : P.wwDetail === 'more' ? 9 : 10;
          let nR = 0, nL = 0; const used = [];
          g.clip(F.x, F.y, F.w, F.h, () => {
            layer('cwl').forEach(f => { if (!lakeBigEnough(v, f, 0.5)) return; const r = rings(proj, f); if (!r.length) return; const b = bboxOf(r); if (b[2] < F.x || b[0] > F.x + F.w || b[3] < F.y || b[1] > F.y + F.h) return; nL++; g.shape(r, { c: WC, w: 0.15 }, bw ? '#ffffff' : OCEAN); const sm = Math.max(b[2] - b[0], b[3] - b[1]) < 4; if (sm) r.soft = true; v.lakeOf.set(f, r); v.ink.push({ rs: r, w: 0.15, soft: sm }); r.forEach(x => v.lakeRings.push(x)); v.lakeSets.push(r); });
            const byW = new Map(); layer('cwr').forEach(f => { if (f.p.r > maxR) return; const w = RIVW(f.p.r), rs = rings(proj, f); if (rs.some(r => r.some(([x, y]) => x > F.x && x < F.x + F.w && y > F.y && y < F.y + F.h))) nR++; rs.forEach(r => { if (!byW.has(w)) byW.set(w, []); byW.get(w).push(r); }); });
            [...byW.keys()].sort((a, b) => a - b).forEach(w => { g.polys(byW.get(w), { c: WC, w, join: 'round', cap: 'round' }); v.ink.push({ rs: byW.get(w), w, soft: w < RIVW(7), river: true }); });
            v.labelHard = true; v.hasRivers = true; // so many streams that names may cross the thin ones (never a main river, coast or border); a lake's name may sit across its shore and the streams on a halo
          });
          prepSpace(views);
          const put = (txt, q, s0, maxD, st) => { for (const sz of sizes(s0, floorOf(s0))) { const w = g.textWidth(txt, sz) + 0.4, h = sz * 1.05, b = openSpot(v.space, null, v.rect, q, w, h, used, maxD); if (b) { used.push(b); g.text(txt, b[0] + b[2] / 2, b[1] + b[3] / 2, Object.assign({ size: sz, align: 'center', base: 'middle' }, st)); return true; } } return false; };
          if (P.oceanNames) OCEANS.forEach(([n, lo, la]) => { const q = proj([lo, la]); if (!q || q[0] < F.x + 4 || q[0] > F.x + F.w - 4 || q[1] < F.y + 3 || q[1] > F.y + F.h - 3) return; put(n, q, 3, 14, { italic: true, bold: true, c: bw ? '#444444' : '#1f5f99' }); });
          if (P.lakeNames) lakeLabels(g, Object.assign({}, P, { labSize: 3 }), v, used, 'cwl', 9, bw ? '#333333' : '#1f5f99');
          if (P.riverNames) riverNames(g, P, v, used, { key: 'cwr', max: t ? 9 : 7, size: PT6, col: bw ? '#333333' : '#1f4f80' });
          if (P.provNames) drawn.forEach(d => { const q = d.v.proj(labelPt(d.f)); if (q) labelIn(g, d.v, d, q, [d.f.p.n.toUpperCase(), d.f.p.pc], 2.6, used, { bold: true, c: '#7a7a7a' }); });
          if (P.north) northArrow(g, proj, F);
          const leg = [['border', 'Coast and country border']].concat(P.a1Borders === false ? [] : [['a1', 'Provincial or territorial border']]);
          footer(g, P, A, F, proj, leg, [], P.scaleBar !== 'off');
          if (P.legend) { const x = A.x + A.w - 72, y = F.y + F.h + 4; g.line(x, y, x + 6, y, { c: WC, w: 0.45 }); g.text('River', x + 7.5, y + 1, { size: 2.6, c: P.textCol }); g.line(x + 20, y, x + 26, y, { c: WC, w: 0.15 }); g.text('Stream', x + 27.5, y + 1, { size: 2.6, c: P.textCol }); g.rect(x + 42, y - 1.3, 5, 2.6, { c: WC, w: 0.15 }, bw ? '#ffffff' : OCEAN); g.text('Lake', x + 48.5, y + 1, { size: 2.6, c: P.textCol }); }
          return `${nR} rivers and streams, ${nL} lakes, ${PNAME[id]}.`;
        }, { page: { orient: 'landscape', wScale: 0.75 } });

      /* ---------- 404 the Earth at night and 405 road maps ---------- */
      /** A zlib stream (RFC 1950 and 1951) to bytes; small and synchronous, for the night-light grid in mapdata-extra.js. */
      function inflate(src, size) {
        let pos = 2, bit = 0, bits = 0, n = 0, out = new Uint8Array(size || src.length * 4);
        const room = k => { if (n + k <= out.length) return; let m = out.length * 2; while (m < n + k) m *= 2; const o = new Uint8Array(m); o.set(out.subarray(0, n)); out = o; };
        const get = k => { while (bits < k) { if (pos >= src.length) throw new Error('inflate: data ends early'); bit |= src[pos++] << bits; bits += 8; } const v = bit & ((1 << k) - 1); bit >>>= k; bits -= k; return v; };
        const build = lens => { const cnt = new Uint16Array(16), off = new Uint16Array(16), sym = new Uint16Array(lens.length); lens.forEach(l => cnt[l]++); cnt[0] = 0; for (let i = 1; i < 16; i++) off[i] = off[i - 1] + cnt[i - 1]; lens.forEach((l, s) => { if (l) sym[off[l]++] = s; }); return { cnt, sym }; };
        const decode = h => { let code = 0, first = 0, idx = 0; for (let l = 1; l < 16; l++) { code |= get(1); const c = h.cnt[l]; if (code < first + c) return h.sym[idx + code - first]; idx += c; first = (first + c) << 1; code <<= 1; } throw new Error('inflate: bad code'); };
        const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
        const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
        const fl = []; for (let i = 0; i < 288; i++) fl.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
        const FL = build(fl), FD = build(new Array(30).fill(5)), ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
        let last;
        do {
          last = get(1); const type = get(2);
          if (type === 0) { bit = 0; bits = 0; const len = src[pos] | (src[pos + 1] << 8); pos += 4; room(len); out.set(src.subarray(pos, pos + len), n); n += len; pos += len; continue; }
          if (type === 3) throw new Error('inflate: bad block');
          let lt = FL, dt = FD;
          if (type === 2) {
            const hl = get(5) + 257, hd = get(5) + 1, hc = get(4) + 4, cl = new Array(19).fill(0);
            for (let i = 0; i < hc; i++) cl[ORD[i]] = get(3);
            const ch = build(cl), lens = [];
            while (lens.length < hl + hd) { const s = decode(ch); if (s < 16) lens.push(s); else { const [v, r] = s === 16 ? [lens[lens.length - 1], 3 + get(2)] : s === 17 ? [0, 3 + get(3)] : [0, 11 + get(7)]; for (let i = 0; i < r; i++) lens.push(v); } }
            lt = build(lens.slice(0, hl)); dt = build(lens.slice(hl, hl + hd));
          }
          for (;;) {
            const s = decode(lt);
            if (s < 256) { room(1); out[n++] = s; }
            else if (s === 256) break;
            else { const i = s - 257, len = LB[i] + get(LE[i]), dc = decode(dt), dist = DB[dc] + get(DE[dc]); room(len); for (let j = 0; j < len; j++, n++) out[n] = out[n - dist]; }
          }
        } while (!last);
        return out.subarray(0, n);
      }
      MAPDATA.inflate = inflate; // the flags of the world are packed the same way (mod-world-flags.js)
      /** The night-light grid, unpacked once: one byte a cell, 0 (dark) to lv (brightest), rows from lat0 southward. */
      function nightGrid() {
        if (_cache.night !== undefined) return _cache.night;
        const N = MAPDATA.night; if (!N || typeof atob !== 'function') return (_cache.night = null);
        try { const bin = atob(N.z), z = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) z[i] = bin.charCodeAt(i); const px = inflate(z, N.w * N.h); if (px.length < N.w * N.h) return (_cache.night = null); return (_cache.night = { w: N.w, h: N.h, lon0: N.lon0, lat0: N.lat0, d: N.d, lv: N.lv, px, mip: [] }); }
        catch (e) { return (_cache.night = null); }
      }
      /** The grid at 1/2^L the size (L >= 1), each cell the mean of the cells it covers, times 8 (so dim towns are not lost). */
      function nightMip(N, L) {
        if (N.mip[L]) return N.mip[L];
        const f = 1 << L, w = Math.ceil(N.w / f), h = Math.ceil(N.h / f), out = new Uint8Array(w * h), src = N.px;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, k = 0; for (let j = y * f; j < Math.min(N.h, y * f + f); j++) { const row = j * N.w; for (let i = x * f; i < Math.min(N.w, x * f + f); i++) { s += src[row + i]; k++; } } out[y * w + x] = Math.min(255, Math.round(s * 8 / k)); }
        return (N.mip[L] = { w, h, px: out, d: N.d * f, sc: 1 / 8 });
      }
      const traceOn = (c, rs) => rs.forEach(r => { if (r.length < 2) return; c.moveTo(r[0][0], r[0][1]); for (let i = 1; i < r.length; i++) c.lineTo(r[i][0], r[i][1]); c.closePath(); });
      /**
       * The night picture of a view, as one image under the map's lines: ocean, land and lakes in their colours, then each
       * place's light from the Black Marble grid (bilinear, at the grid size that suits the image's pixel size). The image
       * is about 10 pixels a millimetre in SVG, PDF and AI files, 300 dpi in PNG, and the screen's own size on screen.
       * False when there is no canvas to draw it in (the map then has plain colours).
       */
      function nightImage(g, v, land, lakes, sty) {
        const R = v.rect, cRec = !!g.c.ops, res = Math.max(2, Math.min(12, g.screen ? g.k : cRec ? 10 : (g.k || 10)));
        let W = Math.ceil(R[2] * res), H = Math.ceil(R[3] * res); const big = W * H / 36e6; if (big > 1) { W = Math.ceil(W / Math.sqrt(big)); H = Math.ceil(H / Math.sqrt(big)); }
        const k = W / R[2], cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext && cv.getContext('2d');
        if (!c || !c.getImageData || !c.putImageData || !c.setTransform) return false;
        const N = nightGrid(); if (!N) return false;
        c.setTransform(k, 0, 0, k, -R[0] * k, -R[1] * k);
        const col = a => `rgb(${a[0]},${a[1]},${a[2]})`;
        c.fillStyle = col(sty.ocean); c.beginPath(); if (v.world) traceOn(c, rings(v.proj, { type: 'Sphere' })); else c.rect(R[0], R[1], R[2], R[3]); c.fill();
        c.fillStyle = col(sty.land); land.forEach(f => { const rs = rings(v.proj, f); if (!rs.length) return; c.beginPath(); traceOn(c, rs); c.fill(); });
        c.fillStyle = col(sty.ocean); lakes.forEach(f => { const rs = rings(v.proj, f); if (!rs.length) return; c.beginPath(); traceOn(c, rs); c.fill(); });
        const img = c.getImageData(0, 0, W, H), d = img.data; if (!d || d.length < W * H * 4) return false;
        // where each pixel is on the ground: the projection turned back on a coarse grid, filled in between
        const S = 4, GW = Math.ceil(W / S) + 1, GH = Math.ceil(H / S) + 1, gx = new Float64Array(GW * GH), gy = new Float64Array(GW * GH), gok = new Uint8Array(GW * GH);
        const inv = (px, py) => { const p = v.proj.invert([R[0] + px / k, R[1] + py / k]); return p && isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[1]) <= 90 ? p : null; };
        for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const p = inv(i * S, j * S); if (p) { gx[j * GW + i] = p[0]; gy[j * GW + i] = p[1]; gok[j * GW + i] = 1; } }
        // the grid level whose cell is about one pixel: measured near the middle of the image
        const mi = Math.floor(GH / 2) * GW + Math.floor(GW / 2);
        let fp = 1; if (gok[mi] && gok[mi + 1] && gok[mi + GW]) { let dx = Math.abs(gx[mi + 1] - gx[mi]); if (dx > 180) dx = 360 - dx; fp = Math.max(dx, Math.abs(gy[mi + GW] - gy[mi])) / S / N.d; }
        const L = Math.max(0, Math.min(5, Math.floor(Math.log2(Math.max(1, fp))))), G = L ? nightMip(N, L) : { w: N.w, h: N.h, px: N.px, d: N.d, sc: 1 };
        const gw = G.w, gh = G.h, gp = G.px, gd = G.d, sc = G.sc / N.lv;
        const sample = (lon, lat) => {
          const x = (lon - N.lon0) / gd - 0.5, y = (N.lat0 - lat) / gd - 0.5; if (y < 0 || y >= gh - 1) return 0;
          let x0 = Math.floor(x); const fx = x - x0, y0 = Math.floor(y), fy = y - y0; x0 = ((x0 % gw) + gw) % gw; const x1 = (x0 + 1) % gw, r0 = y0 * gw, r1 = r0 + gw;
          return ((gp[r0 + x0] * (1 - fx) + gp[r0 + x1] * fx) * (1 - fy) + (gp[r1 + x0] * (1 - fx) + gp[r1 + x1] * fx) * fy) * sc;
        };
        const lo = sty.lightLo, hi = sty.lightHi, gain = sty.gain;
        for (let py = 0; py < H; py++) {
          const j = Math.floor(py / S), fy = py / S - j;
          for (let px = 0; px < W; px++) {
            const o = (py * W + px) * 4;
            if (d[o + 3] < 128) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 255; continue; } // off the globe: paper
            const i = Math.floor(px / S), fx = px / S - i, a = j * GW + i;
            let lon, lat;
            if (gok[a] && gok[a + 1] && gok[a + GW] && gok[a + GW + 1]) {
              const b0 = gx[a], u = q => { let t = q - b0; if (t > 180) t -= 360; else if (t < -180) t += 360; return t; };
              lon = b0 + (u(gx[a]) * (1 - fx) + u(gx[a + 1]) * fx) * (1 - fy) + (u(gx[a + GW]) * (1 - fx) + u(gx[a + GW + 1]) * fx) * fy;
              lat = (gy[a] * (1 - fx) + gy[a + 1] * fx) * (1 - fy) + (gy[a + GW] * (1 - fx) + gy[a + GW + 1] * fx) * fy;
            } else { const p = inv(px, py); if (!p) continue; lon = p[0]; lat = p[1]; }
            const t = sample(lon, lat); if (t <= 0.004) continue;
            const al = Math.min(1, t * gain), tt = Math.min(1, t * 1.3);
            for (let ch = 0; ch < 3; ch++) d[o + ch] = Math.round(d[o + ch] * (1 - al) + (lo[ch] + (hi[ch] - lo[ch]) * tt) * al);
          }
        }
        c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(img, 0, 0);
        g.clip(R[0], R[1], R[2], R[3], () => g.c.drawImage(cv, R[0], R[1], W / k, H / k));
        return true;
      }
      const NR_VIEWS = [['CAN', 'Canada'], ['North America', 'North America'], ['South America', 'South America'], ['Europe', 'Europe'], ['Africa', 'Africa'], ['Asia', 'Asia'], ['Oceania', 'Oceania (Australia and the Pacific)'], ['world', 'The whole world']];
      /** The view for the night and road maps: Canada (provinces, Lambert), one continent or the world (Equal Earth). */
      function nrView(P, F) {
        if (P.view === 'CAN') { const v = a1Views(P, F, 'CAN', P.proj)[0]; v.projId = P.proj === 'auto' ? 'lambert' : P.proj; return v; }
        const world = P.view === 'world', box = CONT[P.view] || CONT.Africa, id = P.proj === 'auto' ? 'equalearth' : P.proj;
        const proj = mkProj(id, { lon: world ? 0 : (box[0] + box[2]) / 2, lat: world ? 0 : (box[1] + box[3]) / 2 }), ext = [[F.x + 3, F.y + 3], [F.x + F.w - 3, F.y + F.h - 3]];
        if (world) proj.fitExtent(ext, id === 'mercator' ? boxGeo([-179.9, -60, 179.9, 80]) : { type: 'Sphere' }); else proj.fitExtent(ext, boxGeo(box));
        const fs = layer(world ? 'w110' : 'w50');
        return { proj, projId: id, rect: [F.x, F.y, F.w, F.h], targets: world ? fs : fs.filter(f => f.p.c === P.view), others: world ? [] : fs.filter(f => f.p.c !== P.view), world: world && id !== 'mercator' && id !== 'plate' };
      }
      const nrTitle = (P, what) => P.mapTitle || (P.view === 'CAN' ? 'Canada' : P.view === 'world' ? (what === 'night' ? 'The Earth' : 'The World') : P.view) + (what === 'night' ? ' at Night' : ': Roads and Routes of Travel');
      /** Names of the provinces (Canada) or the countries (a continent or the world). */
      function nrNames(g, P, v, drawn, used, style) {
        if (P.view === 'CAN') return labelFeatures(g, P, v, drawn, f => v.proj(labelPt(f)), f => f.p.pc, f => f.p.n, used, { style });
        return labelFeatures(g, P, v, drawn, f => f.p.lx != null && visible(v.proj, [f.p.lx, f.p.ly], v.projId) ? v.proj([f.p.lx, f.p.ly]) : null, f => f.p.a3, f => f.p.n, used, { style });
      }
      const NR_COMMON = [pSel('view', 'Show', 'CAN', NR_VIEWS), pSel('proj', 'Projection', 'auto', PROJ)];

      defTemplate(404, 'night-map', 'The Earth at night', CAT,
        'Canada, a continent or the whole world at night, with the lights of its cities, towns, roads and oil and gas fields as seen from space (NASA Black Marble, 2016). Dark night sky, or a light page that saves ink; province or country names and borders to choose. The lights are a picture under vector lines and names.',
        HEAD.concat(NR_COMMON, [pSel('nightStyle', 'Style', 'dark', [['dark', 'Night sky (dark)'], ['paper', 'Light page (saves ink)']]), pSel('glow', 'Lights', '1', [['0.7', 'Softer'], ['1', 'Normal'], ['1.6', 'Brighter']]),
          pSel('labels', 'Labels', 'names', [['none', 'None'], ['names', 'Names'], ['codes', 'Codes (CAN, ON …)']]), pLen('labSize', 'Label size', 2.6, 1.8, 8, 0.1), pBool('borders', 'Country borders', true), pBool('a1Borders', 'Province and state borders (Canada view)', true),
          pSel('scaleBar', 'Scale bar', 'auto', [['auto', 'Automatic'], ['off', 'Off'], ['km', 'Kilometres'], ['mi', 'Miles'], ['both', 'Kilometres and miles']]), pBool('north', 'North arrow', true), pBool('legend', 'Legend', true)]),
        (g, P, A) => {
          if (!window.d3) return 'Map library missing.';
          const dark = P.nightStyle !== 'paper', top = header(g, P, A, nrTitle(P, 'night'), P.showProj ? 'Projection: ' + PNAME[P.proj === 'auto' ? (P.view === 'CAN' ? 'lambert' : 'equalearth') : P.proj] : '');
          const F = mapFrame(A, top, 12), v = nrView(P, F), proj = v.proj, R = v.rect;
          v.ink = []; v.lakeRings = []; v.lakeSets = []; v.otherDrawn = []; if (!v.world) proj._ll = viewLL(proj, R); if (v.a1) detailDrawn = true;
          const sty = dark ? { ocean: [9, 13, 30], land: [30, 34, 52], lightLo: [255, 150, 45], lightHi: [255, 246, 214], gain: 1.7 * +P.glow, line: '#7d88a8', inner: '#59627e', text: '#dfe5f2', halo: 'rgba(9,13,30,0.85)' }
            : { ocean: [232, 238, 246], land: [255, 255, 255], lightLo: [240, 170, 60], lightHi: [140, 45, 0], gain: 2.2 * +P.glow, line: '#666666', inner: '#9a9a9a', text: '#222222', halo: HALO };
          const land = v.targets.concat(v.others || []), lakes = layer('lakes').filter(f => lakeBigEnough(v, f, 2));
          const pic = nightImage(g, v, land, lakes, sty);
          const drawn = [];
          g.clip(R[0], R[1], R[2], R[3], () => {
            const cs = a => `rgb(${a[0]},${a[1]},${a[2]})`;
            if (!pic) { if (v.world) g.shape(rings(proj, { type: 'Sphere' }), null, cs(sty.ocean)); else g.fillRect(R[0], R[1], R[2], R[3], cs(sty.ocean), 1); }
            land.forEach(f => { const r = rings(proj, f); if (!r.length) return; if (!pic) g.shape(r, null, cs(sty.land)); if (v.targets.includes(f)) drawn.push({ f, r }); });
            if (!pic) lakes.forEach(f => { const r = rings(proj, f); if (r.length) g.shape(r, null, cs(sty.ocean)); });
            const lw = { c: sty.line, w: 0.2, join: 'round' };
            if (v.a1) {
              const net = a1Net(), inner = P.a1Borders === false ? null : { c: sty.inner, w: 0.15, dash: [1.2, 0.8], join: 'round' };
              drawA1Lines(g, Object.assign({}, P, { a1Borders: !!inner }), v, net, { coast: lw, grey: P.borders ? { c: sty.inner, w: 0.15, join: 'round' } : lw, edge: lw, inT: inner || lw, inO: inner || lw });
              (v.others || []).forEach(f => { if (!net.idx.has(f)) { const r = rings(proj, f); if (r.length) { g.shape(r, P.borders ? { c: sty.inner, w: 0.15, join: 'round' } : null, null); v.ink.push({ rs: r, w: 0.15 }); } } });
            } else land.forEach(f => { const r = rings(proj, f); if (!r.length) return; g.shape(r, P.borders ? (v.targets.includes(f) ? lw : { c: sty.inner, w: 0.15, join: 'round' }) : null, null); v.ink.push({ rs: r, w: 0.2 }); });
            lakes.forEach(f => { const r = rings(proj, f); if (!r.length) return; g.shape(r, { c: sty.inner, w: 0.12 }, null); v.lakeRings.push(...r); v.lakeSets.push(r); });
            if (v.world) { const sp = rings(proj, { type: 'Sphere' }); g.shape(sp, { c: '#222222', w: 0.3 }, null); v.ink.push({ rs: sp, w: 0.3 }); }
          });
          g.rect(R[0], R[1], R[2], R[3], { c: '#222222', w: 0.35 });
          prepSpace([v]);
          const used = [];
          if (P.labels !== 'none') nrNames(g, P, v, drawn, used, { c: sty.text, haloC: sty.halo, bold: P.view === 'CAN' });
          if (P.north && v.projId !== 'globe' && P.view !== 'world') northArrow(g, proj, F, dark ? '#dfe5f2' : null);
          extraCredit = 'Night lights: NASA Earth Observatory, Black Marble 2016 (public domain).';
          footer(g, P, A, F, proj, [], [], P.scaleBar !== 'off' && (P.scaleBar !== 'auto' || P.view !== 'world'));
          if (P.legend) { // a strip from dark to bright
            const x = A.x + A.w - 70, y = F.y + F.h + 3; g.text('No light', x - 1.5, y + 1.6, { size: 2.4, align: 'right', c: P.textCol });
            for (let i = 0; i < 10; i++) { const t = i / 9, al = Math.min(1, t * sty.gain), tt = Math.min(1, t * 1.3), cc = [0, 1, 2].map(ch => Math.round(sty.land[ch] * (1 - al) + (sty.lightLo[ch] + (sty.lightHi[ch] - sty.lightLo[ch]) * tt) * al)); g.rect(x + i * 4, y, 4, 2.6, null, `rgb(${cc[0]},${cc[1]},${cc[2]})`); }
            g.rect(x, y, 40, 2.6, { c: '#222222', w: 0.15 }); g.text('Bright light', x + 41.5, y + 1.6, { size: 2.4, c: P.textCol });
          }
          return `${v.projId ? PNAME[v.projId] : ''}${pic ? '' : ' (lights need a canvas)'}.`;
        }, { page: { orient: 'landscape', wScale: 0.75 } });

      const ROAD_ST = { colour: [{ c: '#c0392b', w: 0.55 }, { c: '#e08a1e', w: 0.38 }, { c: '#8c8c8c', w: 0.18 }, { c: '#2b6cb0', w: 0.25, dash: [1.2, 0.8] }], bw: [{ c: '#111111', w: 0.55 }, { c: '#444444', w: 0.33 }, { c: '#9a9a9a', w: 0.16 }, { c: '#555555', w: 0.22, dash: [1.2, 0.8] }] };
      const RAIL_ST = { colour: [[{ c: '#2d2d2d', w: 0.5 }, { c: '#ffffff', w: 0.22, dash: [1.4, 1.4] }], [{ c: '#4a4a4a', w: 0.2 }], [{ c: '#4a4a4a', w: 0.2, dash: [0.6, 0.6] }]] };
      RAIL_ST.bw = RAIL_ST.colour;
      defTemplate(405, 'road-map', 'Road map', CAT,
        'The roads and railways of Canada, a continent or the whole world, to see where people live most densely and the paths of travel between them: expressways and major highways, secondary highways, other roads, ferry routes, main railway lines and other railways, each drawn its own way (Natural Earth roads and railroads). In colour or black and white; borders, large lakes, scale bar and north arrow. No names unless you turn them on: province or country names, capitals and lake names are options.',
        HEAD.concat(NR_COMMON, [pSel('roadDetail', 'Roads', 'all', [['all', 'All of them'], ['main', 'Highways only'], ['major', 'Major highways only']]), pBool('ferries', 'Ferry routes', true), pSel('rail', 'Railways', 'all', [['all', 'All of them'], ['main', 'Main lines only'], ['none', 'None']]), pSel('roadStyle', 'Colours', 'colour', [['colour', 'Colour'], ['bw', 'Black and white']])],
          STYLE.filter(p => ['labels', 'labSize', 'a1Borders', 'caps', 'capLabels', 'lakes', 'lakeNames', 'scaleBar', 'north', 'legend'].includes(p.k)).map(p => ({ labels: 'none', caps: 'none', capLabels: false, lakeNames: false })[p.k] !== undefined ? Object.assign({}, p, { def: ({ labels: 'none', caps: 'none', capLabels: false, lakeNames: false })[p.k] }) : p)),
        (g, P, A) => {
          if (!window.d3) return 'Map library missing.';
          const top = header(g, P, A, nrTitle(P, 'roads'), P.showProj ? 'Projection: ' + PNAME[P.proj === 'auto' ? (P.view === 'CAN' ? 'lambert' : 'equalearth') : P.proj] : '');
          const F = mapFrame(A, top, 12), v = nrView(P, F), proj = v.proj, R = v.rect, Q = Object.assign({}, P, { mapStyle: 'outline', grat: false, rivers: false, labels: P.labels === 'numbers' ? 'names' : P.labels });
          const drawn = drawView(g, Q, v), ST = ROAD_ST[P.roadStyle] || ROAD_ST.colour, maxR = P.roadDetail === 'major' ? 1 : P.roadDetail === 'main' ? 2 : 3;
          const byR = [[], [], [], []]; let n = 0;
          layer('roads').forEach(f => { const r = f.p.r; if (r === 4 ? !P.ferries : r > maxR) return; rings(proj, f).forEach(l => { byR[r - 1].push(l); n++; }); });
          const RS = RAIL_ST[P.roadStyle] || RAIL_ST.colour, byL = [[], [], []]; let nl = 0;
          if (P.rail !== 'none' && MAPDATA.rail) layer('rail').forEach(f => { const r = f.p.r; if (r === 2 && P.rail === 'main') return; if (r === 3 && !P.ferries) return; rings(proj, f).forEach(l => { byL[r - 1].push(l); nl++; }); });
          g.clip(R[0], R[1], R[2], R[3], () => {
            // beyond the mapped country or continent the roads are pale; inside it (a clip to its land) in full
            const all = byR.flat().concat(byL.flat()); if (all.length) { g.polys(all, { c: '#cfcfcf', w: 0.15, join: 'round', cap: 'round' }); v.ink.push({ rs: all, w: 0.15, soft: true }); }
            const c = g.c; c.save(); c.beginPath(); drawn.forEach(d => traceOn(c, d.r)); c.clip();
            try {
              [3, 2, 1, 0].forEach(i => { if (!byR[i].length) return; g.polys(byR[i], Object.assign({ join: 'round', cap: 'round' }, ST[i])); v.ink.push({ rs: byR[i], w: ST[i].w, soft: i >= 2 }); });
              [2, 1, 0].forEach(i => { if (!byL[i].length) return; RS[i].forEach(st => g.polys(byL[i], Object.assign({ join: 'round', cap: 'butt' }, st))); v.ink.push({ rs: byL[i], w: RS[i][0].w, soft: i >= 1 }); });
            } finally { c.restore(); }
          });
          g.rect(R[0], R[1], R[2], R[3], { c: '#222222', w: 0.35 });
          prepSpace([v]); v.labelHard = true; // names may cross the minor roads and ferry lines, on a halo
          const used = [], a3s = v.targets.map(f => f.p.a3);
          const caps = drawCaps(g, Q, v, capsFor(Q, a3s).filter(c => a3s.includes(c.a3)), used);
          nrNames(g, Q, v, drawn, used, { c: '#555555', bold: P.view === 'CAN' });
          nameWater(g, Q, [v], used);
          (P.view === 'CAN' ? capNamesAll : capNames)(g, Q, [v], used);
          if (P.north && P.view !== 'world') northArrow(g, proj, F);
          const roadKey = [[0, 'Major highway'], [1, 'Highway'], [2, 'Other road']].filter(([i]) => i < maxR).concat(P.ferries ? [[3, 'Ferry']] : []).map(([i, t]) => [{ line: Object.assign({ cap: 'round' }, ST[i]) }, t])
            .concat(P.rail === 'none' || !MAPDATA.rail ? [] : [[0, 'Main railway'], [1, 'Other railway']].filter(([i]) => i === 0 || P.rail === 'all').map(([i, t]) => [{ line: RS[i].map(st => Object.assign({ cap: 'butt' }, st)) }, t]));
          footer(g, Q, A, F, proj, roadKey.concat(legendItems(Q, caps, {})), [], P.scaleBar !== 'off' && (P.scaleBar !== 'auto' || P.view !== 'world'));
          return `${n} road lines, ${nl} railway lines, ${v.projId ? PNAME[v.projId] : ''}.`;
        }, { page: { orient: 'landscape', wScale: 0.75 } });
    })();
