    /**
     * Pride flags to print (1765). Dave, 27 December 2026, with a picture of 35 flags: "a separate one for printing pride flags. do not include the bdsm/fetish
     * flags", "or any others that are less about identity and more about sexualized choices rather than who we are." Left out for that: BDSM, leather, rubber and
     * polyamory. "remove the drag flag": left out as well. Left out as well: the equal sign of the Human Rights Campaign, which is the logo of that group.
     * A flag is its stripes from top to bottom, a colour or [colour, share], and what is drawn over them, on a ground of 5 by 3.
     */
    (() => {
      // i18n-skip-start
      const RAIN = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787'], round = value => +value.toFixed(3), wedge = (far, fill) => `<path d="M0 0L${far} 1.5L0 3Z" fill="${fill}"/>`, ring = (x, y, r, wide, tone) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${tone}" stroke-width="${wide}"/>`;
      const arrow = (from, fill) => `<path d="M0 0H${from}L${round(from + 1.5)} 1.5L${from} 3H0Z" fill="${fill}"/>`;
      // the A of the ally flag: its stripes, and from two thirds down the gap between its legs
      const ALLY = RAIN.map((fill, at) => { const top = at / 2, low = top + .5, side = down => round(2.5 - down * 2.5 / 3), gap = down => round(Math.max(0, down - 2) * .9), part = (list) => `<path d="M${list.map(([x, y]) => x + ' ' + y).join('L')}Z" fill="${fill}"/>`; return low <= 2 ? part([[side(top), top], [side(low), low], [5 - side(low), low], [5 - side(top), top]]) : part([[side(top), top], [side(low), low], [2.5 - gap(low), low], [2.5 - gap(top), top]]) + part([[5 - side(top), top], [5 - side(low), low], [2.5 + gap(low), low], [2.5 + gap(top), top]]); }).join('');
      // i18n-skip-end
      const FLAGS = [
        ['rainbow', 'Rainbow flag', 'The best-known pride flag, for the whole community.', RAIN],
        ['first', 'The first pride flag', 'Eight colours, made for San Francisco in 1978.', ['#ff69b4', '#ff0000', '#ff8e00', '#ffff00', '#008e00', '#00c0c0', '#400098', '#8e008e']],
        ['philadelphia', 'Philadelphia flag', 'Black and brown stripes, to include people of colour.', ['#000000', '#785017', ...RAIN]],
        ['progress', 'Progress flag', 'An arrow for transgender people and people of colour.', RAIN, arrow(.88, '#000000') + arrow(.44, '#613915') + wedge(1.5, '#74d7ee') + wedge(1.08, '#ffafc8') + wedge(.66, '#ffffff')],
        ['inclusive', 'Progress flag with the intersex circle', 'The progress flag with a yellow triangle and a purple circle.', RAIN, arrow(1.32, '#000000') + arrow(1.04, '#613915') + arrow(.76, '#74d7ee') + arrow(.48, '#ffafc8') + arrow(.2, '#ffffff') + wedge(1.42, '#ffd800') + ring(.48, 1.5, .26, .075, '#7902aa')],
        ['ally', 'Ally', 'Somebody who stands up for LGBTQ+ people.', ['#000000', '#ffffff', '#000000', '#ffffff', '#000000', '#ffffff'], ALLY],
        ['lesbian', 'Lesbian', 'A woman who loves women.', ['#d52d00', '#ff9a56', '#ffffff', '#d362a4', '#a30262']],
        ['gay', 'Gay men', 'A man who loves men.', ['#078d70', '#98e8c1', '#ffffff', '#7bade2', '#3d1a78']],
        ['bi', 'Bisexual', 'Attracted to more than one gender.', [['#d60270', 2], ['#9b4f96', 1], ['#0038a8', 2]]],
        ['pan', 'Pansexual', 'Attracted to people whatever their gender.', ['#ff218c', '#ffd800', '#21b1ff']],
        ['omni', 'Omnisexual', 'Attracted to all genders, and gender plays a part.', ['#fe9ace', '#ff53bf', '#200044', '#6760fe', '#8ea6ff']],
        ['poly', 'Polysexual', 'Attracted to several genders, but not all.', ['#f714ba', '#01d66a', '#1594f6']],
        ['asexual', 'Asexual', 'Feels little or no sexual attraction.', ['#000000', '#a3a3a3', '#ffffff', '#800080']],
        ['demisexual', 'Demisexual', 'Feels attraction only after a close bond.', [['#ffffff', 5], ['#6e0070', 2], ['#d2d2d2', 5]], wedge(1.9, '#000000')],
        ['aromantic', 'Aromantic', 'Feels little or no romantic attraction.', ['#3da542', '#a7d379', '#ffffff', '#a9a9a9', '#000000']],
        ['queer', 'Queer', 'A wide word that some people choose for themselves.', ['#000000', '#99d9ea', '#00a2e8', '#b5e61d', '#ffffff', '#ffc90e', '#fc6667', '#ffaec9', '#000000']],
        ['trans', 'Transgender', 'Has a gender that differs from the one given at birth.', ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa']],
        ['nonbinary', 'Nonbinary', 'Is not only a man or only a woman.', ['#fcf434', '#ffffff', '#9c59d1', '#2c2c2c']],
        ['genderqueer', 'Genderqueer', 'Has a gender outside the usual two.', ['#b57edc', '#ffffff', '#4a8123']],
        ['genderfluid', 'Genderfluid', 'Has a gender that can change.', ['#ff76a4', '#ffffff', '#c011d7', '#000000', '#2f3cbe']],
        ['genderflux', 'Genderflux', 'Has a gender that is stronger at some times than at others.', ['#f47694', '#f2a2b9', '#cecece', '#7ce0f7', '#3ecdf9', '#fff48d']],
        ['agender', 'Agender', 'Has no gender.', ['#000000', '#bcc4c7', '#ffffff', '#b7f684', '#ffffff', '#bcc4c7', '#000000']],
        ['neutrois', 'Neutrois', 'Has a neutral gender, or none.', ['#ffffff', '#309f4a', '#000000']],
        ['bigender', 'Bigender', 'Has two genders.', ['#c479a2', '#eda5cd', '#d6c7e8', '#ffffff', '#d6c7e8', '#9ac7e8', '#6d82d1']],
        ['trigender', 'Trigender', 'Has three genders.', ['#ff95c5', '#9581ff', '#67d966', '#9581ff', '#ff95c5']],
        ['demigender', 'Demigender', 'Feels partly connected to a gender.', ['#7f7f7f', '#c3c3c3', '#fbff74', '#ffffff', '#fbff74', '#c3c3c3', '#7f7f7f']],
        ['demiboy', 'Demiboy', 'Feels partly like a boy or a man.', ['#7f7f7f', '#c3c3c3', '#9ad9eb', '#ffffff', '#9ad9eb', '#c3c3c3', '#7f7f7f']],
        ['demigirl', 'Demigirl', 'Feels partly like a girl or a woman.', ['#7f7f7f', '#c3c3c3', '#ffaec9', '#ffffff', '#ffaec9', '#c3c3c3', '#7f7f7f']],
        ['intersex', 'Intersex', 'Born with a body that is not only male or only female.', ['#ffd800'], ring(2.5, 1.5, .75, .24, '#7902aa')]
      ];
      // i18n-skip-start
      // one flag: its top left corner and its width; turned: lying on its side, to fill an upright page
      function flag([, , , stripes, over], x, y, wide, turned, line) {
        const list = stripes.map(one => (Array.isArray(one) ? one : [one, 1])), all = list.reduce((sum, one) => sum + one[1], 0), size = wide / 5; let down = 0;
        let body = list.map(([fill, share]) => { const from = down; down += share * 3 / all; return `<rect x="0" y="${round(from)}" width="5" height="${round(down - from)}" fill="${fill}"/>`; }).join('') + (over || '') + `<rect x="0" y="0" width="5" height="3" fill="none" stroke="#555555" stroke-width="${round((line || .25) / size)}"/>`; if (line) body = WORLD_FLAGS.blackline(body, size, 5, line) + '<rect x="0" y="0" width="5" height="3" fill="none" stroke="#111111" stroke-width="' + round(line * 2 / size) + '"/>';
        return `<g transform="translate(${round(turned ? x + wide * .6 : x)} ${round(y)})${turned ? ' rotate(90)' : ''} scale(${round(size)})">${body}</g>`;
      }
      const FORMS = { 1: [1, 1], 2: [1, 2], 8: [2, 4], 15: [3, 5], 32: [4, 8] }, HIGH = 222;
      // i18n-skip-end
      REF11.make(1765, 'pride-flags', 'Pride flags to print', 'Print pride flags, one on a whole page or many on a page to cut out: 29 flags, or one of them again and again. With or without their names and what they stand for.',
        { group: 'prideFlags', tags: 'class', grades: '79 1012', web: 'drawn' }, [['flags', 'The flags']],
        [pSel('which', 'Which flag', 'all', [['all', 'All of them'], ...FLAGS.map(([id, name]) => [id, name])]), pSel('each', 'Flags on a page', '8', [['1', 'One, as large as the page'], ['2', '2'], ['8', '8'], ['15', '15'], ['32', '32']]), pSel('look', 'Look', 'colour', [['colour', 'In colour'], ['lines', 'Blackline master, to colour in']]), pBool('named', 'Name below the flag', true), pBool('means', 'What it stands for', true)],
        (K, get) => {
          const each = +get('each') || 8, [across, down] = FORMS[each] || FORMS[8], one = FLAGS.find(([id]) => id === get('which')), list = one ? Array.from({ length: each }, () => one) : FLAGS, named = get('named'), means = named && get('means') && each < 15, size = each < 3 ? 6 : each < 9 ? 4.6 : each < 16 ? 3.8 : 2.8, foot = named ? size * (means ? 2.7 : 1.5) : 0, tall = HIGH / down, pages = [];
          for (let from = 0; from < list.length; from += each) {
            const now = list.slice(from, from + each); pages.push(...(from ? [['page']] : []), ['draw', tall * Math.ceil(now.length / across), (x, y, w) => now.map((item, at) => {
              const cell = w / across, left = x + at % across * cell, top = y + Math.floor(at / across) * tall, middle = left + cell / 2, turned = each === 1, wide = turned ? Math.min(tall - 3 - foot, cell / .6) : Math.min(cell - 3, (tall - 4 - foot) / .6), under = top + (turned ? wide : wide * .6) + size * 1.1 + .6;
              return flag(item, middle - (turned ? wide * .6 : wide) / 2, top, wide, turned, get('look') === 'lines' ? (each < 3 ? .3 : each < 9 ? .24 : .19) : 0) + (named ? K.say(item[1], middle, under, K.fitSize(item[1], size, cell - 3, 700), 700, 'middle') : '') + (means ? K.say(item[2], middle, under + size * 1.15, K.fitSize(item[2], size * .78, cell - 3, 400), 400, 'middle') : '');
            }).join(''), across < 3]);
          }
          return { flags: ['Pride flags', ...pages] };
        });
    })();
