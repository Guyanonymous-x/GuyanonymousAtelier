    /**
     * V10: the ready-made awards, engraved borders and seals of the award certificate (372, in tpl-organizers.js).
     * With "Start with" on the simple certificate the sheet draws just what it drew before V10.
     */
    const CERT10 = (() => {
      const { INK, num, raw, say, line, fitSize, starAt } = SK;
      const COLOURS = { green: ['#1f5a3f', '#b98a4c'], blue: ['#1d4477', '#8fa6c4'], red: ['#7d1f2b', '#c39a6b'], purple: ['#4b2f72', '#a793c4'], gold: ['#8a6414', '#c7a45a'], black: ['#22262d', '#9aa1ab'] };
      const GIVEN = 'This certificate is presented to', usual = (certTitle, reason, more) => Object.assign({ certTitle, presented: GIVEN, reason }, more);
      const READY = {
        achieve: ['Certificate of Achievement', usual('Certificate of Achievement', 'for excellent work and steady effort')],
        month: ['Student of the Month', usual('Student of the Month', 'for being a kind and responsible member of our class', { sealWords: 'Well done' })],
        reading: ['Reading award', usual('Reading Award', 'for reading often and sharing great books with others')],
        writing: ['Writing award', usual('Writing Award', 'for clear, creative and careful writing')],
        math: ['Math award', usual('Math Award', 'for solving hard problems and explaining your thinking')],
        science: ['Science award', usual('Science Award', 'for asking good questions and testing ideas with care')],
        art: ['Art award', usual('Art Award', 'for original ideas and careful work')],
        music: ['Music award', usual('Music Award', 'for practising well and playing as part of a group')],
        kind: ['Kindness award', usual('Kindness Award', 'for noticing when others need help, and helping')],
        sport: ['Fair play award', usual('Fair Play Award', 'for playing fairly and encouraging your team')],
        attend: ['Attendance award', usual('Attendance Award', 'for coming to class ready to learn')],
        growth: ['Most improved', usual('Most Improved', 'for working hard and making great progress')],
        finish: ['End of the year', usual('Certificate of Completion', 'has completed Grade ____ at our school', { presented: 'This is to certify that' })],
        young: ['Super Star, for young students', usual('Super Star!', 'You worked hard and helped others!', { presented: 'Hooray for', sig2: '', seal: 'star', border: 'bright', waves: false, titleFont: 'plain', nameFont: 'plain', wordFont: 'plain', titleSize: 1.3, wordSize: 1.25 })],
        thanks: ['Thank you to a volunteer', usual('Certificate of Appreciation', 'Thank you for giving your time to our school.', { presented: 'presented to' })],
        blank: ['Blank certificate, border only', { certTitle: '', presented: '', reason: '', sig1: '', sig2: '', dated: false, seal: 'none', names: 'blank' }],
      };
      const SIMPLE = { certTitle: 'Certificate of Achievement', presented: 'This certificate is proudly presented to', reason: 'for outstanding effort and a positive attitude', border: 'stars', certCol: '#b08a2e', sig1: 'Teacher', sig2: 'Date' };
      const NEW = { border: 'engraved', certCol: COLOURS.green[0], sig1: 'Teacher', sig2: 'Principal', dated: true, seal: 'ribbon', sealWords: '', waves: true, titleFont: 'serif', nameFont: 'script', wordFont: 'serif', titleSize: 1, nameSize: 1, wordSize: 1 };
      function fills(v) { const set = v === 'simple' ? Object.assign({}, SIMPLE) : Object.assign({}, NEW, READY[v][1]); ['certTitle', 'presented', 'reason', 'sig1', 'sig2', 'sealWords'].forEach(k => { if (set[k] && set[k] !== SIMPLE[k]) set[k] = TX(set[k]); }); return set; }
      const START = [['simple', 'Simple certificate']].concat(Object.keys(READY).map(k => [k, READY[k][0]])), later = P => P.start !== 'simple';
      const FONTS = [['serif', 'Serif'], ['script', 'Serif, slanted'], ['plain', 'Plain']];
      const PARAMS = [
        Object.assign(pSel('colours', 'Ready colours', 'own', [['own', 'The border colour above'], ['green', 'Green'], ['blue', 'Blue'], ['red', 'Dark red'], ['purple', 'Purple'], ['gold', 'Gold'], ['black', 'Black']]), { fills: v => (COLOURS[v] ? { certCol: COLOURS[v][0] } : {}) }),
        ...[Object.assign(pText('more', 'More words under the reason', ''), { multi: true }), Object.assign(pText('reasons', 'A reason for one person (name | reason, one on each line)', ''), { multi: true }), pBool('dated', 'Line for the date', true), pText('dateText', 'Date to print on it (blank = a line to write on)', ''),
          pSel('seal', 'Seal', 'ribbon', [['none', 'None'], ['ribbon', 'Ribbon'], ['round', 'Round seal'], ['star', 'Star']]), pText('sealWords', 'Words in the seal', ''), pBool('waves', 'Fine wavy lines behind the words', true), pSel('titleFont', 'Lettering of the title', 'serif', FONTS), pSel('nameFont', 'Lettering of the name', 'script', FONTS), pSel('wordFont', 'Lettering of the other words', 'serif', FONTS),
          pNum('titleSize', 'Size of the title', 1, 0.5, 1.8, 0.05, '×'), pNum('nameSize', 'Size of the name', 1, 0.5, 1.8, 0.05, '×'), pNum('wordSize', 'Size of the other words', 1, 0.5, 1.8, 0.05, '×')].map(p => Object.assign(p, { on: later }))];
      const BORDER_OPTS = [['engraved', 'Engraved'], ['eight', 'Eight-point stars'], ['leaf', 'Leaves'], ['lines', 'Plain lines with cut corners'], ['bright', 'Bright shapes'], ['none', 'None']];
      // i18n-skip-start
      const softOf = main => { const k = Object.keys(COLOURS).find(q => COLOURS[q][0] === String(main).toLowerCase()); if (k) return COLOURS[k][1]; const v = [1, 3, 5].map(i => parseInt(main.slice(i, i + 2), 16)); return '#' + v.map(q => Math.round(q + (255 - q) * 0.45).toString(16).padStart(2, '0')).join(''); };
      const star = (x, y, r, points, inner) => starAt(x, y, r, points, inner), leafS = (x, y, turn, body) => `<g transform="translate(${num(x)} ${num(y)}) rotate(${num(turn)})">${body}</g>`, P1 = (d, fill, rest) => `<path d="${d}" fill="${fill}"${rest || ''}/>`, edgeS = (c, w) => ` stroke="${c}" stroke-width="${w}"`;
      function wave(count, phase, grow, x, y, w, h, colour) { let d = ''; for (let ring = 1; ring <= count; ring++) { const size = Math.pow(ring / count, 0.85); let p = ''; for (let step = 0; step < 360; step += 2) { const t = step * Math.PI / 180, far = size * (1 + 0.045 * Math.sin(t * grow + ring * phase)) * 0.75; p += (step ? 'L' : 'M') + num(x + Math.cos(t) * far * w) + ' ' + num(y + Math.sin(t) * far * h); } d += p + 'Z'; } return P1(d, 'none', edgeS(colour, 0.13) + ' opacity=".75"'); }
      const rosette = (x, y, size, points, deep, turn) => { let d = ''; for (let s = 0; s < points * 12; s++) { const a = s / (points * 12) * Math.PI * 2 + (turn || 0), far = size * (1 + deep * Math.cos(s / 12 * Math.PI * 2)); d += (s ? 'L' : 'M') + num(x + Math.sin(a) * far) + ' ' + num(y - Math.cos(a) * far); } return d + 'Z'; };
      // each side is drawn once in its own space: "along" runs left to right and 0 is the outer edge
      const sides = (left, top, w, h, band, make) => [[left, top, 0, w], [left + w, top, 90, h], [left + w, top + h, 180, w], [left, top + h, 270, h]].map(([x, y, turn, long]) => `<clipPath id="side${turn}"><path d="M0 -9H${num(long)}V0L${num(long - band)} ${num(band)}H${num(band)}L0 0Z"/></clipPath><g transform="translate(${num(x)} ${num(y)}) rotate(${turn})"><g clip-path="url(#side${turn})">${make(long)}</g></g>`).join('');
      const corners = (a, w, h) => [[a, a], [w - a, a], [a, h - a], [w - a, h - a]], rectS = (x, y, w, h, fill, rest) => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}" fill="${fill}"${rest || ''}/>`, circ = (x, y, r, fill, rest) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${fill}"${rest || ''}/>`;
      const BORDERS = {
        none: () => ({ body: '', inside: 12 }),
        lines(w, h, main, soft) {
          const edge = (gap, thick, colour) => { const c = 9; return P1(`M${gap + c} ${gap}H${num(w - gap - c)}A${c} ${c} 0 0 0 ${num(w - gap)} ${gap + c}V${num(h - gap - c)}A${c} ${c} 0 0 0 ${num(w - gap - c)} ${num(h - gap)}H${gap + c}A${c} ${c} 0 0 0 ${gap} ${num(h - gap - c)}V${gap + c}A${c} ${c} 0 0 0 ${gap + c} ${gap}Z`, 'none', edgeS(colour, thick)); };
          return { body: edge(9, 1.5, main) + edge(12, 0.4, main) + edge(14, 0.25, soft) + corners(11.5, w, h).map(([x, y]) => P1(star(x, y, 3.4, 8, 0.6), main)).join(''), inside: 19 };
        },
        engraved(w, h, main) {
          const edge = 9, band = 19, side = length => {
            const many = Math.round(length / 21), step = length / many; let scallop = `M0 ${band}`, threads = '', fans = '', beads = ''; for (let n = 0; n <= many * 24; n++) scallop += `L${num(n * step / 24)} ${num(1.1 - 1.1 * Math.cos(n / 24 * Math.PI * 2))}`; scallop += `L${num(length)} ${band}Z`;
            const thread = f => { let d = ''; for (let n = 0; n <= many * 20; n++) d += (n ? 'L' : 'M') + num(n * step / 20) + ' ' + num(f(n / 20 * Math.PI * 2)); threads += d; };
            for (let r = 0; r < 7; r++) thread(beat => 2.1 + r * 0.32 + 1.1 - 1.1 * Math.cos(beat)); for (let r = 0; r < 9; r++) [1, -1].forEach(flip => thread(beat => 10.8 + flip * (1.2 + r * 0.38) * Math.cos(beat * (r % 2 ? 1 : 2)) + r * 0.12));
            for (let i = 0; i <= many; i++) {
              for (let leaf = -3; leaf <= 3; leaf++) { const far = leaf ? 8.6 - Math.abs(leaf) * 1.1 : 9.6; fans += leafS(i * step, 15.4, leaf * 24, P1(`M0 0C-2.1 ${num(-far * 0.45)} -1.5 ${num(-far * 0.8)} 0 ${num(-far)}C1.5 ${num(-far * 0.8)} 2.1 ${num(-far * 0.45)} 0 0Z`, main, edgeS('#fff', 0.42)) + P1(`M0 -1.4V${num(-far * 0.78)}M-.6 ${num(-far * 0.35)}Q-.7 ${num(-far * 0.6)} -.2 ${num(-far * 0.8)}M.6 ${num(-far * 0.35)}Q.7 ${num(-far * 0.6)} .2 ${num(-far * 0.8)}`, 'none', edgeS('#fff', 0.16))); }
              fans += circ(i * step, 15.4, 1.5, '#fff', edgeS(main, 0.35)) + circ(i * step, 15.4, 0.6, main);
            }
            const pearls = Math.round(length / 2.2); for (let i = 0; i <= pearls; i++) beads += circ(i * length / pearls, 17.75, 0.62, '#fff'); return P1(scallop, main) + P1(threads, 'none', edgeS('#fff', 0.17)) + fans + P1(`M0 16.6H${num(length)}`, 'none', edgeS('#fff', 0.3)) + beads;
          };
          let body = sides(edge, edge, w - edge * 2, h - edge * 2, band, side);
          corners(edge + 9, w, h).forEach(([x, y]) => { let t = ''; for (let r = 0; r < 8; r++) t += rosette(x, y, 7.7 - r * 0.42, 8, 0.13, r * 0.1) + rosette(x, y, 7.7 - r * 0.42, 8, 0.13, -r * 0.1); body += P1(rosette(x, y, 8.8, 16, 0.05), main, edgeS('#fff', 0.6)) + P1(t, 'none', edgeS('#fff', 0.16)) + P1(star(x, y, 3.6, 8, 0.55), '#fff') + P1(star(x, y, 2.2, 8, 0.55), main); });
          return { body: body + rectS(edge + band, edge + band, w - (edge + band) * 2, h - (edge + band) * 2, 'none', edgeS(main, 0.5)), inside: edge + band };
        },
        eight(w, h, main, soft) {
          const edge = 9, long = w - edge * 2, high = h - edge * 2, across = Math.round(long / 13), down = Math.round(high / 13), sx = long / across, sy = high / down, small = 0.7071; let body = rectS(edge, edge, long, high, soft, ' opacity=".32"');
          const one = (c, r) => { const x = edge + (c + 0.5) * sx, y = edge + (r + 0.5) * sy, pts = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, far = i % 2 ? small / Math.cos(Math.PI / 8) : 1; return num(x + Math.sin(a) * far * sx / 2) + ' ' + num(y - Math.cos(a) * far * sy / 2); }); body += P1('M' + pts.join('L') + 'Z', main, edgeS('#fff', 0.5)) + P1(star(x, y, sx * 0.26, 8, 0.7654), 'none', edgeS('#fff', 0.35)) + circ(x, y, 1, '#fff'); };
          for (let c = 0; c < across; c++) { one(c, 0); one(c, down - 1); } for (let r = 1; r < down - 1; r++) { one(0, r); one(across - 1, r); }
          const ix = edge + sx, iy = edge + sy; return { body: body + rectS(ix, iy, long - sx * 2, high - sy * 2, '#fff', edgeS(main, 0.7)) + rectS(edge, edge, long, high, 'none', edgeS(main, 0.9)) + rectS(ix + 1.6, iy + 1.6, long - sx * 2 - 3.2, high - sy * 2 - 3.2, 'none', edgeS(main, 0.25)), inside: Math.max(ix, iy) + 2 };
        },
        leaf(w, h, main, soft) {
          const edge = 9, band = 13, side = length => {
            const many = 2 * Math.round(length / 26) + 1, step = length / many; let stem = '', leaves = ''; for (let n = 0; n <= many * 12; n++) stem += (n ? 'L' : 'M') + num(n * step / 12) + ' ' + num(band / 2 - 2 * Math.cos(n / 12 * Math.PI));
            for (let i = 0; i < many; i++) [0.18, 0.5, 0.82].forEach(part => [1, -1].forEach(flip => { const lean = i < many / 2 ? 1 : -1; leaves += leafS((i + part) * step, band / 2 - 2 * Math.cos((i + part) * Math.PI), lean * (flip > 0 ? 52 : 128), P1('M0 0C-1.9 -1.6 -1.8 -4.1 0 -6C1.8 -4.1 1.9 -1.6 0 0Z', flip > 0 ? main : soft) + P1('M0 -.8V-4.8', 'none', edgeS('#fff', 0.2))); })); return P1(stem, 'none', edgeS(main, 0.6)) + leaves;
          };
          let body = sides(edge, edge, w - edge * 2, h - edge * 2, band, side); corners(edge + 6.5, w, h).forEach(([x, y]) => { for (let k = 0; k < 8; k++) body += leafS(x, y, k * 45, P1('M0 -1C-2.7 -3 -2.2 -6.2 0 -7.2C2.2 -6.2 2.7 -3 0 -1Z', k % 2 ? soft : main, edgeS('#fff', 0.4))); body += circ(x, y, 1.7, main, edgeS('#fff', 0.4)); });
          const at = edge + band + 1; return { body: body + rectS(at, at, w - at * 2, h - at * 2, 'none', edgeS(main, 0.5)), inside: at + 1 };
        },
        bright(w, h) {
          const tones = ['#d9483b', '#ef9b20', '#3d9a50', '#2f7fc1', '#8a4fa3'], edge = 13, long = w - edge * 2, high = h - edge * 2, spots = [], across = Math.round(long / 11), down = Math.round(high / 11);
          for (let i = 0; i < across; i++) spots.push([edge + i * long / across, edge]); for (let i = 0; i < down; i++) spots.push([edge + long, edge + i * high / down]); for (let i = 0; i < across; i++) spots.push([edge + long - i * long / across, edge + high]); for (let i = 0; i < down; i++) spots.push([edge, edge + high - i * high / down]);
          return { body: spots.map(([x, y], i) => { const tone = tones[i % 5]; return i % 4 === 0 ? P1(star(x, y, 4.6, 5, 0.5), tone, edgeS(tone, 0.8)) : i % 4 === 2 ? circ(x, y, 3, tone) : P1(`M${num(x - 3.6)} ${num(y)}q1.8 -3.4 3.6 0q1.8 3.4 3.6 0`, 'none', edgeS(tone, 1.3)); }).join('') + rectS(20, 20, w - 40, h - 40, 'none', ' rx="6"' + edgeS('#2f7fc1', 0.8)), inside: 21 };
        },
      };
      function sealS(kind, words, x, y, r, main, soft) {
        const at = (a, b) => num(x + a * r) + ' ' + num(y + b * r); let body = '';
        if (kind === 'ribbon') body += [-1, 1].map(s => P1(`M${at(0.62 * s, 0.5)}L${at(0.78 * s, 1.95)}L${at(0.36 * s, 1.62)}L${at(0.02 * s, 1.95)}L${at(-0.02 * s, 0.7)}Z`, main, s > 0 ? ' opacity=".82"' : '')).join('');
        body += kind === 'star' ? P1(star(x, y, r * 1.25, 5, 0.55), '#f2b632', edgeS('#c98a12', 1)) : P1(star(x, y, r, 32, 0.91), soft, edgeS(main, 0.4)) + circ(x, y, r * 0.78, '#fff', edgeS(main, 0.5)) + circ(x, y, r * 0.72, 'none', edgeS(main, 0.2)); const parts = String(words || '').trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return body + (kind === 'star' ? '' : P1(star(x, y, r * 0.5, 5, 0.42), main));
        const cut = Math.ceil(parts.length / 2), pair = (parts.length > 1 ? [parts.slice(0, cut).join(' '), parts.slice(cut).join(' ')] : parts).map(raw), z = Math.min(...pair.map(s => fitSize(s, r * 0.36, r * 1.2))); return body + pair.map((s, i) => say(s, x, y + z * 0.36 + (i - (pair.length - 1) / 2) * z * 1.15, z, 700, 'middle', kind === 'star' ? INK : main)).join('');
      }
      const FACE = { serif: ' face="serif"', script: ' face="serif" font-style="italic"', plain: '' };
      // i18n-skip-end
      const wideOf = (s, L, z) => KIT.tw(s, z, L.bold) * (L.font === 'plain' ? 1 : 1.08);
      function wrapped(s, L, z, wide) { const out = ['']; s.split(/\s+/).filter(Boolean).forEach(q => { const next = out[out.length - 1] ? out[out.length - 1] + ' ' + q : q; if (out[out.length - 1] && wideOf(next, L, z) > wide) out.push(q); else out[out.length - 1] = next; }); return out; }
      const border = (g, P, A) => { const W = A.w + 18, H = A.h + 18, F = BORDERS[P.border](W, H, P.certCol, softOf(P.certCol)); SK.put(g, F.body, A.x - 9, A.y - 9, 1); return F; };
      const reasonOf = (P, name) => { const key = s => s.trim().toLowerCase(), row = String(P.reasons || '').split('\n').map(q => q.split('|')).find(q => q.length > 1 && name && key(q[0]) === key(name)); return row ? row.slice(1).join('|').trim() : String(P.reason || ''); };
      // the whole certificate; frame is the border's own { inside } where the caller has drawn one of the older borders
      function draw(g, P, A, name, frame) {
        const W = A.w + 18, H = A.h + 18, main = P.certCol, soft = softOf(main), F = frame || BORDERS[P.border](W, H, main, soft), pad = F.inside, iw = W - pad * 2, ih = H - pad * 2, mid = W / 2, small = Math.min(1, Math.min(W, H) / 200); let body = '';
        if (P.waves) body += waves(pad, iw, ih, mid, H, soft); body += F.body || '';
        const foot = (P.dated ? [['Date', P.dateText]] : []).concat([P.sig1, P.sig2].filter(Boolean).map(s => [raw(s), ''])), hasSeal = P.seal !== 'none', r = 14 * Math.max(small, 0.6), fh = foot.length ? 17 * small : 0, sh = hasSeal ? r * (P.seal === 'ribbon' ? 2.95 : 2.3) : 0;
        const between = hasSeal && foot.length && foot.length % 2 === 0, low = H - pad - 6 * small, room = ih - 8 * small - (between ? Math.max(fh, sh) : fh + sh + (hasSeal ? 3 : 0)), wide = iw - 16 * small, pt = 0.3528;
        const list = [{ s: P.certTitle, font: P.titleFont, bold: true, z: 40 * P.titleSize, after: 7, c: main }, { s: P.presented, font: P.wordFont, z: 15 * P.wordSize, after: 6 }, { s: name, font: P.nameFont, bold: true, z: 38 * P.nameSize, after: 7, rule: true, off: P.start === 'blank' && !name }, { s: reasonOf(P, name), font: P.wordFont, z: 17 * P.wordSize, after: 4 }]
          .concat(String(P.more || '').split('\n').filter(s => s.trim()).map(s => ({ s, font: P.wordFont, z: 14 * P.wordSize, after: 3 }))).filter(L => !L.off && (L.rule || String(L.s || '').trim()));
        let scale = 1, words, total; for (let tries = 0; tries < 40; tries++) {
          words = []; total = 0; list.forEach(L => { const s = String(L.s || '').trim(); let z = L.z * pt * scale; const parts = s ? wrapped(s, L, z, wide) : [''], most = Math.max(...parts.map(q => wideOf(q, L, z))); if (most > wide) z *= wide / most; parts.forEach((q, i) => { const last = i === parts.length - 1, rule = last && L.rule; words.push({ q, L, z, rule, at: total + z * 0.86 }); total += z * 1.18 + (rule ? z * 0.16 : 0) + (last ? L.after * scale : 0); }); });
          if (total <= room) break; scale *= Math.max(0.9, Math.min(0.985, room / total));
        }
        const top = pad + 5 * small + Math.max(0, (room - total) / 2); words.forEach(({ q, L, z, rule, at }) => { if (q) body += say(raw(q), mid, top + at, z, L.bold ? 700 : 400, 'middle', L.c || INK, FACE[L.font]); if (rule) { const half = Math.max(q ? wideOf(q, L, z) / 2 + 8 : 0, Math.min(wide * 0.34, 70)); body += line(mid - half, top + at + z * 0.3, mid + half, top + at + z * 0.3); } });
        if (foot.length) { const cells = between ? foot.length + 1 : foot.length, share = wide / cells; let seat = 0; for (let c = 0; c < cells; c++) { if (between && c === foot.length / 2) continue; const [label, value] = foot[seat++], x = pad + 8 * small + share * (c + 0.5), half = Math.min(share / 2 - 3, 34); body += line(x - half, low - 6 * small, x + half, low - 6 * small) + say(label, x, low - 0.8 * small, fitSize(label, 4.2 * small, half * 2, 400), 400, 'middle'); if (value) body += say(raw(value), x, low - 7.6 * small, fitSize(raw(value), 5 * small, half * 2, 400), 400, 'middle'); } }
        if (hasSeal) { const drop = P.seal === 'ribbon' ? 1.95 : P.seal === 'star' ? 1.25 : 1; body += sealS(P.seal, P.sealWords, mid, (between || !foot.length ? low : low - fh) - r * drop, r, main, soft); }
        SK.put(g, body, A.x - 9, A.y - 9, 1); return scale < 0.999;
      }
      // i18n-skip-start
      const waves = (pad, iw, ih, mid, H, soft) => `<clipPath id="middle"><rect x="${num(pad)}" y="${num(pad)}" width="${num(iw)}" height="${num(ih)}"/></clipPath><g clip-path="url(#middle)">${wave(34, 0.34, 18, mid, H / 2, iw, ih, soft)}</g>`;
      // i18n-skip-end
      return { START, PARAMS, BORDER_OPTS, BORDERS, fills, draw, border };
    })();
