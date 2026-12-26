    /**
     * ============================================================================
     * BRAILLE FILES (stage 3): print PDF, BRF, PEF and tactile graphics PDF / SVG,
     * chosen in one dialog that explains each format in plain words.
     * BRF: North American Braille ASCII, lines ending CR LF, a form feed after
     * each page. PEF: the DAISY Portable Embosser Format (XML, Unicode braille).
     * Both are written by the app itself from the sheet's lines of cells.
     * ============================================================================
     */
    const BRF_ASCII = " A1B'K2L@CIF/MSP\"E3H9O6R^DJG>NTQ,*5<-U8V.%[$+X!&;:4\\0Z7(_?W]#Y)=";
    const BRAILLE_FORMATS = [
      ['print', 'Print PDF', 'For sighted readers. Prints on any normal printer and shows the braille as drawn dots.'],
      ['brf', 'BRF (Braille Ready Format)', 'For braille embossers and braille displays. A text file each braille machine turns into raised dots. Choose this to emboss text worksheets.'],
      ['pef', 'PEF (Portable Embosser Format)', 'For braille embossers that use the international format. Like BRF, but it also keeps the page layout.'],
      ['tactile', 'Tactile graphics PDF / SVG', 'For raised pictures, lines and grids. Print on swell paper and run it through a heater, or send it to an embosser that can print graphics.'],
    ];

    // Lines of cells for a sheet, laid out cols × rows: { title, cols, rows, pages: [[cells per line]] } or null for picture-only sheets
    function brailleModel(tpl, P, cols, rows, grade) {
      const P2 = Object.assign({}, P, { tCols: cols, tRows: rows, __emb: true, tSize: 'standard', tPageNum: true, grade: grade || P.grade || 'g1' });
      if (tpl.braille) return tpl.braille(P2);
      if (tpl.cat !== 'Braille' || tpl.tactileOnly) return null;
      let words = null;
      if (tpl.params.some(p => p.k === 'brSrc')) words = brItems(P2);
      else if (tpl.id === 'braille-alphabet') words = brChartItems(P2).map(it => ({ print: it[0], cells: it[1] }));
      else if (tpl.id === 'braille-contractions') words = brContrRows(P2).filter(r => r.e).flatMap(r => [{ print: r.e[0], cells: [brMask(r.e[1])] }, { print: r.e[2], cells: brTranslate(r.e[2], true)[0].cells }, { br: true }]);
      else if (tpl.id === 'braille-checklist') words = brCheckRows(P2).filter(r => r.e).flatMap(r => [{ print: r.e[0], cells: r.e[1] }, { br: true }]);
      else if (tpl.id === 'braille-cell') words = 'abcdefghij'.split('').map(l => ({ print: l, cells: [BR_LET[l]] }));
      if (!words) return null;
      const title = (P.heading && P.heading.trim()) || brSay(P2, tpl.name).replace(/\s*\(.*\)$/, '');
      const pages = tacPages(P2, title, tacWrap(words, cols), null);
      return { title, cols, rows, pages: tacBraillePages(P2, pages) };
    }
    function brfText(model) {
      return model.pages.map(pg => pg.map(line => line.map(m => BRF_ASCII[m & 63]).join('').replace(/ +$/, '')).join('\r\n') + '\r\n\f').join('');
    }
    function pefText(model) {
      const id = 'atelier-' + Date.now().toString(36), date = new Date().toISOString().slice(0, 10);
      const pages = model.pages.map(pg => '        <page>\n' + pg.map(line => line.length && line.some(m => m) ? `          <row>${line.map(brUni).join('').replace(/⠀+$/, '')}</row>` : '          <row/>').join('\n') + '\n        </page>').join('\n');
      return `<?xml version="1.0" encoding="UTF-8"?>\n<pef version="2008-1" xmlns="http://www.daisy.org/ns/2008/pef">\n  <head>\n    <meta xmlns:dc="http://purl.org/dc/elements/1.1/">\n      <dc:format>application/x-pef+xml</dc:format>\n      <dc:identifier>${id}</dc:identifier>\n      <dc:title>${escapeXML(model.title)}</dc:title>\n      <dc:date>${date}</dc:date>\n      <dc:creator>Guy's Atelier ${APP_VERSION}</dc:creator>\n    </meta>\n  </head>\n  <body>\n    <volume cols="${model.cols}" rows="${model.rows}" rowgap="0" duplex="false">\n      <section>\n${pages}\n      </section>\n    </volume>\n  </body>\n</pef>\n`;
    }
    // tactile: black only, real-size dots, no grey empty-dot rings
    function tactileParams(tpl, P) {
      return Object.assign({}, P, { mono: true, fillPaper: false }, tpl.cat === 'Braille' ? { brScale: 1, brEmpty: false } : {});
    }

    function openBrailleDialog() {
      if (state.mode !== 'paper') { showToast('Open a sheet from the library first.'); return; }
      const tpl = currentTemplate(), P = getPaperParams(tpl);
      document.getElementById('braille-dialog')?.remove();
      const hasText = !!brailleModel(tpl, P, 40, 25);
      const ov = document.createElement('div');
      ov.id = 'braille-dialog';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Save braille files');
      ov.style.cssText = 'position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center';
      const box = document.createElement('div');
      box.className = 'bg-stone-950 border border-amber-500/50 rounded-lg p-4 text-amber-100 text-sm';
      box.style.cssText = 'width:min(560px,94vw);max-height:90vh;overflow:auto';
      const radios = BRAILLE_FORMATS.map(([k, name], i) => {
        const off = (k === 'brf' || k === 'pef') && !hasText;
        return `<label class="flex items-start gap-2 py-1 ${off ? 'opacity-40' : ''}"><input type="radio" name="brfmt" value="${k}"${off ? ' disabled' : ''}${i === (hasText ? 1 : 0) ? ' checked' : ''}> <span><b>${escapeXML(name)}</b></span></label>`;
      }).join('');
      box.innerHTML = `
        <div class="font-display text-amber-200 text-base mb-1">Save braille files</div>
        <div class="text-xs text-amber-100/70 mb-2">No. ${tpl.n}: ${escapeXML(tpl.name)}</div>
        <div>${radios}</div>
        <div id="brfmt-desc" class="text-xs bg-amber-950/40 border border-amber-500/30 rounded p-2 my-2"></div>
        ${hasText ? '' : '<div class="text-xs text-amber-300/80 mb-2">This sheet is a picture (lines, shapes, grids or cells drawn for touch). BRF and PEF hold braille text only, so raise it with the tactile graphics PDF or SVG.</div>'}
        <div id="brfmt-opts-text" class="space-y-1.5 text-xs">
          <div class="text-amber-100/80">${escapeXML(TX(brLangOf(P) === 'fr' ? 'French braille' : brLangOf(P) === 'es' ? 'Spanish braille' : 'English braille'))}</div>
          <label class="${brLangOf(P) === 'en' ? 'flex' : 'hidden'} items-center gap-2">Braille code
            <select id="br-x-grade" class="pp-select" style="width:auto"><option value="g1">UEB grade 1 (every letter spelled out)</option><option value="g2">UEB grade 2 (with contractions)</option></select></label>
          <label class="flex items-center gap-2">Cells per line <input id="br-x-cols" type="number" class="num-box" min="10" max="44" value="40"> Lines per page <input id="br-x-rows" type="number" class="num-box" min="5" max="30" value="25"></label>
          <div class="text-amber-100/60">40 cells × 25 lines suits most embossers on 11 × 11.5 inch braille paper. Layout follows BANA (braille page number at the bottom right).</div>
          <div class="text-amber-100/60">${brLangOf(P) === 'en' ? 'The built-in grade 2 covers the common contractions; check long texts with braille translation software.' : 'A BRF file holds the same dots in every language: only its letters look strange when you open it as text.'}</div>
        </div>
        <div id="brfmt-opts-tac" class="space-y-1 text-xs">
          <label class="flex items-center gap-2"><input type="radio" name="brtac" value="pdf" checked> PDF, every page</label>
          <label class="flex items-center gap-2"><input type="radio" name="brtac" value="svg"> SVG, this page</label>
          <div class="text-amber-100/60">Black only, braille at real size (NLS Specification 800 dots), no grey guide dots. Print at 100% (actual size).</div>
        </div>
        <div class="flex justify-end gap-2 mt-3">
          <button id="br-x-cancel" class="brass-btn px-3 py-1 rounded text-xs font-mono-tech">Cancel</button>
          <button id="br-x-save" class="brass-btn px-3 py-1 rounded text-xs font-mono-tech border-amber-300/60">Save</button>
        </div>`;
      ov.appendChild(box); document.body.appendChild(ov);
      const $ = id => box.querySelector('#' + id);
      $('br-x-grade').value = P.grade === 'g2' ? 'g2' : 'g1';
      const fmt = () => (box.querySelector('input[name=brfmt]:checked') || {}).value;
      const show = () => {
        const f = fmt(), d = BRAILLE_FORMATS.find(x => x[0] === f);
        $('brfmt-desc').textContent = d ? d[2] : '';
        $('brfmt-opts-text').style.display = f === 'brf' || f === 'pef' ? '' : 'none';
        $('brfmt-opts-tac').style.display = f === 'tactile' ? '' : 'none';
      };
      box.querySelectorAll('input[name=brfmt]').forEach(r => r.addEventListener('change', show));
      show();
      const close = () => { ov.remove(); document.removeEventListener('keydown', esc); };
      const esc = e => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', esc);
      ov.addEventListener('click', e => { if (e.target === ov) close(); });
      $('br-x-cancel').addEventListener('click', close);
      $('br-x-save').addEventListener('click', async () => {
        try {
          const f = fmt(), meta = paperExportMeta(tpl, P);
          if (f === 'print') { close(); await paperExportPDF('pdf'); return; }
          if (f === 'tactile') {
            const T = tactileParams(tpl, P), tac = (box.querySelector('input[name=brtac]:checked') || {}).value;
            close();
            // V8.1: notes stay out of tactile copies (on swell paper a highlighter would rise as one block)
            const keepNotes = NOTE_UI.inSaves; NOTE_UI.inSaves = false;
            let p = null, list = null;
            try { if (tac === 'svg') p = paperRecordPage(tpl, T, Math.min(state.paper.pageIdx, pageCount(tpl, T) - 1)); else list = paperPageList(tpl, T, true, false); }
            finally { NOTE_UI.inSaves = keepNotes; }
            if (tac === 'svg') {
              triggerBlobDownload(new Blob([svgDocument(p.rec.ops, p.W, p.H, 1, meta)], { type: 'image/svg+xml' }), `${meta.slug}-tactile.svg`);
              showToast('Saved tactile SVG at true size: print on swell paper at 100% and heat.');
            } else {
              const { blob, count } = await pagesToPDFBlob(list, meta);
              triggerBlobDownload(blob, `${meta.slug}-tactile.pdf`);
              showToast(`Saved tactile PDF: ${count} page${count > 1 ? 's' : ''}, black only, true size. Print on swell paper at 100% and heat.`);
            }
            return;
          }
          const cols = Math.max(10, Math.min(44, Math.round(+$('br-x-cols').value || 40))), rows = Math.max(5, Math.min(30, Math.round(+$('br-x-rows').value || 25)));
          const model = brailleModel(tpl, P, cols, rows, $('br-x-grade').value);
          if (!model) { showToast('This sheet has no braille text; use the tactile graphics PDF or SVG.'); return; }
          close();
          if (f === 'brf') triggerBlobDownload(new Blob([brfText(model)], { type: 'text/plain' }), `${meta.slug}.brf`);
          else triggerBlobDownload(new Blob([pefText(model)], { type: 'application/x-pef+xml' }), `${meta.slug}.pef`);
          showToast(`Saved ${f.toUpperCase()}: ${model.pages.length} braille page${model.pages.length > 1 ? 's' : ''}, ${cols} cells × ${rows} lines.`);
        } catch (err) { console.error(err); showToast('Braille export failed: ' + err.message); }
      });
      setTimeout(() => (box.querySelector('input[name=brfmt]:checked') || box).focus(), 0);
    }
    document.getElementById('btn-braille')?.addEventListener('click', openBrailleDialog);
