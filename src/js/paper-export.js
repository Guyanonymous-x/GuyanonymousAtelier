    /**
     * ============================================================================
     * PAPER-MODE EXPORT, TILED PRINTING AND DXF
     * Paper templates are recorded in millimetres at their exact page size.
     * A page larger than the chosen home-printer sheet can be split into tiles
     * with an overlap, alignment marks and a page map (recommendation R3).
     * DXF (R5) is written from the same recording as SVG and PDF, in mm.
     * ============================================================================
     */
    const TILE_SHEETS = { A4: [210, 297], Letter: [215.9, 279.4] };
    const TILE_MARGIN = 8;

    function paperExportMeta(tpl, P) {
      const slugTime = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const [W, H] = pageDims(P);
      return {
        title: (P.title && P.title.trim()) || `${tpl.n}. ${tpl.name}`,
        slug: `paper-${String(tpl.n).padStart(3, '0')}-${tpl.id}-${slugTime}`,
        params: `${tpl.name} • ${P.page === 'Custom' ? 'custom' : P.page} ${+W.toFixed(1)} × ${+H.toFixed(1)} mm`,
        setup: setupPayload(tpl, P)
      };
    }

    // One page of a template, at true size in mm
    function paperRecordPage(tpl, P, pageIdx, opts) {
      const [W, H] = pageDims(P);
      const rec = new VectorRecorder(opts || {});
      if (P.pgForms && P.showLines && tpl.params.some(p => p.k === 'showLines')) { // V10: a box to type in needs no lines, if it is a box
        const room = Q => { const r = new VectorRecorder(opts || {}); drawPaperPage(r, tpl, Q, pageIdx, {}); return formFields(r.ops, W, H).reduce((a, f) => a + f.w * f.h, 0); }, Q = Object.assign({}, P, { showLines: false });
        if (room(Q) >= room(P) * 0.95) P = Q;
      }
      drawPaperPage(rec, tpl, P, pageIdx, {});
      const fields = P.pgForms ? formFields(rec.ops, W, H) : [];
      notesIntoSave(rec, tpl.id, pageIdx);   // V8.1: the notes on top
      return { rec, W, H, fields };
    }

    // Splits one page into home-printer sheets. Returns [{rec, W, H}] (one entry if it fits).
    function paperTiles(tpl, P, pageIdx) {
      const [W, H] = pageDims(P);
      const sheet = TILE_SHEETS[P.tile];
      if (!sheet) return [paperRecordPage(tpl, P, pageIdx)];
      const fits = (sw, sh) => W <= sw + 0.01 && H <= sh + 0.01;
      if (fits(sheet[0], sheet[1]) || fits(sheet[1], sheet[0])) return [paperRecordPage(tpl, P, pageIdx)];
      const ov = Math.max(0, Math.min(40, +P.overlap || 0));
      const plan = (sw, sh) => {
        const aw = sw - 2 * TILE_MARGIN, ah = sh - 2 * TILE_MARGIN - 10;
        const cols = Math.max(1, Math.ceil((W - ov) / (aw - ov) - 1e-9)), rows = Math.max(1, Math.ceil((H - ov) / (ah - ov) - 1e-9));
        return { sw, sh, aw, ah, cols, rows, n: cols * rows };
      };
      const a = plan(sheet[0], sheet[1]), b = plan(sheet[1], sheet[0]);
      const t = b.n < a.n ? b : a;
      const out = [];
      for (let r = 0; r < t.rows; r++) for (let c = 0; c < t.cols; c++) {
        const ox = c * (t.aw - ov), oy = r * (t.ah - ov);
        const rec = new VectorRecorder();
        rec.save();
        rec.beginPath(); rec.rect(TILE_MARGIN, TILE_MARGIN, t.aw, t.ah); rec.clip();
        rec.translate(TILE_MARGIN - ox, TILE_MARGIN - oy);
        drawPaperPage(rec, tpl, P, pageIdx, {});
        notesIntoSave(rec, tpl.id, pageIdx);
        rec.restore();
        // furniture: frame, overlap guides, corner marks, label and a little page map
        const g = makePen(rec, 1, P, false);
        g.layer('Tiling marks', () => {
          const x0 = TILE_MARGIN, y0 = TILE_MARGIN, x1 = x0 + t.aw, y1 = y0 + t.ah, mk = 5;
          const corners = [];
          [[x0, y0, -1, -1], [x1, y0, 1, -1], [x0, y1, -1, 1], [x1, y1, 1, 1]].forEach(([x, y, sx, sy]) => corners.push([x + sx, y, x + sx * mk, y], [x, y + sy, x, y + sy * mk]));
          g.lines(corners, { c: '#000000', w: 0.2, abs: true });
          const dash = { c: '#c03030', w: 0.15, dash: [1.5, 1.5], abs: true };
          if (c > 0 && ov > 0) g.vline(x0 + ov, y0, y1, dash);
          if (r > 0 && ov > 0) g.hline(x0, x1, y0 + ov, dash);
          g.text(`Tile ${String.fromCharCode(65 + r)}${c + 1}  (row ${r + 1} of ${t.rows}, column ${c + 1} of ${t.cols})  •  overlap ${ov} mm: lay this tile over its neighbours along the red dashed lines  •  print at 100% (actual size)`, x0, y1 + 5, { size: 2.3, c: '#222222' });
          const cw = 4, ch = cw * t.ah / t.aw, mx = x1 - t.cols * cw, my = y1 + 2.5;
          for (let rr = 0; rr < t.rows; rr++) for (let cc = 0; cc < t.cols; cc++) g.rect(mx + cc * cw, my + rr * Math.min(ch, 6 / t.rows), cw, Math.min(ch, 6 / t.rows), { c: '#444444', w: 0.12, abs: true }, rr === r && cc === c ? '#444444' : null);
        });
        out.push({ rec, W: t.sw, H: t.sh });
      }
      return out;
    }

    function paperPageList(tpl, P, allPages, tiled) {
      const n = pageCount(tpl, P);
      const idx = allPages ? Array.from({ length: n }, (_, i) => i) : [Math.min(state.paper.pageIdx, n - 1)];
      const pages = [];
      idx.forEach(i => { if (tiled) pages.push(...paperTiles(tpl, P, i)); else pages.push(paperRecordPage(tpl, P, i)); });
      return pages;
    }

    async function pagesToPDFBlob(pages, meta) {
      const gsTable = new Map(), layerTable = new Map();
      const pdfPages = pages.map(p => ({ wPt: p.W * MM_TO_PT, hPt: p.H * MM_TO_PT, content: opsToPDFContent(p.rec.ops, MM_TO_PT, p.H * MM_TO_PT, gsTable, layerTable), fields: p.fields, links: p.rec.links }));
      return { blob: await buildPDF(pdfPages, gsTable, meta, layerTable), count: pdfPages.length };
    }

    function svgDocument(ops, W, H, unitPerMM, meta) {
      return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${(W).toFixed(2)}mm" height="${(H).toFixed(2)}mm" viewBox="0 0 ${(W * unitPerMM).toFixed(2)} ${(H * unitPerMM).toFixed(2)}">\n<title>${escapeXML(meta.title)}</title>\n<desc>${escapeXML(meta.params)}</desc>\n${meta.setup ? `<metadata id="atelier-setup">${SETUP_MARK} ${meta.setup}</metadata>\n` : ''}${opsToSVGBody(ops, 'a')}</svg>\n`;
    }

    function paperExportSVG() {
      const tpl = currentTemplate(), P = getPaperParams(tpl), meta = paperExportMeta(tpl, P);
      const p = paperRecordPage(tpl, P, Math.min(state.paper.pageIdx, pageCount(tpl, P) - 1));
      triggerBlobDownload(new Blob([svgDocument(p.rec.ops, p.W, p.H, 1, meta)], { type: 'image/svg+xml' }), `${meta.slug}.svg`);
      showToast(`Saved SVG at true size (${+p.W.toFixed(1)} × ${+p.H.toFixed(1)} mm), with layers.`);
    }

    async function paperExportPDF(ext, one) {
      const tpl = currentTemplate(), P = getPaperParams(tpl), meta = paperExportMeta(tpl, P);
      const pages = paperPageList(tpl, P, !one, true);
      const { blob, count } = await pagesToPDFBlob(pages, meta);
      triggerBlobDownload(ext === 'ai' ? new Blob([blob], { type: 'application/postscript' }) : blob, `${meta.slug}.${ext || 'pdf'}`);
      const tiled = TILE_SHEETS[P.tile] && count > (one ? 1 : pageCount(tpl, P));
      showToast(`${ext === 'ai' ? 'Saved .ai (PDF-compatible)' : 'Saved PDF'}: ${count} page${count > 1 ? 's' : ''}${tiled ? ` tiled onto ${P.tile}` : ''}, true size, layers on.`);
      if (P.pgForms) { const n = pages.reduce((a, p) => a + (p.fields || []).length, 0); showToast(n ? TX('Saved a PDF to fill in on screen, with {1} blanks to type in or tick.', n) : TX('Saved the PDF. There was nothing on this sheet to fill in on screen.')); }
    }

    // V10: every sheet of the group of the sheet on screen, one page each, in the languages chosen
    async function paperExportBooklet() {
      const it = LIB.byTpl.get(currentTemplate().id), list = it.group.items.filter(x => x.type === 'sheet' && (libLangOk(x) || x === it));
      const pages = list.map(x => paperRecordPage(x.src, getPaperParams(x.src), 0));
      const meta = { title: `Guy's Atelier: ${it.group.name}`, slug: `paper-booklet-${it.group.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, params: '' };
      const { blob, count } = await pagesToPDFBlob(pages, meta);
      triggerBlobDownload(blob, `${meta.slug}.pdf`);
      showToast(TX('Saved a booklet of the group “{1}”: {2} pages, one for each sheet, at true size.', TX(it.group.name), count));
    }

    async function paperExportPNG() {
      const tpl = currentTemplate(), P = getPaperParams(tpl), meta = paperExportMeta(tpl, P);
      const [W, H] = pageDims(P);
      let dpi = 300;
      while ((W / 25.4 * dpi) * (H / 25.4 * dpi) > 60e6 || Math.max(W, H) / 25.4 * dpi > 14000) dpi -= 25;
      const k = dpi / 25.4;
      const off = document.createElement('canvas');
      off.width = Math.round(W * k); off.height = Math.round(H * k);
      const oc = off.getContext('2d');
      oc.setTransform(k, 0, 0, k, 0, 0);
      oc.fillStyle = '#ffffff'; oc.fillRect(0, 0, W, H);
      drawPaperPage(oc, tpl, P, Math.min(state.paper.pageIdx, pageCount(tpl, P) - 1), {});
      notesIntoSave(oc, tpl.id, Math.min(state.paper.pageIdx, pageCount(tpl, P) - 1));
      off.toBlob(b => { if (b) { triggerBlobDownload(b, `${meta.slug}-${dpi}dpi.png`); showToast(`Saved PNG at ${dpi} dpi${dpi < 300 ? ' (lowered from 300 so the image stays a sensible size)' : ''}.`); } }, 'image/png');
    }

    /* ---------------- DXF writer (AutoCAD R12 ASCII, millimetres) ---------------- */
    const ACI = [[1, 255, 0, 0], [2, 255, 255, 0], [3, 0, 255, 0], [4, 0, 255, 255], [5, 0, 0, 255], [6, 255, 0, 255], [7, 0, 0, 0], [8, 128, 128, 128], [9, 192, 192, 192],
      [30, 255, 127, 0], [40, 255, 191, 0], [94, 0, 127, 0], [150, 0, 127, 255], [170, 0, 0, 127], [12, 127, 0, 0], [52, 127, 127, 0], [250, 51, 51, 51], [253, 173, 173, 173]];
    function aciFor(s) {
      let best = 7, bd = Infinity;
      ACI.forEach(([i, r, g, b]) => { const d = (r - s.r) ** 2 + (g - s.g) ** 2 + (b - s.b) ** 2; if (d < bd) { bd = d; best = i; } });
      return best;
    }
    // Path ops → polylines (beziers flattened)
    function flattenPath(d) {
      const out = [];
      let cur = null, start = null;
      d.forEach(o => {
        if (o[0] === 'M') { cur = [[o[1], o[2]]]; out.push(cur); start = [o[1], o[2]]; }
        else if (o[0] === 'L') { if (!cur) { cur = [[o[1], o[2]]]; out.push(cur); } else cur.push([o[1], o[2]]); }
        else if (o[0] === 'C') {
          const p0 = cur[cur.length - 1];
          const len = Math.hypot(o[1] - p0[0], o[2] - p0[1]) + Math.hypot(o[3] - o[1], o[4] - o[2]) + Math.hypot(o[5] - o[3], o[6] - o[4]);
          const n = Math.max(2, Math.min(32, Math.ceil(len / 1.5)));
          for (let i = 1; i <= n; i++) {
            const t = i / n, u = 1 - t;
            cur.push([u * u * u * p0[0] + 3 * u * u * t * o[1] + 3 * u * t * t * o[3] + t * t * t * o[5], u * u * u * p0[1] + 3 * u * u * t * o[2] + 3 * u * t * t * o[4] + t * t * t * o[6]]);
          }
        } else if (o[0] === 'Z' && cur && start) { cur.push(start.slice()); cur.closed = true; }
      });
      return out.filter(pl => pl.length > 1);
    }
    // Clips a segment to a convex polygon (Cyrus–Beck). Returns [p, q] or null.
    function clipToConvex(p, q, poly) {
      let t0 = 0, t1 = 1;
      const dx = q[0] - p[0], dy = q[1] - p[1];
      let area = 0;
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; }
      const s = area > 0 ? 1 : -1;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const nx = -(b[1] - a[1]) * s, ny = (b[0] - a[0]) * s; // inward normal
        const num = nx * (p[0] - a[0]) + ny * (p[1] - a[1]), den = nx * dx + ny * dy;
        if (Math.abs(den) < 1e-12) { if (num < 0) return null; continue; }
        const t = -num / den;
        if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
        if (t0 > t1) return null;
      }
      return [[p[0] + t0 * dx, p[1] + t0 * dy], [p[0] + t1 * dx, p[1] + t1 * dy]];
    }
    function clipPolyline(pl, clips) {
      if (!clips.length) return [pl];
      let runs = [pl];
      clips.forEach(poly => {
        const next = [];
        runs.forEach(run => {
          let cur = null;
          for (let i = 0; i < run.length - 1; i++) {
            const seg = clipToConvex(run[i], run[i + 1], poly);
            if (!seg) { cur = null; continue; }
            const joins = cur && Math.hypot(cur[cur.length - 1][0] - seg[0][0], cur[cur.length - 1][1] - seg[0][1]) < 1e-6;
            if (!joins) { cur = [seg[0]]; next.push(cur); }
            cur.push(seg[1]);
            if (Math.hypot(seg[1][0] - run[i + 1][0], seg[1][1] - run[i + 1][1]) > 1e-6) cur = null;
          }
        });
        runs = next;
      });
      return runs.filter(r => r.length > 1);
    }
    // ops in units; mmPer = mm per unit; Hmm = page height in mm (DXF y goes up)
    function opsToDXF(ops, mmPer, Hmm) {
      const L = [];
      const out = (code, v) => { L.push(String(code)); L.push(String(v)); };
      const X = v => (v * mmPer).toFixed(4), Y = v => (Hmm - v * mmPer).toFixed(4);
      const layers = new Map();
      const layerName = n => {
        let s = String(n || '0').toUpperCase().replace(/[^A-Z0-9_$-]+/g, '_').slice(0, 31) || '0';
        if (!layers.has(s)) layers.set(s, 7);
        return s;
      };
      const ents = [];
      const clipStack = [[]];
      const layerStack = ['DRAWING'];
      layerName('DRAWING');
      let skip = 0;
      ops.forEach(op => {
        const clips = clipStack[clipStack.length - 1];
        if (op.t === 'save') clipStack.push(clips.slice());
        else if (op.t === 'restore') { if (clipStack.length > 1) clipStack.pop(); }
        else if (op.t === 'clip') { const poly = flattenPath(op.d)[0]; if (poly && poly.length > 2) clipStack[clipStack.length - 1] = clips.concat([poly.slice(0, poly.closed ? -1 : undefined)]); }
        else if (op.t === 'layer') { layerStack.push(op.name); if (/paper colou?r/i.test(op.name)) skip++; }
        else if (op.t === 'endlayer') { const n = layerStack.pop(); if (/paper colou?r/i.test(n)) skip--; }
        else if (skip > 0) return;
        else if (op.t === 'stroke' || op.t === 'fill') {
          const lname = layerName(op.t === 'fill' ? layerStack[layerStack.length - 1] + '_FILL' : layerStack[layerStack.length - 1]);
          const col = aciFor(op.s);
          flattenPath(op.d).forEach(pl => clipPolyline(pl, clips).forEach(run => {
            if (run.length === 2) {
              ents.push(['0', 'LINE', '8', lname, '62', col, '10', X(run[0][0]), '20', Y(run[0][1]), '30', '0', '11', X(run[1][0]), '21', Y(run[1][1]), '31', '0']);
            } else {
              const closed = run.length > 2 && Math.hypot(run[0][0] - run[run.length - 1][0], run[0][1] - run[run.length - 1][1]) < 1e-6;
              const pts = closed ? run.slice(0, -1) : run;
              const e = ['0', 'POLYLINE', '8', lname, '62', col, '66', '1', '10', '0', '20', '0', '30', '0', '70', closed ? '1' : '0'];
              pts.forEach(p => e.push('0', 'VERTEX', '8', lname, '10', X(p[0]), '20', Y(p[1]), '30', '0'));
              e.push('0', 'SEQEND', '8', lname);
              ents.push(e);
            }
          }));
        } else if (op.t === 'text') {
          if (clips.length && !clips.every(poly => clipToConvex([op.x, op.y], [op.x, op.y], poly))) return;
          const lname = layerName(layerStack[layerStack.length - 1] + '_TEXT');
          const r = op.rot || [1, 0, 0, 1];
          const ang = -Math.atan2(r[1], r[0]) / DEG;
          const h = op.size * mmPer * 0.72;
          const hAl = op.align === 'center' ? 1 : (op.align === 'right' || op.align === 'end' ? 2 : 0);
          const vAl = op.base === 'middle' ? 2 : (op.base === 'top' || op.base === 'hanging' ? 3 : 0);
          const str = String(op.str).replace(/[\u202b\u202c]/g, '').replace(/[\r\n]+/g, ' ').replace(/[^\x20-\x7e -ÿ]/g, ch => (TRANSLIT[ch] || (ch.charCodeAt(0) < 32 ? ' ' : '\\U+' + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0'))));
          const e = ['0', 'TEXT', '8', lname, '62', aciFor(op.s), '10', X(op.x), '20', Y(op.y), '30', '0', '40', h.toFixed(4), '1', str];
          if (Math.abs(ang) > 1e-6) e.push('50', ang.toFixed(4));
          if (hAl || vAl) e.push('72', hAl, '73', vAl, '11', X(op.x), '21', Y(op.y), '31', '0');
          ents.push(e);
        }
      });
      out(0, 'SECTION'); out(2, 'HEADER');
      out(9, '$ACADVER'); out(1, 'AC1009');
      out(9, '$INSUNITS'); out(70, 4);
      out(9, '$MEASUREMENT'); out(70, 1);
      out(0, 'ENDSEC');
      out(0, 'SECTION'); out(2, 'TABLES');
      out(0, 'TABLE'); out(2, 'LTYPE'); out(70, 1);
      out(0, 'LTYPE'); out(2, 'CONTINUOUS'); out(70, 0); out(3, 'Solid line'); out(72, 65); out(73, 0); out(40, '0.0');
      out(0, 'ENDTAB');
      out(0, 'TABLE'); out(2, 'LAYER'); out(70, layers.size + 1);
      out(0, 'LAYER'); out(2, '0'); out(70, 0); out(62, 7); out(6, 'CONTINUOUS');
      layers.forEach((c, n) => { out(0, 'LAYER'); out(2, n); out(70, 0); out(62, c); out(6, 'CONTINUOUS'); });
      out(0, 'ENDTAB');
      out(0, 'ENDSEC');
      out(0, 'SECTION'); out(2, 'ENTITIES');
      ents.forEach(e => { for (let i = 0; i < e.length; i += 2) out(e[i], e[i + 1]); });
      out(0, 'ENDSEC');
      out(0, 'EOF');
      return { text: L.join('\r\n') + '\r\n', entities: ents.length, layers: layers.size };
    }

    function exportDXF() {
      let dxf, slug, note;
      if (state.mode === 'paper') {
        const tpl = currentTemplate(), P = getPaperParams(tpl), meta = paperExportMeta(tpl, P);
        const p = paperRecordPage(tpl, P, Math.min(state.paper.pageIdx, pageCount(tpl, P) - 1));
        dxf = opsToDXF(p.rec.ops, 1, p.H);
        slug = meta.slug; note = `${+p.W.toFixed(1)} × ${+p.H.toFixed(1)} mm`;
      } else {
        const meta = getActiveExportContext();
        const { rec, hPx } = recordPage(meta, meta.stepIndex);
        const mmPer = 1 / state.pxPerMM;
        dxf = opsToDXF(rec.ops, mmPer, hPx * mmPer);
        slug = meta.slug; note = 'true scale';
      }
      triggerBlobDownload(new Blob([dxf.text], { type: 'application/dxf' }), `${slug}.dxf`);
      showToast(`Saved DXF in millimetres (${note}): ${dxf.entities} entities on ${dxf.layers} layers.`);
    }
