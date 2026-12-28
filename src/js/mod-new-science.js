    // V11.8, science experiments step by step: 1672 to 1681. Each has the experiment, what happens and why, and a page for the results. Checked on 2026-12-27: airandspace.si.edu, 4-H Purdue and Harvard science demonstrations (baking soda and vinegar), Cox Science Center, physics.info and foodstandards.gov.au (densities), Scientific American, RSC and RHS (red cabbage; compass; walking water), alloprof.qc.ca, sciencebuddies.org and Wikipedia (solubility; walking water; paper bridges), nasa.gov (paper rotors), Penn State Extension and Burpee (beans), fda.gov (raw beans), nps.gov and byjus.com (needle), canada.ca (balloons, magnets), pbs.org (bridges).
    (() => {
      // i18n-skip-start
      const INK = '#1b2333', RED = '#e9857c', YELLOW = '#f6d96b', BLUE = '#a9cdea', GREEN = '#9fce9a', PURPLE = '#b79ad6', BROWN = '#d3ad78', ORANGE = '#f0b06a', GREY = '#dfe3ec', WHITE = '#fff', PINK = '#ef9fb4', AMBER = '#e8b04a';
      // each picture is drawn in a field of 64 by 40 and set in the middle of its place
      const put = inside => (x, y, wide, tall) => { const k = Math.min(wide / 64, tall / 40); return `<g transform="translate(${(x + (wide - 64 * k) / 2).toFixed(2)} ${(y + (tall - 40 * k) / 2).toFixed(2)}) scale(${k.toFixed(4)})" stroke="${INK}" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round" fill="none">${inside}</g>`; };
      const low = inside => put(`<g transform="translate(2.560 3.400) scale(.92)">${inside}</g>`); // for what stands high in the picture
      const path = (d, fill, more) => `<path d="${d}" fill="${fill || 'none'}" ${more || ''}/>`, disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || 'none'}"/>`, oval = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill || 'none'}"/>`;
      const turned = (x, y, angle, inside) => `<g transform="translate(${x} ${y}) rotate(${angle})">${inside}</g>`;
      const floor = y => path(`M2 ${y || 38}h60`);
      const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), at = (turn, far) => `${(x2 - Math.cos(a + turn) * far).toFixed(1)} ${(y2 - Math.sin(a + turn) * far).toFixed(1)}`; return path(`M${x1} ${y1}L${x2} ${y2}M${at(0.5, 3)}L${x2} ${y2}L${at(-0.5, 3)}`, '', 'stroke-width="1.1"'); };
      const bottle = (x, y, fill, level) => path(`M${x - 2} ${y - 22}v4q0 3-4 5v11q0 2 2 2h8q2 0 2-2v-11q-4-2-4-5v-4z`, WHITE) + (level ? path(`M${x - 6} ${y - level}v${level - 2}q0 2 2 2h8q2 0 2-2v-${level - 2}z`, fill) : '');
      // a straight glass or jar; what is in it, from the bottom up: [colour, height]
      const glass = (x, y, w, h, layers) => { let at = y; return path(`M${x - w / 2} ${y - h}v${h}h${w}v-${h}z`, WHITE, 'stroke="none"') + (layers || []).map(([fill, high]) => { at -= high; return `<rect x="${x - w / 2}" y="${at}" width="${w}" height="${high}" fill="${fill}" stroke-width=".4"/>`; }).join('') + path(`M${x - w / 2} ${y - h}v${h}h${w}v-${h}`); };
      const spoon = (x, y, angle, heap) => turned(x, y, angle, path('M4 0L19 -2', '', 'stroke-width="1.6"') + (heap ? path('M-3.8 0q3.800-6 7.600 0z', heap) : '') + path('M-4.500 0q0 3.400 4.500 3.400t4.500-3.400z', GREY));
      const funnel = (x, y) => path(`M${x - 6} ${y - 9}h12l-4.500 6v5h-3v-5z`, GREY);
      const balloon = (x, y, r, fill) => path(`M${x - 2.6} ${y}l1-6h3.200l1 6z`, fill) + oval(x, y - 4.5 - r * 1.1, r, r * 1.1, fill) + path(`M${x - r * 0.5} ${y - 4.5 - r * 1.4}q${r * 0.1} -${r * 0.4} ${r * 0.4} -${r * 0.45}`, '', 'stroke="#fff"');
      const clock = (x, y, r) => disc(x, y, r, WHITE) + path(`M${x} ${y - r * 0.7}V${y}L${x + r * 0.5} ${y + r * 0.3}`) + [0, 90, 180, 270].map(a => turned(x, y, a, path(`M0 -${r}v${r * 0.16}`))).join('');
      const steam = (x, y) => [0, 4, 8].map(d => path(`M${x + d} ${y}q-2-2 0-4t0-4`, '', 'stroke-width=".6"')).join('');
      const pouring = (x, y, fill, k) => `<g transform="translate(${x} ${y}) scale(${k || 0.8})">` + path('M0 0L4-9.600L16-4.600L12 5z', WHITE) + path('M0 0L12 5L14.100 0z', fill, 'stroke-width=".4"') + path('M7-8.400q2-5.500 6-4t1 7.200') + path('M0 0L4-9.600L16-4.600L12 5z') + '</g>';
      const bean = (x, y, angle, big) => turned(x, y, angle || 0, `<g transform="scale(${big || 1})">${path('M-3.500 0q0-2.600 3.500-2.600t3.500 2.600q0 2.200-1.700 2.200q-1-1-1.800-1t-1.800 1q-1.700 0-1.700-2.200z', BROWN)}</g>`);
      const books = (x, y, w, many) => Array.from({ length: many }, (_, i) => `<rect x="${x + (i % 2)}" y="${y - (i + 1) * 4}" width="${w - (i % 2)}" height="4" rx=".6" fill="${[BLUE, YELLOW, RED, GREEN][i % 4]}"/>`).join('');
      const clip = (x, y) => path(`M${x} ${y}v7q0 1.600 1.600 1.600t1.600-1.600v-8q0-2.200-2.200-2.200t-2.200 2.200v8.500`, '', 'stroke-width=".7"');

      const A = {
        // a balloon filled by baking soda and vinegar
        stretch: put(path('M20 17q-2-1-2 3t2 3q5-1 8 0q4 6 12 5q8-1 8-8t-8-8q-8-1-12 5q-3 1-8 0z', RED) + arrow(14, 20, 5, 20) + arrow(52, 20, 60, 20)),
        pour: low(floor() + bottle(30, 38, YELLOW, 7) + funnel(30, 16) + pouring(39, 6, YELLOW, 0.75) + path('M38.500 6.200q-5-.5-7.500 5', '', `stroke="${AMBER}" stroke-width="1.600"`)),
        load: put(path('M28.500 17h7l-1 6q7 3 6 9q-1 5-8.500 5t-8.500-5q-1-6 6-9z', RED) + path('M25 32q0 4 7 4t7-4q-7-2.500-14 0z', WHITE, 'stroke-width=".4"') + funnel(32, 14.5) + spoon(43, 4, 12, WHITE) + path('M37.500 6l-3 3M39 7.500l-2.500 3', '', 'stroke-dasharray=".5 1.500"')),
        fit: put(floor() + bottle(26, 38, YELLOW, 7) + path('M23.200 20v-5q0-3 4-3q11-1 14 9q2 9-3 9.500q-6 .5-6-8q0-5-3.200-5v2.500z', RED) + path('M34 24q3-1.500 6.800 0q1 6-2.800 6t-4-6z', WHITE, 'stroke-width=".4"')),
        lift: put(floor() + bottle(30, 38, YELLOW, 7) + balloon(30, 20, 6, RED) + path('M29.500 21v7M31 23v7M28.500 25v4', '', 'stroke-dasharray=".5 1.700" stroke-width="1"') + path('M42 20q4-6 0-13') + arrow(43, 9, 41, 5)),
        round: put(floor() + bottle(30, 38, YELLOW, 7) + [[27, 29], [31, 28], [33, 30], [29, 26]].map(([x, y]) => disc(x, y, 0.9, WHITE)).join('') + balloon(30, 19, 6.8, RED) + path('M23.300 7q6.700 3 13.400 0l6 3', '', 'stroke-width="1.300"')),
        // liquids in layers
        tint: put(floor() + glass(28, 38, 14, 18, [[BLUE, 12]]) + path('M44 6l5 5-7 7-3-2-2-3z', BLUE) + path('M46.500 8.500l4-4', '', 'stroke-width="3"') + path('M33 17q-2.500 3 0 4t0-4z', BLUE)),
        first: low(floor() + glass(28, 38, 16, 30, [[AMBER, 6]]) + pouring(39, 7, AMBER, 0.8) + path('M38.500 7.200q-8-.5-9.500 24.500', '', `stroke="${AMBER}" stroke-width="2"`)),
        slow: low(floor() + glass(28, 38, 16, 30, [[AMBER, 5.5], [BROWN, 5.5], [GREEN, 5.5]]) + turned(29, 17, 0, path('M-4.500 1q0-3.600 4.500-3.600T4.500 1z', GREY) + path('M-4 0L-23 -9', '', 'stroke-width="1.600"')) + pouring(39, 6.5, BLUE, 0.75) + path('M38.500 6.700q-8-.5-9 6.500M33.500 18.500v3', '', 'stroke="#6ea7d3" stroke-width="1.600"')),
        whole: put(floor() + glass(26, 38, 16, 32, [[AMBER, 5.5], [BROWN, 5.5], [GREEN, 5.5], [BLUE, 5.5], [YELLOW, 5.5]]) + clock(50, 20, 8)),
        drop: put(floor() + glass(26, 38, 16, 32, [[AMBER, 5.5], [BROWN, 5.5], [GREEN, 5.5], [BLUE, 5.5], [YELLOW, 5.5]]) + disc(26, 3, 2.6, PURPLE) + arrow(37, 3, 37, 12) + `<rect x="46" y="31" width="6" height="7" rx="1" fill="${BROWN}"/>` + oval(57, 36.5, 3, 1.4, GREY)),
        // colours that walk along paper towel
        three: put(floor() + glass(13, 38, 13, 20, [[YELLOW, 16]]) + glass(32, 38, 13, 20, [[BLUE, 16]]) + glass(51, 38, 13, 20, [[RED, 16]])),
        ring: put([[YELLOW, 270], [WHITE, 330], [BLUE, 30], [WHITE, 90], [RED, 150], [WHITE, 210]].map(([fill, a]) => { const t = a * Math.PI / 180, x = +(32 + 14 * Math.cos(t)).toFixed(1), y = +(20 + 14 * Math.sin(t)).toFixed(1); return disc(x, y, 5, WHITE) + disc(x, y, 4, fill); }).join('')),
        strip: put(`<rect x="4" y="6" width="22" height="28" fill="${WHITE}"/>` + path('M11.300 6v28M18.700 6v28', '', 'stroke-dasharray="1.600 1.600"') + arrow(29, 20, 38, 20) + `<rect x="44" y="6" width="7.300" height="28" fill="${GREY}"/>` + path('M46.500 6v28M49 6v28', '', 'stroke-width=".4"')),
        bridge: put(floor() + glass(18, 38, 16, 22, [[YELLOW, 18]]) + glass(46, 38, 16, 22) + path('M17 35V15q0-5 5-5h20q5 0 5 5v20h-4V16q0-2-2-2H23q-2 0-2 2v19z', WHITE) + path('M17 35V15q0-3 2-4.300l2.500 4q-.5.500-.5 1.300v19z', YELLOW)),
        mixed: put(floor() + glass(11, 38, 12, 20, [[YELLOW, 10]]) + glass(29, 38, 12, 20, [[GREEN, 10]]) + glass(47, 38, 12, 20, [[BLUE, 10]]) + path('M12 35V17q0-3 3-3h10q3 0 3 3v18h-2.500V17.500q0-1-1-1h-9q-1 0-1 1V35z', YELLOW) + path('M30 35V17q0-3 3-3h10q3 0 3 3v18h-2.500V17.500q0-1-1-1h-9q-1 0-1 1V35z', BLUE) + clock(57, 7, 5.5)),
        // growing crystals
        kettle: put(floor() + path('M36 12h16l3 14h-22z', GREY) + path('M38 12q6-10 12 0M34.500 20l-6-5') + glass(18, 38, 16, 18, [[BLUE, 10]]) + path('M28 15q-7 0-9 13', '', 'stroke="#6ea7d3" stroke-width="1.600"') + steam(6, 16)),
        stir: put(floor() + glass(26, 38, 18, 20, [[BLUE, 14]]) + path('M18 38q8-3 16 0z', WHITE) + spoon(43, 8, 10, WHITE) + path('M37 11l-6 8', '', 'stroke-dasharray=".5 1.700" stroke-width="1.100"') + path('M22 12l3 22', '', 'stroke-width="1.600"')),
        clear: low(floor() + glass(15, 38, 16, 24, [[BLUE, 8]]) + pouring(31, 10, BLUE, 1) + path('M40 13.800l3 1.200 1-2.200z', WHITE, 'stroke-width=".4"') + path('M30.500 10.200q-12-.5-14 19', '', 'stroke="#6ea7d3" stroke-width="1.600"')),
        hang: put(floor() + glass(32, 38, 20, 28, [[BLUE, 22]]) + path('M16 9h32', '', `stroke="${INK}" stroke-width="3"`) + path('M16 9h31', '', `stroke="${YELLOW}" stroke-width="1.800"`) + path('M32 10v22') + arrow(46, 32, 34, 32)),
        still: put(floor() + glass(22, 38, 18, 26, [[BLUE, 18]]) + path('M10 12q12-5 24 0l1 4q-13-4-26 0z', WHITE) + path('M22 16v14') + [[22, 24], [21, 27], [23.5, 27], [22, 30]].map(([x, y]) => `<rect x="${x - 1.4}" y="${y - 1.4}" width="2.800" height="2.800" fill="${WHITE}" stroke-width=".5"/>`).join('') + clock(50, 20, 8)),
        plate: put(floor() + path('M6 30q26 14 52 0z', '#5d6b85') + oval(32, 30, 26, 5, '#5d6b85') + [[20, 30], [27, 28], [33, 31], [40, 29], [46, 31], [30, 32.5]].map(([x, y]) => `<rect x="${x - 1.5}" y="${y - 1.5}" width="3" height="3" fill="${WHITE}" stroke-width=".4"/>`).join('') + disc(32, 11, 8, WHITE) + path('M28 9l4-2 4 2v5l-4 2-4-2zM28 9l4 2 4-2M32 11v5', GREY) + path('M37 17l5 7', '', 'stroke-width="1.800"')),
        // red cabbage water
        chop: put(floor() + `<rect x="8" y="33" width="48" height="4" rx="1" fill="${BROWN}"/>` + path('M12 33q-2-14 10-15t11 15z', PURPLE) + path('M16 32q0-9 6-10M22 32v-11M28 32q0-7-5-10', '', `stroke="${WHITE}"`) + [[37, 32], [41, 31], [45, 32], [40, 29], [50, 32]].map(([x, y]) => path(`M${x} ${y}q2-2 4 0`, '', 'stroke="#8d6bb3" stroke-width="1.600"')).join('') + path('M34 16h16v5h-14z', GREY) + path('M50 18.500h9', '', 'stroke-width="3"')),
        soak: put(floor() + path('M8 20h34q-1 17-10 17H18q-9 0-10-17z', WHITE) + path('M9 25h32q-2 12-9 12H18q-7 0-9-12z', PURPLE) + steam(20, 17) + clock(53, 17, 7.5)),
        strain: put(floor() + glass(30, 38, 18, 17, [[PURPLE, 9]]) + path('M19 13h22q-1 8-11 8t-11-8z', WHITE) + path('M23 13v4M27 13v7M31 13v8M35 13v6', '', 'stroke-width=".4"') + path('M41 13h14', '', 'stroke-width="1.800"') + [[23, 12], [28, 11], [33, 12], [37, 12]].map(([x, y]) => path(`M${x} ${y}q2-3 4 0`, '', 'stroke="#8d6bb3" stroke-width="1.600"')).join('') + path('M29 22v7M32 22v7', '', 'stroke="#8d6bb3" stroke-dasharray="1.500 1.500"')),
        share: low(floor() + [8, 20, 32, 44, 56].map(x => glass(x, 38, 9.5, 14, [[PURPLE, 7]])).join('') + pouring(32, 10, PURPLE, 0.9) + path('M31.500 10.200q-10-.5-11.500 20', '', 'stroke="#8d6bb3" stroke-width="1.600"')),
        add: put(floor() + glass(18, 38, 14, 18, [[PINK, 10]]) + glass(46, 38, 14, 18, [['#7fb8c9', 10]]) + path('M12 9q0-5 7-5t7 5z', YELLOW) + path('M19 4v5M15 5l3 4M23 5l-3 4', '', 'stroke-width=".4"') + path('M19 11q-1.800 3 0 3.600t0-3.600z', YELLOW) + spoon(44, 9, 0, WHITE) + path('M42 13v6M44.500 13v7M46.500 13v6', '', 'stroke-dasharray=".5 1.600" stroke-width="1"')),
        compare: put(path('M8 32l8-10h42l-8 10z', WHITE) + ['#d8455a', '#b05a9e', '#8a5fae', '#5b74b8', '#4f9a9c', '#b9bf57'].map((fill, i) => `<rect x="${10 + i * 7.5}" y="34" width="7.500" height="4" fill="${fill}" stroke-width=".4"/>`).join('') + glass(33, 23, 14, 17, [['#d8455a', 9]])),
        // paper helicopters
        cut: put(path('M22 2h20v36H22z', WHITE) + path('M32 2v17', '', 'stroke-width="1.200"') + path('M22 25h6.500M35.500 25h6.500', '', 'stroke-width="1.200"') + path('M28.500 25v13M35.500 25v13M22 20h20', '', 'stroke-dasharray="1.500 1.200" stroke-width=".5"') + turned(47, 12, 200, path('M0 0L14 5M0 5L14 0', '', 'stroke-width="1.400"') + disc(-2.4, 6, 2.6) + disc(-2.4, -1, 2.6))),
        legs: put(path('M12 2h20v20H12z', WHITE) + path('M22 2v14') + path('M12 22v14l6.500 2V22zM32 22v14l-6.500 2V22z', GREY) + path('M18.500 22h7v16h-7z', WHITE) + arrow(6, 30, 14, 30) + arrow(38, 30, 30, 30) + path('M47 2h10v18h-10z', WHITE) + path('M52 2v13M49.500 20h5v18h-5z', WHITE) + clip(50.8, 30)),
        blades: put(path('M29 18h6v14h-6z', WHITE) + clip(30.8, 27) + path('M29 18L6 11l1-4 25 8z', GREY) + path('M35 18l23-7-1-4-25 8z', WHITE) + path('M29 18l3-3 3 3z', WHITE) + arrow(13, 3, 9, 6) + arrow(51, 3, 55, 6)),
        fall: put(floor() + turned(22, 8, 8, path('M-1.500 0h3v9h-3z', WHITE) + path('M-1.500 0L-12-4l.6-2L0-1.500 11.400-6l.6 2L1.500 0z', WHITE)) + path('M14 20q8 4 16 0M16 25q6 3 12 0', '', 'stroke-width=".6"') + arrow(22, 27, 22, 35) + disc(48, 20, 8, WHITE) + path('M46 10h4v2h-4zM48 20v-6M48 20l3 2')),
        shorter: put(path('M8 6h20v26H8z', WHITE) + path('M18 6v18') + path('M8 13h20', '', 'stroke-dasharray="2 1.300" stroke-width="1"') + arrow(32, 13, 40, 13) + path('M46 8h7v20h-7z', WHITE) + path('M45 20h9v3h-9z', YELLOW) + path('M44.500 23.500h10v3h-10z', YELLOW) + clip(48, 20)),
        // a bean in a jar
        soakBean: put(floor() + path('M12 18h34q-1 19-10 19H22q-9 0-10-19z', WHITE) + path('M13 23h32q-2 14-9 14H22q-7 0-9-14z', BLUE) + bean(22, 32, 20) + bean(30, 34, -10) + bean(37, 31, 40) + clock(55, 9, 6.5)),
        line: put(floor() + path('M22 12h20v26H22z', WHITE) + path('M20 8h24v4H20z', GREY) + path('M24 15q8 2 16 0v21q-8 2-16 0z', BLUE, 'stroke-dasharray="1.400 1" stroke-width=".6"') + [28, 32, 36].map(x => path(`M${x} 16v20`, '', 'stroke-width=".3"')).join('')),
        tuck: put(floor() + path('M20 8h24v30H20z', WHITE) + path('M22 10h20v26H22z', BLUE, 'stroke-width=".4"') + bean(27, 22, 80) + bean(37, 22, 100) + arrow(8, 12, 22, 20) + arrow(56, 12, 42, 20)),
        water: put(floor() + path('M20 10h24v28H20z', WHITE) + path('M22 12h20v24H22z', '#d6e7f4', 'stroke-width=".4"') + `<rect x="20" y="32.500" width="24" height="5.500" fill="${BLUE}" stroke-width=".5"/>` + bean(27, 22, 80) + bean(37, 22, 100) + path('M49 38v-5.500M47.500 32.500h3M47.500 38h3')),
        watch: put(floor() + path('M8 3h18v18H8zM17 3v18M8 12h18', BLUE) + disc(21, 8, 2.8, YELLOW) + path('M34 10h20v28H34z', WHITE) + path('M36 12h16v24H36z', '#d6e7f4', 'stroke-width=".4"') + bean(44, 22, 80) + path('M44 25q-1.500 5 .5 9', '', `stroke="${WHITE}" stroke-width="2.200"`) + path('M44 25q-1.500 5 .5 9M42.500 30l-2.500 2M44 32l2.500 1.500', '', 'stroke-width=".6"')),
        // a compass from a needle and a magnet
        stroke: put(path('M8 32L56 29.500', '', 'stroke-width="1.700"') + oval(11.5, 31.8, 1.8, 0.5, WHITE) + turned(28, 28.4, -14, `<rect x="-3.500" y="-14" width="7" height="8" fill="${RED}"/><rect x="-3.500" y="-6" width="7" height="8" fill="${GREY}"/>`) + arrow(36, 25, 52, 24) + path('M52 18q-10-14-30-8', '', 'stroke-dasharray="2 1.600"') + arrow(24, 9.4, 20, 11)),
        clingy: put(path('M6 14L46 12', '', 'stroke-width="1.700"') + oval(9, 13.9, 1.8, 0.5, WHITE) + turned(43, 13, 0, clip(0, 3)) + arrow(54, 20, 54, 8)),
        floatIt: put(path('M6 18h52q-1 19-14 19H20Q7 37 6 18z', WHITE) + oval(32, 18, 26, 6, BLUE) + oval(32, 18.5, 7, 2.4, BROWN) + path('M25 18.500v2.500q7 4.500 14 0v-2.500', BROWN) + oval(32, 18.5, 7, 2.4, BROWN) + path('M18 20.500L46 15.500', '', 'stroke-width="1.500"')),
        settle: put(disc(32, 20, 18, WHITE) + disc(32, 20, 16, BLUE) + disc(32, 20, 5, BROWN) + path('M32 32V7', '', 'stroke-width="1.500"') + path('M32 5l-2 4h4z', INK) + path('M44 13q4 7 0 14') + arrow(45, 25, 42, 29)),
        // paper bridges
        gap: put(floor() + books(2, 38, 17, 5) + books(45, 38, 17, 5) + arrow(32, 30, 20.5, 30) + arrow(32, 30, 43.5, 30)),
        flat: put(floor() + books(2, 38, 14, 4) + books(48, 38, 14, 4) + path('M4 21.500h56', '', 'stroke-width="1.300"')),
        walls: put(path('M22 14V7h36v7z', GREY) + path('M6 30l16-16h36L42 30z', WHITE) + path('M6 30v-7h36v7z', GREY)),
        pleats: put([0, 1, 2, 3].map(i => path(`M${6 + i * 9} 28l4.500-8 18-10-4.500 8z`, WHITE) + path(`M${10.5 + i * 9} 20l4.500 8 18-10-4.500-8z`, GREY)).join('')),
        coins: put(floor() + books(2, 38, 14, 4) + books(48, 38, 14, 4) + path('M4 21.500h20q8 4 16 0h20', '', 'stroke-width="1.300"') + path('M27 12h10l-1.500 11h-7z', WHITE) + [[30, 11], [34, 10.5]].map(([x, y]) => oval(x, y, 2.4, 1, YELLOW)).join('') + oval(32, 3.5, 2.6, 1.1, YELLOW) + arrow(41, 3, 41, 10)),
      };
      const drawBox = K => (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 3);
      // several boxes to draw in, each with its name in the corner
      const boxes = (K, names, columns) => (x, y, wide, tall) => { const gap = 4, rows = Math.ceil(names.length / columns), w = (wide - gap * (columns - 1)) / columns, h = (tall - gap * (rows - 1)) / rows; return names.map((name, i) => { const left = x + (i % columns) * (w + gap), top = y + Math.floor(i / columns) * (h + gap); return K.box(left, top, w, h, '#fff', 2) + K.say(name, left + 2.5, top + 5.6, K.fitSize(name, 3.8, w - 5, 700), 700); }).join(''); };
      // a picture with lines to words beside it: [words, x and y of the words, x and y of the thing, anchor]; the field is as wide as the page
      const labels = (K, list) => list.map(([text, x, y, x2, y2, anchor]) => K.line(x + (anchor === 'end' ? 1.5 : -1.5), y - 1.3, x2, y2, 0.3) + K.say(text, x, y, K.fitSize(text, 4, 56, 400), 400, anchor || 'start')).join('');
      // i18n-skip-end
      const DO = ['do', 'The experiment'], WHY = ['why', 'What happens and why'], NOTE = ['note', 'Page for the results'];
      const WHO = ['fields', 2, ['Name:', 'Date:']], END = [['lines', 2, '**What I found out:**'], ['lines', 2, '**Was my prediction right? What would I test next?**']];
      const SHORT = END.map(([kind, , label]) => [kind, 1, label]); // where there is little room
      const about = (grades, more) => ({ web: 'drawn', group: 'science', tags: 'class' + (more || ''), grades });

      REF11.make(1672, 'science-my-experiment', 'My own experiment: plan and results',
        'Plan a fair test of your own question, write down what you measure, draw a graph and say what you found out. With examples of good questions.',
        about('46 79 1012'),
        [['plan', 'My plan'], ['results', 'My results'], ['help', 'Help with a good question']], [],
        K => {
          // i18n-skip-start
          const grid = (x, y, wide, tall) => { const left = x + 14, base = y + tall - 10, step = 7; let out = ''; for (let at = left; at <= x + wide; at += step) out += K.line(at, y, at, base, 0.15); for (let at = base; at >= y; at -= step) out += K.line(left, at, x + wide, at, 0.15); return out + K.line(left, y, left, base, 0.7) + K.line(left, base, x + wide, base, 0.7); };
          // i18n-skip-end
          return {
            plan: ['My experiment: the plan', WHO,
              ['lines', 2, '**My question:** what do I want to find out?'],
              ['lines', 2, '**My prediction:** I think that this will happen, because'],
              ['fields', 1, ['The one thing I change:', 'What I measure or watch, and with what:']],
              ['lines', 2, '**What I keep the same each time:**'],
              ['lines', 2, '**What I need:**'],
              ['h', 'What I will do, step by step'],
              ['table', ['Step', 'What I do'], [1, 9], [['1', ''], ['2', ''], ['3', ''], ['4', ''], ['5', '']], { high: 9 }],
              ['ticks', ['I change only one thing.', 'I test each one at least three times.', 'An adult has read my plan and says that it is safe.', 'I know where I will write my numbers.'], 2]],
            results: ['My experiment: the results',
              ['p', 'Under “What I changed”, write for example 10 mL, 20 mL, 30 mL. The last column is for the middle number of your three tries, or for their average.'],
              ['table', ['Test', 'What I changed', 'Try 1', 'Try 2', 'Try 3', 'Middle or average'], [1.4, 4, 2, 2, 2, 2.6], [['A', '', '', '', '', ''], ['B', '', '', '', '', ''], ['C', '', '', '', '', ''], ['D', '', '', '', '', '']], { high: 9 }],
              ['h', 'My graph'],
              ['small', 'What you changed goes along the bottom. What you measured goes up the side.'],
              ['draw', 66, grid],
              ['lines', 2, '**What I found out:**'], ['lines', 1, '**What surprised me or went wrong:**'], ['lines', 1, '**What I would test next:**']],
            help: ['Help with a good question',
              ['p', 'A good question for an experiment is one that you can answer by changing one thing and measuring another. It often begins with “What happens to … if I change …?”'],
              ['table', ['Hard to test', 'You can test this', 'Change', 'Measure'], [4, 5, 3, 3], [
                ['Which paper towel is best?', 'Which of three paper towels holds the most water?', 'the brand of towel', 'water, in mL'],
                ['Do plants like music?', 'How tall do beans grow with one, two or three spoons of water a day?', 'how much water', 'height, in cm'],
                ['Why does ice melt?', 'How long does an ice cube last on a plate, in a sock and in foil?', 'what is round the ice', 'time, in minutes'],
                ['Are balls bouncy?', 'How high does a ball bounce when it drops from 50, 100 and 150 cm?', 'the height of the drop', 'height of the bounce, in cm'],
              ], { shade: true, bold: false }],
              ['h', 'What makes a test fair'],
              ['dots', ['You change only one thing. If you change two, you cannot tell which of them made the difference.', 'Everything else stays the same: the same cup, the same amount, the same place, the same person dropping the ball.', 'You try each one at least three times. One try can be luck, good or bad.', 'You write down every number, also the strange ones. Do not rub them out: they may tell you something.']],
              ['h', 'Words that scientists use'],
              ['table', ['Word', 'What it means'], [3, 8], [
                ['Prediction', 'What you think will happen, and why. A wrong prediction is not a mistake: you learn from it too.'],
                ['Variable', 'Anything in the test that can change. You choose one to change and one to measure.'],
                ['Control', 'A test where you change nothing, to compare the others with.'],
                ['Average', 'Add up your tries, then divide by how many tries there are.'],
                ['Conclusion', 'What your numbers tell you. It answers your question.'],
              ], { shade: true }],
              ['h', 'Safe from start to finish'],
              ['dots', ['Ask an adult before you use heat, blades, electricity, glass or any cleaning product.', 'Do not taste anything in an experiment.', 'With people or animals: ask first, be kind, and stop if they do not like it.', 'Wash your hands and tidy up at the end.'], 2],
              ['note', '**For the teacher:** the plan and the results are one sheet of paper, front and back. Read each plan before anybody starts. For a first try, let the whole class test one question, and use the other experiments in this section as models.']],
          };
        });

      REF11.make(1673, 'science-balloon', 'A balloon filled by baking soda and vinegar',
        'Vinegar and baking soda make a gas that blows up a balloon by itself. Find out what more baking soda does.',
        about('46 79'), [DO, WHY, NOTE], [],
        K => ({
          do: ['A balloon filled by baking soda and vinegar',
            ['p', '**The question:** does a balloon get bigger when you use more baking soda? Time: about 30 minutes.'],
            ['h', 'What you need'],
            ['dots', ['3 balloons of the same kind', 'An empty, clean plastic bottle of about 500 mL', '360 mL of white vinegar (120 mL, or 1/2 cup, for each test)', '30 mL of baking soda in all (6 teaspoons)', 'A dry funnel and a measuring spoon', 'String, a ruler and a tray'], 2],
            ['h', 'What to do'],
            ['pics', 3, 34, [
              [A.stretch, '1. Stretch the balloon', 'Pull it with your hands a few times, so that it fills easily.'],
              [A.pour, '2. Pour in the vinegar', 'Set the bottle on the tray. Pour in 120 mL (1/2 cup) of vinegar.'],
              [A.load, '3. Fill the balloon', 'Put the dry funnel in the balloon. Spoon in 5 mL (1 teaspoon) of baking soda.'],
              [A.fit, '4. Put it on the bottle', 'Pull the balloon over the neck. Let it hang down, so that no powder falls in yet.'],
              [A.lift, '5. Lift the balloon', 'Hold the neck tight and tip the powder into the vinegar. Watch.'],
              [A.round, '6. Measure', 'When the fizzing stops, put a string round the widest part. Measure the string.'],
            ]],
            ['p', 'Rinse the bottle. Do it again with a new balloon and 10 mL (2 teaspoons), then with 15 mL (3 teaspoons). The vinegar is always 120 mL.'],
            ['warn', 'Stay with these amounts, and never put a lid on the bottle: the gas must have room. Keep the mix out of your eyes. Little children can choke on balloons and on pieces of them, so throw broken ones away at once. Somebody allergic to latex needs balloons without latex.']],
          why: ['Why the balloon grows',
            ['p', 'Vinegar is an **acid** and baking soda is a **base**. When they meet, they change each other. That is called a **chemical reaction**. New things are made: water, a kind of salt that stays in the water, and a gas. The gas is **carbon dioxide**. It is also the gas in the bubbles of soda water.'],
            ['p', 'A gas needs much more room than a powder or a liquid. First it fills the bottle. Then it pushes into the balloon and stretches it.'],
            ['h', 'Why the balloon stops growing'],
            ['p', 'The reaction goes on only while there is vinegar **and** baking soda. When one of them is used up, no more gas is made. With 5 mL of baking soda there is vinegar left over. With 15 mL there is baking soda left over, because 120 mL of vinegar can use only about 10 mL. So the third balloon is hardly bigger than the second.'],
            ['p', 'It is like making sandwiches. If you have bread for ten, more cheese does not give you more sandwiches.'],
            ['h', 'Did it go wrong?'],
            ['table', ['What you see', 'What to try'], [4, 7], [
              ['The balloon stays small and you hear a hiss', 'Gas is getting out. Hold the balloon tight round the neck of the bottle.'],
              ['Powder sticks inside the balloon', 'The funnel or the balloon was wet. Dry them, and shake the balloon.'],
              ['There is hardly any fizz', 'The baking soda may be old, or it is baking powder. Look at the box.'],
            ], { shade: true }],
            ['h', 'Now change one thing'],
            ['dots', ['Keep the baking soda at 10 mL and change the vinegar: 60 mL, 120 mL, 180 mL.', 'Use cold vinegar from the fridge, then vinegar that stood in the room. Is the balloon full sooner? Is it bigger?', 'Use lemon juice in place of vinegar. Does it work too?']],
            ['note', '**For the teacher:** groups of three work well: one pours, one holds, one measures. In symbols: NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂. The gas from 10 mL of baking soda is a little over 2 litres. The leftovers can go down the sink with water.']],
          note: ['My results: the balloon', WHO,
            ['lines', 2, '**My prediction:** which balloon will be the biggest, and why?'],
            ['table', ['Baking soda', 'Vinegar', 'Round the balloon, in cm', 'What I saw and heard'], [2, 2, 3, 6], [['5 mL', '120 mL', '', ''], ['10 mL', '120 mL', '', ''], ['15 mL', '120 mL', '', '']], { high: 12 }],
            ['h', 'Draw the three balloons'],
            ['draw', 42, boxes(K, ['5 mL', '10 mL', '15 mL'], 3)],
            ['lines', 1, '**Pour a little fresh vinegar into the bottle after the third test. What happens? What does that tell you?**'], ...END],
        }));

      REF11.make(1674, 'science-layers', 'Liquids in layers',
        'Five liquids from the kitchen lie on top of each other in one glass. Then find out where small things stop when they sink.',
        about('K3 46 79'), [DO, WHY, NOTE], [],
        K => {
          // i18n-skip-start
          const tower = (x, y, wide, tall) => { const names = NAMES, fills = [YELLOW, BLUE, GREEN, BROWN, AMBER], w = 34, left = x + wide / 2 - w / 2, high = (tall - 6) / 5, top = y + 5; return names.map((name, i) => `<rect x="${K.num(left)}" y="${K.num(top + i * high)}" width="${w}" height="${K.num(high)}" fill="${fills[i]}"/>` + K.say(name, left + w + 8, top + i * high + high / 2 + 1.4, K.fitSize(name, 4.2, 58, 700), 700) + K.line(left + w + 1, top + (i + 0.5) * high, left + w + 6.5, top + (i + 0.5) * high, 0.3)).join('') + `<path d="M${K.num(left)} ${K.num(y)}V${K.num(y + tall - 1)}h${w}V${K.num(y)}" fill="none" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>` + K.say(SIDE[0], left - 6, top + high * 0.6, K.fitSize(SIDE[0], 4, 58, 400), 400, 'end') + K.say(SIDE[1], left - 6, top + high * 4.7, K.fitSize(SIDE[1], 4, 58, 400), 400, 'end'); };
          // i18n-skip-end
          const NAMES = ['Vegetable oil', 'Water with colour', 'Dish soap', 'Maple or pancake syrup', 'Honey'], SIDE = ['lightest for its size', 'heaviest for its size'];
          return {
            do: ['Liquids in layers',
              ['p', '**The question:** in what order do five liquids lie in a glass, and where do small things stop when they sink? Time: about 30 minutes.'],
              ['h', 'What you need'],
              ['dots', ['A tall, clear glass or jar', 'A spoon, and a small measuring cup', '45 mL (3 tablespoons) of each: honey, maple or pancake syrup, dish soap, water, vegetable oil', 'Food colouring', 'Small things to drop in: a grape, a coin, a piece of cork, a plastic bottle cap', 'A tray or a cloth under the glass'], 2],
              ['h', 'What to do'],
              ['pics', 3, 34, [
                [A.tint, '1. Colour the water', 'Put two or three drops of food colouring in the water, so that you can see it.'],
                [A.first, '2. Honey first', 'Pour the honey into the middle of the glass. Try not to touch the sides.'],
                [A.slow, '3. Then slowly', 'Hold the spoon upside down just above the honey. Pour the next liquid over its back.'],
                [A.whole, '4. Go on, then wait', 'The order is honey, syrup, dish soap, water, oil. Wait five minutes. Look from the side.'],
                [A.drop, '5. Drop in one thing', 'Before you let go, say where it will stop. Then drop it in gently. Do the same with the others.'],
              ]],
              ['warn', 'Nobody drinks or eats this: there is soap in it. Food colouring stains clothes. Mop up spills at once, because soap and oil make a floor slippery.'],
              ['small', 'When you have finished: pour the glass into a bag or a container with some paper towel and put it in the garbage. A lot of oil can block a drain.']],
            why: ['Why the liquids do not mix',
              ['draw', 50, tower],
              ['p', 'Take the same amount of each liquid, 100 mL, and put it on a scale. They do not weigh the same. The one that is heaviest for its size goes to the bottom. Scientists call this **density**.'],
              ['table', ['Liquid', 'About how much 100 mL weighs'], [5, 5], [['Honey', '142 g'], ['Maple syrup', '133 g'], ['Dish soap', '103 to 106 g'], ['Water', '100 g'], ['Vegetable oil', '92 g']]],
              ['p', 'A grape sinks until the liquid under it is heavier for its size than the grape. There it stops and floats. A coin is heavier for its size than all five, so it goes to the bottom. Cork is lighter than all five, so it stays on top.'],
              ['p', 'Oil and water never mix by themselves. Stir them, and the oil comes back up. Honey, syrup and soap **do** mix with water when you stir. They lie in layers only because you poured slowly. In a day or two the borders between them grow blurry.'],
              ['h', 'Now change one thing'],
              ['dots', ['Take two glasses of water in different colours. Stir 30 mL (2 tablespoons) of salt into one. Which one can lie on top of the other?', 'Do the same with cold water and warm tap water. Pour the warm one slowly over the back of the spoon.', 'Stir the whole glass, then wait an hour. Which layer comes back?']],
              ['note', '**For the teacher:** if the layers mix, the pouring was too fast: a turkey baster or a dropper makes it easier for small hands. Brands differ, so test your dish soap and syrup beforehand. Do not add rubbing alcohol, as some instructions do: it is poisonous and burns easily.']],
            note: ['My results: liquids in layers', WHO,
              ['h', 'Where does it stop?'],
              ['table', ['What I drop in', 'I think that it stops', 'It stopped'], [3, 4, 4], [['A grape', '', ''], ['A coin', '', ''], ['A piece of cork', '', ''], ['A plastic cap', '', ''], ['Something else', '', '']], { high: 9 }],
              ['h', 'Draw your glass. Colour the layers, write their names, and draw where each thing stopped.'],
              ['draw', 84, (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 3) + `<path d="M${K.num(x + wide / 2 - 22)} ${K.num(y + 7)}v${K.num(tall - 13)}h44v-${K.num(tall - 13)}" fill="none" stroke="${INK}" stroke-width=".8" stroke-linejoin="round"/>`],
              ...END],
          };
        });

      REF11.make(1675, 'science-walking-colours', 'Colours that walk along paper towel',
        'Coloured water climbs over the edge of a glass along a strip of paper towel, and two colours meet and make a third.',
        about('K3 46'), [DO, WHY, NOTE], [],
        K => ({
          do: ['Colours that walk along paper towel',
            ['p', '**The question:** can water climb out of a glass by itself? What happens where two colours meet? Time: 15 minutes to set up, then look again all day and the next morning.'],
            ['h', 'What you need'],
            ['dots', ['6 clear glasses or jars of the same size', 'Water', 'Yellow, blue and red food colouring', '6 sheets of paper towel', 'Scissors', 'A tray that may get wet'], 2],
            ['h', 'What to do'],
            ['pics', 3, 34, [
              [A.three, '1. Fill three glasses', 'Fill three glasses with water, almost to the top. Put 5 drops of colour in each: one yellow, one blue, one red.'],
              [A.ring, '2. Make a ring', 'Set them in a ring on the tray. Put an empty glass between each two colours.'],
              [A.strip, '3. Fold the strips', 'Fold each paper towel the long way, again and again, until it is about 3 cm wide.'],
              [A.bridge, '4. Build the bridges', 'Hang one end in the coloured water and the other in the empty glass next to it. Cut a strip that is too long. Do this all round the ring.'],
              [A.mixed, '5. Watch', 'Look after 10 minutes, after an hour, and tomorrow.'],
            ]],
            ['warn', 'Food colouring stains hands, clothes and tables. Do not drink the water. Put the tray where nobody will bump it.']],
          why: ['Why the water climbs',
            ['p', 'Paper towel is made of tiny threads of wood, with very small spaces between them. Water holds on to the threads, and water also holds on to water. So the first bit climbs up between the threads and pulls the next bit along. This is called **capillary action**. It also helps a plant to bring water from its roots up to its leaves.'],
            ['p', 'At the top of the bridge the water goes over the edge and down the other side, into the empty glass. It goes on until the water stands equally high in all the glasses. Then it stops.'],
            ['h', 'Why there are new colours'],
            ['p', 'Two colours walk into each empty glass, one from each side. There they mix.'],
            ['table', ['From one side', 'From the other side', 'In the middle'], [3, 3, 3], [['Yellow', 'Blue', 'Green'], ['Blue', 'Red', 'Purple'], ['Red', 'Yellow', 'Orange']], { bold: false }],
            ['h', 'Did it go wrong?'],
            ['table', ['What you see', 'What to try'], [4, 7], [
              ['The water climbs very slowly', 'Fill the glasses higher. The bridge should be short and thick, not long and thin.'],
              ['Nothing drips into the empty glass', 'The end of the strip must reach down to the bottom of the empty glass.'],
              ['A colour is very pale', 'Put more drops in that glass and wait again.'],
            ], { shade: true }],
            ['h', 'Now change one thing'],
            ['dots', ['Make one strip of toilet paper, one of writing paper and one of cloth. Which one brings the water over first?', 'Use a wide strip and a narrow one. Which is faster?', 'Stand the coloured glass on a book, higher than the empty one. How much water walks over now?']],
            ['note', '**For the teacher:** with little time, use three glasses in a row for each group: yellow, empty, blue. Set it up in the morning and look at it together at each break. The strips can be dried and used for collages.']],
          note: ['My results: colours that walk', WHO,
            ['lines', 2, '**My prediction:** what will happen to the empty glasses?'],
            ['table', ['When I looked', 'Time on the clock', 'What I saw'], [3, 3, 7], [['At the start', '', ''], ['After 10 minutes', '', ''], ['After 1 hour', '', ''], ['Later today', '', ''], ['The next day', '', '']], { high: 11 }],
            ['h', 'Colour the six glasses as they look the next day'],
            ['draw', 44, (x, y, wide, tall) => { const w = 23, gap = (wide - 6 * w) / 5; return [0, 1, 2, 3, 4, 5].map(i => { const left = x + i * (w + gap); return `<path d="M${K.num(left)} ${K.num(y + 9)}v${K.num(tall - 10)}h${w}v-${K.num(tall - 10)}" fill="#fff" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"/>` + (i < 5 ? `<path d="M${K.num(left + w - 7)} ${K.num(y + tall - 5)}V${K.num(y + 8)}q0-5 5-5h${K.num(gap + 4)}q5 0 5 5v${K.num(tall - 13)}" fill="none" stroke="${INK}" stroke-width=".5"/>` : ''); }).join(''); }],
            ...END],
        }));

      REF11.make(1676, 'science-crystals', 'Growing crystals from salt or sugar',
        'Dissolve salt or sugar in hot water, hang a string in it and watch crystals grow, day by day.',
        about('46 79'), [DO, WHY, NOTE], [],
        K => ({
          do: ['Growing crystals from salt or sugar',
            ['p', '**The question:** what grows on a string that hangs in very salty or very sweet water? Time: 30 minutes, then a few minutes every day for a week or two.'],
            ['h', 'Choose one'],
            ['table', ['', 'Salt', 'Sugar'], [3, 5, 5], [
              ['Water', '125 mL (1/2 cup)', '125 mL (1/2 cup)'],
              ['Salt or sugar', 'about 45 mL (3 tablespoons)', '375 mL (1 1/2 cups)'],
              ['You see something after', '1 to 3 days', '3 to 7 days'],
            ], { shade: true }],
            ['p', '**You also need:** a clean jar, a rough cotton string, a pencil, a spoon, a dark plate and a paper towel.'],
            ['h', 'What to do'],
            ['pics', 3, 28, [
              [A.kettle, '1. Hot water', 'An adult pours just boiled water into a cup that can take heat. For sugar: an adult heats the water in a small pot.'],
              [A.stir, '2. Stir until no more goes in', 'Add the salt or sugar bit by bit. Stop when a little stays at the bottom.'],
              [A.clear, '3. Pour off the clear part', 'Let it cool a bit. Pour it into the jar. Leave the loose grains behind.'],
              [A.hang, '4. Hang the string', 'Wet the string, roll it in salt or sugar, let it dry. Hang it so that it does not touch the glass.'],
              [A.still, '5. Leave it alone', 'Lay a paper towel on top. Put the jar where nobody moves it.'],
              [A.plate, '6. A second try', 'Pour a very thin layer of the salt water on a dark plate. Look with a magnifying glass.'],
            ]],
            ['warn', 'Boiling water burns, and hot sugar syrup sticks to the skin and burns even worse. An adult heats it and pours it. We do not eat what we make in an experiment.']],
          why: ['How a crystal grows',
            ['p', 'Salt that you stir into water seems to be gone. It is still there, in parts so small that you cannot see them. It has **dissolved**. But water can hold only so much. When nothing more goes in, the water is full. That is a **saturated solution**.'],
            ['table', ['100 mL of water can hold about', 'at 20 °C', 'near 100 °C'], [5, 3, 3], [['Salt', '36 g', '39 g'], ['Sugar', '200 g', '490 g']]],
            ['p', '**Sugar:** hot water holds more than twice as much as cold water. When the syrup cools, it holds more sugar than it can keep. The sugar leaves the water and settles on the string.'],
            ['p', '**Salt:** heat hardly helps. Here the water itself goes away, up into the air. It **evaporates**. The salt cannot go with it, so it stays behind and builds crystals.'],
            ['p', 'In a crystal the smallest parts sit in neat rows, always in the same pattern. That is why it has flat sides. Salt makes little cubes. Sugar makes slanted blocks. When the water leaves slowly, there is time to build large crystals. When it leaves fast, you get many small ones.'],
            ['h', 'Did it go wrong?'],
            ['table', ['What you see', 'What to try'], [4, 7], [
              ['Nothing grows', 'The water was not full. Warm it again with an adult and dissolve more in it.'],
              ['A crust grows on the glass and not on the string', 'Hang the string in the middle, and roll it in salt or sugar first: new crystals begin on old ones.'],
              ['Only tiny crystals', 'Find a place that is cooler, and where nobody moves the jar.'],
            ], { shade: true }],
            ['h', 'Now change one thing'],
            ['dots', ['Put one jar in a warm place and one in a cool place. In which do you find the bigger crystals?', 'Hang up a cotton string, a fishing line and a pipe cleaner. On which do the most crystals grow?', 'Try coarse salt, table salt and Epsom salt. Are the shapes different?']],
            ['note', '**For the teacher:** the plate gives the first crystals, often by the next day, and keeps a class interested while the jars grow. Pickling salt or coarse salt gives clearer water than table salt.']],
          note: ['My results: growing crystals', WHO,
            ['fields', 2, ['I use (salt or sugar):', 'My jar stands here:']],
            ['lines', 1, '**My prediction:** what will the crystals look like?'],
            ['table', ['Day', 'Date and time', 'What I see on the string', 'What I see on the plate'], [1.2, 3, 5, 5], [['1', '', '', ''], ['2', '', '', ''], ['3', '', '', ''], ['5', '', '', ''], ['7', '', '', ''], ['10', '', '', '']], { high: 11 }],
            ['h', 'Draw one crystal as large as you can. How many flat sides do you see?'],
            ['draw', 44, boxes(K, ['From the string', 'From the plate'], 2)],
            ...END],
        }));

      REF11.make(1677, 'science-red-cabbage', 'Red cabbage water: acid or base',
        'Purple water from a red cabbage turns pink in lemon juice and blue or green in soap. Use it to test things from the kitchen.',
        about('46 79'), [DO, WHY, NOTE], [],
        K => {
          // i18n-skip-start
          const scale = (x, y, wide, tall) => { const fills = ['#d8455a', '#b05a9e', '#8a5fae', '#5b74b8', '#4f9a9c', '#b9bf57'], w = wide / 6, high = tall - 13; return fills.map((fill, i) => `<rect x="${K.num(x + i * w)}" y="${K.num(y)}" width="${K.num(w)}" height="${K.num(high)}" fill="${fill}" stroke="${INK}" stroke-width=".4"/>` + K.say(COLOURS[i], x + (i + 0.5) * w, y + high + 5, K.fitSize(COLOURS[i], 3.7, w - 2, 400), 400, 'middle')).join('') + K.say(ENDS[0], x, y + tall - 1.5, 4.2, 700) + K.say(ENDS[1], x + wide / 2 - w / 2, y + tall - 1.5, 4.2, 700, 'middle') + K.say(ENDS[2], x + wide, y + tall - 1.5, 4.2, 700, 'end'); };
          // i18n-skip-end
          const COLOURS = ['Red or pink', 'Purple-pink', 'Purple', 'Blue', 'Blue-green', 'Green-yellow'], ENDS = ['Acid', 'Neutral', 'Base'];
          return {
            do: ['Red cabbage water: acid or base',
              ['p', '**The question:** which things from the kitchen are acids and which are bases? Time: about an hour, and half of that is waiting.'],
              ['h', 'What you need'],
              ['dots', ['About 1/4 of a red cabbage (500 mL, or 2 cups, when it is cut up)', '500 mL (2 cups) of very hot water', 'A bowl, a sieve and a jug', '6 or more small clear glasses and some spoons', 'To test: lemon juice, white vinegar, sparkling water, baking soda, a bar of soap', 'A sheet of white paper to put under the glasses'], 2],
              ['h', 'What to do'],
              ['pics', 3, 32, [
                [A.chop, '1. Cut it up small', 'Tear the leaves, or cut them with an adult.'],
                [A.soak, '2. Hot water', 'An adult pours the hot water over the leaves. Wait half an hour, until it is cool.'],
                [A.strain, '3. Strain', 'Pour it through the sieve. The purple water is your tester.'],
                [A.share, '4. Share it out', 'Pour about 30 mL (2 tablespoons) into each glass. One glass stays as it is, to compare.'],
                [A.add, '5. Add one thing', 'Put 5 mL (1 teaspoon) of one thing in each glass. For baking soda and soap: stir a little into a spoonful of water first.'],
                [A.compare, '6. Compare', 'Hold each glass above the white paper. Find its colour on the strip on the results page.'],
              ]],
              ['warn', 'Test only food and mild soap. Never use bleach, ammonia, or drain, oven or toilet cleaners, and never mix cleaning products: some mixtures give off a poisonous gas. Do not drink the tests. Cabbage water stains.']],
            why: ['Why the colour changes',
              ['p', 'The purple in red cabbage is a dye that plants make. It is called **anthocyanin**, and it is also in blueberries, in black grapes and in red leaves in fall. This dye changes its colour when it meets an acid or a base. Something that shows this with its colour is an **indicator**.'],
              ['table', ['', 'Acid', 'Base'], [3, 5, 5], [
                ['In food', 'Tastes sour: lemon, vinegar, yogurt', 'Tastes bitter: baking soda'],
                ['On your hands', 'Stings in a small cut', 'Feels slippery, like soap'],
                ['In the cabbage water', 'Pink or red', 'Blue, green or yellow'],
              ], { shade: true }],
              ['p', 'Something in the middle, such as clean water, is **neutral**. Scientists give each a number from 0 to 14, called the **pH**. Below 7 is an acid, 7 is neutral, above 7 is a base.'],
              ['table', ['What you test', 'About this pH', 'Colour to expect'], [4, 3, 5], [['Lemon juice', '2', 'Red or pink'], ['White vinegar', '2 to 3', 'Red or pink'], ['Sparkling water', '4 to 5', 'Purple, a little pinker'], ['Baking soda in water', '8', 'Blue'], ['Bar soap in water', '9 to 10', 'Blue-green']], { bold: false }],
              ['p', 'Tap water is often a little on the base side. That can turn your tester bluer before you add anything.'],
              ['h', 'Now change one thing'],
              ['dots', ['Pour the vinegar glass slowly into the baking soda glass, over the sink. It fizzes. What colour do you get in the end?', 'Dip strips of coffee filter in the cabbage water and let them dry. Now you have test paper.', 'Make the tester from blueberries or black grapes. Does it show the same colours?']],
              ['note', '**For the teacher:** cabbage water keeps in the fridge for a few days and can be frozen in an ice cube tray. It smells strongly, so open a window. The expected colours are on this page, so hand it out last.']],
            note: ['My results: acid or base', WHO,
              ['p', 'Fill in the second column before you test. Then compare each glass with these colours:'],
              ['draw', 25, scale],
              ['table', ['What I test', 'I think: acid, base or neutral?', 'Colour that I see', 'So it is'], [4.2, 4.2, 3.4, 2.6], [['Nothing added', '', '', ''], ['Lemon juice', '', '', ''], ['White vinegar', '', '', ''], ['Sparkling water', '', '', ''], ['Baking soda in water', '', '', ''], ['Bar soap in water', '', '', ''], ['My own idea', '', '', '']], { high: 8.8 }],
              ['h', 'Colour each glass, and write under it what you put in'],
              ['draw', 34, (x, y, wide, tall) => { const w = 20, gap = (wide - 7 * w) / 6; return [0, 1, 2, 3, 4, 5, 6].map(i => { const left = x + i * (w + gap); return `<path d="M${K.num(left)} ${K.num(y + 1)}l2 22h${w - 4}l2-22" fill="#fff" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"/>` + K.line(left + 0.8, y + 9, left + w - 0.8, y + 9, 0.4) + K.line(left, y + tall - 1.5, left + w, y + tall - 1.5, 0.3); }).join(''); }],
              ...END],
          };
        });

      REF11.make(1678, 'science-paper-helicopters', 'Paper helicopters: a fair test',
        'Three paper helicopters to cut out, with long, middle and short blades. Which one falls the slowest? With a table for three drops each.',
        about('K3 46 79', ' cut'), [DO, ['cutout', 'Helicopters to cut out'], WHY, NOTE], [],
        K => {
          const HERE = ['Fold forward', 'Fold back', 'Cut here'];
          // i18n-skip-start
          const one = (x, y, name, short) => {
            const { num, line, say, fitSize } = K, dash = '1.6 1.4', solid = d => `<path d="${d}" fill="#fff" stroke="${INK}" stroke-width=".6" stroke-linejoin="round"/>`;
            return solid(`M${num(x)} ${num(y)}h50v108h-16v60h-18v-60h-16z`) + line(x + 25, y, x + 25, y + 78, 0.6)
              + line(x, y + 80, x + 50, y + 80, 0.4, INK, dash)
              + `<path d="M${num(x + 16)} ${num(y + 108)}h-16v52h16M${num(x + 34)} ${num(y + 108)}h16v52h-16" fill="#fff" stroke="${INK}" stroke-width=".6" stroke-linejoin="round"/>`
              + line(x + 16, y + 108, x + 16, y + 160, 0.4, INK, dash) + line(x + 34, y + 108, x + 34, y + 160, 0.4, INK, dash)
              + (short ? line(x, y + short, x + 50, y + short, 0.5, INK, '0.6 1.6') + [12.5, 37.5].map(at => say(HERE[2], x + at, y + short - 1.8, fitSize(HERE[2], 3.6, 22, 400), 400, 'middle')).join('') : '')
              + say(HERE[0], x + 12.5, y + 75, fitSize(HERE[0], 3.4, 22, 400), 400, 'middle') + say(HERE[1], x + 37.5, y + 75, fitSize(HERE[1], 3.4, 22, 400), 400, 'middle')
              + say(name, x + 25, y + 97, fitSize(name, 5, 44, 700), 700, 'middle');
          };
          // i18n-skip-end
          return {
            do: ['Paper helicopters: a fair test',
              ['p', '**The question:** does a paper helicopter fall more slowly with long blades or with short ones? Time: about 40 minutes.'],
              ['h', 'What you need'],
              ['dots', ['The next page, printed on plain paper', 'Scissors', '3 paper clips of the same size', 'A stopwatch or a phone', 'A tape measure', 'Room to drop things, with no wind'], 2],
              ['h', 'What to do'],
              ['pics', 3, 34, [
                [A.cut, '1. Cut', 'Cut out the three helicopters along the solid lines. Cut the line between the blades too.'],
                [A.legs, '2. Fold the legs', 'Fold both sides in to the middle along the dashed lines. Put a paper clip on the end.'],
                [A.blades, '3. Fold the blades', 'Fold one blade towards you and the other one away from you.'],
                [A.shorter, '4. Make two shorter', 'Cut the blades of the middle and the short one at their dotted lines. Put the pieces under their own paper clip: then the weight stays the same.'],
                [A.fall, '5. Drop and time', 'Mark a height of 2 metres on the wall. Hold the clip at the mark, let go, and time the fall.'],
              ]],
              ['p', 'Drop each helicopter three times. If the fall is too quick to time, drop two at the same moment and see which one lands last.'],
              ['warn', 'Do not climb on chairs or tables. If you cannot reach 2 metres, ask an adult to drop them, or choose a lower mark and use it for all three.']],
            cutout: ['Helicopters to cut out',
              ['small', 'Solid line: cut. Dashed line: fold. Dotted line: cut the ends of the blades off here (step 4).'],
              ['draw', 170, (x, y, wide) => { const gap = (wide - 150) / 2; return NAMES.map((name, i) => one(x + i * (50 + gap), y + 1, name, [0, 20, 40][i])).join(''); }]],
            why: ['Why it spins, and why long blades are slower',
              ['p', 'The helicopter falls because the Earth pulls it down. That is **gravity**. On its way it meets air, and the air pushes up against the blades. That is **air resistance**. A crumpled ball of the same paper has no blades, so it lands much sooner.'],
              ['p', 'The blades are bent to opposite sides. The air pushes one of them one way and the other one the other way. Two pushes in opposite directions turn the helicopter round. Fold both blades to the other side, and it spins the other way.'],
              ['p', 'Long blades meet more air than short blades. More air pushes up, so the helicopter falls more slowly. The seeds of a maple tree do the same: they spin, stay in the air longer, and the wind carries them away from the tree.'],
              ['h', 'Why this was a fair test'],
              ['dots', ['You changed one thing only: the length of the blades.', 'The paper, the paper clip, the height and the way you let go stayed the same.', 'The pieces that you cut off stayed on the helicopter. Without them the short one would be lighter, and you would have changed two things.', 'You dropped each one three times. When a drop goes wrong, the other two show it.']],
              ['h', 'How to find the average'],
              ['p', 'Add the three times and divide by 3. Three drops of 1.2, 1.4 and 1.3 seconds make 3.9 seconds. 3.9 divided by 3 is 1.3 seconds. Or take the easy way: use the middle one of the three times.'],
              ['h', 'Now change one thing'],
              ['dots', ['Put two paper clips on the long one, then three. What happens to the time?', 'Make the same helicopter from newspaper and from card.', 'Fold only the tips of the blades up. Does it still spin?']],
              ['note', '**For the teacher:** measured times are short, about one to two seconds, and pressing the button takes time too. A slow-motion film on a phone helps. So does a higher place, such as a landing with a railing, where an adult does the dropping.']],
            note: ['My results: paper helicopters', WHO,
              ['lines', 1, '**My prediction:** which helicopter will fall the slowest, and why?'],
              ['fields', 1, ['The height of the drop, in cm:']],
              ['table', ['Blades', 'Drop 1, seconds', 'Drop 2, seconds', 'Drop 3, seconds', 'Average or middle'], [3.4, 2.6, 2.6, 2.6, 3], [['Long, 8 cm', '', '', '', ''], ['Middle, 6 cm', '', '', '', ''], ['Short, 4 cm', '', '', '', '']], { high: 9 }],
              ['h', 'What stayed the same each time? Tick what is true.'],
              ['ticks', ['The height', 'The paper', 'The paper clip', 'The weight', 'The way I let go', 'No wind'], 3],
              ['lines', 1, '**Which way does it spin when you look from above? What if you fold the blades the other way?**'],
              ['h', 'Draw the helicopter in the air, with arrows for the air and for the spin'],
              ['draw', 32, drawBox(K)], ...SHORT],
          };
        });
      const NAMES = ['Long', 'Middle', 'Short'];

      REF11.make(1679, 'science-bean-jar', 'A bean seed in a jar, day by day',
        'A bean between wet paper towel and glass, so that you can see the root and the stem grow. With a diary for two weeks.',
        about('K3 46', ' plants'), [DO, WHY, NOTE], [],
        K => {
          // i18n-skip-start
          const seedling = (x, y, wide, tall) => {
            const s = tall / 80, at = (px, py) => [x + wide / 2 + px * s, y + py * s], pen = `stroke="${INK}" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round"`;
            const body = `<g transform="translate(${K.num(x + wide / 2)} ${K.num(y)}) scale(${s.toFixed(3)})">`
              + `<path d="M-46 46H46" stroke="#8b94a6" stroke-width=".5" stroke-dasharray="2 2"/>`
              + `<path d="M0 72Q-3 58 0 48T0 24" fill="none" stroke="${INK}" stroke-width="4.200" stroke-linecap="round"/><path d="M0 47Q2 36 0 24" fill="none" stroke="${GREEN}" stroke-width="2.800" stroke-linecap="round"/><path d="M0 72Q-3 58 0 48" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/>`
              + `<path d="M-1 54q-7 2-11 8M-1.500 60q6 2 10 8M-1.500 65q-5 2-7 7M0 51q7 1 12 6" fill="none" ${pen}/>`
              + `<path d="M0 24Q-8 20-13 24T-22 31Q-13 34-7 31T0 24zM0 24Q8 20 13 24T22 31Q13 34 7 31T0 24z" fill="${BROWN}" ${pen}/>`
              + `<path d="M0 24V14" ${pen}/><path d="M0 15Q-7 0-24 5Q-20 17 0 15zM0 15Q7 0 24 5Q20 17 0 15z" fill="${GREEN}" ${pen}/><path d="M0 15Q-10 8-20 7M0 15Q10 8 20 7" fill="none" stroke="${INK}" stroke-width=".5"/></g>`;
            return body + labels(K, [[WORDS[0], ...at(40, 8), ...at(22, 8)], [WORDS[1], ...at(40, 28), ...at(20, 29)], [WORDS[2], ...at(-34, 40), ...at(-1.5, 39), 'end'], [WORDS[3], ...at(-34, 62), ...at(-1.5, 62), 'end'], [WORDS[4], ...at(40, 66), ...at(8, 67)]]);
          };
          // i18n-skip-end
          const WORDS = ['First real leaves', 'Seed leaf, full of food', 'Stem', 'Main root', 'Side roots'];
          return {
            do: ['A bean seed in a jar',
              ['p', '**The question:** what comes out of a bean first, and which way does it grow? Time: 15 minutes to set up, then two minutes every day for two weeks.'],
              ['h', 'What you need'],
              ['dots', ['3 or 4 dried beans, such as pinto, navy or lima beans', 'A clear glass jar', '2 sheets of paper towel', 'Water', 'A ruler', 'Tape and a pen, for your name'], 2],
              ['h', 'What to do'],
              ['pics', 3, 34, [
                [A.soakBean, '1. Soak the beans', 'Leave them in water overnight. They drink and swell.'],
                [A.line, '2. Line the jar', 'Fold the paper towel, wet it, and push it against the glass all round.'],
                [A.tuck, '3. Tuck in the beans', 'Slide each bean between the paper and the glass, about halfway up. You must be able to see it.'],
                [A.water, '4. A little water', 'Pour about 1 cm of water in the bottom. The paper drinks it. The beans must not lie in it.'],
                [A.watch, '5. Look every day', 'Put the jar in a warm, bright place. Add a little water when the paper feels dry.'],
              ]],
              ['warn', 'Do not eat the beans: raw beans, red kidney beans most of all, can make you very sick. Seeds from a garden packet may be coated against mould, so wash your hands after touching them. Ask an adult to help if the glass breaks.']],
            why: ['What the bean is doing',
              ['draw', 76, seedling],
              ['p', 'A bean is a tiny plant, packed up with its lunch. The two thick halves are full of food. Water wakes the plant up. Then it begins to grow: it **germinates**.'],
              ['table', ['About when', 'What you may see'], [3, 8], [['Day 1 to 2', 'The bean is fat and its skin splits.'], ['Day 3 to 7', 'The root comes out first. It turns down, wherever it began.'], ['Day 5 to 10', 'Side roots. The stem comes up, bent like a hook.'], ['Day 8 to 14', 'The stem stands up and the first leaves open. The two halves shrink, because the plant is eating them.']], { shade: true }],
              ['p', 'A seed needs water, air and warmth to begin. Most beans do not need light for that. The leaves do need it: with light, they make food for the plant. The root feels which way is down, even in the dark.'],
              ['h', 'Now change one thing'],
              ['dots', ['Put one jar in a dark cupboard and one by the window. Compare them after ten days.', 'When the root is 2 cm long, turn the bean upside down. Where does the root go now?', 'Put one bean in without soaking it. How many days later does it begin?']],
              ['note', '**For the teacher:** put in three beans or more for each child, because some never begin. If the paper smells or mould grows, start again with a clean jar and less water. When the first leaves are open, plant the beans in soil, with the root down.']],
            note: ['My bean diary', WHO,
              ['lines', 1, '**My prediction:** what comes out first, and on which day?'],
              ['table', ['Day', 'Root, in cm', 'Stem, in cm', 'What I see today'], [1.3, 2.3, 2.3, 7], ['1', '2', '3', '4', '5', '6', '7', '9', '11', '14'].map(day => [day, '', '', '']), { high: 8.4 }],
              ['h', 'Draw your bean four times'],
              ['draw', 42, boxes(K, DAYS, 4)],
              ...SHORT],
          };
        });
      const DAYS = ['Day 1', 'Day 5', 'Day 9', 'Day 14'];

      REF11.make(1680, 'science-compass', 'A compass from a needle and a magnet',
        'Turn a sewing needle into a magnet, let it float on a slice of cork, and find north with it.',
        about('46 79'), [DO, WHY, NOTE], [],
        K => {
          // i18n-skip-start
          const steel = (x, y, wide, tall) => {
            const w = (wide - 14) / 2, h = tall - 9, bits = (left, neat) => Array.from({ length: 24 }, (_, i) => { const cx = left + 7 + (i % 8) * (w - 14) / 7, cy = y + 5.5 + Math.floor(i / 8) * (h - 11) / 2, turn = neat ? [0, 6, -5, 0, 4, -6, 0, 5][i % 8] : (i * 137 + 40) % 360; return `<g transform="translate(${K.num(cx)} ${K.num(cy)}) rotate(${turn})"><path d="M-3.500 0H2.500M.8-1.500L3 0L.8 1.500" fill="none" stroke="${INK}" stroke-width=".6" stroke-linejoin="round" stroke-linecap="round"/></g>`; }).join('');
            return [[x, false, STEEL[0]], [x + w + 14, true, STEEL[1]]].map(([left, neat, name]) => `<rect x="${K.num(left)}" y="${K.num(y)}" width="${K.num(w)}" height="${K.num(h)}" rx="${K.num(h / 2)}" fill="${GREY}" stroke="${INK}" stroke-width=".5"/>` + bits(left, neat) + K.say(name, left + w / 2, y + tall - 1.5, K.fitSize(name, 4, w, 400), 400, 'middle')).join('');
          };
          // i18n-skip-end
          const STEEL = ['The needle before', 'The needle after stroking'];
          return {
            do: ['A compass from a needle and a magnet',
              ['p', '**The question:** can you make a needle that always points the same way? Time: about 30 minutes.'],
              ['h', 'What you need'],
              ['dots', ['A steel sewing needle', 'A bar magnet or a strong fridge magnet', 'A slice of cork about 5 mm thick, or a flat piece of foam', 'A plastic or glass bowl of water, not a metal one', 'A small paper clip', 'A compass, or a phone with a compass, to check'], 2],
              ['h', 'What to do'],
              ['pics', 2, 34, [
                [A.stroke, '1. Stroke the needle', 'Draw one end of the magnet along the needle, from the eye to the tip. Lift it, go back through the air, and do it again: 30 times, always the same way.'],
                [A.clingy, '2. Test it', 'Put the magnet away. Hold the needle to a small paper clip. If it pulls, the needle is a magnet now.'],
                [A.floatIt, '3. Let it float', 'Lay the cork on the water and the needle on the cork, in the middle.'],
                [A.settle, '4. Wait', 'Keep the bowl still. The needle turns slowly and stops. Turn it a little with your finger. Does it come back?'],
              ]],
              ['p', '**5. Check.** Compare your needle with the compass, held well away from the bowl. Which end points north, the eye or the tip? Put a mark on the edge of the bowl on that side.'],
              ['warn', 'An adult cuts the cork. Needles are sharp: count them before and after. Never put a magnet in your mouth. Small strong magnets that are swallowed can badly hurt somebody inside: get medical help at once. Keep magnets away from bank cards and from pacemakers and other medical devices.']],
            why: ['Why the needle points north',
              ['draw', 27, steel],
              ['p', 'Steel is full of tiny areas that are each a small magnet. Before you start they point in all directions, and together they do nothing. The magnet that you draw along the needle turns many of them the same way. Now they work together: the needle has a north end and a south end.'],
              ['p', 'The Earth is a magnet too, a very big one. Deep under our feet, hot liquid iron moves about and makes a **magnetic field** that reaches all round the planet. A magnet that can turn freely lines up with it. On water your needle can turn freely.'],
              ['p', '**Which end points north?** That depends on your magnet. If you stroke towards the tip with its **south** end, the tip will point north. If you use its **north** end, the tip will point south.'],
              ['p', '**Not quite the North Pole.** A compass points to the **magnetic** north pole. It lies in the Arctic, but not at the North Pole of the map, and it moves a little every year. That is why people who hike with a map correct their compass for the place where they are.'],
              ['h', 'Did it go wrong?'],
              ['table', ['What you see', 'What to try'], [4, 7], [
                ['The needle points anywhere', 'Stroke it 30 times more, always in the same direction.'],
                ['It points at something near by', 'Move the bowl away from the magnet, from metal legs of the table, from phones and speakers.'],
                ['The cork drifts to the edge', 'Fill the bowl to the brim, or use a smaller slice.'],
              ], { shade: true }],
              ['h', 'Now change one thing'],
              ['dots', ['Stroke a new needle only 5 times, then 10, 20 and 40 times. How many small paper clips can it lift each time?', 'Stroke one needle back and forth and not in one direction. Does it work?', 'Leave your compass for a week. Is it still a magnet?']],
              ['note', '**For the teacher:** big magnets are safer than small ones, and nobody can swallow them. One bowl for each group, at least a metre apart: the needles and the magnets disturb each other.']],
            note: ['My results: a compass', WHO,
              ['lines', 2, '**My prediction:** in which direction of the room will the needle point?'],
              ['table', ['I turn the needle to', 'Seconds until it stops', 'It points to'], [4, 4, 5], [['the door', '', ''], ['the window', '', ''], ['the ceiling light', '', '']], { high: 9 }],
              ['fields', 1, ['The end that points north is the (eye or tip):', 'The real compass says:']],
              ['h', 'Draw the room from above. Put in the doors, the windows, your bowl, and an arrow to the north.'],
              ['draw', 54, drawBox(K)], ...END],
          };
        });

      REF11.make(1681, 'science-paper-bridges', 'Paper bridges: which shape is strongest',
        'One sheet of paper, three ways to fold it. Count how many coins each bridge carries before it falls.',
        about('K3 46 79'), [DO, WHY, NOTE], [],
        K => {
          // i18n-skip-start
          const ends = (x, y, wide, tall) => { const w = wide / 3, base = y + tall - 12, pen = `fill="none" stroke="${INK}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`, mid = i => x + (i + 0.5) * w, zig = Array.from({ length: 12 }, (_, i) => `l${3.4} ${i % 2 ? 10 : -10}`).join('');
            return `<path d="M${K.num(mid(0) - 21)} ${K.num(base)}h42M${K.num(mid(1) - 21)} ${K.num(base - 10)}v10h42v-10M${K.num(mid(2) - 20.4)} ${K.num(base)}${zig}" ${pen}/>` + SHAPES.map((name, i) => K.say(name, mid(i), y + tall - 2, K.fitSize(name, 4, w - 4, 700), 700, 'middle')).join(''); };
          // i18n-skip-end
          const SHAPES = ['Flat', 'With two walls', 'Pleated'];
          return {
            do: ['Paper bridges: which shape is strongest',
              ['p', '**The question:** can you make a sheet of paper stronger without adding anything to it? Time: about 40 minutes.'],
              ['h', 'What you need'],
              ['dots', ['Sheets of plain paper, all of the same kind', 'Two piles of books of the same height', 'A ruler', 'A small paper cup', 'About 100 coins of the same kind, or washers or blocks', 'A soft cloth under the bridge'], 2],
              ['h', 'What to do'],
              ['pics', 3, 33, [
                [A.gap, '1. Set up the books', 'Put the piles 20 cm apart. Measure it, and check it before each test.'],
                [A.flat, '2. The flat bridge', 'Lay a sheet across the gap the long way. Each end lies about 4 cm on the books.'],
                [A.coins, '3. Load it', 'Set the cup in the middle. Put in one coin at a time, gently. Stop when the bridge falls. Count.'],
                [A.walls, '4. Two walls', 'Take a new sheet. Fold up 2 cm along each long side, so that it has two walls. Test it.'],
                [A.pleats, '5. Pleats', 'Take a new sheet. Fold it the long way, up and down like a fan, with folds 2 cm wide. Test it.'],
              ]],
              ['p', '**6. Your own shape.** Fold one more sheet in any way you like. One sheet, no tape, no glue. Test each bridge three times, with a new sheet when the old one is bent.'],
              ['warn', 'Coins are a choking danger for small children. Count them back into the box at the end.']],
            why: ['Why folds make paper strong',
              ['p', 'This is how the bridges look from the end:'],
              ['draw', 30, ends],
              ['p', 'When you put weight on a bridge, it bends. The top is squeezed together and the bottom is stretched. A flat sheet is very thin, so top and bottom lie almost in the same place, and nothing holds against the bending.'],
              ['p', 'A fold makes the paper **high**. Now the top of the wall and its bottom are 2 cm apart. To bend the bridge, the weight has to squeeze one and stretch the other, and paper is hard to stretch. A bridge with pleats has many such walls side by side, and they hold each other up.'],
              ['p', 'You did not add any paper. You only changed its shape. Builders use this too: look at the wavy layer inside a cardboard box, at a metal roof with ridges, and at the high steel beams under a bridge.'],
              ['h', 'How bridges fail'],
              ['dots', ['The flat one sags and slides between the books.', 'The walls lean over or crumple, and then the bridge is flat again.', 'The pleats spread out. A strip of tape across the ends would stop that, but then it would no longer be the same test.']],
              ['h', 'Now change one thing'],
              ['dots', ['Keep the pleats, but make them 1 cm, 2 cm and 3 cm wide.', 'Keep the shape, but put the books 15 cm, 20 cm and 25 cm apart.', 'Spread the coins along the bridge and do not pile them in one cup. Does it carry more?']],
              ['note', '**For the teacher:** let the groups add their results to one table on the board, and compare. The numbers will differ a lot, and that is a good reason to talk about careful folding, new sheets and fair tests.']],
            note: ['My results: paper bridges', WHO,
              ['lines', 2, '**My prediction:** which bridge carries the most, and why?'],
              ['h', 'How many coins before it fell'],
              ['table', ['Bridge', 'Test 1', 'Test 2', 'Test 3', 'Middle number', 'How it fell'], [3, 1.8, 1.8, 1.8, 2.4, 4.5], [['Flat', '', '', '', '', ''], ['With two walls', '', '', '', '', ''], ['Pleated', '', '', '', '', ''], ['My own shape', '', '', '', '', '']], { high: 12 }],
              ['h', 'Draw your own bridge, from the side and from the end'],
              ['draw', 54, boxes(K, ['From the side', 'From the end'], 2)], ...END],
          };
        });
    })();
