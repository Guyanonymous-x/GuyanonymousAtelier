    // V10.1, reference sheet 1 of 50 (1109): first aid at a glance. Every page here was opened on 2026-12-22: redcross.ca "First aid facts over myths" (heart attack, RICE, good-faith laws, CPR, AED, burns, nosebleed, choking, seizure, fast breathing) and its poster "Helping a choking adult"; heartandstroke.ca "Signs of a heart attack", "Signs of stroke", the CPR poster and its guidelines FAQ (rate and depth); redcross.org Learn First Aid pages (adult and child choking, infant choking, adult and child cardiac arrest, life-threatening bleeding, wounds, burns, nosebleeds, seizures, fainting, anaphylaxis, heat stroke, heat exhaustion, hypothermia, frostbite, poison exposure, insect stings, muscle bone and joint injuries, concussion, stroke, heart attack, shock, unresponsive and breathing person, opioid overdose); nhs.uk (burns and scalds, nosebleed, anaphylaxis, sprains and strains); sja.org.uk (choking, burns and scalds, seizure, recovery position, cuts and grazes); infopoison.ca and poison.org (poison centre numbers); cpr.heartandstroke.ca, 2025 interim guidelines, and newsroom.heart.org (seen on 2026-12-23 in search results only, the pages themselves were not opened: for a baby two thumbs or the heel of one hand; two fingers no longer recommended); quebec.ca "Information sur l’accident vasculaire cérébral" (the French V-I-T-E signs).
    (() => {
      // i18n-skip-start
      // a picture: [width, height, [[path, fill, line width], …]] in its own units; 'ink' fills with the ink colour, a missing width is a thin line
      const art = (wide, tall, paths) => (K => (x, y, w, h) => { const s = Math.min(w / wide, h / tall), left = x + (w - wide * s) / 2, top = y + (h - tall * s) / 2; return `<g transform="translate(${K.num(left)} ${K.num(top)}) scale(${K.num(s)})">` + paths.map(p => (p[3] ? `<path d="${p[0]}" fill="none" stroke="${p[3]}" stroke-width="${p[2]}" stroke-linecap="round" stroke-linejoin="round"/>` : K.draw1(p[0], p[2] || 0.45 / s, p[1] === 'ink' ? K.INK : p[1] || 'none'))).join('') + '</g>'; });
      const ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
      const arrow = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), l = 3.2; return `M${x1} ${y1}L${x2} ${y2}M${x2 - l * Math.cos(a - 0.45)} ${y2 - l * Math.sin(a - 0.45)}L${x2} ${y2}L${x2 - l * Math.cos(a + 0.45)} ${y2 - l * Math.sin(a + 0.45)}`; };
      const head = (cx, cy) => [ring(cx, cy, 5.5), 'ink'], limb = d => [d, 'none', 5], body = d => [d, 'none', 8.5], MAT = '#e6ecf5', halo = (d, wide, colour) => [d, 'none', wide, colour];
      const ART = {
        // CPR: a person on the floor, a helper kneeling beside with straight arms, hands in the centre of the chest
        cpr: [112, 62, [['M2 59L110 59'], head(10, 50), body('M19 51L56 51'), limb('M58 51L104 53'), head(40, 9), body('M42 18L54 38'), limb('M54 40L62 55L84 56'), limb('M41 19L37 42'), ['M31 42L43 42L43 46L31 46Z', 'ink'], [arrow(24, 24, 24, 40), 'none', 1.2]]],
        // recovery position seen from above: lying on the side with the front of the body towards the reader, the lower arm out at a right angle,
        // the hand of the top arm under the cheek, the bottom leg straight, the top knee bent forward
        recovery: [126, 56, [['M1 1L125 1L125 55L1 55Z', MAT, 0.7], limb('M46 17L26 19L8 17L8 21'), limb('M80 18L83 43L103 46'), body('M49 17L78 16'), halo('M49 19L60 42L36 46L36 50', 7.6, MAT), limb('M49 19L60 42L36 46L36 50'), head(97, 14), halo('M77 17L72 33L92 24', 7.6, MAT), limb('M77 17L72 33L92 24')]],
        // back blows: the person bent forward, the helper beside and a little behind, the heel of the hand between the shoulder blades
        back: [100, 64, [['M2 62L98 62'], limb('M41 61L43 37M47 61L45 37'), body('M44 36L20 30'), head(11, 30), limb('M25 33L23 47'), head(72, 8), body('M72 16L73 38'), limb('M72 39L67 61M74 39L79 61'), limb('M71 20L50 22L33 26'), ['M29 15L31 20M35 14L35 19M41 15L39 20', 'none', 1.2]]],
        // abdominal thrusts: the helper behind, a fist just above the belly button, pulled in and up
        thrust: [90, 66, [['M2 64L88 64'], head(30, 9), body('M30 18L30 40'), limb('M29 41L27 63M31 41L33 63'), head(46, 7), body('M47 16L48 40'), limb('M47 41L45 63M49 41L53 63'), limb('M45 19L37 27L28 31'), [ring(24, 31, 3), '#fff', 1.4], [arrow(10, 40, 19, 32), 'none', 1.2]]],
        // nosebleed: sitting on a chair, leaning forward, the soft part of the nose pinched
        nose: [74, 66, [['M2 65L72 65'], ['M58 20L55 52M55 52L58 64M31 52L29 64', 'none', 2], ['M30 52L56 52', 'none', 2.6], head(23, 13), ['M18.5 13L12.5 17.5L18 17.5Z', 'ink', 1], body('M29.5 22L43 42'), limb('M44 46L23 46L21 62L15 62'), halo('M32 25L23 36L13 25', 7, '#fff'), limb('M32 25L23 36L13 25'), ['M12.6 24L11.6 18.6M15 24L15.6 19.4', 'none', 1.8]]],
        // a burn cooled under clean running water
        burn: [100, 52, [limb('M86 5L52 5L52 13'), ['M49 17L48 29M52 17L52 29M55 17L56 29', 'none', 1.2], body('M6 37L70 35'), limb('M72 35L88 34'), limb('M74 31L84 28')]],
        // FAST: one side of the face drooping
        fast: [64, 60, [[ring(32, 30, 24), 'none', 1.6], ['M18 24L26 24M38 26L46 29', 'none', 1.6], ['M18 41L32 42Q40 44 46 49', 'none', 1.6]]],
        // epinephrine auto-injector held straight against the outer middle of the thigh
        pen: [100, 56, [['M4 26L84 28M4 48L84 46', 'none', 1.4], ['M84 28Q94 37 84 46', 'none', 1.4], ['M42 4L50 4L50 26L42 26Z', '#fff', 1.4], limb('M52 13L84 3'), ['M39 8Q39 6 41 6L53 6Q55 6 55 8L55 19Q55 21 53 21L41 21Q39 21 39 19Z', 'ink', 1], halo('M40 9.8L49 9.8M40 13.5L49 13.5M40 17.2L49 17.2', 0.9, '#fff')]],
      };
      // i18n-skip-end
      REF11.make(1109, 'ref-first-aid', 'First aid at a glance',
        'What to do first in an emergency, CPR, choking, allergies, bleeding, burns, strokes, seizures, heat and cold, with pictures, a practice page for children and a card for the first aid kit.',
        { web: 'drawn', group: 'health', tags: 'class', grades: 'K3 46 79 1012' },
        [['first', 'First steps in any emergency'], ['heart', 'CPR and heart attack'], ['choke', 'Choking'], ['allergy', 'Allergies, stings and poisons'], ['hurt', 'Bleeding, nosebleeds and burns'], ['ill', 'Stroke, seizures, head and bone injuries'], ['weather', 'Fainting, heat and cold'], ['kids', 'Practice for children', false], ['card', 'Card for the first aid kit']],
        [pSel('country', 'Phone numbers and doses for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
        (K, get) => {
          const canada = get('country') === 'canada', pic = (name, tall) => ({ pic: art(...ART[name])(K), tall });
          const poison = canada ? 'Poison centre: **1-844-764-7669** (Quebec: **1-800-463-5060**; Nunavut: the local health centre)' : 'Poison Help: **1-800-222-1222**';
          return {
            first: ['First steps in any emergency',
              ['warn', 'This page is a reminder, not a course. A first aid course with practice on a dummy teaches you to do these things well. If you are not sure, call 911.'],
              ['h', 'Check, call, care'],
              ['table', null, [2, 9], [
                ['Check the place', 'Is it safe to go near? Watch for traffic, fire, electricity, smoke, deep water or an angry person.'],
                ['Check the person', 'Does the person answer? Shout and tap their shoulder. Is the chest going up and down normally? Take no more than 10 seconds.'],
                ['Call for help', 'Call 911, or ask somebody to call and bring an AED (the box that can shock the heart). Use the phone’s speaker.'],
                ['Give care', 'Ask before you help a person who is awake. Stay with them and keep them warm and calm until help comes.'],
              ]],
              ['h', 'Not answering but breathing: the recovery position'],
              ['draw', 24, art(...ART.recovery)(K)],
              ['small', '**Recovery position, seen from above:** on the side, the top knee bent forward, the back of the top hand under the cheek, the head tilted back a little.'],
              ['steps', ['Kneel beside the person. Put the arm nearest you out at a right angle, palm up.', 'Hold the back of their other hand against the cheek nearest you.', 'Pull the far knee up, foot flat on the floor, and pull on it to roll the person towards you onto the side.', 'Tilt the head back a little so that the air can pass. Watch the breathing until help comes.']],
              ['small', 'Head, neck or back hurt? Move the person only if you must: to keep them safe, to give CPR or to stop heavy bleeding.'],
              ['h', 'Shock: when the body does not get enough blood'],
              ['p', 'Signs: a fast weak heartbeat, fast breathing, pale or grey cool damp skin, great thirst, confusion. Call 911, keep them warm, give nothing to eat or drink, and tell them that help is coming.'],
            ],
            heart: ['CPR and heart attack',
              ['warn', 'Not answering and not breathing normally (or only gasping)? Call 911, send for an AED, and start CPR at once. You cannot make it worse.'],
              ['table', null, [4, 7], [[pic('cpr', 28), ['**Chest compressions**', 'Heel of one hand in the centre of the chest, the other hand on top, arms straight, shoulders above your hands. Push hard and fast.']]], { bold: false }],
              ['table', ['Who', 'How deep', 'How fast'], [3, 4, 4], [
                ['Adult or teenager', 'At least 5 cm (2 inches), not more than 6 cm', '100 to 120 times a minute'],
                ['Child (1 to 12 years)', 'About 5 cm (2 inches); one hand for a small child', '100 to 120 times a minute'],
                ['Baby (under 1 year)', 'About 4 cm (1½ inches), with two thumbs, your hands around the chest, or with the heel of one hand', '100 to 120 times a minute'],
              ], { shade: true }],
              ['dots', ['Push to the beat of “Stayin’ Alive” or “Baby Shark”. If you have learned how, give 2 breaths after every 30 pushes, above all for babies and children.', 'Turn the AED on as soon as it comes and do what its voice says. It gives a shock only if the heart needs one.', 'Keep going until help takes over or the person shows a clear sign of life. If somebody else can help, take turns every 1 or 2 minutes.']],
              ['h', 'A heart attack: the person is awake'],
              ['p', 'Signs: pressure, squeezing, burning, heaviness or pain in the chest; discomfort in the neck, jaw, shoulders, arms or back; short of breath, sweating, feeling sick or light-headed. A woman may have no chest pressure at all, only short breath, pain high in the belly, dizziness or great tiredness.'],
              ['steps', ['Call 911 at once and send somebody for an AED.', 'Let them rest, sitting or half lying.', canada ? 'If they are not allergic to it, have them chew and swallow ASA (Aspirin): one 325 mg tablet or two 81 mg tablets. Do not give a second dose.' : 'If they are not allergic to it and may take it, have them chew aspirin: two to four 81 mg tablets or one 325 mg tablet.', 'If they have their own heart medicine (nitroglycerin), help them take it. If they stop answering and stop breathing normally, start CPR.']],
            ],
            choke: ['Choking',
              ['p', 'Can they cough, talk or cry? Tell them to keep coughing hard: their own cough may clear it. Stay and watch. Give no water and nothing to eat.'],
              ['warn', 'Ask “Are you choking?” If they cannot speak, cough or breathe, make a high squeak, or hold the throat, send someone to call 911 and bring an AED, and act now.'],
              ['h', 'Adult or child over 1 year'],
              ['table', null, [4, 7], [
                [pic('back', 28), ['**1. Five back blows**', 'Stand beside and a little behind; kneel for a small child. Put one arm across the chest and bend the person forward. With the heel of the other hand, give 5 hard, separate blows between the shoulder blades.']],
                [pic('thrust', 28), ['**2. Five abdominal thrusts**', 'Stand behind. Put a fist, thumb side in, just above the belly button. Cover it with your other hand and pull sharply in and up, 5 times.']],
              ], { bold: false }],
              ['dots', ['Keep giving 5 back blows and 5 abdominal thrusts until the object comes out, or the person can breathe, cough or talk. Never hold a child upside down.', 'Pregnant, or too large to reach around? Push on the middle of the chest instead of the belly (chest thrusts).', 'If they stop answering, lower them to the floor, make sure 911 is called, and start CPR. Take an object out of the mouth only if you can see it.']],
              ['h', 'Baby under 1 year'],
              ['steps', ['Lay the baby face down along your forearm, the head lower than the body. Rest your arm on your thigh.', 'Give 5 firm back blows between the shoulder blades with the heel of your hand.', 'Turn the baby face up, head still lower than the body. Give 5 quick chest thrusts, about 4 cm (1½ inches) deep.', 'Keep going until the baby can cough or cry. If the baby stops answering, call 911 and start CPR.']],
              ['h', 'Alone and choking'],
              ['p', 'Call 911: even if you cannot speak, an open line brings help. Give yourself abdominal thrusts, or lean hard over the back of a chair, never over a sharp edge.'],
            ],
            allergy: ['Allergies, stings and poisons',
              ['h', 'A severe allergic reaction (anaphylaxis)'],
              ['p', 'Signs after a food, a sting, a medicine or another thing the person is allergic to: swelling of the face, neck, lips or tongue; trouble breathing; hives; signs of shock; a person who becomes confused or stops answering.'],
              ['table', null, [4, 7], [[pic('pen', 30), ['**Epinephrine auto-injector**', 'Straight into the outer middle of the thigh. Hold it there as long as the instructions on the device say, often 3 seconds after the click.']]], { bold: false }],
              ['steps', ['Use the person’s epinephrine (EpiPen or another auto-injector, or the nasal spray) at once, or help them use it. Follow the steps printed on it.', 'Call 911 and say that it is a severe allergic reaction. Note the time of the dose.', 'Let them lie down; they may raise the legs, or sit up slowly if breathing is hard. They should not stand up or walk, even if they feel better.', 'If there is no improvement after 5 to 10 minutes and help has not come, give a second dose with a new device. Give the used one to the paramedics.']],
              ['h', 'Bee and wasp stings'],
              ['p', 'Take the stinger out quickly with a fingernail or tweezers. Wash with soap and water. Hold a cold pack wrapped in a thin cloth on it. Watch for signs of a severe allergic reaction.'],
              ['h', 'Poisons'],
              ['p', 'Something swallowed, breathed in, splashed in the eyes or on the skin. Clues: an open bottle or pills, a strange smell, burns around the mouth, several people sick at once.'],
              ['dots', ['Not answering, a seizure, or trouble breathing: call 911.', 'Awake and breathing: call the poison centre at once and do what they say.', 'Do not make the person vomit. Give nothing to eat or drink unless the poison centre says so.', 'Have the bottle or box in your hand when you call: what it was, how much, and when.', 'Gas or fumes: get everyone out into fresh air first.', 'An opioid overdose (very slow breathing, blue or grey skin, no answer): call 911, give naloxone if there is some, and start CPR if they stop breathing.'], 1],
              ['note', poison],
            ],
            hurt: ['Bleeding, nosebleeds and burns',
              ['h', 'Heavy bleeding'],
              ['steps', ['Call 911 for bleeding that spurts, will not stop, or has already filled about half a drink can.', 'Put on gloves or use a plastic bag if you can. Press a clean pad hard and steadily right on the wound.', 'Blood coming through? Leave the first pad and put another on top. Keep pressing until the bleeding stops or help takes over.', 'Something stuck in the wound: leave it in. Press around it and pad around it.', 'Watch for signs of shock. Keep the person warm and stay with them.']],
              ['small', 'People who have learned how use a tourniquet for life-threatening bleeding from an arm or a leg.'],
              ['h', 'Small cuts and scrapes'],
              ['p', 'Rinse under clean running water, pat dry and cover. See a doctor if it will not stop bleeding, has something in it, comes from a bite, or looks infected.'],
              ['h', 'Nosebleed'],
              ['table', null, [4, 7], [[pic('nose', 26), ['**Lean forward and pinch**', 'Sit, lean forward, and pinch the soft part of the nose for 10 to 15 minutes. Breathe through the mouth. Never tip the head back.', 'Call 911 if it lasts more than 15 minutes, came from a blow to the head, or is very heavy.']]], { bold: false }],
              ['h', 'Burns'],
              ['table', null, [4, 7], [[pic('burn', 22), ['**Cool it with water**', canada ? 'Under cool, clean running water for at least 10 minutes.' : 'Under cool, clean running water for 5 to 20 minutes.', 'Take off rings, watches and clothes near the burn, but not anything stuck to it.']]], { bold: false }],
              ['dots', ['Then cover it loosely with a clean, non-stick dressing, or lay plastic wrap on top without wrapping it round.', 'Never butter, oil, cream or ice. Do not break blisters or put a sticky bandage on it.', 'Call 911 if breathing is hard, the person is not answering, the burn is large or deep, is on the face, neck, hands or private parts, or came from chemicals, electricity or an explosion. A burned child should see a doctor.'], 1],
            ],
            ill: ['Stroke, seizures, head and bone injuries',
              ['h', 'A stroke: think FAST'],
              ['table', null, [2, 9], [[pic('fast', 24), ['**F**ace: does one side of the face droop?', '**A**rm: can they lift both arms, or does one drift down or feel weak?', '**S**peech: are the words slurred, mixed up or hard to get out?', '**T**ime: call 911 right away and note when the signs began. Do not drive to the hospital: the ambulance goes to one that treats strokes.']]], { bold: false }],
              ['h', 'Seizure'],
              ['ticks', ['Move hard and sharp things away. Put something soft, like a rolled towel, under the head.', 'Do not hold the person down. Put nothing in the mouth: nobody can swallow their tongue.', 'Note the time it starts and stops.', 'Roll them onto the side if you can do it safely. Stay until they are fully awake; they may be sleepy and confused for up to 20 minutes.'], 1],
              ['p', 'Call 911 if it is a first seizure or you do not know the person, it lasts more than a few minutes, another one follows, it happens in water, the person is hurt, pregnant, has diabetes or a fever, or does not wake up.'],
              ['h', 'A blow to the head'],
              ['p', 'Stop the game or the activity. Let the person rest and watch them closely. Call 911 if they were knocked out, vomit, are confused, sleepy or acting strangely, have a headache that gets worse, or have a seizure. A health care provider should check every possible concussion.'],
              ['h', 'Sprains and broken bones: RICE'],
              ['table', null, [1, 6], [['**R**est', 'Stop, and do not move or straighten the hurt part.'], ['**I**mmobilize', 'Keep it still. If the person must be moved or help is far away, support it with a splint.'], ['**C**old', 'A cold pack wrapped in a thin cloth, about 20 minutes at a time, with breaks in between. No heat at first.'], ['**E**levate', 'Raise it above the heart if that does not hurt.']]],
              ['p', 'Call 911 if a bone pokes through the skin, the limb is bent the wrong way, it is cold, numb or blue below the injury, or the head, neck, back, hip or thigh is hurt.'],
            ],
            weather: ['Fainting, heat and cold',
              ['h', 'Fainting'],
              ['p', 'If someone feels faint: let them lie down on the back, cross the legs and squeeze the leg muscles, and loosen tight clothing. If they faint, check that they are breathing and put them in the recovery position. Call 911 if they do not come round within a minute or two, or if it happens again.'],
              ['h', 'Too hot'],
              ['table', ['', 'Heat exhaustion', 'Heat stroke'], [2, 5, 5], [
                ['Signs', 'Cool, damp, pale or flushed skin; headache, dizziness, cramps, weakness, feeling sick. The person still thinks clearly.', 'Confused, a seizure, or not answering; fast shallow breathing; skin damp, pale or flushed, with little or no sweat.'],
                ['Do', 'Move to a cool place. Loosen clothing, wet the skin and fan. Give sips of a sports drink, milk or water. Call 911 if they do not get better, cannot drink, or vomit.', '**Call 911.** Cool them at once: in cold water up to the neck if you can, otherwise ice packs, wet towels, a cold shower and fanning.'],
              ]],
              ['h', 'Too cold'],
              ['table', ['', 'Hypothermia', 'Frostbite'], [2, 5, 5], [
                ['Signs', 'Shivering, pale cold skin; then confusion, a glassy stare, shivering that stops, slow breathing.', 'Numb, white, yellowish, grey or waxy skin on the fingers, toes, ears, nose or cheeks.'],
                ['Do', 'Call 911 if they are confused or not shivering. Get them somewhere warm, take off wet clothes, dry them and wrap them in blankets with a hat. If fully awake, small sips of a warm drink without caffeine. Warm slowly. No alcohol.', 'Never rub it. Warm it in lukewarm water (37 to 40 °C, 99 to 104 °F) or against warm skin. Do not let it freeze again. Do not break blisters. Call 911 for blisters, black skin or signs of hypothermia.'],
              ]],
            ],
            kids: ['What would you do?',
              ['p', 'For children: you can help even when you are small. Tell an adult right away. If no adult can come, call 911.'],
              ['h', 'Four things to remember'],
              ['cards', 2, [
                ['Stay safe', 'Do not go near fire, a road, deep water or wires. Get away and get help.'],
                ['Tell or call', 'Tell an adult. No adult? Call 911 and say where you are.'],
                ['Press on blood', 'Press a clean cloth hard on a cut that bleeds.'],
                ['Cool a burn', 'Hold it under cool running water for a long time.'],
              ]],
              ['h', 'True or false?'],
              ['table', ['', 'Yes, true', 'No, false'], [7, 1.35, 1.35], [
                ['Tip your head back when your nose bleeds.', '', ''],
                ['Put butter on a burn.', '', ''],
                ['If a friend is coughing hard while eating, let them keep coughing.', '', ''],
                ['Put a spoon in the mouth of a person having a seizure.', '', ''],
                ['Put ice wrapped in a cloth on a twisted ankle.', '', ''],
                ['Anybody may use an AED. It talks and tells you what to do.', '', ''],
              ]],
              ['h', 'Now you try'],
              ['cards', 2, [
                ['A bumped nose', 'Your friend’s nose is bleeding after a ball hit it. What should your friend do with their head and with their fingers?'],
                ['A hot pot', 'Your little brother touched a hot pot. What do you do first, and for how long?'],
              ]],
              ['small', 'Answers to true or false: false, false, true, false, true, true. For adults: practise saying the address and calling from a locked phone, and show children where the first aid kit is.'],
            ],
            card: ['First aid: the short version',
              ['table', null, [3, 8], [
                ['Not answering, not breathing', 'Call 911, get an AED. Push hard and fast in the centre of the chest, 100 to 120 a minute.'],
                ['Not answering, breathing', 'Recovery position: on the side, head tilted back. Call 911.'],
                ['Choking', '5 back blows, 5 abdominal thrusts, again and again. Baby: 5 back blows, 5 chest thrusts.'],
                ['Heavy bleeding', 'Press hard on the wound and keep pressing. Call 911.'],
                ['Burn', canada ? 'Cool running water for at least 10 minutes. No butter, no ice.' : 'Cool running water for 5 to 20 minutes. No butter, no ice.'],
                ['Nosebleed', 'Lean forward, pinch the soft part of the nose 10 to 15 minutes.'],
                ['Severe allergy', 'Epinephrine in the outer thigh, then call 911.'],
                ['Seizure', 'Clear the space, nothing in the mouth, time it, then on the side.'],
                ['Stroke', 'Face drooping, Arm weak, Speech slurred: Time to call 911.'],
                ['Poison', canada ? '1-844-764-7669 (Quebec 1-800-463-5060)' : '1-800-222-1222'],
              ], { shade: true }],
              ['h', 'Our kit is kept'],
              ['fields', 1, ['Place:', 'Our AED is at:', 'People here who know first aid:']],
              ['warn', 'Emergency: 911. Say where you are. Say what happened. Stay on the line.'],
              ...(canada ? [['note', 'In every province and territory, the law protects a person who helps in good faith: ask before you help, call 911 when it is serious, do only what you have learned, and do not put yourself in danger.']] : []),
            ],
          };
        });
    })();
