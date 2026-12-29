    /**
     * OUTPUT: everything that takes a page out of the app, behind one button.
     * V12.1 (Dave, 28 December 2026: "have the output options under a separate output button distinct from the other menu items that when you hover over it
     * shows you the options you have for current templates. clicking on the button ... opens a window ... on top of the current template window like a print
     * dialogue box"): pointing at the button shows what works with the page that is open; a click opens a window that stays until it is closed.
     * What cannot work with the page is not in the short menu; the window says why (Dave, 27 December 2026: "indicate as such by greying them out").
     */
    const OUTPUTS = (() => {
      const paper = () => state.mode === 'paper', plate = () => state.mode === 'guided' || state.mode === 'practice';
      const stepsNow = () => { try { return getActiveExportContext().steps.length; } catch (e) { return 0; } };
      const by = id => document.getElementById(id);
      // for each button: why it cannot be used now, or nothing
      const WHY = {
        'btn-export-lesson-pdf': () => (!paper() && !stepsNow() ? 'This drawing has no lesson with steps.' : ''),
        'btn-step-sheets': () => (plate() ? '' : 'Step sheets are made from the plate lessons: open a plate first.'),
        'btn-colouring': () => (plate() ? '' : 'Colouring pages are made from the plates: open a plate first.'),
        'btn-make': () => (paper() && !p3dThing() ? 'This sheet cannot be made as a 3D object. Make works with plates, generators and sheets that can be printed in 3D.' : ''),
        'btn-braille': () => (paper() ? '' : 'Braille files are made from the sheets of the library: open a sheet first.')
      };
      // [button, part of the window, name, what it is for, and the same two for a sheet when they differ there ('' = not on a sheet)]
      const LIST = [
        ['btn-print', 'main', 'Print…', 'Print it on your own printer, at true size.'],
        ['btn-export-pattern-pdf', 'main', 'Save PDF', 'This drawing on one page, at true size, with its name and settings.', 'Save PDF', 'The pages in one file, at true size, to print later or to share.'],
        ['btn-export-png', 'save', 'Save PNG', 'A picture at 300 dots per inch, for a document or a slide.', 'Save PNG', 'The page you see as a picture, for a document or a slide.'],
        ['btn-export-svg', 'save', 'Save SVG', 'Lines that stay sharp at any size, for Inkscape and other drawing programs.', 'Save SVG', 'The page you see as lines that stay sharp at any size, for Inkscape and other drawing programs.'],
        ['btn-export-ai', 'save', 'Save AI', 'For Adobe Illustrator. Every line can be changed.'],
        ['btn-export-dxf', 'save', 'Save DXF', 'For CAD programs, laser cutters and cutting machines, in millimetres.'],
        ['btn-export-lesson-pdf', 'save', 'Lesson PDF', 'Every step of the lesson, one on each page.', 'Booklet PDF', 'The first page of every sheet in this group of the library.'],
        ['btn-worksheet', 'make', 'Tracing sheet', 'The drawing in light grey, to trace over.', ''],
        ['btn-step-sheets', 'make', 'Step sheets', 'The lesson as a workbook: numbered steps with their instructions, six to a page.'],
        ['btn-colouring', 'make', 'Colouring pages', 'Only the lines of the pattern, to colour.'],
        ['btn-make', 'make', 'Make…', 'Make a real thing from it, such as a 3D print or a tile that repeats.', 'Make…', 'Print what is on this sheet in 3D.'],
        ['btn-braille', 'make', 'Braille files', 'For embossers and braille displays, or raised pictures on swell paper.'],
        ['btn-share', 'share', 'Share link', 'A link and a QR code that open this page with these settings.']
      ];
      // what each one is called and does with the page that is open; nothing when it has no use there
      function said(row) { const [, , name, about, there, thereAbout] = row; if (!paper() || there === undefined) return [name, about]; return there ? [there, thereAbout] : null; }
      const pageName = () => (paper() ? currentTemplate().name : getActiveExportContext().title);
      const word = () => (I18N.lang === 'en' ? 'Output' : TX('Export'));

      /* ---------------- the button and its short menu ---------------- */
      let last = '';
      function sync() {
        if (typeof document === 'undefined' || !document.getElementById) return;
        const key = [state.mode, paper() ? currentTemplate().id : state.mode === 'generators' ? state.generators.activeId : state.patternIndex, state.perspective && state.perspective.lessonIndex, I18N.menu].join('|'); if (key === last) return; last = key;
        LIST.forEach(row => {
          const btn = by(row[0]); if (!btn || !btn.setAttribute) return;
          const words = said(row), why = WHY[row[0]] ? WHY[row[0]]() : '';
          btn.hidden = !words || !!why; if (why) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
          if (!words) return; if (btn.textContent.trim() !== TX(words[0])) btn.textContent = TX(words[0]); btn.title = TX(why || words[1]);
        });
        const label = by('out-word'); if (label) label.textContent = word();
        const name = by('out-name'); if (name) { try { name.textContent = TX(pageName()); } catch (e) { name.textContent = ''; } }
      }
      let timer = 0;
      const isUp = () => { const menu = by('out-menu'); return !!menu && !menu.classList.contains('hidden'); };
      function menu(on) { clearTimeout(timer); const box = by('out-menu'); if (!box) return; if (on) { last = ''; sync(); } box.classList.toggle('hidden', !on); }
      function start() {
        const wrap = by('out-wrap'), btn = by('out-btn'), box = by('out-menu'); last = ''; sync(); if (!wrap || !btn || !box || !wrap.addEventListener) return;
        // a mouse or a pen opens the short menu by pointing; a finger opens the window at once
        wrap.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; clearTimeout(timer); timer = setTimeout(() => menu(true), 120); });
        wrap.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; clearTimeout(timer); timer = setTimeout(() => menu(false), 300); });
        btn.addEventListener('click', () => { menu(false); open(); });
        // the arrow down opens it for the keyboard; the arrows go through it
        // i18n-skip-start
        wrap.addEventListener('keydown', e => {
          const all = [...box.querySelectorAll('button')].filter(one => !one.hidden), at = all.indexOf(document.activeElement);
          if (e.key === 'Escape' && isUp()) { e.stopPropagation(); menu(false); btn.focus(); return; }
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
          e.preventDefault(); e.stopPropagation(); if (!isUp()) { menu(true); box.querySelector('button:not([hidden])')?.focus(); return; }
          all[(at + (e.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]?.focus();
        });
        // i18n-skip-end
        wrap.addEventListener('focusout', e => { if (isUp() && e.relatedTarget && !wrap.contains(e.relatedTarget)) menu(false); });
        box.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) menu(false); });
        by('btn-print')?.addEventListener('click', () => print(false));
      }

      /* ---------------- printing: the pages as sharp lines, each at its true size ---------------- */
      function printPages(one) {
        if (paper()) { const tpl = currentTemplate(); return paperPageList(tpl, getPaperParams(tpl), !one, true).map(page => [page.rec.ops, page.W, page.H, 1]); }
        const ppm = state.pxPerMM; return pagesForExport(getActiveExportContext(), false, {}).map(page => [page.rec.ops, page.wPx / ppm, page.hPx / ppm, ppm]);
      }
      function clearPrint() { const area = by('print-area'); if (area) area.innerHTML = ''; document.body.classList.remove('out-print'); }
      function layPrint(one) {
        const area = by('print-area'), sizes = [], pages = printPages(one), mm = value => value.toFixed(2) + 'mm';
        // i18n-skip-start
        const html = pages.map(([ops, wide, high, unit], at) => {
          const size = mm(wide) + ' ' + mm(high); if (!sizes.includes(size)) sizes.push(size);
          return `<div class="out-sheet" style="page:out${sizes.indexOf(size)};width:${mm(wide)};height:${mm(high - 0.3)}"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${mm(wide)}" height="${mm(high)}" viewBox="0 0 ${(wide * unit).toFixed(2)} ${(high * unit).toFixed(2)}">${opsToSVGBody(ops, 'out' + at + '-')}</svg></div>`;
        });
        area.innerHTML = `<style>@page { margin: 0; size: ${sizes[0]}; } ${sizes.map((size, at) => `@page out${at} { margin: 0; size: ${size}; }`).join(' ')}</style>` + html.join('');
        // i18n-skip-end
        area.dataset.notr = ''; document.body.classList.add('out-print'); return pages.length;
      }
      function print(one) {
        if (!by('print-area') || typeof window.print !== 'function') return;
        showToast('Getting the pages ready to print…');
        setTimeout(() => {
          try { layPrint(one); } catch (err) { console.error(err); clearPrint(); showToast(TX('Export failed: ') + err.message); return; }
          window.addEventListener('afterprint', () => setTimeout(clearPrint, 800), { once: true });
          setTimeout(() => window.print(), by('print-area').querySelector('image') ? 500 : 120);   // pictures need a moment
        }, 30);
      }

      /* ---------------- the window over the page ---------------- */
      const el = (tag, cls, words) => { const node = document.createElement(tag); if (cls) node.className = cls; if (words) node.textContent = words; if (tag === 'button') node.type = 'button'; return node; };
      function drawPreview(canvas) {
        const sharp = Math.min(2, window.devicePixelRatio || 1), tpl = paper() ? currentTemplate() : null, P = tpl && getPaperParams(tpl), [wide, high] = tpl ? pageDims(P) : [state.viewW, state.viewH];
        const scale = Math.min(300 / wide, 390 / high), c = canvas.getContext('2d');
        canvas.width = Math.round(wide * scale * sharp); canvas.height = Math.round(high * scale * sharp); canvas.style.width = Math.round(wide * scale) + 'px';
        c.setTransform(scale * sharp, 0, 0, scale * sharp, 0, 0); c.fillStyle = tpl ? '#ffffff' : PARCHMENT; c.fillRect(0, 0, wide, high);
        if (tpl) { const at = Math.min(state.paper.pageIdx, pageCount(tpl, P) - 1); drawPaperPage(c, tpl, P, at, {}); notesIntoSave(c, tpl.id, at); } else drawScene(c, wide, high, { forExport: true });
      }
      function open() {
        if (document.querySelector('[data-dialog="output"]')) return null;
        last = ''; sync();
        return atelierDialog(word(), body => {
          const tpl = paper() ? currentTemplate() : null, count = tpl ? pageCount(tpl, getPaperParams(tpl)) : 1; let one = false;
          const win = el('div', 'out-win'), view = el('div', 'out-view'), side = el('div', 'out-side'), canvas = el('canvas'); body.append(win); win.append(view, side);
          canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', TX('The page as it comes out'));
          const name = el('p', 'out-title', TX(pageName())); if (tpl && tpl.lang) name.dataset.notr = ''; view.append(canvas, name);
          const show = () => { try { drawPreview(canvas); } catch (err) { console.error(err); } };
          const act = id => { if (id === 'btn-print') return print(one); if (id === 'btn-export-pattern-pdf' && tpl && one) return paperExportPDF('pdf', true); by(id)?.click(); };

          if (count > 1) {
            const turn = el('div', 'out-turn'), back = el('button', 'brass-btn', '‹'), next = el('button', 'brass-btn', '›'), where = el('span'), only = el('span');
            back.setAttribute('aria-label', TX('The page before')); next.setAttribute('aria-label', TX('The next page'));
            const tell = () => { const at = Math.min(state.paper.pageIdx, count - 1); where.textContent = TX('Page {1} of {2}', at + 1, count); only.textContent = TX('Only page {1}', at + 1); back.disabled = at === 0; next.disabled = at === count - 1; };
            [[back, -1], [next, 1]].forEach(([btn, step]) => btn.addEventListener('click', () => { paperPage(step); tell(); show(); }));
            turn.append(back, where, next); view.append(turn);
            const pick = el('div', 'out-pick'); pick.setAttribute('role', 'radiogroup'); pick.setAttribute('aria-label', TX('Pages to print or save as PDF'));
            [[false, el('span', '', TX('All {1} pages', count))], [true, only]].forEach(([value, words]) => { const line = el('label'), dot = el('input'); dot.type = 'radio'; dot.name = 'out-pages'; dot.checked = value === one; dot.addEventListener('change', () => { one = value; }); line.append(dot, words); pick.append(line); });
            side.append(pick); tell();
          }

          const rows = LIST.map(row => ({ id: row[0], part: row[1], words: said(row), why: WHY[row[0]] ? WHY[row[0]]() : '' })).filter(row => row.words);
          const line = row => { const btn = el('button', 'brass-btn out-row' + (row.part === 'main' ? ' out-main' : '')); btn.dataset.out = row.id; btn.append(el('strong', '', TX(row.words[0])), el('span', '', TX(row.words[1]))); btn.addEventListener('click', () => act(row.id)); return btn; };
          [['main', ''], ['save', 'Other files'], ['make', 'Make something with it'], ['share', 'Share']].forEach(([part, title]) => {
            const list = rows.filter(row => row.part === part && !row.why); if (!list.length) return;
            if (title) side.append(el('h3', 'out-head', TX(title))); const grid = el('div', 'out-grid' + (part === 'main' ? ' out-first' : '')); grid.append(...list.map(line)); side.append(grid);
          });
          const not = rows.filter(row => row.why);
          if (not.length) { const more = el('details', 'out-not'); more.append(el('summary', '', TX('Not for this page ({1})', not.length)), ...not.map(row => { const p = el('p'); p.append(el('strong', '', TX(row.words[0])), ' ', TX(row.why)); return p; })); side.append(more); }
          show();
        }, 58, { name: 'output', stay: true, after: () => by('out-btn')?.focus(), first: '.out-main' });
      }
      return { sync, start, open, menu, print, layPrint, clearPrint, WHY, LIST };
    })();
