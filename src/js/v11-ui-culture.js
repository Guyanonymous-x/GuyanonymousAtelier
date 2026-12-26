    /**
     * ============================================================================
     * V11: the buttons of the Square Kufic Writer (cuk...) and the HISTORY CARDS (cuh...)
     *
     * A card: [id, section, the plates and generators it belongs to (keys as in library.js, a start of a key is enough), its sources,
     *          title, what it is, where and when, who, what is not certain].
     * A card says only what one of its sources says, or what is plain geometry. Every source was opened on 2026-12-25; tools/check_contacts.py
     * opens the addresses again before a release.
     * ============================================================================
     */

    /* ---------------- Square Kufic: buttons under the settings ---------------- */
    function cukTools(host) {
      const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node; };
      const box = el('div', 'space-y-1'); box.id = 'cuk-tools'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Changes by hand');
      const row = () => { const line = el('div'); line.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;align-items:center'; box.appendChild(line); return line; };
      const button = (line, id, text, title, run) => { const b = el('button', 'brass-btn py-1 px-1 rounded text-[11px] font-mono-tech', text); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title); b.dataset.cuk = id; b.style.flexGrow = 1; b.addEventListener('click', () => { run(); cukRefresh(id); }); line.appendChild(b); return b; };
      const P = gxParams('square-kufic'), lay = cukLayout(P), own = cukOwn(P, lay.text), first = row();
      first.appendChild(el('span', 'text-[11px] text-amber-100/70', 'Changes by hand')).style.flexBasis = '100%';
      const undo = button(first, 'undo', 'Undo', 'Takes back the last change made by hand', cukUndo); undo.disabled = !CUK.undo.length;
      const clear = button(first, 'clear', 'Clear', 'Removes every changed cell and every stretched letter of this word', () => cukChange([])); clear.disabled = !own[1].length && !own[2].length;
      if (lay.letters.length) {
        if (!(CUK.pick >= 0 && CUK.pick < lay.letters.length)) CUK.pick = 0;
        const line = row(), pick = document.createElement('select'); pick.className = 'bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100'; pick.style.flexGrow = 1; pick.setAttribute('aria-label', 'Letter to stretch'); pick.title = 'Letter to stretch'; pick.dataset.cuk = 'pick';
        lay.letters.forEach((L, i) => { const o = document.createElement('option'); o.value = String(i); o.textContent = `${i + 1}  ${L.ch}`; pick.appendChild(o); });
        pick.value = String(CUK.pick); pick.addEventListener('change', () => { CUK.pick = +pick.value; cukRefresh('pick'); });
        line.appendChild(pick);
        const L = lay.letters[CUK.pick], now = cukStretched(P, CUK.pick), stretch = more => cukChange(cukStretch(gxParams('square-kufic'), CUK.pick, now + more));
        button(line, 'narrow', '− cell', 'Makes the chosen letter one cell narrower', () => stretch(-1)).disabled = !now;
        button(line, 'wide', '+ cell', 'Makes the chosen letter one cell wider', () => stretch(1)).disabled = L.wide === '';
        const move = (dx, dy) => { const Q = gxParams('square-kufic'), sc = cukScene(Q, state.baseRadiusMM || 45, 4), at = CUK.cur || { x: sc.lay.box.x1, y: 0 }; CUK.cur = CUK.cur ? { x: Math.max(sc.b.x0, Math.min(sc.b.x1, at.x + dx)), y: Math.max(sc.b.y0, Math.min(sc.b.y1, at.y + dy)) } : at; if (state.generators.stepIndex < 3) state.generators.stepIndex = 4; requestRedraw(); };
        const keys = row();
        button(keys, 'right', '▶', 'Moves the marked cell to the right', () => move(1, 0)); button(keys, 'left', '◀', 'Moves the marked cell to the left', () => move(-1, 0));
        button(keys, 'up', '▲', 'Moves the marked cell up', () => move(0, 1)); button(keys, 'down', '▼', 'Moves the marked cell down', () => move(0, -1));
        const flip = button(keys, 'flip', 'Fill or empty', 'Fills or empties the marked cell', () => { if (!CUK.cur) return; const Q = gxParams('square-kufic'); cukChange(cukPaint(Q, CUK.cur, !cukLayout(Q).cells.has(CUK.cur.x + ',' + CUK.cur.y))); }); flip.disabled = !CUK.cur;
      }
      const before = [...host.children].find(node => node.tagName === 'DETAILS');
      host.insertBefore(box, before || null);
    }
    // Builds the buttons again after a change, and leaves the keyboard where it was
    function cukRefresh(id) {
      const host = document.getElementById('gen-params-ext'), old = document.getElementById('cuk-tools');
      if (old) old.remove();
      if (!host || state.generators.activeId !== 'square-kufic') return;
      cukTools(host);
      if (id) { const again = [...host.querySelectorAll('[data-cuk]')].find(node => node.dataset.cuk === id); if (again) (again.disabled ? host.querySelector('[data-cuk]:not([disabled])') : again)?.focus({ preventScroll: true }); }
    }
    {
      const host = document.getElementById('gen-params-ext');
      if (host && typeof MutationObserver === 'function') {
        // the panel is made anew for every generator, and after a change by hand
        new MutationObserver(() => { if (state.generators.activeId === 'square-kufic' && host.childElementCount && !document.getElementById('cuk-tools')) cukRefresh(); }).observe(host, { childList: true });
        // another word: other letters in the list
        host.addEventListener('input', e => { if (state.generators.activeId === 'square-kufic' && !(e.target.closest && e.target.closest('#cuk-tools'))) { CUK.cur = null; cukRefresh(); } });
        host.addEventListener('click', e => { if (state.generators.activeId === 'square-kufic' && e.target.closest && e.target.closest('button') && !e.target.closest('#cuk-tools')) { CUK.cur = null; setTimeout(() => cukRefresh(), 0); } });
      }
    }

    /* ---------------- history cards ---------------- */
    const CUH_SECTIONS = [['sacred', 'Sacred and classical geometry'], ['islamic', 'Islamic patterns'], ['tilings', 'Tilings and repeating patterns'], ['curves', 'Curves, sound and motion']];
    // i18n-skip-start
    const CUH_SRC = {
      wGrid: ['Overlapping circles grid, Wikipedia', 'https://en.wikipedia.org/wiki/Overlapping_circles_grid'],
      wVesica: ['Vesica piscis, Wikipedia', 'https://en.wikipedia.org/wiki/Vesica_piscis'],
      clark: ['Euclid’s Elements, book I, proposition 1, D. E. Joyce, Clark University', 'https://mathcs.clarku.edu/~djoyce/elements/bookI/propI1.html'],
      wMetatron: ['Metatron, Wikipedia', 'https://en.wikipedia.org/wiki/Metatron'],
      wSri: ['Sri Yantra, Wikipedia', 'https://en.wikipedia.org/wiki/Sri_Yantra'],
      rubin: ['Shri Yantra Mandala, Nepal, Rubin Museum of Art, on asianart.com', 'https://www.asianart.com/exhibitions/rma/gallery3/4.html'],
      wYantra: ['Yantra, Wikipedia', 'https://en.wikipedia.org/wiki/Yantra'],
      science: ['Hindu yantra, meditation plaque, Science Museum Group', 'https://collection.sciencemuseumgroup.org.uk/objects/co125247/hindu-yantra-meditation-plaque-yantra'],
      wMandala: ['Mandala, Wikipedia', 'https://en.wikipedia.org/wiki/Mandala'],
      wTree: ['Tree of life (Kabbalah), Wikipedia', 'https://en.wikipedia.org/wiki/Tree_of_life_(Kabbalah)'],
      wSefirot: ['Sefirot, Wikipedia', 'https://en.wikipedia.org/wiki/Sefirot'],
      wEnnea: ['Enneagram of Personality, Wikipedia', 'https://en.wikipedia.org/wiki/Fourth_Way_enneagram'],
      wTaiji: ['Taijitu, Wikipedia', 'https://en.wikipedia.org/wiki/Taijitu'],
      wBagua: ['Bagua, Wikipedia', 'https://en.wikipedia.org/wiki/Bagua'],
      mtGolden: ['The golden ratio, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/HistTopics/Golden_ratio/'],
      plus: ['Chris Budd, Myths of maths: the golden ratio, Plus Magazine', 'https://plus.maths.org/myths-maths-golden-ratio'],
      wGoldenSp: ['Golden spiral, Wikipedia', 'https://en.wikipedia.org/wiki/Golden_spiral'],
      dartmouth: ['Ad Quadratum, the Sacred Cut, and Roman Architecture, Dartmouth College', 'https://math.dartmouth.edu/~matc/math5.geometry/unit7/ROME.html'],
      wSilver: ['Silver ratio, Wikipedia', 'https://en.wikipedia.org/wiki/Silver_ratio'],
      mtSquaring: ['Squaring the circle, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/HistTopics/Squaring_the_circle/'],
      mtLindemann: ['Ferdinand von Lindemann, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Lindemann/'],
      wStar: ['Star polygon, Wikipedia', 'https://en.wikipedia.org/wiki/Star_polygon'],
      mtBradwardine: ['Thomas Bradwardine, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Bradwardine/'],
      wConstruct: ['Constructible polygon, Wikipedia', 'https://en.wikipedia.org/wiki/Constructible_polygon'],
      mtGauss: ['Carl Friedrich Gauss, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Gauss/'],
      wDynamic: ['Dynamic rectangle, Wikipedia', 'https://en.wikipedia.org/wiki/Dynamic_rectangle'],
      wHambidge: ['Jay Hambidge, Wikipedia', 'https://en.wikipedia.org/wiki/Jay_Hambidge'],
      wRose: ['Compass rose, Wikipedia', 'https://en.wikipedia.org/wiki/Compass_rose'],
      wVitruvian: ['Vitruvian Man, Wikipedia', 'https://en.wikipedia.org/wiki/Vitruvian_Man'],
      wModulor: ['Modulor, Wikipedia', 'https://en.wikipedia.org/wiki/Modulor'],
      mtTheaetetus: ['Theaetetus of Athens, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Theaetetus/'],
      wPlatonic: ['Platonic solid, Wikipedia', 'https://en.wikipedia.org/wiki/Platonic_solid'],
      wArchimedean: ['Archimedean solid, Wikipedia', 'https://en.wikipedia.org/wiki/Archimedean_solid'],
      mtKepler: ['Johannes Kepler, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Kepler/'],
      wMysterium: ['Mysterium Cosmographicum, Wikipedia', 'https://en.wikipedia.org/wiki/Mysterium_Cosmographicum'],
      wPointed: ['Pointed arch, Wikipedia', 'https://en.wikipedia.org/wiki/Pointed_arch'],
      wTracery: ['Tracery, Wikipedia', 'https://en.wikipedia.org/wiki/Tracery'],
      wLabyrinth: ['Labyrinth, Wikipedia', 'https://en.wikipedia.org/wiki/Labyrinth'],
      wTriquetra: ['Triquetra, Wikipedia', 'https://en.wikipedia.org/wiki/Triquetra'],
      wTriskelion: ['Triskelion, Wikipedia', 'https://en.wikipedia.org/wiki/Triskelion'],
      wNewgrange: ['Newgrange, Wikipedia', 'https://en.wikipedia.org/wiki/Newgrange'],
      wBorromean: ['Borromean rings, Wikipedia', 'https://en.wikipedia.org/wiki/Borromean_rings'],
      mwBorromean: ['Borromean rings, Wolfram MathWorld', 'https://mathworld.wolfram.com/BorromeanRings.html'],
      wCeltic: ['Celtic knot, Wikipedia', 'https://en.wikipedia.org/wiki/Celtic_knot'],
      tcd: ['Book of Kells, Library of Trinity College Dublin', 'https://www.tcd.ie/library/research-collections/book-of-kells.php'],
      wBain: ['George Bain (artist), Wikipedia', 'https://en.wikipedia.org/wiki/George_Bain_(artist)'],
      wIslamic: ['Islamic geometric patterns, Wikipedia', 'https://en.wikipedia.org/wiki/Islamic_geometric_patterns'],
      wGirih: ['Girih, Wikipedia', 'https://en.wikipedia.org/wiki/Girih'],
      wOctagram: ['Octagram, Wikipedia', 'https://en.wikipedia.org/wiki/Octagram'],
      wRub: ['Rub el Hizb, Wikipedia', 'https://en.wikipedia.org/wiki/Rub_el_Hizb'],
      wTiles: ['Girih tile, Wikipedia', 'https://en.wikipedia.org/wiki/Girih_tiles'],
      physics: ['Islamic ‘quasicrystals’ predate Penrose tiles, Physics World, 2007', 'https://physicsworld.com/a/islamic-quasicrystals-predate-penrose-tiles/'],
      sciam: ['Medieval Quasicrystals, Scientific American', 'https://www.scientificamerican.com/article/medieval-quasicrystals/'],
      wTopkapi: ['Topkapı Scroll, Wikipedia', 'https://en.wikipedia.org/wiki/Topkapi_Scroll'],
      wZellij: ['Zellij, Wikipedia', 'https://en.wikipedia.org/wiki/Zellij'],
      wKufic: ['Kufic, Wikipedia', 'https://en.wikipedia.org/wiki/Kufic'],
      wBannai: ['Banna’i, Wikipedia', 'https://en.wikipedia.org/wiki/Banna%27i'],
      sqKufic: ['The Towers of Victory, the function of the minaret, and a new script, squarekufic.com', 'https://squarekufic.com/2018/07/20/the-towers-of-victory-the-function-of-the-minaret-and-a-new-script/'],
      wPenrose: ['Penrose tiling, Wikipedia', 'https://en.wikipedia.org/wiki/Penrose_tiling'],
      mtPenrose: ['Roger Penrose, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Penrose/'],
      bielefeld: ['Ammann-Beenker, Tilings Encyclopedia, Bielefeld University', 'https://tilings.math.uni-bielefeld.de/substitution/ammann-beenker/'],
      hat: ['An aperiodic monotile, page of Craig S. Kaplan, University of Waterloo', 'https://cs.uwaterloo.ca/~csk/hat/'],
      arxivHat: ['Smith, Myers, Kaplan, Goodman-Strauss, An aperiodic monotile, 2023, arXiv', 'https://arxiv.org/abs/2303.10798'],
      arxivSpectre: ['Smith, Myers, Kaplan, Goodman-Strauss, A chiral aperiodic monotile, 2023, arXiv', 'https://arxiv.org/abs/2305.17743'],
      wWallpaper: ['Wallpaper group, Wikipedia', 'https://en.wikipedia.org/wiki/Wallpaper_group'],
      mtEscher: ['Maurits Cornelius Escher, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Escher/'],
      wTruchet: ['Truchet tiling, Wikipedia', 'https://en.wikipedia.org/wiki/Truchet_tiles'],
      mwTruchet: ['Truchet tiling, Wolfram MathWorld', 'https://mathworld.wolfram.com/TruchetTiling.html'],
      wApollonian: ['Apollonian gasket, Wikipedia', 'https://en.wikipedia.org/wiki/Apollonian_gasket'],
      mtApollonius: ['Apollonius of Perga, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Apollonius/'],
      wLsystem: ['L-system, Wikipedia', 'https://en.wikipedia.org/wiki/L-system'],
      wKolam: ['Kolam, Wikipedia', 'https://en.wikipedia.org/wiki/Kolam'],
      betterindia: ['How a professor turned Tamil Nadu’s traditional kolams into a computer language, The Better India', 'https://thebetterindia.com/culture/tamil-kolam-art-computer-algorithms-gift-rani-siromoney-12823956/amp'],
      wKaleido: ['Kaleidoscope, Wikipedia', 'https://en.wikipedia.org/wiki/Kaleidoscope'],
      wQuilt: ['Quilt, Wikipedia', 'https://en.wikipedia.org/wiki/Quilt'],
      wQuiltCode: ['Quilts of the Underground Railroad, Wikipedia', 'https://en.wikipedia.org/wiki/Quilts_of_the_Underground_Railroad'],
      mtPythagoras: ['Pythagoras of Samos, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Pythagoras/'],
      wMonochord: ['Monochord, Wikipedia', 'https://en.wikipedia.org/wiki/Monochord'],
      mtLissajous: ['Jules Antoine Lissajous, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Lissajous/'],
      wLissajous: ['Lissajous curve, Wikipedia', 'https://en.wikipedia.org/wiki/Lissajous_curve'],
      wChladni: ['Ernst Chladni, Wikipedia', 'https://en.wikipedia.org/wiki/Ernst_Chladni'],
      mtGermain: ['Sophie Germain, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Germain/'],
      wHarmonograph: ['Harmonograph, Wikipedia', 'https://en.wikipedia.org/wiki/Harmonograph'],
      wGuilloche: ['Guilloché, Wikipedia', 'https://en.wikipedia.org/wiki/Guilloch%C3%A9'],
      wSpirograph: ['Spirograph, Wikipedia', 'https://en.wikipedia.org/wiki/Spirograph'],
      wRoseCurve: ['Rose (mathematics), Wikipedia', 'https://en.wikipedia.org/wiki/Rose_(mathematics)'],
      mwMaurer: ['Maurer rose, Wolfram MathWorld', 'https://mathworld.wolfram.com/MaurerRose.html'],
      wMaurer: ['Maurer rose, Wikipedia', 'https://en.wikipedia.org/wiki/Maurer_rose'],
      wPhyllo: ['Phyllotaxis, Wikipedia', 'https://en.wikipedia.org/wiki/Phyllotaxis'],
      wFermat: ['Fermat’s spiral, Wikipedia', 'https://en.wikipedia.org/wiki/Fermat%27s_spiral'],
      wString: ['String art, Wikipedia', 'https://en.wikipedia.org/wiki/String_art'],
      mtBoole: ['Mary Everest Boole, MacTutor, University of St Andrews', 'https://mathshistory.st-andrews.ac.uk/Biographies/Boole_Mary/'],
      wLorenz: ['Lorenz system, Wikipedia', 'https://en.wikipedia.org/wiki/Lorenz_system']
    };
    // i18n-skip-end
    const CUH_CARDS = [
      ['flower-of-life', 'sacred', 'P.flower-of-life P.egg-of-life', ['wGrid'],
        'The Flower of Life',
        'Equal circles on a triangular grid, each drawn through the centres of its neighbours. The best-known version has 19 circles inside a ring.',
        'Overlapping circles are old and widespread. An Assyrian palace threshold of about the 7th or 6th century BC has them, and Roman floors do too.',
        'The name is modern. It is usually credited to Drunvalo Melchizedek, who used it for a book published in 1999.',
        'Legend: that the circles in the temple of Osiris at Abydos are many thousands of years old. They are drawings in red ochre added to the columns, probably in the first centuries AD, and a later date is not ruled out. We found no old source for the names Seed of Life and Egg of Life.'],
      ['vesica', 'sacred', 'P.vesica-seed', ['wVesica', 'clark'],
        'The vesica piscis',
        'The lens where two equal circles overlap, each with its centre on the other. It is √3 (about 1.732) times as long as it is wide.',
        'The very first proposition of Euclid’s Elements draws these two circles, to make a triangle with three equal sides. In medieval Christian art the upright form surrounds holy figures.',
        'Archimedes knew close fractions for √3. In 1521 Cesare Cesariano printed the figure in his edition of Vitruvius, as a rule of German architects.',
        'The Latin name means bladder of a fish and only describes the shape. A building that has this ratio somewhere was not always planned with it.'],
      ['metatron', 'sacred', 'P.metatrons-cube', ['wMetatron', 'wGrid'],
        'Metatron’s Cube',
        'Thirteen equal circles, with a straight line from the centre of each to the centre of every other. Flat views of some regular solids can be traced in the lines.',
        'We found no old source for this figure under this name. It appears in recent writing about sacred geometry.',
        'The angel Metatron is old: he is named in the Babylonian Talmud and in later Jewish texts. The articles we read about him say nothing of a cube.',
        'Legend: that the figure comes down from antiquity. Who first drew it under this name is not known to us.'],
      ['sri-yantra', 'sacred', 'P.sri-yantra', ['wSri', 'rubin'],
        'The Sri Yantra',
        'Nine large triangles, four pointing up and five pointing down, that cut each other into 43 small ones round a central point. Lotus petals and a square with gates surround them.',
        'It belongs to the Shri Vidya tradition of Hinduism, where it is worshipped. A bronze one from Nepal in the Rubin Museum of Art is dated to the 17th century.',
        'Tradition links the first drawings to the teacher Adi Shankara. Subhash Kak has argued for a link with a Vedic hymn.',
        'Its real age is not known. Claims of more than ten thousand years are repeated without good evidence.'],
      ['yantra', 'sacred', 'G.yantra-designer', ['wYantra', 'science', 'wMandala'],
        'Yantras',
        'Diagrams used in worship and meditation. Common parts are a central point (bindu), triangles, lotus petals and an outer square with a gate on each side.',
        'They come mainly from the Tantric traditions of the religions of India. The Science Museum in London has an engraved bronze plaque from the 19th century.',
        'In the usual reading, triangles pointing down stand for Shakti, the feminine, and triangles pointing up for Shiva, the masculine. Eight petals are common.',
        'Each tradition has its own rules and meanings, and forms with the same name can differ. A drawing made with our designer is not a traditional yantra.'],
      ['mandala', 'sacred', '-', ['wMandala'],
        'Mandalas',
        'Ordered diagrams, often a circle in a square with four gates, that map a sacred place or the seats of deities.',
        'They began in the religions of India and are used in Hinduism, Buddhism and Jainism; Shinto has them too. A Japanese one, the Taima mandala, is dated to about 763.',
        'Buddhist monks make mandalas of coloured sand and then sweep them away. In the 20th century the psychiatrist Carl Jung used the word for round drawings made by himself and his patients.',
        'Many round patterns are now called mandalas, colouring pages among them. Most of these have no link with the religious diagrams.'],
      ['tree', 'sacred', 'P.tree-of-life', ['wTree', 'wSefirot'],
        'The Kabbalistic Tree of Life',
        'Ten circles for the sefirot, the ways in which God is known in Kabbalah, joined by paths. Today there are usually 22 paths, one for each Hebrew letter.',
        'The sefirot are first named in an old Hebrew text, the Sefer Yetzirah. The first printed diagram dates from 1516, on a Latin translation of Gikatilla’s Gates of Light, and it has 17 paths.',
        'Athanasius Kircher, in the 1650s, drew the version with a letter on each of 22 paths that later western writers followed.',
        'There is no single original drawing. Versions differ in their paths, and the date of the Sefer Yetzirah is debated.'],
      ['enneagram', 'sacred', 'P.sacred-enneagram', ['wEnnea'],
        'The enneagram figure',
        'A circle with nine points. Three are joined as a triangle (3, 6, 9), the other six in the order 1, 4, 2, 8, 5, 7: the digits that repeat when 1 is divided by 7.',
        'It is known from the teaching of G. I. Gurdjieff, who died in 1949. No earlier source for the figure is known.',
        'Nine types of personality were set on the figure later, chiefly by Oscar Ichazo, who taught from the 1950s.',
        'Where Gurdjieff had it from is debated. Many experts regard the personality types as pseudoscience.'],
      ['taiji', 'sacred', 'P.taiji-bagua', ['wTaiji', 'wBagua'],
        'Yin and yang and the eight trigrams',
        'A circle in two swirling halves, dark and light, each with a dot of the other. The eight trigrams round it are signs of three whole or broken lines.',
        'The trigrams belong to the ancient Chinese Book of Changes. The swirling circle is much younger: Zhao Huiqian drew one in the 1370s, together with the trigrams.',
        'Zhou Dunyi (1017 to 1073) described another, layered diagram of the taiji. Lai Zhide (1525 to 1604) drew two spirals with two dots.',
        'That the trigrams were found by the ruler Fuxi is a legend. The form with round dots became usual only late, in the 16th century and after.'],
      ['golden', 'sacred', 'P.golden-spiral', ['mtGolden', 'plus', 'wGoldenSp', 'wArchimedean'],
        'The golden ratio and its spiral',
        'A line is cut so that the whole is to the long part as the long part is to the short one: about 1.618. The golden spiral grows by this ratio in each quarter turn; our quarter circles in squares come close to it.',
        'Euclid defined this cut in his Elements, and used it to draw a regular pentagon.',
        'Luca Pacioli wrote a book on it, Divina proportione, for which Leonardo da Vinci drew solids. The name golden section is first known from a book by Martin Ohm of about 1835.',
        'Legends: that the Parthenon was planned with it, that it rules the human body, and that the nautilus shell is a golden spiral. Measurements do not bear these out. Fibonacci numbers do turn up in plants.'],
      ['sacred-cut', 'sacred', 'P.silver-ratio-sacred-cut', ['dartmouth', 'wSilver'],
        'The silver ratio and the sacred cut',
        'An arc from each corner of a square, through its centre, cuts the sides. The eight cuts are the corners of a regular octagon. The silver ratio, 1 + √2 (about 2.414), belongs to the octagon.',
        'The construction is simple and may be old. Its name is not: it dates from the 20th century.',
        'The Danish engineer Tons Brunés gave it the name sacred cut in a book. Donald and Carol Watts found it in the plan of Roman apartment houses at Ostia.',
        'No Roman text we know of describes it. That a plan fits the figure does not prove that the builders used it.'],
      ['squaring', 'sacred', 'P.squaring-the-circle', ['mtSquaring', 'mtLindemann'],
        'Squaring the circle',
        'The task: with compass and straightedge alone, draw a square with exactly the area of a given circle. It cannot be done. Our plate shows a close approximation.',
        'The Rhind papyrus from Egypt, about 1650 BC, gives a rule: take a ninth off the diameter and square the rest. That amounts to about 3.16 for π.',
        'Anaxagoras is the first Greek said to have worked on it, in prison. Hippocrates squared some moon-shaped figures. In 1882 Ferdinand Lindemann proved that π is transcendental, which settles the matter.',
        'Nothing about the proof is open. The prison story comes from Plutarch, who wrote centuries later.'],
      ['stars', 'sacred', 'P.star-polygons', ['wStar', 'mtBradwardine'],
        'Star polygons',
        'Join every second, third or later point of a circle divided into equal parts. {5/2} is the five-pointed star: five points, every second one joined.',
        'Stars were drawn long before anyone studied them as figures. The study began in the 14th century.',
        'Thomas Bradwardine (about 1295 to 1349), in England, is counted as the first mathematician to study them. Johannes Kepler took them further in 1619.',
        'Such stars carry many meanings in many places. The shape alone does not tell which one was meant.'],
      ['constructions', 'sacred', 'P.polygon-constructions', ['wConstruct', 'mtGauss'],
        'Polygons with compass and straightedge',
        'Some regular polygons can be drawn exactly with compass and straightedge, such as those with 3, 4, 5 and 6 sides. The one with 7 sides cannot, so every such drawing is approximate.',
        'The Greeks could draw the triangle, the square and the pentagon, and double the number of sides.',
        'In 1796 the young Carl Friedrich Gauss found that 17 sides are possible too. Pierre Wantzel proved in 1837 which numbers can never work.',
        'How many polygons with an odd number of sides can be drawn is open: 31 are known, and it is not proved that there are no more.'],
      ['root', 'sacred', 'P.root-rectangles', ['wDynamic', 'wHambidge'],
        'Root rectangles and dynamic symmetry',
        'Swing the diagonal of a square down to its base and you have a rectangle of 1 by √2. Its diagonal gives √3, and so on.',
        'The rectangles are simple geometry. The system called dynamic symmetry is from about 1920.',
        'The American artist Jay Hambidge (1867 to 1924) wrote that Greek vases and temples followed it. Painters such as George Bellows took it up.',
        'Whether the Greeks worked this way was disputed from 1921 on. Critics say the system is so rich that it can be made to fit nearly any shape.'],
      ['compass', 'sacred', 'P.compass-rose', ['wRose'],
        'The compass rose',
        'A circle of directions: 4, 8, 16 and at last 32 points, each 11¼° from the next.',
        'It grew out of the named winds of the Greeks and Romans and the eight winds of Mediterranean sailors. The Catalan Atlas of 1375 is the first map known to have an ornate one.',
        'The atlas is the work of Cresques Abraham. The fleur-de-lis for north came with the Portuguese map maker Pedro Reinel.',
        'Older maps may have been lost, so first means the first that is known.'],
      ['vitruvian', 'sacred', 'P.vitruvian-modulor', ['wVitruvian'],
        'Vitruvian Man',
        'A man with his arms and legs in two positions, inside a circle and a square. The circle is centred on the navel, the square lower down.',
        'Leonardo da Vinci drew it about 1490. It has been in Venice, in the Gallerie dell’Accademia, since 1822.',
        'The idea comes from the Roman architect Vitruvius, who wrote that a man fits a circle and a square. Leonardo corrected some of his measures.',
        'Legend: that the drawing is built on the golden ratio. It was probably made before Leonardo met Pacioli, and the ratio does not fit it well.'],
      ['modulor', 'sacred', 'P.vitruvian-modulor', ['wModulor'],
        'The Modulor',
        'A scale of measures for building, taken from a standing figure with a raised arm. Its steps grow by the golden ratio.',
        'France, 1943 to 1946. The figure was first 1.75 m tall, then 1.83 m.',
        'The architect Le Corbusier made it to bring metres and feet together.',
        'It is one designer’s system, not a law of the body. Its heights do not match people in general, and a woman’s figure was considered late and turned down.'],
      ['platonic', 'sacred', 'P.platonic', ['mtTheaetetus', 'wPlatonic'],
        'The five regular solids',
        'Tetrahedron, cube, octahedron, dodecahedron and icosahedron. In each, all faces are the same regular polygon and all corners are alike. There are no others that bulge outwards everywhere.',
        'Greece, 4th century BC. Plato wrote about them in the Timaeus, about 360 BC, and matched four of them with fire, earth, air and water.',
        'Theaetetus (about 417 to 369 BC) studied all five. The last book of Euclid’s Elements probably rests on his work.',
        'Often told: that Stone Age balls from Scotland show the five solids. The balls have rounded knobs, their numbers often do not match, and none shows the 20 corners of the dodecahedron.'],
      ['archimedean', 'sacred', 'P.archimedean-solids', ['wArchimedean', 'mtKepler'],
        'The Archimedean solids',
        'Thirteen solids with two or more kinds of regular faces, arranged in the same way round every corner.',
        'Archimedes wrote about them in the 3rd century BC, but his text is lost. We know of it from Pappus of Alexandria.',
        'Artists such as Piero della Francesca and Leonardo da Vinci drew some of them again. Johannes Kepler published all thirteen in 1619.',
        'A fourteenth solid nearly qualifies: its corners look alike, but the whole does not turn onto itself. Kepler himself once wrote fourteen.'],
      ['kepler', 'sacred', 'P.kepler-solids', ['wMysterium', 'mtKepler'],
        'Kepler’s nested solids',
        'The five regular solids one inside another with a sphere between each two, as a model of the six planets then known.',
        'Printed at Tübingen in 1596 in Mysterium Cosmographicum.',
        'Johannes Kepler. From Mercury outwards the order is octahedron, icosahedron, dodecahedron, tetrahedron, cube.',
        'The model came within about 10% of the sizes known then, but it is wrong: planets do not keep to it, and there are more than six. Kepler’s own later laws, with ellipses, replaced it.'],
      ['gothic', 'sacred', 'P.gothic-arches', ['wPointed', 'wTracery'],
        'Pointed arches and tracery',
        'A pointed arch is made of two arcs that meet at the top. Tracery is the stone pattern of circles and arcs in a window.',
        'Pointed arches were built in Umayyad and Abbasid buildings from the late 7th to the 9th century, long before the Gothic churches of Europe. Bar tracery began at Reims about 1215.',
        'Villard de Honnecourt visited the works at Reims, probably in the 1220s, and sketched the window profiles.',
        'By which way the pointed arch came to Europe is discussed. Medieval masons left few drawings of how they set out a window, so our constructions are reconstructions.'],
      ['labyrinth', 'sacred', 'P.classical-labyrinth G.mazes', ['wLabyrinth'],
        'The classical labyrinth',
        'One path without branches, in seven turns round the centre. You cannot get lost in it. A maze, in contrast, has forks and dead ends.',
        'Coins of Crete show it from about 430 BC; a silver coin of Knossos is dated to about 400 BC. The larger pattern in the floor of Chartres is from the early 1200s.',
        'In Greek myth Daedalus built the labyrinth for King Minos. Arthur Evans thought the palace of Knossos was behind the story.',
        'Evans’s idea is doubted. The age of many stone labyrinths, such as those in northern Russia, is not settled, and how people used them is mostly unknown.'],
      ['triquetra', 'sacred', 'P.knots-trinities', ['wTriquetra', 'wTriskelion', 'wNewgrange'],
        'Triquetra and triskele',
        'The triquetra is one line that makes three pointed loops. The triskele has three spirals or legs that turn round a centre.',
        'The triple spiral at Newgrange in Ireland was carved about 3100 BC. Interlaced triquetras are found in the art of Britain and Ireland from about the 7th century AD.',
        'In 1845 George Petrie linked the triquetra with the Trinity. J. Romilly Allen, who studied Celtic ornament, doubted it.',
        'Common mistake: Newgrange is not Celtic, it is far older. What the early makers meant by these signs was not written down.'],
      ['borromean', 'sacred', 'P.knots-trinities', ['wBorromean', 'mwBorromean'],
        'Borromean rings',
        'Three rings that hold together although no two of them are linked. Take one away and the other two fall apart.',
        'Three linked triangles stand on Norse picture stones of about the 7th century. A French manuscript of the 13th century had the rings with the words unity in trinity.',
        'They are named after the arms of the Borromeo family in Italy. In 1987 Michael Freedman and Richard Skora proved that three truly round rings cannot be linked this way.',
        'Real models need bent or oval rings: the flat drawing with circles only looks possible. The French manuscript was lost in a fire in the 1940s and is known from a copy.'],
      ['celtic', 'sacred', 'G.celtic-knots', ['wCeltic', 'tcd', 'wBain'],
        'Celtic knotwork',
        'Bands that pass over and under each other in turn. Start from a plait, break some crossings and join the ends again: the plait becomes a knot.',
        'Interlace is known from Roman floors of the 3rd and 4th centuries. Broken knotwork reached Ireland by the 7th century. The Book of Kells was made close to the year 800.',
        'J. Romilly Allen sorted the patterns and found eight basic knots. The art teacher George Bain published a book on how to draw them in 1951.',
        'Where the Book of Kells was made, at Iona, at Kells or both, is not certain. Our sources name no old text that gives a knot a meaning.'],
      ['islamic', 'islamic', 'P.islamic-rosette P.islamic-periodic P.islamic-twelvefold P.islamic-sevenfold P.sixteen-divisions G.rosette G.mixed-stars G.curved-strapwork G.regional-styles G.lattice-screen', ['wIslamic', 'wGirih'],
        'Islamic geometric patterns',
        'Stars and polygons that grow from circles and grids of equal parts, and could go on past every edge.',
        'Eight-pointed stars stand in the Great Mosque of Kairouan, 836, and six-pointed ones in the mosque of Ibn Tulun in Cairo, 879. Patterns with ten points are in Isfahan from 1086, with twelve in Konya from 1220.',
        'The makers are mostly nameless. Ernest Hanbury Hankin described in the 20th century how many patterns can be drawn over a net of touching polygons.',
        'The craftsmen left few words about their methods, so constructions are worked out from the patterns. Buildings were often repaired, and a pattern can be younger than its walls. We give the rosettes on these plates by number of points, not by a named monument.'],
      ['khatam', 'islamic', 'P.khatam', ['wOctagram', 'wRub', 'wIslamic'],
        'The eight-pointed star',
        'Two equal squares on the same centre, one turned by 45°. Its outline has eight points, and stars of this kind join with crosses to fill a wall.',
        'Single eight-pointed stars are in the Great Mosque of Kairouan in Tunisia, built in 836.',
        'A sign of two squares, the rub el hizb (۞), marks the parts for reading in some copies of the Quran.',
        'The shape is used in many cultures, and it is easy to find twice. Meanings given to it today are not always old ones.'],
      ['girih', 'islamic', 'P.islamic-girih-tiles G.penrose-girih G.girih-table G.girih-two', ['wTiles', 'physics', 'sciam', 'wTopkapi'],
        'Girih tiles and the Topkapi Scroll',
        'Five shapes with equal sides: decagon, pentagon, long hexagon, bow tie and rhombus. Lines on them run on from tile to tile and make the strapwork.',
        'Patterns that fit the tiles are known from about 1200. The Topkapi Scroll, about 29.5 m long, was probably made in Iran in the late 15th or early 16th century and holds 114 designs.',
        'Gülru Necipoğlu published the scroll. In 2007 Peter Lu and Paul Steinhardt argued that craftsmen used these five tiles, and that the Darb-i Imam shrine in Isfahan (1453) comes close to a Penrose tiling.',
        'There is no sign that the builders knew the mathematics of patterns that never repeat, and the wall has places that do not fit. The scroll has no date, no signature and no instructions.'],
      ['hankin', 'islamic', 'G.hankin', ['wIslamic', 'wGirih'],
        'Hankin’s polygons in contact',
        'Lay a net of touching polygons. From the middle of every side draw two lines at the same angle, and extend them until they meet others. Then take the net away.',
        'The method is seen in Islamic patterns; the description is from the early 20th century.',
        'Ernest Hanbury Hankin named it, writing of construction lines consisting of polygons in contact.',
        'It explains many patterns, not all. That a pattern can be drawn this way does not prove that it was.'],
      ['zellij', 'islamic', 'G.zellij', ['wZellij', 'wIslamic'],
        'Zellij, cut tile mosaic',
        'Glazed tiles are cut by hand into small shapes with a hammer, laid face down like a puzzle and backed with plaster.',
        'Morocco, Algeria, Tunisia and southern Spain. Early pieces are from the 10th and 11th centuries, the classic style from about 1300. Fez still makes it.',
        'The 14th-century palaces of the Alhambra in Granada have famous examples, made for the Nasrid rulers.',
        'Often told: that all 17 kinds of repeating pattern are found at the Alhambra. The claim is made on doubtful grounds and depends on how one counts.'],
      ['kufic', 'islamic', 'G.square-kufic', ['wKufic', 'wBannai', 'sqKufic'],
        'Square Kufic',
        'Arabic writing made only of straight strokes and right angles on a square grid, with gaps as wide as the strokes.',
        'Kufic letters are among the oldest Arabic scripts and are named after Kufa in Iraq. The square form grew up with patterned brickwork: panels on the minaret of Mas’ud III at Ghazni, Afghanistan, about 1100, are often named as the first.',
        'Builders in Iran and Central Asia set it in glazed and plain brick, a craft called banna’i. The Topkapi Scroll has examples.',
        'Sources disagree by about a century on when the square form began. It often holds sacred names and was not always meant to be easy to read. The letter forms in our tool are plain ones of our own, not copies of a monument.'],
      ['penrose', 'tilings', 'P.islamic-penrose G.penrose-girih G.aperiodic', ['wPenrose', 'mtPenrose'],
        'Penrose tilings',
        'Two shapes, kite and dart or a thick and a thin rhombus, with rules for joining them. They cover the plane but never repeat by sliding.',
        'England, 1970s. The first version, published in 1974, had six shapes.',
        'Roger Penrose. Before him Robert Berger showed in the 1960s that such sets exist. N. G. de Bruijn found in 1981 how to draw them from five families of lines.',
        'Every patch you see does come back, endlessly often: it is only the whole that never repeats. The link with quasicrystals, for which Dan Shechtman received a Nobel Prize in 2011, is close but the materials are not simply Penrose tilings.'],
      ['ammann', 'tilings', 'P.islamic-ammann-beenker', ['bielefeld', 'wSilver'],
        'The Ammann–Beenker tiling',
        'Squares and 45° rhombuses in patterns with eightfold symmetry that never repeat by sliding.',
        'Found in 1977, studied in 1982.',
        'Robert Ammann discovered it. F. Beenker described its algebra a few years later.',
        'It is modern. Our plate draws star lines over it in the Islamic manner; it is not a copy of an old Islamic pattern.'],
      ['hat', 'tilings', 'P.islamic-hat P.islamic-spectre', ['hat', 'arxivHat', 'arxivSpectre'],
        'The hat and the spectre',
        'One single shape that covers the plane but only without repeating. The hat needs some mirrored copies; the spectre does without them.',
        '2023. The first paper came out in March, the second in May.',
        'David Smith, Joseph Samuel Myers, Craig S. Kaplan and Chaim Goodman-Strauss.',
        'The proof is published. The star lines on our plates are an addition of ours.'],
      ['wallpaper', 'tilings', 'G.wallpaper G.borders', ['wWallpaper', 'wIslamic'],
        'The 17 wallpaper groups',
        'Every flat pattern that repeats in two directions belongs to one of 17 kinds, by the turns, mirrors and glides that leave it unchanged.',
        'People have made such patterns for thousands of years. The proof is from 1891.',
        'Evgraf Fedorov proved the number 17. George Pólya found it again on his own in 1924.',
        'The number itself is certain. That all 17 can be seen in one old building, the Alhambra, is often said and doubted.'],
      ['escher', 'tilings', 'G.escher', ['mtEscher'],
        'Escher and the regular division of the plane',
        'A tile is changed on one side, and the change is repeated where the tile meets its neighbour. So birds or fish can fit without gaps.',
        'Netherlands. Escher (1898 to 1972) saw the Alhambra in 1922 and again in 1936.',
        'M. C. Escher studied George Pólya’s paper on the 17 groups in 1937, and made 43 coloured tiling drawings from 1937 to 1941.',
        'His drawings are well documented. He worked from the 17 patterns themselves; the abstract theory of groups stayed closed to him. Our generator uses the general method, not his designs.'],
      ['truchet', 'tilings', 'G.truchet-tiles', ['wTruchet', 'mwTruchet'],
        'Truchet tiles',
        'A square tile that is not the same from every side. Turned at random or by a rule, copies of it make unexpected paths and shapes.',
        'France, 1704, with tiles split into two colours by a diagonal.',
        'Sébastien Truchet listed the ways to place them. Cyril Stanley Smith made them known again in 1987.',
        'The tile with two quarter circles, which many people now call a Truchet tile, is not the one he described.'],
      ['apollonian', 'tilings', 'G.apollonian', ['wApollonian', 'mtApollonius'],
        'The Apollonian gasket',
        'Three circles that touch each other leave gaps. Put the circle that just fits in every gap, and go on without end.',
        'The problem of touching circles is Greek. The endless filling is first described in a letter of 1706.',
        'Apollonius of Perga (about 262 to 190 BC) wrote a book on tangent circles. Gottfried Wilhelm Leibniz wrote the letter. A rule of Descartes gives the size of each new circle.',
        'The name honours Apollonius; we know of no sign that he thought of the endless figure.'],
      ['lsystems', 'tilings', 'G.lsystems', ['wLsystem'],
        'L-systems',
        'A word is rewritten again and again by a few rules, and then read as drawing orders: forward, left, right. Plants and fractal curves grow from it.',
        'Utrecht, the Netherlands, 1968.',
        'The biologist Aristid Lindenmayer made them to describe how simple organisms of many cells grow.',
        'They describe a form. They do not by themselves explain why a plant grows that way.'],
      ['kolam', 'tilings', 'G.kolam', ['wKolam', 'betterindia'],
        'Kolam',
        'Lines and loops drawn round a grid of dots on the ground, usually with rice flour, at the door of a house.',
        'South India, above all Tamil Nadu. Made mostly by women, at dawn. Tamil literature names it from about the 16th century.',
        'Gift and Rani Siromoney in Madras studied how kolams are drawn. In 1974 they published rules by which a computer can draw them, with Kamala Krithivasan.',
        'The practice is probably older than the texts, but how old is not known: flour leaves no trace.'],
      ['kaleido', 'tilings', 'G.kaleido-studio', ['wKaleido'],
        'The kaleidoscope',
        'Two or three mirrors in a tube repeat a few loose pieces as a star or an endless pattern.',
        'Scotland. Experiments from 1814, patent in 1817.',
        'Sir David Brewster made the instrument and its name, from Greek words for beautiful, form and look.',
        'The effect of two mirrors was known before: Giambattista della Porta, Athanasius Kircher and Richard Bradley had written of it.'],
      ['quilt', 'tilings', 'G.quilt', ['wQuilt', 'wQuiltCode'],
        'Quilt blocks',
        'A square is divided into a small grid and filled with squares and triangles of cloth. Blocks side by side make a new pattern.',
        'Album quilts flourished in Baltimore in the 1840s. The double wedding ring was well liked in the Great Depression of the 1930s.',
        'Mostly women whose names were not recorded. Pattern names changed from place to place, and sellers gave old blocks new names.',
        'Legend: that quilts carried secret signs for people who fled slavery on the Underground Railroad. A book of 1999 made it popular; most historians do not accept it, since there is no evidence from the time.'],
      ['monochord', 'curves', 'P.monochord G.harmonic-series', ['mtPythagoras', 'wMonochord'],
        'The monochord and simple ratios',
        'One string over a box, with a bridge that moves. Half the string sounds an octave higher, two thirds a fifth, three quarters a fourth.',
        'Known in ancient Greece and used for teaching all through the Middle Ages.',
        'The discovery of the ratios is credited to Pythagoras and his followers. In 1618 Robert Fludd drew the whole universe as a monochord.',
        'Nothing written by Pythagoras survives, and the lives of him were written centuries later, partly as legend. What he found himself cannot be told.'],
      ['lissajous', 'curves', 'G.lissajous', ['mtLissajous', 'wLissajous'],
        'Lissajous figures',
        'A point swings from side to side and up and down at once. When the two speeds are in a simple ratio, the line closes.',
        'First drawn in 1815 in the United States, then studied in France in the 1850s.',
        'Nathaniel Bowditch used a double pendulum. Jules Lissajous (1822 to 1880) bounced light off mirrors on two tuning forks.',
        'Lissajous worked without knowing of Bowditch, so the figures are sometimes named after both.'],
      ['chladni', 'curves', 'G.chladni-lab', ['wChladni', 'mtGermain'],
        'Chladni figures',
        'Sand on a sounding plate jumps away from the parts that shake and gathers along the lines that stay still.',
        'Germany, in a book of 1787. In 1808 the figures were shown to Napoleon in Paris.',
        'Ernst Chladni (1756 to 1827) stroked metal plates with a violin bow. Robert Hooke had seen such lines in flour on glass in 1680. Sophie Germain won the prize for a theory of them on her third try.',
        'Our lab uses a simplified formula, so its figures resemble those of a real plate but are not measured ones. A shape in sand shows how the plate vibrates; it gives a sound no deeper meaning.'],
      ['harmonograph', 'curves', 'G.harmonograph G.pintograph', ['wHarmonograph'],
        'The harmonograph',
        'Two or more pendulums move a pen and a sheet of paper. As the swings die down, the line winds inwards.',
        'Mid-19th century, best liked in the 1890s.',
        'Hugh Blackburn, professor in Glasgow, is often named as the inventor. Samuel Charles Tisley and A. E. Donkin are named with it in the 1870s.',
        'It cannot be credited to one person with certainty.'],
      ['guilloche', 'curves', 'G.guilloche', ['wGuilloche'],
        'Guilloché',
        'Fine lines that cross in a regular net, cut into metal by a lathe or printed on banknotes, where they are hard to copy.',
        'Turning machines cut such patterns in ivory and wood in the 16th and 17th centuries, and in gold and silver in the 18th.',
        'Fabergé’s workshop laid clear enamel over it from the 1880s.',
        'Legend: that it is named after an engineer called Guillot. Many dictionaries doubt that he existed.'],
      ['spirograph', 'curves', 'G.rose-trochoid G.farris-wheels', ['wSpirograph', 'wRoseCurve'],
        'Rolling circles and roses',
        'A pen in a wheel that rolls inside or outside a ring draws a trochoid. A rose is a curve whose petals follow one sine wave round the centre.',
        'Roses were studied from 1723 to 1728 in Italy. The toy Spirograph was first sold in 1965.',
        'Guido Grandi named the roses. Denys Fisher, a British engineer, made the toy.',
        'The toy was not the first of its kind: a Speiragraph was advertised in 1827 and a Wondergraph in 1908.'],
      ['maurer', 'curves', 'G.maurer-star', ['mwMaurer', 'wMaurer'],
        'Maurer roses',
        'Walk along a rose in equal steps of degrees and join the stops with straight lines. A small change of the step gives a very different figure.',
        '1987.',
        'Peter M. Maurer, in an article called “A Rose is a Rose...” in the American Mathematical Monthly.',
        'Nothing here is in doubt. It is a young figure, without older meanings.'],
      ['phyllo', 'curves', 'G.phyllo-lab G.spirals', ['wPhyllo', 'wFermat', 'plus'],
        'Phyllotaxis: seeds and leaves',
        'Each new seed stands about 137.5° round from the last one. The spirals you can count are then often Fibonacci numbers: 5, 8, 13, 21 and so on.',
        'Linked with the Fibonacci numbers in France in 1837.',
        'The brothers Louis and Auguste Bravais found the link. Wilhelm Hofmeister said in 1868 that a new leaf starts where there is most room. Helmut Vogel gave the simple formula for the sunflower in 1979.',
        'Not every plant does this: leaves can stand in pairs, in rings or in two rows. The spiral of a sunflower is not the golden spiral.'],
      ['string', 'curves', 'G.string-art G.times-table', ['wString', 'mtBoole'],
        'Curve stitching and string art',
        'Straight threads between points on two lines or round a circle. Their edges look like a curve although no thread is bent.',
        'England, late 19th century. As a craft with nails and coloured thread it became popular in the late 1960s.',
        'Mary Everest Boole (1832 to 1916) invented curve stitching so that children could explore angles and space for themselves.',
        'The wall pictures with nails are much younger than her lessons. Our sources do not say who made the first one.'],
      ['lorenz', 'curves', 'G.attractors', ['wLorenz'],
        'The Lorenz attractor',
        'A point follows three simple equations for ever, on two wings, and never takes the same way twice. Two points that start close together soon part.',
        'United States, 1963, from a simplified model of moving air.',
        'The weather scientist Edward Lorenz. Ellen Fetter did the calculations and drew the figures, after first work by Margaret Hamilton.',
        'It is a model of ideas about weather, not a forecast. Our drawing is worked out in small steps, so it shows the form, not one exact path.']
    ];
    const CUH_HEADS = ['What it is', 'Where and when', 'Who', 'What is not certain'];
    const CUH = { at: '', scope: 'one', paper: '', per: '2', picture: true };
    const cuhMatch = (card, key) => card[2].split(' ').filter(one => one && one !== '-').some(one => key === one || key.startsWith(one + '-'));
    const cuhFor = key => CUH_CARDS.filter(card => cuhMatch(card, key || ''));
    // the plate or generator that a card opens: the first item of the library that it belongs to
    function cuhItem(card) {
      for (const one of card[2].split(' ')) { if (one === '-') continue; if (LIB.byKey.has(one)) return one; for (const key of LIB.byKey.keys()) if (key.startsWith(one + '-')) return key; }
      return '';
    }

    // The drawing of a card in mm from its centre: { ops, x0, y0, x1, y1 }, or null. The screen stays as it is
    function cuhDrawing(key) {
      const rec = new VectorRecorder(), k = state.pxPerMM || 3;
      if (key.startsWith('P.')) {
        const at = PATTERNS.findIndex(p => 'P.' + p.id === key); if (at < 0) return null;
        return withPlateState({ patternIndex: at, variationIndex: 0, customFold: null, thetaOverride: null, deltaOverride: null, mode: 'guided', currentStep: 999, stepProgress: 1 }, (pat, g) => {
          const e = geomExtent(g, true); if (!e) return null;
          const clip = g.clip, edge = () => { rec.beginPath(); if (clip.type === 'circle') rec.arc(0, 0, clip.r * k, 0, TAU); else rec.rect(-clip.hw * k, -clip.hh * k, clip.hw * 2 * k, clip.hh * 2 * k); };
          rec.save(); if (clip) { edge(); rec.clip(); }
          rec.strokeStyle = '#241f1c'; rec.lineWidth = 0.4 * k; rec.lineCap = 'round'; rec.lineJoin = 'round';
          rec.beginPath(); (g.primary || []).forEach(p => tracePrim(rec, p, k)); rec.stroke(); rec.restore();
          if (clip) { rec.strokeStyle = '#241f1c'; rec.lineWidth = 0.4 * k; edge(); rec.stroke(); }
          return Object.assign({ ops: rec.ops.map(op => mkMoveOp(op, 1 / k, 0, 0)) }, clip ? (clip.type === 'circle' ? { x0: -clip.r, y0: -clip.r, x1: clip.r, y1: clip.r } : { x0: -clip.hw, y0: -clip.hh, x1: clip.hw, y1: clip.hh }) : { x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1 });
        });
      }
      const id = key.slice(2), G = state.generators, keep = { mode: state.mode, activeId: G.activeId, stepIndex: G.stepIndex, tiles: state.tileCount, liss: state.lissajous.stepIndex }, ext = G.ext[id], note = GEN_CACHE.gxNote;
      try {
        state.tileCount = 1;
        if (id === 'lissajous') { state.mode = 'lissajous'; state.lissajous.stepIndex = 4; fxWithout(() => renderLissajousLab(rec, 0, 0, k)); }
        else { state.mode = 'generators'; G.activeId = id; G.stepIndex = 4; if (GX[id]) G.ext[id] = ctlDefaults(GX[id].params); fxWithout(() => renderGeneratorsLab(rec, 0, 0, k)); }
      } finally { state.mode = keep.mode; G.activeId = keep.activeId; G.stepIndex = keep.stepIndex; state.tileCount = keep.tiles; state.lissajous.stepIndex = keep.liss; if (ext) G.ext[id] = ext; else delete G.ext[id]; GEN_CACHE.gxNote = note; }
      const ops = rec.ops.map(op => mkMoveOp(op, 1 / k, 0, 0)), box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      ops.forEach(op => { if (op.d) op.d.forEach(one => { for (let i = 1; i + 1 < one.length; i += 2) { const x = one[i], y = one[i + 1]; if (Math.abs(x) > 200 || Math.abs(y) > 200) continue; if (x < box.x0) box.x0 = x; if (x > box.x1) box.x1 = x; if (y < box.y0) box.y0 = y; if (y > box.y1) box.y1 = y; } }); });
      return box.x0 < box.x1 ? Object.assign({ ops }, box) : null;
    }

    // One card in a space of w × high mm with its corner at x, y. Gives the height it took, in mm
    function cuhPrint(rec, card, x, y, w, high, size, picture) {
      const m = state.pxPerMM, key = picture ? cuhItem(card) : '', art = key ? cuhDrawing(key) : null, pic = art ? Math.min(high * 0.36, w * 0.3) : 0, lead = size * 1.36;
      const font = (bold, mm) => { rec.font = bold ? `bold ${mm * m}px Georgia` : `${mm * m}px Georgia`; }, say = (text, px, py) => rec.fillText(text, px * m, py * m);
      rec.textAlign = 'left'; rec.textBaseline = 'alphabetic';
      let line = y + size * 1.6;
      const beside = () => (line < y + pic + 3 ? w - pic - 5 : w);
      rec.fillStyle = '#5b2a16'; font(true, size * 1.55);
      // the title is bold: a little less room, since the widths are those of the plain letters
      wrapText(card[4], beside() * m * 0.9, size * 1.55 * m).forEach(one => { say(one, x, line); line += size * 2; });
      line += size * 0.3;
      CUH_HEADS.forEach((head, i) => {
        rec.fillStyle = '#8a4b22'; font(true, size * 0.92); say(TX(head), x, line); line += lead;
        rec.fillStyle = '#241f1c'; font(false, size);
        // a paragraph that starts beside the picture may end under it
        const text = String(TX(card[5 + i])).split(/ +/); let rest = '';
        while (text.length) {
          const room = beside() * m; rest = text.shift();
          while (text.length && pdfTextWidth(rest + ' ' + text[0]) * size * m / 1000 <= room) rest += ' ' + text.shift();
          I18N.rawRun(() => say(rest, x, line)); line += lead;
        }
        line += size * 0.5;
      });
      rec.fillStyle = '#8a4b22'; font(true, size * 0.8); say(TX('Sources'), x, line); line += size * 1.1;
      rec.fillStyle = '#4c4038'; font(false, size * 0.74);
      card[3].forEach(name => { const [title, url] = CUH_SRC[name]; I18N.rawRun(() => wrapText(title + '. ' + url.replace(/^https:\/\//, ''), w * m, size * 0.74 * m)).forEach(one => { I18N.rawRun(() => say(one, x, line)); line += size * 1.02; }); });
      if (art) {
        const s = Math.min(pic / Math.max(1e-6, art.x1 - art.x0), pic / Math.max(1e-6, art.y1 - art.y0)) * 0.97;
        makeReplay(art.ops, rec, s * m, (x + w - pic / 2 - (art.x0 + art.x1) / 2 * s) * m, (y + pic / 2 + 1 - (art.y0 + art.y1) / 2 * s) * m, { lineScale: Math.max(s, 0.5) });
      }
      return line - y;
    }
    // Pages with one or two cards each. A card that is too long gets smaller letters
    function cuhPages(cards, paperKey, per, picture) {
      const paper = PAPERS[paperKey] || PAPERS.a4, m = state.pxPerMM, pages = [], margin = 15, foot = 8, two = per === '2', high = two ? (paper.h - 2 * margin - foot - 12) / 2 : paper.h - 2 * margin - foot, w = paper.w - 2 * margin;
      const fits = [];
      for (let i = 0; i < cards.length; i += two ? 2 : 1) {
        const rec = new VectorRecorder(); rec.fillStyle = '#ffffff'; rec.fillRect(0, 0, paper.w * m, paper.h * m);
        cards.slice(i, i + (two ? 2 : 1)).forEach((card, k) => {
          let size = two ? 4 : 5.2, took = Infinity;
          while (took > high && size > 2.2) { size -= 0.1; took = cuhPrint(new VectorRecorder(), card, margin, margin, w, high, size, picture); }
          cuhPrint(rec, card, margin, margin + k * (high + 12), w, high, size, picture);
          fits.push({ id: card[0], size: +size.toFixed(2), took, high });
        });
        if (two) { rec.strokeStyle = '#a89a86'; rec.lineWidth = 0.25 * m; rec.setLineDash([2 * m, 2 * m]); rec.beginPath(); rec.moveTo(8 * m, (margin + high + 6) * m); rec.lineTo((paper.w - 8) * m, (margin + high + 6) * m); rec.stroke(); rec.setLineDash([]); }
        rec.fillStyle = '#6b5a45'; rec.textAlign = 'center'; rec.font = `${2.4 * m}px Georgia`;
        rec.fillText(TX('History cards • Guy’s Atelier • page {1} of {2}', i / (two ? 2 : 1) + 1, Math.ceil(cards.length / (two ? 2 : 1))), paper.w / 2 * m, (paper.h - 9) * m);
        pages.push({ rec, wPx: paper.w * m, hPx: paper.h * m });
      }
      pages.fits = fits;
      return pages;
    }

    function cuhOpen() {
      const here = cuhFor(libCurrentKey());
      CUH.at = here.length ? here[0][0] : CUH.at || CUH_CARDS[0][0];
      if (!CUH.paper) CUH.paper = defaultPaper();
      const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text) node.textContent = text; return node; };
      return atelierDialog('History', (body, close) => {
        const intro = el('p', 'text-xs text-amber-100/85', here.length ? 'Short cards about the plates and patterns and where they come from, each with its sources.' : 'There is no card for the drawing on screen. Choose another one from the list.');
        const pick = document.createElement('select'); pick.className = 'w-full bg-stone-950 border border-amber-500/30 rounded px-1 py-0.5 text-amber-100'; pick.setAttribute('aria-label', 'History card');
        CUH_SECTIONS.forEach(([id, name]) => { const group = document.createElement('optgroup'); group.label = TX(name); CUH_CARDS.filter(card => card[1] === id).forEach(card => { const o = el('option', '', card[4]); o.value = card[0]; group.appendChild(o); }); pick.appendChild(group); });
        const card = el('div'); card.style.cssText = 'background:#fbf5e6;color:#241f1c;border-radius:8px;padding:14px 16px;max-height:46vh;overflow:auto'; card.tabIndex = 0; card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'History card');
        const row = el('div', 'flex flex-wrap gap-2'), button = (text, title, run) => { const b = el('button', 'brass-btn px-2.5 py-1 rounded text-xs font-mono-tech', text); b.type = 'button'; if (title) b.title = title; b.addEventListener('click', run); row.appendChild(b); return b; };
        const show = () => {
          const one = CUH_CARDS.find(q => q[0] === CUH.at); pick.value = CUH.at; card.textContent = ''; card.scrollTop = 0;
          const title = el('h3', 'font-display', one[4]); title.style.cssText = 'font-size:1.15rem;color:#5b2a16;margin-bottom:6px'; card.appendChild(title);
          CUH_HEADS.forEach((head, i) => { const h = el('h4', '', head), p = el('p', '', one[5 + i]); h.style.cssText = 'font-weight:700;color:#8a4b22;margin-top:8px;font-size:0.8rem'; p.style.cssText = 'line-height:1.45'; card.append(h, p); });
          const h = el('h4', '', 'Sources'), list = el('ul'); h.style.cssText = 'font-weight:700;color:#8a4b22;margin-top:8px;font-size:0.8rem'; list.style.cssText = 'font-size:0.78rem;line-height:1.5';
          one[3].forEach(name => { const [text, url] = CUH_SRC[name], item = el('li'), a = (item.innerHTML = '<a target="_blank" rel="noopener noreferrer" style="color:#1f4e8c;text-decoration:underline"></a>', item.firstChild); I18N.keep(text); a.href = url; a.textContent = text; list.appendChild(item); });
          card.append(h, list); open.disabled = !cuhItem(one);
        };
        const step = by => { const order = CUH_SECTIONS.flatMap(([id]) => CUH_CARDS.filter(q => q[1] === id)), at = order.findIndex(q => q[0] === CUH.at); CUH.at = order[(at + by + order.length) % order.length][0]; show(); };
        pick.addEventListener('change', () => { CUH.at = pick.value; show(); });
        button('◀ Card before', '', () => step(-1)); button('Next card ▶', '', () => step(1));
        const open = button('Open its drawing', 'Opens the plate or generator this card is about', () => { const key = cuhItem(CUH_CARDS.find(q => q[0] === CUH.at)); if (key) { close(); openLibItem(key); } });
        const print = el('div', 'space-y-2'); print.style.cssText = 'border-top:1px solid rgba(217,173,68,0.3);padding-top:10px';
        print.innerHTML = `<div class="text-xs uppercase tracking-wider text-amber-300">Print the cards</div>
          ${radioRow('cuh-scope', [['one', 'This card'], ['section', 'This part of the list'], ['all', 'All cards']], CUH.scope)}
          ${radioRow('cuh-per', [['2', 'Two on a page'], ['1', 'One on a page']], CUH.per)}
          ${radioRow('cuh-paper', [['a4', 'A4'], ['letter', 'US Letter']], CUH.paper)}
          <label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" id="cuh-picture"> With the drawing</label>
          <div class="flex justify-end"><button type="button" class="brass-btn px-3 py-1.5 rounded text-xs font-mono-tech" id="cuh-save">Save PDF</button></div>`;
        const box = print.querySelector('#cuh-picture'); box.checked = CUH.picture; box.addEventListener('change', () => { CUH.picture = box.checked; });
        [['cuh-scope', 'scope'], ['cuh-per', 'per'], ['cuh-paper', 'paper']].forEach(([name, key]) => print.querySelectorAll(`input[name="${name}"]`).forEach(input => input.addEventListener('change', () => { if (input.checked) CUH[key] = input.value; })));
        print.querySelector('#cuh-save').addEventListener('click', async e => {
          const b = e.currentTarget; b.disabled = true;
          try {
            try { localStorage.setItem('atelier-paper-size', CUH.paper); } catch (err) { /* ignore */ }
            const now = CUH_CARDS.find(q => q[0] === CUH.at), cards = CUH.scope === 'one' ? [now] : CUH_CARDS.filter(q => CUH.scope === 'all' || q[1] === now[1]);
            await new Promise(done => setTimeout(done, 30));
            const n = await savePagesPDF(cuhPages(cards, CUH.paper, CUH.per, CUH.picture), { title: TX('History cards'), subtitle: '', params: '', stamp: new Date().toLocaleString() }, 'history-cards-' + (CUH.scope === 'one' ? now[0] : CUH.scope === 'all' ? 'all' : now[1]) + '-' + CUH.paper + '.pdf');
            showToast(n === 1 ? TX('Saved the page with the history cards.') : TX('Saved {1} pages with history cards.', n));
          } catch (err) { console.error(err); showToast('The cards could not be saved.'); }
          b.disabled = false;
        });
        body.append(intro, pick, card, row, print);
        show();
      }, 44);
    }
    toolButton({ id: 'btn-history', label: 'History', title: 'Where this drawing comes from: a short card with its sources, to read or to print', modes: ['guided', 'practice', 'generators', 'lissajous'], run: () => cuhOpen() });
