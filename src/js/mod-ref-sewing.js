    // V10.1, reference sheet 39 of 50 (1147): sewing stitches, needles and fabrics. Every page here was opened on 2026-12-22: Wikipedia (Straight stitch, Backstitch, Blanket stitch, Whip stitch, Blind stitch, Ladder stitch, Tack (sewing), Gather (sewing), Hem, Seam (sewing), Seam allowance, Sewing needle, Sewing machine needle, Grain (textile), Selvage, Woven fabric, Knitted fabric, Zigzag stitch, Overlock, Pinking shears, Buttonhole, Thimble, Cotton, Linen, Wool, Silk, Polyester, Rayon, Denim, Flannel, Jersey (fabric), Felt), schmetzneedles.com (Sewing Machine Needle Guide: needle types and the sizes made), wikiHow (Sew a Button, Thread a Needle, How to Sew, Blind Stitch, Sew Blanket Stitch, Use a Sewing Machine, Hem a Pair of Pants), and Google image searches for the ladder stitch and the blind hem stitch, several drawings compared before drawing.
    // i18n-skip-start
    const SEW_ART = (() => {
      const fix = v => +(+v).toFixed(2), DARK = '#111';
      // a picture in its own units, set in the middle of the room it gets; outlines stay 0.35 mm
      const fit = (wideU, tallU, x, y, wide, tall) => { const s = Math.min(wide / wideU, tall / tallU); return { s, ox: x + (wide - wideU * s) / 2, oy: y + (tall - tallU * s) / 2 }; };
      const group = (f, body) => `<g transform="translate(${fix(f.ox)} ${fix(f.oy)}) scale(${f.s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(0.35 / f.s)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
      const art = (wideU, tallU, body) => (x, y, wide, tall) => group(fit(wideU, tallU, x, y, wide, tall), body);
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`;
      const thread = (d, w) => path(d, `stroke-width="${w || 1.3}"`);
      const under = d => path(d, 'stroke-width="0.5" stroke-dasharray="1.6 1.2"');
      const cloth = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;
      const hole = (x, y, r) => `<circle cx="${fix(x)}" cy="${fix(y)}" r="${fix(r)}" fill="#fff"/>`;
      const range = (from, to, step) => { const out = []; for (let v = from; v <= to + 1e-9; v += step) out.push(+v.toFixed(3)); return out; };
      const head = (x, y, deg, size) => { const turn = deg * Math.PI / 180, z = size || 2.4, one = turn + 2.6, two = turn - 2.6; return path(`M${fix(x + z * Math.cos(one))} ${fix(y + z * Math.sin(one))}L${fix(x)} ${fix(y)}L${fix(x + z * Math.cos(two))} ${fix(y + z * Math.sin(two))}`, 'stroke-width="0.7"'); };

      const running = art(100, 36, cloth(2, 4, 96, 28) + range(8, 84, 13).map(x => thread(`M${x} 18H${x + 8}`)).join(''));
      const basting = art(100, 36, cloth(2, 4, 96, 28) + range(6, 72, 22).map(x => thread(`M${x} 18H${x + 16}`, 0.9)).join(''));
      const backstitch = art(100, 36, cloth(2, 4, 96, 28) + range(8, 71, 9).map(x => thread(`M${x} 20H${x + 7.4}`)).join('')
        + path('M90 20Q86 10 81 14', 'stroke-width="0.7"') + head(81, 14, 150) + hole(90, 20, 0.7));
      const gather = art(106, 36, (() => {
        const top = range(4, 96, 4).map((x, i) => `${x} ${fix(8 + (i % 2 ? 1.2 : -1.2))}`).join(' '), low = range(4, 96, 8).map((x, i) => `${100 - x} ${fix(32 + (i % 2 ? 3 : -2))}`).join(' ');
        return path(`M${top} L${low} Z`, 'fill="#fff"') + range(12, 88, 8).map(x => path(`M${x} 16L${x + (x - 50) * 0.08} 29`, 'stroke-width="0.4"')).join('')
          + [11, 14].map(y => range(6, 92, 5).map(x => thread(`M${x} ${y}H${x + 2.6}`, 0.9)).join('')).join('')
          + thread('M96 11Q102 11 102 5', 0.9) + thread('M96 14Q104 15 104 8', 0.9);
      })());
      const whip = art(100, 36, cloth(4, 9, 94, 24) + cloth(2, 12, 94, 22)
        + range(8, 86, 10).map(x => thread(`M${x} 24L${x + 5} 8Q${x + 6} 4.6 ${x + 7} 7.6`) + under(`M${x + 7} 8L${x + 10} 24`)).join(''));
      const blanket = art(100, 36, cloth(2, 4, 96, 26) + range(10, 80, 10).map(x => thread(`M${x} 17V30.4H${x + 10}`)).join('') + thread('M90 17V30.4'));
      const ladder = art(100, 36, (() => {
        const rungs = range(10, 90, 8);
        return cloth(2, 2, 96, 13) + cloth(2, 21, 96, 13) + path('M2 13.4H98', 'stroke-width="0.25"') + path('M2 22.6H98', 'stroke-width="0.25"')
          + rungs.map(x => thread(`M${x} 15V21`, 1.1)).join('')
          + rungs.slice(0, -1).map((x, i) => under(i % 2 ? `M${x} 23.4H${x + 8}` : `M${x} 12.6H${x + 8}`)).join('');
      })());
      const blind = art(100, 36, cloth(2, 2, 96, 32) + cloth(2, 20, 96, 14) + path('M2 21.4H98', 'stroke-width="0.25"')
        + range(8, 80, 12).map(x => thread(`M${x - 0.7} 18.6H${x + 0.7}`, 0.9) + thread(`M${x + 0.7} 18.6L${x + 2.6} 20.6`, 0.6) + under(`M${x + 2.6} 21H${x + 11.3}`)).join(''));

      // hand needles, drawn larger than life: length, width, eye length, eye width, blunt tip
      const needle = (len, w, eyeL, eyeW, blunt) => art(20, 100, (() => {
        const top = (100 - len) / 2, bot = top + len, half = w / 2, tip = blunt ? 3 : 9;
        const end = blunt ? `Q${10 - half} ${bot} 10 ${bot}Q${10 + half} ${bot} ${10 + half} ${bot - tip}` : `L10 ${bot}L${10 + half} ${bot - tip}`;
        return path(`M${10 - half} ${top + half}V${bot - tip}${end}V${top + half}A${half} ${half} 0 0 0 ${10 - half} ${top + half}Z`, 'fill="#fff" stroke-width="0.6"')
          + `<ellipse cx="10" cy="${fix(top + half + 1 + eyeL / 2)}" rx="${eyeW / 2}" ry="${eyeL / 2}" fill="#fff" stroke-width="0.5"/>`;
      })());

      const twoHoles = art(60, 40, hole(30, 20, 15) + hole(30, 20, 12) + hole(25, 20, 2.2) + hole(35, 20, 2.2) + thread('M25 20H35', 2));
      const fourHoles = art(60, 40, hole(30, 20, 15) + hole(30, 20, 12) + [[25, 15], [35, 15], [25, 25], [35, 25]].map(([x, y]) => hole(x, y, 2)).join('') + thread('M25 15L35 25M35 15L25 25', 1.6));
      const shank = art(60, 40, cloth(4, 28, 52, 7) + `<rect x="14" y="10" width="32" height="7" rx="2" fill="#fff"/>` + thread('M27 17V28M33 17V28', 1) + thread('M26 19.5L34 21M26 22.5L34 24M26 25.5L34 27', 0.9));

      const woven = art(40, 40, cloth(2, 2, 36, 36) + range(0, 5, 1).map(row => range(0, 5, 1).map(col => {
        const x = 2 + col * 6, y = 2 + row * 6;
        return (row + col) % 2 ? `<rect x="${x + 1.6}" y="${y}" width="2.8" height="6" fill="#fff"/>` : `<rect x="${x}" y="${y + 1.6}" width="6" height="2.8" fill="#fff"/>`;
      }).join('')).join(''));
      const knit = art(40, 40, cloth(2, 2, 36, 36) + range(7, 31, 6).map(y => range(8, 32, 8).map(x => thread(`M${x - 3.4} ${y}Q${x - 1} ${y + 2.6} ${x} ${y + 5}M${x + 3.4} ${y}Q${x + 1} ${y + 2.6} ${x} ${y + 5}`, 0.9)).join('')).join(''));
      const felt = art(40, 40, (() => {
        let seed = 7; const next = () => (seed = (seed * 9301 + 49297) % 233280) / 233280; let out = cloth(2, 2, 36, 36);
        for (let i = 0; i < 70; i++) { const x = 5 + next() * 30, y = 5 + next() * 30, a = next() * 6.28, z = 2 + next() * 3; out += path(`M${fix(x)} ${fix(y)}q${fix(z * Math.cos(a))} ${fix(z * Math.sin(a))} ${fix(2 * z * Math.cos(a + 0.6))} ${fix(2 * z * Math.sin(a + 0.6))}`, 'stroke-width="0.35"'); }
        return out;
      })());

      // the grain of woven cloth, 100 × 62 units; the words are set by the sheet
      const grain = f => group(f, cloth(14, 6, 72, 50) + path('M19 6V56M81 6V56', 'stroke-width="0.4"')
        + range(9, 53, 4).map(y => hole(16.5, y, 0.45) + hole(83.5, y, 0.45)).join('')
        + path('M26 12V40', 'stroke-width="0.8"') + head(26, 12, -90) + head(26, 40, 90)
        + path('M24 48H76', 'stroke-width="0.8"') + head(24, 48, 180) + head(76, 48, 0)
        + path('M52 40L77 15', 'stroke-width="0.8"') + head(77, 15, -45) + head(52, 40, 135));

      return { fit, running, basting, backstitch, gather, whip, blanket, ladder, blind, needle, twoHoles, fourHoles, shank, woven, knit, felt, grain };
    })();
    // i18n-skip-end

    REF11.make(1147, 'ref-sewing', 'Sewing: stitches, needles and fabrics',
      'Hand stitches with drawings, buttons and hems, hand and machine needles, fabrics and grain, machine basics, and a sewing kit list.',
      { web: 'drawn', group: 'home', tags: 'home class', grades: '46 79 1012' },
      [['hand', 'Hand stitches'], ['button', 'Buttons and hems'], ['needles', 'Needles'], ['fabric', 'Fabrics and grain'], ['machine', 'Sewing machine basics'], ['kit', 'Sewing kit and safety']],
      [],
      (K) => {
        const ART = SEW_ART;
        const label = (f, text, ux, uy, anchor) => K.say(text, f.ox + ux * f.s, f.oy + uy * f.s, 3.4, 600, anchor || 'start');
        const grain = (x, y, wide, tall) => { const f = ART.fit(100, 62, x, y, wide, tall); return ART.grain(f) + label(f, 'Straight grain', 29, 27) + label(f, 'Cross grain', 50, 46, 'middle') + label(f, 'Bias', 68, 35) + label(f, 'Selvage', 16.5, 61, 'middle') + label(f, 'Selvage', 83.5, 61, 'middle'); };
        return {
          hand: ['Hand stitches',
            ['p', 'These eight stitches cover most sewing by hand. In the drawings a thick line is thread on top of the cloth, and a dashed line is thread behind it or inside a fold.'],
            ['pics', 3, 20, [
              [ART.running, 'Running stitch', 'In and out at even spaces. The base of all hand sewing. For light seams, quilting and mending.'],
              [ART.basting, 'Basting (tacking)', 'Long, quick running stitches that hold pieces together for a while. Pull them out once the real seam is sewn.'],
              [ART.backstitch, 'Backstitch', 'Each stitch goes back to meet the one before, so the line has no gaps. The strongest hand stitch: use it for seams that must hold.'],
              [ART.gather, 'Gathering', 'One or two rows of long running stitches near the edge. Pull the threads and the cloth bunches into small folds.'],
              [ART.whip, 'Whipstitch (overcast stitch)', 'The thread wraps over the edge again and again. It joins two edges and keeps a cut edge from fraying.'],
              [ART.blanket, 'Blanket stitch', 'Straight stitches with the thread lying along the edge. It finishes the edge of a blanket, of felt or of leather, and it looks good too.'],
              [ART.ladder, 'Ladder stitch (mattress stitch)', 'Small stitches inside two folded edges, crossing from one to the other. Pull the thread and the opening closes with no thread showing. For the last gap in a cushion or a stuffed toy.'],
              [ART.blind, 'Blind hem stitch', 'Each stitch catches only a thread or two of the outside cloth, then runs inside the fold of the hem. From the outside you can hardly see it.'],
            ]],
          ],
          button: ['Buttons and hems',
            ['h', 'Start and finish a thread'],
            ['steps', ['Thread the needle. Use one strand, or pull the thread through until the ends are even and sew with it doubled, for buttons and strong seams. A very long thread tangles.',
              'Knot the end: wrap it once around a fingertip, roll it off, and pull the loop tight. Start from the back, so that the knot stays there.',
              'To finish, make three or four tiny stitches in one place on the back, tie off, and cut, leaving a short tail.']],
            ['pics', 3, 20, [
              [ART.twoHoles, 'Two holes', 'Sew up through one hole and down through the other, several times.'],
              [ART.fourHoles, 'Four holes', 'Sew a cross, or two bars side by side. Copy the other buttons on the garment.'],
              [ART.shank, 'A thread shank', 'A short stem of thread under the button leaves room for the cloth around the buttonhole. Wrapping thread around it makes it strong.'],
            ]],
            ['h', 'Sew on a button'],
            ['steps', ['Thread the needle, double the thread and knot the ends together.',
              'Mark the place: it has to line up with the buttonhole.',
              'Come up from the back of the cloth through one hole of the button, and go down through the next one.',
              'Lay a straight pin across the top of the button, so that the stitches pass over it. This leaves a little slack for the shank. Sew through the holes several times, then take out the pin.',
              'Bring the needle up between the button and the cloth. Wrap the thread around the stitches under the button about six times: this is the shank.',
              'Push the needle to the back, make three or four small stitches there, and tie off.']],
            ['h', 'Fix a hem'],
            ['steps', ['Turn the garment inside out. Fold the edge up to the length you want, and measure so that both sides are the same. Pin it, and press the fold with an iron set right for the fabric.',
              'Fold the cut edge under once more so that it cannot fray, or finish it with a zigzag or an overcast stitch.',
              'Sew it with a blind hem stitch, catching only a thread or two of the outside cloth each time. Take out the pins and press again.']],
          ],
          needles: ['Needles',
            ['p', 'Hand needles come in types. Within one type, the higher the number, the thinner and shorter the needle: a size 12 is finer than a size 9. A size of one type is not the same as that size of another.'],
            ['pics', 6, 28, [[ART.needle(70, 3, 5, 1.2), 'Sharps'], [ART.needle(50, 3, 4, 1.2), 'Betweens'], [ART.needle(70, 3, 10, 1.4), 'Embroidery'], [ART.needle(70, 4, 12, 2, true), 'Tapestry'], [ART.needle(70, 4.4, 12, 2), 'Chenille'], [ART.needle(95, 1.6, 7, 0.8), 'Beading']]],
            ['small', 'The needles are drawn larger than life, to show their shape.'],
            ['table', ['Hand needle', 'Point, eye and length', 'Use it for'], [3, 5, 5], [
              ['Sharps', 'Sharp point, small round eye, medium length', 'Everyday hand sewing'],
              ['Betweens (quilting)', 'Shorter than sharps, small round eye', 'Small, even stitches: quilting, tailoring, fine handwork'],
              ['Embroidery (crewel)', 'Like a sharp, with a long eye', 'Several strands of embroidery floss'],
              ['Tapestry', 'Blunt tip, large eye', 'Yarn through canvas and loose weaves without splitting the threads'],
              ['Chenille', 'Large eye and a sharp point', 'Thick thread or ribbon through tightly woven cloth'],
              ['Darning', 'Long, with a blunt tip and a large eye', 'Mending holes with yarn'],
              ['Beading', 'Very thin and long, narrow eye', 'Beads and sequins'],
              ['Leather (glovers)', 'Three-sided point', 'Leather and vinyl, without tearing them'],
              ['Upholstery', 'Heavy and long, straight or curved', 'Furniture and thick fabric; the curved one reaches where a straight needle cannot'],
              ['Bodkin', 'Thick and long, with a round end and a long eye', 'Pulling elastic or ribbon through a casing'],
            ], { shade: true, size: 0.93 }],
            ['h', 'Sewing machine needles'],
            ['p', 'A machine needle has two sizes on the packet, such as 80/12. The first is the metric size, the thickness in hundredths of a millimetre: 80 is 0.80 mm. The second is the American size. The bigger the numbers, the thicker the needle: thin cloth takes a thin needle, thick cloth a thick one.'],
            ['table', ['Machine needle', 'Made for', 'Sizes made'], [3, 6, 3], [
              ['Universal', 'Everyday sewing of woven cloth and knits. A slightly rounded point.', '60/8 to 120/19'],
              ['Jersey (ball point)', 'Knits and some stretch fabrics', '70/10 to 100/16'],
              ['Stretch', 'Elastic knits and imitation suede. Its shape keeps stitches from being skipped.', '75/11 and 90/14'],
              ['Jeans (denim)', 'Denim and other thick woven cloth', '70/10 to 110/18'],
              ['Microtex (sharp)', 'Fine, delicate cloth and microfibre, with straight stitches', '60/8 to 90/14'],
              ['Quilting', 'Sewing through layers, as in a quilt', '75/11 and 90/14'],
              ['Leather', 'Leather and imitation leather', '70/10 to 110/18'],
              ['Embroidery', 'Machine embroidery thread', '75/11 and 90/14'],
            ], { shade: true }],
            ['small', 'Sizes as one needle maker (SCHMETZ) lists them. Most home machines take the standard needle called 130/705, also sold as HAx1 or 15x1. Check the manual of your machine.'],
          ],
          fabric: ['Fabrics and grain',
            ['pics', 3, 30, [
              [ART.woven, 'Woven cloth', 'Threads cross over and under each other at right angles. It stretches only a little, except on the bias. Cut edges fray.'],
              [ART.knit, 'Knit cloth', 'One thread in rows of loops. It stretches much more than woven cloth. Some knits run when cut.'],
              [ART.felt, 'Felt', 'Fibres pressed and matted together, with no threads and no grain: cut it in any direction.'],
            ]],
            ['h', 'Grain: which way the threads run'],
            ['draw', 50, grain],
            ['dots', ['Selvage: the edge the cloth was woven with. It does not fray.',
              'Straight grain: along the selvage, with the long threads (the warp). It stretches least. Most garment pieces are laid with it running from top to bottom.',
              'Cross grain: across the cloth, from selvage to selvage, with the weft. It stretches a little more.',
              'Bias: any slant across the threads, most of all at 45 degrees. Woven cloth stretches most on the bias.']],
            ['h', 'Common fabrics'],
            ['table', ['Fabric', 'Made from', 'What it is like'], [2.4, 4, 6], [
              ['Cotton', 'Fibres around the seeds of the cotton plant', 'Soft, lets air through, wears well. Woven or knit.'],
              ['Linen', 'Fibres from the stem of the flax plant', 'Strong, soaks up water and dries faster than cotton; cool in hot weather. Wrinkles easily.'],
              ['Wool', 'Hair of sheep, also of goats, rabbits, alpacas and camels', 'Can soak up about a third of its weight in water. Burns poorly and does not melt. Heat, water and rubbing can turn it into felt.'],
              ['Silk', 'Cocoons of the silkworm', 'Smooth and soft. One of the strongest natural fibres, but weaker when wet.'],
              ['Polyester', 'A plastic, made in a factory', 'Strong; stands up to water and wind. Mixed with cotton, it wrinkles and shrinks less. Can melt in a flame.'],
              ['Rayon (viscose)', 'Cellulose from wood, made into new fibres', 'Can feel like silk, cotton or linen. Many kinds shrink or lose their shape when wet.'],
              ['Denim', 'Cotton, woven in a twill', 'Sturdy, with diagonal lines. In blue denim only the lengthwise threads are dyed, so the inside looks white.'],
              ['Flannel', 'Wool, cotton or factory-made fibres', 'Soft woven cloth, often brushed to raise a fuzzy surface. Sheets, sleepwear, shirts.'],
              ['Jersey', 'Cotton, wool or factory-made fibres, knitted', 'Light and stretchy. T-shirts, underwear, baby clothes.'],
              ['Felt', 'Wool or factory-made fibres, matted', 'No grain. Soaks up sound and liquid.'],
            ], { shade: true }],
            ['small', 'Choose the machine needle by the cloth: a jersey needle for knits, a jeans needle for denim, a microtex needle for fine cloth, a universal needle for most other woven cloth.'],
          ],
          machine: ['Using a sewing machine',
            ['table', ['Part', 'What it does'], [3, 7], [
              ['Spool pin and thread guides', 'Hold the top thread and lead it to the needle.'],
              ['Bobbin', 'The small reel of lower thread, under the needle plate.'],
              ['Needle clamp screw', 'Holds the needle in place.'],
              ['Presser foot', 'Holds the cloth down and guides it under the needle.'],
              ['Presser foot lever', 'Lifts and lowers the presser foot.'],
              ['Stitch selector', 'Sets the kind of stitch, its length and its width.'],
              ['Reverse lever or button', 'Sews backward, to lock the start and the end of a seam.'],
              ['Foot pedal', 'The harder you press it, the faster the machine sews.'],
            ], { shade: true }],
            ['h', 'Good settings to start with'],
            ['dots', ['Straight stitch, 2.5 to 3.5 mm long: about 7 to 10 stitches per inch.',
              'Sew back and forth over a few stitches at the start and at the end of every seam (backstitch), so that it does not come undone.',
              'Seam allowance, the cloth between the edge and the stitching: most home sewing patterns use 1.5 cm (5/8 in), some 6 mm (1/4 in). Read the pattern.',
              'Zigzag stitch: for stretchy cloth, for buttonholes, and to keep cut edges from fraying.']],
            ['h', 'Keep cut edges from fraying'],
            ['table', null, [3, 7], [
              ['Zigzag', 'A zigzag stitch over the cut edge.'],
              ['Serger (overlock)', 'A machine that trims the edge and wraps it in thread as it sews.'],
              ['Pinking shears', 'Scissors with saw-toothed blades. They limit fraying but do not stop it.'],
              ['Folded edge', 'Turn the edge under twice and sew it down, as for a hem.'],
              ['Overcast by hand', 'A whipstitch over the cut edge.'],
            ]],
            ['small', 'Every machine is threaded a little differently. Follow the drawings in your manual or printed on the machine.'],
          ],
          kit: ['A basic sewing kit',
            ['ticks', ['Hand needles in a few sizes', 'Pins and a pincushion', 'Thread in black, white and a few colours', 'Fabric scissors, used only on cloth', 'Small scissors or snips for thread', 'A seam ripper, to take out stitches', 'A tape measure', 'A thimble, to push the needle', 'Fabric chalk or a washable marker', 'A needle threader', 'Safety pins', 'An iron and an ironing board'], 2],
            ['h', 'Safe sewing'],
            ['dots', ['Keep needles and pins in a pincushion or a case, never in your mouth or loose on the floor. With children, count them back in at the end.',
              'Keep your fingers away from the machine needle, and go slowly at first.',
              'Pull out each pin before the machine needle reaches it.',
              'Turn the machine off before you change the needle or the presser foot, or clean it.',
              'An iron stays hot for a long time. Unplug it when you finish, and stand it out of reach of small children.',
              'Cut away from your body, and pass scissors handles first.']],
            ['h', 'My notes'],
            ['lines', 5],
          ],
        };
      });
