    // V10.1, reference sheet 49 of 50 (1157): animal tracks, birds and trees of North America. Pages opened on 2026-12-23. Tracks, sizes and drawings compared: Alaska Department of Fish and Game (Alaska Tracks card), Canadian Wildlife Federation (Tracking Down Winter Wildlife), Missouri Department of Conservation (Mammal Tracks), Newfoundland and Labrador Parks (Animal Tracks of Insular Newfoundland), Alberta Parks (Winter Ecology Tracking Booklet, text), Maryland DNR (Guide to Common Mammal Tracks, text), North Dakota Game and Fish (Tracks and Signs, text), New Mexico State University (Circular 561, text), biokids.umich.edu (bird tracks), bear-tracker.com (heron, turkey), wdfw.wa.gov (turkey), audubon.org (reading bird tracks in snow), maine.gov (Tips for Tracks). Birds: audubon.org field guide and en.wikipedia.org. Trees: ontario.ca tree pages, gobotany.nativeplanttrust.org, mdc.mo.gov (American elm), landscapeplants.oregonstate.edu (Douglas-fir), en.wikipedia.org. Safe distances: parks.canada.ca (Jasper, Riding Mountain), nps.gov (7 ways). Leaves, needles, turkey, heron, raccoon, skunk and opossum prints also compared in Google image searches.
    // i18n-skip-start
    const TRACK_ART = (() => {
      const fix = v => +(+v).toFixed(2), BLACK = '#222', LINE = '#111';
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`, oval = (x, y, rx, ry, turn, more) => `<ellipse cx="${fix(x)}" cy="${fix(y)}" rx="${fix(rx)}" ry="${fix(ry)}" transform="rotate(${fix(turn || 0)} ${fix(x)} ${fix(y)})" ${more || ''}/>`;
      const spin = (x, y, turn, body) => `<g transform="translate(${fix(x)} ${fix(y)}) rotate(${fix(turn)})">${body}</g>`;
      // a claw mark, its foot at (x, y), pointing up and then turned
      const claw = (x, y, tall, turn, fat) => spin(x, y, turn, path(`M${-(fat || 1.5)} 0Q0 ${fix(-tall * 0.3)} 0 ${-tall}Q0 ${fix(-tall * 0.3)} ${fat || 1.5} 0Z`));
      // toes: [x, y, half width, half height, turn], with a claw so far from the toe
      const toes = (list, gap, tall, fat) => list.map(([x, y, rx, ry, turn]) => { const a = (turn || 0) * Math.PI / 180, far = ry + (gap || 0); return oval(x, y, rx, ry, turn) + (tall ? claw(x + Math.sin(a) * far, y - Math.cos(a) * far, tall, turn || 0, fat) : ''); }).join('');
      // a finger: a rounded stroke with a fatter tip and a claw
      const finger = (x0, y0, x1, y1, thick, tip, tall) => { const turn = Math.atan2(x1 - x0, y0 - y1) * 180 / Math.PI, a = turn * Math.PI / 180, far = tip * 1.3 + 1.6; return path(`M${x0} ${y0}L${x1} ${y1}`, `fill="none" stroke="${BLACK}" stroke-width="${thick}" stroke-linecap="round"`) + oval(x1, y1, tip, tip * 1.3, turn) + (tall ? claw(x1 + Math.sin(a) * far, y1 - Math.cos(a) * far, tall, turn, 1.2) : ''); };
      const both = (half, mid) => half + `<g transform="translate(${2 * mid} 0) scale(-1 1)">${half}</g>`;
      const hair = d => path(d, `fill="none" stroke="${BLACK}" stroke-width="1"`);

      // every print stands in a box [width, height]; its real length in millimetres is given by the sheet
      const dogPad = 'M44 55C53 55 57 66 67 74C76 82 68 93 58 89Q44 83 30 89C20 93 12 82 21 74C31 66 35 55 44 55Z', smallPad = 'M44 58C51 58 54 68 61 75C68 82 62 90 54 87Q44 83 34 87C26 90 20 82 27 75C34 68 37 58 44 58Z';
      const catPad = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${path('M-15 -9C-14 -19 -6 -21 0 -17C6 -21 14 -19 15 -9C17 -2 25 2 23 11C21 19 13 18 9 15Q0 21 -9 15C-13 18 -21 19 -23 11C-25 2 -17 -2 -15 -9Z')}</g>`;
      const P = {
        wolfF: [88, 95, toes([[33, 29, 9.5, 14, -3], [56, 29, 9.5, 14, 3], [12, 49, 9, 13.5, -14], [77, 49, 9, 13.5, 14]], 2, 8) + path(dogPad)],
        wolfH: [82, 95, toes([[33, 30, 8.5, 13.5, -2], [55, 30, 8.5, 13.5, 2], [15, 50, 8, 13, -10], [73, 50, 8, 13, 10]], 2, 8) + path(smallPad)],
        coyoteF: [76, 95, `<g transform="translate(-6 0)">${toes([[34, 29, 8, 13.5, -1], [54, 29, 8, 13.5, 1], [18, 50, 8, 13, -6], [70, 50, 8, 13, 6]], 2, 9, 1.2) + path('M44 57C52 57 56 67 63 74C71 82 64 92 55 88Q44 84 33 88C24 92 17 82 25 74C32 67 36 57 44 57Z')}</g>`],
        coyoteH: [70, 95, `<g transform="translate(-9 0)">${toes([[34, 30, 7.2, 12.5, 0], [53, 30, 7.2, 12.5, 0], [20, 51, 7, 12, -5], [67, 51, 7, 12, 5]], 2, 9, 1.2) + path('M44 63C50 63 52 70 57 76C62 83 56 89 50 87Q44 85 38 87C32 89 26 83 31 76C36 70 38 63 44 63Z')}</g>`],
        foxF: [80, 98, toes([[29, 30, 7, 12, -4], [51, 30, 7, 12, 4], [10, 50, 6.8, 11.5, -14], [70, 50, 6.8, 11.5, 14]], 3, 7, 1.2) + path('M18 88C24 76 34 76 40 74C46 76 56 76 62 88C60 94 54 90 40 85C26 90 20 94 18 88Z') + hair('M30 52L31 60M40 50V58M50 52L49 60M22 66L26 71M58 66L54 71M36 64L37 69M44 64L43 69')],
        foxH: [72, 96, toes([[26, 30, 6.4, 11, -3], [46, 30, 6.4, 11, 3], [10, 49, 6.2, 10.5, -12], [62, 49, 6.2, 10.5, 12]], 3, 7, 1.2) + path('M20 87C26 78 32 78 36 76C40 78 46 78 52 87C50 92 46 89 36 85C26 89 22 92 20 87Z') + hair('M28 52L29 60M36 50V58M44 52L43 60M31 65L32 70M41 65L40 70')],
        cougarF: [100, 92, toes([[36, 17, 9.5, 13, -8], [62, 20, 9.5, 13, 8], [13, 38, 9, 12.5, -26], [85, 44, 9, 12.5, 24]]) + catPad(48, 69, 1.25)],
        cougarH: [90, 92, toes([[32, 18, 8.6, 12.5, -6], [56, 19, 8.6, 12.5, 6], [12, 39, 8, 12, -20], [77, 43, 8, 12, 20]]) + catPad(44, 70, 1.06)],
        lynxF: [104, 98, path('M8 40C6 18 30 2 54 3C82 4 100 22 98 48C97 76 80 95 52 95C24 95 8 74 8 40Z', `fill="none" stroke="${BLACK}" stroke-width="1.6" stroke-dasharray="1.5 4.5"`) + toes([[42, 22, 6.4, 9, -6], [63, 23, 6.4, 9, 8], [22, 40, 6.2, 8.6, -24], [83, 44, 6.2, 8.6, 24]]) + catPad(52, 68, 0.82)],
        lynxH: [100, 96, path('M8 40C6 18 28 3 50 3C78 4 96 22 94 48C93 74 76 93 50 93C24 93 8 74 8 40Z', `fill="none" stroke="${BLACK}" stroke-width="1.6" stroke-dasharray="1.5 4.5"`) + toes([[41, 23, 6, 8.6, -5], [60, 23, 6, 8.6, 6], [23, 41, 5.8, 8.2, -20], [78, 43, 5.8, 8.2, 20]]) + catPad(50, 67, 0.74)],
        bobcatF: [98, 90, toes([[36, 17, 8.4, 11, -8], [61, 19, 8.4, 11, 8], [13, 37, 8, 10.6, -26], [84, 42, 8, 10.6, 24]]) + catPad(48, 67, 1.12)],
        bobcatH: [90, 92, toes([[33, 18, 7.8, 11, -5], [56, 19, 7.8, 11, 6], [13, 39, 7.4, 10.4, -20], [76, 43, 7.4, 10.4, 20]]) + catPad(44, 69, 0.98)],
        catF: [96, 90, toes([[36, 17, 8, 10, -8], [60, 18, 8, 10, 8], [14, 37, 7.6, 9.6, -24], [81, 41, 7.6, 9.6, 22]]) + catPad(48, 66, 1.05)],
        catH: [88, 90, toes([[33, 18, 7.4, 10, -5], [54, 18, 7.4, 10, 5], [14, 38, 7, 9.4, -20], [73, 41, 7, 9.4, 20]]) + catPad(43, 67, 0.92)],
        bearF: [104, 100, toes([[12, 40, 7.6, 9.6, -22], [29, 26, 8.4, 11, -12], [50, 20, 8.8, 11.6, 0], [71, 24, 8.4, 11, 10], [90, 36, 7.8, 10, 20]], 3, 6) + path('M9 66C8 50 28 45 50 43C74 43 96 50 96 65C96 78 85 80 74 76C60 70 42 72 30 78C16 84 9 78 9 66Z') + oval(24, 92, 7, 6)],
        bearH: [84, 152, toes([[11, 32, 6.6, 9, -14], [26, 23, 7.4, 10.4, -8], [42, 19, 7.8, 11, 0], [58, 21, 7.8, 11, 6], [74, 29, 8, 11, 14]], 3, 6) + path('M7 58C7 42 40 36 66 40C80 43 80 62 74 84C67 112 60 146 42 148C25 149 22 124 16 104C10 86 7 72 7 58Z')],
        raccoonF: [96, 86, finger(27, 60, 9, 40, 7.5, 4.6, 5) + finger(35, 52, 27, 21, 7.5, 4.8, 5) + finger(47, 50, 48, 14, 7.5, 4.8, 5) + finger(59, 52, 69, 21, 7.5, 4.8, 5) + finger(67, 60, 87, 42, 7.5, 4.6, 5) + path('M23 58Q47 38 71 58Q80 76 66 83Q47 74 29 83Q14 76 23 58Z')],
        raccoonH: [84, 134, finger(22, 62, 8, 45, 7.5, 4.6, 5) + finger(30, 54, 24, 21, 7.5, 4.8, 5) + finger(42, 52, 42, 14, 7.5, 4.8, 5) + finger(53, 54, 59, 20, 7.5, 4.8, 5) + finger(61, 62, 76, 40, 7.5, 4.6, 5) + path('M18 60Q41 42 65 60Q72 80 62 102Q56 131 42 131Q29 131 24 104Q10 80 18 60Z')],
        skunkF: [70, 92, toes([[10, 50, 5, 6.4, -12], [22, 43, 5.4, 7, -6], [35, 40, 5.6, 7.4, 0], [48, 42, 5.4, 7, 6], [60, 49, 5, 6.4, 12]], 9, 17, 1.4) + path('M8 72C10 60 22 58 35 57C48 58 60 60 62 72C63 84 50 86 44 82Q35 78 27 82C18 87 7 84 8 72Z')],
        skunkH: [66, 106, toes([[10, 31, 5, 6.4, -10], [21, 25, 5.4, 7, -5], [33, 22, 5.6, 7.4, 0], [45, 24, 5.4, 7, 5], [56, 30, 5, 6.4, 10]], 3, 6) + path('M8 52C10 41 21 40 33 39C46 40 57 41 58 53C59 66 53 72 50 78C47 92 44 103 34 103C24 103 21 92 18 80C14 72 7 66 8 52Z')],
        opossumF: [104, 92, finger(38, 58, 10, 64, 7.5, 5, 5) + finger(40, 50, 19, 25, 7.5, 5, 5) + finger(52, 48, 51, 14, 7.5, 5, 5) + finger(64, 50, 83, 24, 7.5, 5, 5) + finger(67, 58, 94, 62, 7.5, 5, 5) + path('M34 60C34 46 44 42 52 43C62 42 70 48 70 60C71 76 62 84 52 82C42 84 33 76 34 60Z')],
        opossumH: [110, 92, finger(38, 48, 14, 30, 7.5, 5, 5) + finger(44, 42, 32, 14, 7.5, 5, 5) + finger(54, 41, 53, 11, 7.5, 5, 5) + finger(63, 44, 73, 17, 7.5, 5, 5) + finger(64, 62, 97, 80, 9, 7, 0) + path('M33 56C32 42 44 37 54 37C66 38 73 46 72 60C72 78 62 88 51 87C40 87 33 72 33 56Z')],
        otterF: [98, 94, toes([[12, 52, 7, 9.6, -36], [27, 29, 7.4, 10.4, -18], [49, 20, 7.6, 10.8, 0], [71, 28, 7.4, 10.4, 18], [86, 50, 7, 9.6, 36]], 0, 7) + path('M20 72C20 60 34 60 40 52C46 47 54 47 60 53C66 60 78 60 79 72C80 84 68 86 62 80Q49 72 37 80C30 86 20 84 20 72Z')],
        otterH: [100, 106, path('M12 54Q18 40 28 36M34 24Q42 28 44 22M57 21Q62 28 68 27M76 34Q82 44 90 48', `fill="none" stroke="${BLACK}" stroke-width="1.6"`) + toes([[10, 58, 7, 9.6, -38], [27, 32, 7.4, 11, -18], [51, 20, 7.8, 11.4, 0], [73, 28, 7.6, 11, 16], [90, 52, 7, 9.8, 34]], 0, 7) + path('M20 80C18 66 34 66 41 57C47 51 56 51 62 58C68 66 82 66 81 80C81 92 70 94 63 90C58 102 44 102 38 90C30 95 20 92 20 80Z')],
        beaverF: [88, 88, finger(32, 58, 9, 46, 7, 4.2, 6) + finger(36, 50, 25, 21, 7, 4.2, 6) + finger(45, 48, 46, 14, 7, 4.2, 6) + finger(54, 50, 67, 20, 7, 4.2, 6) + finger(58, 58, 80, 46, 7, 4.2, 6) + path('M28 58Q44 40 62 58Q68 74 56 84Q44 88 34 84Q22 74 28 58Z')],
        beaverH: [116, 152, path('M8 50Q24 38 34 21Q46 26 58 14Q71 25 83 21Q92 38 108 50L76 98Q70 148 58 148Q46 148 40 98Z', `fill="#bbb" stroke="${BLACK}" stroke-width="1.4"`) + finger(44, 88, 11, 50, 8.5, 5.2, 6) + finger(50, 84, 35, 24, 8.5, 5.2, 6) + finger(58, 82, 58, 17, 8.5, 5.2, 6) + finger(66, 84, 82, 24, 8.5, 5.2, 6) + finger(72, 88, 105, 50, 8.5, 5.2, 6) + path('M42 86Q58 72 74 86Q74 110 68 130Q64 146 58 146Q52 146 48 130Q42 110 42 86Z')],
        porcupineF: [62, 108, toes([[14, 42, 4.4, 8, -8], [26, 37, 4.6, 8.6, -3], [38, 37, 4.6, 8.6, 3], [50, 42, 4.4, 8, 8]], 9, 15, 1.4) + path('M8 72C8 54 20 52 32 52C44 52 56 54 56 72C56 92 46 104 32 104C18 104 8 92 8 72Z') + pebbles([[22, 64], [34, 62], [45, 66], [17, 76], [28, 75], [40, 76], [48, 80], [22, 88], [33, 87], [42, 90], [32, 97]])],
        porcupineH: [66, 130, toes([[9, 42, 4, 7.4, -10], [20, 35, 4.4, 8, -5], [32, 32, 4.6, 8.4, 0], [44, 34, 4.4, 8, 5], [55, 40, 4, 7.4, 10]], 8, 13, 1.4) + path('M6 70C6 52 18 48 32 48C48 48 60 54 60 72C60 100 50 126 34 126C18 126 6 98 6 70Z') + pebbles([[20, 61], [32, 58], [45, 62], [14, 74], [27, 72], [40, 73], [52, 77], [19, 87], [32, 86], [45, 89], [25, 100], [38, 101], [32, 113]])],
        hareF: [68, 96, toes([[17, 26, 8, 12, -14], [33, 17, 8.4, 12.6, -3], [49, 21, 8.2, 12.4, 8], [59, 38, 7, 10, 22]]) + path('M18 42C24 34 46 32 54 48C58 64 50 92 36 92C22 92 12 60 18 42Z', 'fill="#777"')],
        hareH: [96, 170, toes([[17, 40, 11, 17, -20], [39, 22, 11.4, 17.6, -4], [61, 24, 11.2, 17.4, 8], [80, 44, 10, 15, 24]]) + path('M20 62C30 46 66 42 78 64C82 86 70 104 66 124C62 150 58 166 48 166C38 166 32 150 28 124C24 104 14 86 20 62Z', 'fill="#777"')],
        cottontailF: [64, 88, toes([[13, 36, 6.6, 10, -14], [27, 24, 7, 10.8, -4], [42, 24, 7, 10.8, 6], [54, 38, 6.2, 9.6, 16]], 2, 5, 1.2) + path('M18 60C22 50 46 50 50 60C54 74 46 84 34 84C22 84 14 74 18 60Z', 'fill="#777"')],
        cottontailH: [66, 176, toes([[12, 36, 7, 11.4, -12], [27, 24, 7.4, 12, -4], [42, 25, 7.4, 12, 5], [55, 38, 6.6, 10.6, 14]], 2, 6, 1.2) + path('M12 62C18 44 50 44 56 62C58 88 50 110 48 132C46 156 42 172 34 172C26 172 22 156 20 132C18 110 10 88 12 62Z', 'fill="#777"')],
        squirrelF: [84, 90, finger(32, 56, 12, 36, 4.4, 4.4, 7) + finger(38, 50, 32, 19, 4.4, 4.6, 7) + finger(47, 50, 53, 19, 4.4, 4.6, 7) + finger(53, 56, 73, 36, 4.4, 4.4, 7) + oval(42, 56, 7, 6) + oval(32, 64, 6, 6) + oval(53, 64, 6, 6) + oval(35, 80, 4.6, 6) + oval(49, 80, 4.6, 6)],
        squirrelH: [92, 124, finger(30, 66, 10, 46, 4.4, 4.4, 7) + finger(36, 58, 26, 24, 4.4, 4.6, 7) + finger(46, 56, 46, 18, 4.4, 4.6, 7) + finger(56, 58, 66, 24, 4.4, 4.6, 7) + finger(62, 66, 82, 46, 4.4, 4.4, 7) + oval(46, 62, 7.4, 6.4) + oval(33, 72, 6.4, 6.4) + oval(59, 72, 6.4, 6.4) + path('M32 84C34 78 58 78 60 84C60 100 54 120 46 120C38 120 32 100 32 84Z', 'fill="#777"')],
        deerF: [66, 100, both(path('M30 5C20 20 6 44 6 68C6 86 13 96 21 95C28 94 31 88 30 76C29 52 31 28 30 5Z'), 33)],
        deerH: [60, 100, both(path('M27 6C18 22 6 46 6 69C6 86 12 95 19 94C26 93 28 87 27 76C26 52 28 28 27 6Z'), 30)],
        elkF: [84, 100, both(path('M38 8C24 14 6 38 6 64C6 84 16 95 27 94C35 93 38 86 37 74C35 52 39 30 38 8Z'), 42)],
        elkH: [80, 100, both(path('M36 8C22 16 6 40 6 65C6 84 15 95 25 94C33 93 36 86 35 74C33 52 37 30 36 8Z'), 40)],
        mooseF: [84, 128, both(path('M39 4C24 14 6 44 6 72C6 90 15 100 26 99C35 98 39 90 38 78C37 54 40 28 39 4Z') + oval(22, 116, 7, 9, 18), 42)],
        mooseH: [78, 128, both(path('M36 6C22 18 6 48 6 74C6 90 14 99 24 98C33 97 36 90 35 78C34 54 37 30 36 6Z') + oval(20, 116, 6.6, 8.6, 16), 39)],
        caribouF: [108, 116, both(path('M46 10C24 4 6 24 6 48C6 70 22 86 42 84C48 83 49 77 44 72C32 60 34 34 46 22C50 18 50 12 46 10Z') + oval(22, 104, 9, 6, 28), 54)],
        caribouH: [100, 116, both(path('M43 12C22 6 6 26 6 49C6 70 20 85 39 83C45 82 46 76 41 71C30 60 32 36 43 24C47 20 47 14 43 12Z') + oval(20, 104, 8.6, 6, 28), 50)],
        // birds, one foot
        goose: [112, 124, path('M12 40Q34 38 56 10M56 10Q80 36 102 40', `fill="none" stroke="${BLACK}" stroke-width="2.4"`) + path('M12 40Q34 38 56 10Q80 36 102 40L60 98H54Z', 'fill="#ddd"') + finger(54, 94, 14, 43, 7, 4.4, 5) + finger(57, 94, 56, 14, 7.4, 4.4, 5) + finger(60, 94, 100, 43, 7, 4.4, 5) + oval(57, 98, 7, 6) + oval(52, 116, 3.2, 5, 20)],
        mallard: [112, 118, path('M12 38Q34 36 56 10M56 10Q80 34 102 38', `fill="none" stroke="${BLACK}" stroke-width="2.4"`) + path('M12 38Q34 36 56 10Q80 34 102 38L60 94H54Z', 'fill="#ddd"') + finger(54, 92, 14, 41, 5.4, 3.6, 5) + finger(57, 92, 56, 14, 5.6, 3.6, 5) + finger(60, 92, 100, 41, 5.4, 3.6, 5) + oval(57, 95, 5, 5) + oval(50, 111, 2.6, 4.4, 24)],
        crow: [70, 130, finger(34, 66, 12, 26, 6, 3.8, 8) + finger(35, 66, 36, 15, 6.4, 3.8, 8) + finger(36, 66, 59, 27, 6, 3.8, 8) + finger(35, 66, 33, 114, 6.4, 3.8, 0) + claw(33, 119, 9, 180, 1.2) + pads([[35, 50], [35.4, 34], [27, 53], [19, 38], [44, 53], [51, 40], [34.6, 84], [34, 100]])],
        turkey: [112, 112, finger(54, 84, 14, 54, 9.5, 5.4, 6) + finger(56, 82, 57, 16, 10, 5.6, 6) + finger(59, 84, 99, 52, 9.5, 5.4, 6) + oval(56, 86, 8, 7) + oval(52, 107, 4.4, 4) + pads([[56.5, 62], [56.8, 46], [57, 30], [42, 75], [29, 65], [71, 74], [84, 64]])],
        grouse: [104, 96, finger(50, 72, 14, 52, 7, 4.4, 5) + finger(52, 70, 53, 15, 7.4, 4.4, 5) + finger(54, 72, 91, 50, 7, 4.4, 5) + oval(52, 74, 5.4, 5) + finger(48, 80, 43, 89, 4, 2.6, 0)],
        heron: [104, 150, finger(48, 82, 10, 34, 5, 3.4, 8) + finger(52, 82, 55, 16, 5.2, 3.4, 8) + finger(54, 84, 95, 38, 5, 3.4, 8) + finger(54, 84, 62, 136, 5.2, 3.4, 0) + claw(62.8, 141, 8, 172, 1.2) + pads([[53, 62], [54, 40], [38, 69], [25, 53], [66, 70], [80, 55], [57, 104], [60, 120]])],
        owl: [92, 104, finger(46, 60, 30, 20, 9.5, 5.6, 8) + finger(50, 60, 58, 18, 9.5, 5.6, 8) + finger(43, 66, 13, 70, 9, 5.4, 0) + claw(6, 71, 8, -98, 1.5) + finger(48, 66, 49, 90, 8.6, 5, 0) + claw(49, 97, 7, 180, 1.4) + oval(47, 63, 8, 7)],
        junco: [56, 120, finger(27, 60, 8, 26, 3, 2.2, 7) + finger(28, 60, 29, 14, 3.2, 2.2, 7) + finger(29, 60, 48, 26, 3, 2.2, 7) + finger(28, 60, 27, 104, 3.2, 2.2, 0) + claw(27, 107, 10, 180, 1)],
        eagle: [112, 142, finger(50, 74, 17, 34, 12, 7, 11) + finger(55, 72, 57, 22, 12.5, 7.2, 11) + finger(60, 74, 95, 36, 12, 7, 11) + finger(55, 82, 53, 116, 12.5, 7, 0) + claw(52.6, 126, 13, 180, 1.8) + pads([[55.6, 54], [56, 38], [38, 59], [27, 46], [73, 60], [84, 48], [54, 98]])],
      };
      // where the ink of each print really lies in its box [left, top, right, bottom], claws included (measured on the drawn prints, 2026-12-23):
      // every box is cut to its ink, so that a length in millimetres is the length of the print from claw tip to heel, and the life-size pages print true
      const INK = {
        wolfF: [0, 5, 89, 89.8], wolfH: [4.9, 6.5, 83.1, 87.6], coyoteF: [2.7, 4.5, 73.3, 88.9], coyoteH: [3, 6.5, 66, 87.4], foxF: [0.6, 8, 79.4, 91], foxH: [1.8, 9, 70.2, 89.6],
        cougarF: [-0.6, 2.8, 98.3, 91.5], cougarH: [0.4, 4.7, 88.6, 89.1], lynxF: [7.1, 2.2, 99, 95.8], lynxH: [7.1, 2.2, 95, 93.8], bobcatF: [1.2, 4.9, 95.6, 87.2], bobcatH: [2.5, 6.4, 86.5, 86.6],
        catF: [3.2, 6, 91.6, 84.9], catH: [4.2, 7.4, 82.8, 83.6], bearF: [1.4, -0.6, 100.7, 98], bearH: [2.4, -1, 84.4, 148], raccoonF: [-0.3, 1.1, 97.1, 83], raccoonH: [-0.9, 1.2, 84.1, 131],
        skunkF: [1.9, 6.6, 68.1, 84.3], skunkH: [4, 5.6, 62, 103], opossumF: [-3.1, 0.9, 107.1, 82.3], opossumH: [2.8, -2.1, 108.3, 90.5], otterF: [0.7, 2.2, 97.3, 83.3], otterH: [-1.4, 1.6, 101.3, 99],
        beaverF: [-3.1, 0.9, 92, 86], beaverH: [0.7, 2.6, 115.3, 148], porcupineF: [8, 4.4, 56, 104], porcupineH: [2.7, 2.6, 61.3, 126], hareF: [6.3, 4, 69.2, 92], hareH: [0.8, 3.6, 95.2, 166],
        cottontailF: [4.2, 6.2, 62.6, 84], cottontailH: [2.8, 4, 64, 172], squirrelF: [1, 4.5, 84, 86], squirrelH: [-1, 3.4, 93, 120], deerF: [6, 5, 60, 95.1], deerH: [6, 6, 54, 94.1],
        elkF: [6, 8, 78, 94.1], elkH: [6, 8, 74, 94.1], mooseF: [6, 4, 78, 126.7], mooseH: [6, 6, 72, 126.1], caribouF: [6, 8.9, 102, 113.5], caribouH: [6, 10.9, 94, 113.3],
        goose: [5.4, 1.7, 108.6, 121.8], mallard: [6.1, 2.7, 107.9, 116.1], crow: [3.9, 0.4, 67.4, 128], turkey: [1.6, 1.1, 111.2, 111], grouse: [2.6, 2.7, 102.2, 93.2], heron: [0.4, 1.9, 105.2, 149.1],
        owl: [-2.1, 1.2, 64.9, 104], junco: [1.4, 2.5, 54.6, 117], eagle: [2.3, 0, 110.6, 139],
      };
      Object.keys(INK).forEach(key => { const [left, top, right, bottom] = INK[key]; P[key] = [right - left, bottom - top, `<g transform="translate(${-left} ${-top})">${P[key][2]}</g>`]; });
      function pebbles(list) { return list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#fff"/>`).join(''); }
      function pads(list) { return list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#fff"/>`).join(''); }
      const ART = '" fill="' + BLACK + '" stroke="none" stroke-linecap="round" stroke-linejoin="round">';
      const put = (key, x, y, k) => `<g transform="translate(${fix(x)} ${fix(y)}) scale(${k.toFixed(4)})${ART}${P[key][2]}</g>`;
      // prints side by side at one scale, standing on one line, with a bar that shows the real size: list = [[key, real length in mm], …]
      const prints = (list, inch, said) => (x, y, wide, tall) => {
        const real = list.map(([key, mm]) => ({ key, mm, w: mm * P[key][0] / P[key][1] })), gap = 0.18 * Math.max(...real.map(one => one.mm)), total = real.reduce((sum, one) => sum + one.w, gap * (real.length - 1)), high = Math.max(...real.map(one => one.mm)), room = tall - 1.5;
        const k = Math.min((wide - 17) / total, room / high); let at = x + 1.5, svg = '';
        real.forEach(one => { svg += put(one.key, at, y + room - one.mm * k, one.mm * k / P[one.key][1]); at += (one.w + gap) * k; });
        const steps = inch ? [[0.5, '½'], [1, '1'], [2, '2'], [4, '4']] : [[1, '1'], [2, '2'], [5, '5'], [10, '10']], unit = inch ? 25.4 : 10, [n, name] = steps.filter(one => one[0] * unit * k <= 11.5).pop() || steps[0], bar = n * unit * k, x1 = x + wide - 1.5, y1 = y + room;
        return svg + `<path d="M${fix(x1 - bar)} ${fix(y1 - 1)}v1h${fix(bar)}v-1" fill="none" stroke="${LINE}" stroke-width=".35"/>` + said(name, x1 - bar / 2, y1 - 1.8);
      };
      const lifeSize = (key, mm) => (x, y, wide, tall) => put(key, x + (wide - mm * P[key][0] / P[key][1]) / 2, y + tall - mm - 1, mm / P[key][1]);

      // ---- trails: small prints along a path that runs to the right ----
      const trail = kind => (x, y, wide, tall) => {
        const mid = y + tall / 2; let svg = `<g fill="${BLACK}">`; const spot = (at, off, rx, ry, turn) => { svg += oval(x + at, mid + off, rx, ry, turn || 0); };
        if (kind === 'walk') for (let i = 0; i < 9; i++) spot(3 + i * (wide - 6) / 8, i % 2 ? 1.5 : -1.5, 2, 1.25);
        if (kind === 'bound') for (let i = 0; i < 5; i++) { const at = 4 + i * (wide - 11) / 4; spot(at, -1.4, 1.7, 1.05); spot(at + 2.6, 1.5, 1.7, 1.05); }
        if (kind === 'hop') for (let i = 0; i < 4; i++) { const at = 3 + i * (wide - 14) / 3; spot(at, -0.9, 1.1, 0.95); spot(at + 2.8, 1, 1.1, 0.95); spot(at + 7, -2.6, 2.3, 1.15); spot(at + 7, 2.6, 2.3, 1.15); }
        if (kind === 'waddle') for (let i = 0; i < 6; i++) { const at = 4 + i * (wide - 8) / 5, side = i % 2 ? 1 : -1; spot(at, side * 2.5, 2.2, 1.35, side * 10); spot(at + 0.6, -side * 2.4, 1.5, 1.25, -side * 10); }
        if (kind === 'birdhop' || kind === 'birdwalk') { const foot = (at, off) => { svg += `<path d="M${fix(x + at)} ${fix(mid + off)}h3.6m-1.7 0l2.4 -1.5m-2.4 1.5l2.4 1.5M${fix(x + at)} ${fix(mid + off)}h-1.6" fill="none" stroke="${BLACK}" stroke-width=".55" stroke-linecap="round"/>`; }; for (let i = 0; i < (kind === 'birdhop' ? 4 : 7); i++) { const at = 4 + i * (wide - 9) / (kind === 'birdhop' ? 3 : 6); if (kind === 'birdhop') { foot(at, -1.9); foot(at, 1.9); } else foot(at, i % 2 ? 1 : -1); } }
        return svg + '</g>';
      };

      // ---- leaves: points up one side of the leaf, from the stalk to the tip, in a box 100 high; the other side is the mirror ----
      const curve = (pts, n) => { const p = [pts[0], ...pts, pts[pts.length - 1]], out = []; for (let i = 1; i < p.length - 2; i++) for (let s = 0; s < n; s++) { const t = s / n; out.push([0, 1].map(k => 0.5 * (2 * p[i][k] + (p[i + 1][k] - p[i - 1][k]) * t + (2 * p[i - 1][k] - 5 * p[i][k] + 4 * p[i + 1][k] - p[i + 2][k]) * t * t + (3 * p[i][k] - p[i - 1][k] - 3 * p[i + 1][k] + p[i + 2][k]) * t * t * t))); } out.push(pts[pts.length - 1]); return out; };
      // teeth along a line of points: every so far a tooth that leans to the tip; two = a small tooth between the big ones
      const teeth = (pts, far, deep, two) => {
        const out = [pts[0]]; let left = far, big = true;
        for (let i = 1; i < pts.length; i++) {
          let [ax, ay] = pts[i - 1]; const [bx, by] = pts[i]; let long = Math.hypot(bx - ax, by - ay);
          while (long > left && !(i === pts.length - 1 && long - left < far * 0.5)) { const t = left / long, ux = (bx - ax) / long, uy = (by - ay) / long; ax += (bx - ax) * t; ay += (by - ay) * t; long -= left; const d = deep * (two && !big ? 0.5 : 1); out.push([ax + uy * d + ux * d * 0.6, ay - ux * d + uy * d * 0.6], [ax + ux * 0.3, ay + uy * 0.3]); left = far * (two && big ? 0.55 : 1); big = !big; }
          left -= long;
        }
        out.push(pts[pts.length - 1]); return out;
      };
      const outline = (right, left) => 'M' + right.map(([a, b]) => `${fix(a)} ${fix(100 - b)}`).join('L') + 'L' + (left || right).slice().reverse().map(([a, b]) => `${fix(-a)} ${fix(100 - b)}`).join('L') + 'Z';
      // side veins from the middle rib: [where on the rib, x, y]
      const veins = (list, top) => path(`M0 ${fix(100 - (top || 0))}V6` + list.map(([from, a, b]) => `M0 ${100 - from}L${a} ${100 - b}M0 ${100 - from}L${-a} ${100 - b}`).join(''), 'stroke-opacity=".6"');
      const leafArt = (wideU, tallU, body) => (x, y, wide, tall) => { const k = Math.min(wide / wideU, tall / tallU); return `<g transform="translate(${fix(x + wide / 2)} ${fix(y + (tall - tallU * k) / 2)}) scale(${k.toFixed(4)})" fill="none" stroke="${LINE}" stroke-width="${fix(0.35 / k)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`; };
      const stalk = (far, bend, from) => path(`M0 ${from || 100}Q${bend || 0} ${100 + far / 2} ${bend || 0} ${100 + far}`, 'stroke-width="2.4"');
      const white = 'fill="#fff"';

      const sugar = [[0, 12], [14, 5], [33, 8], [28, 20], [40, 23], [44, 33], [70, 48], [57, 53], [54, 65], [42, 58], [27, 49], [22, 53], [22, 62], [31, 77], [20, 78], [14, 87], [0, 106]];
      const red = [[0, 8], [16, 6], [36, 14], [32, 27], [58, 57], [40, 54], [24, 51], [28, 72], [15, 82], [0, 106]];
      const redOak = [[0, 0], [4, 6], [12, 12], [20, 11], [17, 18], [11, 24], [8, 29], [26, 30], [36, 37], [29, 41], [30, 47], [12, 44], [9, 49], [22, 53], [38, 65], [29, 65], [28, 72], [10, 64], [7, 69], [17, 74], [24, 86], [17, 84], [12, 88], [6, 86], [0, 100]];
      const redOakTips = [[20, 11, 3, -1], [36, 37, 3, 2], [30, 47, 2.4, 2.6], [38, 65, 2.4, 3], [28, 72, 1.6, 3], [24, 86, 1.6, 3], [12, 88, 0.8, 3]];
      const whiteOak = curve([[0, 0], [4, 8], [14, 13], [17, 20], [7, 25], [10, 30], [27, 33], [32, 40], [24, 45], [9, 45], [12, 51], [29, 57], [32, 65], [22, 68], [8, 65], [10, 71], [21, 78], [21, 86], [12, 86], [8, 93], [0, 98]], 5);
      const birch = teeth(curve([[0, 2], [16, 2], [30, 12], [35, 26], [31, 45], [20, 66], [9, 84], [0, 100]], 8), 7, 3.6, true);
      const aspen = teeth(curve([[0, 3], [20, 0], [38, 10], [47, 30], [44, 52], [28, 72], [10, 84], [0, 94]], 8), 6.5, 2.2);
      const elmR = teeth(curve([[0, 8], [14, 10], [27, 24], [32, 42], [29, 62], [17, 82], [6, 93], [0, 104]], 8), 7.5, 4, true), elmL = teeth(curve([[0, 8], [12, -2], [28, 12], [35, 34], [32, 58], [19, 80], [6, 93], [0, 104]], 8), 7.5, 4, true);
      const beech = teeth(curve([[0, 0], [12, 6], [23, 24], [27, 45], [22, 68], [11, 87], [0, 104]], 8), 9.5, 2.6);
      const leaflet = (x, y, turn, long) => spin(x, y, turn, `<g transform="scale(${fix(long / 100)})" stroke-width="${fix(100 / long * 0.9)}"><path d="M0 0C14 -10 24 -30 23 -52C21 -74 10 -90 0 -104C-10 -90 -21 -74 -23 -52C-24 -30 -14 -10 0 0Z" ${white}/><path d="M0 0V-92M0 -24L15 -36M0 -24L-15 -36M0 -44L16 -57M0 -44L-16 -57M0 -64L12 -76M0 -64L-12 -76" stroke-opacity=".6"/></g>`);
      const LEAF = {
        sugar: leafArt(146, 124, `<g transform="translate(0 6)">${stalk(18, 4, 87)}${path(outline(sugar), white)}${path('M0 88V2M0 88L62 54M0 88L-62 54M0 88L28 91M0 88L-28 91M0 40L24 26M0 40L-24 26M34 70L49 38M-34 70L-49 38', 'stroke-opacity=".6"')}</g>`),
        red: leafArt(130, 124, `<g transform="translate(0 6)">${stalk(18, -4, 91)}${path(outline(teeth(red, 7, 3)), white)}${path('M0 92V2M0 92L52 46M0 92L-52 46M0 92L31 86M0 92L-31 86M0 44L20 30M0 44L-20 30M0 62L14 50M0 62L-14 50', 'stroke-opacity=".6"')}</g>`),
        redOak: leafArt(92, 116, `<g transform="translate(0 2)">${stalk(12, 2)}${path(outline(redOak), white)}${veins([[4, 17, 12], [20, 32, 37], [40, 34, 63], [60, 21, 83]])}${path(redOakTips.map(([a, b, c, d]) => `M${a} ${100 - b}l${c} ${-d}M${-a} ${100 - b}l${-c} ${-d}`).join('') + 'M0 0V-3')}</g>`),
        whiteOak: leafArt(84, 116, `<g transform="translate(0 4)">${stalk(10, -2)}${path(outline(whiteOak), white)}${veins([[6, 13, 17], [22, 27, 39], [42, 27, 63], [62, 18, 82]])}</g>`),
        birch: leafArt(88, 120, `<g transform="translate(0 2)">${stalk(18, 3)}${path(outline(birch), white)}${veins([[4, 27, 18], [18, 30, 36], [32, 26, 50], [46, 19, 64], [60, 12, 77]])}</g>`),
        aspen: leafArt(110, 146, `<g transform="translate(0 -4)">${stalk(46, 8)}${path(outline(aspen), white)}${path('M0 97V10M0 97Q24 90 40 66M0 97Q-24 90 -40 66M0 76Q18 66 30 44M0 76Q-18 66 -30 44M0 52Q10 44 16 30M0 52Q-10 44 -16 30', 'stroke-opacity=".6"')}</g>`),
        ash: leafArt(118, 130, `<g transform="translate(0 6)">${path('M0 118Q2 80 0 34', 'stroke-width="2"')}${leaflet(1, 92, 70, 48)}${leaflet(1, 92, -70, 48)}${leaflet(1, 68, 62, 50)}${leaflet(1, 68, -62, 50)}${leaflet(0, 45, 48, 50)}${leaflet(0, 45, -48, 50)}${leaflet(0, 34, 0, 36)}</g>`),
        elm: leafArt(88, 122, `<g transform="translate(0 8)">${path('M0 92V108', 'stroke-width="2.4"')}${path(outline(elmR, elmL), white)}${path('M0 92V0' + [10, 20, 30, 40, 50, 60, 70, 80].map(h => { const far = h > 60 ? 28 - (h - 60) * 0.8 : 26; return `M0 ${100 - h}L${fix(far * 0.94)} ${100 - h - 14}M0 ${100 - h + 5}L${fix(-far * 1.04)} ${100 - h - 9}`; }).join(''), 'stroke-opacity=".6"')}</g>`),
        beech: leafArt(74, 118, `<g transform="translate(0 6)">${stalk(8, 2)}${path(outline(beech), white)}${veins([[6, 16, 20], [15, 22, 32], [24, 24, 42], [33, 24, 51], [42, 22, 60], [51, 19, 69], [60, 15, 77], [69, 11, 85]])}</g>`),
      };

      // ---- needles and cones ----
      const needle = (x, y, long, turn, bend) => { const a = turn * Math.PI / 180, ex = x + Math.sin(a) * long, ey = y - Math.cos(a) * long, side = (bend || 0) * long; return `M${fix(x)} ${fix(y)}Q${fix((x + ex) / 2 + Math.cos(a) * side)} ${fix((y + ey) / 2 + Math.sin(a) * side)} ${fix(ex)} ${fix(ey)}`; };
      const bundle = (x, y, turns, long, bend) => path(turns.map(turn => needle(x, y, long, turn, bend ? bend * Math.sign(turn || 1) : 0)).join(''), 'stroke-width="1.3"') + path(`M${x} ${y}v7`, 'stroke-width="4"');
      const cone = (x, y, w, h, turn, rows) => { let s = path(`M0 0C${w * 0.75} ${fix(h * 0.08)} ${w * 0.62} ${fix(h * 0.7)} 0 ${h}C${-w * 0.62} ${fix(h * 0.7)} ${-w * 0.75} ${fix(h * 0.08)} 0 0Z`, white); for (let i = 1; i < rows; i++) { const at = i / rows, half = w * 0.55 * Math.pow(Math.sin(Math.PI * Math.pow(at, 0.62)), 0.8), n = i % 2 ? 3 : 2; for (let j = 0; j < n; j++) { const a = -half + 2 * half * j / n, b = -half + 2 * half * (j + 1) / n; s += path(`M${fix(a)} ${fix(at * h)}Q${fix((a + b) / 2)} ${fix(at * h + h / rows * 1.1)} ${fix(b)} ${fix(at * h)}`); } } return spin(x, y, turn, s); };
      const twig = (d, w) => path(d, `stroke-width="${w || 2.6}"`);
      // single needles up both sides of a twig from (x, y): lean = the angle from the twig
      const comb = (x, y, long, turn, count, tall, lean, more) => spin(x, y, turn, twig(`M0 0V${-long}`, 2.2) + path(Array.from({ length: count }, (_, i) => { const at = -long * (i + 0.6) / count, wave = more && more.loose ? (i % 3 - 1) * 12 : 0; return needle(0, at, tall * (more && more.even ? 1 : 0.86 + (i % 3) * 0.1), lean + wave) + needle(0, at, tall * (more && more.even ? 1 : 0.86 + ((i + 1) % 3) * 0.1), -lean - wave); }).join('') + needle(0, -long, tall * 0.9, 0), `stroke-width="${(more && more.fat) || 1.2}"`));
      const scales = (x, y, long, turn, n) => spin(x, y, turn, Array.from({ length: n }, (_, i) => { const at = -long * i / n, k = long / n; return path(`M0 ${fix(at)}C${fix(k * 0.62)} ${fix(at - k * 0.5)} ${fix(k * 0.5)} ${fix(at - k * 1.2)} 0 ${fix(at - k * 1.9)}C${fix(-k * 0.5)} ${fix(at - k * 1.2)} ${fix(-k * 0.62)} ${fix(at - k * 0.5)} 0 ${fix(at)}Z`, white); }).join(''));
      const spray = (x, y, turn, k) => spin(x, y, turn, `<g transform="scale(${k})">` + [[0, -14, -40, 30], [0, -14, 40, 30], [0, -32, -38, 28], [0, -32, 38, 28], [0, -50, -34, 22], [0, -50, 34, 22]].map(([a, b, c, d]) => scales(a, b, d, c, 5)).join('') + scales(0, 0, 76, 0, 12) + '</g>');
      const box = (body, w, h) => leafArt(w || 150, h || 100, `<g transform="translate(${-(w || 150) / 2} 0)">${body}</g>`);
      const NEEDLES = {
        whitePine: box(bundle(46, 88, [-34, -17, 0, 16, 33], 80, 0.05) + cone(118, 6, 17, 88, 8, 13)),
        redPine: box(bundle(46, 90, [-15, 14], 86, 0.05) + cone(116, 34, 34, 46, 0, 7)),
        jackPine: box(bundle(42, 72, [-38, 36], 42, 0.08) + twig('M84 88Q108 74 136 26') + spin(104, 72, 0, cone(0, 0, 21, 46, 212, 8)) + spin(112, 63, 0, cone(0, 0, 19, 42, 236, 8))),
        whiteSpruce: box(comb(20, 92, 78, 14, 24, 13, 48, { loose: true, fat: 1.7 }) + twig('M112 4V16') + cone(112, 16, 25, 74, 0, 12) + `<g transform="translate(76 80)">${path('M0 -7L7 0L0 7L-7 0Z', white)}</g>`),
        balsamFir: box(comb(20, 92, 76, 12, 19, 19, 72, { fat: 2.2 }) + twig('M92 94Q112 91 144 94', 3) + cone(118, 92, 27, 78, 180, 13) + `<g transform="translate(76 80)">${path('M-10 -2.2H10V2.2H-10Z', white)}</g>`),
        hemlock: box(comb(28, 94, 80, 10, 23, 12, 78, { even: true, fat: 2 }) + comb(28, 76, 40, 52, 13, 9, 78, { even: true, fat: 1.8 }) + twig('M96 6Q124 6 126 40', 2) + cone(126, 40, 25, 34, 0, 6)),
        douglas: box(comb(20, 92, 76, 12, 21, 20, 62, { loose: true, fat: 1.5 }) + twig('M114 2V12') + cone(114, 12, 30, 78, 0, 10) + path([[107, 26], [121, 33], [106, 42], [120, 49], [110, 60], [116, 71]].map(([a, b]) => `M${a - 2.6} ${b}H${a + 2.6}L${a + 4.4} ${b + 8}L${a + 1.6} ${b + 5.5}L${a} ${b + 13}L${a - 1.6} ${b + 5.5}L${a - 4.4} ${b + 8}Z`).join(''), white)),
        tamarack: box(twig('M4 88Q60 78 96 40', 3) + [[22, 84, -8], [48, 76, 2], [70, 64, -20], [90, 46, 20]].map(([a, b, c]) => path(Array.from({ length: 11 }, (_, i) => needle(a, b - 3, 24, c - 75 + i * 15)).join(''), 'stroke-width="1.1"') + `<circle cx="${a}" cy="${b - 2}" r="3.2" fill="#fff"/>`).join('') + cone(126, 48, 24, 30, 0, 5)),
        cedar: box(spray(44, 94, -12, 1.12) + [[108, 28, 10], [128, 40, -8], [110, 58, 6]].map(([a, b, c]) => cone(a, b, 17, 26, c, 4)).join('')),
      };

      // ---- the parts of a leaf, in small ----
      const WORDS = {
        pairs: (x, y, wide, tall) => leafArt(100, 80, `<g transform="translate(0 0)">${twig('M0 78V4')}${leaflet(0, 58, 62, 40)}${leaflet(0, 58, -62, 40)}${leaflet(0, 28, 58, 34)}${leaflet(0, 28, -58, 34)}</g>`)(x, y, wide, tall),
        single: (x, y, wide, tall) => leafArt(100, 80, `${twig('M0 78V4')}${leaflet(0, 66, 62, 40)}${leaflet(0, 50, -62, 40)}${leaflet(0, 34, 58, 36)}${leaflet(0, 18, -54, 32)}`)(x, y, wide, tall),
        lobes: (x, y, wide, tall) => leafArt(100, 112, stalk(8, 2) + path(outline(whiteOak), white))(x, y, wide, tall),
        edge: (x, y, wide, tall) => leafArt(100, 112, stalk(8, 2) + path(outline(birch), white))(x, y, wide, tall),
        leaflets: LEAF.ash,
      };

      // a small bird from the side; the sheet writes the names of the parts at the ends of the lines
      const songbird = (x, y, k) => `<g transform="translate(${fix(x)} ${fix(y)}) scale(${k})" fill="#fff" stroke="${LINE}" stroke-width="${fix(0.4 / k)}" stroke-linecap="round" stroke-linejoin="round">`
        + path('M58 78L55 95M55 95L47 97M55 95L62 97M55 95L52 98M66 77L66 95M66 95L58 97M66 95L74 97M66 95L64 98')
        + path('M88 58L128 74L122 80L84 70Z') + path('M92 62L124 76M90 66L121 78')
        + path('M24 27C27 15 40 11 49 17C57 23 60 30 68 34C82 41 92 50 96 62C90 74 74 82 58 79C42 76 32 64 31 50C30 42 25 36 24 27Z')
        + path('M24 24L12 29L25 33Z') + path('M12 29L24 28.6')
        + path('M24 26C27 15 40 11 49 17C44 22 34 24 24 26Z', 'fill="#999"') + path('M25 34C28 38 32 40 37 39C38 36 35 33 30 32Z', 'fill="#999"')
        + `<circle cx="34" cy="27" r="2.2" fill="${LINE}"/>`
        + path('M52 42C66 42 84 50 98 66C86 70 70 68 60 60C54 55 50 48 52 42Z', 'fill="#ddd"') + path('M58 45L55 53M68 48L62 59', 'stroke="#fff" stroke-width="3"') + path('M62 58C74 62 86 66 97 66M68 55C78 60 88 64 97 66')
        + '</g>';
      return { width: (key, mm) => mm * P[key][0] / P[key][1], prints, lifeSize, trail, LEAF, NEEDLES, WORDS, songbird };
    })();
    // i18n-skip-end
    REF11.make(1157, 'ref-tracks', 'Animal tracks, birds and trees',
      'What to look for outdoors in Canada and the United States: tracks of 21 mammals and 9 birds with their sizes, birds you can name by a few marks, leaves, needles and cones of common trees, and a page for your own notes.',
      { web: 'drawn', group: 'nature', tags: 'science', grades: 'K3 46 79 1012' },
      [['read', 'How to read a track'], ['mammals', 'Tracks of mammals'], ['birdtracks', 'Tracks of birds'], ['birds', 'Birds and their marks'], ['leaves', 'Trees with broad leaves'], ['needles', 'Trees with needles and cones'], ['notes', 'Page for your own notes'], ['life', 'Life-size tracks to lay beside a print', false]],
      [pSel('unit', 'Sizes', 'cm', [['cm', 'Centimetres'], ['inch', 'Inches']])],
      (K, get) => {
        const { say, said, line, box, fitSize, LEFT, WIDE, TX } = K, inch = get('unit') === 'inch', A = TRACK_ART;
        // i18n-skip-start
        const QUARTERS = ['', '¼', '½', '¾'], inches = cm => { const q = Math.max(1, Math.round(cm / 2.54 * 4)), whole = Math.floor(q / 4); return (whole || '') + QUARTERS[q % 4]; };
        const tens = cm => String(cm < 5 ? Math.round(cm * 10) / 10 : cm < 10 ? Math.round(cm * 2) / 2 : Math.round(cm));
        const span = (low, high) => { const show = inch ? inches : tens, a = show(low), b = show(high == null ? low : high); return a === b ? a : a + '–' + b; };
        const small = (words, x, y) => said(words + (inch ? '″' : ' cm'), x, y, 2.9, 400, 'middle', '#333');
        // i18n-skip-end
        const long = (low, high) => (inch ? TX('{1} in', span(low, high)) : TX('{1} cm', span(low, high))).replace(' ', '\u00a0'); // the unit stays with its number
        // a mammal: name, front print and hind print [key, drawn length in mm, shortest cm, longest cm], and what to look for
        const beast = (name, front, hind, look) => [A.prints([[front[0], front[1]], [hind[0], hind[1]]], inch, small), name, [front[2] === hind[2] && front[3] === hind[3] ? TX('Front and hind: {1}', long(front[2], front[3])) : TX('Front {1} · hind {2}', span(front[2], front[3]), long(hind[2], hind[3])).replace(/ (?=[\d¼½¾])/g, '\u00a0'), look]];
        const fowl = (name, key, mm, low, high, look) => [A.prints([[key, mm]], inch, small), name, [TX('Length: {1}', long(low, high)), look]];
        const measure = (x, y, room, tall) => {
          const high = tall - 13.5, wide = A.width('coyoteF', high), left = x + 15.5, low = y + tall - 5.5, one = A.lifeSize('coyoteF', high)(left, y, wide, tall - 4.5);
          const path = list => list.map(([a, b]) => A.lifeSize('coyoteF', 9.5)(a - 5, b - 5, 10, 10)).join('');
          const L = 'Length', W = 'Width', S = 'Stride: from one step to the next', T = 'Straddle: how wide the trail is', steps = [[x + 92, y + 27], [x + 114, y + 37], [x + 136, y + 27], [x + 158, y + 37]];
          return one + line(left - 4, y + 8, left - 4, low, 0.35) + line(left - 5.5, y + 8, left - 2.5, y + 8, 0.35) + line(left - 5.5, low, left - 2.5, low, 0.35) + say(L, x, y + 5, fitSize(L, 3.8, 34, 700), 700)
            + line(left, low + 3, left + wide, low + 3, 0.35) + line(left, low + 1.5, left, low + 4.5, 0.35) + line(left + wide, low + 1.5, left + wide, low + 4.5, 0.35) + say(W, left + wide + 3, low + 4.2, fitSize(W, 3.8, 24, 700), 700)
            + path(steps) + line(x + 92, y + 13, x + 114, y + 13, 0.35) + line(x + 92, y + 11.5, x + 92, y + 20, 0.35) + line(x + 114, y + 11.5, x + 114, y + 30, 0.35) + say(S, x + 86, y + 8, fitSize(S, 3.8, room - 87, 700), 700)
            + line(x + 168, y + 22, x + 168, y + 42, 0.35) + line(x + 166.5, y + 22, x + 169.5, y + 22, 0.35) + line(x + 166.5, y + 42, x + 169.5, y + 42, 0.35) + say(T, x + 86, y + 49, fitSize(T, 3.8, room - 87, 700), 700);
        };
        const trails = list => (x, y, room, tall) => list.map(([kind, words], i) => { const step = tall / list.length, top = y + i * step; return A.trail(kind)(x + 1, top, 62, step) + K.flow(words, x + 68, top + step / 2 - 0.6, room - 68, 3.9, 400, 1.3).body; }).join('');
        const parts = (x, y, room, tall) => {
          const left = x + 48, top = y - 3, k = (tall + 1) / 100, spot = (a, b) => [left + a * k, top + b * k];
          const tag = (words, a, b, side, high) => { const [px, py] = spot(a, b), ex = side < 0 ? x + 38 : x + 118; return line(px, py, ex, y + high, 0.3) + say(words, ex + side * 1.5, y + high + 1.3, fitSize(words, 3.8, side < 0 ? 36 : room - 121), 400, side < 0 ? 'end' : 'start'); };
          return A.songbird(left, top, k) + tag('Cap of the head', 38, 15, -1, 3) + tag('Beak', 15, 29, -1, 14) + tag('Bib', 30, 36, -1, 25) + tag('Breast', 33, 54, -1, 36) + tag('Eye', 34, 27, 1, 2) + tag('Back', 72, 37, 1, 11) + tag('Wing bars', 66, 52, 1, 20) + tag('Tail feathers', 118, 74, 1, 29) + tag('Belly', 72, 76, 1, 38);
        };
        // life-size prints in one row, each with its name under it: [[print, length in mm, name], …]
        const lifeRow = list => (x, y, room, tall) => { const wide = list.map(([key, mm]) => A.width(key, mm)), gap = (room - wide.reduce((sum, one) => sum + one, 0)) / (list.length - 1); let at = x; return list.map(([key, mm, words], i) => { const left = at; at += wide[i] + gap; return A.lifeSize(key, mm)(left, y, wide[i], tall - 7) + say(words, left + wide[i] / 2, y + tall - 1.5, fitSize(words, 3.8, wide[i] + Math.min(gap, 6), 700), 700, 'middle'); }).join(''); };
        const sketch = (x, y, room, tall) => { let grid = ''; for (let i = 1; i < room / 10; i++) grid += line(x + i * 10, y, x + i * 10, y + tall, 0.15, '#b9c0cc'); for (let i = 1; i < tall / 10; i++) grid += line(x, y + i * 10, x + room, y + i * 10, 0.15, '#b9c0cc'); return grid + `<rect x="${x}" y="${y}" width="${room}" height="${tall}" fill="none" stroke="#1b2a41" stroke-width=".4"/>`; };
        return {
          read: ['How to read a track',
            ['p', 'Look in mud, wet sand or a thin layer of fresh snow, early in the day. Step back first and look at the whole trail. Then choose the clearest print and measure it.'],
            ['draw', 52, measure],
            ['h', 'Count the toes'],
            ['table', ['Toes you see', 'It may be'], [6, 7], [
              ['Two halves of a hoof', 'Deer, elk, moose or caribou'],
              ['Four in front, four behind, with claw marks', 'The dog family: dog, fox, coyote, wolf'],
              ['Four in front, four behind, round, no claw marks', 'The cat family: cat, bobcat, lynx, cougar. They walk with their claws pulled in.'],
              ['Four, and the hind foot is much longer', 'A rabbit or a hare'],
              ['Four in front, five behind', 'A rodent: squirrel, mouse, porcupine'],
              ['Five in front, five behind', 'Bear, raccoon, skunk, opossum, or the weasel family, such as the otter'],
              ['Three long toes forward, one back or none', 'A bird'],
            ], { bold: false }],
            ['h', 'Be fair to the track'],
            ['dots', ['Melting snow makes a print grow. A dog’s print can then look like a wolf’s.', 'A young animal has a small print. Sizes on these pages are for grown animals, from the smallest to the largest.', 'Many prints are not complete. Look at several before you decide.']],
            ['warn', inch ? 'Follow a trail backward, away from the animal. Stay at least 100 yards from bears, wolves and cougars, and 25 yards from deer, elk and other large animals. Some parks ask for more.' : 'Follow a trail backward, away from the animal. Stay at least 100 metres from bears, wolves and cougars, and 30 metres from deer, elk, moose and other large animals.'],
          ],
          mammals: ['Tracks of mammals',
            ['small', 'In each picture the front foot is on the left and the hind foot is on the right. The short bar shows the scale. The sizes are lengths, claws included where they show.'],
            ['pics', 3, 20.5, [
              beast('Wolf', ['wolfF', 120, 9.5, 14.6], ['wolfH', 112, 9.5, 13.3], 'Like a big dog’s, but the trail is straighter.'),
              beast('Coyote', ['coyoteF', 68, 5.7, 8.3], ['coyoteH', 62, 5.4, 7.6], 'Narrow oval. The claws point straight ahead.'),
              beast('Red fox', ['foxF', 61, 4.8, 7.3], ['foxH', 53, 4.1, 6.4], 'Furry foot. A bar crosses the pad.'),
              beast('Cougar', ['cougarF', 78, 7.6], ['cougarH', 76, 7.6], 'As wide as it is long, or wider. No claws.'),
              beast('Lynx', ['lynxF', 88, 6, 10.8], ['lynxH', 86, 6.4, 10.5], 'Big and blurred by thick fur. Small pads.'),
              beast('Bobcat', ['bobcatF', 50, 4.4, 5.1], ['bobcatH', 48, 4.4, 5.1], 'Twice the size of a house cat’s.'),
              beast('House cat', ['catF', 34, 2.5, 3.8], ['catH', 33, 2.5, 3.8], 'Round and neat, with no claws.'),
              beast('Black bear', ['bearF', 120, 9.5, 20.3], ['bearH', 180, 13.7, 22.5], 'The hind print looks like a wide bare foot.'),
              beast('Raccoon', ['raccoonF', 64, 5.1, 7.6], ['raccoonH', 80, 6.1, 9.7], 'Like small hands with long fingers.'),
              beast('Striped skunk', ['skunkF', 46, 3.8, 5.6], ['skunkH', 68, 7], 'Long claw marks far in front of the front toes.'),
              beast('Opossum', ['opossumF', 50, 5.1], ['opossumH', 50, 5.1], 'The hind foot has a thumb that points sideways.'),
              beast('River otter', ['otterF', 68, 5.4, 8.3], ['otterH', 78, 5.4, 10.2], 'Webbed toes. Look for belly slides in snow.'),
              beast('Beaver', ['beaverF', 80, 6.4, 9.8], ['beaverH', 150, 12.1, 17.8], 'Huge webbed hind foot. The tail wipes out prints.'),
              beast('Porcupine', ['porcupineF', 70, 5.7, 8.6], ['porcupineH', 86, 7, 10.2], 'Pebbly soles, and claws far from the pad.'),
              beast('Snowshoe hare', ['hareF', 62, 5.1, 7.6], ['hareH', 125, 10, 15], 'The large hind feet land ahead of the front feet.'),
              beast('Cottontail rabbit', ['cottontailF', 25, 2.5], ['cottontailH', 89, 8.9], 'The same pattern as the hare’s, but narrow.'),
              beast('Red squirrel', ['squirrelF', 29, 2, 3.8], ['squirrelH', 48, 3.8, 5.8], 'The trail starts and ends at a tree.'),
              beast('White-tailed deer', ['deerF', 72, 5.1, 8.9], ['deerH', 68, 5.1, 8.9], 'A narrow heart. The point shows the way.'),
              beast('Elk', ['elkF', 102, 7.6, 12.7], ['elkH', 90, 6.4, 11.4], 'Rounder and larger than a deer’s.'),
              beast('Moose', ['mooseF', 170, 11.1, 17.8], ['mooseH', 160, 10.5, 16.5], 'The largest of the deer family. Often two dots behind.'),
              beast('Caribou', ['caribouF', 125, 8.3, 12.7], ['caribouH', 115, 7.6, 11.4], 'Two half moons, wider than long, with two dots.'),
            ]],
            ['h', 'Four kinds of trail'],
            ['draw', 50, trails([['walk', 'Walking in a line, left and right in turn: dogs, cats, deer and their relatives.'], ['bound', 'Bounding in pairs: most of the weasel family.'], ['hop', 'Hopping in groups of four, with the hind feet in front: rabbits, hares, squirrels.'], ['waddle', 'Waddling, front foot beside hind foot: raccoons, bears, beavers, skunks.']])],
          ],
          birdtracks: ['Tracks of birds',
            ['p', 'Most birds have three toes in front and one behind. The length is measured from the tip of the middle toe to the end of the back toe, when that toe shows.'],
            ['pics', 3, 22, [
              fowl('Canada goose', 'goose', 110, 9.8, 12.1, 'Webbed. The toes turn in a little.'),
              fowl('Mallard', 'mallard', 68, 6, 7.6, 'Like the goose’s, but much smaller.'),
              fowl('Wild turkey', 'turkey', 100, 8.9, 11.4, 'Thick toes. The back toe is a dot or does not show.'),
              fowl('Ruffed grouse', 'grouse', 48, 3.8, 5.7, 'A small turkey track, often in a neat line.'),
              fowl('American crow', 'crow', 70, 6.4, 7.6, 'The back toe is as long as the toes in front.'),
              fowl('Bald eagle', 'eagle', 180, 15.2, 21, 'Very large, with fat toes and long claws.'),
              fowl('Great blue heron', 'heron', 178, 15, 20, 'Long thin toes, in mud at the edge of the water.'),
              fowl('Great horned owl', 'owl', 100, 8.3, 11.7, 'Two toes in front. The outer toe swings to the side or back.'),
              fowl('Dark-eyed junco', 'junco', 38, 3.8, null, 'Thin toes, side by side in pairs. Most small birds at a feeder leave tracks like this.'),
            ]],
            ['h', 'Hopping or walking?'],
            ['draw', 24, trails([['birdhop', 'Prints in pairs: the bird was hopping. Sparrows, finches and other tree birds do this.'], ['birdwalk', 'Prints one after the other: it was walking. Crows, doves, ducks, geese, gulls and grouse do this.']])],
            ['small', 'A raven’s track looks like a crow’s but is larger: 9.5 to 12.5 cm (3¾ to 5 in). A woodpecker has two toes in front and two behind.'],
          ],
          birds: ['Birds and their marks',
            ['p', 'You see most birds for only a few seconds. Look at the size and the shape first, then at the head, the wings and the tail.'],
            ['draw', 42, parts],
            ['table', ['Name of the bird', 'Length', 'Marks to look for'], [3.8, 2.3, 9], [
              ['Black-capped chickadee', long(12, 15), 'Black cap and bib, white cheeks. Stays all winter.'],
              ['Dark-eyed junco', long(15), 'Grey, with a white belly. White tail edges flash when it flies.'],
              ['Downy woodpecker', long(13, 18), 'White back, spotted wings, short beak. The male has a red spot behind the head.'],
              ['American robin', long(20, 28), 'Brick-red breast, grey back, yellow beak.'],
              ['Northern cardinal', long(21, 23), 'Pointed crest. Male red with a black face, female brown.'],
              ['Blue jay', long(25, 30), 'Blue, with a crest and a black necklace.'],
              ['Red-winged blackbird', long(17, 23), 'Male black with a red shoulder, female brown with streaks.'],
              ['Mourning dove', long(23, 33), 'Plain grey-brown, black spots on the wings, a long pointed tail.'],
              ['American crow', long(41, 53), 'All black. The end of the tail is nearly straight.'],
              ['Common raven', long(56, 69), 'Larger than a crow. Wedge-shaped tail, thick beak, shaggy throat.'],
              ['Mallard', long(50, 65), 'The male has a green head and a white ring round the neck.'],
              ['Canada goose', long(76, 120), 'Black head and neck, with a white strap under the chin.'],
              ['Red-tailed hawk', long(43, 66), 'Adults have a red-brown tail and a dark band across the belly.'],
              ['Great horned owl', long(46, 63), 'Two tufts like ears, a white throat, bars on the belly.'],
              ['Great blue heron', long(100, 140), 'Tall and grey, with a huge beak. Stands still in shallow water.'],
            ], { size: 0.92 }],
          ],
          leaves: ['Trees with broad leaves',
            ['pics', 5, 16, [[A.WORDS.pairs, 'Leaves in pairs'], [A.WORDS.single, 'One at a time'], [A.WORDS.lobes, 'With lobes'], [A.WORDS.edge, 'With teeth'], [A.WORDS.leaflets, 'With leaflets']]],
            ['small', 'Four questions name most trees. Do the leaves grow in pairs or one at a time? Is the leaf in one piece or made of leaflets? Does it have lobes? Is the edge smooth or toothed?'],
            ['pics', 3, 27, [
              [A.LEAF.sugar, 'Sugar maple', [TX('Length: {1}', long(8, 20)), 'In pairs. Five lobes with round gaps between them. Yellow, orange or red in fall.']],
              [A.LEAF.red, 'Red maple', [TX('Length: {1}', long(5, 15)), 'In pairs. Three to five lobes, and small sharp teeth all along the edge.']],
              [A.LEAF.ash, 'White ash', [TX('Leaflets: {1}', '5–9'), 'In pairs, each with about seven leaflets. Old bark has a pattern of diamonds.']],
              [A.LEAF.redOak, 'Red oak', [TX('Length: {1}', long(10, 20)), 'One at a time. Pointed lobes, each with a fine bristle at the tip. Acorns.']],
              [A.LEAF.whiteOak, 'White oak', [TX('Length: {1}', long(10, 20)), 'One at a time. Seven to nine rounded lobes. Pale, scaly bark. Acorns.']],
              [A.LEAF.birch, 'White birch', [TX('Length: {1}', long(5, 10)), 'One at a time. Large and small teeth. White bark that peels like paper.']],
              [A.LEAF.aspen, 'Trembling aspen', [TX('Width: {1}', long(4, 6)), 'Nearly round. The stalk is flat, so the leaf shakes in the lightest wind.']],
              [A.LEAF.elm, 'American elm', [TX('Length: {1}', long(7, 20)), 'One at a time. Double teeth. One side starts lower on the stalk.']],
              [A.LEAF.beech, 'American beech', [TX('Length: {1}', long(6, 12)), 'One small tooth at the end of each vein. Smooth grey bark, even on old trees.']],
            ]],
          ],
          needles: ['Trees with needles and cones',
            ['p', 'Roll a needle between your fingers. A square one rolls: spruce. A flat one does not: fir, hemlock or Douglas-fir. Needles tied together in twos, threes or fives belong to a pine.'],
            ['pics', 3, 25, [
              [A.NEEDLES.whitePine, 'Eastern white pine', [TX('Needles {1} · cone {2}', span(6, 12), long(8, 20)), 'Five soft needles in each bundle. Long narrow cones.']],
              [A.NEEDLES.redPine, 'Red pine', [TX('Needles {1} · cone {2}', span(10, 18), long(4, 7)), 'Two long needles in each bundle. Reddish bark.']],
              [A.NEEDLES.jackPine, 'Jack pine', [TX('Needles {1} · cone {2}', span(2, 4), long(3, 7)), 'Two short stiff needles, spread apart. The heat of a forest fire opens the cones.']],
              [A.NEEDLES.whiteSpruce, 'White spruce', [TX('Needles {1} · cone {2}', span(1, 2), long(2.5, 7)), 'Single needles with four sides, all round the twig. Cones hang down.']],
              [A.NEEDLES.balsamFir, 'Balsam fir', [TX('Needles {1} · cone {2}', span(1.5, 4), long(4, 8)), 'Flat needles with two white bands underneath. Cones stand up like candles.']],
              [A.NEEDLES.hemlock, 'Eastern hemlock', [TX('Needles {1} · cone {2}', span(1, 2), long(1.2, 2.5)), 'Short flat needles in two rows. Small cones that hang.']],
              [A.NEEDLES.douglas, 'Douglas-fir', [TX('Needles {1} · cone {2}', span(1.5, 4), long(6, 10)), 'A tree of the west. Three-pointed tongues stick out between the scales of the cone.']],
              [A.NEEDLES.tamarack, 'Tamarack', [TX('Needles {1} · cone {2}', span(2, 3), long(1, 2.3)), 'Soft needles in tufts of 10 to 20. They turn yellow and fall in autumn.']],
              [A.NEEDLES.cedar, 'Eastern white cedar', [TX('Cone: {1}', long(0.7, 1.4)), 'No needles: tiny scales on flat sprays, like a fan. Bark in narrow strips.']],
            ]],
            ['small', 'The pictures are not to one scale. In the west, the lodgepole pine also has two needles in each bundle, 4 to 8 cm (1½ to 3 in) long. Ontario chose the eastern white pine as its tree.'],
          ],
          notes: ['My field notes',
            ['fields', 2, ['Name', 'Date and time', 'Place', 'Weather']],
            ['p', 'Draw what you found: a print, a feather, a leaf or a cone. Each square is 1 cm wide.'],
            ['draw', 90, sketch],
            ['fields', 2, ['Length of the print', 'Width of the print', 'Toes in front', 'Toes behind', 'Stride', 'Straddle']],
            ['h', 'What else did I see?'],
            ['ticks', ['Claw marks', 'A tail mark', 'Fur or feathers', 'Droppings', 'Chewed twigs or cones', 'A path to water or to a tree'], 3],
            ['fields', 1, ['I think it was', 'Because']],
            ['small', 'Leave nests, eggs, dens and living plants where they are. Take a photo with a coin or a ruler beside the print, so that you can check the size at home.'],
          ],
          life: ['Life-size tracks',
            ['p', 'These prints have the real size of a grown animal. Print the page at 100 %, without “fit to page”, and hold it beside the print that you found.'],
            ['gap', 4],
            ['draw', 80, lifeRow([['crow', 70, 'Crow'], ['squirrelH', 48, 'Red squirrel, hind'], ['deerF', 70, 'White-tailed deer'], ['skunkH', 70, 'Striped skunk, hind']])],
            ['gap', 6],
            ['draw', 90, lifeRow([['raccoonF', 64, 'Raccoon, front'], ['raccoonH', 80, 'Raccoon, hind']])],
            ['page'],
            ['draw', 100, lifeRow([['turkey', 92, 'Wild turkey'], ['mallard', 68, 'Mallard']])],
            ['gap', 6],
            ['draw', 80, lifeRow([['coyoteF', 68, 'Coyote, front'], ['foxF', 60, 'Red fox, front']])],
            ['page'],
            ['draw', 120, lifeRow([['catF', 34, 'House cat, front'], ['wolfF', 112, 'Wolf, front']])],
          ],
        };
      });
