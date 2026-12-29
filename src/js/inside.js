    /**
     * V12.0: what is on a card and what is inside it (Dave, 28 December 2026: "Also add a thumbnail of each template to the menus", "I find that for many of the
     * templates, I've no idea that there are 1 or are 50 different templates contained within"). Every card has a small picture of its page (THUMBS, drawn by
     * tools/make-thumbs.js, put in by the build: key → [the picture, pages]) and says how many pages or designs it holds. A card with several designs opens on small
     * pictures of them; those are drawn here, one at a time, only for what is in sight.
     */
    // i18n-skip-start
    // number: setting: what its choices are. The settings that change what is on the page, not how it looks; checked by tools/test.js --only=library
    const INSIDE = new Map(`968:topic:topics 1033:first:activities 948:solid:shapes 407:mSheet:sheets 408:mKind:kinds 409:mTool:kinds 480:uSheet:sheets 481:uKind:kinds 482:uTool:kinds 435:sgKind:graphs 426:pbShapes:shapes
      1004:topic:topics 163:op:kinds 328:fcOp:kinds 432:tdKind:kinds 1011:kind:kinds 413:tShape:shapes 938:topic:pictures 963:topic:pictures 925:which:pictures 999:kind:codes 920:letter:letters 994:kind:kinds
      1005:passage:texts 991:source:texts 984:topic:topics 967:kind:kinds 76:layout:layouts 376:form:poems 966:mask:masks 990:script:plays 1820:letter:stories 388:view:maps 389:country:maps 299:proj:maps 404:view:maps
      405:view:maps 494:clLang:languages 495:glLang:languages 496:gwWhat:phrases 1015:topic:topics 974:topic:stories 1047:topic:topics 1048:area:topics 372:start:designs 912:bank:topics 940:pattern:designs 306:layout:layouts
      440:mat:kinds 455:deKind:kinds 1044:show:kinds 1045:kind:kinds 1046:aim:kinds 1669:ready:forms 1765:which:flags 1766:which:flags 1767:which:flags 1768:which:flags 1769:which:flags 945:kind:instruments
      1690:which:songs 997:kind:scales 224:instr:instruments 1700:trip:lists 935:sport:sports 465:rsRecipe:recipes 1026:routine:routines 1031:game:games 264:board:games 140:game:games 141:kind:games 263:pgKind:games
      279:die:shapes 403:dtShape:pictures 510:lgTheme:topics 511:sdLevel:levels 916:theme:topics 1752:theme:topics 282:view:views 286:view:views 288:start:faces 923:who:artists 942:shape:shapes
      419:stShape:shapes 186:comp:layouts 956:figure:shapes 795:afFlag:flags 1760:stShape:shapes 950:pattern:designs 951:picture:pictures 981:picture:pictures 230:sPat:designs 611:csMotif:pictures 962:item:kinds
      231:eShape:shapes 607:example:designs 145:pattern:designs 243:osKind:designs 242:bPat:designs 103:cut:shapes 651:bkBond:designs 184:tiling:designs 697:hyPQ:designs 276:plat:shapes 277:arch:shapes 398:snShape:shapes
      63:drill:kinds 750:lvKind:pictures 701:clShape:shapes 693:frC:designs 1154:region:lists 1705:place:lists 1721:animal:kinds 1726:animal:kinds 406:form:kinds 498:sbList1:wordlists
      160:list:wordlists 161:list:wordlists 162:list:wordlists 313:list:wordlists 314:list:wordlists 315:list:wordlists 316:list:wordlists 317:list:wordlists 318:list:wordlists 319:list:wordlists 320:list:wordlists
      321:list:wordlists 322:list:wordlists 323:list:wordlists 335:list:wordlists 336:list:wordlists 337:list:wordlists 338:list:wordlists 339:list:wordlists 166:list:wordlists 167:list:wordlists 168:list:wordlists
      169:list:wordlists 171:list:wordlists 177:list:wordlists 1671:list:wordlists 1840:gpPat:designs`.split(/\s+/).map(row => { const [number, key, noun] = row.split(':'); return [number, [key, noun]]; }));
    // what else a choice needs to show: { page: the page that shows it, set: other settings }
    const INSIDE_MORE = { 920: { page: 2 }, 1047: { page: 1 }, 1026: { page: 2 }, 1154: { page: 1 }, 925: { page: 3 }, 950: { page: 1 }, 498: { page: 1 }, 1760: { set: () => ({ stFrom: 'shape' }) },
      335: { set: () => ({ cwSource: 'list' }) }, 1033: { set: value => ({ which: String(value) }) },
      // one flag by itself is as large as the page
      ...Object.fromEntries([1765, 1766, 1767, 1768, 1769].map(number => [number, { set: value => (value === 'all' ? {} : { each: '1' }) }])),
      // a passage belongs to a level: the passages of a level follow each other, and the level itself picks its first one
      1005: { set: (value, tpl) => { const p = tpl.params.find(one => one.k === 'level'); let best = null; p.options.forEach(([level]) => { const first = +(p.fills(level, templateDefaults(tpl)).passage ?? templateDefaults(tpl).passage); if (first <= +value && (!best || first > best.first)) best = { first, level }; }); return { level: best.level }; } } };
    const insideSets = (tpl, p, value, P) => Object.assign({}, p.fills ? p.fills(value, P) : null, INSIDE_MORE[tpl.n] && INSIDE_MORE[tpl.n].set ? INSIDE_MORE[tpl.n].set(value, tpl) : null), insidePage = tpl => (INSIDE_MORE[tpl.n] || {}).page || 0;
    // choices that are not a design of their own: all of them, none, my own
    const NOT_ONE = /^(all\b(?! about)|none\b|no picture|my own|any\b|random\b|custom\b|a mix(ture)?\b|one of each|mixed$|write my own|blank:|the rules typed|surprise$|use the size|a different one|everything|a row of each)/i;
    const insideOf = it => {
      if (it.bundle || it.type !== 'sheet') return null;
      const found = INSIDE.get(it.copyOf ? it.copyOf.key : it.key), p = found && it.src.params.find(one => one.k === found[0]);
      return p && Array.isArray(p.options) ? { p, noun: found[1], options: p.options, count: p.options.filter(one => !NOT_ONE.test(one[1])).length } : null;
    };
    // i18n-skip-end
    const NOUNS = { topics: '{1} topics inside', activities: '{1} activities inside', shapes: '{1} shapes inside', sheets: '{1} sheets inside', kinds: '{1} kinds inside', graphs: '{1} graphs inside', pictures: '{1} pictures inside', codes: '{1} codes inside',
      letters: '{1} letters inside', texts: '{1} texts inside', layouts: '{1} layouts inside', poems: '{1} poems inside', masks: '{1} masks inside', plays: '{1} plays inside', stories: '{1} stories inside', maps: '{1} maps inside', languages: '{1} languages inside',
      phrases: '{1} phrases inside', designs: '{1} designs inside', forms: '{1} forms inside', flags: '{1} flags inside', instruments: '{1} instruments inside', songs: '{1} songs inside', scales: '{1} scales inside', lists: '{1} lists inside', sports: '{1} sports inside',
      recipes: '{1} recipes inside', routines: '{1} routines inside', games: '{1} games inside', levels: '{1} levels inside', views: '{1} views inside', faces: '{1} faces inside', artists: '{1} artists inside', wordlists: '{1} word lists inside' };
    const BUNDLE_NAMES = [['words-full-', 'Full list'], ['words-', 'School list'], ['poster-', 'Poster']];
    const partName = it => TX(BUNDLE_NAMES.find(([start]) => it.src.id.startsWith(start))[1]);

    // the small picture of an item, and the line that says what it holds
    const thumbOf = it => THUMBS[it.key] || (it.copyOf && THUMBS[it.copyOf.key]) || null;
    function thumbBox(it) {
      const box = libEl('span', 'tpl-pic'), kept = thumbOf(it.bundle ? it.bundle[it.bundle.length - 1] : it);
      box.setAttribute('aria-hidden', 'true');
      if (kept) { const img = document.createElement('img'); img.loading = 'lazy'; img.decoding = 'async'; img.alt = ''; img.src = 'data:image/webp;base64,' + kept[0]; box.append(img); }
      return box;
    }
    function holdsLine(it) {
      if (it.bundle) return libEl('div', 'tpl-in' + ' more', `${TX('{1} inside', it.bundle.length)}: ${it.bundle.map(partName).join(', ')}`);
      const inside = insideOf(it), pages = (thumbOf(it) || [])[1];
      if (inside) return libEl('div', 'tpl-in' + ' more', TX(NOUNS[inside.noun], inside.count));
      if (pages) return libEl('div', 'tpl-in', pages === 1 ? TX('1 page') : TX('{1} pages', pages));
      return libEl('div', 'tpl-in', it.src.steps ? TX('{1} steps', it.src.steps.length) : 'Make your own');
    }

    /* ---------- the page with what is inside a card ---------- */
    let insideFind = '', insideWatch = null, insideBusy = false;
    const insideQueue = [], insideKept = new Map();
    const insideNow = () => { const it = state.lib.inside && LIB.byKey.get(state.lib.inside); return it && !libQuery().q && (it.bundle || insideOf(it)) ? it : null; };
    function openInside(it) {
      LIB_UI.open = true; insideFind = '';
      document.getElementById('lib-page')?.classList.remove('hidden'); document.getElementById('catalog-sidebar')?.classList.add('-translate-x-full');
      libGo({ group: (libPlace(it) || it.group).name, inside: it.key });
    }
    // the first page with one setting changed, drawn when it comes into sight
    function drawInside(canvas, tpl, p, value) {
      const name = [tpl.id, p.k, value, I18N.cur].join('|');
      let kept = insideKept.get(name);
      if (!kept) {
        const P = Object.assign(templateDefaults(tpl), { [p.k]: value }); Object.assign(P, insideSets(tpl, p, value, P));
        const [W, H] = pageDims(P), k = Math.min(200 / W, 260 / H);
        kept = document.createElement('canvas'); kept.width = Math.round(W * k); kept.height = Math.round(H * k);
        const pen = kept.getContext('2d'); pen.fillStyle = '#fff'; pen.fillRect(0, 0, kept.width, kept.height); pen.scale(k, k);
        drawPaperPage(pen, tpl, P, Math.min(insidePage(tpl), pageCount(tpl, P) - 1), { k, screen: true });
        if (insideKept.size > 400) insideKept.delete(insideKept.keys().next().value);
        insideKept.set(name, kept);
      }
      canvas.width = kept.width; canvas.height = kept.height; canvas.getContext('2d').drawImage(kept, 0, 0);
      return kept;
    }
    function insideNext() {
      const job = insideQueue.shift(); insideBusy = !!job; if (!job) return;
      setTimeout(() => { try { if (job.canvas.isConnected) drawInside(job.canvas, job.tpl, job.p, job.value); } catch (fault) { console.error(fault); } insideNext(); }, 0);
    }
    function insideBox(it) {
      const box = libEl('div', 'inside-box'), grid = libEl('div', 'inside-grid'), head = libEl('div', 'inside-head'), title = libEl('h3', 'inside-name', cardName(it)), tpl = it.src;
      if (tpl.lang) title.dataset.notr = '';
      head.append(title); if (libDesc(it)) head.append(libEl('p', 'inside-desc', libDesc(it)));
      if (insideWatch) insideWatch.disconnect(); insideQueue.length = 0;
      const card = (name, picture, go, notr) => { const b = libEl('button', 'inside-card'), text = libEl('span', 'inside-label', name); if (notr) text.dataset.notr = ''; b.append(picture, text); b.addEventListener('click', go); return b; };
      box.append(head, grid);
      if (it.bundle) { it.bundle.forEach(one => grid.append(card(partName(one), thumbBox(one), () => openLibItem(one.key), true))); return box; }
      const { p, options } = insideOf(it), open = libEl('button', 'brass-btn inside-open', 'Open it with its usual settings');
      open.addEventListener('click', () => openLibItem(it.key)); head.append(open);
      insideWatch = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(seen => seen.forEach(one => {
        if (!one.isIntersecting) return; insideWatch.unobserve(one.target); insideQueue.push(one.target.job); if (!insideBusy) insideNext();
      }), { root: document.getElementById('lib-page'), rootMargin: '25%' });
      const cards = options.map(([value, label]) => {
        const canvas = document.createElement('canvas'), pic = libEl('span', 'tpl-pic'); canvas.width = 200; canvas.height = 258; canvas.job = { canvas, tpl, p, value }; pic.setAttribute('aria-hidden', 'true'); pic.append(canvas);
        const one = card(label, pic, () => { openLibItem(it.key); paperChange(tpl, p.k, value, true, insideSets(tpl, p, value, getPaperParams(tpl))); state.paper.pageIdx = Math.min(insidePage(tpl), pageCount(tpl, getPaperParams(tpl)) - 1); updateHUD(); requestRedraw(); }, !!tpl.lang && tpl.lang !== I18N.cur);
        one.words = libFold(`${label} ${TX(label)}`); grid.append(one); if (insideWatch) insideWatch.observe(canvas); return one;
      });
      if (options.length > 24) {
        const seek = libEl('input', 'inside-seek'), show = () => { insideFind = seek.value; const words = libFold(seek.value.trim()).split(/\s+/).filter(Boolean); cards.forEach(one => { one.hidden = !words.every(word => one.words.includes(word)); }); };
        seek.type = 'search'; seek.placeholder = TX('Find one of these'); seek.setAttribute('aria-label', TX('Find one of these')); seek.value = insideFind; seek.addEventListener('input', show); head.append(seek); show();
      }
      return box;
    }
