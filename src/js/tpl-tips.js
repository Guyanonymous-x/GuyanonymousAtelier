    /**
     * V6.1: a "Printing tips" panel for the classroom tools that are used again and again (rulers, counters, play
     * money, clocks …): the paper to print on, how to make it last, how to cut it and keep it. Dave, 17 December
     * 2026: "for many of the teacher printable tools, like rulers, that can be used again and again, advice on how to
     * print them best/what material/and similar suggestions in a suitable panel would make sense."
     * A template adds PRINT_TIPS.param() to its params and, first thing in its draw, calls
     * A = PRINT_TIPS.reserve(g, P, A, 'kind'): the panel is drawn at the foot of the page and the rest of A is returned.
     */
    const PRINT_TIPS = (() => {
      const TIPS = {
        measure: ['Print at 100% (Actual size), never Fit to page, and check the test line with a real ruler before use.',
          'Card stock (160 to 200 g/m²) makes a stiff tool. On plain paper, glue it to light card such as a cereal box.',
          'Cut the measuring edge with a paper cutter, or with a craft knife against a metal ruler: a clean, straight edge measures best.',
          'Laminate it, or cover it with clear packing tape, so it lasts the year.',
          'For a see-through tool you can read through, print it on transparency film made for your printer (laser or inkjet).'],
        protractor: ['Print at 100% (Actual size), never Fit to page, and check the test line with a real ruler before use.',
          'Best on transparency film made for your printer (laser or inkjet), so you can see the angle through it. The wrong film can melt or smear.',
          'On paper or card, cut along the outer edge and the straight base, and poke a small hole at the centre point to line it up on the vertex.',
          'Let inkjet film dry for a few minutes before you touch it, then cut with sharp scissors.'],
        film: ['Print on transparency film made for your kind of printer (laser or inkjet). The wrong film can melt or smear.',
          'Print at 100% (Actual size) and check the test line with a real ruler before use.',
          'Let inkjet film dry for a few minutes before you touch it, then cut with sharp scissors.'],
        pieces: ['Card stock or heavy paper is easier to pick up and lasts longer. Coloured paper works well with the black-and-white version.',
          'Laminate the whole sheet before cutting: the pieces last for years and wipe clean.',
          'Cut the straight rows with a paper cutter first, then the single pieces with scissors.',
          'Keep each set in a labelled envelope or zip bag, one set for each student or group.'],
        money: ['Print the bills on plain or light-coloured paper and the coins on card stock.',
          'Laminate the coins before cutting if they will be handled a lot.',
          'An egg carton or a muffin tin makes a good till for sorting coins.',
          'Keep each set in a labelled envelope. The words PLAY MONEY stay on every piece.'],
        clock: ['Print on card stock so the face stays flat and the hands turn smoothly.',
          'Push a sharp pencil through the centre dots onto an eraser to make the holes, then join the hands with a paper fastener (brad).',
          'Laminate the face before putting it together, so students can write on it with a dry-erase marker.'],
        spinner: ['Card stock keeps the spinner flat. Laminate it so it can be written on with a dry-erase marker.',
          'To spin: hold a pencil point on the centre dot, put a paper clip round it, and flick the clip.',
          'A brad and a cut-out arrow also work: make the hole bigger than the brad so it turns freely.'],
        mat: ['Laminate the mat or slide it into a clear sheet protector: students can write on it with a dry-erase marker and wipe it clean.',
          'Print it on card stock to keep at each desk, or at 11 by 17 for a wall chart.'],
        fold: ['Card stock up to about 160 g/m² folds well; thicker card cracks.',
          'Score the fold lines first: run an empty ballpoint pen along a ruler over each line, then fold.',
          'Glue stick or double-sided tape holds the tabs; hold each one for a moment while it sets.'],
        cards: ['Card stock makes cards that can be shuffled and dealt. Print on coloured card to tell sets apart.',
          'Laminate the sheet before cutting so the cards last and wipe clean.',
          'Keep each set in a labelled envelope or with an elastic band.']
      };
      const param = () => pBool('tips', 'Printing tips panel', true);
      // the height of the panel for a kind at width w (0 when it is turned off)
      function height(g, P, w, kind) {
        if (P.tips === false || !TIPS[kind]) return 0;
        const size = 2.7, lh = size * 1.38;
        let n = 0; TIPS[kind].forEach(t => { n += METRIC.wrapLines(g, t, w - 9, size).length; });
        return 7.5 + n * lh + 2;
      }
      function draw(g, P, x, y, w, kind) {
        const h = height(g, P, w, kind); if (!h) return 0;
        const size = 2.7, lh = size * 1.38;
        g.layer('Printing tips', () => {
          g.rect(x, y, w, h, { c: '#9aa5b1', w: 0.3 }, '#f4f6f8');
          METRIC.fit(g, 'Printing tips', x + 3, y + 5, w - 6, { size: 3.2, bold: true, c: '#34495e' });
          let yy = y + 5 + 4.2;
          TIPS[kind].forEach(t => {
            g.circle(x + 4.2, yy - 0.9, 0.55, null, '#34495e');
            yy = METRIC.para(g, t, x + 6.5, yy, w - 9, { size, lh, c: '#3a3a3a' });
          });
        });
        return h;
      }
      // draws the panel at the foot of A and returns the area left above it
      function reserve(g, P, A, kind) {
        const h = height(g, P, A.w, kind); if (!h) return A;
        draw(g, P, A.x, A.y + A.h - h, A.w, kind);
        return { x: A.x, y: A.y, w: A.w, h: A.h - h - 3 };
      }
      return { TIPS, param, height, draw, reserve };
    })();
