    /* ---------------- V10: PDFs to fill in on screen ---------------- */
    // The blanks of a page are found on the page itself, as it was recorded: a line with nothing written on it, an empty
    // cell of a table, an empty box, a little square to tick. So every sheet can have them, and none has to list its own.
    // Returns [{ x, y, w, h, kind: 'line' | 'box' | 'tick', name, by: the text it is named after }] in mm.
    function formFields(ops, W, H) {
      const across = [], down = [], other = [], ticks = [], words = [], dotted = [], r2 = v => Math.round(v * 20) / 20;
      const seg = (a, b, dashed) => {
        const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]); if (dx < 0.05 && dy < 0.05) return;
        if (dy < 0.05) { if (dashed) dotted.push([Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[1]]); else across.push([Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[1]]); } else if (dx < 0.05) { if (!dashed) down.push([Math.min(a[1], b[1]), Math.max(a[1], b[1]), a[0]]); } else other.push([a[0], a[1], b[0], b[1]]);
      };
      for (const op of ops) {
        if (op.t === 'text') {
          const wide = pdfTextWidth(op.str) * op.size / 1000 * (/\b(600|700|bold)\b/.test(op.font) ? 1.07 : 1), r = op.rot || [1, 0, 0, 1], b = wordBox(0, 0, wide, op.size, op.align, op.base), c = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(p => [op.x + r[0] * p[0] + r[2] * p[1], op.y + r[1] * p[0] + r[3] * p[1]]);
          if (String(op.str).trim()) words.push({ s: String(op.str), op, x0: Math.min(...c.map(p => p[0])), y0: Math.min(...c.map(p => p[1])), x1: Math.max(...c.map(p => p[0])), y1: Math.max(...c.map(p => p[1])) });
        } else if (op.t === 'stroke' || op.t === 'fill') {
          const dashed = op.t === 'stroke' && op.s.dash && op.s.dash.length > 0; let at = null, from = null, box = [], bent = false, turns = 0, sides = 0;
          const end = () => { // a small empty square is a box to tick
            if (op.t === 'stroke' && (bent ? turns >= 4 && turns <= 8 && sides >= 3 && sides <= 5 : box.length >= 4 && box.length <= 6)) { /* with sharp or with round corners */ const xs = box.map(p => p[0]), ys = box.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y; if (w >= 2.4 && w <= 7.5 && Math.abs(w - h) < 0.4) ticks.push({ x, y, w, h }); } box = []; bent = false; turns = sides = 0;
          };
          if (op.t === 'fill' && op.s.r > 200 && op.s.g > 200 && op.s.b > 200) continue; // a pale ground is not in the way
          for (const o of op.d) {
            if (o[0] === 'M') { end(); at = from = [o[1], o[2]]; box = [at]; } else if (o[0] === 'L') { const p = [o[1], o[2]]; seg(at, p, dashed); if (Math.hypot(p[0] - at[0], p[1] - at[1]) > 0.5) sides++; at = p; box.push(p); }
            else if (o[0] === 'C') { bent = true; turns++; const p = [o[5], o[6]]; box.push(p); other.push([at[0], at[1], (at[0] + 3 * o[1] + 3 * o[3] + p[0]) / 8, (at[1] + 3 * o[2] + 3 * o[4] + p[1]) / 8], [(at[0] + 3 * o[1] + 3 * o[3] + p[0]) / 8, (at[1] + 3 * o[2] + 3 * o[4] + p[1]) / 8, p[0], p[1]]); at = p; }
            else if (from && at) { seg(at, from, dashed); at = from; }
          }
          end(); if (across.length + down.length > 20000) return [];
        } else if (op.t === 'img') { const m = op.m; words.push({ s: '', x0: Math.min(m[4], m[4] + m[0]), y0: Math.min(m[5], m[5] + m[3]), x1: Math.max(m[4], m[4] + m[0]), y1: Math.max(m[5], m[5] + m[3]) }); }
      }
      // pieces of one line joined
      const join = list => { const by = new Map(); list.forEach(s => { const k = r2(s[2]); if (!by.has(k)) by.set(k, []); by.get(k).push(s); }); const out = []; by.forEach(row => { row.sort((a, b) => a[0] - b[0]); let cur = null; row.forEach(s => { if (cur && s[0] <= cur[1] + 0.3) cur[1] = Math.max(cur[1], s[1]); else out.push(cur = s.slice()); }); }); return out.sort((a, b) => a[2] - b[2]); };
      const HZ = join(across), VT = join(down), out = [], hits = (a, x0, y0, x1, y1) => a.x0 < x1 && a.x1 > x0 && a.y0 < y1 && a.y1 > y0;
      const clear = (x0, y0, x1, y1) => !other.some(s => crosses(s, [x0, y0, x1, y1]));
      const label = (x, y, w, h) => { let best = null, far = 1e9; words.forEach(t => { if (!/\p{L}/u.test(t.s)) return; const level = t.y0 < y + h && t.y1 > y + Math.min(4, h * 0.6), left = t.x1 < x + 1, dx = left ? Math.max(0, x - t.x1) : t.x0 > x + w ? 99 : 0, d = level ? left ? dx : 99 : t.y0 > y + h ? 99 : 3 + Math.max(0, y - t.y1) * 1.5 + dx; // the words before it on the same line, or else those above it
        if (d < far && d < 25) { far = d; best = t; } }); return best; };
      const taken = [];
      const add = f => { if (f.x < 0 || f.y < 0 || f.x + f.w > W || f.y + f.h > H) return; if (VT.some(v => v[2] > f.x + 1 && v[2] < f.x + f.w - 1 && v[0] < f.y + f.h - 1 && v[1] > f.y + 1)) return; if (taken.some(t => t.x < f.x + f.w - 0.3 && t.x + t.w > f.x + 0.3 && t.y < f.y + f.h - 0.3 && t.y + t.h > f.y + 0.3)) return; taken.push(f); const after = f.kind === 'tick' ? words.filter(t => /\p{L}/u.test(t.s) && t.x0 > f.x + f.w - 0.5 && t.x0 < f.x + f.w + 8 && t.y0 < f.y + f.h && t.y1 > f.y).sort((a, b) => a.x0 - b.x0)[0] : null, by = after || label(f.x, f.y, f.w, f.h); f.name = by ? by.s.replace(/\s*[:：]\s*$/, '') : ''; f.by = by && by.op; out.push(f); };
      ticks.forEach(t => { if (!words.some(w => hits(w, t.x + 0.3, t.y + 0.3, t.x + t.w - 0.3, t.y + t.h - 0.3)) && clear(t.x + 0.3, t.y + 0.3, t.x + t.w - 0.3, t.y + t.h - 0.3) && !taken.some(o => Math.abs(o.x - t.x) < 1 && Math.abs(o.y - t.y) < 1)) add(Object.assign({ kind: 'tick' }, t)); });
      for (const [x0, x1, y] of HZ) {
          if (x1 - x0 < 12 || y < 8 || y > H - 3) continue;
          const same = h => Math.abs(h[0] - x0) < 0.3 && Math.abs(h[1] - x1) < 0.3; if (dotted.some(d => same(d) && d[2] > y + 1.5 && d[2] < y + 12 && HZ.some(h => same(h) && Math.abs(h[2] - 2 * d[2] + y) < 0.3) && !HZ.some(h => same(h) && h[2] > y + 0.3 && h[2] < d[2]))) continue; // the top line of handwriting guides: top, dotted middle, base
        const cut = [x0].concat(VT.filter(v => v[2] > x0 + 0.5 && v[2] < x1 - 0.5 && v[0] < y - 1.5 && v[1] >= y - 0.3).map(v => v[2]), [x1]).sort((a, b) => a - b);
        for (let i = 1; i < cut.length; i++) {
          const a = cut[i - 1], b = cut[i], mid = (a + b) / 2; if (b - a < 12) continue;
          const lid = HZ.filter(h => h[2] < y - 1 && h[0] <= mid && h[1] >= mid && Math.min(h[1], b) - Math.max(h[0], a) > (b - a) * 0.6).pop(), tall = lid ? y - lid[2] : 1e9, side = x => VT.some(v => Math.abs(v[2] - x) < 0.4 && v[0] < y - 2 && v[1] >= y - 0.4), boxed = side(a) && side(b), open = !boxed && lid && tall > 15 && ((side(a) && b === x1) || (side(b) && a === x0));
          if (tall < 4.2) continue;
          if (boxed && tall < 15 && (lid[0] > a + 0.7 || lid[1] < b - 0.7)) continue; // the strip under the last writing line of a box
          const under = x => VT.some(v => Math.abs(v[2] - x) < 0.4 && v[0] <= y + 0.4 && v[1] > y + 2);
          const bends = x => other.some(o => (Math.hypot(o[0] - x, o[1] - y) < 0.4 && o[3] > y + 0.03) || (Math.hypot(o[2] - x, o[3] - y) < 0.4 && o[1] > y + 0.03)), rises = x => other.some(o => (Math.hypot(o[0] - x, o[1] - y) < 0.4 && o[3] < y - 0.03) || (Math.hypot(o[2] - x, o[3] - y) < 0.4 && o[1] < y - 0.03)), round = !boxed && rises(a) && rises(b); // round: the low edge of a box with round corners
          if (!boxed && (under(a) || bends(a)) && (under(b) || bends(b))) continue; // the top edge of a table or a box
          if (!boxed && !open && VT.some(v => v[2] > x0 - 0.4 && v[2] < x1 + 0.4 && Math.abs(v[0] - y) < 0.4 && v[1] > y + 2)) continue; // columns hang from it
          if (round && (!lid || tall <= 15)) continue;
          if ((boxed || open || round) && lid && tall > 15) { // an empty box: under the words at its top
            let top = lid[2] + 1; words.forEach(t => { if (hits(t, a + 0.5, top, b - 0.5, y - 0.5)) top = Math.max(top, t.y1 + 0.8); }); other.forEach(o => { const low = Math.max(o[1], o[3]); if (low < lid[2] + 12 && low > top && Math.max(o[0], o[2]) > a + 1 && Math.min(o[0], o[2]) < b - 1) top = low + 0.8; }); // a number in a ring at the top
            const inside = words.filter(t => hits(t, a + 0.5, lid[2] + 0.5, b - 0.5, y - 0.5)).map(t => t.s).join(' ').split(/\s+/).filter(Boolean).length, left = (y - top) / tall; if (inside && (left < 0.35 || (inside > 8 && left < 0.6))) continue; // a box that is full of words, with some room left under them
            if (y - top < 6 || !clear(a + 1, top + 0.5, b - 1, y - 1)) continue;
            add({ kind: 'box', x: a + 1, y: top, w: b - a - 2, h: y - top - 0.8 });
          } else {
            let high = Math.min(tall - 0.8, boxed ? 14 : 7), top = y - high, left = a + 0.4; const right = b - 0.4;
            if (!boxed && b - a > 30 && HZ.some(h => h[2] > y + 4.5 && h[2] < y + 12 && Math.abs(h[0] - x0) < 0.5 && Math.abs(h[1] - x1) < 0.5)) { const low = Math.max(0, ...words.filter(t => hits(t, a, top + 0.8, b, y - 0.4)).map(t => t.y1)); if (low > top && low < y - 4.6 && words.every(t => !hits(t, a, top + 0.8, b, y - 0.4) || t.x0 > a - 0.6)) { top = low + 0.1; high = y - top; } } // the first of some writing lines, close under a small hint
            const said = words.filter(t => /\p{L}/u.test(t.s) && hits(t, a, lid && boxed ? lid[2] : top + 0.8, b, y - 0.4));
            if (said.length && !boxed && !said.every(t => t.x0 < a - 0.5 && t.x1 < a + 8 && /[:：]\s*$/.test(t.s))) continue; // words with a line under them: a heading. A label that reaches a little over the beginning of its line is one before a blank
            if (said.length && !said.every(t => /[:：]\s*$/.test(t.s) || (lid && t.y1 < y - 4.5 && y - t.y1 > tall * 0.5 && said.length < 7))) continue; // a cell that already says something
            words.forEach(t => { if (hits(t, left, top + 0.8, right, y - 0.4) && t.x1 < a + (b - a) * 0.55 && t.x0 < a + 6) left = t.x1 + 1.5; });
            if (right - left < 10 || words.some(t => hits(t, left, top + 0.8, right, y - 0.4)) || !clear(left + 0.5, top + 1, right - 0.5, y - 0.6)) continue;
            add({ kind: 'line', x: left, y: top, w: right - left, h: high - 0.3, own: boxed, walled: VT.some(v => v[0] < y - 1 && v[1] > y - 1 && ((v[2] <= a + 0.1 && v[2] > a - 12) || (v[2] >= b - 0.1 && v[2] < b + 12))), led: left > a + 0.5 || words.some(t => t.x1 <= a + 0.5 && t.x1 > a - 8 && t.y0 < y + 1 && t.y1 > y - 5) || ticks.some(t => t.x + t.w <= a + 0.5 && t.x + t.w > a - 8 && t.y < y + 1 && t.y + t.h > y - 6) }); // own: a cell; walled: in a box; led: something stands before it
          }
        }
        if (out.length > 600) break;
      }
      return out.length > 600 ? out.slice(0, 600) : out;
    }
    // the objects of a PDF form. add(body) puts an object in the file
    function pdfForm(pages, add, fontId) {
      const f = v => v.toFixed(2), all = [], onPage = [], text = s => pdfString(toWinAnsi(s)); let made = 0;
      const stream = (body, box, more) => add({ dict: `<< /Type /XObject /Subtype /Form /BBox [0 0 ${f(box[0])} ${f(box[1])}]${more || ''} /Length ${body.length} >>`, data: new TextEncoder().encode(body) });
      pages.forEach((p, i) => {
        onPage[i] = []; const inPage = (v, most) => Math.max(0, Math.min(most, v));
        (p.links || []).forEach(q => { // V11.4: links to click
          const k = MM_TO_PT, x0 = inPage(q.x * k, p.wPt), x1 = inPage(q.x1 * k, p.wPt), y0 = inPage(p.hPt - q.y1 * k, p.hPt), y1 = inPage(p.hPt - q.y * k, p.hPt);
          if (x1 - x0 > 1 && y1 - y0 > 1) onPage[i].push(add(`<< /Type /Annot /Subtype /Link /F 4 /Border [0 0 0] /Rect [${f(x0)} ${f(y0)} ${f(x1)} ${f(y1)}] /A << /S /URI /URI ${text(q.address)} >> >>`));
        });
        (p.fields || []).forEach(q => {
          const k = MM_TO_PT, x = q.x * k, y = p.hPt - (q.y + q.h) * k, w = q.w * k, h = q.h * k, id = ++made, head = `/Type /Annot /Subtype /Widget /F 4 /Rect [${f(x)} ${f(y)} ${f(x + w)} ${f(y + h)}] /T ${text('blank-' + id)} /TU ${text(q.name || 'Blank ' + id)} /BS << /W 0 /S /S >>`;
          if (q.kind === 'tick') {
            const yes = stream(`q 0.1 0.2 0.45 RG ${f(Math.max(0.9, w * 0.11))} w 1 J 1 j ${f(w * 0.2)} ${f(h * 0.5)} m ${f(w * 0.42)} ${f(h * 0.24)} l ${f(w * 0.82)} ${f(h * 0.8)} l S Q`, [w, h]), off = stream('q Q', [w, h]);
            onPage[i].push(add(`<< ${head} /FT /Btn /V /Off /AS /Off /AP << /N << /Yes ${yes} 0 R /Off ${off} 0 R >> >> >>`));
          } else {
            const size = q.kind === 'box' ? 11 : Math.max(7, Math.min(12, h * 0.68)), ap = stream('/Tx BMC EMC', [w, h], ` /Resources << /Font << /Helv ${fontId} 0 R >> >>`);
            onPage[i].push(add(`<< ${head} /FT /Tx${q.kind === 'box' ? ' /Ff 4096' : ''} /V () /DA (/Helv ${f(size)} Tf 0.1 0.2 0.45 rg) /AP << /N ${ap} 0 R >> >>`));
          }
          all.push(onPage[i][onPage[i].length - 1]);
        });
      });
      return { onPage, form: all.length ? ` /AcroForm << /Fields [${all.map(n => `${n} 0 R`).join(' ')}] /DA (/Helv 11 Tf 0.1 0.2 0.45 rg) /DR << /Font << /Helv ${fontId} 0 R >> >> >>` : '' };
    }
