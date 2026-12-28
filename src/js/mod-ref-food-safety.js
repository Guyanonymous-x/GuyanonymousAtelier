    // V10.1, reference sheet 32 of 50: food storage times and safe cooking temperatures. Every page here was opened on 2026-12-22: canada.ca (Health Canada: safe cooking temperatures, safe food storage, leftovers, safely defrosting foods, date labels, safe food handling in the home, food in an emergency, safer food choices for people at greater risk), foodsafety.gov (safe minimum internal temperatures, cold food storage chart, power outage), fsis.usda.gov (leftovers, the big thaw, food product dating, shelf-stable food, molds on food), fda.gov (storing food safely), cdc.gov (food poisoning symptoms, botulism symptoms). The United States chart has no milk, yogurt, cheese, butter or vegetables: those times are Health Canada's in both versions, and the sheet says so. Opened on 2026-12-23 for the United States version: cdc.gov (People at increased risk for food poisoning), fsis.usda.gov (Cutting boards).
    // i18n-skip-start
    const FOOD11 = (() => {
      const LOOK = 'stroke="#1b2333" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" fill="#fff"';
      // each picture is drawn in a field of 60 by 36 and set in the middle of its place
      const put = inside => { const pic = (x, y, wide, tall) => { const k = Math.min(wide / 60, tall / 36); return `<g transform="translate(${(x + (wide - 60 * k) / 2).toFixed(2)} ${(y + (tall - 36 * k) / 2).toFixed(2)}) scale(${k.toFixed(4)})" ${LOOK}>${inside}</g>`; }; return pic; };
      const high = (pic, tall) => ({ pic, tall }), DARK = 'fill="#1b2333"', NONE = 'fill="none"', GREY = 'fill="#dfe3ec"';
      const gauge = '<circle cx="50" cy="8" r="6"/><path fill="none" d="M50 8l2.500-2.500"/><circle cx="50" cy="8" r=".9" fill="#1b2333"/>';
      return {
        high,
        roast: put(`<path ${GREY} d="M6 24q-1-13 13-14 14-2 20 5 3 9-4 13-14 5-29-4z"/><path ${NONE} d="M12 17q8-4 16-2M11 22q9-3 19 0"/><path stroke-width="1.600" d="M45 11L23 20"/>${gauge}<path ${NONE} d="M3 32h40"/>`),
        burger: put(`<path ${GREY} d="M6 19q0-3 4-3h20q4 0 4 3v5q0 3-4 3H10q-4 0-4-3z"/><path ${NONE} d="M12 20h2M18 22h2M25 19h2M27 24h2M13 24h2"/><path stroke-width="1.600" d="M45 11L36 20 20 21.500"/>${gauge}<path ${NONE} d="M3 31h40"/>`),
        bird: put(`<path ${GREY} d="M7 21q0-11 13-12 12 0 17 9 1 9-8 11H14q-7-1-7-8z"/><path d="M26 29q-5-7 2-11 7-1 8 5l6 4q3-1 3 2 1 3-3 2-2 2-3-1l-5-2q-3 3-8 1z"/><path stroke-width="1.600" d="M45 11L31 21"/>${gauge}<path ${NONE} d="M3 34h44"/>`),
        cool: put(`<path d="M4 20h24l-3 9H7z"/><path ${GREY} d="M5 22.500h22l-2 6.500H7z"/><path d="M32 20h24l-3 9H35z"/><path ${GREY} d="M33 22.500h22l-2 6.500H35z"/><path ${NONE} d="M11 16q-3-3 0-6t0-6M18 16q-3-3 0-6t0-6M42 16q-3-3 0-6t0-6M49 16q-3-3 0-6t0-6"/>`),
        label: put(`<path d="M10 13h40l-3 19H13z"/><rect x="7" y="8" width="46" height="5" rx="1.500" ${GREY}/><rect x="18" y="17" width="24" height="11"/><path ${NONE} d="M21 20.500h18M21 24.500h12"/>`),
        fridge: put(`<rect x="19" y="2" width="22" height="31" rx="2"/><path ${NONE} d="M19 13h22M23 6v4M23 17v7M22 33v2M38 33v2"/><path ${NONE} d="M34 5v5M31.800 6.300l4.400 2.500M36.200 6.300l-4.400 2.500"/>`),
        hot: put(`<path d="M13 15h34v11q0 6-6 6H19q-6 0-6-6z"/><path ${GREY} d="M13 19h34v7q0 6-6 6H19q-6 0-6-6z"/><path d="M8 17h5v4H8zM47 17h5v4h-5z"/><path ${NONE} d="M22 11q-3-3 0-5t0-5M30 11q-3-3 0-5t0-5M38 11q-3-3 0-5t0-5"/>`),
        wash: put(`<path ${NONE} d="M24 3h11q5 0 5 5v3"/><path d="M36 11h8v3h-8zM18 6h8v5h-8z"/><path ${NONE} d="M38 16v4M42 16v4"/><path ${GREY} d="M10 28q4-7 12-6l16-1q4 0 3 3l-11 3h14q4 1 1 4-12 3-24 2-8 0-11-5z"/><circle cx="48" cy="24" r="2"/><circle cx="52" cy="29" r="1.400"/><circle cx="12" cy="19" r="1.800"/>`),
        apart: put(`<rect x="3" y="12" width="25" height="18" rx="3"/><circle cx="7.500" cy="16" r="1.200"/><path ${GREY} d="M9 24q0-6 7-6t8 4-5 5-10-3z"/><rect x="32" y="12" width="25" height="18" rx="3"/><circle cx="52.500" cy="16" r="1.200"/><path ${GREY} d="M36 24l10-4q2-1 2 2t-3 3l-8 1z"/><path ${NONE} d="M47 20l4-3M48 21l5 0"/><path ${NONE} stroke-dasharray="2 2" d="M30 5v28"/>`),
        // the danger zone as a long thermometer; the words come from outside this block
        zone(K, words, marks) {
          return (x, y, wide, tall) => {
            const { say, line, num, INK, fitSize } = K, cuts = [0, 0.2, 0.4, 0.76, 1].map(part => x + 6 + (wide - 12) * part), top = y + 11, high = 11, fills = ['#fff', '#fff', '#c9cfdb', '#fff'];
            const parts = words.map((word, i) => { const from = cuts[i], room = cuts[i + 1] - from, lines = [].concat(word); return `<rect x="${num(from)}" y="${num(top)}" width="${num(room)}" height="${high}" fill="${fills[i]}" stroke="${INK}" stroke-width=".5"/>` + lines.map((one, row) => say(one, from + room / 2, top + (lines.length > 1 ? 4.7 + row * 4.300 : 6.900), fitSize(one, 3.9, room - 3, i === 2 ? 700 : 400), i === 2 ? 700 : 400, 'middle')).join(''); }).join('');
            return parts + marks.map((mark, i) => line(cuts[i + 1], top - 2.5, cuts[i + 1], top + high, 0.6) + say(mark, cuts[i + 1], top - 4, 3.9, 700, 'middle')).join('');
          };
        },
        // an open fridge with a name on every shelf
        shelves(K, words) {
          return (x, y, wide, tall) => {
            const { say, line, box, num, INK, fitSize } = K, left = x + 46, inner = 58, door = 26, thin = `stroke="${INK}" stroke-width=".45" stroke-linejoin="round" stroke-linecap="round"`, floor = [0.27, 0.5, 0.72, 0.95].map(part => y + tall * part), gap = left + inner + 5;
            const shape = (d, fill) => `<path d="${d}" fill="${fill || '#fff'}" ${thin}/>`, ball = (cx, cy, r, fill) => `<circle cx="${num(cx)}" cy="${num(cy)}" r="${r}" fill="${fill || '#fff'}" ${thin}/>`;
            const tub = (at, base, w, h) => shape(`M${num(at)} ${num(base - h)}h${w}l-1.500 ${h}h${-(w - 3)}z`, '#dfe3ec') + shape(`M${num(at - 1)} ${num(base - h - 2)}h${w + 2}v2h${-(w + 2)}z`);
            const bottle = (at, base, w, h) => shape(`M${num(at)} ${num(base)}v${-h * 0.62}q0 -2 ${w * 0.3} -3v${-h * 0.2}h${w * 0.4}v${h * 0.2}q${w * 0.3} 1 ${w * 0.3} 3v${h * 0.62}z`);
            let art = box(left, y, inner, tall, '#fff', 2) + box(gap, y, door, tall, '#fff', 2);
            art += floor.slice(0, 3).map(at => line(left, at, left + inner, at, 0.6)).join('');
            // top: leftovers and food that is ready to eat
            art += tub(left + 5, floor[0], 15, 8) + tub(left + 24, floor[0], 11, 6) + tub(left + 40, floor[0], 13, 9);
            // middle: milk and a carton of eggs
            art += shape(`M${num(left + 6)} ${num(floor[1])}v-12l3.500 -4h5l3.500 4v12z`) + shape(`M${num(left + 6)} ${num(floor[1] - 12)}h12`) + shape(`M${num(left + 9.5)} ${num(floor[1] - 16)}v-2h5v2z`)
              + [0, 1, 2, 3, 4].map(egg => shape(`M${num(left + 24.5 + egg * 5.6)} ${num(floor[1] - 5)}q0 -5.500 2.300 -5.500t2.300 5.500z`)).join('') + shape(`M${num(left + 23)} ${num(floor[1] - 5.5)}h30l-1.500 5.500h-27z`, '#dfe3ec');
            // bottom shelf: raw meat in a closed box, and a fish on a tray
            art += shape(`M${num(left + 5)} ${num(floor[2] - 9)}h22v9h-22z`) + shape(`M${num(left + 8)} ${num(floor[2] - 2)}q-1 -5 6 -5t9 2 -2 3z`, '#dfe3ec') + shape(`M${num(left + 4)} ${num(floor[2] - 11)}h24v2h-24z`)
              + shape(`M${num(left + 33)} ${num(floor[2] - 9)}h21v9h-21z`) + shape(`M${num(left + 36)} ${num(floor[2] - 4)}q5 -5 11 0l4 -2.500v5l-4 -2.500q-6 5 -11 0z`, '#dfe3ec') + shape(`M${num(left + 32)} ${num(floor[2] - 11)}h23v2h-23z`);
            // the drawers: fruit and vegetables
            art += [0, 1].map(side => { const at = left + 3 + side * 27; return box(at, floor[2] + 3, 25, floor[3] - floor[2] - 2, '#fff', 1) + line(at + 9, floor[2] + 5.5, at + 16, floor[2] + 5.5, 0.7); }).join('')
              + ball(left + 10, floor[3] - 4.5, 3) + ball(left + 17, floor[3] - 4.5, 3, '#dfe3ec') + shape(`M${num(left + 35)} ${num(floor[3] - 6)}l12 2.500 -12 2.500q-2 -2.500 0 -5z`, '#dfe3ec') + shape(`M${num(left + 34)} ${num(floor[3] - 3.5)}l-2.500 -2M${num(left + 34)} ${num(floor[3] - 3.5)}l-2.500 1.500`);
            // the door: bottles and jars
            art += [0.32, 0.62, 0.92].map((part, row) => { const base = y + tall * part; return shape(`M${num(gap + 1.5)} ${num(base - 5)}h${door - 3}v5h${-(door - 3)}z`) + bottle(gap + 4, base, 5, 14) + bottle(gap + 11, base, 4.5, row === 1 ? 10 : 15) + (row ? bottle(gap + 18, base, 4.5, 12) : tub(gap + 17.5, base, 6, 6)); }).join('');
            const place = (word, side, at, toX) => { const text = [].concat(word), from = side === 'left' ? x + 42 : gap + door + 4, turn = side === 'left' ? 'end' : 'start', room = side === 'left' ? 41 : x + wide - from; return text.map((one, row) => say(one, from, at + row * 4.8 - (text.length - 1) * 2.4 + 1.3, fitSize(one, row ? 3.7 : 4, room, row ? 400 : 700), row ? 400 : 700, turn)).join('') + line(side === 'left' ? from + 1 : from - 1, at, toX, at, 0.4); };
            return art + place(words[0], 'left', floor[0] - 8, left + 3) + place(words[1], 'left', floor[1] - 7, left + 3) + place(words[2], 'left', floor[2] - 6, left + 3) + place(words[3], 'left', floor[3] - 6, left + 2) + place(words[4], 'right', y + tall * 0.45, gap + door);
          };
        },
      };
    })();
    // i18n-skip-end
    REF11.make(1140, 'ref-food-safety', 'Food: how long it keeps and how hot to cook it',
      'Safe cooking temperatures, times for the fridge, the freezer and the cupboard, dates on packages, leftovers, thawing, a tidy fridge, and what to keep or throw out.',
      { web: 'drawn', group: 'home', tags: 'home', grades: '46 79 1012' },
      [['heat', 'Safe cooking temperatures'], ['times', 'Fridge and freezer times'], ['shelf', 'Cupboard, cans and dates on packages'], ['left', 'Leftovers and thawing'], ['place', 'Where things go, and clean hands'], ['doubt', 'Keep it or throw it out'], ['ill', 'People at risk and food poisoning']],
      [pSel('country', 'Advice and units for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada', { TX } = K;
        // i18n-skip-start
        const heat = (celsius, fahrenheit) => (canada ? `${celsius}\u00a0°C (${fahrenheit}\u00a0°F)` : `${fahrenheit}\u00a0°F (${celsius}\u00a0°C)`);
        const short = (celsius, fahrenheit) => (canada ? `${celsius}\u00a0°C` : `${fahrenheit}\u00a0°F`);
        const COLD = heat(4, 40), FROZEN = heat('−18', 0), SAFE = heat(74, 165), pick = (here, there) => (canada ? here : there);
        // i18n-skip-end
        const days = (from, to) => (to ? TX('{1} to {2} days', from, to) : TX('{1} days', from)), weeks = (from, to) => (to ? TX('{1} to {2} weeks', from, to) : TX('{1} weeks', from)), months = (from, to) => (to ? TX('{1} to {2} months', from, to) : TX('{1} months', from));
        const WEEK = TX('One week'), YEAR = TX('One year'), NO = TX('Do not freeze'), POOR = TX('Does not freeze well'), TILL = canada ? TX('Until the best-before date') : TX('Until the date on the package');
        const REST = TX('{1}, then let it rest for 3 minutes', heat(63, 145));
        return {
          heat: ['Safe cooking temperatures',
            ['p', 'Meat can look done and still be too cool in the middle. A food thermometer is the only way to be sure.'],
            ['draw', 25, FOOD11.zone(K, ['Freezer', 'Fridge', ['Danger zone', 'Germs grow fast here'], 'Hot food stays here'], [short('−18', 0), short(4, 40), short(60, 140)])],
            ['table', ['Kind of food', 'Heat in the middle'], canada ? [7, 5] : [6, 6], canada ? [
              ['Beef, veal and lamb: steaks and roasts', [TX('{1} medium-rare', heat(63, 145)), TX('{1} medium', heat(71, 160)), TX('{1} well done', heat(77, 170))]],
              ['Pork: chops, roasts, ribs and ham', heat(71, 160)],
              ['Ground beef, veal, lamb or pork: burgers, meatballs, sausages', heat(71, 160)],
              ['Chicken, turkey and duck, in pieces or ground, and stuffing', SAFE],
              ['A whole chicken, turkey or duck', heat(82, 180)],
              ['Fish of any kind', heat(70, 158)],
              ['Shrimp, crab, lobster, clams, mussels, oysters', SAFE],
              ['Egg dishes, hot dogs, game such as deer, and all leftovers', SAFE],
            ] : [
              ['Beef, veal, lamb and pork: steaks, chops, roasts and raw ham', REST],
              ['Ground beef, veal, lamb or pork: burgers, meatballs, sausages', heat(71, 160)],
              ['Chicken, turkey and other poultry: whole, pieces or ground, and the stuffing', SAFE],
              ['Egg dishes such as quiche, rabbit and venison', heat(71, 160)],
              ['Eggs', 'Until the yolk and the white are firm'],
              ['Fish of any kind', [heat(63, 145), 'Or until it is no longer see-through and comes apart easily with a fork']],
              ['Shrimp, crab, lobster and scallops', 'Until the flesh is white or pearly, not see-through'],
              ['Clams, mussels and oysters', 'Until the shells open'],
              ['Casseroles, and all leftovers', SAFE],
            ], { shade: true }],
            ['h', 'Where the thermometer goes'],
            ['pics', 3, 17, [
              [FOOD11.roast, 'Steak or roast', 'Into the thickest part, as far as the middle.'],
              [FOOD11.burger, 'Burger', 'In from the side, until the tip is in the middle.'],
              [FOOD11.bird, 'Whole bird', 'Into the thickest part of the meat. Do not touch the bone.'],
            ]],
            ['dots', ['Test every piece. Wash the thermometer in warm, soapy water before each use.', 'Throw out clams, mussels and oysters that stay closed after cooking.'], 2],
          ],
          times: ['How long food keeps in the fridge and freezer',
            ['p', TX('The fridge is at {1} or colder, the freezer at {2} or colder. The fridge times are for safety. The freezer times are for taste: food that stays frozen does not become unsafe, but it dries out.', COLD, FROZEN)],
            ['h', 'Meat, poultry and fish'],
            ['table', ['Kind of food', 'In the fridge', 'In the freezer'], [6, 3, 3], canada ? [
              ['Beef', days(2, 4), months(10, 12)], ['Pork or lamb', days(2, 4), months(8, 12)], ['Ground meat', days(1, 2), months(2, 3)],
              ['Chicken or turkey, whole', days(2, 3), YEAR], ['Chicken or turkey, in pieces', days(2, 3), months(6)],
              ['Lean fish: cod, sole', days(3, 4), months(6)], ['Oily fish: salmon', days(3, 4), months(2)],
              ['Shrimp and scallops', days(1, 2), months(2, 4)], ['Clams, crab, lobster', TX('{1} to {2} hours', 12, 24), months(2, 4)],
              ['Bacon', WEEK, TX('One month')], ['Raw sausage', days(1, 2), months(1, 2)], ['Cooked ham', days(3, 4), months(2, 3)],
              ['Hot dogs, opened', WEEK, months(1, 2)], ['Hot dogs, not opened', weeks(2), months(1, 2)],
              ['Cold cuts, opened', days(3, 5), months(1, 2)], ['Cold cuts, not opened', weeks(2), months(1, 2)],
            ] : [
              ['Beef, veal, lamb or pork', days(3, 5), months(4, 12)], ['Ground meat', days(1, 2), months(3, 4)],
              ['Chicken or turkey, whole', days(1, 2), YEAR], ['Chicken or turkey, in pieces', days(1, 2), months(9)],
              ['Lean fish: cod, sole', days(1, 3), months(6, 8)], ['Oily fish: salmon', days(1, 3), months(2, 3)],
              ['Raw shrimp', days(3, 5), months(6, 18)], ['Fresh crab meat or lobster', days(2, 4), months(2, 4)],
              ['Bacon', WEEK, TX('One month')], ['Raw sausage', days(1, 2), months(1, 2)], ['Cooked ham, sliced', days(3, 5), months(1, 2)],
              ['Hot dogs, opened', WEEK, months(1, 2)], ['Hot dogs, not opened', weeks(2), months(1, 2)],
              ['Cold cuts, opened', days(3, 5), months(1, 2)], ['Cold cuts, not opened', weeks(2), months(1, 2)],
            ], { shade: true }],
            ['h', 'Cooked dishes'],
            ['table', ['Kind of food', 'In the fridge', 'In the freezer'], [6, 3, 3], canada ? [
              ['Cooked meat, stew, egg or vegetable dishes', days(3, 4), months(2, 3)], ['Cooked poultry or fish', days(3, 4), months(4, 6)], ['Soup', days(2, 3), months(4)], ['Broth and gravy', days(3, 4), months(4, 6)], ['Egg, tuna or pasta salad', days(3, 5), NO],
            ] : [
              ['Cooked meat or poultry', days(3, 4), months(2, 6)], ['Soup and stew', days(3, 4), months(2, 3)], ['Pizza', days(3, 4), months(1, 2)], ['Egg, tuna or pasta salad', days(3, 4), POOR],
            ], { shade: true }],
            ['h', 'Eggs and dairy'],
            ['table', ['Kind of food', 'In the fridge', 'In the freezer'], [6, 3, 3], [
              ['Eggs in the shell', pick(weeks(3, 4), weeks(3, 5)), NO], ['Eggs out of the shell', days(2, 4), pick(months(4), months(12))], ['Hard-boiled eggs', WEEK, POOR],
              ['Milk, not opened', TILL, weeks(6)], ['Milk, opened', days(3), NO], ['Yogurt, not opened', TILL, months(1, 2)], ['Yogurt or cottage cheese, opened', days(3), NO],
              ['Soft cheese', WEEK, POOR], ['Firm cheese', weeks(5), months(3)], ['Hard cheese', months(10), YEAR], ['Butter, opened', weeks(3), NO],
            ], { shade: true }],
            ['h', 'Vegetables'],
            ['table', ['Kind of food', 'In the fridge', 'In the freezer'], [6, 3, 3], [
              ['Carrots and celery', weeks(2), months(10, 12)], ['Green or yellow beans', days(5), months(8)], ['Leaf lettuce', days(3, 7), NO], ['Iceberg lettuce', weeks(1, 2), NO], ['Zucchini and other summer squash', WEEK, months(10, 12)], ['Tomatoes', 'Not in the fridge', months(2)],
            ], { shade: true }],
            ['small', canada ? 'The times are those of Health Canada. United States charts differ by a day or two for some foods.' : 'Meat, fish, eggs and cooked food: the times of FoodSafety.gov. That chart has no milk, cheese, butter or vegetables, so those times are Health Canada’s.'],
          ],
          shelf: ['In the cupboard, and dates on packages',
            ['p', 'A cupboard for food is cool and dry. Not above or beside the stove, not under the sink, not in a damp garage or basement. Put new cans at the back and use the old ones first.'],
            ['table', ['Cans and jars', 'Not opened', 'Opened, in the fridge'], [6, 3, 3], [
              ['Low in acid: meat, stew, soup, corn, beans, peas, carrots, pumpkin', TX('{1} to {2} years', 2, 5), days(3, 4)],
              ['High in acid: tomatoes, fruit, juice, pickles', months(12, 18), days(5, 7)],
              ['Canned at home', months(12), days(3, 4)],
            ], { shade: true }],
            ['warn', 'A can or jar that leaks, bulges, is dented or has a hole goes in the garbage. Do not taste it.'],
            ['h', 'What the date means'],
            ['table', ['On the package', 'What it tells you', 'After that date'], [3, 5, 4], canada ? [
              ['Best before', 'How long the food stays fresh if the package is closed and stored as the label says. It is on foods that keep for 90 days or less.', 'You may still buy it and eat it. It can lose taste and vitamins.'],
              ['Packaged on', 'The day the store packed it.', 'Count the days with the tables on this sheet.'],
              ['Use by', 'Only on fresh yeast, in place of “best before”.', 'The same as “best before”.'],
              ['Expiration', 'On baby formula, meal replacements, nutritional supplements and special liquid diets.', 'Throw it out. Do not use it.'],
            ] : [
              ['Best if used by', 'When the taste and quality are best. It is not a safety date.', 'You may still eat it if it was stored well and shows no sign of spoiling.'],
              ['Sell-by', 'How long the store shows it. It is for the store, not for you.', 'Count the days with the tables on this sheet.'],
              ['Use-by', 'The last day of best quality. It is a safety date only on baby formula.', 'Baby formula: do not use it. Other foods: look at how they were stored.'],
              ['Freeze-by', 'When to freeze it to keep the best quality.', 'It is not a safety date.'],
            ], { shade: true }],
            ['p', 'The date is for a closed package only. Once it is open, use the times in the tables, even if the date is later.'],
            ...(canada ? [
              ['h', 'Reading the month on a Canadian package'],
              ['p', 'The month has two letters that work in English and in French. The year, if there is one, comes first and the day comes last: 27 MR 09 is March 9, 2027.'],
              ['table', null, [1, 1, 1, 1], [
                ['**JA** January', '**FE** February', '**MR** March', '**AL** April'], ['**MA** May', '**JN** June', '**JL** July', '**AU** August'], ['**SE** September', '**OC** October', '**NO** November', '**DE** December'],
              ], { bold: false }],
            ] : []),
          ],
          left: ['Leftovers and thawing',
            ['p', pick('Leftovers can look and smell fine and still make you sick. What counts is how fast they are cooled and how many days they have been in the fridge.', 'Leftovers can look and smell fine and still make you sick. What counts is how fast they are cooled and how many days they have been in the fridge.')],
            ['cards', 2, [
              ['1. Cool it fast', canada ? 'Divide hot food into shallow containers. Put it in the fridge within 2 hours, or within 1 hour on a hot day.' : TX('Divide hot food into shallow containers. Put it in the fridge within 2 hours, or within 1 hour if it is hotter than {1}.', '90\u00a0°F (32\u00a0°C)'), FOOD11.high(FOOD11.cool, 20)],
              ['2. Cover it and write the date', 'What it is, and the day it was cooked. A piece of tape and a pen are enough.', FOOD11.high(FOOD11.label, 20)],
              ['3. Use it soon', pick('Eat it within 2 to 4 days, or freeze it. Keep it above raw meat, never under it.', 'Eat it within 3 to 4 days, or freeze it. Keep it above raw meat, never under it.'), FOOD11.high(FOOD11.fridge, 20)],
              ['4. Heat it all the way through', TX('It must reach {1} in the middle. Soup and gravy must boil. Stir often, and heat only what you will eat.', SAFE), FOOD11.high(FOOD11.hot, 20)],
            ]],
            ['h', 'Three safe ways to thaw'],
            ['table', ['Where', 'How', 'Then'], [2, 6, 4], [
              ['In the fridge', pick('The safest way. Put it on a plate on the bottom shelf. Most meat needs a day. A turkey needs a day for every 2.5 kg (5 pounds).', 'The safest way. Put it on a plate on the bottom shelf. A pound of meat needs a day. A turkey needs a day for every 5 pounds (2.5 kg).'), pick('Cook it as soon as it is thawed.', 'Cook ground meat, poultry and fish within 1 or 2 days, other meat within 3 to 5 days.')],
              ['In cold water', 'In a bag that does not leak, all of it under water. Change the water every 30 minutes.', 'Cook it at once.'],
              ['In the microwave', 'Take off the store package. Use a dish made for the microwave.', 'Cook it at once.'],
            ], { shade: true }],
            ['warn', 'Never thaw food on the counter or in hot water. The outside gets warm enough for germs while the middle is still frozen.'],
            ['p', canada ? 'Freezing it again: only if there are still ice crystals on it. Food that has thawed completely is not frozen again.' : 'Freezing it again: food thawed in the fridge may be frozen again, but it loses some quality. Food thawed in water or in the microwave must be cooked first.'],
          ],
          place: ['Where things go in the fridge',
            ['draw', 78, FOOD11.shelves(K, [['Top shelf', 'Leftovers, food', 'ready to eat'], ['Middle shelf', 'Milk, and eggs', 'in their carton'], ['Bottom shelf', 'Raw meat and fish,', 'in closed boxes'], ['Drawers', 'Fruit, vegetables'], ['Door', 'The warmest place:', 'for sauces and drinks']])],
            ['dots', ['Raw meat goes at the bottom so that nothing can drip on other food.', 'Leave some room between things. Cold air has to move.', 'Keep a thermometer in the fridge and look at it once a week.', 'Wipe up spills at once, and keep food covered.'], 2],
            ['h', 'Clean hands, clean boards'],
            ['cards', 2, [
              ['Wash', ['Hands with soap and warm water for 20 seconds, before and after you touch food.', 'Fruit and vegetables under cool running water. Scrub firm ones, such as potatoes and melons, with a brush.'], FOOD11.high(FOOD11.wash, 19)],
              ['Keep raw food apart', ['One board for raw meat and fish, another for bread, fruit and vegetables.', 'Never put cooked food back on the plate that held it raw.'], FOOD11.high(FOOD11.apart, 19)],
            ]],
            ['note', ['**Cleaning mixture for counters, boards and the sink**', canada ? 'Pour 5 mL (1 teaspoon) of household bleach without scent into 750 mL (3 cups) of water, never the water into the bleach. Label the bottle. Wash with soap first, spray, wait a few minutes, then rinse with clean water. Do not mix bleach with any other cleaner.' : 'Mix 1 tablespoon (15 mL) of liquid chlorine bleach without scent into 1 gallon (about 4 L) of water. Wash with soap first, flood the surface, let it stand for a few minutes, then rinse with clean water and let it dry. Do not mix bleach with any other cleaner.']],
          ],
          doubt: ['Keep it or throw it out',
            ['warn', 'When in doubt, throw it out. You cannot see, smell or taste the germs that make you sick. Never taste food to find out whether it is safe.'],
            ['h', 'It stood on the counter'],
            ['p', canada ? 'Meat, fish, eggs, milk, cooked food and cut fruit: throw it out after 2 hours, or after 1 hour in a warm place.' : TX('Meat, fish, eggs, milk, cooked food and cut fruit: throw it out after 2 hours, or after 1 hour if it is hotter than {1}.', '90\u00a0°F (32\u00a0°C)')],
            ['h', 'The power went out'],
            ['p', 'Keep the doors closed. A closed fridge stays cold for about 4 hours, a full freezer for about 48 hours and a half-full freezer for about 24 hours.'],
            ['table', ['Keep', 'Throw out if it was warm for 2 hours'], [1, 1], [
              ['Butter, hard cheese, processed cheese', 'Milk, cream, yogurt, soft or grated cheese'],
              ['Whole fruit and vegetables', 'Cut fruit, cut or cooked vegetables'],
              ['Bread, rolls, cakes without cream', 'Cooked rice, pasta and potatoes'],
              ['Jam, mustard, ketchup, pickles, peanut butter', 'Meat, fish, eggs, soup, stew, pizza'],
              ['Frozen food that still has ice crystals or is as cold as the fridge: freeze it again', 'Ice cream that melted'],
            ], { bold: false }],
            ['h', 'There is mould on it'],
            ['table', ['Kind of food', 'What to do'], [4, 8], [
              ['Hard cheese in one piece', ['Cut off at least 2.5 cm (1 inch) around and under the spot. Keep the knife out of the mould. Use fresh wrap.', 'Mould does not grow deep into hard food.']],
              ['Soft, sliced or grated cheese, cold cuts, bacon, hot dogs, leftovers', 'Throw it out. This food is moist, so mould and germs spread below the surface.'],
            ], { shade: true }],
            ['h', 'Grey, dry spots on frozen food'],
            ['p', 'This is freezer burn. The food was not wrapped tightly and dried out. It is safe, but it does not taste as good.'],
          ],
          ill: ['People at risk, and food poisoning',
            ['p', canada ? 'Anyone can get food poisoning. It is more dangerous during pregnancy, for children of 5 and under, for people of 60 and over, and for anyone whose body has trouble fighting illness. When you cook for them, choose from the left side.' : 'Anyone can get food poisoning. It is more dangerous during pregnancy, for children under 5, for people of 65 and over, and for anyone whose body has trouble fighting illness. When you cook for them, choose from the left side.'],
            ['table', ['Safer', 'Better not'], [1, 1], [
              ['Eggs with a firm yolk', 'Runny or raw eggs, homemade mayonnaise, raw cookie dough'],
              ['Cheddar, Parmesan, cottage cheese and cream cheese from pasteurized milk', 'Brie, Camembert, feta and blue cheese, unless they are cooked'],
              ['Pasteurized milk, juice and cider', 'Raw milk, unpasteurized juice and cider'],
              ['Cold cuts and hot dogs heated until they steam', 'Ham, turkey breast or bologna straight from the package'],
              ['Cooked fish and shellfish, canned salmon and tuna', 'Raw fish such as sushi, raw oysters, smoked fish from the fridge'],
              ['Cooked sprouts', 'Raw sprouts'],
            ], { bold: false }],
            ['warn', 'No honey before the first birthday, not even a little on a spoon.'],
            ['h', 'Signs of food poisoning'],
            ['p', 'Upset stomach, throwing up, cramps, diarrhea and fever. It can start after a few hours or only after several days. Most people get better on their own. Drink plenty so that you do not dry out.'],
            ['h', 'See a doctor'],
            ['dots', ['Blood in the diarrhea', 'Diarrhea for more than 3 days', TX('A fever over {1}', heat(39, 102)), 'Throwing up so often that no drink stays down', 'Very little urine, a dry mouth, dizzy when standing up', 'Pregnant, with a fever and aches as with the flu'], 2],
            ['warn', 'Go to emergency at once, or call 911: blurred or double vision, drooping eyelids, slurred speech, trouble swallowing or breathing, weak muscles. This can be botulism, a rare poisoning from food that was badly canned or stored.'],
            ['p', canada ? 'If you think that a food made you sick, tell your local public health unit.' : 'If you think that a food made you sick, tell your local health department. Questions about meat, poultry or eggs: USDA Meat and Poultry Hotline, 1-888-674-6854.'],
            ['small', 'This page is general information. For your own health, ask a doctor, a nurse or a pharmacist.'],
          ],
        };
      });
