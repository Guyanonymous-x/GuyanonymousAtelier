    /**
     * V10: two class projects Dave asked for on 22 December 2026: a jigsaw of the class rules (912) and an advice book
     * for next year's students (913). KIT is in tpl-lessons10.js.
     */
    // ---- Class rules puzzle (912) ----
    (() => {
      const K = KIT, M = METRIC;
      const BANK = [
        ['room', 'In the classroom', ['We listen when someone is speaking.', 'We raise a hand and wait for our turn.', 'We follow instructions the first time.', 'We try our best, even when it is hard.', 'We stay with our work until it is done.', 'We ask for help when we need it.']],
        ['kind', 'Treating each other well', ['We use kind words.', 'We include everyone.', 'We respect other people’s space.', 'We solve problems by talking and listening.', 'We speak up when someone is treated badly.', 'We say sorry and make things right.']],
        ['things', 'Our things and our room', ['We take care of our classroom.', 'We ask before we borrow.', 'We put things back where they belong.', 'We come ready, with what we need.', 'We hand in our work on time.', 'We clean up after ourselves.']],
        ['rights', 'Rights and what we do', ['We all have the right to feel safe, so we look out for each other.', 'We all have the right to learn, so we let others work.', 'We all have the right to be heard, so we listen.', 'We all have the right to try, so we cheer for each other’s efforts.', 'We all have the right to our own space, so we keep our hands to ourselves.', 'We all have the right to safe belongings, so we ask before we touch.', 'We all have the right to a clean room, so we all clean up.', 'We all have the right to respect, so we give it too.']],
        ['halls', 'Hallways and lines', ['We walk on the right.', 'We use quiet voices in the hall.', 'We keep our hands and feet to ourselves.', 'We stay with our group.', 'We hold the door for the next person.']],
        ['washroom', 'Washroom', ['We go one at a time and come straight back.', 'We flush and wash our hands.', 'We leave it clean for the next person.', 'We give people privacy.']],
        ['assembly', 'Assemblies', ['We come in quietly and sit with our class.', 'We watch and listen to the performers.', 'We clap to say thank you.', 'We stop talking when we see the signal.']],
        ['trips', 'Field trips', ['We stay with our group and our adult.', 'We listen to our hosts.', 'We leave each place as we found it.', 'We stay seated on the bus.']],
        ['online', 'Online', ['We keep passwords private.', 'We ask before we share a photo.', 'We write only what we would say in person.', 'We tell an adult if something feels wrong.']],
      ];
      const START = 'We listen when someone is speaking.\nWe use kind words.\nWe respect other people’s space.\nWe take care of our classroom.\nWe try our best, even when it is hard.';
      // the word of the warm-up page is worth 100 in each language (the Spanish alphabet has 27 letters)
      const WORTH = { en: 'ATTITUDE', fr: 'ATTITUDE', es: 'INTENTO' }, abc = () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.replace('N', M.lang() === 'es' ? 'NÑ' : 'N');
      function items(P) {
        const ready = BANK.find(b => b[0] === P.bank), list = ready ? ready[2].map(text => ({ kind: 'rule', text })) : String(P.rules || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 24).map(text => ({ kind: 'rule', text, free: true }));
        for (let i = 0; i < P.blank; i++) list.push({ kind: 'blank' });
        if (P.titlePiece) list.unshift({ kind: 'title', text: String(P.heading || '').trim() || TX('Our Class Rules'), more: String(P.group || '').trim() });
        if (P.signPiece || !list.length) list.push({ kind: 'sign' });
        return list;
      }
      const rows = n => { const r = n === 1 ? 1 : n < 4 ? 2 : Math.floor(n / (n > 12 ? 3 : 2)); return Array.from({ length: r }, (_, i) => Math.floor(n / r) + (i >= r - n % r ? 1 : 0)); };
      // one side of a piece. The knob is symmetric, so both neighbours draw exactly the same curve
      function side(a, b, knob, tab) {
        const long = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / long, uy = (b[1] - a[1]) / long, mid = long / 2;
        const at = (s, out) => `${(a[0] + ux * s - uy * out * knob).toFixed(3)} ${(a[1] + uy * s + ux * out * knob).toFixed(3)}`;
        if (!knob) return 'L' + at(long, 0);
        const c = (...pts) => 'C' + pts.map(p => at(mid + p[0] * tab, p[1] * tab)).join(' ');
        return 'L' + at(mid - 0.34 * tab, 0) + c([-0.12, 0], [-0.1, 0.2], [-0.24, 0.36]) + c([-0.5, 0.66], [-0.3, 1], [0, 1]) + c([0.3, 1], [0.5, 0.66], [0.24, 0.36]) + c([0.1, 0.2], [0.12, 0], [0.34, 0]) + 'L' + at(long, 0);
      }
      function pieces(n, wide, tall, seed) {
        const counts = rows(n), high = tall / counts.length, next = K.rng(seed), tab = Math.min(high, wide / Math.max(...counts)) * 0.2, knob = () => (next() < 0.5 ? 1 : -1);
        const breaks = counts.map(m => Array.from({ length: m + 1 }, (_, i) => +(wide * i / m).toFixed(3))), borders = [];
        for (let r = 0; r < counts.length - 1; r++) {
          const cuts = [...new Set([...breaks[r], ...breaks[r + 1]])].sort((x, y) => x - y);
          borders.push(cuts.slice(0, -1).map((s, i) => ({ s, e: cuts[i + 1], knob: cuts[i + 1] - s > tab * 1.7 ? knob() : 0 })));
        }
        const ups = counts.map(m => Array.from({ length: m - 1 }, knob)), out = [];
        counts.forEach((m, r) => {
          for (let q = 0; q < m; q++) {
            const l = breaks[r][q], rt = breaks[r][q + 1], t = r * high, b = t + high, within = x => x.s >= l - 0.01 && x.e <= rt + 0.01; let d = `M${l} ${t}`;
            if (r) borders[r - 1].filter(within).forEach(x => { d += side([x.s, t], [x.e, t], x.knob, tab); }); else d += `L${rt} ${t}`;
            d += side([rt, t], [rt, b], q < m - 1 ? ups[r][q] : 0, tab);
            if (r < counts.length - 1) borders[r].filter(within).reverse().forEach(x => { d += side([x.e, b], [x.s, b], -x.knob, tab); }); else d += `L${l} ${b}`;
            d += side([l, b], [l, t], q ? -ups[r][q - 1] : 0, tab) + 'Z';
            const p = { d, l, t, w: rt - l, h: high, tab, r, q }, near = out.filter(o => (o.r === r && o.q === q - 1) || (o.r === r - 1 && o.l < rt + 0.1 && o.l + o.w > l - 0.1)).map(o => o.fill);
            for (let i = 0; i < 6; i++) { p.fill = (out.length + i) % 6; if (!near.includes(p.fill)) break; }
            out.push(p);
          }
        });
        return out;
      }
      function piece(g, P, p, it, dx, dy) {
        const C = K.tone(P), pad = p.tab * 1.08 + 1.5, x = dx + p.l + pad, y = dy + p.t + pad, w = p.w - 2 * pad, h = p.h - 2 * pad, ink = '#1b2a41';
        g.layer('Pieces', () => g.poly(K.path(p.d, (a, b) => [a + dx, b + dy])[0], { c: ink, w: 0.6, join: 'round' }, true, P.look === 'colour' ? K.TINTS[p.fill] : '#ffffff'));
        g.layer('Rules', () => {
          if (it.kind === 'rule') K.middle(g, it.text, x, y, w, h, p.h * 0.17, { bold: true, c: ink, free: it.free });
          else if (it.kind === 'title') { K.middle(g, it.text, x, y, w, it.more ? h * 0.68 : h, p.h * 0.24, { bold: true, c: ink, free: true }); if (it.more) K.middle(g, it.more, x, y + h * 0.74, w, h * 0.26, p.h * 0.09, { c: ink, free: true }); }
          else {
            const n = it.kind === 'sign' ? 4 : 3; K.middle(g, it.kind === 'sign' ? 'We agree to these rules' : 'Our rule:', x, y, w, h * 0.3, p.h * 0.11, { bold: true, c: ink });
            for (let i = 1; i <= n; i++) { const ly = y + h * 0.32 + h * 0.68 * i / n; g.line(x, ly, x + w, ly, { c: C.line, w: 0.3 }); }
          }
        });
      }
      const order = P => { const n = items(P).length; return (P.size === 'wall' ? Array.from({ length: n }, (_, i) => ['wall', i]) : [['page', 0]]).concat(P.ideas ? [['plan', 0]] : [], P.bankPage ? [['bank', 0]] : [], P.warm ? [['warm', 0]] : []); };
      function planPage(g, P, A, C) {
        const u = Math.min(A.w / 184, A.h / 250), ink = C.text; let y = A.y + 9 * u;
        M.fit(g, 'Planning our rules', A.x, y, A.w, { size: 9.5 * u, bold: true, c: C.dark }); y += 9 * u;
        y = K.para(g, 'Talk in your group. Write or draw your ideas. Then share them with the class.', A.x, y, A.w, 4.4 * u, { c: ink }) - 1 * u;
        const gap = 5 * u, w = (A.w - gap) / 2, h = (A.h - 122 * u) / 2;
        ['What helps us learn?', 'What helps everyone feel safe?', 'What gets in the way?', 'How do we want to treat each other?'].forEach((s, i) => { const x = A.x + (i % 2) * (w + gap), yy = y + Math.floor(i / 2) * (h + gap); K.box(g, x, yy, w, h, 3 * u, { c: C.dark, w: 0.4 }); M.fit(g, s, x + 4 * u, yy + 7.5 * u, w - 8 * u, { size: 4.5 * u, bold: true, c: ink }); });
        y += 2 * h + gap + 11 * u; M.fit(g, 'Turn your best ideas into rules', A.x, y, A.w, { size: 6 * u, bold: true, c: C.dark }); y += 7.5 * u;
        y = K.para(g, 'Say what to do. For example, change “Don’t run” to “We walk”.', A.x, y, A.w, 4.4 * u, { c: ink }) + 7 * u;
        for (let i = 0; i < 4; i++) { K.field(g, 'We', A.x, y, A.w, 5 * u, ink); y += 13 * u; }
        y = K.para(g, 'Check: Is it fair to everyone? Is it short? Can we all do it every day?', A.x, y, A.w, 4.4 * u, { c: ink }) + 1 * u;
        K.para(g, 'Vote for four to eight rules. Too many are hard to remember.', A.x, y, A.w, 4.4 * u, { c: ink });
        return 'Use this page before you write the rules.';
      }
      function bankPage(g, P, A, C) {
        K.fill(g, A.y + A.h, (q, u) => {
          let y = A.y + 9 * u; M.fit(q, 'Rule ideas to start the talk', A.x, y, A.w, { size: 9 * u, bold: true, c: C.dark }); y += 9 * u;
          y = K.para(q, 'Read the ideas together. Circle the ones that matter most in our room, and change the words to make them our own.', A.x, y, A.w, 4 * u, { c: C.text }) + 5 * u;
          const gap = 8 * u, w = (A.w - gap) / 2, ends = [y, y];
          BANK.forEach((b, i) => { const k = i % 2, x = A.x + k * (w + gap); M.fit(q, b[1], x, ends[k], w, { size: 5 * u, bold: true, c: C.dark }); ends[k] = K.list(q, b[2], x, ends[k] + 7 * u, w, 3.9 * u, { kind: 'tick', c: C.text, gap: 1.8 * u }) + 5.5 * u; });
          return Math.max(...ends) - 5 * u;
        }, Math.min(1.3, A.w / 165));
        return 'Any of these can be typed into the list of rules.';
      }
      function warmPage(g, P, A, C) {
        const u = Math.min(A.w / 184, A.h / 250), ink = C.text, L = abc(), word = WORTH[M.lang()] || WORTH.en, half = Math.ceil(L.length / 2); let y = A.y + 9 * u;
        M.fit(g, 'What is attitude worth?', A.x, y, A.w, { size: 9.5 * u, bold: true, c: C.dark }); y += 9.5 * u;
        y = K.para(g, TX('Each letter has a number: A is 1, B is 2, C is 3, and so on to Z, which is {1}.', L.length), A.x, y, A.w, 4.5 * u, { c: ink }); y = K.para(g, 'Write the number for each letter. Then add them all up.', A.x, y, A.w, 4.5 * u, { c: ink });
        const cw = A.w / half, ch = 15 * u;
        [...L].forEach((t, i) => { const x = A.x + (i % half) * cw, yy = y + Math.floor(i / half) * (ch + 2 * u); g.rect(x, yy, cw, ch, { c: C.line, w: 0.3 }); g.text(t, x + cw / 2, yy + 6.4 * u, { size: 5 * u, bold: true, align: 'center', c: ink, free: true }); g.text(String(i + 1), x + cw / 2, yy + 12.4 * u, { size: 4.2 * u, align: 'center', c: ink, free: true }); });
        y += 2 * ch + 14 * u; const top = y - 6 * u, step = Math.min(13 * u, (A.y + A.h - y - 34 * u) / word.length);
        [...word].forEach(t => { g.text(t, A.x + 12 * u, y, { size: 7.6 * u, bold: true, align: 'center', c: ink, free: true }); g.text('=', A.x + 22 * u, y, { size: 6 * u, c: ink, free: true }); g.line(A.x + 32 * u, y + 1 * u, A.x + 66 * u, y + 1 * u, { c: C.line, w: 0.35 }); y += step; });
        g.line(A.x, y - step * 0.35, A.x + 66 * u, y - step * 0.35, { c: C.dark, w: 0.5 }); y += 4 * u; M.fit(g, 'Total', A.x, y, 28 * u, { size: 6 * u, bold: true, c: C.dark }); g.line(A.x + 32 * u, y + 1 * u, A.x + 66 * u, y + 1 * u, { c: C.line, w: 0.35 });
        const bx = A.x + 80 * u; K.box(g, bx, top, A.x + A.w - bx, y + 3 * u - top, 3 * u, { c: C.dark, w: 0.45 });
        K.para(g, 'What does your total tell you about attitude? Write or draw one way to show a good attitude in our class.', bx + 5 * u, top + 9 * u, A.x + A.w - bx - 10 * u, 4.6 * u, { bold: true, c: ink });
        const sum = [...word].map(t => L.indexOf(t) + 1);
        M.fit(g, TX('For the teacher: {1} = {2}. Fold this line under before you copy the page.', sum.join(' + '), sum.reduce((a, b) => a + b, 0)), A.x, A.y + A.h - 1 * u, A.w, { size: 3.4 * u, c: C.soft });
        return 'A good way to begin the talk about rules.';
      }
      defTemplate(912, 'class-rules-puzzle', 'Class rules puzzle', 'Organizers, planning & forms',
        'A jigsaw with one piece for each class rule: every piece is needed, just as every rule is. Type your own rules or start from ready-made ones, add pieces to fill in or sign, and print it on one page or as large pieces for the wall. Pages for planning the rules together are included.',
        [Object.assign(pSel('bank', 'Rules on the pieces', 'typed', [['typed', 'The rules typed below']].concat(BANK.map(b => [b[0], b[1]]))), { rebuild: true }),
          Object.assign(pText('rules', 'Our rules (one per line)', START), { multi: true, on: P => P.bank === 'typed' }), pText('heading', 'Title on the puzzle', 'Our Class Rules'), pText('group', 'Class or teacher', ''),
          pSel('size', 'Size', 'page', [['page', 'The whole puzzle on one page'], ['wall', 'Wall display: one large piece on each page']]), pInt('blank', 'Pieces with no rule yet', 0, 0, 8),
          pBool('titlePiece', 'A piece with the title', true), pBool('signPiece', 'A piece for everyone to sign', true),
          pSel('look', 'Colour', 'colour', [['colour', 'Soft colours'], ['bw', 'White, for students to colour']]), pInt('fit', 'How the pieces fit (another number: another cut)', 1, 1, 99),
          pBool('ideas', 'Planning page for the class talk', true), pBool('bankPage', 'Page of rule ideas', false), pBool('warm', 'Warm-up page: what is attitude worth?', false)],
        (g, P, A, pageIdx) => {
          const C = K.tone(P), [kind, i] = order(P)[pageIdx] || ['page', 0], its = items(P), n = its.length, counts = rows(n);
          if (kind === 'plan') return planPage(g, P, A, C); if (kind === 'bank') return bankPage(g, P, A, C); if (kind === 'warm') return warmPage(g, P, A, C);
          if (kind === 'page') {
            const tall = Math.min(A.h - 1, counts.length * A.w / Math.min(...counts) * 0.95), dy = A.y + (A.h - tall) / 2;
            pieces(n, A.w - 1, tall, P.fit).forEach((p, k) => piece(g, P, p, its[k], A.x + 0.5, dy));
            return TX('{1} pieces. Print it on card, colour it, and cut along the lines.', n);
          }
          const least = Math.min(...counts), cw = A.w / 1.42, ch = Math.min((A.h - 6) / 1.42, cw * 1.35), p = pieces(n, cw * least, ch * counts.length, P.fit)[i], over = Math.max(1, (p.w + 2.1 * p.tab) / A.w);
          const all = over > 1 ? pieces(n, cw * least / over, ch * counts.length, P.fit) : null, one = all ? all[i] : p;
          piece(g, P, one, its[i], A.x + A.w / 2 - one.l - one.w / 2, A.y + (A.h - 6) / 2 - one.t - one.h / 2);
          g.text(TX('Row {1}, piece {2}', one.r + 1, one.q + 1), A.x + A.w, A.y + A.h - 0.5, { size: 3.2, align: 'right', c: C.soft });
          return TX('{1} large pieces. The finished puzzle is about {2} by {3} cm.', n, Math.round(cw * least / over / 10), Math.round(ch * counts.length / 10));
        }, { page: { mt: 12, mb: 12, ml: 12, mr: 12 }, pages: P => order(P).length });
    })();

    // ---- Advice book for new students (913) ----
    (() => {
      const K = KIT, M = METRIC, INK = '#1b2a41', GREY = '#7c8aa1';
      // starts: [start of the sentence, full lines after it]
      const LEVELS = [
        { key: 'k1', grades: 'Kindergarten and Grade 1', size: 6, step: 13.4, primary: true, starts: [['You will like', 1], ['Our teacher likes it when you', 1], ['Do not forget to', 1]] },
        { key: 'g23', grades: 'Grades 2 and 3', size: 5.2, step: 11.6, greeting: 'Dear new student,', starts: [['Always', 1], ['Try not to', 1], ['The best part of the year is', 1]] },
        { key: 'g46', grades: 'Grades 4 to 6', size: 4.7, step: 9.6, greeting: 'Dear new student,', starts: [['The most important thing to know is', 2], ['When the work gets hard,', 1], ['You will laugh when', 1], ['My best advice is', 1]] },
        { key: 'g78', grades: 'Grades 7 and 8', size: 4.4, step: 8.8, greeting: 'Dear new student,', starts: [['I wish I had known in September that', 2], ['To do well in this class,', 2], ['Our teacher really cares about', 1], ['You can look forward to', 1]] },
        { key: 'g912', grades: 'Grades 9 to 12', size: 4.2, step: 8.2, greeting: 'To next year’s class:', starts: [['The truth about this class is', 2], ['The habit that helped me most was', 2], ['A mistake I made, and what I learned from it:', 2], ['It was worth it because', 1]] },
      ];
      const levels = P => (P.level === 'all' ? LEVELS : [LEVELS.find(l => l.key === P.level) || LEVELS[2]]);
      const order = P => levels(P).map(l => ['student', l]).concat(P.plan ? [['plan']] : [], P.cover ? [['cover']] : [], P.authors ? [['authors']] : [], P.guide ? [['guide']] : []);
      const teacher = P => String(P.teacher || '').trim();
      // the title with the teacher's name is the user's own text once it is put together
      const heading = P => (P.title10 === 'advice' ? TX('Advice for New Students') : TX('How to Survive a Year with {1}', teacher(P) || TX('Our Teacher')));
      function fitFree(g, s, x, y, w, o) { let z = o.size; while (z > 3 && K.tw(s, z, o.bold) > w) z -= 0.1; g.text(s, x, y, Object.assign({}, o, { size: z, free: true })); return z; }
      const line = (g, x1, x2, y, dash) => g.line(x1, y, x2, y, { c: GREY, w: 0.3, dash: dash ? [1.6, 1.4] : null });
      function shirt(g, cx, top, s) {
        const at = (x, y) => [cx + x * s, top + y * s];
        g.poly(K.path('M-9 0C-6 8 6 8 9 0L18 3C24 5 28 12 33 23L22 29L18 22C18.5 34 18.5 44 19 56C8 58 -8 58 -19 56C-18.5 44 -18.5 34 -18 22L-22 29L-33 23C-28 12 -24 5 -18 3Z', at)[0], { c: INK, w: 0.8, join: 'round' }, true, '#ffffff');
        K.path('M-11.5 0.9C-7 11 7 11 11.5 0.9M30.8 19.6L20.3 25.6M-30.8 19.6L-20.3 25.6', at).forEach(p => g.poly(p, { c: INK, w: 0.35 }));
      }
      function student(g, P, A, L) {
        const u = Math.min(A.w / 181, A.h / 255), R = A.x + A.w, mid = A.x + A.w / 2, base = A.y + A.h - 1 * u, size = L.size * u, step = L.step * Math.min(u * 1.25, A.h / 255);
        fitFree(g, heading(P), A.x, A.y + 9 * u, A.w, { size: 9.5 * u, bold: true, c: INK });
        K.field(g, 'My name:', A.x, A.y + 20 * u, A.w * 0.62, 4.2 * u, INK); K.field(g, 'Page', R - 32 * u, A.y + 20 * u, 32 * u, 4.2 * u, INK);
        const top = A.y + 27 * u, x = A.x + 7 * u, x2 = R - 7 * u; let y = top + (L.greeting ? size + 4 * u : step * 0.2);
        g.layer('Writing', () => {
          if (L.greeting) M.fit(g, L.greeting, x, y, x2 - x, { size, bold: true, c: INK });
          const rule = (from, at) => { line(g, from, x2, at); if (L.primary) line(g, from, x2, at - step * 0.36, true); };
          L.starts.forEach(([s, more]) => { y += step; const z = M.fit(g, s, x, y - 0.8 * u, (x2 - x) * 0.7, { size, bold: true, c: INK }); rule(x + K.wide(g, s, z) + 2.5 * u, y); for (let i = 0; i < more; i++) { y += step; rule(x, y); } });
        });
        const low = y + 7 * u, r = 6 * u, L0 = A.x;
        g.poly(K.path(`M${L0 + r} ${top}H${R - r}Q${R} ${top} ${R} ${top + r}V${low - r}Q${R} ${low} ${R - r} ${low}H${L0 + 62 * u}L${L0 + 43 * u} ${low + 12 * u}L${L0 + 51 * u} ${low}H${L0 + r}Q${L0} ${low} ${L0} ${low - r}V${top + r}Q${L0} ${top} ${L0 + r} ${top}Z`)[0], { c: INK, w: 0.6, join: 'round' });
        // below the bubble: the student on the left (the T-shirt has room above for a head and below for legs), one large picture on the right
        const foot = base - 12 * u, cap = L.primary ? 0 : 9 * u, bx = A.x + 60 * u, bw = R - bx, by = low + 7 * u, room = foot - low - 5 * u, s = Math.min(0.8 * u, room * 0.36 / 57);
        g.layer('Pictures', () => {
          K.box(g, bx, by, bw, foot - cap - by, 3 * u, { c: INK, w: 0.45 });
          const q = K.fitLines(g, 'What it looks like to follow my advice', bw - 8 * u, 14 * u, (L.primary ? 5.4 : 4.6) * u, { bold: true }); q.L.forEach((t, i) => g.text(t, bx + 4 * u, by + 3.2 * u + q.size + i * q.size * 1.2, { size: q.size, bold: true, c: INK }));
          if (cap) K.field(g, 'This shows', bx, foot - 1 * u, bw, 4 * u, INK);
          shirt(g, A.x + 27.5 * u, low + 5 * u + (room - 57 * s) * 0.5, s);
        });
        K.para(g, 'Draw yourself: add your head, arms and legs to the T-shirt. In the box, draw someone who follows your advice.', A.x, foot + 6 * u, A.w, 4 * u, { c: INK });
        return 'Copy this page once for each student.';
      }
      function plan(g, P, A) {
        const u = Math.min(A.w / 181, A.h / 255); let y = A.y + 9 * u;
        M.fit(g, 'Plan your advice', A.x, y, A.w, { size: 9.5 * u, bold: true, c: INK }); y += 9 * u; y = K.para(g, 'Think about the whole year. Write or draw a few ideas in each box.', A.x, y, A.w, 4.4 * u, { c: INK }) - 1 * u;
        const gap = 5 * u, w = (A.w - gap) / 2, h = (A.h - 91 * u) / 3;
        ['What surprised you this year?', 'What does our teacher often say?', 'What helped when you were stuck?', 'What made the class laugh?', 'What mistake did you learn from?', 'What will you miss?'].forEach((s, i) => { const x = A.x + (i % 2) * (w + gap), yy = y + Math.floor(i / 2) * (h + gap); K.box(g, x, yy, w, h, 3 * u, { c: INK, w: 0.45 }); M.fit(g, s, x + 4 * u, yy + 7.5 * u, w - 8 * u, { size: 4.4 * u, bold: true, c: INK }); });
        y += 3 * h + 2 * gap + 10 * u; M.fit(g, 'Choose your best advice', A.x, y, A.w, { size: 6 * u, bold: true, c: INK }); y += 7 * u;
        y = K.para(g, 'Circle the two ideas that would help a new student most.', A.x, y, A.w, 4.4 * u, { c: INK }) + 6 * u;
        M.fit(g, 'Check your advice', A.x, y, A.w, { size: 6 * u, bold: true, c: INK });
        K.list(g, ['It is true.', 'It is kind. It does not embarrass anyone.', 'It would really help someone new.', 'I can draw a picture of it.'], A.x, y + 7.5 * u, A.w, 4.4 * u, { kind: 'tick', c: INK, gap: 1.6 * u });
        return 'Students fill this in before they write.';
      }
      function cover(g, P, A) {
        const u = Math.min(A.w / 181, A.h / 255), cx = A.x + A.w / 2, q = K.fitLines(g, heading(P), A.w, 62 * u, 19 * u, { bold: true, free: true }); let y = A.y + 24 * u;
        q.L.forEach((s, i) => g.text(s, cx, y + i * q.size * 1.25, { size: q.size, bold: true, align: 'center', c: INK, free: true })); y += q.L.length * q.size * 1.25;
        M.fit(g, P.title10 === 'advice' ? 'A book of tips from the students who were here before you' : 'Advice from the students who did it', cx, y, A.w, { size: 6 * u, align: 'center', c: INK });
        const base = A.y + A.h, room = base - 26 * u - y - 4 * u, s = Math.min(1.15 * u, room * 0.36 / 57); shirt(g, cx, y + 4 * u + (room - 57 * s) * 0.5, s); // room above for a head and below for legs
        fitFree(g, teacher(P) ? TX('Draw {1}: add a head, arms and legs to the T-shirt.', teacher(P)) : TX('Draw your teacher: add a head, arms and legs to the T-shirt.'), cx, base - 19 * u, A.w, { size: 4 * u, align: 'center', c: '#55627a' });
        if (String(P.year || '').trim()) fitFree(g, P.year.trim(), cx, base - 4 * u, A.w, { size: 7 * u, bold: true, align: 'center', c: INK }); else K.field(g, 'Class and year:', A.x + 20 * u, base - 4 * u, A.w - 40 * u, 4.5 * u, INK);
        return 'Ask a student to draw you on the cover.';
      }
      function authors(g, P, A) {
        const u = Math.min(A.w / 181, A.h / 255), cw = (A.w - 6 * u) / 2; let y = A.y + 9 * u;
        M.fit(g, 'Our authors', A.x, y, A.w, { size: 9.5 * u, bold: true, c: INK }); y += 9 * u; y = K.para(g, 'Sign your name. Then add the number of your page.', A.x, y, A.w, 4.4 * u, { c: INK }) + 4 * u;
        const step = (A.y + A.h - y - 3 * u) / 16;
        for (let k = 0; k < 2; k++) { const x = A.x + k * (cw + 6 * u); g.text('Name', x + 9 * u, y, { size: 4 * u, bold: true, c: INK }); M.fit(g, 'Page', x + cw - 15 * u, y, 15 * u, { size: 4 * u, bold: true, c: INK }); for (let i = 0; i < 16; i++) { const yy = y + (i + 1) * step; g.text(String(k * 16 + i + 1), x + 6.5 * u, yy - 0.8 * u, { size: 4 * u, align: 'right', c: INK, free: true }); line(g, x + 9 * u, x + cw - 19 * u, yy); line(g, x + cw - 15 * u, x + cw, yy); } }
        return 'Every student signs this page.';
      }
      function guide(g, P, A) {
        const C = K.tone(P);
        K.fill(g, A.y + A.h, (q, u) => {
          const size = 3.8 * u; let y = K.teacherHead(q, A, C, u, 'Making the advice book') + 1 * u;
          const head = s => { M.fit(q, s, A.x, y, A.w, { size: 4.9 * u, bold: true, c: C.dark }); y += 6.6 * u; }, part = (s, items, kind) => { head(s); y = K.list(q, items, A.x, y, A.w, size, { kind, c: C.text }) + 2.5 * u; };
          y = K.para(q, 'Students finish the year by telling next year’s class how to do well with you. The new students get honest, friendly help from people who have just done it.', A.x, y, A.w, size, { c: C.text }) + 3 * u;
          part('In the last two weeks of the year', ['Talk about the year together. What was hard? What was fun? What would have helped in September?', 'Students fill in the planning page and choose their two best ideas.', 'Students write their advice in the speech bubble. Younger students can tell an adult what to write.', 'Students draw themselves around the T-shirt, with a head, arms and legs, and decorate it. In the large box, they draw what it looks like when someone follows their advice.'], 'num');
          part('Making the book', ['Read every page before you copy it. Check that no one is embarrassed and that no private details are included.', 'Ask a student to draw you on the cover.', 'Number the pages. Students sign the authors page.', 'Put the cover first, then the authors page, then the advice. The wide left margin leaves room for holes or staples.'], 'num');
          part('Using it with the new class', ['Read a few pages aloud on the first day, or leave the book in the class library.', 'Ask: Which advice appears most often? Which would you like to try first?', 'Give it to students who join the class during the year.', 'Keep each year’s book, so students can look for brothers, sisters and friends.']);
          part('Changing it for your students', ['Students who find drawing hard can use a photo, cut-out pictures or labels.', 'Students who are learning the language of the class can write in their first language, then add key words.', 'Students who had a difficult year can write about one thing that helped. No one has to share a page.', 'First names only are safest if the book will leave the classroom.']);
          return y - 5 * u;
        }, Math.min(1.4, A.w / 145));
        return 'Keep this page for yourself.';
      }
      defTemplate(913, 'advice-book', 'Advice book for new students', 'Organizers, planning & forms',
        'At the end of the year, each student writes advice for next year’s class in a giant speech bubble, draws themselves saying it, and draws what it looks like to follow the advice. Put the pages together to make a book. Student pages for five grade levels, a planning page, a cover, a page for the authors and a teacher page.',
        [pText('teacher', 'Teacher’s name, as students say it', ''), pText('year', 'Class or school year', ''), pSel('level', 'Student page', 'g46', LEVELS.map(l => [l.key, l.grades]).concat([['all', 'All grade levels']])),
          pSel('title10', 'Title', 'survive', [['survive', 'How to Survive a Year with…'], ['advice', 'Advice for New Students']]),
          pBool('plan', 'Planning page for students', true), pBool('cover', 'Book cover', true), pBool('authors', 'Page that lists the authors', true), pBool('guide', 'Teacher page', true)],
        (g, P, A, pageIdx) => { const [kind, L] = order(P)[pageIdx] || order(P)[0]; return ({ student, plan, cover, authors, guide })[kind](g, P, A, L); },
        { page: { mt: 12, mb: 12, ml: 23, mr: 12 }, pages: P => order(P).length });
    })();
