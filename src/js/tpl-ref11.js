    /**
     * V10.1: the reference sheets written as plain content. A sheet is a list of parts, a part is a list of blocks,
     * and this page builder sets them in columns, tables and cards, turns the pages and repeats the table headings.
     * The words are written in English as they are; they are translated as they are drawn.
     *
     * REF11.make(number, id, name, summary, { group, grades, tags }, parts, settings, content)
     *   parts:    [['burns', 'Burns'], ['more', 'More pages', false]]   each one a tick box, on unless false
     *   settings: more choices (pSel, pBool, pNum), read in the content by its second argument
     *   content:  (K, get) => ({ burns: [title, block, block, …], more: [title, …] })
     * Blocks:
     *   ['p', words] ['small', words] ['h', words] ['note', words] ['warn', words] ['gap', mm] ['page'] ['rule']
     *   ['dots', [words, …], columns] ['steps', [words, …]] ['ticks', [words, …], columns]
     *   ['table', [heading, …] or null, [share, …], [[cell, …], …], { bold, shade, size, high: least height of a row on paper in mm (to write in), links: [address of each row], linkAt: [columns that are links on the web page] }]
     *   ['cards', columns, [[title, words or [words, …], picture?], …]]
     *   ['pics', columns, height, [[picture, name, words?], …]]
     *   ['fields', columns, [label, …]]  ['lines', how many, label?]  ['draw', height, picture]
     * A cell is words, a list of words, or { pic: picture, tall: mm }. A picture is (x, y, wide, tall) => svg.
     */
    const REF11 = (() => {
      // V11.5: what is typed in the blanks of a sheet that is a web page on screen: { sheet: { blank: words } }. It is printed and goes into
      // the PDF, but it is never saved: some of these sheets hold private notes about a student.
      const typed = {}, blankOf = (kind, ...names) => [kind, ...names].join('|');
      function type(id, key, value) { const mine = typed[id] = typed[id] || {}; if (value) mine[key] = value; else delete mine[key]; const M = MODEL10.MODELS[id]; if (M && M.live) M.live.lastKey = ''; }
      // a column of a table that is empty in every row is there to be written in
      const toWrite = (rows, column) => rows.every(row => row[column] === '');
      const made = [], LOW = 262, SIZES = { small: 3.7, normal: 4.2, large: 5.3 }, NOTE = '#55627a';
      // i18n-skip-start
      const NONE = 'REF11: no block called ', edge = (svg, wide) => svg.replace('stroke-width=".4"', `stroke-width="${wide}"`);
      const linkArea = (address, x, y, wide, tall) => (address ? `<rect x="${x}" y="${y}" width="${wide}" height="${tall}" fill="none" stroke="none" data-link="${address.replace(/&/g, '&amp;').replace(/"/g, '%22')}"/>` : ''); // V11.4: a row that is a link in the PDF
      // i18n-skip-end
      const items = group => made.filter(m => m.group === group).map(m => m.n).join(' ');
      const tagged = tag => made.filter(m => ` ${m.tags || ''} `.includes(` ${tag} `)).map(m => m.n).join(' ');
      const grades = () => Object.fromEntries(made.filter(m => m.grades).map(m => [m.id, m.grades.split(' ')]));

      // every block becomes pieces that stay whole: { tall, draw(y), keep: stays with the next one, heads: drawn again on a new page }
      function pieces(K, blocks, size, mine) {
        const { LEFT, RIGHT, WIDE, INK, GREY, PALE, num, say, line, box, flow, fitSize } = K, out = [], lead = 1.38, step = size * lead;
        const add = (tall, draw, more) => out.push(Object.assign({ tall, draw }, more));
        // typed words, cut into rows that fit; a word that is too long is cut
        const wrap = (text, wide, z) => text.split('\n').flatMap(part => {
          const rows = ['']; part.split(/\s+/).filter(Boolean).forEach(word => {
            const last = rows[rows.length - 1], both = last ? last + ' ' + word : word; if (K.wideOf(both, z) <= wide) { rows[rows.length - 1] = both; return; }
            if (last) rows.push(''); for (const sign of word) { if (rows[rows.length - 1] && K.wideOf(rows[rows.length - 1] + sign, z) > wide) rows.push(''); rows[rows.length - 1] += sign; }
          }); return rows;
        });
        const raw = (text, x, y, z) => (text ? say({ typed: text }, x, y, z) : '');
        // a gap in a sentence that was filled in
        const filled = s => { let at = 0, any = false; if (typeof s !== 'string' || !/\{\d+\}/.test(s)) return s; const text = K.inLang(s).replace(/\{\d+\}/g, gap => { const now = mine[blankOf('gap', s, at++)]; if (!now) return gap; any = true; return now.replace(/[*{~]/g, sign => sign + '\u2060'); }); return any ? { typed: text } : s; };
        // an address that is too wide for its column goes on in the next row, after a slash or a hyphen
        const cut = (s, wide, z, weight) => { if (typeof s !== 'string' || !/\S\/\S/.test(s)) return s; const text = K.inLang(s); let any = false; const now = text.split(' ').map(word => { if (!word.includes('/') || K.wideOf(word, z, weight) <= wide) return word; const rows = ['']; word.match(/[^/-]*[/-]|[^/-]+$/g).forEach(part => { if (rows[rows.length - 1] && K.wideOf(rows[rows.length - 1] + part, z, weight) > wide) { rows.push(''); any = true; } rows[rows.length - 1] += part; }); return rows.join(' '); }).join(' '); return any ? { typed: now } : s; };
        const words = (s, x, wide, o) => { o = o || {}; const z = o.size || size; s = cut(filled(s), wide, z, o.weight || 400); const f = flow(s, x, 0, wide, z, o.weight || 400, lead); return { tall: f.rows * z * lead, draw: y => flow(s, x, y + z * 0.98, wide, z, o.weight || 400, lead).body }; };
        const stack = (list, x, wide, o) => { const parts = [].concat(list).filter(s => s !== '' && s != null).map(s => (typeof s === 'object' ? { tall: s.tall, draw: y => s.pic(x, y, wide, s.tall) } : words(s, x, wide, o))), gap = size * 0.28; return { tall: parts.reduce((t, p) => t + p.tall, 0) + gap * Math.max(0, parts.length - 1), draw: y => parts.map(p => { const b = p.draw(y); y += p.tall + gap; return b; }).join('') }; };
        const listed = (list, columns, mark, room) => {
          columns = columns || 1; const gap = 6, wide = (WIDE - gap * (columns - 1)) / columns;
          for (let i = 0; i < list.length; i += columns) {
            const row = list.slice(i, i + columns).map((s, c) => ({ x: LEFT + c * (wide + gap), at: i + c, body: stack(s, LEFT + c * (wide + gap) + room, wide - room) }));
            add(Math.max(...row.map(r => r.body.tall)) + size * 0.42, y => row.map(r => mark(r.x, y, r.at) + r.body.draw(y)).join(''));
          }
          add(size * 0.5, () => '', { space: true });
        };
        blocks.forEach(b => {
          const [kind, one, two, three, four] = b;
          if (kind === 'p' || kind === 'small') { const w = words(one, LEFT, WIDE, { size: kind === 'small' ? size * 0.88 : size }); add(w.tall + size * 0.6, w.draw); }
          else if (kind === 'h') { const z = size * 1.3; add(z * 1.95, y => say(one, LEFT, y + z * 1.3, fitSize(one, z, WIDE), 700), { keep: true }); }
          else if (kind === 'gap') add(one || size, () => '', { space: true });
          else if (kind === 'page') out.push({ turn: true });
          else if (kind === 'rule') add(size, y => line(LEFT, y + size * 0.4, RIGHT, y + size * 0.4, 0.35));
          else if (kind === 'note' || kind === 'warn') { const w = stack(one, LEFT + 4, WIDE - 8, { weight: kind === 'warn' ? 600 : 400 }), tall = w.tall + size * 1.3; add(tall + size * 0.8, y => edge(box(LEFT, y, WIDE, tall, kind === 'warn' ? 'none' : PALE, 2), kind === 'warn' ? 1 : 0.3) + w.draw(y + size * 0.6)); }
          else if (kind === 'dots') listed(one, two, (x, y) => `<circle cx="${num(x + 1.6)}" cy="${num(y + size * 0.66)}" r="${num(size * 0.16)}" fill="${INK}"/>`, size * 1.15);
          else if (kind === 'ticks') listed(one, two, (x, y, i) => box(x, y + size * 0.12, size * 0.92, size * 0.92, '#fff', 0.5) + (mine[blankOf('tick', one[i])] ? line(x + size * 0.2, y + size * 0.6, x + size * 0.4, y + size * 0.84, 0.6) + line(x + size * 0.4, y + size * 0.84, x + size * 0.76, y + size * 0.3, 0.6) : ''), size * 1.55);
          else if (kind === 'steps') listed(one, 1, (x, y, i) => say(`${i + 1}.`, x, y + size * 0.98, size, 700), size * 1.75);
          else if (kind === 'table') {
            const heads = one, shares = two, rows = three, o = four || {}, z = o.size ? size * o.size : size, total = shares.reduce((t, v) => t + v, 0), at = [LEFT]; shares.forEach(v => at.push(at[at.length - 1] + WIDE * v / total));
            const rowOf = (cells, head, shade, address) => {
              const parts = cells.map((c, i) => stack(c, at[i] + 1.9, at[i + 1] - at[i] - 3.8, { size: z, weight: head || (o.bold !== false && !i) ? 700 : 400 })), tall = Math.max(!head && o.high || 0, Math.max(...parts.map(p => p.tall)) + z * 0.72);
              return { tall, draw: y => (head || shade ? `<rect x="${num(LEFT)}" y="${num(y)}" width="${num(WIDE)}" height="${num(tall)}" fill="${head ? PALE : '#f7f8fb'}"/>` : '') + parts.map(p => p.draw(y + z * 0.3)).join('') + linkArea(address, LEFT, y, WIDE, tall) + at.map(x => line(x, y, x, y + tall, 0.3)).join('') + line(LEFT, y, RIGHT, y, 0.3) + line(LEFT, y + tall, RIGHT, y + tall, 0.3) };
            };
            const top = heads ? rowOf(heads, true) : null; if (top) add(top.tall, top.draw, { keep: true });
            const write = shares.map((share, column) => toWrite(rows, column));
            rows.forEach((r, i) => {
              const now = r.map((cell, column) => { const text = write[column] && mine[blankOf('cell', r[0], column)]; if (!text) return cell; const list = wrap(text, at[column + 1] - at[column] - 3.8, z); return { tall: list.length * z * lead, pic: (x, y) => list.map((row, k) => raw(row, x, y + z * 0.98 + k * z * lead, z)).join('') }; });
              const p = rowOf(now, false, o.shade && i % 2, o.links && o.links[i]); add(p.tall, p.draw, { heads: i ? top : null, tight: true }); });
            add(size * 0.9, () => '', { space: true });
          } else if (kind === 'cards') {
            const columns = one, gap = 4, wide = (WIDE - gap * (columns - 1)) / columns;
            for (let i = 0; i < two.length; i += columns) {
              const row = two.slice(i, i + columns).map(([title, body, pic], c) => { const x = LEFT + c * (wide + gap), high = pic ? pic.tall : 0, h = words(title, x + 3, wide - 6, { size: size * 1.1, weight: 700 }), t = stack(body, x + 3, wide - 6); return { x, high, pic, h, t, tall: high + h.tall + t.tall + size * 1.5 + (high ? size * 0.5 : 0) }; }), tall = Math.max(...row.map(r => r.tall));
              add(tall + gap, y => row.map(r => box(r.x, y, wide, tall, '#fff', 2) + (r.pic ? r.pic.pic(r.x + 3, y + size * 0.5, wide - 6, r.high) : '') + r.h.draw(y + size * 0.55 + (r.high ? r.high + size * 0.5 : 0)) + r.t.draw(y + size * 0.85 + r.h.tall + (r.high ? r.high + size * 0.5 : 0))).join(''));
            }
            add(size * 0.4, () => '', { space: true });
          } else if (kind === 'pics') {
            const columns = one, gap = 4, wide = (WIDE - gap * (columns - 1)) / columns, high = two;
            for (let i = 0; i < three.length; i += columns) {
              const row = three.slice(i, i + columns).map(([pic, name, more], c) => { const x = LEFT + c * (wide + gap), h = words(name, x + 1, wide - 2, { weight: 700 }), t = stack(more || [], x + 1, wide - 2, { size: size * 0.93 }); return { x, pic, h, t, tall: high + size * 0.5 + h.tall + t.tall + size * 0.9 }; }), tall = Math.max(...row.map(r => r.tall));
              add(tall, y => row.map(r => r.pic(r.x, y, wide, high) + r.h.draw(y + high + size * 0.4) + r.t.draw(y + high + size * 0.4 + r.h.tall)).join(''));
            }
          } else if (kind === 'fields') {
            const columns = one, gap = 6, wide = (WIDE - gap * (columns - 1)) / columns, tall = Math.max(9, size * 2.3);
            for (let i = 0; i < two.length; i += columns) { const row = two.slice(i, i + columns).map(s => {
                const z = fitSize(s, size, wide * 0.7, 400), w = K.wideOf(K.inLang(s), z) + 2, text = mine[blankOf('field', s)] || ''; let list = wrap(text, wide - w, z), under = false;
                if (list.length > 1 && wide - w < 60) { list = wrap(text, wide, z); under = true; } // little room beside the words: the answer goes under them
                return { s, z, w, list, under, more: (list.length - (under ? 0 : 1)) * z * lead };
              }), most = Math.max(...row.map(r => r.more)), high = tall + most;
              add(high, y => row.map((r, c) => { const x = LEFT + c * (wide + gap), base = y + tall - 2.4, last = y + high - 1.6; return say(r.s, x, base, r.z) + r.list.map((text, k) => raw(text, r.under ? x : x + r.w, base + (k + (r.under ? 1 : 0)) * r.z * lead, r.z)).join('') + line(r.under ? x : x + r.w, last, x + wide, last, 0.35); }).join('')); }
            add(size * 0.6, () => '', { space: true });
          } else if (kind === 'lines') { if (two) { const w = words(two, LEFT, WIDE); add(w.tall, w.draw, { keep: true }); } const now = mine[blankOf('lines', two || one)], list = now ? wrap(now, WIDE, size) : []; for (let i = 0; i < Math.max(one, list.length); i++) add(9, y => raw(list[i], LEFT, y + 6.6, size) + line(LEFT, y + 8, RIGHT, y + 8, 0.3, GREY)); add(size * 0.8, () => '', { space: true }); }
          else if (kind === 'draw') add(one + size * 0.6, y => two(LEFT, y, WIDE, one));
          else throw new Error(NONE + kind);
        });
        return out;
      }

      // how the pieces fall on pages: the number of pages, and how far down the last one goes
      function falls(list) {
        let pages = 1, y = 33, first = true;
        list.forEach((p, i) => {
          if (p.turn) { if (!first) { pages++; y = 27; first = true; } return; }
          if (p.space) { y += first ? 0 : p.tall; return; }
          let need = p.tall; for (let j = i; list[j].keep && list[j + 1] && !list[j + 1].turn; j++) need += list[j + 1].tall;
          if (y + need > LOW && !first) { pages++; y = 27 + (p.heads ? p.heads.tall : 0); }
          y += p.tall; first = false;
        });
        return { pages, y };
      }
      // a last page with only a few lines on it: the words of that part are set up to 10% smaller when that saves the page
      function fitted(K, blocks, size, mine) {
        const plain = pieces(K, blocks, size, mine), was = falls(plain);
        if (was.pages > 1 && was.y < 95) for (const less of [0.97, 0.94, 0.9]) { const list = pieces(K, blocks, size * less, mine); if (falls(list).pages < was.pages) return list; }
        return plain;
      }

      function make(n, id, name, summary, about, parts, settings, content) {
        made.push(Object.assign({ n, id }, about, about.web ? { web: P => { const all = about.web === 'drawn' ? MODEL10.wake(MODEL10.MODELS[id]).api.web(P) : content({}, key => P[key]); return parts.filter(([key]) => (parts.length < 2 || P[key]) && all[key]).map(([key]) => all[key]); } } : {})); // web: shown as a web page (sheet-web.js); its content may not use K. web: 'drawn' has drawings made with K, and they are put on the web page too
        const params = [Object.assign(pSel('printSize', 'Print size', 'normal', [['small', 'Small (fewer pages)'], ['normal', 'Normal'], ['large', 'Large']]), { at: 'r-printSize' })]
          .concat((settings || []).map(p => Object.assign(p, { at: 'r-' + p.k })), parts.length < 2 ? [] : parts.map(([key, label, on]) => Object.assign(pBool(key, label, on !== false), { at: 'r-' + key }))); // one part only: nothing to choose
        // i18n-skip-start
        const quoted = v => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        const panel = params.map(p => (p.type === 'sel' ? `<label><select id="${p.at}">${p.options.map(o => [].concat(o)).map(o => `<option value="${quoted(o[0])}"${o[0] === p.def ? ' selected' : ''}></option>`).join('')}</select></label>`
          : p.type === 'bool' ? `<label class="tick"><input type="checkbox" id="${p.at}"${p.def ? ' checked' : ''}></label>` : p.multi ? `<label><textarea id="${p.at}">${quoted(p.def).replace(/</g, '&lt;')}</textarea></label>` : `<label><input type="${p.type === 'num' ? 'number' : 'text'}" id="${p.at}" value="${quoted(p.def)}"></label>`)).join('');
        // i18n-skip-end
        MODEL10.make(n, id, name, 'Teaching', summary, params, about.tall ? { tall: about.tall } : {}, panel, K => {
          const { Page, say, find, TX, LEFT, WIDE, fitSize } = K;
          const get = k => { const p = params.find(q => q.k === k), v = find('r-' + k); return p.type === 'bool' ? v.checked : p.type === 'num' ? +v.value : v.value; };
          function draw() {
            const size = SIZES[get('printSize')], all = content(K, get), pages = [];
            parts.forEach(([key]) => {
              if (parts.length > 1 && !get(key) || !all[key]) return;
              const [title, ...blocks] = all[key], list = fitted(K, blocks, size, typed[id] || {}); let page = new Page(title, { name: false }), y = 33, first = true; pages.push(page); const from = pages.length - 1;
              const turn = heads => { page = new Page('', { name: false }); pages.push(page); const s = /[?!]$/.test(title) ? TX('{1} (continued)', K.inLang(title)) : TX('{1}, continued', K.inLang(title)); page.add(say(s, LEFT, 22, fitSize(s, 5, WIDE), 700)); y = 27; first = true; if (heads) { page.add(heads.draw(y)); y += heads.tall; } };
              list.forEach((p, i) => {
                if (p.turn) { if (!first) turn(); return; }
                let need = p.tall; for (let j = i; list[j].keep && list[j + 1] && !list[j + 1].turn; j++) need += list[j + 1].tall;
                if (p.space) { y += first ? 0 : p.tall; return; }
                if (y + need > LOW && !first) turn(p.heads);
                page.add(p.draw(y)); y += p.tall; first = false;
              });
              if (about.tall && ` ${about.tall} `.includes(` ${key} `)) pages.slice(from).forEach(one => { one.more = WORDART.more(); });   // these parts fill taller paper
            });
            const none = pages.length ? '' : TX('Choose at least one part.'); if (none) { const page = new Page('', { name: false }); page.add(say(none, LEFT, 40, 6, 700)); pages.push(page); }   // never an empty page
            find('pages').innerHTML = pages.map((p, i) => p.html(i + 1)).join(''); find('state').textContent = none;
          }
          return { draw, web: P => content(K, key => P[key]) };
        });
      }
      return { make, items, tagged, grades, made, typed, type, blankOf, toWrite };
    })();
