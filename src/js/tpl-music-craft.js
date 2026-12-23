    /**
     * TEMPLATES 77–87 (music), 88–99 (crafts & textiles, except 90, 94, 95) and 100–109 (mosaic)
     */
    // Stack of staves: each staff has `lines` lines `sp` apart; returns the top y of each staff
    function staffStack(g, P, A, lines, sp, gapAbove, gapBelow, o) {
      o = o || {};
      const staffH = (lines - 1) * sp, unit = gapAbove + staffH + gapBelow;
      const n = o.count ? Math.min(o.count, Math.floor(A.h / unit + 1e-6)) : Math.floor(A.h / unit + 1e-6);
      const free = A.h - n * unit, y0 = A.y + (o.spread && n > 1 ? 0 : free / 2), extra = o.spread && n > 1 ? free / (n - 1) : 0;
      const tops = [];
      for (let k = 0; k < n; k++) {
        const top = y0 + k * (unit + extra) + gapAbove;
        const segs = [];
        for (let i = 0; i < lines; i++) segs.push([A.x, top + i * sp, A.x + A.w, top + i * sp]);
        g.lines(segs, { c: o.c || P.ink2, w: o.w || 0.22 });
        if (o.ends) g.lines([[A.x, top, A.x, top + staffH], [A.x + A.w, top, A.x + A.w, top + staffH]], { c: o.c || P.ink2, w: 0.3 });
        if (o.bars > 0) { const segs2 = []; for (let b = 1; b < o.bars; b++) segs2.push([A.x + A.w * b / o.bars, top, A.x + A.w * b / o.bars, top + staffH]); g.lines(segs2, { c: o.c || P.ink2, w: 0.22 }); }
        tops.push(top);
      }
      return tops;
    }
    const RASTRAL = [['0', 'Rastral 0 (9.2 mm staff)', 9.2], ['1', 'Rastral 1 (7.9 mm)', 7.9], ['2', 'Rastral 2 (7.4 mm)', 7.4], ['3', 'Rastral 3 (7.0 mm, common)', 7.0], ['4', 'Rastral 4 (6.5 mm)', 6.5], ['5', 'Rastral 5 (6.0 mm)', 6.0], ['6', 'Rastral 6 (5.5 mm)', 5.5], ['7', 'Rastral 7 (4.8 mm)', 4.8], ['8', 'Rastral 8 (3.7 mm)', 3.7]];
    const MUSIC_COMMON = [pSel('rastral', 'Staff size', '3', RASTRAL), pNum('gapMul', 'Space between staves (× staff height)', 1.6, 0.5, 5, 0.05), pInt('count', 'Staves per page (0 = as many as fit)', 0, 0, 30), pInt('bars', 'Bar lines per staff (0 = none)', 0, 0, 8), pBool('spread', 'Spread staves to fill the page', true)];
    const staffSp = P => (RASTRAL.find(r => r[0] === P.rastral) || RASTRAL[3])[2] / 4;
    function drawBrace(g, x, y1, y2, col) { // curly brace on the left of a system
      const m = (y1 + y2) / 2, w = 3;
      const half = (a, b, sgn) => bez([x, a], [x - w * 1.4, a + sgn * (b - a) * 0.05], [x + w * 0.4, b - sgn * (b - a) * 0.25], [x - w, b], 16);
      g.poly(half(y1, m, 1).concat(half(y2, m, -1).reverse()), { c: col, w: 0.5, join: 'round' });
    }

    // Clefs, drawn as shapes. One unit is the space between two staff lines, and up is positive. y is the line that the clef names: G for treble, F for bass, C for alto and tenor.
    function clefRibbon(g, pts, k, x, y, col, flip) { // a line that swells: each point has its own width
      const all = [], at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
      for (let n = 0; n < pts.length - 1; n++) for (let s = 0; s < 14; s++) { const t = s / 14, a = at(n - 1), b = at(n), c = at(n + 1), d = at(n + 2); all.push([0, 1, 2].map(i => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t))); }
      all.push(pts[pts.length - 1]); const L = [], R = [];
      all.forEach((p, i) => { const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, sx = -(b[1] - a[1]) / l * p[2] / 2, sy = (b[0] - a[0]) / l * p[2] / 2; L.push([p[0] + sx, p[1] + sy]); R.push([p[0] - sx, p[1] - sy]); });
      const put = p => [x + p[0] * k, y - p[1] * flip * k];
      for (let i = 1; i < L.length; i++) g.poly([L[i - 1], L[i], R[i], R[i - 1]].map(put), { c: col, w: 0.03 }, true, col); // in small pieces, since the treble clef crosses itself
    }
    const CLEF_LINE = { treble: 3, bass: 1, alto: 2, tenor: 1 }; // lines down from the top one
    function drawClef(g, kind, x, top, sp, col) { // top is the highest line of the staff
      if (!(kind in CLEF_LINE)) return 0; const y = top + CLEF_LINE[kind] * sp, dot = (a, b, r) => g.circle(x + a * sp, y - b * sp, r * sp, null, col);
      if (kind === 'treble') { clefRibbon(g, [[.02, -.42, .1], [-.42, -.18, .16], [-.5, .3, .2], [-.12, .74, .2], [.5, .68, .3], [.93, .12, .36], [.78, -.62, .3], [.12, -1.06, .2], [-.72, -.9, .26], [-1.3, -.2, .38], [-1.28, .75, .42], [-.72, 1.72, .42], [.02, 2.5, .42], [.5, 3.3, .34], [.52, 4.02, .22], [.24, 4.52, .12], [-.08, 4.1, .14], [-.18, 3.3, .15], [-.04, 2, .15], [.2, .5, .15], [.42, -1, .15], [.54, -1.9, .16], [.3, -2.52, .17], [-.2, -2.66, .18], [-.55, -2.4, .2]], sp, x + 1.5 * sp, y, col, 1); dot(1.14, -2.2, .36); return 2.7 * sp; }
      if (kind === 'bass') { dot(.42, 0, .4); clefRibbon(g, [[.08, .1, .14], [.16, .62, .16], [.62, 1, .14], [1.3, .92, .36], [1.72, .25, .5], [1.6, -.7, .44], [1.05, -1.55, .28], [.3, -2.15, .14], [-.1, -2.4, .06]], sp, x, y, col, 1); dot(2.5, .5, .2); dot(2.5, -.5, .2); return 2.9 * sp; }
      g.fillRect(x, y - 2 * sp, .42 * sp, 4 * sp, col, 1); g.fillRect(x + .62 * sp, y - 2 * sp, .13 * sp, 4 * sp, col, 1);
      [1, -1].forEach(f => { dot(1.3, f * 1.38, .27); clefRibbon(g, [[1.1, 1.5, .14], [1.3, 1.88, .14], [1.75, 1.94, .2], [2.2, 1.6, .42], [2.28, 1, .46], [1.98, .5, .26], [1.55, .42, .14], [1.2, .62, .12]], sp, x, y, col, f); g.poly([[x + 1.32 * sp, y - f * .7 * sp], [x + .78 * sp, y], [x + 1.02 * sp, y]], { c: col, w: 0.03 }, true, col); });
      return 2.5 * sp;
    }
    const CLEFS_ALL = [['none', 'None'], ['treble', 'Treble'], ['bass', 'Bass'], ['alto', 'Alto'], ['tenor', 'Tenor']];

    defTemplate(77, 'staff-paper', 'Music manuscript (staff) paper', 'Music',
      'Five-line staves in the standard rastral sizes, with optional bar lines and staff end lines.',
      MUSIC_COMMON.concat([pBool('ends', 'Staff end lines', false), pSel('clef', 'Clef', 'treble', CLEFS_ALL)]),
      (g, P, A) => { const sp = staffSp(P); const tops = staffStack(g, P, A, 5, sp, sp * 4 * P.gapMul / 2, sp * 4 * P.gapMul / 2, { count: P.count, bars: P.bars, spread: P.spread, ends: P.ends }); tops.forEach(t => drawClef(g, P.clef, A.x + sp * 0.6, t, sp, P.ink2)); return `${tops.length} staves, ${fmtLen(sp * 4, P)} high (line spacing ${fmtLen(sp, P)}).`; });
    defTemplate(78, 'grand-staff', 'Grand staff paper', 'Music',
      'Treble and bass staves joined by a brace and a system line, for piano, harp and organ.',
      MUSIC_COMMON.concat([pNum('innerGap', 'Gap inside each system (× staff height)', 1.2, 0.5, 3, 0.05), pBool('clefs', 'Treble and bass clefs', true)]),
      (g, P, A) => {
        const sp = staffSp(P), sh = sp * 4, sys = sh * 2 + sh * P.innerGap, gap = sh * P.gapMul, unit = sys + gap;
        const n = P.count ? Math.min(P.count, Math.floor((A.h + gap) / unit)) : Math.floor((A.h + gap) / unit);
        const extra = P.spread && n > 1 ? (A.h - n * sys) / (n - 1) - gap : 0, X = { x: A.x + 5, w: A.w - 5 };
        for (let k = 0; k < n; k++) {
          const top = A.y + k * (unit + extra);
          [top, top + sh + sh * P.innerGap].forEach(t => { const segs = []; for (let i = 0; i < 5; i++) segs.push([X.x, t + i * sp, X.x + X.w, t + i * sp]); g.lines(segs, { c: P.ink2, w: 0.22 }); if (P.bars) { const b = []; for (let j = 1; j < P.bars; j++) b.push([X.x + X.w * j / P.bars, top, X.x + X.w * j / P.bars, top + sys]); g.lines(b, { c: P.ink2, w: 0.22 }); } });
          g.lines([[X.x, top, X.x, top + sys], [X.x + X.w, top, X.x + X.w, top + sys]], { c: P.ink2, w: 0.35 });
          drawBrace(g, X.x - 1.2, top, top + sys, P.ink2);
          if (P.clefs) { drawClef(g, 'treble', X.x + sp * 0.6, top, sp, P.ink2); drawClef(g, 'bass', X.x + sp * 0.6, top + sh + sh * P.innerGap, sp, P.ink2); }
        }
        return `${n} grand-staff systems; staff ${fmtLen(sh, P)}.`;
      });
    defTemplate(79, 'lead-sheet', 'Lead sheet paper', 'Music',
      'One staff per line with a chord-symbol line above and lyric lines below, plus a title block.',
      MUSIC_COMMON.slice(0, 1).concat([pInt('lyricLines', 'Lyric lines under each staff', 1, 0, 4), pInt('bars', 'Bars per staff', 4, 0, 8), pBool('titleBlock', 'Title, composer and key fields', true), pSel('clef', 'Clef', 'treble', CLEFS_ALL)]),
      (g, P, A) => {
        const sp = staffSp(P), sh = sp * 4; let top = A.y;
        if (P.titleBlock) { g.field(A.x, A.y + 6, A.w * 0.6, 'Title', { size: 3.4 }); g.field(A.x + A.w * 0.65, A.y + 6, A.w * 0.35, 'Key', { size: 3 }); g.field(A.x, A.y + 13, A.w * 0.6, 'Composer', { size: 3 }); g.field(A.x + A.w * 0.65, A.y + 13, A.w * 0.35, 'Tempo', { size: 3 }); top += 18; }
        const unit = 7 + sh + 3 + P.lyricLines * 6 + 4; let n = 0;
        for (let y = top; y + unit <= A.y + A.h + 1e-6; y += unit, n++) {
          g.hline(A.x, A.x + A.w, y + 4, { c: P.ink, w: 0.12, dash: [0.6, 1] });
          const t = y + 7, segs = []; for (let i = 0; i < 5; i++) segs.push([A.x, t + i * sp, A.x + A.w, t + i * sp]); g.lines(segs, { c: P.ink2, w: 0.22 });
          if (P.bars) { const b = []; for (let j = 0; j <= P.bars; j++) b.push([A.x + A.w * j / P.bars, t, A.x + A.w * j / P.bars, t + sh]); g.lines(b, { c: P.ink2, w: 0.25 }); }
          drawClef(g, P.clef, A.x + sp * 0.6, t, sp, P.ink2);
          for (let l = 0; l < P.lyricLines; l++) g.hline(A.x, A.x + A.w, t + sh + 3 + (l + 1) * 6, { c: P.ink, w: 0.15 });
        }
        return `${n} lines: chord line, staff and ${P.lyricLines} lyric line${P.lyricLines === 1 ? '' : 's'} each.`;
      });
    defTemplate(80, 'percussion-staff', 'Percussion one-line staff paper', 'Music',
      'Single-line staves for rhythm writing, with optional bar lines and beat ticks.',
      [pLen('gap', 'Space between lines', 16, 6, 40), pInt('bars', 'Bars per line', 4, 0, 8), pInt('beats', 'Beat ticks per bar', 4, 0, 16), pBool('ends', 'Line end bars', true)],
      (g, P, A) => {
        let n = 0;
        for (let y = A.y + P.gap / 2; y <= A.y + A.h; y += P.gap, n++) {
          g.hline(A.x, A.x + A.w, y, { c: P.ink2, w: 0.3 });
          const segs = []; if (P.ends) segs.push([A.x, y - 3, A.x, y + 3], [A.x + A.w, y - 3, A.x + A.w, y + 3]);
          for (let b = 1; b < P.bars; b++) segs.push([A.x + A.w * b / P.bars, y - 3, A.x + A.w * b / P.bars, y + 3]);
          g.lines(segs, { c: P.ink2, w: 0.3 });
          if (P.bars && P.beats) { const t = []; for (let k = 0; k < P.bars * P.beats; k++) if (k % P.beats) t.push([A.x + A.w * k / (P.bars * P.beats), y + 1, A.x + A.w * k / (P.bars * P.beats), y + 2]); g.lines(t, { c: P.ink, w: 0.15 }); }
        }
        return `${n} rhythm lines, ${P.bars || 'no'} bars each.`;
      });
    const NOTE_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    defTemplate(81, 'piano-roll', 'Piano roll / MIDI grid paper', 'Music',
      'A keyboard down the left, one row per semitone with the black-key rows shaded, against beat columns with heavier bar lines.',
      [pInt('low', 'Lowest note (MIDI number, 60 = middle C)', 48, 0, 120), pInt('notes', 'Rows (semitones)', 37, 12, 88), pInt('beatsPerBar', 'Beats per bar', 4, 2, 12), pInt('divs', 'Divisions per beat', 4, 1, 8), pInt('barsN', 'Bars across', 4, 1, 16), pBool('shade', 'Shade black-key rows', true), pBool('names', 'Note names on C', true)],
      (g, P, A) => {
        const kw = 12, rh = A.h / P.notes, cols = P.beatsPerBar * P.divs * P.barsN, cw = (A.w - kw) / cols, x0 = A.x + kw;
        for (let r = 0; r < P.notes; r++) {
          const midi = P.low + P.notes - 1 - r, pc = midi % 12, black = [1, 3, 6, 8, 10].includes(pc), y = A.y + r * rh;
          g.rect(A.x, y, black ? kw * 0.6 : kw, rh, { c: '#888888', w: 0.15 }, black ? '#333333' : '#ffffff');
          if (P.shade && black) g.fillRect(x0, y, A.w - kw, rh, '#eef0f4', 1);
          if (P.names && pc === 0) g.text('C' + (Math.floor(midi / 12) - 1), A.x + kw - 0.6, y + rh * 0.7, { size: Math.min(2.4, rh * 0.8), align: 'right', c: '#555555' });
        }
        const segs = [], beats = [], bars = [];
        for (let r = 0; r <= P.notes; r++) segs.push([x0, A.y + r * rh, A.x + A.w, A.y + r * rh]);
        for (let c = 0; c <= cols; c++) { const x = x0 + c * cw; (c % (P.beatsPerBar * P.divs) === 0 ? bars : (c % P.divs === 0 ? beats : segs)).push([x, A.y, x, A.y + A.h]); }
        g.lines(segs, { c: '#cccccc', w: 0.1 }); g.lines(beats, { c: '#999999', w: 0.2 }); g.lines(bars, { c: '#333333', w: 0.35 });
        const lo = P.low, hi = P.low + P.notes - 1, nm = m => NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1);
        return `${nm(lo)} to ${nm(hi)}; ${P.barsN} bars of ${P.beatsPerBar} beats, ${P.divs} steps per beat.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(82, 'solfege', 'Solfège sheet', 'Music',
      'Rows labelled with the solfège syllables (or numbers, or hand-bell notes) against beat columns, for Kodály lessons, hand bells and chime ensembles.',
      [pSel('labels', 'Row labels', 'movable', [['movable', 'do re mi fa so la ti do'], ['numbers', '1 2 3 4 5 6 7 8'], ['letters', 'C D E F G A B C'], ['chromatic', 'Chromatic (do di re ri …)']]), pInt('octaves', 'Octaves', 1, 1, 3), pInt('beats', 'Beat columns', 16, 4, 64), pInt('every', 'Heavier column every', 4, 0, 16), pInt('blocks', 'Blocks per page', 2, 1, 4)],
      (g, P, A) => {
        const sets = { movable: ['do', 're', 'mi', 'fa', 'so', 'la', 'ti'], numbers: ['1', '2', '3', '4', '5', '6', '7'], letters: ['C', 'D', 'E', 'F', 'G', 'A', 'B'], chromatic: ['do', 'di', 're', 'ri', 'mi', 'fa', 'fi', 'so', 'si', 'la', 'li', 'ti'] };
        const base = sets[P.labels], rowsL = []; for (let o = 0; o < P.octaves; o++) base.forEach(s => rowsL.push(o ? s + "'".repeat(o) : s)); rowsL.push(base[0] + "'".repeat(P.octaves));
        const bh = (A.h - (P.blocks - 1) * 8) / P.blocks, rh = bh / rowsL.length, lw = 12, cw = (A.w - lw) / P.beats;
        for (let b = 0; b < P.blocks; b++) {
          const y0 = A.y + b * (bh + 8);
          rowsL.slice().reverse().forEach((t, r) => { g.text(t, A.x + lw - 1.5, y0 + (r + 0.65) * rh, { size: Math.min(3, rh * 0.7), align: 'right', bold: /^(do|1|C)/.test(t) }); });
          g.grid({ x: A.x + lw, y: y0, w: A.w - lw, h: rowsL.length * rh }, cw, rh, { minor: { c: '#bbbbbb', w: 0.12 }, major: { c: '#444444', w: 0.3 }, every: P.every, everyY: 0, border: true, align: 'start' });
        }
        return `${rowsL.length} pitch rows × ${P.beats} beats, ${P.blocks} block${P.blocks > 1 ? 's' : ''}.`;
      }, { page: { orient: 'landscape' } });
    function tabPaper(g, P, A, strings, names, chordRow) {
      const sp = P.sp, sh = (strings - 1) * sp, chH = chordRow ? 24 : 0;
      if (chordRow) {
        const n = Math.floor(A.w / 22), cw = A.w / n;
        for (let i = 0; i < n; i++) { const x = A.x + i * cw + (cw - 12) / 2, y = A.y + 4; g.hline(x, x + 12, y, { c: P.ink2, w: 0.6 }); const segs = []; for (let s = 0; s < strings; s++) segs.push([x + 12 * s / (strings - 1), y, x + 12 * s / (strings - 1), y + 16]); for (let f = 1; f <= 4; f++) segs.push([x, y + 4 * f, x + 12, y + 4 * f]); g.lines(segs, { c: P.ink2, w: 0.2 }); }
      }
      const B = { x: A.x, y: A.y + chH, w: A.w, h: A.h - chH };
      const tops = staffStack(g, P, B, strings, sp, P.gapAbove, 5, { spread: true, ends: true, bars: P.bars });
      tops.forEach(t => { 'TAB'.split('').forEach((ch, k) => g.text(ch, A.x + 2.5, t + sh * (k + 1) / 4 + 1, { size: Math.min(3.2, sh / 3.5), bold: true, align: 'center', base: 'middle' })); if (P.names) names.forEach((nm, k) => g.text(nm, A.x - 1, t + k * sp, { size: Math.min(2, sp * 0.9), align: 'right', base: 'middle', c: '#888888' })); });
      return tops.length;
    }
    const TAB_PARAMS = [pLen('sp', 'Line spacing', 3, 1.5, 6), pLen('gapAbove', 'Space above each staff', 12, 4, 30), pInt('bars', 'Bar lines per staff', 4, 0, 8), pBool('names', 'String names at the left', true)];
    defTemplate(83, 'guitar-tab', 'Guitar tablature', 'Music', 'Six-line tab staves (high E at the top) with a row of blank chord boxes.', TAB_PARAMS.concat([pBool('chords', 'Chord boxes along the top', true), pText('tuning', 'Tuning, high to low', 'e B G D A E')]),
      (g, P, A) => `${tabPaper(g, P, A, 6, P.tuning.split(/\s+/).slice(0, 6), P.chords)} tab staves.`);
    defTemplate(84, 'bass-tab', 'Bass tablature', 'Music', 'Four-line tab staves for bass guitar (G at the top), or five for a 5-string bass.', TAB_PARAMS.concat([pBool('five', '5-string bass', false)]),
      (g, P, A) => `${tabPaper(g, P, A, P.five ? 5 : 4, P.five ? ['G', 'D', 'A', 'E', 'B'] : ['G', 'D', 'A', 'E'], false)} bass staves.`);
    defTemplate(85, 'drum-tab', 'Drum tablature', 'Music',
      'Grid staves with one labelled row per drum or cymbal and a column for each subdivision, counts written underneath.',
      [pText('kit', 'Kit rows (top to bottom)', 'CC, HH, RD, SN, T1, T2, FT, BD, HF'), pInt('bars', 'Bars per line', 2, 1, 4), pInt('steps', 'Steps per bar', 16, 4, 32), pLen('row', 'Row height', 3.6, 2, 8), pBool('counts', 'Counts (1 e & a)', true)],
      (g, P, A) => {
        const kit = P.kit.split(',').map(s => s.trim()).filter(Boolean), lw = 9, H = kit.length * P.row, unit = H + (P.counts ? 6 : 2) + 8;
        const n = Math.floor(A.h / unit), cols = P.bars * P.steps, cw = (A.w - lw) / cols;
        for (let k = 0; k < n; k++) {
          const y = A.y + k * unit;
          kit.forEach((t, r) => g.text(t, A.x + lw - 1, y + (r + 0.7) * P.row, { size: Math.min(2.4, P.row * 0.75), align: 'right', bold: true }));
          g.grid({ x: A.x + lw, y, w: A.w - lw, h: H }, cw, P.row, { minor: { c: '#bbbbbb', w: 0.12 }, major: { c: '#333333', w: 0.35 }, every: P.steps, everyY: 0, border: true, align: 'start' });
          if (P.counts && P.steps % 4 === 0) { const per = P.steps / 4, sub = per === 4 ? ['', 'e', '&', 'a'] : per === 2 ? ['', '&'] : per === 3 ? ['', '&', 'a'] : ['']; for (let c = 0; c < cols; c++) { const beat = Math.floor((c % P.steps) / per), s = c % per; const t = s === 0 ? String(beat + 1) : (sub[s] || ''); if (t) g.text(t, A.x + lw + (c + 0.5) * cw, y + H + 3.5, { size: 2, align: 'center', c: '#666666' }); } }
        }
        return `${n} lines of ${P.bars} bar${P.bars > 1 ? 's' : ''}; ${kit.length} kit rows.`;
      }, { page: { orient: 'landscape' } });
    defTemplate(86, 'chord-charts', 'Ukulele / guitar chord-chart paper', 'Music',
      'Rows of blank chord diagrams: strings down, frets across, a thick nut and a name line, for ukulele (4), guitar (6) or other fretted instruments.',
      [pInt('strings', 'Strings', 4, 3, 8), pInt('frets', 'Frets shown', 5, 3, 8), pLen('w', 'Diagram width', 18, 8, 40), pInt('perRow', 'Diagrams per row', 6, 1, 12), pBool('nut', 'Thick nut line', true), pBool('fretNum', 'Fret number box', true)],
      (g, P, A) => {
        const dw = P.w, fh = dw / (P.strings - 1) * 1.2, dh = fh * P.frets, cellW = A.w / P.perRow, cellH = dh + 16, rows = Math.floor(A.h / cellH);
        for (let r = 0; r < rows; r++) for (let c = 0; c < P.perRow; c++) {
          const x = A.x + c * cellW + (cellW - dw) / 2, y = A.y + r * cellH + 9, segs = [];
          g.hline(x - 1, x + dw + 1, y - 6.5, { c: '#999999', w: 0.15 });
          for (let s = 0; s < P.strings; s++) segs.push([x + dw * s / (P.strings - 1), y, x + dw * s / (P.strings - 1), y + dh]);
          for (let f = 1; f <= P.frets; f++) segs.push([x, y + f * fh, x + dw, y + f * fh]);
          g.lines(segs, { c: P.ink2, w: 0.25 }); g.hline(x, x + dw, y, { c: P.ink2, w: P.nut ? 1.2 : 0.25 });
          if (P.fretNum) g.rect(x - 5, y + fh * 0.15, 3.5, fh * 0.7, { c: '#bbbbbb', w: 0.15 });
        }
        return `${rows * P.perRow} diagrams of ${P.strings} strings × ${P.frets} frets.`;
      });
    defTemplate(87, 'lyric-chords', 'Lyric sheet with chord lines', 'Music',
      'Pairs of lines: a faint chord line with beat ticks above each lyric line, grouped into verses, with a title block.',
      [pLen('s', 'Lyric line spacing', 9, 6, 16), pInt('verse', 'Lines per verse (gap after)', 4, 0, 16), pInt('ticks', 'Beat ticks on the chord line', 8, 0, 16), pBool('titleBlock', 'Title, key and capo fields', true), pBool('labels', 'Section label boxes', true)],
      (g, P, A) => {
        let y = A.y, n = 0;
        if (P.titleBlock) { g.field(A.x, y + 6, A.w * 0.55, 'Title', { size: 3.4 }); g.field(A.x + A.w * 0.6, y + 6, A.w * 0.18, 'Key', { size: 3 }); g.field(A.x + A.w * 0.8, y + 6, A.w * 0.2, 'Capo', { size: 3 }); y += 14; }
        const lx = A.x + (P.labels ? 14 : 0);
        while (y + P.s * 1.6 <= A.y + A.h) {
          if (P.labels && P.verse && n % P.verse === 0) g.rect(A.x, y + 1, 12, 5, { c: '#bbbbbb', w: 0.15 });
          g.hline(lx, A.x + A.w, y + P.s * 0.55, { c: '#cccccc', w: 0.12, dash: [0.6, 1] });
          if (P.ticks) { const t = []; for (let k = 0; k < P.ticks; k++) { const x = lx + (A.x + A.w - lx) * k / P.ticks; t.push([x, y + P.s * 0.55 - 0.8, x, y + P.s * 0.55 + 0.8]); } g.lines(t, { c: '#bbbbbb', w: 0.12 }); }
          g.hline(lx, A.x + A.w, y + P.s * 1.5, { c: P.ink, w: 0.2 });
          y += P.s * 1.6; n++;
          if (P.verse && n % P.verse === 0) y += P.s * 0.6;
        }
        return `${n} lyric lines, each with a chord line above.`;
      });

    /* ---------------- 88–99 crafts & textiles ---------------- */
    defTemplate(88, 'cross-stitch', 'Cross-stitch / needlepoint grid', 'Crafts & textiles',
      'A fabric-count grid at true size or enlarged, with bold lines every 10 stitches, numbered edges and centre arrows.',
      [pNum('count', 'Fabric count (stitches per inch)', 14, 5, 32, 0.5), pNum('enlarge', 'Chart enlargement', 2, 1, 6, 0.25, '×'), pInt('every', 'Bold line every', 10, 0, 20), pBool('centre', 'Centre arrows', true), pBool('nums', 'Numbered edges', true)],
      (g, P, A) => {
        const s = IN_MM / P.count * P.enlarge, B = { x: A.x + 5, y: A.y + 5, w: A.w - 6, h: A.h - 6 };
        const r = g.grid(B, s, s, { minor: { c: '#bbbbbb', w: 0.12 }, major: { c: '#333333', w: 0.35 }, every: P.every, border: true, wholeMajor: false });
        if (P.centre && r.nx) { const cx = r.x0 + Math.floor(r.nx / 2) * s, cy = r.y0 + Math.floor(r.ny / 2) * s; g.poly([[cx - 1.5, r.y0 - 3.5], [cx + 1.5, r.y0 - 3.5], [cx, r.y0 - 0.5]], null, true, '#c0504d'); g.poly([[r.x0 - 3.5, cy - 1.5], [r.x0 - 3.5, cy + 1.5], [r.x0 - 0.5, cy]], null, true, '#c0504d'); }
        if (P.nums && P.every && r.nx) { for (let i = P.every; i <= r.nx; i += P.every) g.text(String(i), r.x0 + i * s, r.y0 - 1, { size: 1.8, align: 'center', c: '#666666' }); for (let j = P.every; j <= r.ny; j += P.every) g.text(String(j), r.x0 - 1, r.y0 + j * s + 0.6, { size: 1.8, align: 'right', c: '#666666' }); }
        return `${r.nx} × ${r.ny} stitches = ${fmtLen(r.nx / P.count * IN_MM, P)} × ${fmtLen(r.ny / P.count * IN_MM, P)} on ${P.count}-count fabric${P.enlarge !== 1 ? ` (chart ${P.enlarge}× real size)` : ''}.`;
      });
    defTemplate(89, 'knitting-graph', 'Knitting graph paper', 'Crafts & textiles',
      'Cells shaped like knit stitches (wider than tall) from your gauge, so charted motifs knit up in proportion.',
      [pNum('sts', 'Stitches per 10 cm', 22, 6, 40, 0.5), pNum('rows', 'Rows per 10 cm', 30, 8, 60, 0.5), pNum('enlarge', 'Chart scale', 2, 0.5, 6, 0.25, '×'), pInt('every', 'Bold line every', 10, 0, 20), pBool('nums', 'Row numbers (right side) and stitch numbers', true)],
      (g, P, A) => {
        const w = 100 / P.sts * P.enlarge, h = 100 / P.rows * P.enlarge, B = { x: A.x + 4, y: A.y + 4, w: A.w - 9, h: A.h - 5 };
        const r = g.grid(B, w, h, { minor: { c: '#bbbbbb', w: 0.12 }, major: { c: '#333333', w: 0.35 }, every: P.every, border: true });
        if (P.nums && P.every && r.nx) { for (let j = P.every; j <= r.ny; j += P.every) g.text(String(j), r.x0 + r.nx * w + 1, r.y0 + (r.ny - j + 0.5) * h, { size: 1.8, base: 'middle', c: '#666666' }); for (let i = P.every; i <= r.nx; i += P.every) g.text(String(i), r.x0 + (r.nx - i + 0.5) * w, r.y0 + r.ny * h + 3, { size: 1.8, align: 'center', c: '#666666' }); }
        return `${r.nx} stitches × ${r.ny} rows = ${fmtLen(r.nx / P.sts * 100, P)} × ${fmtLen(r.ny / P.rows * 100, P)} of knitting. Read right-side rows from the right.`;
      });
    defTemplate(91, 'pixel-art', 'Pixel-art grid', 'Crafts & textiles',
      'Square pixels with bold sprite borders every 8, 16 or 32 pixels and optional tile numbering, for game sprites, Perler / fuse beads and mosaics.',
      [pLen('px', 'Pixel size', 4, 1.5, 15), pSel('sprite', 'Sprite size', '16', [['8', '8 × 8'], ['16', '16 × 16'], ['24', '24 × 24'], ['32', '32 × 32'], ['64', '64 × 64']]), pInt('mid', 'Faint line every (0 = none)', 4, 0, 16), pBool('nums', 'Number the sprites', true), pLen('gap', 'Gap between sprites', 0, 0, 10)],
      (g, P, A) => {
        const n = +P.sprite, S = n * P.px, cols = Math.max(1, Math.floor((A.w + P.gap) / (S + P.gap))), rows = Math.max(1, Math.floor((A.h + P.gap) / (S + P.gap)));
        const x0 = A.x + (A.w - cols * S - (cols - 1) * P.gap) / 2, y0 = A.y + (A.h - rows * S - (rows - 1) * P.gap) / 2;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const B = { x: x0 + c * (S + P.gap), y: y0 + r * (S + P.gap), w: S, h: S };
          g.grid(B, P.px, P.px, { minor: { c: '#cccccc', w: 0.1 }, major: { c: '#888888', w: 0.2 }, every: P.mid, border: false, align: 'start' });
          g.rect(B.x, B.y, S, S, { c: '#222222', w: 0.4 });
          if (P.nums) g.text(String(r * cols + c + 1), B.x + 0.6, B.y + 2.2, { size: 1.8, c: '#c0504d' });
        }
        return `${cols * rows} sprites of ${n} × ${n} pixels (${fmtLen(P.px, P)} each). Perler / Hama beads are 5 mm; minis 2.6 mm.`;
      });
    defTemplate(92, 'quilt-block', 'Quilt block grid', 'Crafts & textiles',
      'Finished-size block squares divided into a patch grid with diagonal guides, a seam-allowance line round each block and a cutting note.',
      [pLen('block', 'Finished block size', 152.4, 50, 300), pInt('div', 'Patches across (grid)', 4, 2, 12), pLen('seam', 'Seam allowance', 6.35, 0, 15), pBool('diags', 'Diagonal guides in each patch', true), pBool('cut', 'Cutting line (block + seam allowance)', true), pInt('blocks', 'Blocks per page (0 = as many as fit)', 0, 0, 12)],
      (g, P, A) => {
        const out = P.block + 2 * P.seam, cols = Math.max(1, Math.floor((A.w + 6) / (out + 6))), rows = Math.max(1, Math.floor((A.h + 6) / (out + 6)));
        let n = cols * rows; if (P.blocks) n = Math.min(n, P.blocks);
        const sc = Math.min(1, A.w / out, A.h / out);
        for (let k = 0; k < n; k++) {
          const c = k % cols, r = Math.floor(k / cols), x = A.x + c * (out + 6) * sc + P.seam * sc, y = A.y + r * (out + 6) * sc + P.seam * sc, s = P.block * sc, d = s / P.div;
          g.grid({ x, y, w: s, h: s }, d, d, { minor: { c: '#999999', w: 0.15 }, border: true, align: 'start' });
          g.rect(x, y, s, s, { c: '#222222', w: 0.4 });
          if (P.diags) { const segs = []; for (let i = 0; i < P.div; i++) for (let j = 0; j < P.div; j++) segs.push([x + i * d, y + j * d, x + (i + 1) * d, y + (j + 1) * d], [x + (i + 1) * d, y + j * d, x + i * d, y + (j + 1) * d]); g.lines(segs, { c: '#cccccc', w: 0.1, dash: [0.8, 0.8] }); }
          if (P.cut && P.seam) g.rect(x - P.seam * sc, y - P.seam * sc, s + 2 * P.seam * sc, s + 2 * P.seam * sc, { c: '#c0504d', w: 0.2, dash: [1.5, 1] });
        }
        return `${n} block${n > 1 ? 's' : ''}: ${fmtLen(P.block, P)} finished, patches ${fmtLen(P.block / P.div, P)}; cut ${fmtLen(P.block + 2 * P.seam, P)} with the seam allowance${sc < 1 ? `; shown at ${Math.round(sc * 100)}%` : ''}.`;
      });
    defTemplate(93, 'pattern-dots', 'Sewing pattern drafting paper', 'Crafts & textiles',
      'Alpha-numeric pattern paper: a dot at every inch (or 2.5 cm), labelled with letters across and numbers down, for drafting and tracing patterns.',
      [pSel('unit', 'Dot spacing', 'in', [['in', '1 inch'], ['cm', '2.5 cm'], ['half', '½ inch']]), pNum('dot', 'Dot size', 0.8, 0.3, 2, 0.1, 'mm'), pBool('labels', 'Letter and number labels', true), pBool('crosses', 'Crosses every 5', true)],
      (g, P, A) => {
        const s = P.unit === 'in' ? IN_MM : P.unit === 'cm' ? 25 : IN_MM / 2, nx = Math.floor((A.w - 4) / s), ny = Math.floor((A.h - 4) / s), x0 = A.x + 4, y0 = A.y + 4, dots = [], cr = [];
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * s, y = y0 + j * s; if (P.crosses && i % 5 === 0 && j % 5 === 0) cr.push([x - 1.5, y, x + 1.5, y], [x, y - 1.5, x, y + 1.5]); else dots.push([x, y]); }
        g.dots(dots, P.dot / 2, '#333333'); g.lines(cr, { c: '#333333', w: 0.3 });
        if (P.labels) { const L = i => (i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + Math.floor(i / 26) - 1) + String.fromCharCode(65 + i % 26)); for (let i = 0; i <= nx; i++) g.text(L(i), x0 + i * s, y0 - 1.5, { size: 2, align: 'center', c: '#666666' }); for (let j = 0; j <= ny; j++) g.text(String(j + 1), x0 - 1.5, y0 + j * s + 0.7, { size: 2, align: 'right', c: '#666666' }); }
        return `${nx + 1} × ${ny + 1} dots ${fmtLen(s, P)} apart; tile several sheets by matching the letters and numbers.`;
      });
    const HOOPS = [[76.2, '3 in'], [101.6, '4 in'], [127, '5 in'], [152.4, '6 in'], [177.8, '7 in'], [203.2, '8 in'], [254, '10 in'], [304.8, '12 in']];
    defTemplate(96, 'hoop-template', 'Embroidery hoop template', 'Crafts & textiles',
      'Full-size circles for standard hoop sizes, with the inner design area, a fabric cutting circle, centre crosshairs and quarter marks.',
      [pSel('hoop', 'Hoop size', '152.4', HOOPS.map(h => [String(h[0]), h[1] + ` (${Math.round(h[0])} mm)`]).concat([['all', 'Nested: every size that fits']])), pLen('margin', 'Design margin inside the hoop', 12, 0, 40), pLen('extra', 'Fabric beyond the hoop', 50, 0, 100), pInt('radials', 'Radial guides', 8, 0, 24)],
      (g, P, A) => {
        const cx = A.x + A.w / 2, cy = A.y + A.h / 2, maxR = Math.min(A.w, A.h) / 2;
        const list = P.hoop === 'all' ? HOOPS.filter(h => h[0] / 2 <= maxR) : HOOPS.filter(h => String(h[0]) === P.hoop);
        list.forEach(([d, t], k) => {
          const R = Math.min(d / 2, maxR);
          g.circle(cx, cy, R, { c: '#333333', w: 0.4 });
          g.text(t, cx, cy - R + 3.5, { size: 2.4, align: 'center' });
          if (P.hoop !== 'all') { if (P.margin) g.circle(cx, cy, R - P.margin, { c: '#3a78c2', w: 0.2, dash: [2, 1.2] }); if (P.extra && R + P.extra <= maxR + 1e-6) g.circle(cx, cy, R + P.extra, { c: '#c0504d', w: 0.2, dash: [1.5, 1] }); }
          void k;
        });
        const R0 = list.length ? Math.min(list[list.length - 1][0] / 2, maxR) : maxR;
        g.lines([[cx - R0, cy, cx + R0, cy], [cx, cy - R0, cx, cy + R0]], { c: '#999999', w: 0.15, dash: [2, 1.5] });
        if (P.radials) { const segs = []; for (let i = 0; i < P.radials; i++) { const a = i * TAU / P.radials; segs.push([cx, cy, cx + R0 * Math.cos(a), cy + R0 * Math.sin(a)]); } g.lines(segs, { c: '#dddddd', w: 0.1 }); }
        return P.hoop === 'all' ? `${list.length} hoop sizes nested at full size.` : `${list[0] ? list[0][1] : ''} hoop: design area ${fmtLen(Number(P.hoop) - 2 * P.margin, P)} across; cut fabric ${fmtLen(Number(P.hoop) + 2 * P.extra, P)} across (red).`;
      });
    defTemplate(97, 'lace-pricking', 'Lace pricking paper', 'Crafts & textiles',
      'Angled dot grids for bobbin-lace prickings: the grid angle and spacing come from the thread, with optional diagonal guides.',
      [pDeg('angle', 'Grid angle', 52, 30, 70, 0.5), pLen('s', 'Pin spacing', 2.5, 1, 8), pNum('dot', 'Dot size', 0.6, 0.2, 1.5, 0.05, 'mm'), pBool('guides', 'Diagonal guide lines', true), pSel('form', 'Shape', 'rect', [['rect', 'Rectangle (edgings)'], ['polar', 'Polar (round mats)']]), pInt('spokes', 'Polar: spokes', 64, 16, 200)],
      (g, P, A) => {
        const dots = [];
        if (P.form === 'polar') {
          const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w, A.h) / 2;
          for (let r = Math.max(P.s * 4, P.spokes * P.s / TAU); r <= R; r += (TAU * r / P.spokes) / 2 * Math.tan(P.angle * DEG)) for (let k = 0; k < P.spokes; k++) { const a = (k + (Math.round(r / P.s) % 2) * 0.5) * TAU / P.spokes; dots.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
          if (P.guides) { const segs = []; for (let k = 0; k < P.spokes; k += 4) { const a = k * TAU / P.spokes; segs.push([cx, cy, cx + R * Math.cos(a), cy + R * Math.sin(a)]); } g.lines(segs, { c: '#dddddd', w: 0.1 }); }
          g.dots(dots, P.dot / 2, '#222222');
          return `${dots.length} pin holes on ${P.spokes} spokes.`;
        }
        // rectangular: rows s apart along x, row height chosen so diagonals make the grid angle
        const dy = P.s / 2 * Math.tan(P.angle * DEG), nx = Math.floor(A.w / P.s), ny = Math.floor(A.h / dy);
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = A.x + i * P.s + (j % 2 ? P.s / 2 : 0); if (x <= A.x + A.w) dots.push([x, A.y + j * dy]); }
        if (P.guides) g.clip(A.x, A.y, A.w, A.h, () => g.lines(angledLines(A, P.angle, P.s * Math.sin(P.angle * DEG) * 2, A.x, A.y).concat(angledLines(A, 180 - P.angle, P.s * Math.sin(P.angle * DEG) * 2, A.x, A.y)), { c: '#e0e0e0', w: 0.1 }));
        g.dots(dots, P.dot / 2, '#222222');
        return `${dots.length} pin holes; ${P.angle}° grid, pins ${fmtLen(P.s, P)} apart along a row.`;
      });
    defTemplate(98, 'stained-glass', 'Stained glass cartoon paper', 'Crafts & textiles',
      'A full-size cartoon sheet: the panel outline, the inside border for the zinc or lead came, a faint grid, and a key for the lead-line width used when cutting pattern pieces.',
      [pLen('wide', 'Panel width', 250, 50, 600), pLen('tall', 'Panel height', 330, 50, 900), pLen('came', 'Border came width', 6, 0, 15), pSel('heart', 'Lead heart / copper foil allowance', '1.6', [['1.6', 'Lead came, 1.6 mm heart'], ['1', 'Copper foil, 1 mm'], ['0.8', 'Fine foil, 0.8 mm']]), pLen('grid', 'Faint grid', 10, 0, 50), pBool('numbers', 'Piece-number guide', true)],
      (g, P, A) => {
        const sc = Math.min(1, (A.w - 4) / P.wide, (A.h - 18) / P.tall), W = P.wide * sc, H = P.tall * sc, x0 = A.x + (A.w - W) / 2, y0 = A.y + 2;
        if (P.grid) g.grid({ x: x0, y: y0, w: W, h: H }, P.grid * sc, P.grid * sc, { minor: { c: '#eeeeee', w: 0.1 }, align: 'start' });
        g.rect(x0, y0, W, H, { c: '#222222', w: 0.5 });
        if (P.came) g.rect(x0 + P.came * sc, y0 + P.came * sc, W - 2 * P.came * sc, H - 2 * P.came * sc, { c: '#666666', w: 0.25, dash: [2, 1] });
        const ky = y0 + H + 6;
        g.line(x0, ky, x0 + 20, ky, { c: '#222222', w: Number(P.heart) * sc, abs: true }); g.text(`lead-line width ${P.heart} mm: cut pieces to the inside of this line`, x0 + 23, ky + 1, { size: 2.4 });
        if (P.numbers) g.text('Number each piece and mark its glass colour; cut the pattern pieces apart with pattern shears.', x0, ky + 6, { size: 2.2, italic: true });
        return `Panel ${fmtLen(P.wide, P)} × ${fmtLen(P.tall, P)}${sc < 1 ? `, drawn at ${Math.round(sc * 100)}% (use a bigger page or tiling for full size)` : ' at full size'}.`;
      });
    defTemplate(99, 'origami-cp', 'Origami crease-pattern paper', 'Crafts & textiles',
      'A square with an n × n grid and lines at multiples of 22.5° from the corners and edge points: the reference grid for box-pleating and 22.5° crease patterns.',
      [pLen('size', 'Square size', 180, 50, 280), pInt('grid', 'Grid divisions', 16, 2, 64), pBool('diag', '45° diagonals through the grid points', true), pBool('d225', '22.5° lines from the corners', true), pBool('d675', '67.5° lines from the corners', true)],
      (g, P, A) => {
        const s = Math.min(P.size, A.w, A.h), B = centredBox(A, s, s);
        g.grid(B, s / P.grid, s / P.grid, { minor: { c: '#cccccc', w: 0.12 }, border: true });
        const corners = [[B.x, B.y, 0], [B.x + s, B.y, 90], [B.x + s, B.y + s, 180], [B.x, B.y + s, 270]];
        g.clip(B.x, B.y, s, s, () => {
          if (P.diag) { const segs = []; for (let k = -P.grid; k <= P.grid; k++) { const o = k * s / P.grid; segs.push([B.x + o, B.y, B.x + o + s, B.y + s], [B.x + o, B.y + s, B.x + o + s, B.y]); } g.lines(segs, { c: '#bbbbdd', w: 0.1 }); }
          const segs2 = [];
          corners.forEach(([x, y, base]) => { [P.d225 ? 22.5 : null, P.d675 ? 67.5 : null, 45].filter(v => v != null).forEach(a => { const ang = (base + a) * DEG; segs2.push([x, y, x + 2 * s * Math.cos(ang), y + 2 * s * Math.sin(ang)]); }); });
          g.lines(segs2, { c: '#c0504d', w: 0.15 });
        });
        g.rect(B.x, B.y, s, s, { c: '#222222', w: 0.4 });
        return `${fmtLen(s, P)} square, ${P.grid} × ${P.grid} grid (${fmtLen(s / P.grid, P)}); tan 22.5° = √2 − 1 ≈ 0.414.`;
      });

    /* ---------------- 100–109 mosaic ---------------- */
    const TILE = [pLen('tileSz', 'Tile size', 10, 3, 50), pLen('grout', 'Grout gap', 2, 0, 6)];
    function tileRects(A, t, gpx, offsetRow) {
      const p = t + gpx, rows = Math.floor((A.h + gpx) / p), out = [];
      for (let r = 0; r < rows; r++) { const off = offsetRow ? ((r % 2) * p / 2) : 0; for (let x = A.x - (off ? p : 0) + off; x < A.x + A.w; x += p) { const x0 = Math.max(A.x, x), x1 = Math.min(A.x + A.w, x + t); if (x1 - x0 > 0.5) out.push([x0, A.y + r * p, x1 - x0, t, Math.round((x - A.x) / p), r]); } }
      return out;
    }
    defTemplate(100, 'tessera-grid', 'Tessera grid', 'Mosaic',
      'Square tiles at a real tile size separated by grout gaps, with heavier lines every 5 tiles to make counting easy.',
      TILE.concat([pSel('preset', 'Common size', 'custom', [['custom', 'Use the size above'], ['8', '8 mm micro'], ['10', '10 mm vitreous'], ['12', '12 mm smalti-sized'], ['20', '20 mm vitreous'], ['25', '25 mm (1 in) ceramic']]), pInt('every', 'Heavier line every', 5, 0, 20)]),
      (g, P, A) => {
        const t = P.preset === 'custom' ? P.tileSz : +P.preset, list = tileRects(A, t, P.grout, false), p = t + P.grout;
        g.layer('Tiles', () => list.forEach(([x, y, w, h]) => g.rect(x, y, w, h, { c: '#888888', w: 0.15 })));
        if (P.every) { const segs = [], nx = Math.floor((A.w + P.grout) / p), ny = Math.floor((A.h + P.grout) / p); for (let i = P.every; i < nx; i += P.every) segs.push([A.x + i * p - P.grout / 2, A.y, A.x + i * p - P.grout / 2, A.y + ny * p - P.grout]); for (let j = P.every; j < ny; j += P.every) segs.push([A.x, A.y + j * p - P.grout / 2, A.x + nx * p - P.grout, A.y + j * p - P.grout / 2]); g.lines(segs, { c: '#c0504d', w: 0.25 }); }
        return `${list.length} tiles of ${fmtLen(t, P)} with ${fmtLen(P.grout, P)} grout: ${Math.round(1e6 / (p * p))} tiles per square metre.`;
      });
    defTemplate(101, 'running-bond', 'Running-bond (offset) grid', 'Mosaic',
      'Rows of tiles shifted by half a tile, like brickwork (opus regulatum / tessellatum in offset rows), with a choice of tile proportion.',
      TILE.concat([pNum('ratio', 'Tile length ÷ height', 1, 1, 4, 0.05), pNum('shift', 'Row offset (share of a tile)', 0.5, 0, 0.9, 0.05)]),
      (g, P, A) => {
        const h = P.tileSz, w = P.tileSz * P.ratio, gx = P.grout, rows = Math.floor((A.h + gx) / (h + gx)); let n = 0;
        g.layer('Tiles', () => { for (let r = 0; r < rows; r++) { const off = ((r * P.shift) % 1) * (w + gx); for (let x = A.x - off; x < A.x + A.w; x += w + gx) { const x0 = Math.max(A.x, x), x1 = Math.min(A.x + A.w, x + w); if (x1 - x0 > 0.5) { g.rect(x0, A.y + r * (h + gx), x1 - x0, h, { c: '#888888', w: 0.15 }); n++; } } } });
        return `${n} tiles of ${fmtLen(w, P)} × ${fmtLen(h, P)}, rows offset by ${Math.round(P.shift * 100)}%.`;
      });
    defTemplate(102, 'andamento', 'Flow-line (andamento) paper', 'Mosaic',
      'Wavy guide lines one tile-row apart that follow a gentle flow (opus vermiculatum), or rings that flow round a centre, for laying rows of tesserae.',
      [pLen('rowSp', 'Row spacing (tile + grout)', 12, 4, 40), pSel('flow', 'Flow', 'waves', [['waves', 'Waves'], ['rings', 'Rings round a centre'], ['noise', 'Organic (random flow)']]), pLen('amp', 'Wave height', 10, 0, 60), pLen('wl', 'Wavelength', 120, 30, 400), pInt('seed', 'Random seed', 3, 1, 999), pBool('ticks', 'Tile-length ticks along the lines', true)],
      (g, P, A) => {
        const lines = [];
        if (P.flow === 'rings') { const cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.hypot(A.w, A.h) / 2; for (let r = P.rowSp; r < R; r += P.rowSp) { const pts = []; for (let k = 0; k <= 180; k++) { const a = k / 180 * TAU, rr = r + P.amp * 0.15 * Math.sin(a * 3 + r / P.wl * 6); pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } lines.push(pts); } }
        else { const nz = makeNoise(P.seed); for (let y = A.y - P.amp; y < A.y + A.h + P.amp; y += P.rowSp) { const pts = []; for (let x = A.x; x <= A.x + A.w + 1e-6; x += 2) { const f = P.flow === 'noise' ? (nz(x / P.wl * 2, 0.5) - 0.5) * 2 : Math.sin((x - A.x) / P.wl * TAU); pts.push([x, y + P.amp * f]); } lines.push(pts); } }
        g.clip(A.x, A.y, A.w, A.h, () => {
          g.polys(lines, { c: '#7a9cc0', w: 0.25 });
          if (P.ticks) { const segs = []; lines.forEach(pts => { let acc = 0; for (let i = 1; i < pts.length; i++) { const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], L = Math.hypot(dx, dy); acc += L; if (acc >= P.rowSp) { acc = 0; const nx = -dy / L, ny = dx / L; segs.push([pts[i][0] - nx * 1, pts[i][1] - ny * 1, pts[i][0] + nx * 1, pts[i][1] + ny * 1]); } } }); g.lines(segs, { c: '#9ab4d0', w: 0.15 }); }
        });
        g.rect(A.x, A.y, A.w, A.h, { c: '#555555', w: 0.3 });
        return `${lines.length} flow lines ${fmtLen(P.rowSp, P)} apart.`;
      });
    defTemplate(103, 'tile-cuts', 'Tile-cut grid', 'Mosaic',
      'Squares split into the cuts you can nip from a tile: halves, quarters, triangles and quarter-triangles, as a whole sheet or a reference strip.',
      TILE.concat([pSel('cut', 'Cuts', 'mixed', [['mixed', 'A row of each'], ['half', 'Halves'], ['quarter', 'Quarters'], ['tri', 'Triangles (diagonal halves)'], ['qtri', 'Quarter triangles (both diagonals)'], ['all', 'Every cut line in every tile']])]).map(p => (p.k === 'tileSz' ? pLen('tileSz', 'Tile size', 20, 5, 50) : p)),
      (g, P, A) => {
        const list = tileRects(A, P.tileSz, P.grout, false), kinds = ['half', 'quarter', 'tri', 'qtri'];
        const segs = [];
        list.forEach(([x, y, w, h, , r]) => {
          if (w < P.tileSz - 0.5) return;
          const k = P.cut === 'mixed' ? kinds[r % 4] : P.cut;
          g.rect(x, y, w, h, { c: '#666666', w: 0.2 });
          if (k === 'half' || k === 'quarter' || k === 'all') segs.push([x + w / 2, y, x + w / 2, y + h]);
          if (k === 'quarter' || k === 'all') segs.push([x, y + h / 2, x + w, y + h / 2]);
          if (k === 'tri' || k === 'qtri' || k === 'all') segs.push([x, y, x + w, y + h]);
          if (k === 'qtri' || k === 'all') segs.push([x + w, y, x, y + h]);
        });
        g.lines(segs, { c: '#c0504d', w: 0.15, dash: [1, 0.7] });
        return `${list.length} tiles of ${fmtLen(P.tileSz, P)}; red dashes show where to nip.`;
      });
    defTemplate(104, 'penny-round', 'Penny-round / circle grid', 'Mosaic',
      'Rows of round tiles in square or hexagonal (closest) packing, sized to the tile with a grout gap.',
      [pLen('d', 'Round diameter', 19, 5, 60), pLen('grout', 'Grout gap', 2, 0, 8), pSel('pack', 'Packing', 'hex', [['hex', 'Hexagonal (offset rows)'], ['square', 'Square']])],
      (g, P, A) => {
        const p = P.d + P.grout, dy = P.pack === 'hex' ? p * SQRT3 / 2 : p, circles = [];
        for (let j = 0; A.y + P.d / 2 + j * dy + P.d / 2 <= A.y + A.h + 1e-6; j++) { const off = P.pack === 'hex' && j % 2 ? p / 2 : 0; for (let x = A.x + P.d / 2 + off; x + P.d / 2 <= A.x + A.w + 1e-6; x += p) circles.push([x, A.y + P.d / 2 + j * dy, P.d / 2]); }
        g.circles(circles, { c: '#777777', w: 0.2 });
        return `${circles.length} rounds of ${fmtLen(P.d, P)} (${P.pack === 'hex' ? 'hexagonal' : 'square'} packing).`;
      });
    // Voronoi cell of point i: clip the box by the perpendicular bisectors to every nearby point
    function voronoiCells(pts, A, near) {
      return pts.map((p, i) => {
        let poly = [[A.x, A.y], [A.x + A.w, A.y], [A.x + A.w, A.y + A.h], [A.x, A.y + A.h]];
        for (let j = 0; j < pts.length && poly.length; j++) {
          if (j === i) continue; const q = pts[j]; if (Math.abs(q[0] - p[0]) > near || Math.abs(q[1] - p[1]) > near) continue;
          const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nx = q[0] - p[0], ny = q[1] - p[1];
          const side = v => (v[0] - mx) * nx + (v[1] - my) * ny; // <= 0 keeps the side nearer p
          const out = [];
          for (let k = 0; k < poly.length; k++) {
            const a = poly[k], b = poly[(k + 1) % poly.length], sa = side(a), sb = side(b);
            if (sa <= 0) out.push(a);
            if ((sa < 0) !== (sb < 0) && sa !== sb) { const t = sa / (sa - sb); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
          }
          poly = out;
        }
        return poly;
      });
    }
    defTemplate(105, 'voronoi', 'Irregular cell (Voronoi) paper', 'Mosaic',
      'Random polygon cells like broken tile or crazy paving (pique assiette), from scattered seed points with a grout gap.',
      [pLen('cell', 'Average cell size', 18, 6, 60), pNum('jitter', 'Irregularity', 0.8, 0, 1, 0.05), pLen('grout', 'Grout gap (shrink each cell)', 1.5, 0, 6), pInt('seed', 'Random seed', 7, 1, 9999), pBool('dots', 'Show seed points', false)],
      (g, P, A) => {
        const rnd = makeRng(P.seed), s = P.cell, pts = [];
        for (let y = A.y + s / 2; y < A.y + A.h; y += s * 0.87) for (let x = A.x + s / 2 + ((Math.round((y - A.y) / s) % 2) * s / 2); x < A.x + A.w; x += s) pts.push([clamp(x + (rnd() - 0.5) * s * P.jitter, A.x + 0.5, A.x + A.w - 0.5), clamp(y + (rnd() - 0.5) * s * P.jitter, A.y + 0.5, A.y + A.h - 0.5)]);
        if (pts.length > 4000) return 'Too many cells for this page: make the cells larger.';
        const cells = voronoiCells(pts, A, s * 2.5);
        const shrunk = cells.map((poly, i) => { if (!P.grout) return poly; const c = pts[i]; return poly.map(v => { const dx = v[0] - c[0], dy = v[1] - c[1], L = Math.hypot(dx, dy) || 1, k = Math.max(0, (L - P.grout / 2) / L); return [c[0] + dx * k, c[1] + dy * k]; }); });
        g.layer('Cells', () => shrunk.forEach(poly => { if (poly.length > 2) g.poly(poly.concat([poly[0]]), { c: '#555555', w: 0.2, join: 'round' }); }));
        if (P.dots) g.dots(pts, 0.4, '#c0504d');
        return `${pts.length} irregular cells about ${fmtLen(s, P)} across.`;
      });
    defTemplate(106, 'hex-tiles', 'Hexagon tile paper', 'Mosaic',
      'A hex grid sized to standard hexagon tiles (measured across the flats), with grout gaps; pointy-top or flat-top.',
      [pLen('flat', 'Tile size across the flats', 25.4, 5, 200), pLen('grout', 'Grout gap', 2, 0, 8), pBool('pointy', 'Pointy-top', false), pBool('whole', 'Whole tiles only', true)],
      (g, P, A) => {
        const pitchR = (P.flat + P.grout) / SQRT3, r = P.flat / SQRT3;
        let cs = hexCentres(A, pitchR, P.pointy, P.whole); if (!cs.length) cs = hexCentres(A, pitchR, P.pointy, false);
        g.layer('Tiles', () => cs.forEach(c => { const pts = hexPoints(c.x, c.y, r, P.pointy); g.poly(pts.concat([pts[0]]), { c: '#666666', w: 0.2 }); }));
        return `${cs.length} hexagons ${fmtLen(P.flat, P)} across the flats (${fmtLen(r * 2, P)} point to point).`;
      });
    defTemplate(107, 'mosaic-cartoon', 'Mosaic cartoon sheet', 'Mosaic',
      'A full-size layout sheet: the mosaic outline, a faint tile-pitch grid to check spacing, and a mirror-check box for the reverse (indirect) method, where the design is laid face-down and comes out flipped.',
      [pLen('wide', 'Mosaic width', 300, 50, 1000), pLen('tall', 'Mosaic height', 300, 50, 1000), pLen('pitch', 'Tile + grout pitch', 12, 3, 40), pSel('method', 'Method', 'direct', [['direct', 'Direct (face up)'], ['reverse', 'Reverse / indirect (face down on paper)']]), pBool('grid', 'Faint pitch grid', true)],
      (g, P, A) => {
        const sc = Math.min(1, (A.w - 4) / P.wide, (A.h - 26) / P.tall), W = P.wide * sc, H = P.tall * sc, x0 = A.x + (A.w - W) / 2, y0 = A.y + 2;
        if (P.grid) g.grid({ x: x0, y: y0, w: W, h: H }, P.pitch * sc, P.pitch * sc, { minor: { c: '#e6e6e6', w: 0.1 }, align: 'start' });
        g.rect(x0, y0, W, H, { c: '#222222', w: 0.5 });
        const by = y0 + H + 5;
        g.rect(A.x, by, 40, 16, { c: '#555555', w: 0.25 });
        if (P.method === 'reverse') { g.text('F', A.x + 8, by + 12, { size: 10, bold: true }); arrow(g, A.x + 15, by + 8, A.x + 25, by + 8); g.text('ꟻ', A.x + 28, by + 12, { size: 10, bold: true }); g.text('Draw the design mirrored: tiles go face down on this paper and the finished mosaic is flipped.', A.x + 44, by + 6, { size: 2.4 }); }
        else { g.text('F', A.x + 16, by + 12, { size: 10, bold: true }); g.text('Direct method: lay tiles face up, straight onto the base, following this drawing.', A.x + 44, by + 6, { size: 2.4 }); }
        g.text(sc < 1 ? `Drawn at ${Math.round(sc * 100)}%; use tiling for a full-size cartoon.` : 'Full size.', A.x + 44, by + 11, { size: 2.2, italic: true });
        return `${fmtLen(P.wide, P)} × ${fmtLen(P.tall, P)}: about ${Math.round(P.wide / P.pitch) * Math.round(P.tall / P.pitch)} tiles at ${fmtLen(P.pitch, P)} pitch.`;
      });
    defTemplate(108, 'tile-key', 'Tile colour-key sheet', 'Mosaic',
      'A table for the palette: swatch box, colour name and maker’s code, tile type, count needed, count on hand and notes.',
      [pLen('rowH', 'Row height', 12, 6, 30), pBool('zebra', 'Shade alternate rows', true), pText('cols', 'Columns', 'Swatch, Colour name, Code, Tile type, Needed, On hand, Notes')],
      (g, P, A) => {
        const names = P.cols.split(',').map(s => s.trim()).filter(Boolean), widths = names.map(n => (/swatch/i.test(n) ? 0.8 : /notes/i.test(n) ? 2.2 : /name/i.test(n) ? 1.8 : 1));
        const cols = names.map((n, i) => ({ label: n, w: widths[i] }));
        g.table(A, cols, P.rowH, 8, { zebra: P.zebra ? '#f4f4f4' : null, headFill: '#e8e8e8' });
        const total = widths.reduce((a, b) => a + b, 0); let x = A.x;
        names.forEach((n, i) => { if (/swatch/i.test(n)) { for (let y = A.y + 8 + 1.5; y + P.rowH - 3 <= A.y + A.h; y += P.rowH) g.rect(x + 2, y, A.w * widths[i] / total - 4, P.rowH - 3, { c: '#999999', w: 0.2 }); } x += A.w * widths[i] / total; });
        return `${Math.floor((A.h - 8) / P.rowH)} colour rows.`;
      });
    defTemplate(109, 'border-frame', 'Border and frame paper', 'Mosaic',
      'A blank centre surrounded by a gridded band for planning borders, frames and guilloche-style edging, with mitred or butted corners.',
      [pLen('band', 'Border band width', 30, 5, 80), pLen('cell', 'Grid square in the band', 6, 2, 20), pSel('corner', 'Corners', 'square', [['square', 'Square corner blocks'], ['mitre', 'Mitred (diagonal) corners']]), pBool('inner', 'Faint grid in the centre', false), pBool('mid', 'Centre marks on each side', true)],
      (g, P, A) => {
        const b = P.band, I = { x: A.x + b, y: A.y + b, w: A.w - 2 * b, h: A.h - 2 * b }, mi = { c: '#bbbbbb', w: 0.12 };
        g.clip(A.x, A.y, A.w, A.h, () => {
          [[A.x, A.y, A.w, b], [A.x, A.y + A.h - b, A.w, b], [A.x, A.y + b, b, A.h - 2 * b], [A.x + A.w - b, A.y + b, b, A.h - 2 * b]].forEach(([x, y, w, h]) => g.grid({ x, y, w, h }, P.cell, P.cell, { minor: mi, align: 'start' }));
        });
        if (P.inner) g.grid(I, P.cell, P.cell, { minor: { c: '#eeeeee', w: 0.1 } });
        g.rect(A.x, A.y, A.w, A.h, { c: '#222222', w: 0.45 }); g.rect(I.x, I.y, I.w, I.h, { c: '#222222', w: 0.45 });
        if (P.corner === 'mitre') g.lines([[A.x, A.y, I.x, I.y], [A.x + A.w, A.y, I.x + I.w, I.y], [A.x + A.w, A.y + A.h, I.x + I.w, I.y + I.h], [A.x, A.y + A.h, I.x, I.y + I.h]], { c: '#222222', w: 0.35 });
        else g.lines([[I.x, A.y, I.x, I.y], [I.x + I.w, A.y, I.x + I.w, I.y], [I.x, I.y + I.h, I.x, A.y + A.h], [I.x + I.w, I.y + I.h, I.x + I.w, A.y + A.h]], { c: '#222222', w: 0.35 });
        if (P.mid) g.lines([[A.x + A.w / 2, A.y - 2, A.x + A.w / 2, A.y + 2], [A.x + A.w / 2, A.y + A.h - 2, A.x + A.w / 2, A.y + A.h + 2], [A.x - 2, A.y + A.h / 2, A.x + 2, A.y + A.h / 2], [A.x + A.w - 2, A.y + A.h / 2, A.x + A.w + 2, A.y + A.h / 2]], { c: '#c0504d', w: 0.3 });
        return `Border ${fmtLen(b, P)} wide round a ${fmtLen(I.w, P)} × ${fmtLen(I.h, P)} centre; corners ${P.corner === 'mitre' ? 'mitred' : 'as square blocks'}.`;
      });
