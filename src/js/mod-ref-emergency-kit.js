    // V10.1, reference sheet 10 of 50: home emergency kit and power cuts. Every page here was opened on 2026-12-22: canada.ca (Get Prepared: emergency kit checklist, car kit, pets, power outages; Health Canada: food and water in an emergency, carbon monoxide symptoms and prevention), redcross.ca (emergency kit, how many days), gov.bc.ca (kit and grab-and-go bag), ontario.ca (power outages), bchydro.com (fallen lines), toronto.ca and healthlinkbc.ca (food), ready.gov (kit, car, water, food, power outages), foodsafety.gov (keep or throw out), redcross.org (power outage, generators), ready.gov (evacuation, home fires, make a plan for kids), alberta.ca (a text may get through), myhealth.alberta.ca and medlineplus.gov (several people or pets ill), weather.gov (keeping one room warm), blog.gov.bc.ca and the redcross.ca blog (a kit on a small budget).
    // i18n-skip-start
    const KIT11 = (() => {
      const INK = 'stroke="#1b2333" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" fill="#fff"';
      // each picture is drawn in a field of 60 by 36 and set in the middle of its place
      const put = inside => (x, y, wide, tall) => { const k = Math.min(wide / 60, tall / 36); return `<g transform="translate(${(x + (wide - 60 * k) / 2).toFixed(2)} ${(y + (tall - 36 * k) / 2).toFixed(2)}) scale(${k.toFixed(4)})" ${INK}>${inside}</g>`; };
      const DARK = 'fill="#1b2333"', NONE = 'fill="none"', GREY = 'fill="#dfe3ec"';
      return {
        water: put(`<path d="M18 34V13q0-4 5-5h4V4h8v4h4q5 1 5 5v21z"/><path ${GREY} d="M18 20q6-3 13 0t13 0v14H18z"/><path ${NONE} d="M37 12h3v6"/><path d="M26 2h10v3H26z"/>`),
        food: put(`<path d="M8 11v21q9 4 18 0V11"/><ellipse cx="17" cy="11" rx="9" ry="3"/><path ${GREY} d="M8 17q9 4 18 0v9q-9 4-18 0z"/><path d="M36 13l12-8 3 4-12 8z"/><path d="M33 17l5-5 4 6-5 4z"/><circle cx="39" cy="22" r="3.6"/><path d="M42 19l11 5-2 4-11-4z"/><circle cx="39" cy="22" r="1" ${DARK}/>`),
        light: put(`<path d="M6 14h22v9H6z"/><path d="M28 14l8-4v17l-8-4z"/><path ${GREY} d="M36 10h3v17h-3z"/><path ${DARK} d="M14 16h6v2h-6z"/><path ${NONE} d="M43 18h12M42 11l10-5M42 25l10 5"/>`),
        radio: put(`<path ${NONE} d="M14 11L40 2"/><rect x="9" y="11" width="38" height="22" rx="3"/><circle cx="20" cy="22" r="7" ${GREY}/><circle cx="20" cy="22" r="2.4"/><rect x="31" y="15" width="12" height="5"/><circle cx="34" cy="26" r="2.2"/><circle cx="41" cy="26" r="2.2"/><path ${NONE} d="M47 20h5v7"/><circle cx="52" cy="28.500" r="1.600" ${DARK}/>`),
        aid: put(`<path ${NONE} d="M23 9V5q0-2 2-2h10q2 0 2 2v4"/><rect x="11" y="9" width="38" height="24" rx="3"/><path ${DARK} d="M27.500 13.500h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/>`),
        phone: put(`<rect x="10" y="3" width="17" height="30" rx="2.500"/><rect x="12.500" y="7" width="12" height="20" ${GREY}/><circle cx="18.500" cy="30" r="1" ${DARK}/><rect x="37" y="12" width="15" height="21" rx="2"/><path ${DARK} d="M45.500 15l-5 8h3.500l-1.500 7 5-9h-3.500z"/><path ${NONE} d="M44 12V8q0-3-4-3H31q-2 0-2 3v14h-2"/>`),
        warm: put(`<rect x="7" y="9" width="24" height="8" rx="4"/><rect x="7" y="17" width="24" height="8" rx="4" ${GREY}/><rect x="7" y="25" width="24" height="8" rx="4"/><path ${NONE} d="M12 29h14M12 13h14"/><path d="M38 16q0-10 7.500-10T53 16v2H38z"/><circle cx="45.500" cy="4.500" r="2.200"/><rect x="36" y="18" width="19" height="6" rx="2" ${GREY}/>`),
        papers: put(`<path d="M9 4h17l6 6v22H9z"/><path ${NONE} d="M26 4v6h6M13 15h14M13 20h14M13 25h9"/><rect x="29" y="18" width="24" height="13" ${GREY}/><circle cx="41" cy="24.500" r="3.500"/><path ${NONE} d="M32 21v0M50 28v0"/>`),
      };
    })();
    // i18n-skip-end
    REF11.make(1118, 'ref-emergency-kit', 'Home emergency kit and power cuts',
      'What to pack for three days or more, a bag for leaving fast, what to do when the power goes out, which food to keep, and a family plan to fill in.',
      { web: 'drawn', group: 'health', tags: 'home', grades: 'K3 46 79 1012' },
      [['kit', 'Home emergency kit'], ['bag', 'Grab-and-go bag and car kit'], ['outage', 'When the power goes out'], ['food', 'Food after a power cut'], ['plan', 'Family plan to fill in'], ['check', 'Checking the kit', false], ['kids', 'Page for children', false]],
      [pSel('country', 'Advice and units for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada', aDay = canada ? 4 : 1;
        // i18n-skip-start
        const people = [1, 2, 3, 4, 5, 6], litres = days => people.map(count => String(count * days * aDay));
        const site = (x, y, wide, tall) => {
          const { say, line, num, INK } = K, floor = y + tall - 9, left = x + 8, house = 52, far = x + wide - 40, dark = `stroke="${INK}" stroke-width=".5" stroke-linejoin="round"`;
          return `<path d="M${num(left)} ${num(floor)}v-20h${house}v20z" fill="#fff" ${dark}/><path d="M${num(left - 4)} ${num(floor - 20)}l${house / 2 + 4} -13 ${house / 2 + 4} 13z" fill="#dfe3ec" ${dark}/>`
            + `<path d="M${num(left + 8)} ${num(floor)}v-13h9v13zM${num(left + 30)} ${num(floor - 14)}h12v8h-12zM${num(left + 36)} ${num(floor - 14)}v8" fill="#fff" ${dark}/>`
            + line(x, floor, x + wide, floor, 0.5)
            + `<rect x="${num(far)}" y="${num(floor - 12)}" width="22" height="10" rx="1.500" fill="#dfe3ec" ${dark}/><circle cx="${num(far + 4)}" cy="${num(floor - 1.8)}" r="1.800" fill="#fff" ${dark}/><circle cx="${num(far + 18)}" cy="${num(floor - 1.8)}" r="1.800" fill="#fff" ${dark}/><path d="M${num(far + 4)} ${num(floor - 12)}v-3h14v3" fill="none" ${dark}/><path d="M${num(far + 22)} ${num(floor - 7)}h3" fill="none" ${dark}/>`
            + [0, 1, 2].map(puff => `<circle cx="${num(far + 28 + puff * 4)}" cy="${num(floor - 8 - puff * 2.5)}" r="${1.6 + puff * 0.5}" fill="none" ${dark}/>`).join('')
            + line(left + house + 2, floor - 6, far - 2, floor - 6, 0.4) + line(left + house + 2, floor - 8, left + house + 2, floor - 4, 0.4) + line(far - 2, floor - 8, far - 2, floor - 4, 0.4)
            + say(canada ? AWAY[0] : AWAY[1], (left + house + far) / 2, floor - 8.5, K.fitSize(canada ? AWAY[0] : AWAY[1], 4, far - left - house - 6), 700, 'middle')
            + say(LABELS[0], left + house / 2, y + tall - 3, 3.8, 400, 'middle') + say(LABELS[1], far + 11, y + tall - 3, 3.8, 400, 'middle');
        };
        // i18n-skip-end
        const EMPTY = { pic: () => '', tall: 5.5 }, AWAY = ['At least 6 metres (20 feet)', 'At least 20 feet (6 metres)'], LABELS = ['Your home', 'Generator, outside'];
        return {
          kit: ['Home emergency kit',
            ['p', 'Pack enough for everybody at home for at least three days. Begin with what you already have and add the rest little by little. Keep it together in a bin, a backpack or a suitcase that you can carry, and that you can find in the dark.'],
            ['pics', 4, 16, [
              [KIT11.water, 'Water'], [KIT11.food, 'Food and a can opener'], [KIT11.light, 'Something to see with'], [KIT11.radio, 'Radio'],
              [KIT11.aid, 'First aid kit'], [KIT11.phone, 'Power for the phone'], [KIT11.warm, 'Warm things'], [KIT11.papers, 'Papers and cash'],
            ]],
            ['h', 'Water and food'],
            ['ticks', [canada ? 'Drinking water: 4 litres a day for each person, for drinking, cooking and washing' : 'Drinking water: 1 gallon a day for each person, for drinking and washing', 'Food that keeps and needs no cooking: cans, energy bars, dried fruit, crackers, peanut butter', 'Some small bottles, easy to carry', 'A can opener that works by hand', 'Plates, cups and cutlery', 'Water purification tablets'], 2],
            ['h', 'Light, news and tools'],
            ['ticks', ['A flashlight for each person, wind-up or with batteries', 'A phone charger and a charged power bank', 'A radio, wind-up or with batteries', 'Extra batteries of the right sizes', 'Work gloves, a screwdriver, pliers or a wrench', 'Duct tape, scissors, plastic sheeting', 'A whistle to call for help', 'Garbage bags'], 2],
            ['h', 'Health and washing'],
            ['ticks', ['Medicines for everybody, and a copy of each prescription', 'Spare glasses, hearing aid batteries, other aids', 'Soap, hand sanitizer, wet wipes', 'Toilet paper, toothbrushes, menstrual supplies', 'A first aid kit', 'Masks against smoke and dust'], 2],
            ['h', 'Warmth, papers and money'],
            ['ticks', ['A blanket or sleeping bag for each person', 'A change of clothes and strong shoes', 'Copies of ID, insurance and health papers in a waterproof bag', 'Cash in small bills and coins: bank machines need power', 'Spare keys for the home and the car', 'The family plan, a printed map, a pen and paper'], 2],
            ['h', 'Extra things for some of us'],
            ['table', ['Who', 'Pack this too'], [5, 9], [
              ['A baby', 'Ready-to-use formula, bottles, baby food, diapers, wipes, a warm layer'],
              ['A child', 'A favourite toy, a book, cards or a puzzle'],
              ['Somebody who uses a medical device', 'A plan for days without power, made with the doctor and the device company. Spare batteries.'],
              ['Somebody who takes medicine that must stay cold', 'A cooler and gel packs. Ask the pharmacist how long it keeps.'],
              ['A pet', canada ? 'Food, a leash or carrier, medicines, litter, vaccination papers. Water: about 4 litres a day for a dog of average size, 1 litre for a cat.' : 'Food, a leash or carrier, medicines, litter, vaccination papers. Water: about 1 gallon a day for a dog of average size, 1 quart for a cat.'],
            ], { shade: true }],
            ['h', canada ? 'How much water to store, in litres' : 'How much water to store, in gallons'],
            ['table', ['People at home', '1', '2', '3', '4', '5', '6'], [4, 2, 2, 2, 2, 2, 2], [['Three days', ...litres(3)], ['One week', ...litres(7)], ['Two weeks', ...litres(14)]]],
            ['small', 'Three days is the least. In remote and northern places, plan for 7 to 10 days; where a strong earthquake is possible, for 14 days. Children, people who breastfeed and people who are ill may need more water, and everybody does in hot weather. Bottled water stays closed until you need it, in a cool, dark place.'],
          ],
          bag: ['Grab-and-go bag and car kit',
            ['p', 'After a fire, a flood or a gas leak you may have to leave within minutes. A small packed bag near the door saves time. Make one for each person who can carry one.'],
            ['h', 'In the bag'],
            ['ticks', ['Water and snacks that are ready to eat', 'Medicines and a small first aid kit', 'Phone charger and power bank', 'Small flashlight and radio, extra batteries', 'Copies of important papers', 'Cash in small bills', 'Glasses, toothbrush, soap', 'Warm clothes, rain jacket, light blanket', 'Whistle, pen and notepad', 'Map with your meeting place marked', 'For a child: a card with the child’s name and an adult’s phone number', 'For a pet: leash or carrier, food, bowl'], 2],
            ['h', 'When you are told to leave'],
            ['steps', ['Go at once. Do not wait to see if it gets worse.', 'Take the bag, your medicines, your phone and your pets.', 'If there is time, turn off the main breaker and lock the door.', 'Follow the route that the officials give. Shortcuts may be blocked.', 'Tell your contact person where you are going.']],
            ['h', 'Kit for the car'],
            ['ticks', ['Water in plastic bottles, three-quarters full so that they do not burst when they freeze', 'Food that keeps', 'Blanket, extra clothes and shoes', 'First aid kit with a seat belt cutter', 'Flashlight, whistle, phone charger', 'Small shovel, ice scraper and snow brush', 'Sand, salt or cat litter to help the tires grip', 'Jumper cables and tow rope', 'Warning light or road flares', 'Windshield washer fluid', 'Paper map', 'Fire extinguisher'], 2],
            ['small', 'Change the water in the car every six months. When a storm is coming, keep the tank at least half full or the battery charged.'],
          ],
          outage: ['When the power goes out',
            ['h', 'In the first minutes'],
            ['steps', ['Look outside. If the neighbours have light, check your own breaker panel, with dry hands and on a dry floor.', 'Call the power company or look at its outage map. Do not call 911 only because the power is out.', 'Unplug tools, computers, the television and small appliances: a surge can damage them when the power returns.', 'Leave one lamp switched on, so that you see when the power is back.', 'Turn the thermostat down. Write down the time, and keep the fridge and the freezer closed.', canada ? 'Listen to a local radio station. The WeatherCAN app gives weather warnings. Save the battery of your phone.' : 'Listen to a local radio station or NOAA Weather Radio. Save the battery of your phone.']],
            ['warn', 'Never use a barbecue, a camp stove or a generator inside a home, a garage, a shed or a tent, even with the doors open. It makes carbon monoxide, a gas that you cannot see or smell and that can kill you.'],
            ['h', 'Light, heat, cooking and power'],
            ['table', ['What you want', 'This is safe', 'This is not'], [2, 6, 5], [
              ['A light', 'Flashlights, headlamps and battery lanterns.', 'Candles, when you have any other light. A burning candle is never left alone.'],
              ['Warmth', 'Live in one room, close its door and curtains, and wear layers. A heater only if it is made for indoor use.', 'Heating with a gas stove or oven. Warming up in a car that is running in a garage.'],
              ['Cooked food', 'Food that needs no cooking. A barbecue or camp stove outside, far from doors, windows and air intakes.', 'Any outdoor stove or barbecue indoors.'],
              ['Electricity for small things', 'A charged power bank or battery station. A fuel generator only outside, with its exhaust turned away from doors and windows.', 'Plugging a generator into a wall outlet: it can kill people who work on the lines.'],
            ], { shade: true }],
            ['h', 'Where a generator may stand'],
            ['draw', 44, site],
            ['h', 'If the carbon monoxide alarm sounds'],
            ['steps', ['Everybody goes outside into fresh air at once.', 'Do not look for the cause.', 'Call 911 from outside.', 'Go back in only when a professional says that it is safe.']],
            ['small', 'Signs in people: headache, tiredness, dizziness, shortness of breath, feeling as if you have the flu. Several people, or a pet, feeling ill at the same time is a warning too. Put an alarm with a battery in the hallway outside the bedrooms.'],
            ['h', 'A power line on the ground'],
            ['p', canada ? 'Stay at least 10 metres (33 feet) away, about the length of a city bus, and call 911. It can still be live when it makes no sparks and no sound.' : 'Stay at least 35 feet away, and away from anything it touches, and call 911. It can still be live when it makes no sparks and no sound.'],
            ['h', 'Go somewhere else if'],
            ['dots', ['your home is getting too cold or too hot', 'somebody needs power for a medical device', 'the water is off and you have none left', 'the officials tell you to leave'], 2],
            ['small', 'Your city or town can tell you where there is a warming or cooling centre. Look in on neighbours who live alone.'],
            ['h', 'When the power is back'],
            ['steps', ['Turn up the heating first. Then plug in the fridge and the freezer.', 'Wait 10 to 15 minutes before you plug in the rest.', 'Be sure that the water heater is full before you turn it on.', 'Check the food (see the food page). Set the clocks, recharge the power bank and refill the kit.']],
          ],
          food: ['Food after a power cut',
            ['fields', 2, ['The power went out at:', 'The power came back at:']],
            ['table', ['With the door kept closed', 'Food stays cold for about'], [6, 5], [['Fridge', '**4 hours**'], ['Freezer, half full', '**24 hours**'], ['Freezer, full', '**48 hours**']]],
            ['warn', 'Never taste food to find out whether it is safe. Spoiled food can look and smell normal. When in doubt, throw it out.'],
            ['h', 'From the fridge'],
            ['p', canada ? 'If the fridge was off for more than 4 hours, or the food was above 4 °C (40 °F) for more than 2 hours:' : 'If the fridge was off for more than 4 hours, or the food was above 40 °F (4 °C) for more than 2 hours:'],
            ['table', ['Kind of food', 'Throw out', 'Keep'], [3, 6, 6], [
              ['Meat and fish', 'All meat, poultry, fish and seafood, raw or cooked. Cold cuts, hot dogs, opened cans.', '–'],
              ['Milk and cheese', 'Milk, cream, yogurt, soft cheese, shredded cheese, opened baby formula.', 'Hard cheese such as cheddar, Swiss or Parmesan. Processed cheese. Butter, margarine.'],
              ['Eggs', 'Eggs, also hard-cooked. Quiche, custard, pudding.', '–'],
              ['Fruits and vegetables', 'Everything that is cut or cooked, bagged salad, tofu, opened vegetable juice.', 'Whole fruits and vegetables, mushrooms, fresh herbs, dried fruit, opened fruit juice.'],
              ['Bread, pasta, rice', 'Cooked pasta, rice and potatoes. Fresh pasta, raw dough, cream pastries, cheesecake.', 'Bread, muffins, tortillas, bagels, fruit pies.'],
              ['Meals', 'Leftovers, soups, stews, casseroles, pizza, salads with egg or meat.', '–'],
              ['Sauces and spreads', canada ? 'Opened creamy dressings, pasta sauce, fish sauce. Mayonnaise that was above 10 °C (50 °F) for more than 8 hours.' : 'Opened creamy dressings, pasta sauce, fish sauce. Mayonnaise that was above 50 °F (10 °C) for more than 8 hours.', 'Peanut butter, jam, ketchup, mustard, relish, pickles, olives, soy sauce, vinegar dressings.'],
            ], { shade: true, size: 0.94 }],
            ['h', 'From the freezer'],
            ['table', ['Kind of food', 'It still has ice crystals or is as cold as a fridge', 'It was warmer than that for more than 2 hours'], [4, 4, 4], [
              ['Meat, fish, meals, soup, milk, soft cheese', 'Freeze again, or cook', 'Throw out'],
              ['Ice cream, frozen yogurt', 'Throw out', 'Throw out'],
              ['Bread, muffins, plain cakes, flour, nuts, hard cheese', 'Freeze again', 'Freeze again'],
              ['Fruit', 'Freeze again', 'Freeze again, unless it is slimy, mouldy or smells of yeast'],
              ['Vegetables', 'Freeze again', 'Throw out after 6 hours'],
            ], { shade: true, size: 0.94 }],
            ['h', 'Good to know'],
            ['dots', ['Before a storm, freeze bottles of water, not quite full. They keep the freezer cold, and later you can drink the water.', 'If the power stays off, move food from the fridge to a cooler with ice before the 4 hours are over, or to a friend who has power.', 'Do not put frozen food outside, even in winter. The sun can thaw it and animals can reach it.', 'Throw out food that flood water may have touched.', 'Ask a pharmacist before you use medicine that should have stayed cold.', 'If the tap water may not be safe, use bottled water, or bring water to a full boil for at least one minute and let it cool. This is also for brushing teeth and washing fruit.']],
          ],
          plan: ['Our family plan',
            ['p', 'Fill this in together. Put one copy in the kit and one on the fridge. In danger, call 911 first.'],
            ['h', 'Where we meet'], ['fields', 2, ['Close to home:', 'Farther away:']],
            ['h', 'Somebody out of town who takes messages'], ['fields', 2, ['Name:', 'Phone:']],
            ['small', 'If we lose each other, we all call or text this person. A text may get through when a call does not.'],
            ['h', 'Who we are'],
            ['table', ['Name', 'Phone number, if any', 'Medicines, allergies, what this person needs'], [4, 3, 6], [1, 2, 3, 4, 5].map(() => [EMPTY, EMPTY, EMPTY])],
            ['h', 'Children and pets'], ['fields', 1, ['Who picks up the children:', 'School or child care, phone:', 'Where the pets can stay:']],
            ['h', 'Our home'], ['fields', 2, ['The kit is here:', 'Main breaker:', 'Water shut-off:', 'Gas shut-off:']],
            ['small', 'Turn off the gas only if you smell gas, see damage, or are told to do so. Only a qualified person may turn it on again.'],
            ['fields', 2, ['Power company:', 'Neighbour with a key:']],
          ],
          check: ['Twice a year: check the kit',
            ['p', 'Do it on two days that are easy to remember, for example the first day of spring and of fall. Write the date at the top and tick what is done.'],
            ['table', ['What to check', 'Date:', 'Date:', 'Date:', 'Date:'], [8, 2, 2, 2, 2], [
              ['Water: in date, no leaks. Change the water in the car.', '', '', '', ''],
              ['Food: eat what is close to its date and replace it', '', '', '', ''],
              ['Flashlights and radio: turn them on. Replace the batteries.', '', '', '', ''],
              ['Power bank: charge it', '', '', '', ''],
              ['Medicines and first aid kit: in date, nothing missing', '', '', '', ''],
              ['Clothes and shoes: do they still fit the children? Right for the season?', '', '', '', ''],
              ['Baby and pet supplies: still the right size and kind', '', '', '', ''],
              ['Papers and phone numbers: still correct', '', '', '', ''],
              ['Cash: still there', '', '', '', ''],
              ['Smoke and carbon monoxide alarms: press the test button', '', '', '', ''],
              ['Practise: meet at the meeting place', '', '', '', ''],
            ], { bold: false }],
            ['h', 'A kit without a big bill'],
            ['dots', ['Collect first what is already in the house: a backpack, a blanket, a flashlight, cards.', 'Add one or two cans each time you shop.', 'Look for a radio, a lantern or a cooler second-hand.', 'Ask family and friends for things they no longer need.'], 2],
            ['h', 'Still to buy or to find'], ['lines', 1],
          ],
          kids: ['The lights went out!',
            ['p', 'Sometimes the power stops for a while. It can be strange, but people are already working to fix it. Here is what you can do.'],
            ['cards', 2, [
              ['Stay where you are', 'Call out to your grown-up. Wait until somebody has a light. Then nobody trips.'],
              ['Take your flashlight', 'Shine it at the floor, not in anybody’s eyes. Turn it off when you do not need it.'],
              ['Leave the fridge shut', 'The cold stays inside. Ask first if you are hungry.'],
              ['Keep warm', 'Put on a sweater and socks. Sit close together under a blanket.'],
              ['Stay away from fire', 'Candles, matches and stoves are only for grown-ups.'],
              ['Stay away from wires', 'Is there a wire on the ground outside? Do not go near it. Tell a grown-up at once.'],
            ]],
            ['h', 'Fun without power'],
            ['dots', ['Make shadow animals on the wall with your hands.', 'Tell a story. Everybody adds one sentence.', 'Play cards or a board game by flashlight.', 'Listen: how many different sounds can you hear?', 'Sing all the songs you know.', 'Look at the stars from the window.'], 2],
            ['h', 'I helped!'],
            ['ticks', ['I know where our flashlight is', 'I know where our family meets', 'I can say my full name and my address', 'I put something in our kit'], 2],
            ['h', 'What would you put in your own bag? Draw five things.'],
            ['draw', 52, (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 3)],
          ],
        };
      });
