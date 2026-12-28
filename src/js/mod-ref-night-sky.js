    // V10.1, reference sheet 50 of 50 (1158): the night sky. Star positions: HYG star catalogue v4.1 (github.com/astronexus). Pages opened on 2026-12-23: science.nasa.gov (Moon phases, The Moon and eclipses, Eclipse eye safety, What is the North Star and how do you find it, Planetary alignments, Perseids, Geminids, facts on Venus, Mars, Jupiter and Saturn); nasa.gov "Spot the Station"; nssdc.gsfc.nasa.gov planetary fact sheet; eclipse.gsfc.nasa.gov solar and lunar eclipse tables 2021 to 2050; amsmeteors.org meteor shower calendar; Wikipedia (Adaptation (eye), Angular diameter, Asterism, Aurora, Big Dipper, Arcturus, Betelgeuse, Cassiopeia, Classical planet, Galilean moons, IAU designated constellations, Lunar eclipse, Lunar phase, Navigation light, Orion, Sagittarius, Saturn, Scorpius, Summer Triangle, Twinkling).
    (() => {
      const W = {
        dipper: 'Big Dipper', little: 'Little Dipper', cass: 'Cassiopeia', orion: 'Orion', bull: 'Taurus', twins: 'Gemini', dog: 'Canis Major', lion: 'Leo the Lion', herd: 'Boötes', scorpion: 'Scorpius', teapot: 'The Teapot', swan: 'Cygnus', lyre: 'Lyra', eagle: 'Aquila', horse: 'Pegasus', andromeda: 'Andromeda', square: 'The Great Square',
        polaris: 'Polaris', dubhe: 'Dubhe', merak: 'Merak', betel: 'Betelgeuse', rigel: 'Rigel', belt: 'The Belt', alde: 'Aldebaran', pleiades: 'The Pleiades', castor: 'Castor', pollux: 'Pollux', sirius: 'Sirius', procyon: 'Procyon', capella: 'Capella', regulus: 'Regulus', denebola: 'Denebola', arcturus: 'Arcturus', spica: 'Spica', antares: 'Antares', vega: 'Vega', deneb: 'Deneb', altair: 'Altair', fomalhaut: 'Fomalhaut', enif: 'Enif',
        north: 'North', east: 'East', south: 'South', west: 'West', horizon: 'Northern horizon', winter: 'Winter', spring: 'Spring', summer: 'Summer', fall: 'Fall',
        newmoon: 'New Moon', first: 'First quarter', full: 'Full Moon', last: 'Last quarter', earth: 'Earth', sunlight: 'Sunlight',
        planets: ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'],
      };
      // i18n-skip-start
      const STARS = {}, RAW = 'UMa Alp,11.062,61.75,1.81 Bet,11.031,56.38,2.34 Gam,11.897,53.69,2.41 Del,12.257,57.03,3.32 Eps,12.900,55.96,1.76 Zet,13.399,54.93,2.23 Eta,13.792,49.31,1.85|UMi Alp,2.530,89.26,1.97 Bet,14.845,74.16,2.07 Gam,15.345,71.83,3.00 Del,17.537,86.59,4.35 Eps,16.766,82.04,4.21 Zet,15.734,77.79,4.29 Eta,16.292,75.76,4.95|Cas Alp,0.675,56.54,2.24 Bet,0.153,59.15,2.28 Gam,0.945,60.72,2.15 Del,1.430,60.24,2.66 Eps,1.907,63.67,3.35|Ori Alp,5.920,7.41,0.45 Bet,5.242,-8.20,0.18 Gam,5.419,6.35,1.64 Del,5.533,-0.30,2.25 Eps,5.604,-1.20,1.69 Zet,5.679,-1.94,1.74 Kap,5.796,-9.67,2.07 Lam,5.586,9.93,3.39 Iot,5.591,-5.91,2.75 The,5.588,-5.39,4.98|Tau Alp,4.599,16.51,0.87 Bet,5.438,28.61,1.65 Gam,4.330,15.63,3.65 Del,4.382,17.54,3.77 Eps,4.477,19.18,3.53 Zet,5.627,21.14,2.97 The,4.478,15.87,3.40 Lam,4.011,12.49,3.41 Eta,3.791,24.11,2.85|Gem Alp,7.577,31.89,1.58 Bet,7.755,28.03,1.16 Gam,6.629,16.40,1.93 Del,7.335,21.98,3.50 Eps,6.732,25.13,3.06 Zet,7.068,20.57,4.01 Mu,6.383,22.51,2.87 Eta,6.248,22.51,3.31 Kap,7.741,24.40,3.57 Lam,7.302,16.54,3.58 Xi,6.755,12.90,3.35 Tau,7.186,30.25,4.41 Ups,7.599,26.90,4.06 Iot,7.429,27.80,3.78 The,6.880,33.96,3.60|CMa Alp,6.752,-16.72,-1.44 Bet,6.378,-17.96,1.98 Del,7.140,-26.39,1.83 Eps,6.977,-28.97,1.50 Eta,7.402,-29.30,2.45 Omi,7.050,-23.83,3.02 Sig,7.029,-27.93,3.49 Zet,6.339,-30.06,3.02|Leo Alp,10.140,11.97,1.36 Bet,11.818,14.57,2.14 Gam,10.333,19.84,2.01 Del,11.235,20.52,2.56 Eps,9.764,23.77,2.97 Zet,10.278,23.42,3.43 Eta,10.122,16.76,3.48 The,11.237,15.43,3.33 Mu,9.879,26.01,3.88|Boo Alp,14.261,19.18,-0.05 Bet,15.032,40.39,3.49 Gam,14.535,38.31,3.04 Del,15.258,33.31,3.46 Eps,14.750,27.07,2.35 Eta,13.911,18.40,2.68 Rho,14.530,30.37,3.57|Vir Alp,13.420,-11.16,0.98 Bet,11.845,1.76,3.59 Gam,12.694,-1.45,2.74 Del,12.927,3.40,3.39 Eps,13.036,10.96,2.85 Zet,13.578,-0.60,3.38 Eta,12.332,-0.67,3.89 The,13.166,-5.54,4.38|Sco Alp,16.490,-26.43,1.06 Bet,16.091,-19.81,2.56 Del,16.006,-22.62,2.29 Eps,16.836,-34.29,2.29 Kap,17.708,-39.03,2.39 Lam,17.560,-37.10,1.62 Pi,15.981,-26.11,2.89 Sig,16.353,-25.59,2.90 Tau,16.598,-28.22,2.82 The,17.622,-43.00,1.86 Ups,17.513,-37.30,2.70 Zet,16.910,-42.36,3.62 Eta,17.203,-43.24,3.32 Iot,17.793,-40.13,2.99 Mu,16.865,-38.05,3.00 Rho,15.948,-29.21,3.87|Sgr Alp,19.398,-40.62,3.96 Gam,18.097,-30.42,2.98 Del,18.350,-29.83,2.72 Eps,18.403,-34.38,1.79 Zet,19.044,-29.88,2.60 Lam,18.466,-25.42,2.82 Sig,18.921,-26.30,2.05 Tau,19.116,-27.67,3.32 Phi,18.761,-26.99,3.17 Eta,18.294,-36.76,3.10|Cyg Alp,20.691,45.28,1.25 Bet,19.512,27.96,3.05 Gam,20.370,40.26,2.23 Del,19.750,45.13,2.86 Eps,20.770,33.97,2.48 Eta,19.938,35.08,3.89 Zet,21.216,30.23,3.21 Chi,19.843,32.91,7.91|Lyr Alp,18.616,38.78,0.03 Bet,18.835,33.36,3.52 Gam,18.982,32.69,3.25 Del,18.908,36.90,4.22 Zet,18.746,37.61,4.34|Aql Alp,19.846,8.87,0.76 Bet,19.922,6.41,3.71 Gam,19.771,10.61,2.72 Del,19.425,3.11,3.36 Zet,19.090,13.86,2.99 Lam,19.104,-4.88,3.43 The,20.188,-0.82,3.24 Eta,19.875,1.01,3.87|Peg Alp,23.079,15.21,2.49 Bet,23.063,28.08,2.44 Gam,0.221,15.18,2.83 Eps,21.736,9.88,2.38 The,22.170,6.20,3.52 Zet,22.691,10.83,3.41 Eta,22.717,30.22,2.93|And Alp,0.140,29.09,2.07 Bet,1.162,35.62,2.07 Gam,2.065,42.33,2.10 Del,0.655,30.86,3.27 Mu,0.946,38.50,3.86 Nu,0.830,41.08,4.53|Per Alp,3.405,49.86,1.79 Bet,3.136,40.96,2.09|CMi Alp,7.655,5.22,0.40 Bet,7.453,8.29,2.89|Aur Alp,5.278,46.00,0.08|CrB Alp,15.578,26.71,2.22|Psc Alp,2.034,2.76,3.82';
      RAW.split('|').forEach(row => { const [con, ...list] = row.split(' '); list.forEach(one => { const [letter, ra, dec, mag] = one.split(','); STARS[con + letter] = [+ra, +dec, +mag]; }); });
      // every star of magnitude 3 or brighter north of -44 degrees: hours x 100, degrees x 10, magnitude x 10
      const BRIGHT = '14,291,21 15,591,23 22,152,28 44,-423,24 68,565,22 73,-180,20 95,607,22 116,356,21 143,602,27 191,208,26 206,423,21 212,235,20 216,350,30 253,893,20 297,-403,29 304,41,25 308,535,29 314,410,21 341,499,18 372,478,30 379,241,28 390,319,28 396,400,29 397,-135,30 460,165,9 495,332,27 503,438,30 513,-51,28 524,-82,2 528,460,10 542,63,16 544,286,16 547,-208,28 553,-3,22 555,-178,26 559,-59,28 560,-12,17 563,211,30 566,-341,26 568,-19,17 580,-97,21 592,74,4 599,449,19 600,372,26 634,-301,30 638,-180,20 638,225,29 663,164,19 675,-167,-14 698,-290,15 705,-238,30 714,-264,18 729,-371,27 740,-293,24 745,83,29 758,319,16 766,52,4 776,280,12 806,-400,22 813,-243,28 913,-434,22 946,-87,20 976,238,30 1014,120,14 1033,198,20 1103,564,23 1106,618,18 1116,445,30 1124,205,26 1182,146,21 1190,537,24 1217,-226,30 1226,-175,26 1250,-165,29 1257,-234,26 1269,-14,27 1290,560,18 1293,383,29 1304,110,28 1332,-232,30 1334,-367,28 1340,549,22 1342,-112,10 1379,493,18 1391,184,27 1411,-364,21 1426,192,0 1453,383,30 1459,-422,23 1475,271,24 1485,742,21 1485,-160,28 1498,-431,27 1528,-94,26 1535,718,30 1558,267,22 1559,-412,28 1574,64,26 1598,-261,29 1601,-226,23 1609,-198,26 1624,-37,27 1635,-256,29 1640,615,27 1649,-264,11 1650,215,28 1660,-282,28 1662,-106,25 1669,316,28 1684,-343,23 1686,-380,30 1717,-157,24 1724,144,28 1751,523,28 1751,-373,27 1756,-371,16 1758,126,21 1762,-430,19 1771,-390,24 1772,46,28 1779,-401,30 1794,515,22 1810,-304,30 1835,-298,27 1840,-344,18 1847,-254,28 1862,388,0 1892,-263,20 1904,-299,26 1909,139,30 1916,-210,29 1951,280,30 1975,451,29 1977,106,27 1985,89,8 2035,-148,30 2037,403,22 2069,453,12 2077,340,25 2131,626,24 2153,-56,29 2174,99,24 2178,-161,28 2190,-374,30 2210,-3,30 2272,302,29 2296,-296,12 2306,281,24 2308,152,25'.split(' ').map(one => { const [ra, dec, mag] = one.split(',').map(Number); return [ra / 100, dec / 10, mag / 10]; });
      const LINES = {
        UMa: 'Alp Bet Gam Del Alp|Del Eps Zet Eta', UMi: 'Alp Del Eps Zet Bet Gam Eta Zet', Cas: 'Bet Alp Gam Del Eps',
        Ori: 'Lam Alp Zet Kap Bet Del Gam Lam|Alp Gam|Zet Eps Del', Tau: 'Zet Alp The Gam Del Eps Bet|Gam Lam', Gem: 'Alp Tau Eps Mu Eta|Bet Ups Del Zet Gam|Ups Tau|Del Lam Xi',
        CMa: 'Bet Alp Omi Del Eta|Del Eps', Leo: 'Alp Eta Gam Zet Mu Eps|Gam Del Bet The Alp|Del The', Boo: 'Alp Eps Del Bet Gam Rho Alp|Alp Eta',
        Sco: 'Bet Del Pi|Del Sig Alp Tau Eps Mu Zet Eta The Iot Kap Lam', Sgr: 'Gam Eps Zet Tau Sig Phi Lam Del Gam|Del Eps|Del Phi Zet', Cyg: 'Alp Gam Bet|Zet Eps Gam Del', Lyr: 'Alp Zet Bet Gam Del Zet',
        Aql: 'Bet Alp Gam Zet|Alp Del Lam', Peg: 'Gam Alp Bet|Alp Zet The Eps|Bet Eta', And: 'Alp Del Bet Gam|Bet Mu Nu',
      };
      const PAIRS = Object.entries(LINES).flatMap(([con, text]) => text.split('|').flatMap(run => { const all = run.split(' ').map(one => con + one); return all.slice(1).map((one, i) => [all[i], one]); })).concat([['PegBet', 'AndAlp'], ['AndAlp', 'PegGam']]);
      const RAD = Math.PI / 180, SKY = '#8a94a6', size = mag => Math.max(0.28, 1.32 - 0.3 * mag);
      const dot = (K, x, y, r) => `<circle cx="${K.num(x)}" cy="${K.num(y)}" r="${K.num(r)}" fill="${K.INK}"/>`;
      // a star that has a name: small rays make it easy to pick out
      const bright = (K, x, y, r) => { const far = r * 2.1, near = r * 0.42, bits = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, at = i % 2 ? near * 1.5 : far; bits.push(`${K.num(x + Math.sin(a) * at)} ${K.num(y - Math.cos(a) * at)}`); } return `<path d="M${bits.join('L')}Z" fill="${K.INK}"/>` + dot(K, x, y, r * 0.85); };
      const stroke = (K, from, to, wide, dash, colour) => `<path d="M${K.num(from[0])} ${K.num(from[1])}L${K.num(to[0])} ${K.num(to[1])}" stroke="${colour || SKY}" stroke-width="${wide}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
      const arrow = (K, x, y, a, s, colour) => `<path d="M${K.num(x)} ${K.num(y)}L${K.num(x - s * Math.cos(a - 0.4))} ${K.num(y - s * Math.sin(a - 0.4))}L${K.num(x - s * Math.cos(a + 0.4))} ${K.num(y - s * Math.sin(a + 0.4))}Z" fill="${colour || K.INK}"/>`;
      // the sky flattened round one point, north up and east on the left, as it looks from below
      const flat = (ra, dec) => ([a, d]) => { const h = (a - ra) * 15 * RAD, p = d * RAD, q = dec * RAD, cos = Math.sin(q) * Math.sin(p) + Math.cos(q) * Math.cos(p) * Math.cos(h), k = 2 / (1 + cos); return [-k * Math.cos(p) * Math.sin(h) / RAD, -k * (Math.cos(q) * Math.sin(p) - Math.sin(q) * Math.cos(p) * Math.cos(h)) / RAD]; };
      // names look for a free place: [word, x, y, star size or null for a pattern's name, letter size, weight]; dots [x, y], runs [[x, y], [x, y]], room(x, y) is true inside the picture
      const labelled = (K, items, dots, runs, room) => {
        const spots = [], done = [];
        runs.forEach(([from, to]) => { const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.8)); for (let i = 0; i <= steps; i++) spots.push([from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps]); });
        return items.map(([word, x, y, star, z, weight]) => {
          const w = K.wideOf(K.inLang(word), z, weight) / 2, h = z * 0.4, tries = [];
          if (star == null) { tries.push([x, y, 0]); for (let far = 1.5; far < 13; far += 1.5) for (let i = 0; i < 16; i++) tries.push([x + far * Math.cos(i * Math.PI / 8), y + far * Math.sin(i * Math.PI / 8), far * 0.35]); }
          else for (const gap of [0.9, 1.8, 3]) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; tries.push([x + Math.cos(a) * (star + gap + w), y + Math.sin(a) * (star + gap + h), gap]); }
          let best = null;
          tries.forEach(([cx, cy, cost]) => {
            const inside = (px, py, pad) => Math.abs(px - cx) < w + pad && Math.abs(py - cy) < h + pad;
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([right, down]) => { if (!room(cx + right * (w + 0.6), cy + down * (h + 0.4))) cost += 60; });
            done.forEach(one => { if (Math.abs(one[0] - cx) < one[2] + w + 0.7 && Math.abs(one[1] - cy) < one[3] + h + 0.3) cost += 40; });
            dots.forEach(([px, py]) => { if (inside(px, py, 0.7)) cost += 5; });
            spots.forEach(([px, py]) => { if (inside(px, py, 0.4)) cost += 0.8; });
            if (!best || cost < best[4]) best = [cx, cy, w, h, cost];
          });
          done.push(best); return K.say(word, best[0], best[1] + z * 0.35, z, weight, 'middle');
        }).join('');
      };
      // one pattern: [constellations, middle hour, middle degree, degrees shown up and down, [[word, star or [hour, degree]], …], more, more lines]
      const pattern = (K, joined, cons, ra, dec, span, labels, more, extra) => (x, y, wide, tall) => {
        const at = flat(ra, dec), scale = tall / span, place = key => { const [a, b] = at(Array.isArray(key) ? key : STARS[key]); return [x + wide / 2 + a * scale, y + tall / 2 + b * scale]; };
        const named = labels.map(one => one[1]), mine = key => cons.includes(key.slice(0, 3)), pairs = PAIRS.filter(([a, b]) => mine(a) && mine(b));
        const keys = [...new Set(pairs.flat())], runs = pairs.concat(extra || []).map(([a, b]) => [place(a), place(b)]);
        return K.box(x, y, wide, tall, '#fff', 2) + (joined ? pairs.map(([a, b]) => stroke(K, place(a), place(b), 0.35)).join('') : '') + (more ? more(place, scale) : '')
          + keys.map(key => { const [a, b] = place(key); return (named.includes(key) ? bright : dot)(K, a, b, size(STARS[key][2])); }).join('')
          + labelled(K, labels.map(([word, key]) => [word, ...place(key), Array.isArray(key) ? null : size(STARS[key][2]), 3.1, 600]), keys.map(place), runs, (a, b) => a > x + 1 && a < x + wide - 1 && b > y + 1 && b < y + tall - 1);
      };
      // the whole sky at one moment for 45 degrees north: the middle is straight up, the edge is the horizon, east is on the left
      const LAT = 45 * RAD;
      const dome = (hour, half, midX, midY) => ([ra, dec]) => {
        const h = (hour - ra) * 15 * RAD, d = dec * RAD, up = Math.asin(Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(h));
        const a = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(LAT) - Math.cos(d) * Math.cos(h) * Math.sin(LAT)), r = half * (90 - up / RAD) / 90;
        return [midX - Math.sin(a) * r, midY - Math.cos(a) * r, up > 0];
      };
      const map = (K, joined, hour, labels) => (x, y, wide, tall) => {
        const half = tall / 2 - 4.2, midX = x + wide / 2, midY = y + tall / 2, at = dome(hour, half, midX, midY), lift = 3.4;
        let out = `<circle cx="${K.num(midX)}" cy="${K.num(midY)}" r="${K.num(half)}" fill="#fff" stroke="${K.INK}" stroke-width=".5"/>`;
        if (joined) out += PAIRS.map(([a, b]) => { const from = at(STARS[a]), to = at(STARS[b]); return from[2] && to[2] ? stroke(K, from, to, 0.3) : ''; }).join('');
        out += BRIGHT.map(one => { const [a, b, up] = at(one); return up ? dot(K, a, b, size(one[2]) * 0.8) : ''; }).join('');
        out += [...new Set(PAIRS.flat())].map(key => { const [a, b, up] = at(STARS[key]); return up && STARS[key][2] > 3 ? dot(K, a, b, 0.28) : ''; }).join('');
        const spot = key => at(typeof key === 'string' ? STARS[key] : key), star = key => size((STARS[key] || key)[2]) * 0.8;
        out += labels.filter(one => !one[2]).map(([, key]) => { const [a, b] = spot(key); return bright(K, a, b, star(key)); }).join('');
        const seen = PAIRS.map(([a, b]) => [at(STARS[a]), at(STARS[b])]).filter(([a, b]) => a[2] && b[2]), dots = BRIGHT.map(at).filter(one => one[2]);
        out += labelled(K, labels.map(([word, key, plain]) => { const [a, b] = spot(key); return [word, a, b, plain ? null : star(key), 2.75, plain ? 700 : 400]; }), dots, seen, (a, b) => Math.hypot(a - midX, b - midY) < half - 0.5);
        return out + K.say(K.inLang(W.north).slice(0, 1), midX, y + 3, lift, 700, 'middle') + K.say(K.inLang(W.south).slice(0, 1), midX, y + tall, lift, 700, 'middle') + K.say(K.inLang(W.east).slice(0, 1), midX - half - 2.4, midY + 1.2, lift, 700, 'middle') + K.say(K.inLang(W.west).slice(0, 1), midX + half + 2.6, midY + 1.2, lift, 700, 'middle');
      };
      // facing north: Polaris in the middle, the stars go round it against the clock
      const turning = (K, joined) => (x, y, wide, tall) => {
        const midX = x + wide / 2, midY = y + tall * 0.47, scale = tall / 108;
        const at = (key, hour) => { const [ra, dec] = STARS[key], h = (hour - ra) * 15 * RAD, r = (90 - dec) * scale; return [midX - Math.sin(h) * r, midY - Math.cos(h) * r]; };
        let out = K.box(x, y, wide, tall, '#fff', 2) + bright(K, ...at('UMiAlp', 0), 0.9) + K.say(W.polaris, midX + 5, midY + 13, 3.1, 600, 'middle');
        [[4.75, W.winter], [10.55, W.spring], [17.6, W.summer], [21.4, W.fall]].forEach(([hour, word]) => {
          const pairs = PAIRS.filter(([a]) => a.startsWith('UMa'));
          if (joined) out += pairs.map(([a, b]) => stroke(K, at(a, hour), at(b, hour), 0.4)).join('');
          out += [...new Set(pairs.flat())].map(key => dot(K, ...at(key, hour), size(STARS[key][2]))).join('') + stroke(K, at('UMaAlp', hour), at('UMiAlp', hour), 0.25, '1.2 1.2');
          const h = (hour - 12.3) * 15 * RAD, r = 21 * scale; out += K.say(word, midX - Math.sin(h) * r, midY - Math.cos(h) * r + 1.2, 3.3, 700, 'middle');
        });
        const ground = y + tall - 6; return out + stroke(K, [x + 4, ground], [x + wide - 4, ground], 0.5, '', K.INK) + K.say(W.horizon, midX, ground + 4, 3, 400, 'middle');
      };
      const pointers = (K, joined) => pattern(K, joined, ['UMa', 'UMi', 'Cas'], 11.6, 85, 92, [[W.polaris, 'UMiAlp'], [W.dubhe, 'UMaAlp'], [W.merak, 'UMaBet'], [W.little, [16.4, 70]], [W.dipper, [12.6, 48.5]], [W.cass, [0.95, 66]]],
        (place, scale) => { const from = place('UMaAlp'), to = place('UMiAlp'), a = Math.atan2(to[1] - from[1], to[0] - from[0]), end = [to[0] - 3 * Math.cos(a), to[1] - 3 * Math.sin(a)]; return stroke(K, place('UMaBet'), end, 0.45, '1.6 1.3', K.INK) + arrow(K, end[0], end[1], a, 2.6); }, [['UMaBet', 'UMiAlp']]);
      // the Moon: how much is lit, and on which side (north of the equator)
      const moon = (K, lit, right) => (x, y, wide, tall) => {
        const r = Math.min(wide, tall) / 2 - 1, cx = x + wide / 2, cy = y + tall / 2, n = K.num, bend = r * Math.abs(1 - 2 * lit), side = right ? 1 : 0;
        const light = lit <= 0 ? '' : lit >= 1 ? `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="#fff"/>` : `<path d="M${n(cx)} ${n(cy - r)}A${n(r)} ${n(r)} 0 0 ${side} ${n(cx)} ${n(cy + r)}A${n(bend)} ${n(r)} 0 0 ${lit > 0.5 ? side : 1 - side} ${n(cx)} ${n(cy - r)}Z" fill="#fff"/>`;
        return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="#7d8798"/>` + light + `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${K.INK}" stroke-width=".4"/>`;
      };
      const half = (K, cx, cy, r) => moon(K, 0.5, true)(cx - r - 1, cy - r - 1, 2 * r + 2, 2 * r + 2);
      const orbit = K => (x, y, wide, tall) => {
        const cx = x + wide * 0.43, cy = y + tall / 2, rx = tall * 0.62, ry = tall / 2 - 8;
        let out = `<ellipse cx="${K.num(cx)}" cy="${K.num(cy)}" rx="${K.num(rx)}" ry="${K.num(ry)}" fill="none" stroke="${SKY}" stroke-width=".3" stroke-dasharray="1.4 1.2"/>` + half(K, cx, cy, 5) + K.say(W.earth, cx, cy + 9.6, 3.2, 600, 'middle');
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; out += half(K, cx + rx * Math.cos(a), cy - ry * Math.sin(a), 2.6); }
        out += arrow(K, cx + rx * Math.cos(0.42), cy - ry * Math.sin(0.42), -2.0, 2.6, SKY);
        out += K.say(W.newmoon, cx + rx + 5, cy + 1.2, 3.3, 600) + K.say(W.first, cx, cy - ry - 4.2, 3.3, 600, 'middle') + K.say(W.full, cx - rx - 5, cy + 1.2, 3.3, 600, 'end') + K.say(W.last, cx, cy + ry + 6.8, 3.3, 600, 'middle');
        [-0.62, -0.2, 0.2, 0.62].forEach(i => { const at = cy + i * ry * 1.5; out += stroke(K, [x + wide - 4, at], [x + wide - 24, at], 0.5, '', K.INK) + arrow(K, x + wide - 26, at, Math.PI, 2.8); });
        return out + K.say(W.sunlight, x + wide - 15, y + tall - 0.5, 3.3, 600, 'middle');
      };
      const widths = [4879, 12104, 12756, 6792, 142984, 120536, 51118, 49528], slots = [13, 12.5, 12, 12, 42, 53, 16, 15.5];
      const parade = K => (x, y, wide, tall) => {
        const scale = (tall - 8) / 142984, room = wide / slots.reduce((a, b) => a + b, 0), mid = y + (tall - 8) / 2; let at = x, out = '';
        widths.forEach((width, i) => { const cx = at + slots[i] * room / 2, r = width * scale / 2; at += slots[i] * room; out += `<circle cx="${K.num(cx)}" cy="${K.num(mid)}" r="${K.num(r)}" fill="#e4eaf4" stroke="${K.INK}" stroke-width=".4"/>` + (i === 4 ? [-0.45, -0.18, 0.12, 0.42].map(k => { const b = Math.sqrt(1 - k * k) * r; return stroke(K, [cx - b, mid + k * r], [cx + b, mid + k * r], 0.4); }).join('') : '') + (i === 5 ? [1, 0.86].map(k => { const rx = (slots[i] * room / 2 - 1) * k, ry = 5 * k, b = Math.min(r, rx) * 0.98, h = ry * Math.sqrt(1 - (b / rx) ** 2); return `<path d="M${K.num(cx - b)} ${K.num(mid - h)}A${K.num(rx)} ${K.num(ry)} 0 1 0 ${K.num(cx + b)} ${K.num(mid - h)}" fill="none" stroke="${K.INK}" stroke-width=".5"/>`; }).join('') : '') + K.say(W.planets[i], cx, y + tall - 1, 2.8, 600, 'middle'); });
        return out;
      };
      const diary = K => (x, y, wide, tall) => { let out = ''; const step = wide / 10, high = tall / 3; for (let i = 0; i < 30; i++) { const cx = x + step * (i % 10 + 0.5), top = y + high * Math.floor(i / 10); out += K.say(String(i + 1), cx, top + 3, 3, 400, 'middle') + `<circle cx="${K.num(cx)}" cy="${K.num(top + 4 + (high - 5.5) / 2)}" r="${K.num(Math.min((high - 5.5) / 2, step / 2 - 1.2))}" fill="#fff" stroke="${K.INK}" stroke-width=".4"/>`; } return out; };
      const blank = K => (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 2);
      const SEASONS = {
        winter: [4.75, () => [[W.polaris, 'UMiAlp'], [W.capella, 'AurAlp'], [W.betel, 'OriAlp'], [W.alde, 'TauAlp'], [W.sirius, 'CMaAlp'], [W.procyon, 'CMiAlp'], [W.regulus, 'LeoAlp'], [W.pleiades, 'TauEta'], [W.dipper, [12.2, 62], 1], [W.cass, [0.6, 54], 1], [W.orion, [5.55, -12], 1], [W.twins, [7.1, 30], 1], [W.square, [0.2, 22], 1]]],
        spring: [10.55, () => [[W.polaris, 'UMiAlp'], [W.arcturus, 'BooAlp'], [W.spica, 'VirAlp'], [W.vega, 'LyrAlp'], [W.capella, 'AurAlp'], [W.procyon, 'CMiAlp'], [W.sirius, 'CMaAlp'], [W.regulus, 'LeoAlp'], [W.dipper, [12.4, 49], 1], [W.cass, [1.2, 56], 1], [W.lion, [11, 9], 1], [W.twins, [7.1, 24], 1]]],
        summer: [17.6, () => [[W.polaris, 'UMiAlp'], [W.vega, 'LyrAlp'], [W.deneb, 'CygAlp'], [W.altair, 'AqlAlp'], [W.arcturus, 'BooAlp'], [W.spica, 'VirAlp'], [W.antares, 'ScoAlp'], [W.dipper, [12.7, 48], 1], [W.cass, [1.3, 57], 1], [W.teapot, [18.7, -20], 1], [W.scorpion, [15.1, -27], 1]]],
        fall: [21.4, () => [[W.polaris, 'UMiAlp'], [W.vega, 'LyrAlp'], [W.deneb, 'CygAlp'], [W.altair, 'AqlAlp'], [W.capella, 'AurAlp'], [W.arcturus, 'BooAlp'], [W.pleiades, 'TauEta'], [W.fomalhaut, [22.96, -29.62, 1.16]], [W.dipper, [11.7, 46], 1], [W.cass, [1.6, 56], 1], [W.square, [23.6, 21], 1], [W.andromeda, [1.4, 30], 1]]],
      };
      const patterns = (K, joined) => ({
        orion: pattern(K, joined, ['Ori'], 5.6, 0.6, 26, [[W.betel, 'OriAlp'], [W.rigel, 'OriBet'], [W.belt, 'OriZet']]),
        bull: pattern(K, joined, ['Tau'], 4.72, 20.5, 26, [[W.alde, 'TauAlp'], [W.pleiades, 'TauEta']], place => [[0, 0], [1, 0.7], [-1, 0.8], [0.5, -1], [-0.6, -0.7], [1.6, -0.3]].map(([right, down]) => { const [a, b] = place('TauEta'); return dot(K, a + right, b + down, 0.42); }).join('')),
        twins: pattern(K, joined, ['Gem'], 7.02, 23, 27, [[W.castor, 'GemAlp'], [W.pollux, 'GemBet']]),
        lion: pattern(K, joined, ['Leo'], 10.8, 18.5, 30, [[W.regulus, 'LeoAlp'], [W.denebola, 'LeoBet']]),
        herdsman: pattern(K, joined, ['Boo'], 14.6, 29, 32, [[W.arcturus, 'BooAlp']]),
        triangle: pattern(K, joined, ['Cyg', 'Lyr', 'Aql'], 19.75, 24, 62, [[W.vega, 'LyrAlp'], [W.deneb, 'CygAlp'], [W.altair, 'AqlAlp']], place => [['LyrAlp', 'CygAlp'], ['CygAlp', 'AqlAlp'], ['AqlAlp', 'LyrAlp']].map(([a, b]) => stroke(K, place(a), place(b), 0.35, '1.3 1.2', K.INK)).join(''), [['LyrAlp', 'CygAlp'], ['CygAlp', 'AqlAlp'], ['AqlAlp', 'LyrAlp']]),
        scorpion: pattern(K, joined, ['Sco'], 16.85, -31.5, 33, [[W.antares, 'ScoAlp']]),
        teapot: pattern(K, joined, ['Sgr'], 18.6, -30, 16, []),
        horse: pattern(K, joined, ['Peg', 'And'], 23.75, 24, 58, [[W.square, [23.6, 21.5]], [W.andromeda, [1.2, 28]], [W.enif, 'PegEps']]),
      });
      // i18n-skip-end
      REF11.make(1158, 'ref-night-sky', 'The night sky: star patterns, the Moon and the planets',
        'Four maps of the sky, nine star patterns drawn from real star positions, how to find north, the phases of the Moon, the planets, meteor showers and eclipses to wait for, and a page for your own notes.',
        { web: 'drawn', group: 'nature', tags: 'class', grades: 'K3 46 79 1012' },
        [['start', 'Looking up: how to begin'], ['north', 'Finding north'], ['maps', 'The sky in four seasons'], ['patterns', 'Nine star patterns'], ['moon', 'The Moon'], ['planets', 'The planets'], ['events', 'Meteor showers and eclipses'], ['log', 'My sky notes']],
        [pBool('joined', 'Draw the lines of the star patterns', true)],
        (K, get) => {
          const joined = get('joined') !== false, shapes = patterns(K, joined), tight = { shade: true, size: 0.94 };
          const season = name => map(K, joined, SEASONS[name][0], SEASONS[name][1]());
          return {
            start: ['Looking up: how to begin',
              ['p', 'You need no telescope. A clear night, a dark place and a little patience are enough. The maps and drawings here are for Canada, the United States and other places about halfway between the equator and the North Pole.'],
              ['h', 'Before you go out'],
              ['steps', ['**Pick the night.** Clear, and with no bright Moon if you want to see many stars.', '**Pick the place.** Away from street lights. Go with an adult, and tell somebody where you are.', '**Dress for sitting still.** It feels colder than walking. Bring a blanket or a chair that leans back.', '**Let your eyes get used to the dark.** This takes 20 to 30 minutes. One look at a bright screen and you start again.', '**Use a red light to read.** Tape red plastic over a flashlight. Red light spoils your night eyes the least.', '**Begin with the brightest thing you see,** then find it on the map of the season.']],
              ['h', 'What is that light?'],
              ['table', ['How the light behaves', 'What it is'], [10, 9], [
                ['It twinkles and stays in its pattern', 'A star'],
                ['It is bright and hardly twinkles', 'A planet'],
                ['It crosses the sky in a few minutes, steady, with no flashing', 'A satellite, or the space station'],
                ['It moves and flashes, with red, green and white lights', 'An airplane'],
                ['It streaks by and is gone in a second or two', 'A meteor, also called a shooting star'],
                ['It glows green, sometimes red or purple, and slowly changes shape, mostly in the north', 'The northern lights'],
                ['It is a pale, cloudy band from one side of the sky to the other', 'The Milky Way, our own galaxy seen from inside'],
              ], tight],
              ['h', 'Good words to know'],
              ['dots', ['**Constellation:** one of the 88 areas into which astronomers divide the whole sky, most of them named after a figure.', '**Asterism:** a star pattern that is not one of the 88, such as the Big Dipper.', '**Your fist** at the end of a straight arm covers about 10 degrees of sky. From the horizon to straight up is 90 degrees: nine fists.']],
            ],
            north: ['Finding north',
              ['p', 'Polaris, the North Star, is not the brightest star, but it stays in the same place all night and all year. Face it, and you face north. East is on your right, west is on your left and south is behind you.'],
              ['pics', 2, 84, [[pointers(K, joined), 'Follow the pointers', 'Find Merak and Dubhe at the end of the bowl. Follow the line about five times as far again, and you reach Polaris.'], [turning(K, joined), 'The Big Dipper turns', 'The same seven stars on an evening in each season, when you face north. They circle Polaris once a day.']]],
              ['h', 'If you cannot find the Big Dipper'],
              ['p', 'In fall it is low and may be behind trees or houses. Look on the other side of Polaris for Cassiopeia: five bright stars in the shape of a W or an M. When one of them is low, the other is high.'],
              ['h', 'How far north am I?'],
              ['p', 'Measure with your fist how high Polaris stands above the horizon. The answer in degrees is close to your latitude. At 45 degrees north, as in Montreal or Minneapolis, it is halfway up: four and a half fists.'],
              ['h', 'One pattern, many names'],
              ['p', 'People everywhere have joined these seven stars in their own way. They are a dipper in Canada and the United States, a plough in Ireland and the United Kingdom, and the Seven Sages in India. Is there a name for them in your family or your community?'],
            ],
            maps: ['The sky in four seasons',
              ['p', 'The edge of each map is the horizon, and the middle is straight up. Hold the map in front of you and turn it until the side you are facing is at the bottom. East and west look switched because you look up at the sky, not down at the ground.'],
              ['pics', 2, 82, [
                [season('winter'), 'Winter: about 9 p.m. in mid-January'], [season('spring'), 'Spring: about 10 p.m. in mid-April'],
                [season('summer'), 'Summer: about 11 p.m. in mid-July'], [season('fall'), 'Fall: about 9 p.m. in mid-October'],
              ]],
              ['small', 'Drawn for 45 degrees north. A month later, the same sky comes two hours earlier. Planets are not on the maps because they move: a bright “star” that is not here is probably a planet.'],
            ],
            patterns: ['Nine star patterns',
              ['p', 'Every star is where it really is, with north at the top. Bigger dots are brighter stars.'],
              ['pics', 3, 37, [
                [shapes.orion, 'Orion, the hunter', 'Winter. Three stars in a row make his belt. Betelgeuse is reddish, Rigel is bluish white.'],
                [shapes.bull, 'Taurus, the bull', 'Winter. A V of stars is his face. The Pleiades are a tiny cloud of stars on his back.'],
                [shapes.twins, 'Gemini, the twins', 'Winter and spring. Two bright stars side by side are their heads.'],
                [shapes.lion, 'Leo, the lion', 'Spring. A backward question mark is his head and chest. Regulus is the dot.'],
                [shapes.herdsman, 'Boötes, the herdsman', 'Spring and summer. A kite. The curved handle of the Big Dipper points to orange Arcturus.'],
                [shapes.triangle, 'The Summer Triangle', 'Summer and fall. Three bright stars from three constellations: Lyra, Cygnus and Aquila.'],
                [shapes.scorpion, 'Scorpius, the scorpion', 'Summer, low in the south. Red Antares is the heart. The farther north you are, the less of its tail you see.'],
                [shapes.teapot, 'The Teapot', 'Summer, low in the south. Part of Sagittarius. The centre of our galaxy lies just off the spout.'],
                [shapes.horse, 'Pegasus and Andromeda', 'Fall. A great square is the body of the winged horse. Andromeda trails from one corner.'],
              ]],
            ],
            moon: ['The Moon',
              ['p', 'The Moon has no light of its own. The Sun always lights half of it, and as the Moon goes round Earth we see more or less of that half. New Moon to new Moon takes 29.5 days.'],
              ['draw', 62, orbit(K)],
              ['pics', 4, 24, [
                [moon(K, 0, true), 'New Moon', 'Rises and sets with the Sun. We cannot see it.'], [moon(K, 0.22, true), 'Waxing crescent', 'Low in the west after sunset.'], [moon(K, 0.5, true), 'First quarter', 'Rises around midday, sets around midnight.'], [moon(K, 0.8, true), 'Waxing gibbous', 'Already up at sunset.'],
                [moon(K, 1, true), 'Full Moon', 'Rises around sunset, sets around sunrise.'], [moon(K, 0.8, false), 'Waning gibbous', 'Rises after dark.'], [moon(K, 0.5, false), 'Last quarter', 'Rises around midnight, sets around midday.'], [moon(K, 0.22, false), 'Waning crescent', 'Low in the east before sunrise.'],
              ]],
              ['note', ['**Growing or shrinking?** Think D, O, C. Shaped like a D, the Moon is growing. O is full. Like a C, it is shrinking. “Waxing” means growing and “waning” means shrinking. South of the equator it is the other way round.', '**In the daytime, too.** Look for the first quarter in the afternoon and the last quarter in the morning.']],
            ],
            planets: ['The planets',
              ['p', 'Five planets can be seen without a telescope. They wander slowly among the stars, always close to the path that the Sun and the Moon take across the sky.'],
              ['table', ['Planet', 'How it looks in the sky', 'Where and when'], [4, 10, 10], [
                ['Venus', 'White, and brighter than any star', 'In the west after sunset or in the east before sunrise, never at midnight'],
                ['Jupiter', 'Bright and steady. Binoculars show up to four of its moons as tiny dots in a line.', 'At any hour of the night, depending on the month'],
                ['Mars', 'Reddish. Some months bright, some months faint.', 'Brightest about every 25 or 26 months'],
                ['Saturn', 'Steady and pale yellow. The rings need a telescope.', 'At any hour of the night, depending on the month'],
                ['Mercury', 'Small, and hard to catch', 'Very low, just after sunset or just before sunrise'],
              ], tight],
              ['h', 'All eight, drawn to the same scale'],
              ['draw', 42, parade(K)],
              ['table', ['Planet', 'Distance from the Sun, in millions of km', 'Width in km', 'One trip round the Sun', 'From one noon to the next'], [5, 7, 5, 5.5, 7], [
                ['Mercury', '58', '4,879', '88 days', '176 Earth days'], ['Venus', '108', '12,104', '225 days', '117 Earth days'], ['Earth', '150', '12,756', '365 days', '24 hours'], ['Mars', '228', '6,792', '687 days', '24.7 hours'],
                ['Jupiter', '779', '142,984', '12 years', '9.9 hours'], ['Saturn', '1,432', '120,536', '29 years', '10.7 hours'], ['Uranus', '2,867', '51,118', '84 years', '17.2 hours'], ['Neptune', '4,515', '49,528', '164 years', '16.1 hours'],
              ], tight],
              ['small', 'Uranus and Neptune need a telescope. The rings of Saturn reach even farther out than they do here.'],
            ],
            events: ['Meteor showers and eclipses',
              ['p', 'Meteors are bits of dust, mostly from comets, that burn up high in the air. The same showers come back every year. The best night may move by a day, and a bright Moon washes out the faint ones.'],
              ['table', ['Shower', 'Best night', 'What to expect'], [5, 5, 13], [
                ['Quadrantids', 'January 3 to 4', 'About 25 an hour, but only for a few hours'],
                ['Lyrids', 'April 21 to 22', 'A medium shower with some very bright ones'],
                ['Eta Aquariids', 'May 5 to 6', '10 to 30 an hour, just before dawn'],
                ['Perseids', 'August 12 to 13', '30 to 50 an hour in a dark place, on a warm night'],
                ['Orionids', 'October 21 to 22', '10 to 20 an hour'],
                ['Geminids', 'December 13 to 14', 'Usually the strongest of the year, and good before midnight'],
              ], tight],
              ['h', 'Eclipses to wait for in North America'],
              ['p', 'In an eclipse of the Moon, Earth’s shadow falls on the full Moon and may turn it copper red. In an eclipse of the Sun, the new Moon covers the Sun.'],
              ['table', ['Date', 'What is covered', 'Where'], [8.5, 5.5, 10], [
                ['January 14, 2029', 'Part of the Sun', 'Much of North America'],
                ['June 25, 2029, evening', 'The whole Moon', 'North and South America'],
                ['December 20, 2029, evening', 'The whole Moon', 'North and South America, best in the east'],
                ['March 30, 2033', 'The whole Sun', 'Alaska; part of the Sun elsewhere'],
                ['October 8, 2033, before dawn', 'The whole Moon', 'North America, best in the west'],
                ['August 6, 2036, evening', 'The whole Moon', 'North and South America'],
                ['August 22, 2044, evening', 'The whole Sun', 'Northern Canada, Montana, North Dakota'],
                ['August 12, 2045', 'The whole Sun', 'Southern United States'],
              ], tight],
              ['warn', ['Never look at the Sun without real eclipse glasses (ISO 12312-2), not even when it is almost covered. Sunglasses are not enough. Never look through binoculars, a camera or a telescope, even with the glasses on: it can hurt your eyes at once. An eclipse of the Moon is safe to watch.']],
              ['small', 'Dates for this year: amsmeteors.org for meteors, eclipse.gsfc.nasa.gov for eclipses. For the space station, look up “Spot the Station” on nasa.gov.'],
            ],
            log: ['My sky notes',
              ['h', 'My Moon month'],
              ['p', 'Start on any day. Look for the Moon, by day or by night, and shade the part that is dark. Put an X in the circle when there are clouds.'],
              ['draw', 60, diary(K)],
              ['h', 'What I saw'],
              ['table', ['Date and time', 'Where I was, and which way I faced', 'What I saw: bright or faint, colour, moving or still'], [4, 7, 11], Array.from({ length: 5 }, () => [{ pic: () => '', tall: 8.5 }, '', '']), { size: 0.94 }],
              ['h', 'A pattern of my own'],
              ['p', 'Draw the stars you see from your window. Join them your way, and give the pattern a name.'],
              ['draw', 42, blank(K)],
            ],
          };
        });
    })();
