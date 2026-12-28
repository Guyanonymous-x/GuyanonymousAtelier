    // V11.8, cooking step by step: 1682 to 1689. For children with an adult, for teens and for adults who are beginning. Checked on 2026-12-27: canada.ca (safe temperatures, storage, clean hands, separate boards, flour, poultry, allergens, measuring), inspq.qc.ca and mayoclinic.org (burns), healthlinkbc.ca and albertahealthservices.ca (choking), extension.illinois.edu and cambridgema.gov (fire in a pan). The recipes are our own; their amounts were compared with several ordinary recipes each.
    (() => {
      // i18n-skip-start
      const INK = '#1b2333', RED = '#e07a6a', YELLOW = '#f6d96b', BLUE = '#a9cdea', GREEN = '#9fce9a', BROWN = '#d3ad78', TOAST = '#c98f52', ORANGE = '#f0a552', GREY = '#dfe3ec', DARK = '#aeb8ca', WHITE = '#fff', PINK = '#ef9fb4', CREAM = '#f7ecd0', SKIN = '#c99a76', PURPLE = '#b79ad6';
      // each picture is drawn in a field of 64 by 40 and set in the middle of its place
      const put = inside => (x, y, wide, tall) => { const k = Math.min(wide / 64, tall / 40); return `<g transform="translate(${(x + (wide - 64 * k) / 2).toFixed(2)} ${(y + (tall - 40 * k) / 2).toFixed(2)}) scale(${k.toFixed(4)})" stroke="${INK}" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round" fill="none">${inside}</g>`; };
      const low = inside => put(`<g transform="translate(2.560 3.400) scale(.92)">${inside}</g>`); // for what stands high in the picture
      const path = (d, fill, more) => `<path d="${d}" fill="${fill || 'none'}" ${more || ''}/>`, disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || 'none'}"/>`, oval = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill || 'none'}"/>`, slab = (x, y, w, h, fill, round) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${round || 0}" fill="${fill || 'none'}"/>`;
      const thick = (d, colour, wide) => path(d, '', `stroke="${colour}" stroke-width="${wide}"`), rod = (d, colour, wide) => thick(d, INK, wide + 1.4) + thick(d, colour, wide);
      const turned = (x, y, angle, inside) => `<g transform="translate(${x} ${y}) rotate(${angle})">${inside}</g>`;
      const floor = y => path(`M2 ${y || 38}h60`);
      const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), at = (turn, far) => `${(x2 - Math.cos(a + turn) * far).toFixed(1)} ${(y2 - Math.sin(a + turn) * far).toFixed(1)}`; return path(`M${x1} ${y1}L${x2} ${y2}M${at(0.5, 3)}L${x2} ${y2}L${at(-0.5, 3)}`, '', 'stroke-width="1.1"'); };
      const clock = (x, y, r) => disc(x, y, r, WHITE) + path(`M${x} ${y - r * 0.7}V${y}L${x + r * 0.5} ${y + r * 0.3}`) + [0, 90, 180, 270].map(a => turned(x, y, a, path(`M0 -${r}v${r * 0.16}`))).join('');
      const steam = (x, y) => [0, 4, 8].map(d => path(`M${x + d} ${y}q-2-2 0-4t0-4`, '', 'stroke-width=".6"')).join('');
      const spoon = (x, y, angle, heap) => turned(x, y, angle, path('M4 0L19 -2', '', 'stroke-width="1.6"') + (heap ? path('M-3.8 0q3.800-6 7.600 0z', heap) : '') + path('M-4.500 0q0 3.400 4.500 3.400t4.500-3.400z', GREY));
      const glass = (x, y, w, h, layers) => { let at = y; return path(`M${x - w / 2} ${y - h}v${h}h${w}v-${h}z`, WHITE, 'stroke="none"') + (layers || []).map(([fill, high]) => { at -= high; return `<rect x="${x - w / 2}" y="${at}" width="${w}" height="${high}" fill="${fill}" stroke-width=".4"/>`; }).join('') + path(`M${x - w / 2} ${y - h}v${h}h${w}v-${h}`); };
      const pouring = (x, y, fill, k) => `<g transform="translate(${x} ${y}) scale(${k || 0.8})">` + path('M0 0L4-9.600L16-4.600L12 5z', WHITE) + path('M0 0L12 5L14.100 0z', fill, 'stroke-width=".4"') + path('M0 0L4-9.600L16-4.600L12 5z') + '</g>';
      // a bowl seen from the side; what is in it comes up to `full` (a share of its height)
      const bowl = (x, y, w, h, fill, full) => { const cup = (wide, high) => `M${x - wide / 2} ${y - high}h${wide}q-.6 ${high}-${(wide * 0.28).toFixed(1)} ${high}h-${(wide * 0.44).toFixed(1)}q-${(wide * 0.27).toFixed(1)} 0-${(wide * 0.28).toFixed(1)}-${high}z`; return path(cup(w, h), WHITE) + (fill ? path(cup(w * (0.72 + 0.26 * full), h * full), fill, 'stroke-width=".5"') : ''); };
      // a pot on a hot ring, from the side
      const pot = (x, w, h, fill, level) => thick(`M${x - w / 2 + 2} 37.500h${w - 4}`, RED, 2.2) + path(`M${x - w / 2} ${35.5 - h + 3}h-4v3h4M${x + w / 2} ${35.5 - h + 3}h4v3h-4`) + path(`M${x - w / 2} ${35.5 - h}v${h - 2}q0 2 2 2h${w - 4}q2 0 2-2v-${h - 2}z`, WHITE) + (fill ? path(`M${x - w / 2} ${35.5 - level}v${level - 2}q0 2 2 2h${w - 4}q2 0 2-2v-${level - 2}z`, fill, 'stroke-width=".5"') : '');
      // a pan from above, and one from the side
      const above = (x, y, r, inside) => rod(`M${x + r} ${y}h${60 - x - r}`, DARK, 2.6) + disc(x, y, r, GREY) + disc(x, y, r - 1.8, DARK) + (inside || '');
      const pan = inside => thick('M12 37.500h24', RED, 2.2) + rod('M40 30.500h19', DARK, 1.8) + (inside || '') + path('M6 28h36l-3 7.500H9z', DARK);
      const bits = (list, size) => list.map(([x, y, fill], i) => turned(x, y, i * 37, slab(-size / 2, -size / 2, size, size, fill, 0.4))).join('');
      const egg = (x, y, angle) => turned(x, y, angle || 0, path('M0-5q3.800 1.500 3.800 5.500T0 4.500T-3.800 .5Q-3.800-3.500 0-5z', CREAM));
      const whisk = (x, y, angle) => turned(x, y, angle, path('M0 0v-9', '', 'stroke-width="2.200"') + path('M0 0q-5 5-3.500 10q3.500 4 7 0Q5 5 0 0zM0 0q-2 6 0 12q2-6 0-12z', '', 'stroke-width=".7"'));
      const knife = (x, y, angle) => turned(x, y, angle, path('M0 0h18q4.500 0 6 4.500H0z', GREY) + rod('M-9 1.800h8', TOAST, 2));
      const board = (y, x, w) => slab(x || 6, y, w || 52, 3.5, BROWN, 1);
      const carrot = (x, y, angle, long) => turned(x, y, angle || 0, path('M0-1l-6-2M0 0h-6.500M0 1l-6 2', '', 'stroke="#5d9a5a" stroke-width="1.200"') + path(`M0-3q2-1 4 0L${long || 20} -.6q1 .6 0 1.200L4 3Q2 4 0 3z`, ORANGE));
      const hob = inside => slab(8, 3, 48, 34, GREY, 2) + [[20, 12], [44, 12], [20, 28], [44, 28]].map(([x, y]) => disc(x, y, 6.5, WHITE) + disc(x, y, 4, '')).join('') + inside;
      const slice = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})">` + path('M-6 6v-9q-2.500-1-2-3.500q.5-3 4-3h8q3.500 0 4 3q.5 2.500-2 3.500v9z', TOAST) + path('M-4.500 4.700v-8.700q-2.500-.8-2-2.500q.4-1.700 2.800-1.700h7.400q2.400 0 2.800 1.700q.5 1.700-2 2.500v8.700z', CREAM, 'stroke-width=".4"') + '</g>';
      const curds = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})">` + path('M-7 3q-3-2-1-4q0-4 4-3q2-3 5-1q4-1 4 2q4 1 2 4q-1 3-4 2q-3 2-5 0q-3 2-5 0z', YELLOW) + path('M-4 0q2-2 4 0M1 1q2-2 4 0', '', 'stroke-width=".5"') + '</g>';

      const A = {
        // before you cook
        hands: put(path('M20 2h14q4 0 4 4v4h-5V7H20z', GREY) + path('M35.500 11v16', '', 'stroke="#6ea7d3" stroke-width="2.200"') + rod('M2 32q14-4 22-6l11 1', SKIN, 5) + rod('M62 34q-12-6-20-7l-10 2', SKIN, 5) + rod('M28 24.500l9 1', SKIN, 2) + [[28, 20], [44, 21], [40, 17], [24, 19]].map(([x, y], i) => disc(x, y, 1.6 + (i % 2) * 0.7, WHITE)).join('') + slab(49, 6, 9, 13, GREEN, 1.5) + path('M53.500 6V3h-4')),
        claw: put(board(33) + path('M28 26q14 .5 23 5.500q-8 1.500-23 1.500z', ORANGE) + [[10, 31], [16, 31], [21, 31]].map(([x, y]) => oval(x, y, 1.5, 2.6, ORANGE)).join('') + path('M62 5L46 7q-9 1-14.500 5q-2.500 3-1.500 8q1 5 6 6l2.500-2q-3-2-2.500-5q6 1 11-1l15-4z', SKIN) + path('M36 18q-1-3 2-5M41.500 19q-1-3 2-5', '', 'stroke-width=".6"') + path('M25.500 11h3v20l-1.500 2-1.500-2z', GREY) + slab(24.8, 1, 4.4, 10, TOAST, 1.5)),
        halved: put(board(33) + path('M10 33q0-12 11-12t11 12z', CREAM) + arrow(21, 8, 21, 17) + path('M38 33q0-10 8-10t9 10z', CREAM) + path('M42 33v-9M46 33v-10M50 33v-9', '', 'stroke-width=".6"')),
        handle: put(hob(disc(44, 28, 8, WHITE) + disc(44, 28, 6.2, RED) + rod('M38 22L30 14', DARK, 2.4))),
        fire: put(path('M12 27q-3-7 3-12q0 4 3 5q0-8 6-13q0 7 5 9q1-3 0-5q7 6 4 16z', ORANGE) + path('M18 27q-1-4 2-6q1 2 2 2q1-4 3-6q1 4 3 5q2 2 1 5z', YELLOW) + rod('M40 30.500h19', DARK, 1.8) + path('M6 28h36l-3 7.500H9z', DARK) + path('M38 20l22-6', '', 'stroke-width="2.400"') + path('M47 17l-1-3 4-1.200 1 3') + arrow(56, 21, 45, 25)),
        shelves: put(slab(14, 1, 36, 38, WHITE, 2) + slab(17, 4, 30, 32, '#eaf3fa', 1) + path('M17 14h30M17 25h30') + carrot(24, 11.5, 0, 14) + disc(43, 11, 2.8, RED) + path('M22 25v-7h5v7zM23 18v-2h3v2', WHITE) + slab(31, 20, 12, 5, YELLOW, 0.8) + slab(21, 28.5, 22, 7.5, '#d6e7f4', 1) + path('M24 34q0-4 5-3.500t9 0q3 1 2 3.500z', PINK) + slab(20, 27, 24, 2, GREY, 0.6)),
        boards: put(slab(3, 12, 27, 18, GREEN, 2) + carrot(11, 21, 0, 15) + slab(34, 12, 27, 18, '#f3c9c1', 2) + path('M40 23q-1-6 5-6q8-1 10 3q1 5-6 5q-8 1-9-2z', PINK) + path('M44 21q4-2 7 0', '', 'stroke-width=".5"') + path('M32 5v31', '', 'stroke-dasharray="1.600 1.600"')),
        touch: put(floor() + path('M4 36q-1-8 8-8q12-1 13 4q1 6-8 6q-12 1-13-2z', PINK) + path('M9 33q5-3 9 0', '', 'stroke-width=".5"') + egg(33, 32.5, 8) + path('M43 18h16l-2 20H45z', GREY) + path('M41 14h20v4H41zM48 14v-3h6v3', DARK) + path('M48 22v12M51 22v12M54 22v12', '', 'stroke-width=".5"')),
        probe: put(floor() + slab(4, 36, 40, 2, GREY, 1) + path('M8 35.500q-2-12 12-13q20-2 20 8q0 5-6 5z', TOAST) + path('M24 29L50 12', '', 'stroke-width="1.500"') + disc(53, 10, 7, WHITE) + path('M53 10l3-3M48.500 10h1M53 5.500v1M57.500 10h-1')),
        // measuring
        level: put(`<g transform="translate(-15 -13) scale(1.7)">` + spoon(20, 25, 0, '') + path('M24.500 24.600q1.500-3.500 5-.7z', CREAM) + path('M20.500 24.800l1.500-13h3.600l-1.300 13z', GREY) + arrow(29, 16, 37, 16) + '</g>'),
        scoop: put(floor() + path('M14 22h20v16H14z', WHITE) + path('M14 22h20v16H14z', CREAM) + path('M15 22q9-9 18 0z', CREAM) + path('M34 25h13') + spoon(33, 7, -8, CREAM) + path('M28 11v4M31 12v4', '', 'stroke-dasharray=".5 1.600" stroke-width="1"')),
        eye: put(floor(35) + path('M10 9h22l-2 26H12z', WHITE) + path('M11 20h20.200l-1.200 15H12z', BLUE, 'stroke-width=".5"') + path('M32 13h6v13h-7M13 15h4M13 20h5M13 25h4M13 30h4') + path('M20 20h30', '', 'stroke-dasharray="1.600 1.600" stroke-width=".6"') + path('M50 20q5-6 11 0q-6 6-11 0z', WHITE) + disc(55.5, 20, 2.4, INK)),
        scale: put(floor() + path('M12 26h40l3 12H9z', GREY) + slab(24, 30, 16, 5, WHITE, 1) + path('M27 32.500h10', '', 'stroke-dasharray="1.500 1"') + path('M10 23.500h44v2.500H10z', DARK) + bowl(32, 23.5, 28, 14, CREAM, 0.6)),
        // scrambled eggs on toast
        crack: put(floor() + bowl(30, 38, 36, 15, YELLOW, 0.35) + path('M23 6q-7 1-7 7l3 3 2-3 3 3 2-3z', CREAM) + path('M37 6q7 1 7 7l-3 3-2-3-3 3-2-3z', CREAM) + path('M29 13q-2 5 1 7t2-7q-1.500-2-3 0z', WHITE, 'stroke-width=".5"') + disc(30.4, 17, 2.2, YELLOW)),
        beat: put(floor() + bowl(30, 38, 38, 18, YELLOW, 0.5) + whisk(34, 22, 24) + path('M17 14q4-5 9-3') + arrow(24, 10.5, 27.5, 12.5)),
        toast: put(floor() + slice(26, 15, 1) + slice(38, 15, 1) + slab(12, 19, 40, 18, GREY, 3) + path('M47 23v6', '', 'stroke-width="2"') + path('M14 38h4M46 38h4', '', 'stroke-width="1.600"')),
        melt: put(above(24, 20, 17, path('M14 23q-1-5 5-5q8-3 13 0q4 4-1 7q-8 3-12 1q-5 0-5-3z', YELLOW, 'stroke-width=".5"') + turned(23, 21, 15, slab(-3, -2.5, 6, 5, CREAM, 0.6)))),
        push: put(above(24, 20, 17, path('M11 21q2-12 15-12q12 2 12 12q-2 10-13 10q-13 0-14-10z', '#fbe9a5', 'stroke-width=".4"') + curds(18, 16, 0.8) + curds(19, 25, 0.75)) + turned(33, 18, -35, slab(-2, -4, 5, 8, GREEN, 1) + rod('M3.500 0h18', TOAST, 1.4)) + arrow(38, 30, 28, 30)),
        serve: put(oval(32, 24, 28, 12, WHITE) + oval(32, 24, 21, 8.5) + slice(28, 26, 1.6) + curds(27.5, 24, 1.2) + path('M46 26l5-3M46 23l4 3', '', 'stroke="#5d9a5a" stroke-width="1.200"')),
        // vegetable soup
        dice: put(board(33) + carrot(14, 29.5, 0, 12) + bits([[31, 31, ORANGE], [35, 31, ORANGE], [33, 28, ORANGE], [40, 31, GREEN], [44, 31, GREEN], [42, 28, GREEN], [49, 31, WHITE], [53, 31, WHITE], [51, 28, WHITE]], 3) + knife(29, 14, 12) + path('M8 20q0-6 5-6.500l1-3 1 3q5 .5 5 6.500q-1 4-6 4t-6-4z', PURPLE) + path('M14 13.500q-3 5 0 10.500M14 13.500q3 5 0 10.500', '', 'stroke-width=".5"')),
        soften: put(pot(28, 32, 18) + bits([[17, 33, ORANGE], [21, 32, GREEN], [25, 33, WHITE], [29, 32, ORANGE], [33, 33, GREEN], [37, 32, WHITE], [40, 33, ORANGE], [23, 29, WHITE], [31, 29, GREEN]], 3) + rod('M34 30L48 4', TOAST, 1.6) + steam(18, 14)),
        broth: put(pot(24, 32, 18, RED, 9) + bits([[14, 30, CREAM], [20, 32, ORANGE], [27, 31, CREAM], [34, 32, GREEN]], 3) + pouring(35, 10, YELLOW, 1) + path('M34.500 10.200q-7 0-8 15.500', '', `stroke="${YELLOW}" stroke-width="2"`)),
        simmer: put(pot(24, 32, 18, RED, 13) + path('M6 16l33-4', '', 'stroke-width="2"') + path('M21 13l-.4-3 4-.5 .4 3') + [[14, 26], [22, 25], [30, 27], [35, 25]].map(([x, y]) => disc(x, y, 1, WHITE)).join('') + steam(41, 16) + clock(55, 23, 7)),
        fork: put(pot(26, 34, 14, RED, 9) + path('M38 14l-9 8', '', 'stroke-width="1.600"') + path('M38 14L52 3', '', 'stroke-width="2.200"') + turned(26.5, 23.5, 40, slab(-4.5, -3.5, 9, 7, CREAM, 1)) + path('M31 17.500l-4 3.500M33 20l-4 3.500', '', 'stroke-width=".9"')),
        peas: put(pot(24, 32, 16, RED, 11) + path('M36 6l15-3 3 11-13 4z', GREEN) + [[34, 11], [31, 14], [35, 15], [29, 18], [33, 19], [27, 22]].map(([x, y]) => disc(x, y, 1.4, '#7dbb6f')).join('') + clock(56, 27, 6)),
        // pancakes
        dry: put(floor() + bowl(26, 38, 38, 18, CREAM, 0.55) + spoon(37, 9, -6, CREAM) + path('M33 13v7M36 14v7', '', 'stroke-dasharray=".5 1.600" stroke-width="1"') + whisk(20, 24, -28)),
        wet: put(floor() + path('M16 12h22l-2 26H18z', WHITE) + path('M17 24h20.200l-1.200 14H18z', CREAM) + disc(26, 30, 3, YELLOW) + path('M38 16h6v13h-7') + egg(52, 32, 20) + whisk(29, 19, 12)),
        fold: put(floor() + bowl(30, 38, 42, 19, CREAM, 0.6) + [[20, 31], [26, 34], [33, 30], [39, 32], [30, 27.5]].map(([x, y]) => oval(x, y, 1.6, 1.1, WHITE)).join('') + rod('M34 32L48 6', TOAST, 1.8) + path('M14 14q5-5 11-2') + arrow(22, 10.5, 26.5, 13.5)),
        ladle: put(above(24, 21, 17, disc(17, 17, 5.5, CREAM) + disc(30, 16, 5.5, CREAM) + disc(22, 29, 5.5, CREAM)) + path('M38 3l-7 9', '', 'stroke="none"') + path('M36 10q-5 1-5 5', '', 'stroke="none"')),
        bubbles: put(oval(32, 22, 27, 14, TOAST) + oval(32, 21, 24, 11.5, CREAM) + [[20, 18], [27, 14], [36, 15], [44, 19], [24, 25], [33, 22], [41, 26], [31, 29]].map(([x, y], i) => oval(x, y, 1.5 + (i % 3) * 0.4, 1.1 + (i % 3) * 0.3, WHITE)).join('')),
        flip: put(pan() + turned(22, 13, -24, oval(0, 0, 11, 3.4, TOAST) + path('M-11 0q0 3.400 11 3.400t11-3.400q0 5.400-11 5.400t-11-5.400z', CREAM)) + path('M40 22q3-14-10-18') + arrow(32, 4.6, 28, 3.6) + rod('M30 25L56 14', GREY, 1.4) + path('M16 27l14-3', '', 'stroke-width="1.800"')),
        // pasta with tomato sauce
        garlic: put(pan(bits([[14, 26.500, WHITE], [19, 26.500, CREAM], [24, 26.500, WHITE], [29, 26.500, WHITE], [34, 26.500, CREAM]], 3)) + rod('M30 26L44 6', TOAST, 1.6) + steam(12, 20)),
        sauce: put(pan(path('M8 28q14-7 32 0z', RED)) + [[16, 23], [24, 21.500], [31, 23.500]].map(([x, y]) => disc(x, y, 1, WHITE)).join('') + steam(20, 17) + clock(51, 14, 8)),
        salt: put(pot(24, 34, 20, BLUE, 15) + [[14, 27], [20, 30], [26, 26], [33, 29], [30, 23]].map(([x, y]) => disc(x, y, 1.2, WHITE)).join('') + spoon(36, 7, -8, WHITE) + path('M31 10v6M34 11v6', '', 'stroke-dasharray=".5 1.600" stroke-width="1"') + steam(12, 13)),
        boil: put(pot(24, 34, 20, BLUE, 15) + [0, 1, 2, 3, 4, 5].map(i => turned(13 + i * 4.6, 28 + (i % 2) * 3, 40 + i * 47, path('M-2.500-1h5l-.8 1 .8 1h-5l-.8-1z', YELLOW, 'stroke-width=".5"'))).join('') + rod('M30 28L40 4', TOAST, 1.6) + clock(54, 15, 8)),
        drain: put(path('M14 34h40l-3 5H17z', GREY) + path('M18 16h30q-1 14-10 14H28q-9 0-10-14z', WHITE) + path('M14 17h4M48 17h4', '', 'stroke-width="1.600"') + [[24, 21], [30, 21], [36, 21], [42, 21], [27, 25], [33, 25], [39, 25]].map(([x, y]) => disc(x, y, 0.8, INK)).join('') + path('M19 16q14-11 28 0z', YELLOW) + path('M24 13l5 1M32 11l5 2M38 14l4-1', '', 'stroke-width=".5"') + path('M27 31v3M33 31v3M39 31v3', '', 'stroke="#6ea7d3" stroke-width="1.300"')),
        toss: put(oval(32, 26, 28, 11, WHITE) + oval(32, 26, 21, 7.5) + path('M15 25q2-9 17-10q15 1 17 10q-6 6-17 6t-17-6z', YELLOW) + path('M20 20q3-8 12-8t13 8q-5 4-8 2t-7 2q-6 1-10-4z', RED) + path('M31 13q-1-5 5-6q1 5-5 6z', GREEN)),
        // snacks without a stove
        mash: put(floor() + bowl(28, 38, 40, 18, CREAM, 0.5) + [[18, 30], [23, 32], [21, 27.500], [36, 31], [31, 33], [38, 28]].map(([x, y]) => disc(x, y, 2.2, BROWN)).join('') + rod('M33 20L43 4', TOAST, 1.8) + turned(29, 27, 32, path('M-4 0l4-8 4 8', '', 'stroke-width="1.200"') + slab(-6, 0, 12, 2.6, GREY, 0.6))),
        mixIn: put(floor() + bowl(24, 38, 38, 17, '#e6cf9f', 0.6) + path('M36 14q0-6 7-6t7 6z', YELLOW) + path('M43 8v6M39 9l3 5M47 9l-3 5', '', 'stroke-width=".4"') + path('M40 17q-1.600 3 0 3.600t0-3.600z', YELLOW) + spoon(18, 11, -168, CREAM)),
        dip: put(oval(32, 27, 29, 11, WHITE) + oval(27, 23, 11, 5, WHITE) + oval(27, 23, 9, 3.8, '#e6cf9f') + turned(46, 25, 25, slab(-7, -1.500, 14, 3, ORANGE, 1)) + turned(46, 29.500, 12, slab(-7, -1.500, 14, 3, ORANGE, 1)) + turned(14, 31, -10, slab(-6, -1.500, 12, 3, GREEN, 1)) + turned(31, 14, -58, slab(-9, -1.500, 14, 3, GREEN, 1))),
        half: put(floor() + glass(28, 38, 18, 26, [[WHITE, 8]]) + spoon(42, 9, -8, WHITE) + arrow(38, 14, 32, 23)),
        fruit: put(floor() + glass(28, 38, 18, 26, [[WHITE, 8], ['#f3c9c1', 6]]) + [[22, 27], [27, 26.500], [32, 27.500], [35, 26.500]].map(([x, y], i) => disc(x, y, 2, i % 2 ? PURPLE : RED)).join('') + [[46, 34], [51, 35], [56, 34]].map(([x, y], i) => disc(x, y, 2.8, i % 2 ? PURPLE : RED)).join('')),
        crunch: put(floor() + glass(28, 38, 18, 26, [[WHITE, 7], ['#f3c9c1', 5], [WHITE, 6]]) + path('M19 20q9-8 18 0z', TOAST) + [[23, 18.500], [28, 17], [33, 18.500], [26, 19], [31, 19]].map(([x, y]) => oval(x, y, 1.4, 0.8, CREAM)).join('') + disc(28, 13, 2, RED)),
        spread: put(oval(26, 21, 23, 16, CREAM) + path('M11 22q2-10 14-10t15 9q-2 9-14 9T11 22z', WHITE, 'stroke-width=".5"') + turned(41, 13, 145, slab(-1, -1.600, 15, 3.200, GREY, 1.500)) + rod('M42 12.500L58 3', TOAST, 1.6)),
        lay: put(oval(32, 21, 26, 17, CREAM) + path('M14 22q3-5 8-3q5-4 10-1q6-3 10 0q6-1 8 4q-4 4-9 3q-5 3-10 1q-6 3-10 0q-5 1-7-4z', GREEN) + [[22, 21], [30, 22], [38, 21], [44, 22]].map(([x, y]) => disc(x, y, 3, '#d8efd0')).join('') + path('M18 25l6-1M26 26l6-1M34 25l6 1M42 26l5-1', '', `stroke="${ORANGE}" stroke-width="1.400"`)),
        roll: low(board(33) + path('M6 24h26v9H6z', CREAM, '') + path('M9 24v9M14 24v9M20 24v9', '', 'stroke-width=".3"') + oval(32, 28.5, 3, 4.5, WHITE) + path('M32 26q2 2 0 5q-2-2 0-3', GREEN) + [[43, 28], [54, 28]].map(([x, y]) => disc(x, y, 5, CREAM) + disc(x, y, 3.6, WHITE) + path(`M${x - 2} ${y}q2-3 4 0q-1 3-3 1`, GREEN) + disc(x + 0.6, y - 1.4, 0.8, ORANGE)).join('') + knife(34, 7, 78)),
      };
      const place = K => (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 3);
      // i18n-skip-end
      const about = (...more) => ({ web: 'drawn', group: 'cooking', tags: ['food', ...more].join(' ') });
      const RECIPE = [['recipe', 'The recipe'], ['more', 'Good to know']], FOODS = ['Food', 'How much', 'Allergen, and a swap'], ALLERGY = ['Allergen', 'Where it is', 'Swap'], WHAT = ['h', 'What you need'];
      const LABEL = 'Mixed and packaged foods can hold allergens that you do not expect. Read the label each time.';
      const HOW = ['h', 'How did it go?'], TRIED = [HOW, ['fields', 2, ['I made it on:', 'I made it with:']], ['lines', 2, '**What went well:**'], ['lines', 2, '**What I will do differently next time:**']];

      REF11.make(1682, 'cooking-before', 'Before you cook: clean, safe and ready',
        'Clean hands, safe knives, the hot stove, raw foods kept apart, and the inside temperatures that make food safe.',
        about('class'), [['start', 'Clean hands and knives'], ['stove', 'The hot stove'], ['raw', 'Raw foods and safe temperatures'], ['after', 'After cooking']], [],
        () => ({
          start: ['Before you cook',
            ['h', 'Get ready'],
            ['ticks', ['I have read the whole recipe.', 'All the foods and tools are on the counter.', 'Long hair is tied back and sleeves are rolled up.', 'I have asked who has an allergy.', 'The counter is clean, and pets are out of the kitchen.', 'An adult is with me, if I need one.'], 2],
            ['h', 'Clean hands'],
            ['pics', 2, 36, [
              [A.hands, 'Wash for 20 seconds', 'Use warm water and soap. Do the backs of your hands, your thumbs and between your fingers. Dry them on a clean towel.'],
              [A.touch, 'Wash again', 'After you touch raw meat, fish, eggs or flour, the garbage, your face or hair, a phone or an animal, and after the toilet.'],
            ]],
            ['h', 'Safe knives'],
            ['pics', 2, 36, [
              [A.claw, 'Hold the food like a claw', 'Curl your fingertips under. The flat side of the knife slides along your knuckles, so the edge stays away from your fingertips.'],
              [A.halved, 'Flat side down', 'Cut round food in half first. Lay the flat side on the board, so that it cannot roll away.'],
            ]],
            ['dots', ['Put a damp cloth under the board, so that it does not slide.', 'Carry a knife point down, close to your side.', 'Never leave a knife in a sink of soapy water, where nobody can see it.', 'If a knife falls, step back and let it fall.'], 2]],
          stove: ['The hot stove',
            ['pics', 2, 44, [
              [A.handle, 'Turn handles inward', 'A handle over the edge gets bumped, or a small child pulls it. Point it to the side or the back, not over another hot ring.'],
              [A.fire, 'Fire in a pan', 'Turn off the heat. Slide a metal lid over the pan and leave it there until the pan is cold. Never use water, and never carry the pan. If the fire is not out at once, get everybody outside and call 911.'],
            ]],
            ['dots', ['Stay in the kitchen while something is frying or boiling.', 'Keep towels, paper and loose sleeves away from the heat.', 'Use dry oven mitts. Heat goes quickly through a wet cloth.', 'Lift a lid on the side away from you. The steam goes out there, and steam burns.', 'Put food into hot oil gently. Pat it dry first, because water makes oil spit.', 'Turn the stove off as soon as you have finished. A ring can stay hot for a long time.']],
            ['h', 'If somebody gets hurt'],
            ['table', ['What happened', 'What to do first'], [3, 8], [
              ['A burn', 'Hold it under cool running water for 10 minutes or more. Do not use ice. Get medical help if the burn is large or deep, or if it is on the face.'],
              ['A cut', 'Press a clean cloth on it until the bleeding stops. Get medical help if it does not stop, or if the cut is deep or wide open.'],
            ], { shade: true }]],
          raw: ['Raw foods and safe temperatures',
            ['p', 'Raw meat, chicken, fish, eggs and flour can carry germs that make people ill. You cannot see, smell or taste them. Heat kills them. Until then, keep these foods away from food that is ready to eat.'],
            ['pics', 3, 32, [
              [A.shelves, 'Lowest shelf', 'Keep raw meat in a closed container at the bottom of the fridge, so that nothing drips on other food.'],
              [A.boards, 'Two boards', 'Use one board and knife for raw meat and another for vegetables and bread.'],
              [A.probe, 'Measure inside', 'Push a food thermometer into the thickest part, not against a bone. Go into a burger from the side. Check each piece.'],
            ]],
            ['dots', ['Never put cooked food back on the plate where it lay raw.', 'Do not rinse raw chicken: the splashes spread germs. Do rinse vegetables and fruit under running water.', 'Do not taste raw dough or batter: flour and eggs are both raw.', 'Wash the thermometer in warm, soapy water before each use.']],
            ['h', 'Hot enough inside'],
            ['table', ['Food', 'At least'], [8, 3], [
              ['Chicken and turkey in pieces, or ground', '74 °C (165 °F)'],
              ['A whole chicken or turkey', '82 °C (180 °F)'],
              ['Ground beef, pork, veal or lamb, such as burgers and meatballs', '71 °C (160 °F)'],
              ['Pork in pieces or whole cuts', '71 °C (160 °F)'],
              ['Beef, veal or lamb in whole cuts: medium-rare', '63 °C (145 °F)'],
              ['Fish', '70 °C (158 °F)'],
              ['Egg dishes, leftovers and hot dogs', '74 °C (165 °F)'],
            ], { shade: true }],
            ['small', 'These temperatures are the ones that Health Canada gives.']],
          after: ['After cooking, and who does what',
            ['h', 'Before we leave the kitchen'],
            ['ticks', ['The stove and the oven are off.', 'Leftovers are in the fridge, with a lid and the date.', 'Boards and knives are washed in hot, soapy water.', 'The counter is wiped with a clean cloth.'], 2],
            ['h', 'Leftovers'],
            ['dots', ['Put leftovers in the fridge within two hours, in shallow containers. The fridge should be at 4 °C (40 °F) or colder.', 'Warm leftovers once only, until they steam all the way through: 74 °C (165 °F).']],
            ['h', 'Who does what in our kitchen?'],
            ['p', 'For families and classes: agree on it together before you start.'],
            ['table', ['Job', 'By myself', 'With an adult', 'An adult does it'], [5, 2, 2, 2], [['Cutting with a sharp knife', '', '', ''], ['Using the stove', '', '', ''], ['Using the oven', '', '', ''], ['Draining a pot of hot water', '', '', ''], ['Using a blender', '', '', ''], ['Washing up and drying', '', '', '']], { high: 11 }],
            ['lines', 4, '**Our own kitchen rules:**']],
        }));

      REF11.make(1683, 'cooking-measuring', 'Measuring in the kitchen, with halves and doubles',
        'How to fill a spoon, a cup and a jug so that a recipe works, what fits into what, and a recipe to halve and to double. With answers.',
        about('class', 'answers'), [['how', 'How to measure'], ['work', 'Halves and doubles'], ['answers', 'Answers']], [],
        () => ({
          how: ['Measuring in the kitchen',
            ['pics', 2, 36, [
              [A.level, 'A level spoon', 'Fill the spoon, then push off the top with the back of a knife. Do this for salt, baking powder and spices.'],
              [A.scoop, 'A cup of flour', 'Spoon the flour loosely into the cup and push it level. Do not press or shake it, or you get too much.'],
              [A.eye, 'Liquids at eye level', 'Set the jug on the counter and bend down until your eyes are at the line. From above, the line fools you.'],
              [A.scale, 'On a scale', 'Set the empty bowl on the scale and press zero. Then add the food until the number is right. This is the surest way.'],
            ]],
            ['h', 'What fits into what'],
            ['table', ['Measure', 'In mL', 'The same as'], [4, 3, 6], [
              ['1/2 teaspoon', '2 or 2.5 mL', 'half a teaspoon, filled level'],
              ['1 teaspoon', '5 mL', 'two half teaspoons'],
              ['1 tablespoon', '15 mL', '3 teaspoons'],
              ['1/4 cup', '60 mL', '4 tablespoons'],
              ['1/3 cup', '75 or 80 mL', '5 tablespoons and 1 teaspoon'],
              ['1/2 cup', '125 mL', '8 tablespoons'],
              ['1 cup', '250 mL', '4 times 1/4 cup'],
              ['4 cups', '1 litre', '1000 mL'],
            ], { shade: true }],
            ['p', 'Cups and millilitres are rounded a little, so they do not match exactly. For cooking that makes no difference. Use one kind of measure for a whole recipe, all cups or all millilitres.']],
          work: ['Halves and doubles', ['fields', 2, ['Name:', 'Date:']],
            ['p', 'These are the amounts for 12 plain muffins. How much do you need for 6, and how much for 24?'],
            ['table', ['Food', 'For 12 muffins', 'Half: for 6', 'Double: for 24'], [3, 4, 4, 4], [
              ['Flour', '2 cups (500 mL)', '', ''], ['Sugar', '1/2 cup (125 mL)', '', ''], ['Baking powder', '1 tablespoon (15 mL)', '', ''], ['Salt', '1/2 teaspoon (2.5 mL)', '', ''], ['Milk', '1 cup (250 mL)', '', ''], ['Oil', '1/4 cup (60 mL)', '', ''], ['Eggs', '2', '', ''],
            ], { high: 10 }],
            ['h', 'Think it through'],
            ['lines', 1, '**1.** You need 2 tablespoons of oil, but you have only a teaspoon. How many teaspoons is that?'],
            ['lines', 1, '**2.** You need 1 1/2 cups of milk, but you have only a 1/4 cup measure. How many times do you fill it?'],
            ['lines', 1, '**3.** A soup for 6 people needs 1.5 L of broth. How much do you need for 2 people?'],
            ['lines', 1, '**4.** You count 85 g of dry pasta for each person. For how many people is a 900 g bag enough?'],
            ['lines', 2, '**5.** A recipe has 1 egg and you want to make half. What could you do?']],
          answers: ['Halves and doubles: answers',
            ['table', ['Food', 'Half: for 6', 'Double: for 24'], [3, 5, 5], [
              ['Flour', '1 cup (250 mL)', '4 cups (1000 mL, or 1 L)'], ['Sugar', '1/4 cup (60 mL)', '1 cup (250 mL)'], ['Baking powder', '1 1/2 teaspoons (7.5 mL)', '2 tablespoons (30 mL)'], ['Salt', '1/4 teaspoon (about 1 mL)', '1 teaspoon (5 mL)'], ['Milk', '1/2 cup (125 mL)', '2 cups (500 mL)'], ['Oil', '2 tablespoons (30 mL)', '1/2 cup (125 mL)'], ['Eggs', '1', '4'],
            ], { shade: true }],
            ['dots', ['**1.** 6 teaspoons, because 1 tablespoon is 3 teaspoons.', '**2.** 6 times: 4 times for the whole cup and 2 times for the half.', '**3.** 500 mL, or 2 cups. For 2 people you need one third.', '**4.** 10 people. 10 times 85 g is 850 g, and the 50 g left over is not enough for one more.', '**5.** Beat the egg in a cup and use half of it, about 25 mL. Or make the whole recipe and freeze the rest.']],
            ['h', 'When you double a recipe'],
            ['dots', ['Double the foods, but not the time. Two trays of muffins need about the same time as one, or a few minutes more.', 'A full pot takes longer to boil. A deeper pan takes longer to cook through.', 'Use a larger bowl and pan, or work in two rounds.', 'Add salt and hot spices bit by bit, and taste when the food is cooked.']]],
        }));

      REF11.make(1684, 'cooking-scrambled-eggs', 'Scrambled eggs on toast',
        'Soft scrambled eggs for two in ten minutes, with a picture for each step, allergens, a swap without eggs, and how to tell when they are done.',
        about(), RECIPE, [],
        () => ({
          recipe: ['Scrambled eggs on toast',
            ['p', '**Serves:** 2. **Time:** 10 minutes. **Heat:** stove, medium-low. Children cook this with an adult.'],
            WHAT, ['dots', ['4 large eggs', '30 mL (2 tablespoons) of milk', '10 mL (2 teaspoons) of butter', '2 to 4 slices of bread', 'A pinch of salt and a pinch of pepper'], 2],
            ['table', ALLERGY, [3, 5, 7], [['Eggs', 'the eggs', 'Tofu, see “Without eggs”.'], ['Milk', 'the milk and the butter', 'A plain plant drink or water. Vegetable oil for the pan.'], ['Wheat', 'the bread', 'Gluten-free bread.']], { shade: true }],
            ['p', '**Tools:** a bowl, a fork or whisk, a non-stick frying pan, a spatula, a toaster.'],
            ['h', 'What to do'],
            ['pics', 3, 32, [
              [A.crack, '1. Crack the eggs', 'Tap each egg on the counter and open it over the bowl. Take out any bits of shell. Wash your hands.'],
              [A.beat, '2. Beat', 'Add the milk and salt. Beat until the yolks and whites are one colour.'],
              [A.toast, '3. Toast the bread', 'Start it now, so that the toast is ready with the eggs.'],
              [A.melt, '4. Melt the butter', 'Set the pan on medium-low heat. Wait until the butter is melted but not brown.'],
              [A.push, '5. Push slowly', 'Pour in the eggs. Wait 20 seconds. Then push them from the edge to the middle, again and again, for 2 to 4 minutes.'],
              [A.serve, '6. Serve', 'Turn off the heat. Put the eggs on the toast, add pepper and eat them hot.'],
            ]]],
          more: ['Scrambled eggs: good to know',
            ['h', 'How to tell when they are done'],
            ['p', 'The eggs are in soft lumps and still shiny, but nothing runs when you tilt the pan. A thermometer in the thickest lump reads 74 °C (165 °F).'],
            ['h', 'If something goes wrong'],
            ['table', ['What you see', 'Next time'], [4, 7], [
              ['Dry, rubbery eggs', 'Use lower heat, and take the pan off as soon as nothing runs.'],
              ['Water round the eggs', 'They cooked too long or too hot, or there was too much milk.'],
              ['Eggs stick to the pan', 'Use a non-stick pan, and let the butter cover the whole bottom.'],
            ], { shade: true }],
            ['h', 'Without eggs'],
            ['p', 'Crumble 300 g of firm tofu with your fingers. Warm 15 mL (1 tablespoon) of oil, add the tofu, 1 mL (1/4 teaspoon) of turmeric for the colour and a pinch of salt, and stir for 5 to 8 minutes over medium heat. Tofu is made from **soy**, which is an allergen too.'],
            ['h', 'Leftovers'],
            ['p', 'Eggs taste best at once. Put what is left in the fridge within two hours and eat it within 3 days. Warm it until it steams all the way through.'],
            ['h', 'One way to change it'],
            ['p', 'Add 30 mL (2 tablespoons) of grated cheese or chopped chives in the last half minute. Cheese contains **milk**.'],
            ['small', LABEL], ...TRIED],
        }));

      REF11.make(1685, 'cooking-vegetable-soup', 'Vegetable soup',
        'A pot of soup for six from ordinary vegetables, with a picture for each step, how to test the potatoes, and how to cool and freeze the rest.',
        about(), RECIPE, [],
        () => ({
          recipe: ['Vegetable soup',
            ['p', '**Serves:** 6. **Time:** 1 hour, and 25 minutes of that the soup cooks by itself. **Heat:** stove. Children cut and cook with an adult.'],
            WHAT, ['dots', ['15 mL (1 tablespoon) of oil', '1 onion and 1 clove of garlic', '2 carrots', '2 stalks of celery', '2 medium potatoes', '1 can (540 mL) of diced tomatoes', '1.5 L (6 cups) of vegetable broth', '250 mL (1 cup) of frozen peas', '5 mL (1 teaspoon) of dried herbs', 'A pinch of pepper'], 2],
            ['table', ALLERGY, [3, 5, 7], [['Wheat, soy or milk', 'some kinds of broth', 'Water, with more herbs and a little salt.']], { shade: true }],
            ['p', '**Tools:** a large pot with a lid, a board and a knife, a peeler, a wooden spoon, a ladle.'],
            ['h', 'What to do'],
            ['pics', 3, 25, [
              [A.dice, '1. Wash and cut', 'Wash the vegetables and peel the potatoes, onion and garlic. Cut everything into pieces of about 1 cm.'],
              [A.soften, '2. Soften', 'Warm the oil on medium heat. Stir the onion, carrots and celery for 5 to 8 minutes. Add the garlic for 1 minute.'],
              [A.broth, '3. Add the rest', 'Add the potatoes, tomatoes, broth and herbs. Turn up the heat until it boils.'],
              [A.simmer, '4. Simmer', 'Turn the heat down until you see only small bubbles. Leave the lid open a crack. Cook for 20 minutes.'],
              [A.peas, '5. Peas last', 'Stir in the peas and cook for 5 minutes more.'],
              [A.fork, '6. Test and taste', 'A fork goes easily into a potato. Let a spoonful cool, taste it, and add salt only if it needs it.'],
            ]]],
          more: ['Vegetable soup: good to know',
            ['h', 'How to tell when it is done'],
            ['p', 'A fork slides into the potatoes and carrots without a push. If it does not, cook for 5 minutes more and test again. The size of the pieces decides how long it takes.'],
            ['h', 'If something goes wrong'],
            ['table', ['What you notice', 'What helps'], [4, 7], [
              ['Too thin', 'Take off the lid and simmer 10 minutes longer, or mash a few potatoes against the side of the pot.'],
              ['Too thick', 'Stir in a little hot water.'],
              ['Too salty', 'Add water or more potatoes. Next time use broth with less salt.'],
              ['It tastes flat', 'Stir in 5 mL (1 teaspoon) of lemon juice or vinegar at the end.'],
            ], { shade: true }],
            ['h', 'Leftovers'],
            ['p', 'A big pot cools too slowly. Ladle the soup into shallow containers and put them in the fridge within two hours. Eat it within 3 days, or freeze it for up to 4 months. Leave some room at the top, because soup grows when it freezes. Heat it until it boils.'],
            ['h', 'One way to change it'],
            ['p', 'Add a can of beans or chickpeas, drained and rinsed, together with the peas. Now the soup is a whole meal.'],
            ['small', LABEL], ...TRIED],
        }));

      REF11.make(1686, 'cooking-pancakes', 'Pancakes',
        'About twelve thick pancakes, with a picture for each step, when to flip them, a swap without eggs or milk, and how to freeze the rest.',
        about(), RECIPE, [],
        () => ({
          recipe: ['Pancakes',
            ['p', '**Makes:** about 12 small pancakes, for 4 people. **Time:** 30 minutes. **Heat:** stove, medium. Children cook this with an adult.'],
            WHAT, ['dots', ['375 mL (1 1/2 cups) of flour', '15 mL (1 tablespoon) of baking powder', '15 mL (1 tablespoon) of sugar', '2 mL (1/2 teaspoon) of salt', '300 mL (1 1/4 cups) of milk', '1 large egg', '30 mL (2 tablespoons) of oil', 'A little oil for the pan'], 2],
            ['table', ALLERGY, [3, 5, 7], [['Wheat', 'the flour', 'A gluten-free flour mix for baking.'], ['Milk', 'the milk', 'A plain plant drink.'], ['Eggs', 'the egg', 'Ground flax, see “Without egg or milk”.']], { shade: true }],
            ['p', '**Tools:** a large bowl, a jug, a whisk, a spoon, a frying pan, a thin spatula, a 1/4 cup measure.'],
            ['h', 'What to do'],
            ['pics', 3, 25, [
              [A.dry, '1. Mix the dry foods', 'Stir the flour, baking powder, sugar and salt together in the large bowl.'],
              [A.wet, '2. Mix the wet foods', 'Beat the milk, egg and oil in the jug. Do not taste it: raw egg and raw flour can make you ill.'],
              [A.fold, '3. Put them together', 'Pour the wet into the dry. Stir only until no dry flour is left. Small lumps are fine. Wait 5 minutes.'],
              [A.ladle, '4. Into the pan', 'Heat the pan on medium with a little oil. Pour in 60 mL (1/4 cup) for each pancake, with space between them.'],
              [A.bubbles, '5. Wait for bubbles', 'After 2 to 3 minutes bubbles open on top and the edge looks dry.'],
              [A.flip, '6. Flip once', 'Slide the spatula right under and turn it over. Cook for 1 to 2 minutes more.'],
            ]]],
          more: ['Pancakes: good to know',
            ['h', 'How to tell when they are done'],
            ['p', 'Both sides are golden brown. Press the middle lightly: it springs back. Open the first one and look: no wet batter inside.'],
            ['h', 'If something goes wrong'],
            ['table', ['What you see', 'Next time'], [4, 7], [
              ['Brown outside, wet inside', 'The pan is too hot. Turn the heat down and wait a minute.'],
              ['Flat and tough', 'Stir less. Check the date on the baking powder.'],
              ['The first one is pale', 'The pan was not hot yet. Drops of water should dance on it.'],
            ], { shade: true }],
            ['h', 'Without egg or milk'],
            ['p', 'For one egg, stir 15 mL (1 tablespoon) of ground flax into 45 mL (3 tablespoons) of water and wait 10 minutes. Soy, almond and oat drinks work like milk, but soy and tree nuts are allergens too.'],
            ['h', 'Leftovers'],
            ['p', 'Let them cool, then put them in the fridge within two hours and eat them within 3 days. Or freeze them flat with paper between them for up to 2 months. Warm them in the toaster until they are hot all the way through.'],
            ['h', 'One way to change it'],
            ['p', 'Drop a few blueberries or thin slices of banana on each pancake right after you pour it.'],
            ['small', LABEL], ...TRIED],
        }));

      REF11.make(1687, 'cooking-pasta', 'Pasta with tomato sauce',
        'Pasta for four with a sauce from one can of tomatoes, with a picture for each step, how to test the pasta, and what to do with the rest.',
        about(), RECIPE, [],
        () => ({
          recipe: ['Pasta with tomato sauce',
            ['p', '**Serves:** 4. **Time:** 40 minutes. **Heat:** stove, two rings. An adult drains the hot pot for children.'],
            WHAT, ['dots', ['340 g of dry pasta, about 85 g each', '1 large can (796 mL) of crushed tomatoes', '1 small onion and 2 cloves of garlic', '30 mL (2 tablespoons) of olive oil', '5 mL (1 teaspoon) of dried basil or oregano', '2 mL (1/2 teaspoon) of salt for the sauce', '15 mL (1 tablespoon) of salt for the water', 'Grated cheese, as much as you like'], 2],
            ['table', ALLERGY, [3, 5, 7], [['Wheat', 'the pasta', 'Pasta from rice or corn.'], ['Eggs', 'some kinds of pasta', 'Pasta without eggs. Read the label.'], ['Milk', 'the cheese', 'Leave it out.']], { shade: true }],
            ['p', '**Tools:** a frying pan with a high edge, a large pot, a colander, a board and a knife, a wooden spoon.'],
            ['h', 'What to do'],
            ['pics', 3, 25, [
              [A.garlic, '1. Start the sauce', 'Chop the onion and garlic small. Stir the onion in the oil on medium heat for 5 minutes. Add the garlic for 1 minute.'],
              [A.sauce, '2. Add the tomatoes', 'Add the tomatoes, herbs and salt. Let small bubbles rise for 20 minutes. Stir now and then.'],
              [A.salt, '3. Boil the water', 'Meanwhile fill the large pot with 4 L of water. When it boils hard, add the salt.'],
              [A.boil, '4. Cook the pasta', 'Add the pasta and stir at once, so that it does not stick. The package tells you how many minutes.'],
              [A.drain, '5. Drain', 'Dip out half a cup of the water and keep it. Pour the rest slowly through the colander in the sink, away from you.'],
              [A.toss, '6. Mix', 'Stir the pasta into the sauce. Too thick? Add some of the water you kept.'],
            ]]],
          more: ['Pasta with tomato sauce: good to know',
            ['h', 'How to tell when it is done'],
            ['p', 'Two minutes before the time on the package, take out one piece, let it cool and bite it. It should be soft with a little firmness in the middle, and not taste of flour. The sauce is ready when a spoon drawn through it leaves a line for a moment.'],
            ['h', 'If something goes wrong'],
            ['table', ['What you see', 'Next time'], [4, 7], [
              ['Pasta sticks together', 'Use more water, and stir in the first two minutes.'],
              ['The pot boils over', 'Take off the lid and turn the heat down a little.'],
              ['The sauce tastes sour', 'Cook it a little longer, or stir in 2 mL (1/2 teaspoon) of sugar.'],
            ], { shade: true }],
            ['h', 'Leftovers'],
            ['p', 'Put pasta and sauce in the fridge within two hours and eat them within 3 days. The sauce alone freezes well for 2 to 3 months, so you can cook twice as much at once. Warm it until it boils.'],
            ['h', 'One way to change it'],
            ['p', 'Stir a can of lentils, drained and rinsed, into the sauce for the last 10 minutes. It makes the sauce thicker and more filling.'],
            ['small', LABEL], ...TRIED],
        }));

      REF11.make(1688, 'cooking-snacks', 'Three snacks without a stove',
        'A chickpea dip with vegetables, a glass of yogurt and fruit, and a rolled wrap. No heat, with a picture for each step and swaps for allergens.',
        about(), [['dip', 'Chickpea dip'], ['glass', 'Yogurt and fruit'], ['wrap', 'Rolled wrap']], [],
        () => ({
          dip: ['Chickpea dip with vegetables',
            ['p', '**Serves:** 6, about 500 mL (2 cups). **Time:** 15 minutes. **Heat:** none. Children cut with an adult.'],
            ['table', FOODS, [4, 4, 6], [
              ['Chickpeas', '1 can (540 mL), drained and rinsed', ''],
              ['Tahini (sesame paste)', '45 mL (3 tablespoons)', '**Sesame.** Swap: sunflower seed butter.'],
              ['Lemon juice', '30 mL (2 tablespoons)', ''],
              ['Oil', '30 mL (2 tablespoons)', ''],
              ['Garlic', '1 small clove, chopped very small', ''],
              ['Salt', '2 mL (1/2 teaspoon)', ''],
              ['Raw vegetables', 'carrots, cucumber, peppers', ''],
            ], { shade: true }],
            ['pics', 3, 32, [
              [A.mash, '1. Mash', 'Mash the chickpeas with a fork or a potato masher until hardly any whole ones are left.'],
              [A.mixIn, '2. Stir in the rest', 'Add the tahini, lemon juice, oil, garlic and salt. Stir in water, a spoonful at a time, until it is as soft as you like.'],
              [A.dip, '3. Dip', 'Wash the vegetables, cut them into sticks and set them round the bowl.'],
            ]],
            ['p', '**It is ready when** it holds on a carrot stick and does not drip. With a blender it gets smoother.'],
            ['p', '**Leftovers:** in the fridge within two hours, with a lid. Eat it within 3 days.'],
            ['p', '**Change it:** add 5 mL (1 teaspoon) of cumin or paprika, or a roasted red pepper from a jar.'],
            ['warn', 'For children under four: hard raw vegetables can choke them. Grate the carrots, or cut soft vegetables very small. Let them sit down while they eat.']],
          glass: ['Yogurt and fruit in a glass',
            ['p', '**Serves:** 1. **Time:** 5 minutes. **Heat:** none.'],
            ['table', FOODS, [4, 4, 6], [
              ['Plain yogurt', '175 mL (3/4 cup)', '**Milk.** Swap: soy yogurt (**soy**) or oat yogurt.'],
              ['Fruit, fresh or thawed', '125 mL (1/2 cup)', ''],
              ['Granola', '45 mL (3 tablespoons)', 'Often **wheat, tree nuts or peanuts.** Swap: a cereal that says it is free of them.'],
            ], { shade: true }],
            ['pics', 3, 32, [
              [A.half, '1. Half the yogurt', 'Spoon half of the yogurt into a glass.'],
              [A.fruit, '2. Fruit', 'Wash the fruit and cut large pieces small. Add most of it.'],
              [A.crunch, '3. Yogurt, then crunch', 'Add the rest of the yogurt. Put the granola and the last fruit on top just before you eat.'],
            ]],
            ['p', '**It is ready when** you can see the layers. Granola goes soft after about ten minutes, so eat it at once.'],
            ['p', '**Leftovers:** without granola it keeps until the next day in the fridge, with a lid.'],
            ['p', '**Change it:** use apple sauce and a pinch of cinnamon in winter, when fresh berries cost a lot.'],
            ['warn', 'For children under four: cut grapes and large berries the long way into quarters, and leave out nuts. No honey for a baby under one year: it can make them very ill.']],
          wrap: ['A rolled wrap',
            ['p', '**Serves:** 1. **Time:** 10 minutes. **Heat:** none. Children cut with an adult.'],
            ['table', FOODS, [4, 4, 6], [
              ['Soft tortilla', '1 large', '**Wheat.** Swap: a gluten-free tortilla, or two big lettuce leaves.'],
              ['Cream cheese', '30 mL (2 tablespoons)', '**Milk.** Swap: chickpea dip (**sesame**).'],
              ['Lettuce', '1 or 2 leaves', ''],
              ['Carrot', '1 small, grated', ''],
              ['Cucumber', '6 thin slices', ''],
            ], { shade: true }],
            ['pics', 3, 32, [
              [A.spread, '1. Spread', 'Spread the cream cheese almost to the edge. It is the glue that keeps the roll shut.'],
              [A.lay, '2. Fill', 'Lay the lettuce, carrot and cucumber in a flat layer. Leave 3 cm free on the far side.'],
              [A.roll, '3. Roll and cut', 'Roll it up tightly toward the free side. Put the seam down and cut it into slices.'],
            ]],
            ['p', '**It is ready when** the roll stays shut by itself. If it opens, there is too much in it.'],
            ['p', '**Leftovers:** wrap it and keep it in the fridge until the next day. For a lunch bag, add an ice pack.'],
            ['p', '**Change it:** add slices of cooked chicken or egg, or beans that you mash with a fork.'],
            ['small', LABEL],
            ['h', 'My own snack without a stove'],
            ['fields', 1, ['I call it:', 'What goes in it:']]],
        }));

      REF11.make(1689, 'cooking-my-recipe', 'My own recipe, and a cooking log',
        'A page to write down your own recipe so that somebody else can cook it, and a log of what you cooked and how it went.',
        about('class'), [['recipe', 'My recipe'], ['log', 'Cooking log']], [],
        K => ({
          recipe: ['My own recipe',
            ['fields', 1, ['Name of the dish:']],
            ['fields', 3, ['Serves:', 'Time:', 'From:']],
            ['fields', 1, ['Allergens in it:']],
            ['table', ['No.', 'Food', 'How much'], [1.1, 6, 5], [['1', '', ''], ['2', '', ''], ['3', '', ''], ['4', '', ''], ['5', '', ''], ['6', '', ''], ['7', '', ''], ['8', '', '']], { high: 7.5 }],
            ['lines', 1, '**Tools:**'],
            ['h', 'What to do, one step on each line'],
            ['table', ['Step', 'What to do'], [1, 10], [['1', ''], ['2', ''], ['3', ''], ['4', ''], ['5', ''], ['6', '']], { high: 9 }],
            ['fields', 1, ['It is done when:']],
            ['page'], ['fields', 1, ['Leftovers keep:', 'One way to change it:']],
            ['h', 'My picture of the dish'], ['draw', 82, place(K)],
            ['h', 'Can somebody else cook it?'],
            ['ticks', ['Every food in the list is used in a step.', 'Every food in the steps is in the list.', 'Each amount has a number and a measure.', 'It says how hot and how long.', 'It says how to tell when it is done.', 'The allergens are named.'], 2],
            ['lines', 2, '**Somebody tried my recipe. What they said:**'],
            ['lines', 2, '**What I changed after that:**']],
          log: ['My cooking log',
            ['p', 'Write a line each time you cook. Stars: 1 for “not again”, 5 for “soon again”.'],
            ['table', ['No.', 'Date', 'What I cooked', 'For how many', 'Stars', 'What I would change'], [1.2, 2, 4, 1.7, 1.6, 4.8], Array.from({ length: 12 }, (none, i) => [String(i + 1), '', '', '', '', '']), { high: 13 }],
            ['h', 'I can do this now'],
            ['ticks', ['Crack an egg without shell in it', 'Cut an onion safely', 'Measure level spoons and cups', 'Cook pasta that is not too soft', 'Flip a pancake', 'Clean up the whole kitchen'], 3]],
        }));
    })();
