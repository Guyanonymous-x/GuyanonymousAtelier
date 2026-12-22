    /**
     * V9.2: the home and school communication form (903). Dave, 21 December 2026: his Word form "Communication book",
     * laid out again with a name line, a picture for each subject, a box for notes, three faces to circle and lines for
     * comments, in colour and in black and white. A subject's picture is chosen from its name (English, French or Spanish).
     */
    (() => {
      const S = { cap: 'round', join: 'round', abs: 1 };
      // the pictures: strokes in a box 100 wide and 100 high ("M L H V C Z", all absolute), and rings and dots [x, y, r]
      const ART = {
        math: ['M14 30H42M28 16V44M58 30H86M18 60L38 80M38 60L18 80M58 70H86', [], [[72, 57, 4], [72, 83, 4]]],
        spelling: ['M5 66L17 34L29 66M10 55H24M41 34V66H50C61 66 61 49 50 49H41M41 49H48C58 49 58 34 48 34H41M94 41C86 29 69 33 69 50C69 67 86 71 94 59'],
        writing: ['M20 80L26 60L66 20L80 34L40 74ZM56 30L70 44M54 84H84'],
        reading: ['M50 30C40 20 24 18 12 22V74C24 70 40 72 50 82C60 72 76 70 88 74V22C76 18 60 20 50 30ZM50 30V80'],
        social: ['M14 50H86M50 14C28 34 28 66 50 86C72 66 72 34 50 14', [[50, 50, 36]]],
        science: ['M38 14H62M42 14V40L20 78C17 84 20 88 26 88H74C80 88 83 84 80 78L58 40V14M31 64H69', [], [[44, 76, 3.5], [58, 74, 3.5]]],
        library: ['M14 18H32V84H14ZM32 28H50V84H32ZM55 24L71 19L88 79L72 84ZM14 32H32M14 70H32M32 42H50'],
        music: ['M36 72V26L78 16V62M36 42L78 32', [], [[26, 74, 11], [68, 64, 11]]],
        computers: ['M22 22H78V62H22ZM10 78H90L82 62H18Z'],
        bike: ['M24 64L38 36H64L48 64H24M64 36L48 64M64 36L76 64M64 36L61 24H72M38 36L35 27M28 27H42', [[24, 64, 17], [76, 64, 17]]],
        life: ['M10 50L50 16L90 50M22 42V84H78V42M42 84V60H58V84'],
        art: ['M50 14C28 14 12 30 12 50C12 70 28 86 48 86C56 86 58 80 55 74C52 67 56 61 64 61H76C84 61 88 55 88 48C88 28 72 14 50 14Z', [], [[32, 42, 5.5], [48, 30, 5.5], [67, 37, 5.5], [30, 60, 5.5]]],
        gym: ['M50 14V86M14 50H86M25 24C40 38 40 62 25 76M75 24C60 38 60 62 75 76', [[50, 50, 36]]],
        talk: ['M14 20H86V66H46L28 84V66H14ZM30 36H70M30 50H58'],
        lunch: ['M50 30C38 20 18 26 18 50C18 70 32 88 44 86C48 85 52 85 56 86C68 88 82 70 82 50C82 26 62 20 50 30ZM50 30C50 22 54 14 62 12'],
        star: ['M50 12L61 38L89 40L67 58L74 86L50 70L26 86L33 58L11 40L39 38Z']
      };
      const WORDS = [['math', /math|number|calcul|mate|n[uú]mero/i], ['spelling', /spell|phonic|orthogra|ortogra|dict[ée]e|dictado/i], ['library', /librar|biblio/i], ['reading', /read|lecture|lectura|leer/i],
        ['writing', /writ|print|cursive|journal|[ée]cri|escri|calligra|caligra/i], ['social', /social|geograph|g[ée]ogra|histor|histoire|canada/i], ['science', /scien|cienc|nature|lab\b/i],
        ['music', /music|musique|m[uú]sica|choir|band\b/i], ['computers', /comput|techn|ordinateur|informat|coding|tecno/i], ['gym', /gym|phys.*ed|[ée]duc.*phys|educaci[oó]n f|sport|deporte/i],
        ['bike', /bike|exerci|v[ée]lo|ejerci|bici|movement|walk/i], ['life', /life|home|vie\b|vida|self|chore/i], ['talk', /french|spanish|english|language|speech|fran[cç]ais|anglais|espagnol|ingl[eé]s|espa[nñ]ol|circle|social skill/i],
        ['lunch', /lunch|snack|d[iî]ner|repas|collation|almuerzo|merienda|recess|r[ée]cr[ée]/i], ['art', /\barts?\b|draw|paint|craft|dessin|dibujo|arte/i]];
      const iconOf = s => (WORDS.find(w => w[1].test(s)) || ['star'])[0];
      const paths = {};
      // a stroke path as open lines (curves in 12 steps)
      function flat(d) {
        if (paths[d]) return paths[d];
        const out = []; let cur = null, x = 0, y = 0;
        (d.match(/[MLHVCZ][^MLHVCZ]*/g) || []).forEach(q => {
          const n = (q.slice(1).match(/-?[\d.]+/g) || []).map(Number), k = q[0];
          if (k === 'M') { [x, y] = n; cur = [[x, y]]; out.push(cur); }
          else if (k === 'L') { [x, y] = n; cur.push([x, y]); }
          else if (k === 'H') { x = n[0]; cur.push([x, y]); }
          else if (k === 'V') { y = n[0]; cur.push([x, y]); }
          else if (k === 'C') { const a = [x, y]; for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t; cur.push([0, 1].map(j => u * u * u * a[j] + 3 * u * u * t * n[j] + 3 * u * t * t * n[2 + j] + t * t * t * n[4 + j])); } x = n[4]; y = n[5]; }
          else { cur.push(cur[0].slice()); [x, y] = cur[0]; }
        });
        return (paths[d] = out);
      }
      function icon(g, name, cx, cy, size, c) {
        const a = ART[name], k = size / 100, X = x => cx + (x - 50) * k, Y = y => cy + (y - 50) * k, o = Object.assign({}, S, { c, w: 6 * k });
        g.polys(flat(a[0]).map(L => L.map(p => [X(p[0]), Y(p[1])])), o);
        (a[1] || []).forEach(q => g.circle(X(q[0]), Y(q[1]), q[2] * k, o));
        (a[2] || []).forEach(q => g.circle(X(q[0]), Y(q[1]), q[2] * k, null, c));
      }
      const MOUTH = ['M29 58C36 76 64 76 71 58', 'M31 66H69', 'M29 73C36 56 64 56 71 73'];
      function face(g, i, cx, cy, r, c) {
        const k = r / 46, o = Object.assign({}, S, { c, w: 5.5 * k });
        g.circle(cx, cy, 43 * k, o, '#ffffff'); [-15, 15].forEach(x => g.circle(cx + x * k, cy - 9 * k, 5.5 * k, null, c));
        g.polys(flat(MOUTH[i]).map(L => L.map(p => [cx + (p[0] - 50) * k, cy + (p[1] - 50) * k])), o);
      }
      // a box with round corners; r: one radius, or [left, right]
      function round(x, y, w, h, r) {
        const [a, b] = Array.isArray(r) ? r : [r, r], pts = [], arc = (cx, cy, q, a0) => { if (!q) { pts.push([cx, cy]); return; } for (let k = 0; k <= 6; k++) { const t = (a0 + k * 15) * Math.PI / 180; pts.push([cx + q * Math.cos(t), cy + q * Math.sin(t)]); } };
        arc(x + w - b, y + b, b, -90); arc(x + w - b, y + h - b, b, 0); arc(x + a, y + h - a, a, 90); arc(x + a, y + a, a, 180); return pts;
      }
      const wide = (g, s, size) => g.textWidth(s, size) * 1.07;     // bold letters are a little wider
      const COLS = ['#2f6db5', '#1f8585', '#4a8f3c', '#c96a1b', '#bf4545', '#7655a6'], FACES = ['#2e7d46', '#b36b00', '#b83a3a'];

      defTemplate(903, 'communication-book', 'Home and school communication book', 'Organizers, planning & forms',
        'A page a day between school and home: a name line, a picture and a notes box for each subject, three faces to circle, and lines for comments. In colour or in black and white.',
        [pSel('look', 'Version', 'colour', [['colour', 'Colour'], ['bw', 'Black and white']]), pText('who', 'Student’s name (empty: a line to write on)', ''),
          Object.assign(pText('subjects', 'Subjects (one per line)', 'Math\nSpelling\nWriting / Printing\nReading\nSocial Studies\nScience\nLibrary\nMusic\nComputers\nExercises / Bike\nLife Skills\nArt\nGym'), { multi: true }),
          pInt('blankRows', 'Empty rows for other subjects', 1, 0, 6), pBool('icons', 'A picture for each subject', true), pInt('commentLines', 'Comment lines', 6, 0, 14)],
        (g, P, A) => {
          const bw = P.look === 'bw', dark = bw ? '#000000' : '#1f3a5f', text = bw ? '#000000' : '#22303f', soft = bw ? '#333333' : '#4a5a6c', tint = '#edf2f8';
          const subs = String(P.subjects || '').split(/\n+/).map(s => s.trim()).filter(Boolean).slice(0, 24).concat(Array(Math.max(0, Math.round(P.blankRows || 0))).fill(''));
          const n = Math.max(1, subs.length), u = Math.min(1.25, Math.max(0.4, Math.min(A.w / 190, A.h / 230))), gap = 1.5 * u, headH = 24 * u, notesH = 9 * u;
          let lines = Math.max(0, Math.round(P.commentLines || 0)), lineH = 8.5 * u, y = A.y;
          const room = () => (A.h - headH - (lines ? notesH + 3 * u + lines * lineH : 0)) / n;
          while (lines && room() < 8.5 * u) lines--;
          const pitch = Math.min(15 * u, room()), h = pitch - gap;
          if (lines) lineH = Math.min(11 * u, (A.h - headH - n * pitch - notesH - 3 * u) / lines);

          // the name line and the date line; the words round the name change side with the language
          g.layer('Name and date', () => {
            g.fillRect(A.x, y, A.w, 1.8 * u, dark, 1);
            const base = y + 14.5 * u, dx = A.x + A.w * 0.665, [pre, post] = TX('{1}’s Day', '§').split('§').map(s => s.trim());
            let size = 9 * u; while (size > 3 && (pdfTextWidth(pre) + pdfTextWidth(post)) * 1.07 * size / 1000 > A.w * 0.32) size -= 0.2;
            const w0 = pre ? pdfTextWidth(pre) * 1.07 * size / 1000 + 2 * u : 0, w1 = post ? pdfTextWidth(post) * 1.07 * size / 1000 + 1 * u : 0, x0 = A.x + w0, x1 = dx - 6 * u - w1, o = { c: dark, w: 0.5 };
            if (pre) g.text(pre, A.x, base, { size, bold: true, c: dark, free: true });
            if (post) g.text(post, x1 + 0.8 * u, base, { size, bold: true, c: dark, free: true });
            g.line(x0, base + 1 * u, x1, base + 1 * u, o);
            const who = String(P.who || '').trim();
            if (who) { let s = 8 * u; while (s > 2 && pdfTextWidth(who) * s / 1000 > x1 - x0 - 2 * u) s -= 0.2; g.text(who, (x0 + x1) / 2, base - 0.6 * u, { size: s, align: 'center', c: text, free: true }); }
            g.text('Date', dx, base, { size: 5.2 * u, bold: true, c: dark }); g.line(dx + wide(g, 'Date', 5.2 * u) + 2 * u, base + 1 * u, A.x + A.w, base + 1 * u, o);
          });
          y += headH;

          // the subjects: picture, name, notes box, faces
          const tile = P.icons ? Math.min(h * 1.15, 14 * u) : 0, r = Math.min(4.6 * u, h * 0.41), fw = Math.max(2 * r + 3.4 * u, 12.5 * u), facesW = 3 * fw + 2 * u;
          let ls = Math.min(5 * u, h * 0.5); const longest = Math.max(1, ...subs.filter(Boolean).map(s => wide(g, s, ls)));
          const labW = Math.min(A.w * 0.32, Math.max(A.w * 0.2, longest + 6.5 * u)), nx = A.x + tile + labW, nw = A.w - tile - labW - facesW;
          g.layer('Headings', () => {
            const o = { size: 3.6 * u, bold: true, c: soft };
            g.text('Subjects', A.x, y - 1.6 * u, o); g.text('Notes', nx + 0.5 * u, y - 1.6 * u, o); g.text('How did it go?', A.x + A.w - facesW / 2, y - 1.6 * u, Object.assign({ align: 'center' }, o));
          });
          g.layer('Subjects', () => subs.forEach((s, i) => {
            const yy = y + i * pitch, cy = yy + h / 2, q = Math.min(2 * u, h * 0.2), line = { c: '#555555', w: 0.3 }, inner = { c: '#777777', w: 0.25 }, col = COLS[i % COLS.length], m = 1 * u;
            g.poly(round(A.x, yy, A.w, h, q), bw ? line : null, true, bw ? '#ffffff' : tint);
            if (tile) {
              if (bw) g.line(A.x + tile, yy, A.x + tile, yy + h, line); else g.poly(round(A.x, yy, tile, h, [q, 0]), null, true, col);
              icon(g, s ? iconOf(s) : 'star', A.x + tile / 2, cy, Math.min(tile, h) * 0.76, bw ? '#000000' : '#ffffff');
            }
            if (s) { let z = ls; while (z > 1.8 && wide(g, s, z) > labW - 4.5 * u) z -= 0.1; g.text(s, A.x + tile + 2.8 * u, cy, { size: z, bold: true, base: 'middle', c: text }); }
            else g.poly(round(A.x + tile + m, yy + m, labW - 2 * m, h - 2 * m, q * 0.7), bw ? inner : null, true, '#ffffff');
            g.poly(round(nx, yy + m, nw, h - 2 * m, q * 0.7), bw ? inner : null, true, '#ffffff');
            for (let k = 0; k < 3; k++) face(g, k, A.x + A.w - facesW + 1 * u + (k + 0.5) * fw, cy, r, bw ? '#000000' : FACES[k]);
          }));
          y += n * pitch + 3 * u - gap;

          if (lines) g.layer('Comments', () => {
            if (bw) g.poly(round(A.x, y, A.w, 7.5 * u, 1.6 * u), { c: '#000000', w: 0.5 }, true, '#ffffff'); else g.poly(round(A.x, y, A.w, 7.5 * u, 1.6 * u), null, true, dark);
            g.text('Comments', A.x + 3 * u, y + 3.9 * u, { size: 4.6 * u, bold: true, base: 'middle', c: bw ? '#000000' : '#ffffff' });
            for (let i = 1; i <= lines; i++) g.hline(A.x, A.x + A.w, y + 7.5 * u + i * lineH, { c: bw ? '#555555' : '#8a9bb0', w: 0.25 });
          });
          return 'Circle or colour one face for each subject. Print one page a day, or punch holes and keep them in a binder.';
        });
    })();
