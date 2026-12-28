    /**
     * V11.8, sheet 1690: songs to play (idea 11 of 27 December 2026): old songs that belong to everyone, for recorder, ukulele and piano, with the
     * notes, their letters, the words and the chords, and a second page with how to play just the notes and chords that the song needs.
     * A song is short ABC notation: C to B are the notes from middle C, c to e those above, a number is the length in quarter notes, z is a rest,
     * and "G" before a note is a chord. A word is cut into its syllables with "-"; "_" is a note without a syllable. The tunes were checked against
     * the scores on Wikipedia on 27 December 2026. The words stay in the language of the song.
     */
    (() => {
      // i18n-skip-start
      const SONGS = {
        buns: ['Hot Cross Buns', 'G', '4/4', '"G"B "D"A "G"G2|B "D"A "G"G2|"G"G/2 G/2 G/2 G/2 "D"A/2 A/2 A/2 A/2|"G"B "D"A "G"G2', 'Hot cross buns! Hot cross buns! One a pen-ny, two a pen-ny, hot cross buns!'],
        mary: ['Mary Had a Little Lamb', 'G', '4/4', '"G"B A G A|B B B2|"D"A A A2|"G"B d d2|B A G A|B B B B|"D"A A B A|"G"G4', 'Ma-ry had a lit-tle lamb, lit-tle lamb, lit-tle lamb. Ma-ry had a lit-tle lamb, its fleece was white as snow.'],
        row: ['Row, Row, Row Your Boat', 'C', '6/8', '"C"C3/2 C3/2|C D/2 E3/2|E D/2 E F/2|G3|c/2 c/2 c/2 G/2 G/2 G/2|E/2 E/2 E/2 C/2 C/2 C/2|"G"G F/2 E D/2|"C"C3', 'Row, row, row your boat, gent-ly down the stream. Mer-ri-ly, mer-ri-ly, mer-ri-ly, mer-ri-ly, life is but a dream.'],
        twinkle: ['Twinkle, Twinkle, Little Star', 'G', '4/4', '"G"G G d d|"C"e e "G"d2|"C"c c "G"B B|"D"A A "G"G2|"G"d d "C"c c|"G"B B "D"A2|"G"d d "C"c c|"G"B B "D"A2|"G"G G d d|"C"e e "G"d2|"C"c c "G"B B|"D"A A "G"G2', 'Twin-kle, twin-kle, lit-tle star, how I won-der what you are! Up a-bove the world so high, like a dia-mond in the sky. Twin-kle, twin-kle, lit-tle star, how I won-der what you are!'],
        estrellita: ['Estrellita', 'G', '4/4', '', 'Es-tre-lli-ta, bri-lla más, so-bre_el mun-do siem-pre_es-tás. Con tu luz me gui-a-rás, en la no-che bri-lla-rás. Es-tre-lli-ta, bri-lla más, so-bre_el mun-do siem-pre_es-tás.'],
        jacques: ['Frère Jacques', 'G', '4/4', '"G"G A B G|G A B G|B c d2|B c d2|d/2 e/2 d/2 c/2 B G|d/2 e/2 d/2 c/2 B G|G "D"D "G"G2|G "D"D "G"G2', 'Frè-re Jac-ques, frè-re Jac-ques, dor-mez-vous ? dor-mez-vous ? Son-nez les ma-ti-nes ! Son-nez les ma-ti-nes ! Ding, dang, dong. Ding, dang, dong.'],
        bridge: ['London Bridge', 'C', '4/4', '"C"G3/2 A/2 G F|E F G2|"G"D E F2|"C"E F G2|G3/2 A/2 G F|E F G2|"G"D2 G2|"C"E C3', 'Lon-don Bridge is fall-ing down, fall-ing down, fall-ing down. Lon-don Bridge is fall-ing down, my fair la-dy.'],
        ode: ['Ode to Joy', 'G', '4/4', '"G"B B c d|"D"d c B A|"G"G G A B|B3/2 "D"A/2 A2|"G"B B c d|"D"d c B A|"G"G G A B|"D"A3/2 "G"G/2 G2|"D"A A "G"B G|"D"A B/2 c/2 "G"B G|"D"A B/2 c/2 "G"B A|G "D"A D2|"G"B B c d|"D"d c B A|"G"G G A B|"D"A3/2 "G"G/2 G2', ''],
        lune: ['Au clair de la lune', 'G', '4/4', '"G"G G G A|B2 "D"A2|"G"G B "D"A A|"G"G4|G G G A|B2 "D"A2|"G"G B "D"A A|"G"G4|"Am"A A A A|"Em"E2 E2|"A7"A G F E|"D"D4|"G"G G G A|B2 "D"A2|"G"G B "D"A A|"G"G4', 'Au clair de la lu-ne, mon a-mi Pier-rot, prê-te-moi ta plu-me pour é-crire un mot. Ma chan-delle est mor-te, je n’ai plus de feu ; ou-vre-moi ta por-te, pour l’a-mour de Dieu.'],
        avignon: ['Sur le pont d’Avignon', 'G', '4/4', '"G"G G G2|"D"A A A2|"G"B3/2 c/2 d G|"D"F3/2 G/2 A D|"G"G G G2|"D"A A A2|"G"B3/2 c/2 d G|"D"A F "G"G2', 'Sur le pont d’A-vi-gnon, l’on y dan-se, l’on y dan-se. Sur le pont d’A-vi-gnon, l’on y dan-se tous en rond.'],
        oldman: ['This Old Man', 'C', '4/4', '"C"G E G2|G E G2|"F"A G F E|"G"D E F E/2 F/2|"C"G C C/2 C/2 C|C/2 D/2 E/2 F/2 G2|"G"G D D F|E D "C"C2', 'This old man, he played one, he played knick-knack on my thumb; with a knick-knack pad-dy-whack, give the dog a bone, this old man came roll-ing home.'],
        farm: ['Old MacDonald Had a Farm', 'G', '4/4', '"G"G G G D|"C"E E "G"D2|B B "D"A A|"G"G3 D|G G G D|"C"E E "G"D2|B B "D"A A|"G"G3 D/2 D/2|G G G D/2 D/2|G G G2|G/2 G/2 G G/2 G/2 G|G/2 G/2 G/2 G/2 G G|G G G D|"C"E E "G"D2|B B "D"A A|"G"G4', 'Old Mac-Don-ald had a farm, E - I - E - I - O! And on that farm there was a cow, E - I - E - I - O! With a moo moo here, and a moo moo there, here a moo, there a moo, ev-’ry-where a moo moo. Old Mac-Don-ald had a farm, E - I - E - I - O!'],
        jingle: ['Jingle Bells', 'G', '4/4', '"G"B B B2|B B B2|B d G3/2 A/2|B4|"C"c c c3/2 c/2|"G"c B B B/2 B/2|"D"B A A B|A2 d2|"G"B B B2|B B B2|B d G3/2 A/2|B4|"C"c c c3/2 c/2|"G"c B B B/2 B/2|"D"d d c A|"G"G4', 'Jin-gle bells, jin-gle bells, jin-gle all the way! Oh, what fun it is to ride in a one-horse o-pen sleigh, hey! Jin-gle bells, jin-gle bells, jin-gle all the way! Oh, what fun it is to ride in a one-horse o-pen sleigh!'],
        saints: ['When the Saints Go Marching In', 'G', '4/4', '"G"z G B c|d4|z G B c|d4|z G B c|d2 B2|G2 B2|"D"A4|z B B A|"G"G4|B2 d2|"C"d c3|z2 B c|"G"d2 B2|"D"G2 A2|"G"G4', 'Oh, when the saints go march-ing in, oh, when the saints go march-ing in, I want to be in that num-ber, when the saints go march-ing in.'],
        birthday: ['Happy Birthday to You', 'G', '3/4', 'D/2 D/2|"G"E D G|"D"F2 D/2 D/2|E D A|"G"G2 D/2 D/2|d B G|"C"F E c/2 c/2|"G"B "D"G A|"G"G2', 'Hap-py birth-day to you, hap-py birth-day to you, hap-py birth-day, dear (name), _ hap-py birth-day to you!'],
        grace: ['Amazing Grace', 'G', '3/4', 'D|"G"G2 B/2 G/2|B2 A|"C"G2 E|"G"D2 D|G2 B/2 G/2|B2 A|"D"d2 B|"G"d3/2 B/2 d/2 B/2|G2 D|"C"E3/2 G/2 G/2 E/2|"G"D2 D|G2 B/2 G/2|"D"B2 A|"G"G2', 'A-ma-zing _ grace! How sweet the sound that saved a _ wretch like me! I once _ was _ lost, but now _ am _ found, was blind, but _ now I see.'],
        syne: ['Auld Lang Syne', 'G', '4/4', 'D|"G"G3/2 G/2 G B|"D"A3/2 G/2 A B|"G"G3/2 G/2 B d|"C"e3 e|"G"d3/2 B/2 B G|"D"A3/2 G/2 A B|"C"G3/2 E/2 E "D"D|"G"G3 e|d3/2 B/2 B G|"D"A3/2 G/2 A e|"G"d3/2 B/2 B d|"C"e3 e|"G"d3/2 B/2 B G|"D"A3/2 G/2 A B|"C"G3/2 E/2 E "D"D|"G"G3', 'Should auld ac-quain-tance be for-got, and nev-er brought to mind? Should auld ac-quain-tance be for-got, and days of auld lang syne? For auld _ lang _ syne, my dear, for auld _ lang _ syne, we’ll take a cup of kind-ness yet, for auld _ lang _ syne.']
      };
      SONGS.estrellita[3] = SONGS.twinkle[3];
      const ORDER = ['buns', 'mary', 'jacques', 'row', 'twinkle', 'estrellita', 'ode', 'bridge', 'oldman', 'farm', 'jingle', 'saints', 'lune', 'avignon', 'birthday', 'syne', 'grace'];
      // the covered holes of a soprano recorder: 0 is the thumb, h is half a double hole, t is a thumb that opens a little (as on the fingering charts, sheet 945)
      const HOLES = { C: '0 1 2 3 4 5 6 7', D: '0 1 2 3 4 5 6', E: '0 1 2 3 4 5', F: '0 1 2 3 4 6 7', 'F#': '0 1 2 3 5 6', G: '0 1 2 3', A: '0 1 2', B: '0 1', c: '0 2', d: '2', e: 't 1 2 3 4 5' }, GERMAN = { F: '0 1 2 3 4', 'F#': '0 1 2 3 5 6 7' };
      const STRINGS = { C: [1, 0], D: [1, 2], E: [2, 0], F: [2, 1], 'F#': [2, 2], G: [2, 3], A: [3, 0], B: [3, 2], c: [3, 3], d: [3, 5], e: [3, 7] };   // ukulele: the string from the left (G C E A), and the fret
      const CHORDS = { G: ['0232', '0132', 'G B D'], C: ['0003', '0003', 'C E G'], D: ['2220', '1230', 'D F# A'], F: ['2010', '2010', 'F A C'], Am: ['2000', '2000', 'A C E'], Em: ['0432', '0321', 'E G B'], A7: ['0100', '0100', 'A C# E G'] };
      const NAMES = { fr: { C: 'do', D: 'ré', E: 'mi', F: 'fa', G: 'sol', A: 'la', B: 'si' }, es: { C: 'do', D: 're', E: 'mi', F: 'fa', G: 'sol', A: 'la', B: 'si' } }, STEP = { C: -2, D: -1, E: 0, F: 1, G: 2, A: 3, B: 4, c: 5, d: 6, e: 7 }, ALL = ['C', 'D', 'E', 'F', 'F#', 'G', 'A', 'B', 'c', 'd', 'e'];
      const CLEF = [[.02, -.42, .1], [-.42, -.18, .16], [-.5, .3, .2], [-.12, .74, .2], [.5, .68, .3], [.93, .12, .36], [.78, -.62, .3], [.12, -1.06, .2], [-.72, -.9, .26], [-1.3, -.2, .38], [-1.28, .75, .42], [-.72, 1.72, .42], [.02, 2.5, .42], [.5, 3.3, .34], [.52, 4.02, .22], [.24, 4.52, .12], [-.08, 4.1, .14], [-.18, 3.3, .15], [-.04, 2, .15], [.2, .5, .15], [.42, -1, .15], [.54, -1.9, .16], [.3, -2.52, .17], [-.2, -2.66, .18], [-.55, -2.4, .2]];
      const FLAG = [[0, 0, .3], [.16, -.6, .36], [.62, -1.15, .26], [.86, -1.75, .18], [.7, -2.55, .05]], REST = [[-.28, 1.45, .08], [.02, 1.02, .3], [.36, .6, .32], [.12, .2, .42], [-.2, -.12, .36], [.08, -.5, .24], [.42, -.86, .1]], REST2 = [[.42, -.86, .1], [.02, -.72, .3], [-.28, -.92, .38], [-.22, -1.25, .22], [.1, -1.52, .05]];
      // i18n-skip-end
      // pictures side by side in one drawing, each with its name under it
      const shelf = (K, list, tall, least) => ['draw', tall + 9, (x, y, wide) => { const each = wide / Math.max(least, list.length), from = x + (wide - each * list.length) / 2; return list.map(([body, name], at) => K.place(from + (at + .5) * each, y, body, 1) + K.say(own(name), from + (at + .5) * each, y + tall + 5.6, Math.min(5, 5 * each * .94 / Math.max(1, K.wideOf(own(name), 5, 700))), 700, 'middle')).join(''); }];
      const { en } = PUNCT, own = text => en(String(text)), nameOf = note => { const letter = note[0].toUpperCase(), table = NAMES[I18N.cur]; return (table ? table[letter] : letter) + (note[1] === '#' ? '♯' : ''); };

      /* ----- reading a song ----- */
      const read = new Map();
      function songOf(id) {
        if (read.has(id)) return read.get(id);
        const [title, key, time, text, words] = SONGS[id], beats = { '4/4': 4, '3/4': 3, '6/8': 3 }[time], syllables = words.replace(/ ([;:?!])/g, '\u00a0$1').split(/[ \n]+/).flatMap(word => (word === '-' ? [] : word.split('-').map((part, at, all) => part.replace(/(.)_(?=.)/, '$1 ') + (at < all.length - 1 ? '-' : '')))).filter(Boolean); let spot = 0;
        const bars = text.split('|').map(bar => { let at = 0; return bar.trim().split(/\s+/).map(token => { const [, chord, letter, top, low] = /^(?:"(\w+)")?([A-Ga-gz])(\d*)(?:\/(\d))?$/.exec(token), long = (+top || 1) / (+low || 1), rest = letter === 'z', note = { at, long, rest, chord: chord || '', name: key === 'G' && /F/.test(letter) ? letter + '#' : letter, step: STEP[letter] }; if (!rest) { const word = syllables[spot++] || ''; note.word = word === '_' ? '' : word; } at += long; return note; }); });
        bars.flat().forEach((note, at) => { note.nth = at; });
        const song = { title, key, time, beats, bars, spoken: !!words, left: syllables.length - spot, notes: ALL.filter(name => bars.flat().some(note => note.name === name)), chords: [...new Set(bars.flat().map(note => note.chord).filter(Boolean))] }; read.set(id, song); return song;
      }
      // i18n-skip-start
      // for the test: a bar with too much or too little in it, or a song with too few or too many syllables
      const faults = () => ORDER.flatMap(id => { const song = songOf(id), out = song.spoken && song.left ? [`${id}: ${song.left} syllables`] : []; song.bars.forEach((bar, at) => { const sum = bar.reduce((all, note) => all + note.long, 0), open = at === 0 || at === song.bars.length - 1; if (sum !== song.beats && !(open && sum < song.beats)) out.push(`${id}: bar ${at + 1}`); }); return out; });
      // i18n-skip-end

      /* ----- drawing ----- */
      function artist(K) {
        const { INK, num, line, say, place } = K, dot = (x, y, size) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(size)}" fill="${INK}"/>`;
        // a line that grows wider and thinner, through the points given: [across, up, width]
        function ribbon(points, scale, x, y, flip = 1) {
          const all = [], get = at => points[Math.max(0, Math.min(points.length - 1, at))], left = [], right = [];
          for (let part = 0; part < points.length - 1; part++) for (let step = 0; step < 10; step++) { const at = step / 10, [before, from, to, after] = [get(part - 1), get(part), get(part + 1), get(part + 2)]; all.push([0, 1, 2].map(axis => .5 * (2 * from[axis] + (to[axis] - before[axis]) * at + (2 * before[axis] - 5 * from[axis] + 4 * to[axis] - after[axis]) * at * at + (3 * from[axis] - before[axis] - 3 * to[axis] + after[axis]) * at * at * at))); }
          all.push(points[points.length - 1]);
          all.forEach((spot, at) => { const from = all[Math.max(0, at - 1)], to = all[Math.min(all.length - 1, at + 1)], long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, across = -(to[1] - from[1]) / long * spot[2] / 2, up = (to[0] - from[0]) / long * spot[2] / 2; left.push([spot[0] + across, spot[1] + up]); right.unshift([spot[0] - across, spot[1] - up]); });
          return `<path d="M${left.concat(right).map(([across, up]) => (x + across * scale).toFixed(2) + ' ' + (y - up * flip * scale).toFixed(2)).join('L')}Z" fill="${INK}"/>`;
        }
        const staff = (x, low, wide, gap) => [0, 1, 2, 3, 4].map(row => line(x, low - row * gap, x + wide, low - row * gap, .2)).join(''), clef = (x, low, gap) => ribbon(CLEF, gap, x + 1.5 * gap, low - gap) + dot(x + 1.14 * gap, low + 1.2 * gap, .36 * gap);
        const sharp = (x, y, gap) => line(x - .2 * gap, y - 1.25 * gap, x - .2 * gap, y + 1.4 * gap, .24) + line(x + .2 * gap, y - 1.4 * gap, x + .2 * gap, y + 1.25 * gap, .24) + [-.42, .42].map(part => `<path d="M${num(x - .48 * gap)} ${num(y + (part + .29) * gap)}L${num(x + .48 * gap)} ${num(y + (part - .01) * gap)}V${num(y + (part - .29) * gap)}L${num(x - .48 * gap)} ${num(y + (part + .01) * gap)}Z" fill="${INK}"/>`).join('');
        const head = (x, y, gap, long) => (long >= 4 ? `<path transform="translate(${num(x)} ${num(y)}) scale(${num(gap)})" d="M-.86 0A.86 .52 0 1 0 .86 0A.86 .52 0 1 0 -.86 0ZM-.36 -.18A.3 .44 -28 0 1 .36 .18A.3 .44 -28 0 1 -.36 -.18Z" fill="${INK}" fill-rule="evenodd"/>`
          : `<path transform="translate(${num(x)} ${num(y)}) rotate(-24) scale(${num(gap)})" d="M-.66 0A.66 .47 0 1 0 .66 0A.66 .47 0 1 0 -.66 0Z${long >= 2 ? 'M-.54 .1A.56 .2 0 1 0 .54 -.1A.56 .2 0 1 0 -.54 .1Z' : ''}" fill="${INK}" fill-rule="evenodd"/>`);
        const ledger = (x, step, low, gap) => { let out = ''; for (let row = -2; row >= step; row -= 2) out += line(x - 1.15 * gap, low - row * gap / 2, x + 1.15 * gap, low - row * gap / 2, .25); return out; };
        const rest = (x, low, gap, long) => (long >= 2 ? `<rect x="${num(x - .62 * gap)}" y="${num(low - 2.52 * gap)}" width="${num(1.24 * gap)}" height="${num(.52 * gap)}" fill="${INK}"/>` : ribbon(REST, gap, x, low - 2 * gap) + ribbon(REST2, gap, x, low - 2 * gap));
        // the notes of one beat that are shorter than a quarter note share a beam
        function notes(list, low, gap, beat) {
          let out = ''; const groups = []; list.forEach(note => { const last = groups[groups.length - 1], place2 = note.bar + '|' + Math.floor(note.at / beat + 1e-6); if (note.long < 1 && !note.rest && last && last.key === place2) last.push(note); else { const one = [note]; one.key = note.long < 1 && !note.rest ? place2 : ''; groups.push(one); } });
          groups.forEach(group => {
            if (group[0].rest) { out += rest(group[0].x, low, gap, group[0].long); return; }
            const up = group.reduce((sum, note) => sum + note.step, 0) / group.length < 4, side = up ? 1 : -1, tips = group.map(note => low - note.step * gap / 2 - side * 3.4 * gap), tip = up ? Math.min(...tips) : Math.max(...tips);
            group.forEach(note => {
              const y = low - note.step * gap / 2, stem = note.x + side * .58 * gap; out += `<g data-note="${note.nth}"><rect x="${num(note.x - 1.5 * gap)}" y="${num(y - 1.5 * gap)}" width="${num(3 * gap)}" height="${num(3 * gap)}" fill="#fff" fill-opacity="0"/>` + ledger(note.x, note.step, low, gap) + head(note.x, y, gap, note.long) + '</g>'; if (note.long < 4) out += line(stem, y - side * .2 * gap, stem, tip, .26);
              if (note.long < 1 && group.length === 1) out += ribbon(FLAG, gap, stem, tip, side); if (note.long === 1.5 || note.long === 3) out += dot(note.x + 1.15 * gap, y - (note.step % 2 ? 0 : .5 * gap), .2 * gap);
            });
            if (group.length > 1) { const from = group[0].x + side * .58 * gap, to = group[group.length - 1].x + side * .58 * gap, thick = side * .5 * gap; out += `<path d="M${num(from - .13)} ${num(tip)}H${num(to + .13)}V${num(tip + thick)}H${num(from - .13)}Z" fill="${INK}"/>`; }
          });
          return out;
        }
        return { ribbon, staff, clef, sharp, head, ledger, notes, dot, INK, num, line, say, place };
      }
      // the bars set in rows that are as even as possible, and each row as one drawing
      function music(K, song, o) {
        const A = artist(K), { num, line, say, INK } = A, gap = o.gap, wordSize = gap * 1.75, small = gap * 1.45, WIDE = 181, start = first => gap * (3.6 + (song.key === 'G' ? 1.3 : 0) + (first ? 2.4 : 0));
        const need = note => Math.max(gap * (1.9 + 1.5 * Math.sqrt(note.long)), o.words && note.word ? K.wideOf(own(note.word), wordSize) + gap * .75 : 0), wide = song.bars.map(bar => bar.reduce((sum, note) => sum + need(note), gap * 1.3));
        const fits = (from, to) => wide.slice(from, to).reduce((sum, one) => sum + one, 0) <= WIDE - start(!from), best = [[0, 0, []]]; // fewest rows, then the least empty room
        for (let to = 1; to <= wide.length; to++) { best[to] = null; for (let from = Math.max(0, to - 6); from < to; from++) { if (!best[from] || (!fits(from, to) && to - from > 1)) continue; const room = WIDE - start(!from) - wide.slice(from, to).reduce((sum, one) => sum + one, 0), now = [best[from][0] + 1, best[from][1] + room * room, best[from][2].concat([[from, to]])]; if (!best[to] || now[0] < best[to][0] || (now[0] === best[to][0] && now[1] < best[to][1])) best[to] = now; } }
        const above = gap * (o.chords ? 4.4 : 2.6), below = gap * (2.6 + (o.letters ? 2 : 0) + (o.words && song.spoken ? 2.4 : 0)), tall = above + 4 * gap + below;
        return best[wide.length][2].map(([from, to], row) => ['draw', tall, (left, topY) => {
          const low = topY + above + 4 * gap, last = to === wide.length, begin = start(!from), sum = wide.slice(from, to).reduce((all, one) => all + one, 0), stretch = Math.min(last && row ? 1.5 : 9, (WIDE - begin) / sum), right = left + begin + sum * stretch; let x = left + begin, out = A.staff(left, low, right - left, gap) + A.clef(left + gap * .3, low, gap);
          if (song.key === 'G') out += A.sharp(left + gap * 4, low - 4 * gap, gap); if (!from) { const [upper, lower] = song.time.split('/'); [upper, lower].forEach((text, at) => { out += say(own(text), left + begin - gap * 1.4, low - (at ? .12 : 2.12) * gap, 2.6 * gap, 800, 'middle'); }); }
          const list = []; song.bars.slice(from, to).forEach((bar, at) => { let spot = x + gap * .9 * stretch; bar.forEach(note => { const room = need(note) * stretch; list.push(Object.assign({}, note, { bar: at, x: spot + Math.min(room / 2, (o.words && note.word ? K.wideOf(own(note.word), wordSize) / 2 : 0) + gap * .7) })); spot += room; }); x += wide[from + at] * stretch; if (from + at + 1 < wide.length) out += line(x, low, x, low - 4 * gap, .26); });
          if (last) out += line(right - gap * .75, low, right - gap * .75, low - 4 * gap, .26) + `<rect x="${num(right - gap * .4)}" y="${num(low - 4 * gap)}" width="${num(gap * .4)}" height="${num(4 * gap)}" fill="${INK}"/>`;
          out += A.notes(list, low, gap, song.time === '6/8' ? 1.5 : 1); let y = low + gap * 3.3;
          if (o.chords) list.forEach(note => { if (note.chord) out += say(own(note.chord), note.x, topY + gap * 1.5, gap * 1.8, 800, 'middle', '#1f5fa8'); });
          if (o.letters) { list.forEach(note => { if (!note.rest) out += say(own(nameOf(note.name)), note.x, y, small, 600, 'middle', '#7a3b12'); }); y += gap * 2.1; }
          if (o.words) list.forEach((note, at) => { if (!note.word) return; const text = note.word.replace(/-$/, ''), next = list[at + 1]; out += say(own(text), note.x, y, wordSize, 500, 'middle'); if (/-$/.test(note.word) && next) { const end = note.x + K.wideOf(own(text), wordSize) / 2, to2 = next.x - (next.word ? K.wideOf(own(next.word.replace(/-$/, '')), wordSize) / 2 : 0), mid = (end + to2) / 2; out += line(mid - gap * .28, y - gap * .5, mid + gap * .28, y - gap * .5, .3); } });
          return out;
        }]);
      }
      const hole = (A, x, y, size, state) => `<circle cx="${A.num(x)}" cy="${A.num(y)}" r="${size}" fill="${state === 1 ? '#1f5fa8' : '#fff'}" stroke="${A.INK}" stroke-width=".45"/>` + (state === .5 ? `<path d="M${A.num(x)} ${A.num(y - size)}A${size} ${size} 0 0 0 ${A.num(x)} ${A.num(y + size)}Z" fill="#1f5fa8"/>` : '');
      function recorder(A, how) {
        const on = how.split(' '), shape = (path, fill) => `<path d="${path}" fill="${fill}" stroke="${A.INK}" stroke-width=".45"/>`;
        let out = shape('M-2.6 0H2.6L4.2 9V34H-4.2V9Z', '#f3e2c0') + shape('M-4.8 32.6H4.8V34.4H-4.8ZM-4.2 34.4H4.2L3.7 52.4H-3.7ZM-4.7 52.4H4.7L4 61H-4Z', '#f3e2c0') + shape('M-1.7 7H1.7V9.4H-1.7Z', '#fff') + hole(A, -7.4, 17, 1.9, on.includes('0') ? 1 : on.includes('t') ? .5 : 0);
        [17, 23, 29, 37, 43, 49, 55.5].forEach((y, at) => { const covered = on.includes(String(at + 1)) ? 1 : 0; out += at < 5 ? hole(A, 0, y, 1.8, covered) : hole(A, -1.15, y, 1.25, covered) + hole(A, 1.6, y + .2, .9, covered); }); return out;
      }
      // the neck of a ukulele with dots: [string, fret, finger]
      function neck(A, dots, frets) {
        const step = 4, left = -6, deep = 5.4; let out = `<rect x="${left}" y="6" width="${step * 3}" height="${A.num(deep * frets)}" fill="#f3e2c0"/>`; for (let fret = 1; fret <= frets; fret++) out += A.line(left, 6 + fret * deep, -left, 6 + fret * deep, .4); out += A.line(left - .3, 6, -left + .3, 6, 1.3); [0, 1, 2, 3].forEach(at => { out += A.line(left + at * step, 6, left + at * step, 6 + deep * frets, .4); });
        dots.forEach(([string, fret, finger]) => { const x = left + string * step, y = fret ? 6 + (fret - .5) * deep : 3; out += `<circle cx="${A.num(x)}" cy="${A.num(y)}" r="${fret ? 2 : 1.5}" fill="${fret ? '#1f5fa8' : '#fff'}" stroke="${A.INK}" stroke-width=".45"/>` + (fret && finger ? A.say(own(finger), x, y + 1.1, 3.1, 800, 'middle', '#fff') : ''); }); return out;
      }
      function keys(A, left, top, wide, used) {
        const white = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'c', 'd', 'e'], each = Math.min(16, wide / white.length), from = left + (wide - each * white.length) / 2, high = 46; let out = '';
        white.forEach((name, at) => { const on = used.includes(name); out += `<rect x="${A.num(from + at * each)}" y="${A.num(top)}" width="${A.num(each)}" height="${high}" fill="${on ? '#d7e6f7' : '#fff'}" stroke="${A.INK}" stroke-width=".4"/>`; if (on) out += A.say(own(nameOf(name)), from + (at + .5) * each, top + high - 5, 5.4, 800, 'middle', '#1f5fa8'); if (name === 'C') out += A.dot(from + (at + .5) * each, top + high + 3, 1); });
        [0, 1, 3, 4, 5, 7, 8].forEach(at => { const on = at === 3 && used.includes('F#'); out += `<rect x="${A.num(from + (at + 1) * each - each * .3)}" y="${A.num(top)}" width="${A.num(each * .6)}" height="29" fill="${on ? '#1f5fa8' : '#222'}" stroke="${A.INK}" stroke-width=".4"/>`; if (on) out += A.say(own(nameOf('F#')), from + (at + 1) * each, top + 25, 4, 800, 'middle', '#fff'); }); return out;
      }

      const FACTS = {
        buns: 'A call of street sellers in England, known since the 1700s. Only three notes: a good first song.', mary: 'The words are by Sarah Josepha Hale, printed in the United States in 1830.', row: 'The words were printed in the United States in 1852. It can be sung as a round: each group begins when the one before it has sung the first line.',
        twinkle: 'The words are by Jane Taylor (England, 1806). The tune is an older French one, “Ah ! vous dirai-je, maman”.', estrellita: 'Our own Spanish words to the tune of “Twinkle, Twinkle, Little Star”, an old French tune.', jacques: 'A French round from the 1700s. Four groups can sing it, each beginning two bars after the one before.',
        bridge: 'An English singing game. The words were in print in the 1700s.', ode: 'From the last part of the Ninth Symphony by Ludwig van Beethoven, first played in Vienna in 1824.', lune: 'A French song from the 1700s. The writer is not known.', avignon: 'A French song about the old bridge in the city of Avignon. Part of the bridge still stands.',
        oldman: 'An English counting song, in print since 1906. The old man plays two on my shoe, three on my knee, and so on up to ten.', farm: 'Songs like this one were sung in England in the 1700s. Choose another animal for each verse.', jingle: 'By James Lord Pierpont, printed in the United States in 1857. It is a song about a sleigh ride.', saints: 'A spiritual of Black Americans that became one of the best known jazz tunes.',
        birthday: 'The tune is from “Good Morning to All” by the sisters Mildred and Patty Hill, printed in the United States in 1893.', syne: 'Robert Burns wrote down these Scottish words in 1788. “Auld lang syne” means long ago.', grace: 'The words are by John Newton (England, 1779). They were joined to this tune in the United States in 1835.'
      };
      const TOOLS = [['recorder', 'Recorder, Baroque (English) fingering'], ['german', 'Recorder, German fingering'], ['ukulele', 'Ukulele'], ['piano', 'Piano or keyboard']], SIZES = [['1.9', 'Normal'], ['2.4', 'Large'], ['3', 'Very large']];
      const songName = id => { const { title, notes } = songOf(id); return `${title} (${notes.length})`; }; if (I18N.keep) I18N.keep(ORDER.map(songName));
      REF11.make(1690, 'songs', 'Songs to play: recorder, ukulele and piano', 'Seventeen old songs that everyone may play, from three notes up: Hot Cross Buns, Twinkle, Twinkle, Frère Jacques, Ode to Joy, Happy Birthday, Jingle Bells and more. With the notes, their names, the words and the chords, and a page that shows how to play the notes of that song.',
        { group: 'songs', tags: 'class', grades: 'K3 46 79 1012', web: 'drawn' }, [['song', 'The song'], ['how', 'How to play its notes']],
        [pSel('which', 'Song (and how many different notes it has)', 'buns', ORDER.map(id => [id, songName(id)])), pSel('tool', 'Instrument', 'recorder', TOOLS), pSel('big', 'Size of the music', '2.4', SIZES), pBool('letters', 'Names of the notes', true), pBool('words', 'Words of the song', true), pBool('chords', 'Chords above the music', true)],
        (K, get) => {
          const id = get('which'), song = songOf(id), A = artist(K), tool = get('tool'), used = song.notes, high = name => (/[a-g]/.test(name) ? TX('{1}, high', nameOf(name)) : nameOf(name)), how = [TX('{1}: how to play it', own(song.title))];
          const list = music(K, song, { gap: +get('big'), letters: get('letters'), words: get('words'), chords: get('chords') });
          if (tool === 'piano') how.push(['p', 'The notes of this song on the keys. The dot is under middle C.'], ['draw', 54, (x, y, wide) => keys(A, x, y, wide, used)], ['p', 'Put the five fingers of your right hand on five white keys side by side. Move your hand only when the song goes higher or lower.']);
          else if (tool === 'ukulele') how.push(['p', 'To play the tune, pluck one string at a time. The strings are G, C, E and A, from left to right. A white circle is an open string.'], shelf(K, used.map(name => [neck(A, [[STRINGS[name][0], STRINGS[name][1], Math.min(4, STRINGS[name][1])]], 7), high(name)]), 45, 7));
          else how.push(['p', 'A blue hole is covered. The hole at the side is for your left thumb, at the back. Your left hand is on top. Blow gently.'], shelf(K, used.map(name => [recorder(A, (tool === 'german' && GERMAN[name]) || HOLES[name]), high(name)]), 63, 7));
          if (tool === 'ukulele') how.push(['h', 'The chords'], ['p', 'To play along with a singer, strum all four strings, once for each beat, and change where a new letter stands above the music.'], shelf(K, song.chords.map(name => [neck(A, [...CHORDS[name][0]].map((fret, string) => [string, +fret, +CHORDS[name][1][string]]), 4), name]), 29, 7));
          if (tool === 'piano') how.push(['h', 'The chords'], ['table', ['Chord', 'Play these together'], [2, 7], song.chords.map(name => [`**${own(name)}**`, own(CHORDS[name][2].split(' ').map(nameOf).join('  '))])]);
          return { song: [own(song.title), ...list, ['small', FACTS[id]]], how };
        });
      REF11.songs = { ORDER, songOf, faults, chord: name => CHORDS[name][2].split(' ') };
    })();

    /**
     * Hear a song (Dave, 27 December 2026: "make sure theres a way to play the notes of the song so students can hear them"): a box above the music
     * with a Play button, the speed and the chords. The note that sounds lights up, and a note that is pressed sounds by itself. The tones are made in
     * the browser; nothing sounds until a person presses, and it stops when another page, song or window is opened.
     */
    const SONG_PLAYER = (() => {
      // i18n-skip-start
      const ID = 'songs', BOX = 'of-box song-box', NOW = 'song-now', GO = 'sw-tool song-go', PAGE = '#sheet-web ', HIGH = { C: 60, D: 62, E: 64, F: 65, 'F#': 66, G: 67, A: 69, B: 71, c: 72, d: 74, e: 76 }, LOW = { C: 48, 'C#': 49, D: 50, E: 52, 'F#': 54, F: 53, G: 55, A: 57, B: 59 }, BEATS = { row: 132, jingle: 132, saints: 144, twinkle: 100, estrellita: 100, grace: 84, ode: 108 };
      // i18n-skip-end
      const SPEEDS = [['0.5', 'Very slow'], ['0.75', 'Slow'], ['1', 'As it is sung']], hertz = midi => 440 * 2 ** ((midi - 69) / 12);
      let box = null, mark = '', speed = '0.75', chords = false, sound = null, frame = 0, audio = () => new (window.AudioContext || window.webkitAudioContext)();
      const make = (tag, words, name) => { const el = document.createElement(tag); if (words) el.textContent = TX(words); if (name) el.className = name; return el; }, songNow = () => { const P = getPaperParams(currentTemplate()); return { id: P.which, tool: P.tool, song: REF11.songs.songOf(P.which) }; };
      // one tone: a recorder holds it, a string or a key lets it fade
      function tone(context, midi, from, long, tool, loud) {
        const out = context.createGain(), blown = tool === 'recorder' || tool === 'german', parts = blown ? [[1, 1], [2, .12], [3, .05]] : [[1, 1], [2, .35], [3, .16], [4, .07]], end = from + long; out.connect(context.destination);
        out.gain.setValueAtTime(0, from); out.gain.linearRampToValueAtTime(loud, from + (blown ? .035 : .008)); if (blown) { out.gain.setValueAtTime(loud, Math.max(from + .04, end - .05)); out.gain.linearRampToValueAtTime(0, end); } else out.gain.exponentialRampToValueAtTime(.0008, Math.max(end, from + .9));
        parts.forEach(([times, much]) => { const wave = context.createOscillator(), part = context.createGain(); wave.type = 'sine'; wave.frequency.value = hertz(midi) * times; part.gain.value = much; wave.connect(part); part.connect(out); wave.start(from); wave.stop((blown ? end : Math.max(end, from + .9)) + .03); });
      }
      const pitch = (name, tool) => HIGH[name] + (tool === 'recorder' || tool === 'german' ? 12 : 0); // a soprano recorder sounds an octave higher than it is written
      // the whole song as tones from the time given; gives when each note begins and ends
      function plan(context, begin, { id, song, tool }, how) {
        const beat = 60 / (BEATS[id] || 112) / how.speed, times = []; let at = begin; song.bars.flat().forEach(note => {
          const long = note.long * beat; if (!note.rest) tone(context, pitch(note.name, tool), at, long * .94, tool, .22); if (how.chords && note.chord) REF11.songs.chord(note.chord).forEach((name, nth) => tone(context, LOW[name], at + nth * .025, Math.max(.9, beat * 1.8), 'ukulele', .07)); times.push([at, at + long, note.rest]); at += long;
        }); return { times, end: at };
      }
      const light = at => { document.querySelectorAll(PAGE + '.' + NOW).forEach(el => el.classList.remove(NOW)); if (at < 0) return; const el = document.querySelector(PAGE + `[data-note="${at}"]`); if (el) { el.classList.add(NOW); el.closest('svg').scrollIntoView({ block: 'nearest' }); } };
      function stop() { cancelAnimationFrame(frame); if (sound) { const old = sound; sound = null; old.close(); } light(-1); const go = box && box.querySelector('.song-go'); if (go) { go.textContent = TX('Play the song'); go.setAttribute('aria-pressed', 'false'); } }
      function play() {
        if (sound) { stop(); return; } let context; try { context = audio(); } catch (fault) { showToast('This browser cannot play the song.'); return; } sound = context; if (context.state === 'suspended') context.resume();
        const { times, end } = plan(context, context.currentTime + .15, songNow(), { speed: +speed, chords }), go = box.querySelector('.song-go'); go.textContent = TX('Stop'); go.setAttribute('aria-pressed', 'true'); let shown = -1;
        const follow = () => { if (sound !== context) return; const now = context.currentTime - (context.outputLatency || 0); if (now > end + .3) { stop(); return; } const at = times.findIndex(([from, to, rest]) => !rest && now >= from && now < to); if (at !== shown && at >= 0) { shown = at; light(at); } frame = requestAnimationFrame(follow); }; follow();
      }
      function one(at) { stop(); const { song, tool } = songNow(), note = song.bars.flat()[at]; if (!note || note.rest) return; const context = audio(); sound = context; if (context.state === 'suspended') context.resume(); tone(context, pitch(note.name, tool), context.currentTime + .03, .8, tool, .22); light(at); setTimeout(() => { if (sound === context) stop(); }, 1100); }
      function mount(page, tpl) {
        const now = tpl && tpl.id === ID ? [I18N.menu, JSON.stringify(getPaperParams(tpl))].join('|') : ''; if (!now) { if (box) { stop(); box.remove(); box = null; } mark = ''; return; } if (now === mark && box) return; stop(); mark = now; if (box) box.remove(); box = make('div', '', BOX);
        const row = make('div', '', 'of-add'), go = make('button', 'Play the song', GO), label = make('label', '', 'song-pick'), list = make('select'), tick = make('label', '', 'song-pick'), check = make('input'); go.type = 'button'; go.setAttribute('aria-pressed', 'false'); go.addEventListener('click', play);
        SPEEDS.forEach(([value, name]) => { const option = make('option', name); option.value = value; option.selected = value === speed; list.append(option); }); list.addEventListener('change', () => { speed = list.value; stop(); }); label.append(make('span', 'Speed'), list); check.type = 'checkbox'; check.checked = chords; check.addEventListener('change', () => { chords = check.checked; stop(); }); tick.append(check, make('span', 'With the chords'));
        row.append(go, label, tick); box.append(row, make('p', 'Each note lights up as it sounds. Press a note in the music to hear it alone.', 'of-tip')); const article = page.querySelector('article'); page.insertBefore(box, article); if (!article.songs) { article.songs = true; article.addEventListener('click', event => { const note = box && event.target.closest('[data-note]'); if (note) one(+note.dataset.note); }); }
      }
      document.addEventListener('visibilitychange', () => { if (document.hidden && sound) stop(); });
      return { mount, play, stop, plan, songNow, use(maker) { audio = maker; }, on: () => !!sound };
    })();
