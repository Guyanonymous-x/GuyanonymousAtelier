    // V10.1, reference sheet 8 of 50 (1116): poisonous plants, berries and household products. Every page here was opened on 2026-12-22: ontariopoisoncentre.ca (plants), infopoison.ca, myhealth.alberta.ca (toxic and non-toxic plants), aboutkidshealth.ca (plant safety), CAPQ of Quebec (poisonous plants, leaflet and English page), parachute.ca (poisoning), ontario.ca (giant hogweed), canada.ca (Use household chemicals safely, with the hazard symbols), tc.canada.ca CANUTEC (mixing cleaning products), poison.org (plants, first aid, button batteries, common dangerous poisons, washer fluid, hand sanitizer, cherry pits), medlineplus.gov (yew, rhubarb leaves, green potatoes, mistletoe), ontario.ca (carbon monoxide), cdc.gov/niosh (poison ivy, oak, sumac), law.cornell.edu (15 USC 1261, words on US labels), and Wikipedia for how each drawn plant looks and what the garden plants do. The drawings were made after comparing several photos and botanical drawings of each plant.
    // i18n-skip-start
    const POISON_ART = (() => {
      const fix = v => +(+v).toFixed(2), rad = d => d * Math.PI / 180, DARK = '#111';
      // a picture in its own units, set in the middle of the room it gets; lines stay 0.35 mm
      const art = (wideU, tallU, body) => (x, y, wide, tall) => { const s = Math.min(wide / wideU, tall / tallU); return `<g transform="translate(${fix(x + (wide - wideU * s) / 2)} ${fix(y + (tall - tallU * s) / 2)}) scale(${s.toFixed(4)})" fill="none" stroke="${DARK}" stroke-width="${fix(0.35 / s)}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`; };
      const path = (d, more) => `<path d="${d}" ${more || ''}/>`, dot = (x, y, r, more) => `<circle cx="${fix(x)}" cy="${fix(y)}" r="${fix(r)}" ${more || 'fill="#fff"'}/>`;
      const oval = (x, y, rx, ry, deg, more) => `<ellipse cx="${fix(x)}" cy="${fix(y)}" rx="${rx}" ry="${ry}" transform="rotate(${fix(deg || 0)} ${fix(x)} ${fix(y)})" ${more || 'fill="#fff"'}/>`;
      const thick = (d, w) => path(d, `stroke-width="${w}"`) + path(d, `stroke="#fff" stroke-width="${fix(w - 0.9)}"`);
      const spin = (x, y, deg, body) => `<g transform="translate(${fix(x)} ${fix(y)}) rotate(${fix(deg)})">${body}</g>`;
      // a leaf from (x, y) in a direction: o.teeth = how many on each side, o.deep = how far they cut in, o.fat = where it is widest, o.veins
      const leaf = (x, y, len, wid, deg, o) => {
        o = o || {}; const half = t => wid / 2 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, o.fat || 0.7))), o.round || 1), side = [], n = o.teeth;
        if (n) for (let i = 0; i < n; i++) { const a = i / n, b = (i + 0.8) / n; if (i) side.push([a * len, half(a) * (1 - (o.deep || 0.18))]); side.push([b * len, half(b) + (i === n - 1 ? 0 : 0.3)]); } else for (let i = 1; i < 16; i++) side.push([len * i / 16, half(i / 16)]);
        const up = side.map(p => `L${fix(p[0])} ${fix(-p[1])}`).join(''), down = side.slice().reverse().map(p => `L${fix(p[0])} ${fix(p[1])}`).join(''), veins = o.veins === 0 ? 0 : o.veins || 4;
        let v = `M0 0L${fix(len * 0.94)} 0`; for (let i = 1; i <= veins; i++) { const t = i / (veins + 1.4), h = half(Math.min(0.95, t + 0.14)) * 0.72; v += `M${fix(t * len)} 0L${fix((t + 0.14) * len)} ${fix(-h)}M${fix(t * len)} 0L${fix((t + 0.14) * len)} ${fix(h)}`; }
        return spin(x, y, deg, path(`M0 0${up}L${fix(len)} 0${down}Z`, 'fill="#fff"') + path(v, 'stroke-opacity=".6"'));
      };
      // flat flower head of small bunches on spokes, like an umbrella
      const umbel = (x, y, r, spokes, small) => { let rays = '', heads = ''; for (let i = 0; i < spokes; i++) { const at = spokes === 1 ? 0 : i / (spokes - 1) * 2 - 1, ex = x + r * at, ey = y - r * (0.86 - 0.42 * at * at); rays += path(`M${fix(x)} ${fix(y)}Q${fix(x + r * at * 0.35)} ${fix(y - r * 0.45)} ${fix(ex)} ${fix(ey)}`); [[-0.62, 0.05], [0.62, 0.05], [-0.34, -0.5], [0.34, -0.5], [0, 0.1]].forEach(p => { heads += dot(ex + p[0] * small, ey + p[1] * small, small * 0.36); }); } return `<g stroke-width=".36">${rays}${heads}</g>`; };
      const berry = (x, y, r) => dot(x, y, r) + path(`M${fix(x - r * 0.55)} ${fix(y - r * 0.05)}Q${fix(x - r * 0.5)} ${fix(y - r * 0.55)} ${fix(x)} ${fix(y - r * 0.6)}`);
      // stem close up: flecks and hairs
      const stem = (x, y, wide, tall, flecks, hairs) => { let s = `<rect x="${x}" y="${y}" width="${wide}" height="${tall}" fill="#fff" stroke="none"/>` + path(`M${x} ${y}V${y + tall}M${x + wide} ${y}V${y + tall}`) + oval(x + wide / 2, y, wide / 2, wide / 6) + oval(x + wide / 2, y, wide / 3.2, wide / 11, 0, 'fill="#ddd"'); for (let i = 0; i < flecks; i++) { const a = (i * 0.618) % 1, b = (i + 0.7) / flecks; s += oval(x + wide * (0.12 + a * 0.76), y + 4 + (tall - 6) * b, 0.5 + (i % 3) * 0.45, 1 + (i % 4) * 0.5, 0, 'fill="#444" stroke="none"'); } for (let i = 0; i < hairs; i++) { const h = y + 2 + (tall - 3) * i / hairs; s += path(`M${x} ${fix(h)}l-3.2 -1M${x + wide} ${fix(h + 1)}l3.2 -1`) + (i % 2 ? path(`M${fix(x + wide * (0.2 + (i * 0.37) % 0.6))} ${fix(h)}l1.4 -1.8`) : ''); } return s; };

      const ivy = art(100, 92, path('M50 91Q49 74 50 60') + path('M50 60Q50 52 50 46') + leaf(50, 46, 44, 32, -90, { teeth: 4, deep: 0.12 }) + leaf(50, 60, 44, 31, 196, { teeth: 4, deep: 0.12 }) + leaf(50, 60, 44, 31, -16, { teeth: 4, deep: 0.12 })
        + path('M50 84Q60 82 68 76M60 81Q66 84 74 84M64 79Q66 73 72 70') + [[69, 75], [74, 74], [75, 84], [71, 81], [78, 79], [73, 69], [79, 84], [66, 85], [78, 71]].map(p => berry(p[0], p[1], 2.5)).join(''));
      const person = (x, y, h) => dot(x, y - h * 0.91, h * 0.085, 'fill="#777" stroke="none"') + path(`M${x} ${fix(y - h * 0.8)}V${fix(y - h * 0.42)}M${x} ${fix(y - h * 0.44)}L${fix(x - h * 0.06)} ${y}M${x} ${fix(y - h * 0.44)}L${fix(x + h * 0.06)} ${y}`, `stroke="#777" stroke-width="${fix(h * 0.13)}"`) + path(`M${fix(x - h * 0.12)} ${fix(y - h * 0.76)}L${fix(x - h * 0.14)} ${fix(y - h * 0.45)}M${fix(x + h * 0.12)} ${fix(y - h * 0.76)}L${fix(x + h * 0.14)} ${fix(y - h * 0.45)}M${fix(x - h * 0.1)} ${fix(y - h * 0.77)}H${fix(x + h * 0.1)}`, `stroke="#777" stroke-width="${fix(h * 0.06)}"`);
      const hogweed = art(100, 92, path('M2 91H70') + thick('M38 91Q37 60 38 26', 2.6) + thick('M38 52Q44 44 50 38', 1.7) + thick('M38 58Q31 50 26 44', 1.7) + umbel(38, 26, 21, 9, 4) + umbel(51, 38, 9, 5, 3) + umbel(25, 44, 9, 5, 3)
        + leaf(39, 80, 25, 19, -30, { teeth: 5, deep: 0.5, round: 0.8 }) + leaf(37, 76, 27, 20, 212, { teeth: 5, deep: 0.5, round: 0.8 }) + leaf(37, 88, 26, 15, 187, { teeth: 5, deep: 0.5, round: 0.8 }) + person(69, 91, 28) + stem(80, 10, 14, 78, 34, 26));
      const waterHemlock = art(100, 92, thick('M42 91Q41 60 42 32', 2.4) + thick('M42 58Q56 50 62 37', 1.6) + thick('M42 60Q30 52 24 44', 1.6) + umbel(42, 32, 18, 8, 3.8) + umbel(62, 36, 11, 6, 3.2) + umbel(23, 44, 12, 6, 3.2)
        + path('M42 80Q62 74 88 62') + leaf(88, 62, 14, 5, -24, { teeth: 7, deep: 0.3, veins: 3 }) + [[54, 76.6], [66, 72.4], [78, 67]].map(p => leaf(p[0], p[1], 18, 5.4, -72, { teeth: 8, deep: 0.3, veins: 4 }) + leaf(p[0], p[1], 18, 5.4, 30, { teeth: 8, deep: 0.3, veins: 4 })).join('')
        + path('M42 84Q30 82 20 76') + leaf(20, 76, 15, 5, 208, { teeth: 7, deep: 0.3, veins: 3 }) + [[34, 82.8], [26, 79.8]].map(p => leaf(p[0], p[1], 15, 5, 250, { teeth: 7, deep: 0.3, veins: 3 }) + leaf(p[0], p[1], 14, 5, 140, { teeth: 7, deep: 0.3, veins: 3 })).join(''));
      const frond = (x, y, len, deg) => { let s = path(`M0 0H${fix(len)}`); for (let i = 1; i <= 6; i++) { const at = len * (i + 0.4) / 7.4, r = len * 0.46 * (1 - i / 7.6) + 1.5; s += leaf(at, 0, r, len * 0.145, -56, { teeth: 5, deep: 0.55, veins: 1 }) + leaf(at, 0, r, len * 0.145, 56, { teeth: 5, deep: 0.55, veins: 1 }); } return spin(x, y, deg, `<g stroke-width=".4">${s}${leaf(len * 0.95, 0, len * 0.13, len * 0.08, 0, { veins: 0 })}</g>`); };
      const hemlock = art(100, 92, thick('M28 91Q27 60 28 28', 2.4) + [80, 72, 65, 57, 50, 43, 37].map((h, i) => oval(28 + (i % 2 ? 0.5 : -0.5), h, 0.5, 1.3, 0, 'fill="#444" stroke="none"')).join('') + thick('M28 50Q38 42 44 36', 1.6) + thick('M28 56Q18 50 13 44', 1.6) + umbel(28, 28, 15, 7, 3.6) + umbel(45, 36, 9, 5, 3) + umbel(12, 44, 10, 5, 3) + frond(29, 80, 37, -20)
        + stem(68, 12, 11, 76, 22, 0) + stem(86, 12, 9, 76, 0, 30));

      const bell = (x, y, s) => path(`M${fix(x)} ${fix(y - s * 1.6)}Q${fix(x)} ${fix(y - s)} ${fix(x)} ${fix(y - s * 0.7)}`) + path(`M${fix(x - s)} ${fix(y + s * 0.5)}Q${fix(x - s * 1.1)} ${fix(y - s * 0.8)} ${fix(x)} ${fix(y - s * 0.8)}Q${fix(x + s * 1.1)} ${fix(y - s * 0.8)} ${fix(x + s)} ${fix(y + s * 0.5)}L${fix(x + s * 1.35)} ${fix(y + s * 0.9)}L${fix(x + s * 0.5)} ${fix(y + s * 0.72)}L${fix(x)} ${fix(y + s * 1.05)}L${fix(x - s * 0.5)} ${fix(y + s * 0.72)}L${fix(x - s * 1.35)} ${fix(y + s * 0.9)}Z`, 'fill="#fff"');
      const long = o => Object.assign({ veins: 0, fat: 0.85, round: 0.8 }, o), ribs = (x, y, len, wid, deg) => leaf(x, y, len, wid, deg, long()) + spin(x, y, deg, [-0.28, -0.14, 0.14, 0.28].map(k => path(`M${fix(len * 0.08)} 0Q${fix(len * 0.5)} ${fix(wid * k * 2)} ${fix(len * 0.9)} 0`, 'stroke-opacity=".6"')).join(''));
      const lily = art(80, 92, path('M42 90Q44 52 57 34Q66 24 74 28') + [[50, 46], [54, 38], [60, 31], [66, 27], [72, 28]].map((p, i) => path(`M${p[0]} ${p[1]}q${i < 2 ? 3 : 1} -1 ${i < 2 ? 5 : 2} 3`) + bell(p[0] + (i < 2 ? 5 : 2), p[1] + 7 - i * 0.3, 3.3 - i * 0.25)).join('')
        + ribs(40, 90, 76, 24, -112) + ribs(40, 91, 64, 22, -84) + path('M42 90Q56 78 62 62') + [[52, 80, 58, 82], [56, 74, 63, 76], [59, 69, 66, 69], [61, 64, 67, 62], [62, 62, 62, 57]].map(p => path(`M${p[0]} ${p[1]}L${p[2]} ${p[3]}`) + berry(p[2] + 1, p[3] + 1.2, 2.6)).join(''));
      const three = (x, y, deg, s) => leaf(x, y, 20 * s, 12 * s, deg - 58, { teeth: 7, deep: 0.22, veins: 3 }) + leaf(x, y, 20 * s, 12 * s, deg + 58, { teeth: 7, deep: 0.22, veins: 3 }) + leaf(x, y, 25 * s, 14 * s, deg, { teeth: 8, deep: 0.22 });
      const baneberry = art(80, 92, path('M40 91Q39 60 41 12') + path('M40 62Q28 58 20 52M40 62Q54 58 60 52M40 68Q30 68 24 72M40 68Q52 68 57 72') + three(20, 52, 205, 0.82) + three(60, 52, -25, 0.82) + three(24, 72, 165, 0.78) + three(57, 72, 15, 0.78)
        + [[-1, 42], [1, 40], [-1, 35], [1, 33], [-1, 28], [1, 26], [-1, 21], [1, 19]].map((p, i) => { const r = 10 - i * 0.55, bx = 40.5 + p[0] * r, by = p[1] - 3; return path(`M40.6 ${p[1]}L${fix(bx)} ${fix(by)}`) + oval(bx + p[0] * 2.2, by - 0.6, 3.1, 2.5, p[0] * -18) + dot(bx + p[0] * 4.4, by - 1.4, 0.55, 'fill="#111" stroke="none"'); }).join('') + oval(41, 10, 2.5, 3.1) + dot(41, 7.6, 0.55, 'fill="#111" stroke="none"'));
      const star = (x, y, s, deg) => { let d = ''; for (let i = 0; i < 5; i++) { const a = rad(-90 + i * 72), b = rad(-54 + i * 72); d += `${i ? 'L' : 'M'}${fix(Math.cos(a) * s)} ${fix(Math.sin(a) * s)}L${fix(Math.cos(b) * s * 0.36)} ${fix(Math.sin(b) * s * 0.36)}`; } return spin(x, y, deg, path(d + 'Z', 'fill="#fff"') + path(`M${fix(-s * 0.17)} 0L0 ${fix(s * 0.62)}L${fix(s * 0.17)} 0Z`, 'fill="#999"')); };
      const eared = (x, y, len, wid, deg) => leaf(x, y, len * 0.34, wid * 0.36, deg - 62, { veins: 0 }) + leaf(x, y, len * 0.34, wid * 0.36, deg + 62, { veins: 0 }) + leaf(x, y, len, wid, deg, { fat: 0.6 });
      const nightshade = art(80, 97, spin(0, 5, 0, path('M30 91Q46 78 40 60Q34 44 44 28Q48 18 44 8') + path('M43 74Q50 72 54 68M38 54Q32 52 28 48M39 40Q46 40 50 38M46 22Q42 18 36 18') + eared(54, 68, 25, 15, -14) + eared(28, 48, 25, 15, 200) + eared(44, 10, 17, 9, -58) + eared(36, 18, 21, 12, 196)
        + path('M43 34Q56 28 62 20M56 27Q62 28 68 28M60 23Q58 16 60 12M62 20Q68 18 72 16') + star(63, 23, 5.4, 10) + star(70, 31, 5.4, -14) + star(60, 11, 5, 20) + star(74, 17, 5, 0)
        + path('M42 66Q32 66 24 70M34 66Q30 70 29 75M28 68Q22 70 20 76M24 70Q16 70 12 75M31 67Q35 72 36 76') + [[29, 79], [20, 80], [12, 79], [36, 80]].map(p => oval(p[0], p[1], 2.9, 4.2) + path(`M${fix(p[0] - 1.5)} ${p[1] + 1}Q${fix(p[0] - 1.8)} ${p[1] - 1.6} ${fix(p[0] - 0.4)} ${p[1] - 2.6}`)).join('')));
      const pokeweed = art(80, 92, thick('M14 91Q18 50 26 6', 3) + path('M22 26Q38 22 48 16') + path('M18 54Q12 50 8 44') + path('M25 12Q34 8 40 2') + leaf(24, 20, 40, 14, -20, { fat: 0.75, veins: 6 }) + leaf(17, 62, 32, 13, -8, { fat: 0.75, veins: 6 }) + leaf(20, 42, 25, 11, 232, { fat: 0.75, veins: 5 })
        + thick('M22 32Q52 26 56 46Q58 64 55 86', 1.5) + Array.from({ length: 9 }, (none, i) => { const h = 42 + i * 4.9, r = 3.7 - i * 0.24, mid = 55.6 + Math.sin(i / 3) * 1.4, reach = 7.6 - i * 0.5; return [-1, 1].map(k => path(`M${fix(mid)} ${fix(h)}L${fix(mid + k * (reach - r * 0.6))} ${fix(h + 1.4)}`) + oval(mid + k * reach, h + 1.8, fix(r), fix(r * 0.84), 0, 'fill="#fff"') + oval(mid + k * reach, h + 1.8, fix(r * 0.3), fix(r * 0.2), 0, 'fill="#777" stroke="none"')).join(''); }).join('') + dot(55, 87, 1.5));
      const cup = (x, y, s, deg) => spin(x, y, deg - 24, path(`M${fix(-s * 0.55)} ${fix(s * 0.8)}Q${fix(-s * 1.25)} ${fix(s * 0.6)} ${fix(-s)} ${fix(-s * 0.4)}Q${fix(-s * 0.85)} ${fix(-s)} 0 ${fix(-s)}Q${fix(s * 0.85)} ${fix(-s)} ${fix(s)} ${fix(-s * 0.4)}Q${fix(s * 1.25)} ${fix(s * 0.6)} ${fix(s * 0.55)} ${fix(s * 0.8)}Z`, 'fill="#fff"') + oval(0, s * 0.72, fix(s * 0.6), fix(s * 0.3), 0, 'fill="#fff"') + oval(0, s * 0.68, fix(s * 0.42), fix(s * 0.2), 0, 'fill="#888"'));
      const needles = (x, y, len, deg) => { let s = path(`M0 0H${len}`); for (let i = 1; i < len / 2.7; i++) { const at = i * 2.7, r = 12 * Math.min(1, 0.55 + i * 0.1) * Math.min(1, (len - at) / 12 + 0.45); s += leaf(at, 0, r, 1.9, -58, { veins: 0, fat: 0.9 }) + leaf(at, 0, r, 1.9, 58, { veins: 0, fat: 0.9 }); } return spin(x, y, deg, s + leaf(len, 0, 7, 1.9, 0, { veins: 0 })); };
      const yew = art(80, 92, path('M2 20Q20 22 34 30') + needles(6, 20.5, 60, 12) + needles(26, 27, 40, 58) + path('M40 28v5M52 31v5M30 34l-4 5') + cup(40, 37, 4.6, 0) + cup(53, 40, 4.6, 0) + cup(23, 43, 4.6, 12) + cup(63, 72, 13, 0) + path('M63 59V54'));
      const shield = (x, y, s, deg) => { const edge = Array.from({ length: 40 }, (none, i) => { const a = i / 40 * 2 * Math.PI, bump = 0.5 + 0.035 * Math.cos(a * 5) + (Math.abs(a - Math.PI) < 0.32 ? -0.1 * (1 - Math.abs(a - Math.PI) / 0.32) : 0) + 0.07 * Math.pow(Math.max(0, Math.cos(a)), 6); return `${i ? 'L' : 'M'}${fix(s * (0.42 + bump * Math.cos(a)))} ${fix(s * bump * 1.02 * Math.sin(a))}`; }).join('') + 'Z', ribs = [[0.94, 0], [0.62, 0.4], [0.62, -0.4], [0.22, 0.44], [0.22, -0.44]].map(p => `M${fix(s * 0.08)} 0Q${fix(s * (0.08 + p[0]) / 2)} ${fix(s * p[1] * 0.62)} ${fix(s * p[0])} ${fix(s * p[1])}`).join(''); return spin(x, y, deg, path(edge, 'fill="#fff"') + path(ribs, 'stroke-opacity=".6"')); };
      const moonseed = art(80, 92, path('M8 60Q22 44 20 26Q20 10 40 4M21 34Q30 34 36 30M20 22Q14 20 12 16M16 50Q30 48 36 52') + shield(36, 30, 32, -14) + shield(13, 17, 17, 215) + shield(38, 5, 20, 14)
        + path('M36 52Q42 54 44 58') + [[38, 55], [44, 53], [50, 55], [40, 60], [46, 59], [52, 60], [43, 65], [49, 65], [46, 70]].map(p => berry(p[0], p[1], 3.2)).join('')
        + dot(20, 80, 10) + path('M24 73.500A7 7 0 1 0 24 86.500A5.600 5.600 0 1 1 24 73.500Z', 'fill="#555"') + dot(62, 80, 10) + [[58, 78, -15], [66, 78, 15], [62, 84, 0]].map(p => oval(p[0], p[1], 2, 3, p[2], 'fill="#555"')).join('') + path('M41 71V90', 'stroke-dasharray="2 2"'));

      const eight = (r, more) => path(Array.from({ length: 8 }, (none, i) => { const a = rad(22.5 + i * 45); return `${i ? 'L' : 'M'}${fix(50 + Math.cos(a) * r)} ${fix(50 + Math.sin(a) * r)}`; }).join('') + 'Z', more), stop = eight(49, 'fill="#111"') + eight(38, 'fill="#fff" stroke="none"');
      const bone = deg => spin(50, 62, deg, path('M-23 0H23', 'stroke-width="4.6"') + [[-24, -2.6], [-24, 2.6], [24, -2.6], [24, 2.6]].map(p => dot(p[0], p[1], 3, 'fill="#111" stroke="none"')).join(''));
      const poison = art(100, 100, stop + bone(24) + bone(-24) + path('M50 22C35 22 31 33 33 43C34 48 38 48 39 51L40 60H60L61 51C62 48 66 48 67 43C69 33 65 22 50 22Z', 'fill="#111" stroke="#fff" stroke-width="1.4"') + oval(43, 41, 4.4, 4.8, 0, 'fill="#fff" stroke="none"') + oval(57, 41, 4.4, 4.8, 0, 'fill="#fff" stroke="none"') + path('M50 46L47.500 51H52.500Z', 'fill="#fff" stroke="none"') + path('M45 54.500V60M50 54.500V60M55 54.500V60', 'stroke="#fff" stroke-width="1.3"'));
      const flammable = art(100, 100, stop + path('M50 76C34 76 26 66 29 53C30 48 33 45 33 39C38 42 40 46 40 50C44 44 44 34 41 26C51 30 56 39 56 47C59 45 60 42 59 37C66 42 73 52 71 61C69 71 61 76 50 76Z', 'fill="#111" stroke="none"') + path('M50 73C43 73 39 68 41 62C42 59 45 57 45 52C50 55 52 58 52 62C54 61 55 59 55 57C59 61 60 65 58 69C57 72 54 73 50 73Z', 'fill="#fff" stroke="none"'));
      const corrosive = art(100, 100, stop + path('M30 34V74H70V34', 'stroke-width="3"') + `<rect x="31.500" y="46" width="37" height="26.500" fill="#111" stroke="none"/>` + `<rect x="43" y="20" width="14" height="15" fill="#111" stroke="none"/>` + path('M44 35L43 44M50 35V44M56 35L57 44', 'stroke-width="3"') + path('M42 46L38 57M46.500 46L45 66M51 46V68M55.500 46L57 65M59 46L63 54', 'stroke="#fff" stroke-width="2.6" stroke-dasharray="7 1.6"'));
      const explosive = art(100, 90, path('M5 4H95L50 86Z', 'fill="#111" stroke="#111" stroke-width="6"') + path('M17 11H83L50 72Z', 'fill="#fff" stroke="none"') + path('M49 50L30 15M49 48L42 14M50 47L54 14M51 49L66 15M52 51L74 20', 'stroke-width="2.4"') + [[36, 24, 20], [48, 27, -10], [60, 25, 35], [65, 33, 10], [41, 37, 40], [55, 37, -20]].map(p => spin(p[0], p[1], p[2], path('M-3 -2.500L3 -3.500L2.500 2.500L-2 3Z', 'fill="#111" stroke="#fff" stroke-width=".8"'))).join('') + dot(50, 53, 6.4, 'fill="#111" stroke="none"') + path('M47 50L50 53L48 56L53 57', 'stroke="#fff" stroke-width="1.4"'));
      return { ivy, hogweed, waterHemlock, hemlock, lily, baneberry, nightshade, pokeweed, yew, moonseed, poison, flammable, corrosive, explosive };
    })();
    // i18n-skip-end
    REF11.make(1116, 'ref-poisonous', 'Poisonous plants, berries and household products',
      'What to do first and who to call, ten wild plants in pictures, house plants, dangerous products, hazard symbols, and a check of your home.',
      { web: 'drawn', group: 'health', grades: '46 79 1012' },
      [['first', 'What to do first'], ['wild', 'Wild plants that burn or poison'], ['berries', 'Berries to leave alone'], ['garden', 'House and garden plants'], ['symbols', 'Hazard symbols on labels'], ['products', 'Dangerous products at home'], ['home', 'Check your home']],
      [pSel('country', 'Phone numbers for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada', ART = POISON_ART, EMPTY = [0, 1, 2].map(() => ({ pic: () => '', tall: 6 }));
        return {
          first: ['Poisoning: what to do first',
            ['warn', 'Call 911 if the person has collapsed, cannot be woken, has a seizure, or has trouble breathing.'],
            ['p', canada ? 'Everybody else: call the poison centre at once, day or night. **1-844-764-7669** (1-844-POISON-X). In Quebec: **1-800-463-5060**. In Nunavut: your local health centre. Do not wait to see whether the person gets sick.' : 'Everybody else: call Poison Help at once, day or night: **1-800-222-1222**. You can also use the online tool at poison.org. Do not wait to see whether the person gets sick.'],
            ['h', 'While somebody makes the call'],
            ['table', ['Where the poison is', 'What to do at once', 'What not to do'], [3, 6, 5], [
              ['In the mouth or swallowed', ['Take out the pieces that you can see. Wipe or rinse the mouth.', 'If the product burns or stings, and the person is awake and swallows well, a small drink of water or milk.'], ['Do not make the person vomit.', 'Do not feel around blindly in the throat.', 'Do not taste the plant or the product yourself.']],
              ['On the skin', 'Take off the clothes that were touched. Rinse the skin with running water for at least 15 minutes, then wash with mild soap.', 'Do not leave wet or dirty clothes on. Do not wait for the call before you rinse.'],
              ['In the eye', 'Take out contact lenses. Pour lukewarm water gently over the eye for at least 15 minutes and let the person blink. Get care if it still hurts or sees badly.', 'Do not force the eyelids open. Do not wait for the call before you rinse.'],
              ['Breathed in', 'Go out into fresh air at once. Open doors and windows if you can do it safely.', 'Do not go back into a room full of fumes.'],
            ], { shade: true }],
            ['h', 'What they will ask you'],
            ['dots', ['How old is the person, and how much do they weigh?', 'How are they now? Awake, sick, sore, sleepy?', 'What was it? Read them the label.', 'How much, and which part of the plant?', 'How long ago did it happen?', 'What have you already done?'], 2],
            ['note', 'Nobody can tell from the phone alone which plant it is. Take a photo and keep a piece of it, or the container. Bring it with you if you are sent to a hospital.'],
          ],
          wild: ['Wild plants that burn or poison',
            ['p', 'Never use a drawing to decide that a plant is safe. If you do not know it, do not pick it, taste it or burn it.'],
            ['pics', 2, 46, [
              [ART.ivy, 'Poison ivy', ['Three leaflets on each leaf, the middle one on a longer stalk. Small whitish berries. It creeps, stands as a low shrub, or climbs.', 'Its oil gives an itchy rash with blisters some days later. Rinse at once with dish soap and lots of water, and clean under the nails. Wash clothes and tools. Never burn it: the smoke hurts the lungs.']],
              [ART.hogweed, 'Giant hogweed', ['Up to 5.5 m tall, white flower heads almost 1 m wide. Thick stem with purple flecks and stiff hairs (at the right).', 'Sap on the skin plus sunlight makes painful burns within 48 hours. Wash with soap and water and stay out of the sun. Sap in the eye: rinse, then see a doctor at once. Cow parsnip and wild parsnip can burn too.']],
              [ART.waterHemlock, 'Water hemlock', ['Grows in wet places, up to 1.8 m tall. Hollow stem, small white flowers in umbrella shapes, narrow leaflets with teeth.', 'The most poisonous wild plant of North America. Any amount can kill. Call 911.']],
              [ART.hemlock, 'Poison hemlock', ['Leaves like a fern, a smooth hollow stem with purple spots, a smell like mice.', 'People have died because they took it for wild carrot. The two stems at the right: poison hemlock has spots and no hairs, wild carrot has hairs and no spots.']],
            ]],
            ['small', 'Poison oak also has three leaflets. Poison sumac has 7 to 13 of them. Both give the same rash as poison ivy.'],
          ],
          berries: ['Berries to leave alone',
            ['p', 'Birds eat many berries that are poisonous to people. A bird on a bush does not mean that the berries are safe.'],
            ['pics', 3, 56, [
              [ART.baneberry, 'Red baneberry', 'Shiny red berries, sometimes white, each with a black dot. In the woods. A few berries can make an adult sick.'],
              [ART.nightshade, 'Climbing nightshade', 'A vine with purple star flowers. Its red berries look like tiny egg-shaped tomatoes.'],
              [ART.lily, 'Lily-of-the-valley', 'White bells, then orange-red berries. All of it is poisonous, and it acts on the heart.'],
              [ART.pokeweed, 'Pokeweed', 'Reddish-purple stems. Long hanging bunches of purple-black berries with red juice.'],
              [ART.yew, 'Canada yew', 'Flat needles and a soft red cup that is open at the end. The seed inside and the needles are poisonous.'],
              [ART.moonseed, 'Moonseed', 'Looks like wild grape and can kill. Cut a berry open: moonseed (left) has one seed like a crescent moon. A grape (right) has rounder seeds.'],
            ]],
            ['warn', ['Teach children: ask an adult first, every time, before you eat anything that grows outside.', 'Never eat a wild mushroom unless an expert has seen it. Cooking does not make it safe.']],
          ],
          garden: ['House and garden plants',
            ['p', 'Only a few plants can kill, but many can make a child sick. Know the names of yours and keep the tags. “Not poisonous” does not mean food: any leaf or berry can choke a small child.'],
            ['table', ['Poisonous plant', 'Which part', 'What it can do'], [5, 4, 6], [
              ['Foxglove, oleander, lily-of-the-valley', 'All of it', 'Changes the heartbeat. Can kill.'],
              ['Monkshood, autumn crocus', 'All of it', 'Very dangerous. Can kill.'],
              ['Castor bean, rosary pea', 'Seeds, above all when chewed', 'Can kill. Imported necklaces and rattles are sometimes made with them.'],
              ['Yew', 'Needles and seeds', 'Vomiting, then trouble with the heart. Can kill.'],
              ['Dieffenbachia, philodendron, pothos, peace lily', 'Leaves and stems', 'Tiny crystals sting. The mouth burns and can swell.'],
              ['Azalea and rhododendron', 'Leaves and flowers', 'Upset stomach, dizziness, a slow heartbeat.'],
              ['Daffodil', 'The bulb most of all', 'Bad vomiting. People have taken the bulbs for onions.'],
              ['Rhubarb', 'Leaves only', 'Upset stomach. In bad cases, the kidneys fail.'],
              ['Potato and tomato plants', 'Green parts, sprouts, green potatoes', 'Upset stomach. Throw away the sprouts and any potato that is green under the skin.'],
              ['Holly, mistletoe, English ivy', 'Berries and leaves', 'Upset stomach. The sap of ivy can give a rash.'],
              ['Apple, apricot, cherry, peach, plum', 'Seeds and pits', 'A few swallowed whole do no harm. Many, or chewed ones, can.'],
            ], { shade: true, size: 0.95 }],
            ['h', 'Usually not poisonous'],
            ['dots', ['African violet', 'Spider plant', 'Boston fern', 'Christmas cactus', 'Jade plant', 'Impatiens', 'Petunia', 'Snapdragon', 'Zinnia', 'Rose (mind the thorns)', 'Dandelion', 'Hibiscus'], 3],
            ['small', 'The lists do not agree on tulip, begonia, chrysanthemum, snake plant and umbrella plant: treat them as poisonous. Poinsettia is milder than people say, but it can upset the stomach and bother the skin. For pets the lists are different: ask a vet.'],
          ],
          symbols: ['Hazard symbols on labels',
            ['p', canada ? 'These four pictures are on many products sold in Canada, such as cleaners, sprays, glue and paint thinner.' : 'These four pictures are used in Canada. In the United States the label uses words instead, see below.'],
            ['pics', 4, 34, [
              [ART.explosive, 'Explosive', 'The container can blow up if it gets hot or if you make a hole in it.'],
              [ART.corrosive, 'Corrosive', 'It burns the skin and the eyes, and the throat and stomach if it is swallowed.'],
              [ART.flammable, 'Flammable', 'It catches fire easily near heat, flames or sparks. So do its fumes.'],
              [ART.poison, 'Poison', 'You can get very sick or die if you swallow it, lick it or sometimes breathe it in.'],
            ]],
            ['h', 'The shape around the picture'],
            ['dots', ['A triangle: the **container** is dangerous.', 'Eight sides, like a stop sign: what is **inside** is dangerous.'], 1],
            ['h', 'The words on the label'],
            canada ? ['table', ['Word', 'What it means'], [4, 7], [
              ['CAUTION (in French: ATTENTION)', 'It can hurt you for a time. A very large amount can kill.'],
              ['DANGER (the same in French)', 'It can hurt you for a time or for good, or kill.'],
              ['EXTREME DANGER (in French: DANGER EXTRÊME)', 'Even a very small amount can hurt you badly or kill.'],
            ]] : ['table', ['Word', 'What it means'], [4, 7], [
              ['The word DANGER', 'It catches fire very easily, burns the skin, or is very poisonous.'],
              ['WARNING or CAUTION', 'It is dangerous in some other way. Read which one.'],
            ]],
            ['note', 'Tell young children one thing only: these pictures mean “Danger! Do not touch.” First aid is written on the back or the side of the label.'],
          ],
          products: ['Dangerous products at home',
            ['p', canada ? 'Medicines are the most common cause of poisoning in Canada. Many of the calls to poison centres are about children under six.' : 'Medicines and cleaning products are behind many calls to poison centres, and young children are often the ones in danger.'],
            ['table', ['Product', 'The danger', 'Good to know'], [4, 5, 5], [
              ['Medicines, iron pills, vitamins, cannabis sweets', 'One dose for an adult can be too much for a child.', 'Lock them up. Never call medicine candy.'],
              ['Button batteries', 'Stuck in the food pipe, one can burn a hole in only 2 hours.', '**Go to the emergency department at once**, even if the child seems well. Do not make the child vomit.'],
              ['Laundry packets', 'They look like candy and burst in the mouth. They hurt the throat, the lungs and the eyes.', 'Close the box each time and keep it up high.'],
              ['Drain, oven and toilet cleaners', 'They burn the mouth, the throat, the skin and the eyes.', 'Put them away before you start to scrub.'],
              ['Washer fluid, antifreeze', 'A little can blind a person, ruin the kidneys or kill.', 'The person can feel well for hours. Call right away.'],
              ['Gasoline, lamp oil, lighter fluid, paint thinner', 'They slip into the lungs, even after one small sip.', 'Never make the person vomit. Never keep them in a drink bottle.'],
              ['Alcohol, mouthwash, hand sanitizer', 'A small child can become very sick from a little.', 'Empty the glasses after a party.'],
              ['Bug, weed and rat killers', 'They can harm through the skin and the lungs too.', 'Follow the label. Keep children and pets away.'],
              ['Carbon monoxide', 'A gas from anything that burns fuel. You cannot see it or smell it.', 'Put an alarm near the bedrooms. If it rings, everybody goes out. Call 911 from outside.'],
            ], { shade: true, size: 0.95 }],
            ['page'],
            ['h', 'Never mix cleaning products'],
            ['table', ['Bleach with…', 'What you get'], [5, 6], [
              ['Vinegar, rust remover or toilet cleaner (acids)', 'Chlorine gas, which attacks the lungs'],
              ['Ammonia, or many glass and window cleaners', 'Chloramine vapours, which attack the lungs'],
              ['Rubbing alcohol or nail polish remover', 'Chloroform, which makes people dizzy and faint'],
            ], { bold: false }],
            ['small', 'Vinegar must not be mixed with hydrogen peroxide either. If it happens, leave the room, get fresh air, and call the poison centre. Breathing trouble can begin as late as two days after.'],
            ['h', 'Look around with an adult'],
            ['p', 'Find six products with a warning on them. Do not open them. Write down what you see.'],
            ['table', ['Product', 'Picture or word', 'Where should it be kept?'], [4, 4, 5], [EMPTY, EMPTY, EMPTY, EMPTY, EMPTY, EMPTY], { bold: false }],
          ],
          home: ['Check your home',
            ['h', 'Everywhere'],
            ['ticks', ['Dangerous products are locked up, or up high and out of sight.', 'Everything is in its own container, never in a cup or a drink bottle.', 'Caps are closed all the way. Child-resistant does not mean child-proof.', 'The label is still on and can be read.', 'Loose and used button batteries are out of reach, and battery lids are screwed shut.', 'There is a carbon monoxide alarm near the bedrooms, and it works.'], 1],
            ['h', 'Room by room'],
            ['ticks', ['Kitchen: nothing dangerous under the sink', 'Bathroom: medicines, mouthwash and nail products locked', 'Bedroom: no pills on the night table', 'Laundry: packets up high, box closed', 'Garage: washer fluid, antifreeze and fuel locked', 'Garden: I know what grows here', 'Visitors: coats and bags out of reach', 'Leftovers: taken to the drop-off of the town'], 2],
            ['h', 'Our plants'],
            ['p', 'Write the name of each plant from its tag, and whether the poison centre’s list says that it is poisonous.'],
            ['table', ['Plant', 'Where it is', 'Poisonous?'], [5, 4, 3], [EMPTY, EMPTY, EMPTY, EMPTY, EMPTY], { bold: false }],
            ['warn', canada ? 'Poison centre: 1-844-764-7669. Quebec: 1-800-463-5060. Save the number in your phone today.' : 'Poison Help: 1-800-222-1222. Save the number in your phone today.'],
          ],
        };
      });
