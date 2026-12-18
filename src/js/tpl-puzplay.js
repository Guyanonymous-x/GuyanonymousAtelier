    /**
     * V6.1: playing the word search (315), the crossword (335) and the mazes (387) on screen (Dave, 17 December 2026:
     * "allow for soduko and other puzzles you've made templates for to be started as puzzles, just as the logic puzzle
     * one is"). Each template only adds play(P), which hands its own puzzle, the very one it prints, to one of these
     * overlays; nothing here changes a printed page.
     */
    const PUZPLAY = (() => {
      const T = (s, ...a) => I18N.T(s, ...a);
      // i18n-skip-start (styles, colours and key names, not text)
      const CSS = {
        ov: 'position:fixed;inset:0;z-index:9999;background:rgba(12,9,6,0.82);overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:18px;',
        box: 'background:#fbf7ee;color:#1b2631;max-width:1000px;width:100%;border-radius:10px;border:1px solid rgba(212,172,92,0.6);padding:18px 20px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.45;',
        top: 'display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:6px;flex-wrap:wrap;',
        h2: 'margin:0;font-size:22px;font-weight:700;color:#1f618d;',
        btn: 'padding:6px 14px;border-radius:6px;',
        p: 'margin:0 0 10px;max-width:700px;',
        wrap: 'display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start;',
        row: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px;',
        msg: 'margin:10px 0 0;min-height:1.5em;max-width:700px;',
        table: 'border-collapse:collapse;',
        wsCell: z => `width:${z}px;height:${z}px;font-size:${Math.round(z * 0.55)}px;line-height:1;padding:0;cursor:pointer;background:#fff;border:1px solid #d5dbdb;font-family:Helvetica,Arial,sans-serif;`,
        list: 'list-style:none;margin:0;padding:0;columns:2;column-gap:24px;min-width:220px;',
        li: 'margin:0 0 4px;font-size:17px;',
        cwCell: z => `position:relative;width:${z}px;height:${z}px;padding:0;`,
        cwIn: z => `width:100%;height:100%;box-sizing:border-box;border:1px solid #2c3e50;text-align:center;font-size:${Math.round(z * 0.55)}px;text-transform:uppercase;padding:${Math.round(z * 0.18)}px 0 0;background:#fff;font-family:Helvetica,Arial,sans-serif;`,
        cwNum: z => `position:absolute;left:2px;top:1px;font-size:${Math.max(8, Math.round(z * 0.28))}px;line-height:1;pointer-events:none;color:#1b2631;`,
        clues: 'min-width:260px;max-width:420px;',
        h3: 'margin:8px 0 4px;font-size:17px;color:#1f618d;',
        clue: 'display:block;text-align:left;width:100%;background:none;border:none;padding:3px 4px;font-size:15px;cursor:pointer;color:#1b2631;border-radius:4px;',
        mzBox: 'outline:none;display:inline-block;border-radius:6px;',
        pad: 'display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(2,48px);gap:6px;margin-top:12px;',
        padBtn: 'font-size:22px;border-radius:6px;border:1px solid #aab7b8;background:#fff;cursor:pointer;',
        padAt: (c, r) => `grid-column:${c};grid-row:${r};`,
        choose: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;',
        font: 'Helvetica,Arial,sans-serif'
      };
      const BTN = 'brass-btn font-mono-tech', ESC = 'Escape', BACK = 'Backspace', NS = 'http://www.w3.org/2000/svg';
      const MOVES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, PAD = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
      const FOUND = ['#f9e79f', '#aed6f1', '#abebc6', '#f5cba7', '#d7bde2', '#a3e4d7', '#fadbd8', '#d5f5e3'];
      const GOOD = '#1e8449', BAD = '#a93226', SEL = '#fdebd0', WORD = '#d6eaf8', WRONG = '#f5b7b1';
      // i18n-skip-end
      const mk = (tag, css, text) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; };
      const svg = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
      // the frame every overlay shares: a dialog with a title, a Close button and the Escape key, focus given back on closing
      function shell(id, title) {
        const document = playDoc();   // V8: the second-screen window, when a puzzle is played there
        const old = document.getElementById(id); if (old) old.remove();
        const back = document.activeElement;
        const ov = mk('div', CSS.ov); ov.id = id; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', title);
        const box = mk('div', CSS.box); ov.appendChild(box);
        const top = mk('div', CSS.top), choose = mk('div', CSS.choose), closeB = mk('button', CSS.btn, T('Close'));
        closeB.type = 'button'; closeB.className = BTN;
        top.appendChild(mk('h2', CSS.h2, title)); top.appendChild(choose); top.appendChild(closeB); box.appendChild(top);
        const body = mk('div'); box.appendChild(body);
        const S = { ov, body, choose, closeB, onType: null };
        function close() { ov.remove(); document.removeEventListener('keydown', onKey, true); if (back && back.focus) back.focus(); }
        function onKey(e) { if (e.key === ESC) { e.preventDefault(); e.stopPropagation(); close(); return; } if (S.onType && ov.contains(e.target)) S.onType(e); }
        closeB.addEventListener('click', close);
        ov.addEventListener('click', e => { if (e.target === ov) close(); });
        document.addEventListener('keydown', onKey, true);
        document.body.appendChild(ov);
        S.close = close;
        return S;
      }
      const button = (parent, text, f) => { const b = mk('button', CSS.btn, text); b.type = 'button'; b.className = BTN; b.addEventListener('click', f); parent.appendChild(b); return b; };
      const say = (msg, text, col) => { msg.style.color = col || '#1b2631'; msg.textContent = text; };

      /* ================= word search ================= */
      // ws: what wordSearch(P) gives the printed page (grid, placed words, word list)
      function wordSearch(P, ws) {
        const S = shell('wordsearch-play', (P.sheetTitle && P.sheetTitle.trim()) || T('Word search'));
        if (!ws.placed.length) { S.body.appendChild(mk('p', CSS.p, T('This list has no words: choose a list or type some words.'))); S.closeB.focus(); return; }
        const N = ws.N, z = Math.max(26, Math.min(40, Math.floor(620 / N))), ch = c => (P.lower ? c.toLocaleLowerCase() : c);
        S.body.appendChild(mk('p', CSS.p, T('Click the first letter of a word, then its last letter. You can also move with the arrow keys and press Enter.')));
        const wrapD = mk('div', CSS.wrap); S.body.appendChild(wrapD);
        const tbl = mk('table', CSS.table), btns = [];
        for (let y = 0; y < N; y++) {
          const tr = mk('tr');
          for (let x = 0; x < N; x++) {
            const td = mk('td'), b = mk('button', CSS.wsCell(z), ch(ws.grid[y][x])); b.type = 'button';
            b.setAttribute('aria-label', T('{1}: row {2}, column {3}', ch(ws.grid[y][x]), y + 1, x + 1));
            const c = y * N + x; b.addEventListener('click', () => pick(c));
            btns.push(b); td.appendChild(b); tr.appendChild(td);
          }
          tbl.appendChild(tr);
        }
        wrapD.appendChild(tbl);
        const right = mk('div'); wrapD.appendChild(right);
        right.appendChild(mk('h3', CSS.h3, T('Find these words:')));
        const list = mk('ul', CSS.list), items = {};
        ws.words.forEach(w => { const li = mk('li', CSS.li, ch(w)); items[w] = li; list.appendChild(li); });
        right.appendChild(list);
        const row = mk('div', CSS.row); right.appendChild(row);
        const msg = mk('p', CSS.msg); msg.setAttribute('aria-live', 'polite'); right.appendChild(msg);
        const found = new Map();   // word -> { col, cells }
        let start = -1;
        const cellsOf = p => { const n = Math.max(Math.abs(p.x1 - p.x0), Math.abs(p.y1 - p.y0)), dx = Math.sign(p.x1 - p.x0), dy = Math.sign(p.y1 - p.y0); return [...Array(n + 1).keys()].map(i => (p.y0 + dy * i) * N + p.x0 + dx * i); };
        function paint() {
          btns.forEach(b => { b.style.background = '#fff'; });
          found.forEach(f => f.cells.forEach(c => { btns[c].style.background = f.col; }));
          if (start >= 0) btns[start].style.background = SEL;
          ws.words.forEach(w => { const li = items[w], f = found.has(w); li.style.textDecoration = f ? 'line-through' : 'none'; li.style.color = f ? '#7f8c8d' : '#1b2631'; li.setAttribute('aria-label', f ? T('{1} (found)', ch(w)) : ch(w)); });
        }
        function pick(c) {
          if (start < 0) { start = c; paint(); say(msg, T('Now click the last letter of the word.')); return; }
          if (c === start) { start = -1; paint(); say(msg, ''); return; }
          const a = { x: start % N, y: Math.floor(start / N) }, b = { x: c % N, y: Math.floor(c / N) };
          start = -1;
          // any straight line that spells a word on the list counts, also a copy the filler letters made by chance
          const dx = b.x - a.x, dy = b.y - a.y, straight = !dx || !dy || Math.abs(dx) === Math.abs(dy);
          const line = straight ? cellsOf({ x0: a.x, y0: a.y, x1: b.x, y1: b.y }) : [], str = line.map(k => ws.grid[Math.floor(k / N)][k % N]).join('');
          const p = straight ? ws.placed.find(q => q.w === str || q.w === [...str].reverse().join('')) : null;
          if (p && !found.has(p.w)) {
            found.set(p.w, { col: FOUND[found.size % FOUND.length], cells: line }); paint();
            if (found.size === ws.placed.length) say(msg, T('Well done! You found all {1} words.', found.size), GOOD);
            else say(msg, T('You found {1}! {2} words to go.', ch(p.w), ws.placed.length - found.size), GOOD);
          } else { paint(); say(msg, p ? T('You have already found {1}.', ch(p.w)) : T('That is not one of the words. Try again.'), p ? '#1b2631' : BAD); }
        }
        button(row, T('Show the answers'), () => { ws.placed.forEach(p => { if (!found.has(p.w)) found.set(p.w, { col: '#e5e8e8', cells: cellsOf(p) }); }); start = -1; paint(); say(msg, T('Here are all the words.')); });
        button(row, T('Start again'), () => { found.clear(); start = -1; paint(); say(msg, ''); });
        S.onType = e => {
          const d = MOVES[e.key], i = btns.indexOf(e.target);
          if (!d || i < 0) return;
          const x = (i % N) + d[0], y = Math.floor(i / N) + d[1];
          if (x >= 0 && x < N && y >= 0 && y < N) btns[y * N + x].focus();
          e.preventDefault();
        };
        paint();
        btns[0].focus();
      }

      /* ================= crossword ================= */
      // the letters as the grid holds them: capitals, and (as the printed key does) no accents in French and Spanish
      const norm = s => String(s || '').toLocaleUpperCase().normalize('NFD').replace(/N\u0303/g, '\u00d1').replace(/[\u0300-\u036f]/g, '').normalize('NFC');
      function crossword(P, cw) {
        const S = shell('crossword-play', (P.sheetTitle && P.sheetTitle.trim()) || T('Crossword'));
        if (!cw.placed.length) { S.body.appendChild(mk('p', CSS.p, T('This list has no words: choose a list or type some words.'))); S.closeB.focus(); return; }
        const z = Math.max(28, Math.min(42, Math.floor(560 / Math.max(cw.cols, cw.rows))));
        S.body.appendChild(mk('p', CSS.p, T('Click a square or a clue, then type. Click a square again to switch between across and down.')));
        const wrapD = mk('div', CSS.wrap); S.body.appendChild(wrapD);
        const key = (x, y) => x + ',' + y, ins = new Map();
        const tbl = mk('table', CSS.table);
        for (let y = cw.y0; y < cw.y0 + cw.rows; y++) {
          const tr = mk('tr');
          for (let x = cw.x0; x < cw.x0 + cw.cols; x++) {
            const td = mk('td', CSS.cwCell(z)), k = key(x, y);
            if (cw.grid.has(k)) {
              const n = cw.num.get(k);
              if (n) td.appendChild(mk('span', CSS.cwNum(z), String(n)));
              const inp = mk('input', CSS.cwIn(z)); inp.type = 'text'; inp.maxLength = 2; inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocapitalize', 'characters'); inp.setAttribute('spellcheck', 'false');
              inp.setAttribute('aria-label', (n ? T('Number {1}', n) + ', ' : '') + T('row {1}, column {2}', y - cw.y0 + 1, x - cw.x0 + 1));
              ins.set(k, inp); td.appendChild(inp);
            }
            tr.appendChild(td);
          }
          tbl.appendChild(tr);
        }
        wrapD.appendChild(tbl);
        const right = mk('div', CSS.clues); wrapD.appendChild(right);
        const across = cw.placed.filter(p => p.dx).sort((a, b) => a.n - b.n), down = cw.placed.filter(p => p.dy).sort((a, b) => a.n - b.n);
        const clueBtn = new Map();
        [[across, T('Across')], [down, T('Down')]].forEach(([list, head]) => {
          if (!list.length) return;
          right.appendChild(mk('h3', CSS.h3, head));
          list.forEach(p => {
            const b = mk('button', CSS.clue, `${p.n}. ${p.clue ? p.clue + ' ' : ''}(${T('{1} letters', p.w.length)})`); b.type = 'button';
            b.addEventListener('click', () => { cur = p; at = 0; focusAt(); });
            clueBtn.set(p, b); right.appendChild(b);
          });
        });
        const row = mk('div', CSS.row); right.appendChild(row);
        const msg = mk('p', CSS.msg); msg.setAttribute('aria-live', 'polite'); right.appendChild(msg);
        const cellK = (p, i) => key(p.x + p.dx * i, p.y + p.dy * i);
        const wordsAt = k => cw.placed.filter(p => [...Array(p.w.length).keys()].some(i => cellK(p, i) === k));
        let cur = across[0] || down[0], at = 0, marks = new Set();
        function paint() {
          ins.forEach((inp, k) => { inp.style.background = marks.has(k) ? WRONG : '#fff'; });
          if (cur) for (let i = 0; i < cur.w.length; i++) { const inp = ins.get(cellK(cur, i)); if (!marks.has(cellK(cur, i))) inp.style.background = WORD; }
          if (cur) { const k = cellK(cur, at); if (!marks.has(k)) ins.get(k).style.background = SEL; }
          clueBtn.forEach((b, p) => { b.style.background = p === cur ? WORD : 'none'; b.setAttribute('aria-pressed', String(p === cur)); });
        }
        function focusAt() { paint(); ins.get(cellK(cur, at)).focus(); }
        function place(k) {
          const ws = wordsAt(k);
          if (!ws.length) return;
          if (!ws.includes(cur)) cur = ws[0];
          at = [...Array(cur.w.length).keys()].find(i => cellK(cur, i) === k);
          paint();
        }
        ins.forEach((inp, k) => {
          inp.addEventListener('mousedown', () => { inp.__click = inp.ownerDocument.activeElement === inp; });
          inp.addEventListener('click', () => { if (inp.__click) { const ws = wordsAt(k); if (ws.length > 1) { cur = ws.find(p => p !== cur) || cur; at = [...Array(cur.w.length).keys()].find(i => cellK(cur, i) === k); } } place(k); });
          inp.addEventListener('focus', () => place(k));
          inp.addEventListener('input', () => {
            const v = norm(inp.value).replace(/[^\p{L}]/gu, '');
            inp.value = v ? v.slice(-1) : '';
            marks.delete(k); say(msg, '');
            if (inp.value && cur && at < cur.w.length - 1) { at++; focusAt(); } else paint();
            if ([...ins].every(([k2, i2]) => i2.value === norm(cw.grid.get(k2)))) say(msg, T('Solved! Every word is right.'), GOOD);
          });
        });
        S.onType = e => {
          const k = [...ins].find(([, i]) => i === e.target); if (!k) return;
          const [x, y] = k[0].split(',').map(Number), d = MOVES[e.key];
          if (d) { const n = ins.get(key(x + d[0], y + d[1])); if (n) { const ws = wordsAt(key(x + d[0], y + d[1])); cur = ws.find(p => (d[0] ? p.dx : p.dy)) || ws[0]; n.focus(); place(key(x + d[0], y + d[1])); } e.preventDefault(); return; }
          if (e.key === BACK && !e.target.value && cur && at > 0) { at--; const b = ins.get(cellK(cur, at)); b.value = ''; focusAt(); e.preventDefault(); }
        };
        button(row, T('Check'), () => {
          marks = new Set(); let filled = 0;
          ins.forEach((inp, k) => { if (inp.value) { filled++; if (inp.value !== norm(cw.grid.get(k))) marks.add(k); } });
          paint();
          if (!filled) say(msg, T('Fill in some squares first.'));
          else if (marks.size) say(msg, marks.size === 1 ? T('One square is wrong.') : T('{1} squares are wrong.', marks.size), BAD);
          else say(msg, filled === ins.size ? T('Solved! Every word is right.') : T('Everything so far is right.'), GOOD);
        });
        button(row, T('Show this word'), () => { if (!cur) return; for (let i = 0; i < cur.w.length; i++) { const k = cellK(cur, i); ins.get(k).value = norm(cw.grid.get(k)); marks.delete(k); } paint(); say(msg, T('{1} {2}: {3}', cur.n, cur.dx ? T('Across') : T('Down'), cur.shown)); });
        button(row, T('Show answer'), () => { ins.forEach((inp, k) => { inp.value = norm(cw.grid.get(k)); }); marks.clear(); paint(); say(msg, T('Here is the answer.')); });
        button(row, T('Start again'), () => { ins.forEach(inp => { inp.value = ''; }); marks.clear(); paint(); say(msg, ''); });
        focusAt();
      }

      /* ================= mazes ================= */
      // mazes: [{ cols, rows, Z }] with Z what maze() gives the printed page (walls and the way through)
      function maze(P, mazes) {
        const S = shell('maze-play', (P.sheetTitle && P.sheetTitle.trim()) || T('Maze'));
        function show(m) {
          S.body.textContent = ''; S.choose.textContent = '';
          if (mazes.length > 1) mazes.forEach((_, i) => { const b = button(S.choose, T('Maze {1}', i + 1), () => show(i)); b.setAttribute('aria-pressed', String(i === m)); if (i === m) b.style.outline = '2px solid #1f618d'; });
          const { cols, rows, Z } = mazes[m], s = Math.max(10, Math.min(40, Math.floor(Math.min(620 / cols, 520 / rows)))), pad = 14, W = cols * s + 2 * pad, H = rows * s + 2 * pad + 14;
          S.body.appendChild(mk('p', CSS.p, T('Find the way from Start to Finish. Use the arrow keys or the arrow buttons. Your path is drawn as you go.')));
          const wrapD = mk('div', CSS.wrap); S.body.appendChild(wrapD);
          const holder = mk('div', CSS.mzBox); holder.tabIndex = 0; holder.setAttribute('role', 'application'); holder.setAttribute('aria-label', T('Maze: {1} columns, {2} rows. Use the arrow keys to move.', cols, rows));
          const pic = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
          pic.appendChild(svg('rect', { x: 0, y: 0, width: W, height: H, fill: '#ffffff' }));
          const X = x => pad + x * s, Y = y => pad + 6 + y * s;
          let d = `M${X(1)} ${Y(0)}H${X(cols)}M${X(0)} ${Y(0)}V${Y(rows)}`;
          for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const c = y * cols + x;
            if (Z.walls.r[c]) d += `M${X(x + 1)} ${Y(y)}V${Y(y + 1)}`;
            if (Z.walls.d[c] && !(y === rows - 1 && x === cols - 1)) d += `M${X(x)} ${Y(y + 1)}H${X(x + 1)}`; }
          pic.appendChild(svg('path', { d, stroke: '#1b2631', 'stroke-width': Math.max(1.5, s * 0.09), 'stroke-linecap': 'round', fill: 'none' }));
          const way = svg('polyline', { points: '', stroke: '#c0392b', 'stroke-width': Math.max(2, s * 0.18), fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: '0.55' });
          const trail = svg('polyline', { points: '', stroke: '#2471a3', 'stroke-width': Math.max(2, s * 0.22), fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
          const dot = svg('circle', { r: Math.max(3, s * 0.3), fill: '#d68910', stroke: '#7e5109', 'stroke-width': 1 });
          [way, trail, dot].forEach(e => pic.appendChild(e));
          const lab = (t, x, y) => { const e = svg('text', { x, y, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#1f618d', 'font-family': CSS.font }); e.textContent = t; pic.appendChild(e); };
          lab(T('Start'), X(0.5), Y(0) - 4); lab(T('Finish'), X(cols - 0.5), Y(rows) + 14);
          holder.appendChild(pic); wrapD.appendChild(holder);
          const right = mk('div'); wrapD.appendChild(right);
          const arrows = mk('div', CSS.pad), msg = mk('p', CSS.msg); msg.setAttribute('aria-live', 'polite');
          [['\u2191', T('Move up'), 2, 1], ['\u2190', T('Move left'), 1, 2], ['\u2193', T('Move down'), 2, 2], ['\u2192', T('Move right'), 3, 2]].forEach(([g, name, c, r], i) => {
            const k = PAD[i];
            const b = mk('button', CSS.padBtn + CSS.padAt(c, r), g); b.type = 'button'; b.setAttribute('aria-label', name);
            b.addEventListener('click', () => { move(MOVES[k]); holder.focus(); }); arrows.appendChild(b);
          });
          right.appendChild(arrows);
          const row = mk('div', CSS.row); right.appendChild(row); right.appendChild(msg);
          let pos = 0, path = [0], done = false;
          const pt = c => `${X(c % cols + 0.5)},${Y(Math.floor(c / cols) + 0.5)}`;
          function paint() {
            trail.setAttribute('points', [`${X(0.5)},${Y(0) - 2}`].concat(path.map(pt)).join(' '));
            dot.setAttribute('cx', X(pos % cols + 0.5)); dot.setAttribute('cy', Y(Math.floor(pos / cols) + 0.5));
          }
          function open(c, dx, dy) {
            const x = c % cols, y = Math.floor(c / cols);
            if (dx > 0) return x < cols - 1 && !Z.walls.r[c];
            if (dx < 0) return x > 0 && !Z.walls.r[c - 1];
            if (dy > 0) return y < rows - 1 && !Z.walls.d[c];
            return y > 0 && !Z.walls.d[c - cols];
          }
          function move([dx, dy]) {
            if (done) return;
            if (!open(pos, dx, dy)) { say(msg, T('There is a wall that way.'), BAD); return; }
            pos += dx + dy * cols;
            // going back along your own path rubs it out
            if (path.length > 1 && path[path.length - 2] === pos) path.pop(); else path.push(pos);
            paint(); say(msg, '');
            if (pos === cols * rows - 1) { done = true; say(msg, T('You reached the finish!'), GOOD); }
          }
          button(row, T('Show the way'), () => { way.setAttribute('points', [`${X(0.5)},${Y(0) - 2}`].concat(Z.path.map(pt)).concat([`${X(cols - 0.5)},${Y(rows) + 2}`]).join(' ')); say(msg, T('The red line shows the way through.')); holder.focus(); });
          button(row, T('Start again'), () => { pos = 0; path = [0]; done = false; way.setAttribute('points', ''); paint(); say(msg, ''); holder.focus(); });
          S.onType = e => { const d2 = MOVES[e.key]; if (d2 && e.target === holder) { move(d2); e.preventDefault(); } };
          paint();
          holder.focus();
        }
        show(0);
      }

      return { wordSearch, crossword, maze };
    })();
