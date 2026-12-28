    // V10.1, reference sheet 35 of 50 (1143): hand tools, screws, nails and drill bits. Every page here was opened on 2026-12-22: ccohs.ca (Hand Tools: General Operation, Hammers, Screwdrivers, Wrenches, Pliers and Wire Cutters; Powered Hand Tools: Drills; the French pages at cchst.ca for the names), Wikipedia (List of screw drives, Screw, Nail (fastener), Drill bit, Hammer, Hacksaw, Chisel), bobvila.com (pilot holes, types of screws, types of drywall anchors, how to use a hammer), handyskook.ca (wood screw size chart), leevalley.com (Robertson bits: colours and sizes), millardlumber.com and constructionmanuals.tpub.com (length of a nail), wikiHow (Find a Stud, Remove a Stripped Screw, Use a Hammer Safely), canada.ca (chemical safety for DIY projects, lead-based paint), epa.gov (lead at home), and Google image searches for drill bits, nails, drywall anchors and hand tools, several pictures compared before drawing.
    // i18n-skip-start
    const TOOL_ART = (() => {
      const fix = v => +(+v).toFixed(2), DARK = '#111', EDGE = 0.9;
      const art = (wideU, tallU, body) => (x, y, wide, tall) => {
        const s = Math.min(wide / wideU, tall / tallU), ox = x + (wide - wideU * s) / 2, oy = y + (tall - tallU * s) / 2;
        return `<g transform="translate(${fix(ox)} ${fix(oy)}) scale(${s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(0.35 / s)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
      };
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`;
      const solid = (d, fill) => path(d, `fill="${fill || '#fff'}"`);
      const rect = (x, y, w, h, r, fill) => `<rect x="${fix(x)}" y="${fix(y)}" width="${fix(w)}" height="${fix(h)}" rx="${r || 0}" fill="${fill || '#fff'}"/>`;
      const circle = (x, y, r, fill) => `<circle cx="${fix(x)}" cy="${fix(y)}" r="${fix(r)}" fill="${fill || '#fff'}"/>`;
      const tube = (d, w) => path(d, `stroke-width="${w}"`) + path(d, `stroke="#fff" stroke-width="${fix(w - 2 * EDGE)}"`);
      const range = (from, to, step) => { const out = []; for (let v = from; v <= to + 1e-9; v += step) out.push(+v.toFixed(3)); return out; };
      const ring = (x, y, r, sides, turn) => range(0, sides - 1, 1).map(i => { const a = (turn || 0) + i * 2 * Math.PI / sides; return `${fix(x + r * Math.cos(a))} ${fix(y + r * Math.sin(a))}`; }).join('L');
      const shape = (x, y, r, sides, turn, fill) => solid(`M${ring(x, y, r, sides, turn)}Z`, fill);
      const flip = body => `<g transform="translate(0 60) scale(1 -1)">${body}</g>`;

      // sixteen hand tools, each in a room of 100 × 60
      const tool = {
        hammer: art(100, 60, rect(28, 25, 66, 10, 4) + path('M62 25V35M62 28H92M62 32H92', 'stroke-width="0.5"') + solid('M14 24C14 13 22 6 40 5C33 10 30 15 30 24V38H27V43H29V52H15V43H17V38H14Z') + path('M20 19C22 13 27 9 34 7')),
        driver: art(100, 60, rect(42, 28, 44, 4) + solid('M84 28L89 25.5H96V34.5H89L84 32Z') + solid('M8 22H34Q38 22 40 26V34Q38 38 34 38H8Q4 38 4 34V26Q4 22 8 22Z') + path('M9 26H34M9 30H34M9 34H34', 'stroke-width="0.5"') + rect(40, 26.5, 4, 7)),
        hexkey: art(100, 60, solid('M12 8H20V38Q20 43 25 43H92V51H24Q12 51 12 39Z') + path('M16 8V39Q16 47 24 47H92', 'stroke-width="0.4"') + shape(62, 22, 12, 6, 0) + shape(62, 22, 8, 6, 0)),
        slip: art(100, 60, tube('M58 31C44 42 28 49 7 49', 9) + tube('M58 29C44 18 28 11 7 11', 9) + solid('M52 25C58 15 74 16 96 26V29.6H79Q72 24 65 29.6L58 35Z') + flip(solid('M52 25C58 15 74 16 96 26V29.6H79Q72 24 65 29.6L58 35Z')) + path(range(81, 95, 2).map(x => `M${x} 29.6v-2M${x} 30.4v2`).join(''), 'stroke-width="0.4"') + solid('M51 30A5 5 0 0 1 56 25H61A5 5 0 0 1 61 35H56A5 5 0 0 1 51 30Z') + circle(60.5, 30, 3.4)),
        needle: art(100, 60, tube('M50 31C38 41 26 48 7 49', 8) + tube('M50 29C38 19 26 12 7 11', 8) + solid('M46 26C50 20 58 21 62 24L98 28.6V29.7H56L50 34Z') + flip(solid('M46 26C50 20 58 21 62 24L98 28.6V29.7H56L50 34Z')) + path(range(78, 96, 2).map(x => `M${x} 29.7v-1.2M${x} 30.3v1.2`).join(''), 'stroke-width="0.35"') + circle(53, 30, 4.2)),
        cutter: art(100, 60, tube('M60 31C46 42 30 49 8 49', 9) + tube('M60 29C46 18 30 11 8 11', 9) + solid('M55 24C62 14 78 14 90 29.6H66L60 35Z') + flip(solid('M55 24C62 14 78 14 90 29.6H66L60 35Z')) + path('M70 29.4Q78 22 87 28.6M70 30.6Q78 38 87 31.4', 'stroke-width="0.5"') + circle(63, 30, 4.6)),
        adjust: art(100, 60, solid('M10 21L60 25V36L10 39Q4 38 4 30Q4 22 10 21Z') + circle(11, 30, 3) + path('M22 26L56 28.5V32.5L22 34Z', 'stroke-width="0.5"') + solid('M74 35H78V41H95V50C88 54 78 53 74 49Z') + solid('M57 25C61 12 76 5 95 8V19H78V35H74V49C66 49 59 45 57 36Z') + rect(62, 35, 8.5, 9) + path('M62 38L70.5 36M62 40.5L70.5 38.5M62 43L70.5 41', 'stroke-width="0.5"')),
        combo: art(100, 60, rect(26, 26, 50, 8) + path('M32 28.5H70M32 31.5H70', 'stroke-width="0.4"') + circle(84, 30, 12) + shape(84, 30, 7.6, 12, 0) + `<g transform="rotate(-15 17 30)">${solid('M5 24.8H19V35.2H5A13 13 0 1 0 5 24.8Z')}</g>`),
        ratchet: art(100, 60, rect(6, 14, 34, 10, 4) + path('M10 17.3H36M10 20.7H36', 'stroke-width="0.4"') + rect(40, 16, 30, 6) + circle(80, 19, 12) + circle(80, 19, 8) + rect(77, 16, 6, 6) + circle(24, 46, 10) + shape(24, 46, 6.8, 6, 0) + circle(48, 47, 8) + shape(48, 47, 5.2, 6, 0) + circle(68, 48, 6.6) + shape(68, 48, 4, 6, 0)),
        saw: art(100, 60, solid('M32 16L97 25V31L' + range(0, 20, 1).map(i => { const x = 97 - i * 3, y = 31 + i * 0.75; return `${fix(x)} ${fix(y)}L${fix(x - 2.6)} ${fix(y + 2.6)}`; }).join('L') + 'L32 48Z') + solid('M34 13L15 12Q4 14 6 25L9 44Q11 53 21 52L34 50Q30 44 33 38V26Q30 20 34 13Z') + solid('M25 23Q14 20 14 28L16 40Q18 45 25 43Q22 33 25 23Z') + circle(30.5, 28, 1) + circle(30.5, 38, 1)),
        hacksaw: art(100, 60, tube('M22 40V15Q22 11 26 11H86Q90 11 90 15V44', 5) + solid('M16 42.5H95V46H16Z') + path('M18 46' + range(0, 36, 1).map(() => 'l1 1.4l1 -1.4').join(''), 'stroke-width="0.4"') + solid('M9 20Q14 16 20 18V30Q18 38 21 44L20 54Q12 58 6 53Q3 44 7 34Z') + circle(18.5, 44.3, 1.3) + circle(92.5, 44.3, 1.3)),
        tape: art(100, 60, rect(54, 43, 42, 7) + path(range(60, 92, 4).map((x, i) => `M${x} 43v${i % 2 ? 2.4 : 4}`).join(''), 'stroke-width="0.5"') + path('M96 42V56', 'stroke-width="1.8"') + solid('M12 18Q12 8 24 8H40Q58 8 58 26V48Q58 52 54 52H16Q12 52 12 48Z') + circle(34, 30, 14) + circle(34, 30, 10) + rect(28, 5.5, 12, 3.4, 1)),
        level: art(100, 60, rect(3, 20, 94, 20, 1.5) + path('M3 23H97M3 37H97', 'stroke-width="0.4"') + rect(37, 24.5, 26, 9, 4) + path('M45 24.5V33.5M55 24.5V33.5') + `<ellipse cx="50" cy="28.4" rx="4" ry="2.7" fill="#fff"/>` + circle(16, 30, 6.4) + rect(13.6, 24.8, 4.8, 10.4, 2) + path('M13.6 28.4H18.4M13.6 31.8H18.4', 'stroke-width="0.5"') + circle(84, 30, 6.4) + `<g transform="rotate(45 84 30)">${rect(81.6, 24.8, 4.8, 10.4, 2)}${path('M81.6 28.4H86.4M81.6 31.8H86.4', 'stroke-width="0.5"')}</g>`),
        knife: art(100, 60, solid('M75 29H84L97 41H75Z') + path('M81 29L94 41', 'stroke-width="0.5"') + solid('M8 22H58L78 28V41H10Q4 41 4 34V27Q4 22 8 22Z') + rect(36, 24, 14, 4, 1.4) + path('M40 24V28M43 24V28M46 24V28', 'stroke-width="0.5"') + circle(24, 32, 2)),
        clamp: art(100, 60, rect(30, 14, 12, 5, 1) + tube('M34 10H66Q76 10 76 20V32Q76 42 66 42H36', 8) + rect(33.4, 26, 5.2, 28) + path(range(28, 50, 2.2).map(y => `M33.4 ${y}l5.2 1.4`).join(''), 'stroke-width="0.5"') + rect(30, 23, 12, 4, 1) + rect(29.5, 38, 13, 8, 1) + tube('M22 55.5H50', 3.6)),
        chisel: art(100, 60, solid('M42 28L52 24.5H96V35.5H52L42 32Z') + path('M86 24.5V35.5') + solid('M8 22Q22 26 36 24V36Q22 34 8 38Q3 30 8 22Z') + rect(36, 25, 6, 10)),
      };

      // the tops of screws, 40 × 40
      const top = body => art(40, 40, circle(20, 20, 17) + body);
      const cross = (w, r) => solid(`M${20 - w} ${20 - r}H${20 + w}L${20 + w} ${20 - w}H${20 + r}V${20 + w}H${20 + w}V${20 + r}H${20 - w}V${20 + w}H${20 - r}V${20 - w}H${20 - w}Z`, '#ddd');
      const drive = {
        slot: top(rect(4, 17.6, 32, 4.8, 0, '#ddd')),
        phillips: top(solid('M17.8 9Q20 7.6 22.2 9L22.8 15.6Q23.6 16.4 24.4 17.2L31 17.8Q32.4 20 31 22.2L24.4 22.8Q23.6 23.6 22.8 24.4L22.2 31Q20 32.4 17.8 31L17.2 24.4Q16.4 23.6 15.6 22.8L9 22.2Q7.6 20 9 17.8L15.6 17.2Q16.4 16.4 17.2 15.6Z', '#ddd') + path('M17.2 17.2L22.8 22.8M22.8 17.2L17.2 22.8', 'stroke-width="0.5"')),
        pozi: top(cross(2.4, 11.5) + path('M12.4 12.4L9.4 9.4M27.6 12.4L30.6 9.4M12.4 27.6L9.4 30.6M27.6 27.6L30.6 30.6')),
        robertson: top(rect(12.6, 12.6, 14.8, 14.8, 0, '#ddd') + rect(15.2, 15.2, 9.6, 9.6, 0, '#bbb')),
        hex: top(shape(20, 20, 9.4, 6, 0, '#ddd')),
        torx: top(solid('M' + range(0, 71, 1).map(i => { const a = i * Math.PI / 36, r = 8.6 + 1.7 * Math.cos(6 * a); return `${fix(20 + r * Math.sin(a))} ${fix(20 - r * Math.cos(a))}`; }).join('L') + 'Z', '#ddd')),
        combi: top(rect(4, 18, 32, 4, 0, '#ddd') + rect(13.4, 13.4, 13.2, 13.2, 0, '#ddd')),
        bolt: art(40, 40, shape(20, 20, 18, 6, 0) + circle(20, 20, 14.6)),
      };

      // a screw lying down, 100 × 24: head on the left, thread from `from` to the tip
      const threads = (from, to, r, big, pitch, tip) => {
        const at = x => (tip && x > to - tip ? Math.max(0, (to - x) / tip) : 1), up = [], low = [], ribs = [];
        for (let x = from; x < to - 0.5; x += pitch) {
          const a = x + pitch * 0.5, b = a + pitch * 0.5;
          up.push(`${fix(x)} ${fix(12 - r * at(x))}`, `${fix(a)} ${fix(12 - big * at(a))}`); low.push(`${fix(x)} ${fix(12 + big * at(x))}`, `${fix(a)} ${fix(12 + r * at(a))}`);
          if (b < to - 1) ribs.push(`M${fix(a)} ${fix(12 - big * at(a))}L${fix(b)} ${fix(12 + big * at(b))}`);
        }
        const end = tip ? `${to} 12` : `${to} ${12 - r}L${to} ${12 + r}`;
        return solid(`M${up.join('L')}L${end}L${low.reverse().join('L')}Z`) + path(ribs.join(''), 'stroke-width="0.6"');
      };
      const heads = {
        flat: r => solid(`M4 2V22L14 ${12 + r}V${12 - r}Z`), bugle: r => solid(`M4 2V22Q11 ${13 + r} 17 ${12 + r}V${12 - r}Q11 ${11 - r} 4 2Z`),
        pan: () => solid('M13 2.5V21.5H9Q4 21 4 16V8Q4 3 9 2.5Z'), hex: () => rect(4, 2, 9, 20, 0.6) + path('M4 7.5H13M4 16.5H13'), round: () => solid('M13 2V22Q3 20 3 12Q3 4 13 2Z'),
      };
      const screw = (head, r, big, pitch, smooth, tip) => art(100, 24, (smooth ? rect(12, 12 - r, smooth - 12, 2 * r) : '') + threads(smooth || 13, 96, r, big, pitch, tip) + heads[head](r));
      const screws = {
        wood: screw('flat', 2.9, 4.6, 4.4, 40, 16), drywall: screw('bugle', 1.8, 4, 4.6, 0, 14), deck: screw('flat', 2.4, 4.6, 5, 36, 12), sheet: screw('pan', 2.6, 4.4, 3.4, 0, 10),
        machine: art(100, 24, threads(13, 92, 3.2, 4.2, 2.4, 0) + heads.round() + rect(66, 2, 11, 20, 0.6) + path('M66 7.5H77M66 16.5H77')), lag: screw('hex', 3.6, 5.8, 5.2, 42, 14),
      };
      // the shapes of heads seen from the side, 40 × 30, partly sunk into the board
      const sunk = (body, line) => art(40, 30, rect(2, 12, 36, 16, 0, '#eee') + body + (line || ''));
      const shank = (from) => rect(17.6, from, 4.8, 28 - from);
      const shapes = {
        flat: sunk(shank(18) + solid('M10 12H30L22.4 20H17.6Z')), oval: sunk(shank(18) + solid('M10 12H30L22.4 20H17.6Z') + solid('M10 12Q20 5 30 12Z')),
        pan: sunk(shank(12) + solid('M10 12V8Q10 4 14 4H26Q30 4 30 8V12Z')), round: sunk(shank(12) + solid('M10 12Q10 2 20 2Q30 2 30 12Z')), hexed: sunk(shank(12) + rect(9, 10, 22, 2) + rect(11, 2, 18, 8) + path('M16 2V10M24 2V10')),
      };

      // nails, 100 × 24
      const point = (x, r) => `L${x} ${12 - r}L98 12L${x} ${12 + r}`;
      const nail = (r, kind, headed) => {
        const rib = kind === 'ring' ? range(30, 86, 2.6).map(x => `M${x} ${12 - r - 0.8}L${x + 0.9} 12L${x} ${12 + r + 0.8}`).join('') : kind === 'spiral' ? range(22, 82, 6).map(x => `M${x} ${12 - r}C${x + 3} ${12 - r} ${x + 4} ${12 + r} ${x + 7} ${12 + r}`).join('') : kind === 'flute' ? `M16 ${12 - r * 0.4}H88M16 ${12 + r * 0.4}H88` : '';
        return art(100, 24, solid(`M8 ${12 - r}${point(90, r)}L8 ${12 + r}Z`) + path(rib, 'stroke-width="0.6"') + headed);
      };
      const nails = {
        common: nail(2.3, '', rect(4, 4, 3, 16, 1)), box: nail(1.5, '', rect(4, 5, 2.4, 14, 1)), finish: nail(1.6, '', solid('M9 10.4L7 8.8H4Q3 12 4 15.2H7L9 13.6Z')),
        brad: art(100, 24, solid('M28 11.1L72 11.1L76 12L72 12.9H28Z') + solid('M29 11.1V9.8H26V12.9H29Z')), roofing: art(100, 24, solid('M24 10H72L80 12L72 14H24Z') + rect(20, 1, 3, 22, 1)),
        ring: nail(2, 'ring', rect(4, 4.5, 3, 15, 1)), spiral: nail(2.3, 'spiral', rect(4, 4, 3, 16, 1)), masonry: nail(3, 'flute', solid('M10 9L7 5H4V19H7L10 15Z')), duplex: nail(2.2, '', rect(4, 5, 3, 14, 1) + rect(16, 4, 3, 16, 1)),
      };

      // drill bits, 100 × 24
      const flute = (from, to, r) => rect(from, 12 - r, to - from, 2 * r) + path(range(from, to - 9, 9).map(x => `M${x} ${12 + r}C${x + 4} ${12 + r} ${x + 5} ${12 - r} ${x + 9} ${12 - r}M${x + 3} ${12 + r}C${x + 6} ${12 + r} ${x + 6.4} ${12 - r} ${fix(Math.min(to, x + 11))} ${12 - r}`).join(''), 'stroke-width="0.6"');
      const bits = {
        twist: art(100, 24, rect(4, 8, 26, 8) + flute(30, 88, 4) + solid('M88 8L94 12L88 16Z')),
        brad: art(100, 24, rect(4, 8, 26, 8) + flute(30, 87, 4.6) + solid('M87 7.4H93L90 10.8L98 12L90 13.2L93 16.6H87Z')),
        masonry: art(100, 24, rect(4, 8.6, 26, 6.8) + flute(30, 87, 3.8) + solid('M84 6.6H90L95 12L90 17.4H84Z', '#bbb')),
        spade: art(100, 24, rect(4, 10.2, 60, 3.6) + rect(4, 9, 14, 6) + solid('M62 10.2L68 2H88V5L86 10L98 12L86 14L88 19V22H68L62 13.8Z') + circle(74, 12, 2.2)),
        hole: art(100, 24, rect(4, 9.4, 32, 5.2) + rect(32, 7, 8, 10, 1) + flute(78, 92, 2) + solid('M92 10L97 12L92 14Z') + solid('M40 1.5H78' + range(0, 6, 1).map(i => `L81 ${fix(1.5 + i * 3 + 1)}L78 ${fix(1.5 + (i + 1) * 3)}`).join('') + 'V22.5H40Z') + rect(50, 5, 16, 3.4, 1.7)),
        forstner: art(100, 24, rect(4, 9.4, 66, 5.2) + solid('M66 9.4L74 4H78V20H74L66 14.6Z') + solid('M78 1.5H92L88 11L95 12L88 13L92 22.5H78Z') + path('M78 6H90M78 18H90', 'stroke-width="0.6"')),
        sink: art(100, 24, rect(4, 8.6, 50, 6.8) + solid('M54 2H66L90 12L66 22H54Z') + path('M54 8L70 5.6M54 14L78 9.4M58 20L84 12', 'stroke-width="0.6"')),
        step: art(100, 24, rect(4, 8.4, 28, 7.2) + range(0, 6, 1).map(i => { const r = 10.6 - i * 1.5; return rect(32 + i * 8, 12 - r, 8, 2 * r); }).join('') + solid('M88 10.4L95 12L88 13.6Z') + path('M34 16Q60 14 90 12', 'stroke-width="0.6"')),
        driver: art(100, 24, rect(14, 6.4, 40, 11.2) + path('M14 10H54M14 14H54', 'stroke-width="0.5"') + rect(24, 7.4, 4, 9.2) + solid('M54 7.4H76V16.6H54Z') + solid('M76 7.4L90 10.6V13.4L76 16.6Z') + path('M76 12H90M80 8.4V11M80 13V15.6', 'stroke-width="0.6"')),
      };

      // what holds in a hollow wall, 100 × 60, the wall cut through and seen from the side
      const wall = rect(34, 1, 11, 58, 0, '#ddd') + path('M34 1V59M45 1V59');
      const pin = to => rect(22, 28, to - 22, 4) + path(range(24, to - 3, 2.6).map(x => `M${x} 28l1.4 4`).join(''), 'stroke-width="0.5"') + solid('M16 24H22V36H16Q12 30 16 24Z');
      const anchor = {
        plug: art(100, 60, wall + rect(34, 24, 11, 12) + pin(84) + solid('M30 21H34V24H46L78 16V25L46 28H30Z') + flip(solid('M30 21H34V24H46L78 16V25L46 28H30Z')) + path('M52 22.4V27M60 20.4V26.4M68 18.4V25.6M52 37.6V33M60 39.6V33.6M68 41.6V34.4', 'stroke-width="0.5"')),
        threaded: art(100, 60, wall + rect(34, 21, 11, 18) + pin(30) + solid('M30 16H34V20L38 17L42 21L47 17L51 22L56 19L60 24L65 21.6L69 26L74 25L88 30L74 35L69 34L65 38.4L60 36L56 41L51 38L47 43L42 39L38 43L34 40V44H30Z') + path('M38 17L42 39M47 17L51 38M56 19L60 36M65 21.6L69 34', 'stroke-width="0.6"')),
        molly: art(100, 60, wall + rect(34, 24, 11, 12) + pin(92) + rect(30, 19, 4, 22) + rect(74, 24, 12, 12) + tube('M46 25L52 9L74 26', 3.6) + tube('M46 35L52 51L74 34', 3.6)),
        toggle: art(100, 60, wall + rect(34, 20, 11, 20) + pin(94) + tube('M64 28L48 7', 5.4) + tube('M64 32L48 53', 5.4) + rect(60, 25, 8, 10, 1.5) + rect(24, 22, 4, 16)),
      };

      return { tool, drive, screws, shapes, nails, bits, anchor, path, rect, fix, range };
    })();
    // i18n-skip-end

    REF11.make(1143, 'ref-tools', 'Hand tools, screws, nails and drill bits',
      'Sixteen hand tools and what each is for, reading a tape measure, screw heads and sizes, nails, drill bits, what holds in a wall, and safe use, with drawings.',
      { web: 'drawn', group: 'home', tags: 'home class', grades: '46 79 1012' },
      [['tools', 'Hand tools'], ['screws', 'Screws'], ['sizes', 'Measuring, and screw sizes'], ['nails', 'Nails'], ['bits', 'Drill bits and drilling'], ['walls', 'Hanging things on a wall'], ['doing', 'Driving nails and drilling holes'], ['safe', 'Safe use and care'], ['quiz', 'Name the tool (practice page)', false]],
      [],
      (K) => {
        const { tool: T, drive: D, screws: S, shapes: H, nails: N, bits: B, anchor: A, path, rect, fix, range } = TOOL_ART;
        const { say, line } = K;
        // two inches of a tape measure, drawn much larger than life
        const ruler = (x, y, wide, tall) => {
          const inch = (wide - 12) / 2, left = x + 4, high = tall - 13;
          let out = rect(x, y, wide - 2, high).replace('<rect', '<rect stroke="#111" stroke-width="0.35"');
          range(0, 32, 1).forEach(i => { const long = i % 16 === 0 ? 0.78 : i % 8 === 0 ? 0.6 : i % 4 === 0 ? 0.46 : i % 2 === 0 ? 0.33 : 0.2; out += line(left + inch * i / 16, y, left + inch * i / 16, y + high * long, i % 16 ? 0.35 : 0.6); });
          [1, 2].forEach(i => { out += say(String(i), left + inch * i - 1.5, y + high - 2, 7, 700, 'end'); });
          [[2, '1/8'], [4, '1/4'], [6, '3/8'], [8, '1/2'], [10, '5/8'], [12, '3/4'], [14, '7/8'], [17, '1 1/16'], [20, '1 1/4'], [24, '1 1/2'], [28, '1 3/4']].forEach(([i, s]) => { out += line(left + inch * i / 16, y + high + 1, left + inch * i / 16, y + high + 4, 0.25) + say(s, left + inch * i / 16, y + high + 9, 4, 600, 'middle'); });
          return out;
        };
        // a nail through a thin board into a thick one
        const third = (x, y, wide, tall) => {
          const left = x + wide * 0.16, w = wide * 0.3, thin = tall * 0.24, mid = left + w / 2, edge = 'stroke="#111" stroke-width="0.35"';
          const mark = (from, to) => line(left + w + 5, from, left + w + 5, to, 0.35) + line(left + w + 3, from, left + w + 7, from, 0.35) + line(left + w + 3, to, left + w + 7, to, 0.35);
          return `<g ${edge}>${rect(left, y + 3, w, thin, 0, '#eee')}${rect(left, y + 3 + thin, w, tall - thin - 5, 0, '#fff')}${rect(mid - 4, y + 1.4, 8, 1.6)}${path(`M${fix(mid - 1.2)} ${fix(y + 3)}V${fix(y + 3 * thin - 1)}L${fix(mid)} ${fix(y + 3 + 3 * thin)}L${fix(mid + 1.2)} ${fix(y + 3 * thin - 1)}V${fix(y + 3)}Z`, 'fill="#fff"')}</g>`
            + mark(y + 3, y + 3 + thin - 0.4) + mark(y + 3 + thin + 0.4, y + 3 + 3 * thin) + say('One third in the thin board', left + w + 10, y + 3 + thin * 0.65, 4, 600) + say('Two thirds in the thick board', left + w + 10, y + 3 + thin * 2.1, 4, 600);
        };
        // the studs behind the wall, with an outlet beside one of them
        const studs = (x, y, wide, tall) => {
          const first = x + 14, step = (wide - 40) / 3, high = tall - 13, edge = 'stroke="#111" stroke-width="0.35"';
          let out = `<g ${edge}>${rect(x + 2, y, wide - 4, high)}</g>`;
          range(0, 3, 1).forEach(i => { const at = first + i * step; out += `<g stroke="#555" stroke-width="0.3" stroke-dasharray="2 1.3">${rect(at, y, 7, high, 0, '#eee')}</g>`; if (i < 3) out += line(at + 3.5, y + high + 4, at + 3.5 + step, y + high + 4, 0.35) + line(at + 3.5, y + high + 2, at + 3.5, y + high + 6, 0.35) + line(at + 3.5 + step, y + high + 2, at + 3.5 + step, y + high + 6, 0.35) + say('16 in (41 cm)', at + 3.5 + step / 2, y + high + 10, 3.6, 600, 'middle'); });
          const box = first + step + 7;
          out += `<g ${edge}>${rect(box, y + high * 0.52, 7, 10, 1)}${path(`M${fix(box + 2.3)} ${fix(y + high * 0.52 + 3)}v2M${fix(box + 4.7)} ${fix(y + high * 0.52 + 3)}v2`)}</g>`;
          return out + say('Outlet', box + 9, y + high * 0.52 + 6.5, 3.8, 600) + say('Stud', first + 9, y + 8, 3.8, 600);
        };
        const NAMES = ['level', 'hammer', 'cutter', 'hacksaw', 'clamp', 'driver', 'adjust', 'tape', 'needle', 'hexkey', 'chisel', 'saw'];
        const row = from => ['draw', 37, (x, y, wide, tall) => NAMES.slice(from, from + 4).map((key, i) => { const w = (wide - 12) / 4, at = x + i * (w + 4); return T[key](at, y, w, tall - 11) + say(`${from + i + 1}.`, at, y + tall - 3, 4.2, 700) + line(at + 7, y + tall - 2, at + w, y + tall - 2, 0.35); }).join('')];
        return {
          tools: ['Hand tools and what each is for',
            ['pics', 4, 20, [
              [T.hammer, 'Claw hammer', 'Drives nails with the flat face and pulls them out with the claw.'],
              [T.driver, 'Screwdriver', 'Turns screws. The tip must have the shape and the size of the hole in the screw.'],
              [T.hexkey, 'Hex key (Allen key)', 'Turns screws that have a six-sided hole. Often comes in the box with furniture.'],
              [T.slip, 'Slip-joint pliers', 'Hold and turn things of many sizes: the joint slides to open wider.'],
              [T.needle, 'Needle-nose pliers', 'Reach into tight places, hold small things and bend loops in wire.'],
              [T.cutter, 'Diagonal cutters', 'Cut wire, pins and small nails. They do not grip.'],
              [T.adjust, 'Adjustable wrench', 'One wrench for many nuts and bolts. Turn the little wheel until the jaws fit tightly.'],
              [T.combo, 'Combination wrench', 'Fits one size of nut or bolt: an open end for speed, a ring that slips less.'],
              [T.ratchet, 'Ratchet and sockets', 'A socket sits over the nut. The handle swings back and forth and turns it only one way.'],
              [T.saw, 'Hand saw', 'Cuts boards and plywood.'],
              [T.hacksaw, 'Hacksaw', 'Cuts metal and hard plastic pipe. The teeth point forward, so it cuts on the push.'],
              [T.clamp, 'C-clamp', 'Holds work still on a bench, or presses glued pieces together.'],
              [T.tape, 'Tape measure', 'Measures long and short lengths. The hook at the end holds on to an edge.'],
              [T.level, 'Spirit level', 'Shows whether a thing is flat or upright: the bubble sits between the two lines.'],
              [T.knife, 'Utility knife', 'Cuts cardboard, carpet and drywall. Draw the blade back in after every cut.'],
              [T.chisel, 'Wood chisel', 'Cuts away thin slices of wood, for example the place for a hinge.'],
            ]],
          ],
          screws: ['Screws',
            ['h', 'Look at the top: which screwdriver?'],
            ['pics', 4, 15, [
              [D.slot, 'Slot (flat)', 'The oldest kind. Slips easily: take a blade as wide as the slot.'],
              [D.phillips, 'Phillips', 'A cross with a pointed bottom. Sizes are written PH1, PH2, PH3.'],
              [D.robertson, 'Robertson (square)', 'Very common in Canada. The screw stays on the tip by itself.'],
              [D.torx, 'Torx (star)', 'Six rounded points. Sizes begin with a T. Slips very little.'],
              [D.hex, 'Hex socket (Allen)', 'A six-sided hole, for a hex key.'],
              [D.pozi, 'Pozidriv', 'Like Phillips with four extra thin lines. Needs its own tips: PZ.'],
              [D.combi, 'Combination', 'Takes two kinds of tip. Often found on switches and outlets.'],
              [D.bolt, 'Hex head', 'No hole: a wrench or a socket goes around it.'],
            ]],
            ['h', 'Look at the side: how does it sit?'],
            ['pics', 5, 12, [[H.flat, 'Flat head', 'Level with the wood'], [H.oval, 'Oval head', 'Sunk, with a low dome'], [H.pan, 'Pan head', 'Sits on top'], [H.round, 'Round head', 'Sits on top, higher'], [H.hexed, 'Hex washer head', 'Turned with a wrench']]],
            ['h', 'Which screw for what?'],
            ['pics', 3, 12, [
              [S.wood, 'Wood screw', 'Smooth near the head, so it pulls the top board down tight on the lower one.'],
              [S.drywall, 'Drywall screw', 'Thin and dark, with a head like a trumpet. For fixing drywall to studs, not for shelves.'],
              [S.deck, 'Deck screw', 'Like a wood screw, but coated or stainless so that it does not rust outside.'],
              [S.sheet, 'Sheet-metal screw', 'Thread up to the head. Cuts its own way into thin metal and plastic.'],
              [S.machine, 'Machine screw', 'The same thickness all along. Goes into a nut or a hole that already has a thread.'],
              [S.lag, 'Lag screw (lag bolt)', 'Big and strong, turned with a wrench. For posts, beams and heavy brackets.'],
            ]],
          ],
          sizes: ['Measuring, and screw sizes',
            ['h', 'Reading the inches on a tape measure'],
            ['p', 'The longest line between two numbers marks the half inch, then come quarters, eighths and, shortest, sixteenths. Here are two inches, drawn much larger than they are.'],
            ['draw', 30, ruler],
            ['table', ['Inches', '1/16', '1/8', '1/4', '3/8', '1/2', '3/4', '1'], [3, 2, 2, 2, 2, 2, 2, 2], [['Millimetres, about', '1.6', '3.2', '6.4', '9.5', '12.7', '19', '25.4']]],
            ['p', 'Measure twice, cut once. Put a small X on the piece you do not need.'],
            ['h', 'Sizes of wood screws'],
            ['p', 'The box says, for example, “#8 × 2 in”: number 8 thick and 2 inches long. A higher number is a thicker screw. The first hole (pilot hole) keeps the wood from splitting.'],
            ['table', ['Screw number', 'Thickness', 'First hole, soft wood', 'First hole, hard wood', 'Robertson tip'], [2, 3, 4, 4, 4], [
              ['#4', '2.8 mm', '1/16 in (1.6 mm)', '5/64 in (2 mm)', 'Yellow, size 0'],
              ['#6', '3.5 mm', '5/64 in (2 mm)', '3/32 in (2.4 mm)', 'Green, size 1'],
              ['#8', '4.2 mm', '3/32 in (2.4 mm)', '1/8 in (3.2 mm)', 'Red, size 2'],
              ['#10', '4.8 mm', '7/64 in (2.8 mm)', '1/8 in (3.2 mm)', 'Red, size 2'],
              ['#12', '5.5 mm', '1/8 in (3.2 mm)', '9/64 in (3.6 mm)', 'Black, size 3'],
            ]],
            ['small', 'Charts differ a little: try the hole on a scrap first. Soft wood: pine, spruce, cedar. Hard wood: oak, maple, birch.'],
            ['p', '**How long?** Through the top board and about two thirds of the way into the board below, but never out of the other side.'],
            ['h', 'When the screw will not turn'],
            ['dots', ['Nearly every screw tightens clockwise and loosens the other way: “righty-tighty, lefty-loosey”.', 'The hole in the screw is worn round: lay a wide rubber band over it, press the screwdriver in and turn.', 'The head sticks out: grip it with pliers and turn.', 'Still stuck: a screw extractor from the hardware store takes it out.']],
          ],
          nails: ['Nails',
            ['pics', 3, 12, [
              [N.common, 'Common nail', 'Thick, with a broad flat head. For building and framing.'],
              [N.box, 'Box nail', 'Like a common nail but thinner, so it splits thin wood less.'],
              [N.finish, 'Finishing nail', 'Small head that sinks below the surface. For trim. Fill the little hole and nobody sees it.'],
              [N.brad, 'Brad', 'A small, very thin nail for light trim, frames and crafts.'],
              [N.roofing, 'Roofing nail', 'Short, with a very wide head that holds shingles and roofing felt.'],
              [N.ring, 'Ring-shank nail', 'Rings around the nail make it hard to pull out. For floors and drywall.'],
              [N.spiral, 'Spiral nail', 'Twisted, so it turns as it goes in and grips well. For decks, floors and pallets.'],
              [N.masonry, 'Masonry nail', 'Hardened steel with grooves, for concrete and mortar. Safety glasses on: it can chip.'],
              [N.duplex, 'Double-headed nail', 'For something that will come down again. The upper head stays out for the claw.'],
            ]],
            ['h', 'How long should the nail be?'],
            ['p', 'About three times as long as the thin board is thick. Nail the thin board to the thick one, not the other way round. If the point would come out of the back, take a shorter nail.'],
            ['draw', 28, third],
            ['h', 'Penny sizes'],
            ['p', 'American boxes give the length in “pennies”, written with a d. Other boxes simply give inches or millimetres.'],
            ['table', ['Penny size', '2d', '4d', '6d', '8d', '10d', '12d', '16d', '20d'], [4, 2, 2, 2, 2, 2, 2, 2, 2], [['Inches', '1', '1 1/2', '2', '2 1/2', '3', '3 1/4', '3 1/2', '4'], ['Millimetres, about', '25', '38', '51', '64', '76', '83', '89', '102']]],
          ],
          bits: ['Drill bits and drilling',
            ['pics', 3, 12, [
              [B.twist, 'Twist bit', 'The everyday bit, for wood, metal and plastic. For the first hole before a screw.'],
              [B.brad, 'Brad-point bit', 'For wood. The small point in the middle keeps it from wandering, and the hole has clean edges.'],
              [B.masonry, 'Masonry bit', 'For brick, concrete and stone. A wider, very hard tip. Works best in a hammer drill.'],
              [B.spade, 'Spade bit', 'Fast, rough, wide holes in wood, for example for a cable. The back splinters: finish the hole from the other side.'],
              [B.hole, 'Hole saw', 'Cuts out a whole round piece, for a door knob or a pipe.'],
              [B.forstner, 'Forstner bit', 'A clean, wide hole in wood with a flat bottom. Best in a drill press.'],
              [B.sink, 'Countersink bit', 'Makes a cone-shaped hollow, so that a flat-head screw sits level with the wood.'],
              [B.step, 'Step bit', 'Many sizes in one, for thin sheet metal.'],
              [B.driver, 'Screwdriver bit', 'Does not drill. It turns screws with the drill, slowly.'],
            ]],
            ['h', 'What are you drilling into?'],
            ['table', ['Material', 'Drill bit', 'Good to know'], [3, 4, 7], [
              ['Wood', 'Twist, brad-point, spade', 'Clamp a scrap board behind it, and the back will not splinter.'],
              ['Metal', 'Twist bit marked HSS (high-speed steel)', 'Go slowly, with a drop of oil. For stainless steel: a cobalt bit.'],
              ['Brick, concrete', 'Masonry bit', 'Wear safety glasses and a dust mask, and do not breathe in the dust.'],
              ['Ceramic tile, glass', 'Tile bit or diamond bit', 'Go slowly, never with the hammer setting. Diamond bits are often cooled with water.'],
              ['Drywall', 'Twist bit', 'Very soft: hardly press at all.'],
            ]],
          ],
          walls: ['Hanging things on a wall',
            ['p', 'In most homes in Canada and the United States the walls are drywall on upright wooden or metal posts, called studs. Drywall alone is weak. Anything heavy belongs on a stud.'],
            ['h', 'Finding a stud'],
            ['draw', 46, studs],
            ['dots', ['Studs are usually 16 inches (41 cm) apart, counted from middle to middle. In older homes it can be 24 inches (61 cm).', 'Knock on the wall: between studs it sounds hollow, on a stud it sounds solid.', 'Outlets and switches are mostly fixed to the side of a stud. Measure from there.', 'A stud finder beeps or lights up. A strong magnet finds the nails or screws in the stud. Pipes can fool both.']],
            ['h', 'No stud? Then an anchor'],
            ['pics', 4, 25, [
              [A.plug, 'Plastic plug', 'Spreads when the screw goes in. For light things. Also for brick and concrete.'],
              [A.threaded, 'Threaded anchor', 'Screws into drywall by itself. Do not turn it too far, or it chews up the wall.'],
              [A.molly, 'Molly bolt', 'The metal sleeve folds out behind the wall and stays there.'],
              [A.toggle, 'Toggle bolt', 'Wings open behind the wall. One of the strongest. Needs a big hole.'],
            ]],
            ['p', 'The box says how much each kind holds, and which drill bit it needs. Stay well below that weight: a shelf gets fuller, and people pull on it.'],
          ],
          doing: ['Driving nails and drilling holes',
            ['h', 'Driving a nail'],
            ['steps', ['Put on safety glasses. Look behind you and above you before you swing.', 'Hold the hammer near the end of the handle. Hold the nail upright with the other hand.', 'Tap it lightly until it stands by itself. Take your fingers away.', 'Swing and let the weight of the hammer do the work. The face must meet the nail flat.', 'Near the end of a board, or in hard wood, first drill a hole a little thinner than the nail.']],
            ['p', 'Pulling one out: slide the claw under the head, lay a piece of scrap wood under the hammer to protect the surface, and pull the handle back slowly.'],
            ['small', 'Outside, use nails and screws marked galvanized (coated with zinc) or stainless. Pressure-treated wood needs fasteners whose box says that they are made for it: other metal rusts away in it.'],
            ['h', 'Drilling a hole'],
            ['steps', ['Put on safety glasses. Tie back long hair, and take off scarves, gloves that hang loose and long necklaces.', 'Take out the battery or pull the plug. Put in the bit, straight, and tighten it. Take out the chuck key if there is one.', 'Clamp the piece. Never hold it in one hand and drill with the other.', 'For the depth, wrap a bit of tape around the drill bit.', 'Begin slowly. Hold the drill straight and let the bit do the cutting.', 'For a big hole, drill a small one first. Slow down just before you come out of the back.', 'If the bit jams, stop. Take out the battery or the plug before you free it.']],
            ['h', 'Before you drill into a wall'],
            ['dots', ['Wires and pipes run inside walls, up and down and from side to side. Stay away from outlets, switches, taps and radiators, and use a detector that finds live wires.', 'Older homes: in Canada, a home built before 1991 may have lead paint, and one built before 1990 may have asbestos in plaster, tiles and insulation. In the United States, lead paint is more likely in homes from before 1978. Drilling and sanding make dust that is dangerous to breathe. Have it tested first.', 'If you rent, ask the owner. Removable adhesive hooks leave no holes.']],
          ],
          safe: ['Safe use and care',
            ['warn', 'Children use tools together with an adult. Everybody who hammers, saws or drills, and everybody who stands near, wears safety glasses.'],
            ['table', ['Do', 'Do not'], [1, 1], [
              ['Take the right tool, even if it means going to get it.', 'Do not use a screwdriver to pry, dig or chisel, or a wrench as a hammer.'],
              ['Clamp the work or lay it on a bench.', 'Do not hold it in your hand while you cut or turn a screw. The tip can slip into your palm.'],
              ['Cut away from yourself, with the other hand behind the blade.', 'Do not cut towards your body or your fingers.'],
              ['Pull a wrench towards you.', 'Do not push it: if it slips, your knuckles hit something. Do not lengthen the handle with a pipe.'],
              ['Hand a tool over with the handle first. Carry it with the point down.', 'Do not throw tools, and do not carry sharp ones in a pocket.'],
              ['Turn the electricity off at the panel before you open a switch or an outlet.', 'Do not trust a plastic handle. Only tools marked for electrical work protect you.'],
            ], { bold: false, shade: true }],
            ['h', 'Looking after tools'],
            ['dots', ['Look before you begin: is the head tight, the handle whole, the cord not worn? Do not use a tool that is damaged.', 'Keep blades sharp and covered. A dull blade needs more force, and then it slips.', 'Wipe tools clean and dry after use. Put a drop of oil on the joint of pliers and wrenches now and then.', 'Put old knife blades into a tin with a lid and tape it shut before it goes in the garbage.'], 1],
            ['h', 'A first tool box'],
            ['ticks', ['Claw hammer', 'Screwdriver with several tips', 'Tape measure', 'Spirit level', 'Adjustable wrench', 'Slip-joint pliers', 'Needle-nose pliers', 'Set of hex keys', 'Utility knife', 'Hand saw', 'Safety glasses', 'Mixed nails, screws and plugs'], 3],
            ['small', 'Be careful with gas lines, wiring, and walls that hold up the house. That work belongs to a licensed trade.'],
          ],
          quiz: ['Name the tool',
            ['p', 'Write the name under each tool.'],
            row(0), row(4), row(8),
            ['note', 'Word box: adjustable wrench, chisel, clamp, claw hammer, diagonal cutters, hacksaw, hand saw, hex key, level, needle-nose pliers, screwdriver, tape measure'],
            ['h', 'Which tool from this page?'],
            ['fields', 1, ['The picture hangs crooked:', 'The pipe is made of metal and too long:', 'The glued pieces must stay together until morning:', 'The ring fell behind the heater:']],
            ['small', 'Answers: 1 level, 2 claw hammer, 3 diagonal cutters, 4 hacksaw, 5 clamp, 6 screwdriver, 7 adjustable wrench, 8 tape measure, 9 needle-nose pliers, 10 hex key, 11 chisel, 12 hand saw. Questions: level, hacksaw, clamp, needle-nose pliers.'],
          ],
        };
      });
