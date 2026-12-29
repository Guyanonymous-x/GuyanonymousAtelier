    /**
     * V12.3, sheet 1840: nineteen repeating line patterns (Dave, 29 December 2026: "add all the patterns found here: Z:\GuysApps\Guyanonymous_StainedGlass_Bugs\out_pat",
     * "adjust the scale to fit letter size paper", "They're just patterns. do thaem as that. don't add a number.", "I didnt' tell you to do them as stained glass.").
     * Each pattern is drawn as black lines, as large as it fits on one page of the paper chosen: no colours, no numbers, no list.
     * The lines are in GLASS_PAT_DATA (src/js/glasspat.js, made by tools/make-glass-patterns.py). The twentieth pattern of that folder ("half drop") had the very
     * same lines as "Eight-fold star, wide" and is left out.
     */
    const GLASS_PAT = (() => {
      // the names once more, as words to translate; in the order of the data (checked at the start)
      const NAMES = ['Honeycomb', 'Kites', 'Tumbling cubes', 'Cairo tiling', 'Floret pentagons', 'Eight-fold star, slim, open', 'Eight-fold star, slim, with octagons', 'Eight-fold star, wide', 'Six-fold star, slim',
        'Six-fold star, wide', 'Six-fold star with hexagons', 'Hexagon and square star', 'Twelve-fold star, open', 'Twelve-fold star with hubs', 'Four-petal flower', 'Flower of life', 'Fish scales', 'Ogee net', 'Waves'];
      // i18n-skip-start
      if (NAMES.join('|') !== GLASS_PAT_DATA.map(one => one[0]).join('|')) console.warn('line patterns: the names are not those of the data');
      // i18n-skip-end
      const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const CHOICE = GLASS_PAT_DATA.map(([name]) => [slug(name), name]), byId = new Map(GLASS_PAT_DATA.map(one => [slug(one[0]), one]));

      // the path of a pattern, read once: M, L and C, in mm of the pattern
      const paths = new Map();
      function steps(one) {
        if (!paths.has(one[0])) { const list = []; one[3].replace(/([MLC])([^MLC]*)/g, (all, kind, numbers) => { list.push([kind, ...numbers.trim().split(/[\s,]+/).map(Number)]); return ''; }); paths.set(one[0], list); }
        return paths.get(one[0]);
      }
      function draw(g, P, A) {
        const one = byId.get(P.gpPat) || GLASS_PAT_DATA[0], [name, wide, high] = one, under = P.gpName ? 8 : 0, scale = Math.min(A.w / wide, (A.h - under) / high);
        const left = A.x + (A.w - wide * scale) / 2, top = A.y + (A.h - under - high * scale) / 2, X = value => left + value * scale, Y = value => top + value * scale, c = g.c;
        c.save(); c.strokeStyle = '#000000'; c.lineWidth = +P.gpLine || 0.4; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
        steps(one).forEach(([kind, ...v]) => { if (kind === 'M') c.moveTo(X(v[0]), Y(v[1])); else if (kind === 'L') c.lineTo(X(v[0]), Y(v[1])); else c.bezierCurveTo(X(v[0]), Y(v[1]), X(v[2]), Y(v[3]), X(v[4]), Y(v[5])); });
        c.stroke(); c.beginPath(); c.rect(left, top, wide * scale, high * scale); c.stroke(); c.restore();
        if (P.gpName) g.text(TX(name), A.x + A.w / 2, top + high * scale + 6, { size: 3.6, align: 'center', c: '#555555' });
        return '';
      }
      const LINES = [['0.25', 'Thin'], ['0.4', 'Medium'], ['0.7', 'Thick'], ['1.2', 'Very thick']];
      defTemplate(1840, 'line-patterns', 'Repeating line patterns', 'Maths & drawing patterns',
        'Nineteen repeating patterns in black lines: honeycomb, kites, tumbling cubes, Cairo tiling, star patterns, flowers, fish scales, an ogee net and waves. Each fills one page.',
        [pSel('gpPat', 'Pattern', CHOICE[0][0], CHOICE), pSel('gpLine', 'Lines', '0.4', LINES), pBool('gpName', 'The name under the pattern', true)],
        draw, { page: { page: 'Letter' }, noHeader: true });
      return { CHOICE };
    })();
