    /* ---------------- V10: packs. A folder of favourites saved as one PDF, in the order chosen ---------------- */
    // Ready packs: sheets that go together, by number. One click copies them into a new folder of favourites.
    const READY_PACKS = [
      ['First week of school', [308, 333, 306, 906, 370, 930, 905, 331, 401, 914, 303, 369]],
      ['Substitute day', [400, 306, 309, 401, 449, 905, 315, 511, 387, 446, 359]],
      ['Rainy day', [511, 315, 387, 403, 263, 891, 895, 807, 1031, 741, 738]],
      ['End of the year', [913, 372, 363, 364, 371, 374, 951]],
      ['Art starter', [964, 1003, 932, 939, 293, 285, 1009, 745]],
      ['Paper for everything', [1, 4, 8, 49, 51, 55, 182, 183, 75, 77]]
    ];
    function packWindow(title, fill) {
      document.getElementById('pack-window')?.remove();
      const from = document.activeElement, box = document.createElement('div'); box.id = 'pack-window'; box.className = 'door-home pack-window'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'pack-title');
      const card = document.createElement('div'); card.className = 'door-home-card pack-card'; const head = document.createElement('h2'); head.id = 'pack-title'; head.textContent = title; card.append(head); box.append(card);
      const close = () => { box.remove(); if (from && from.isConnected) from.focus(); };
      box.addEventListener('keydown', e => {
        e.stopPropagation(); if (e.key === 'Escape') { close(); return; }
        if (e.key === 'Tab') { const all = [...card.querySelectorAll('button, input, select')].filter(x => !x.disabled), edge = e.shiftKey ? all[0] : all[all.length - 1]; if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); } }
      });
      fill(card, close); document.body.append(box); (card.querySelector('input, button') || card).focus();
      return close;
    }
    const packButton = (label, fn, title) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'brass-btn px-3 py-1.5 rounded text-xs'; b.textContent = label; if (title) { b.title = title; b.setAttribute('aria-label', title); } b.addEventListener('click', fn); return b; };

    function openReadyPacks() {
      packWindow('Ready packs', (card, close) => {
        const p = document.createElement('p'); p.textContent = 'Each pack is a set of sheets that go together. Copy one into a folder of your favourites, change what you like, then save the folder as one PDF.'; card.append(p);
        READY_PACKS.forEach(([name, numbers]) => {
          const list = numbers.map(n => TEMPLATES.find(t => t.n === n)).filter(Boolean), row = document.createElement('div'), words = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
          row.className = 'pack-row'; words.className = 'pack-words'; b.textContent = name; s.textContent = I18N.mark(list.map(t => TX(t.name)).join(' • ')); words.append(b, s);
          row.append(words, packButton('Copy it', () => {
            const folder = TX(name), paper = defaultPaper() === 'letter' ? 'Letter' : 'A4', valsOf = tpl => (/^(A4|Letter)$/.test(templateDefaults(tpl).page) ? { page: paper } : {}); FAVS.push(...list.map(t => ({ id: favId(), added: new Date().toISOString(), folder, kind: 'tpl', v: 10, ref: t.id, vals: valsOf(t) }))); saveFavs(); close();
            showToast(TX('The pack is in your favourites, in the folder “{1}”.', folder));
          })); card.append(row);
        });
        const foot = document.createElement('div'); foot.className = 'pack-foot'; foot.append(packButton('Close', close)); card.append(foot);
      });
    }

    // the settings of a favourite sheet, without touching the sheet on screen
    function packItem(f) {
      const tpl = f.kind === 'tpl' && TEMPLATES.find(t => t.id === f.ref); if (!tpl) return { f, tpl: null, on: false };
      const vals = JSON.parse(JSON.stringify(f.vals || {})); if (f.lists) remapListsInVals({ [tpl.id]: vals }, f.lists);
      const P = Object.assign(templateDefaults(tpl), vals); return { f, tpl, P, on: true, all: true, count: pageCount(tpl, P) };
    }
    function packPage(it, i) { // one page, with the notes that were kept with the favourite
      const had = NOTES[it.tpl.id]; if (it.f.notes) NOTES[it.tpl.id] = it.f.notes; else delete NOTES[it.tpl.id];
      try { return paperRecordPage(it.tpl, it.P, i); } finally { if (had) NOTES[it.tpl.id] = had; else delete NOTES[it.tpl.id]; }
    }
    // the pages of a pack: [{ rec, W, H }]. say(n, of) is called as each is made
    async function packPages(items, o, say) {
      const use = items.filter(x => x.tpl && x.on), counts = use.map(x => (x.all ? x.count : 1)), front = [], [W, H] = use.some(x => x.P.page === 'A4') && !use.some(x => x.P.page === 'Letter') ? [210, 297] : [215.9, 279.4], INK = '#1b2a41', rows = 34, extra = (o.cover ? 1 : 0) + (o.contents ? Math.ceil(use.length / rows) : 0), total = counts.reduce((a, b) => a + b, extra);
      const starts = []; counts.reduce((a, b, i) => { starts[i] = a; return a + b; }, extra + 1);
      const sheet = draw => { const rec = new VectorRecorder({}); draw(makePen(rec, 1, { textCol: INK, ink: INK }, false), rec); front.push({ rec, W, H }); };
      const words = (g, s, x, y, size, w, more) => { let k = size; while (k > 3 && pdfTextWidth(s) * k / 1000 * 1.07 > w) k -= 0.2; g.text(s, x, y, Object.assign({ size: k, c: INK, free: true }, more)); };
      if (o.cover) sheet((g, rec) => {
        words(g, I18N.mark(o.title), W / 2, 42, 12, 170, { align: 'center', bold: true }); if (o.line) words(g, I18N.mark(o.line), W / 2, 55, 6, 170, { align: 'center' });
        words(g, I18N.mark(new Date().toLocaleDateString({ fr: 'fr-CA', es: 'es-419' }[I18N.cur] || 'en-CA', { year: 'numeric', month: 'long', day: 'numeric' })), W / 2, H - 17.4, 4.2, 170, { align: 'center' });
        const it = use[0]; if (it) { const [w, h] = pageDims(it.P), k = Math.min(140 / w, (H - 99.4) / h), x = (W - w * k) / 2, y = 68 + (H - 99.4 - h * k) / 2; rec.save(); rec.translate(x, y); rec.scale(k, k); rec.beginPath(); rec.rect(0, 0, w, h); rec.clip(); drawPaperPage(rec, it.tpl, it.P, 0, {}); rec.restore(); g.rect(x, y, w * k, h * k, { c: INK, w: 0.4 }); }
      });
      if (o.contents) for (let from = 0; from < use.length; from += rows) sheet(g => {
        g.text('Contents', 20, 26, { size: 8, bold: true, c: INK });
        use.slice(from, from + rows).forEach((it, i) => { const y = 38 + i * 6.7, name = it.f.name || it.tpl.lang ? I18N.mark(favTitle(it.f).replace(/^\d+\.\s*/, '')) : I18N.mark(TX(it.tpl.name)), at = String(starts[from + i]), wide = Math.min(150, pdfTextWidth(name) * 4.2 / 1000 * 1.07); words(g, name, 20, y, 4.2, 150); g.hline(23 + wide, W - 28, y, { c: '#8a96a8', w: 0.2, dash: [0.6, 1.4] }); g.text(at, W - 20, y, { size: 4.2, align: 'right', c: INK, free: true }); });
      });
      const out = front.slice(); if (say) say(out.length, total);
      for (let i = 0; i < use.length; i++) for (let p = 0; p < counts[i]; p++) { out.push(packPage(use[i], p)); if (say && out.length % 4 === 0) { say(out.length, total); await new Promise(r => setTimeout(r)); } }
      if (o.numbers) out.forEach((pg, i) => { if (o.cover && !i) return; makePen(pg.rec, 1, { textCol: '#444444', ink: '#444444' }, false).text(String(i + 1), pg.W - 7, pg.H - 4.5, { size: 3, align: 'right', c: '#444444', free: true }); });
      return out;
    }
    function openPack(folder) {
      const items = FAVS.filter(f => (f.folder || '') === folder).map(packItem); if (!items.length) return;
      packWindow('Save a pack as one PDF', (card, close) => {
        const list = document.createElement('div'), tell = document.createElement('p'), go = packButton('Save the PDF', save); list.className = 'pack-list'; tell.className = 'pack-tell'; tell.setAttribute('aria-live', 'polite');
        const field = (label, value) => { const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); l.className = 'pack-field'; s.textContent = label; i.type = 'text'; i.className = 'pp-text'; i.value = value; l.append(s, i); card.append(l); return i; };
        const tick = (label, on) => { const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'); l.className = 'pp-check'; i.type = 'checkbox'; i.checked = on; s.textContent = label; l.append(i, s); ticks.append(l); i.addEventListener('change', sum); return i; };
        const title = field('Title', folder || TX('My favourites')), line = field('Line under the title (a class or a name)', ''), ticks = document.createElement('div'); ticks.className = 'pack-ticks'; card.append(ticks);
        const paperBox = document.createElement('label'), paper = document.createElement('select'), paperName = document.createElement('span'); paperBox.className = 'pack-field'; paperName.textContent = 'Paper'; paper.className = 'pp-select'; [['own', 'The paper of each sheet'], ['Letter', 'Letter for all'], ['A4', 'A4 for all']].forEach(([v, s]) => { const opt = document.createElement('option'); opt.value = v; opt.textContent = s; paper.append(opt); });
        paper.addEventListener('change', () => { items.forEach(it => { if (!it.tpl) return; it.own = it.own || it.P.page; if (/^(A4|Letter)$/.test(it.own)) { it.P.page = paper.value === 'own' ? it.own : paper.value; it.count = pageCount(it.tpl, it.P); } }); show(); }); paperBox.append(paperName, paper); card.append(paperBox);
        const cover = tick('Cover page', true), contents = tick('Contents page', true), numbers = tick('Number the pages', true);
        const move = (i, d) => { const j = i + d; if (j < 0 || j >= items.length) return; const it = items.splice(i, 1)[0]; items.splice(j, 0, it); show(); list.children[j].querySelectorAll('button')[d < 0 ? 0 : 1].focus(); };
        let held = null;
        function show() {
          list.innerHTML = '';
          items.forEach((it, i) => {
            const row = document.createElement('div'), on = document.createElement('input'), name = document.createElement('span'), which = document.createElement('select'); row.className = 'pack-item' + (it.tpl ? '' : ' off'); on.type = 'checkbox'; on.checked = it.on; on.disabled = !it.tpl;
            name.className = 'pack-name'; name.textContent = favTitle(it.f); if (favUserNamed(it.f)) name.dataset.notr = ''; on.setAttribute('aria-label', TX('Put it in the pack') + ': ' + favTitle(it.f)); on.addEventListener('change', () => { it.on = on.checked; sum(); });
            if (it.tpl) { [['all', TX('All pages ({1})', it.count)], ['one', TX('First page')]].forEach(([v, s]) => { const opt = document.createElement('option'); opt.value = v; opt.textContent = I18N.mark(s); which.append(opt); }); which.value = it.all ? 'all' : 'one'; which.className = 'pp-select'; which.disabled = it.count < 2; which.setAttribute('aria-label', 'Pages to print'); which.addEventListener('change', () => { it.all = which.value === 'all'; sum(); }); }
            const up = packButton('▲', () => move(i, -1), 'Move it up'), down = packButton('▼', () => move(i, 1), 'Move it down'); up.disabled = !i; down.disabled = i === items.length - 1;
            row.draggable = true; row.addEventListener('dragstart', e => { held = i; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); }); row.addEventListener('dragover', e => { if (held != null) e.preventDefault(); }); row.addEventListener('drop', e => { e.preventDefault(); if (held == null || held === i) return; const x = items.splice(held, 1)[0]; items.splice(i, 0, x); held = null; show(); }); row.addEventListener('dragend', () => { held = null; });
            row.append(on, name); if (it.tpl) row.append(which); else { const why = document.createElement('small'); why.textContent = 'Only sheets can go in a pack for now. Open it and save it on its own.'; row.append(why); } row.append(up, down); list.append(row);
          });
          sum();
        }
        function sum() {
          const use = items.filter(x => x.tpl && x.on), n = use.reduce((a, x) => a + (x.all ? x.count : 1), 0) + (cover.checked ? 1 : 0) + (contents.checked ? Math.ceil(use.length / 34) : 0), sizes = new Set(use.map(x => pageDims(x.P).slice().sort((a, b) => a - b).map(v => v.toFixed(0)).join('x')));
          const say = [use.length ? TX('{1} pages in all.', n) : TX('Choose at least one sheet.')]; if (sizes.size > 1) say.push(TX('This pack has {1} paper sizes. Print each size on its own paper.', sizes.size)); if (n > 200) say.push(TX('That is a long file: it may take a minute to make.'));
          tell.textContent = I18N.mark(say.join(' ')); go.disabled = !use.length;
        }
        async function save() {
          go.disabled = true;
          try {
            const pages = await packPages(items, { title: title.value.trim() || TX('My favourites'), line: line.value.trim(), cover: cover.checked, contents: contents.checked, numbers: numbers.checked }, (n, of) => { tell.textContent = I18N.mark(TX('Making page {1} of {2}…', n, of)); });
            const name = title.value.trim() || 'pack', { blob, count } = await pagesToPDFBlob(pages, { title: name, params: '' }); triggerBlobDownload(blob, `pack-${name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'favourites'}.pdf`);
            close(); showToast(TX('Saved the pack “{1}”: {2} pages, at true size.', name, count));
          } catch (e) { console.error(e); tell.textContent = I18N.mark(TX('The pack could not be made: {1}', e.message)); go.disabled = false; }
        }
        card.append(list, tell); const foot = document.createElement('div'); foot.className = 'pack-foot'; foot.append(packButton('Cancel', close), go); card.append(foot); show();
      });
    }
