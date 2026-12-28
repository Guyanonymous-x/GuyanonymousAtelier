    // V11.8: politeness and unspoken rules, sheets 1770 to 1779. Each custom is told in the same five rows: what people do, an example, words to say, why, and a question about the other person.
    // Place settings, order of use and glasses: emilypost.com (basic, informal and formal place setting), read on 2026-12-27. Knife and fork when pausing and when finished, and the napkin: 4-H table manners (Purdue Extension), Utah State University Extension, en.wikipedia.org (Table manners, Eating utensil etiquette). Riding a bus or train: translink.ca and ttc.ca.
    const MANNERS = (() => {
      const rule = (title, does, example, says, why, think) => ['table', ['The custom', title], [2.9, 11], [['What people do', does], ['For example', example], ['Words to say', says], ['Why', why], ['Think about it', think]], { size: 0.96, rule: true }];
      const matters = (sure, taste) => ['table', ['This matters everywhere', 'This is habit or taste'], [1, 1], [[sure, taste]], { bold: false }];
      const NOTE = ['note', 'Customs differ between families, cultures and places. Missing one does not make anybody a bad person: most people learn them by being told. Safety, consent and respect matter everywhere. Most of the rest is habit.'];
      const think = list => list.map(question => ['lines', 3, question]);
      // a custom is never cut in two at the foot of a page, and a heading stays with what follows it: the heights are measured as tpl-ref11.js does, and a new page is begun in time
      const whole = (K, get, blocks) => {
        const size = { small: 3.7, large: 5.3 }[get('printSize')] || 4.2, z = size * 0.96, rows = (words, wide, tall, weight) => K.flow(words, 0, 0, wide, tall, weight || 400, 1.38).rows * tall * 1.38, isRule = ([kind, , , , more]) => kind === 'table' && more && more.rule;
        const high = block => {
          const [kind, one, two, three] = block;
          if (isRule(block)) return [one, ...three].reduce((sum, [name, words], spot) => sum + Math.max(rows(name, 33.9, z, 700), rows(words, 139.4, z, spot ? 400 : 700)) + z * 0.72, 0);
          return kind === 'p' ? rows(one, 181, size) + size * 0.6 : kind === 'small' ? rows(one, 181, size * 0.88) + size * 0.6 : kind === 'h' ? size * 2.54 : kind === 'note' ? rows(one, 173, size) + size * 2.1 : kind === 'draw' ? one + size * 0.6
            : kind === 'pics' ? two + size * 1.4 + Math.max(...three.map(([, name, words]) => rows(name, 55, size, 700) + rows(words, 55, size * 0.93))) : 50;
        };
        let y = 33; const out = [];
        blocks.forEach((block, spot) => {
          const tall = high(block); let need = tall;
          if (block[0] === 'h') for (let next = spot + 1; next < blocks.length; next++) { need += high(blocks[next]); if (blocks[next][0] !== 'p') break; }
          if (y + need > 261 && y > 34 && (isRule(block) || block[0] === 'h')) { out.push(['page']); y = 27; } else if (y + tall > 262) y = 27;
          out.push(block); y += tall + (isRule(block) ? size * 0.9 : 0);
        });
        return out;
      };
      // i18n-skip-start
      const n2 = value => +value.toFixed(2), STEEL = 'fill="#e6eaf1" stroke="#1b2a41" stroke-width=".4" stroke-linejoin="round" stroke-linecap="round"', THIN = 'fill="none" stroke="#1b2a41" stroke-width=".25"';
      const at = (svg, x, y, turn) => `<g transform="translate(${n2(x)} ${n2(y)})${turn ? ` rotate(${turn})` : ''}">${svg}</g>`;
      // every piece stands upright: its tip at 0, the end of its handle at `tall`, the middle on x = 0. The edge of a knife is on the left
      const fork = (wide, tall, tines = 4) => {
        const half = wide / 2, gap = wide * 0.11, tine = (wide - gap * (tines - 1)) / tines, deep = tall * 0.2, neck = wide * 0.11, end = wide * 0.24, tip = tine / 2;
        let way = `M${n2(-half)} ${n2(tip)}V${n2(deep)}C${n2(-half)} ${n2(tall * 0.34)} ${n2(-neck)} ${n2(tall * 0.32)} ${n2(-neck)} ${n2(tall * 0.44)}C${n2(-neck)} ${n2(tall * 0.7)} ${n2(-end)} ${n2(tall * 0.75)} ${n2(-end)} ${n2(tall - end)}A${n2(end)} ${n2(end)} 0 0 0 ${n2(end)} ${n2(tall - end)}C${n2(end)} ${n2(tall * 0.75)} ${n2(neck)} ${n2(tall * 0.7)} ${n2(neck)} ${n2(tall * 0.44)}C${n2(neck)} ${n2(tall * 0.32)} ${n2(half)} ${n2(tall * 0.34)} ${n2(half)} ${n2(deep)}V${n2(tip)}`;
        for (let count = tines - 1; count >= 0; count--) { const left = -half + count * (tine + gap); way += `A${n2(tip)} ${n2(tip)} 0 0 0 ${n2(left)} ${n2(tip)}` + (count ? `V${n2(deep)}A${n2(gap / 2)} ${n2(gap / 2)} 0 0 1 ${n2(left - gap)} ${n2(deep)}V${n2(tip)}` : 'Z'); }
        return `<path ${STEEL} d="${way}"/>`;
      };
      const knife = (wide, tall, kind) => {
        const across = share => n2(share * wide), down = share => n2(share * tall), base = kind === 'butter' ? 0.44 : 0.53;
        const grip = `<path ${STEEL} d="M${across(-0.26)} ${down(base)}H${across(0.34)}C${across(0.34)} ${down(0.75)} ${across(0.44)} ${down(0.85)} ${across(0.44)} ${down(0.96)}Q${across(0.44)} ${down(1)} ${across(0.04)} ${down(1)}Q${across(-0.36)} ${down(1)} ${across(-0.36)} ${down(0.96)}C${across(-0.36)} ${down(0.85)} ${across(-0.26)} ${down(0.75)} ${across(-0.26)} ${down(base)}Z"/>`;
        if (kind === 'steak') { let teeth = ''; for (let count = 0; count < 9; count++) teeth += `L${across(-0.3)} ${down(0.25 + count * 0.028)}L${across(-0.46)} ${down(0.264 + count * 0.028)}`; return `<path ${STEEL} d="M${across(0.34)} ${down(base)}V${down(0.1)}Q${across(0.34)} ${down(0.02)} ${across(0.3)} 0C${across(-0.1)} ${down(0.07)} ${across(-0.42)} ${down(0.15)} ${across(-0.46)} ${down(0.24)}${teeth}L${across(-0.26)} ${down(base)}Z"/>` + grip; }
        if (kind === 'fish') return `<path ${STEEL} d="M${across(0.3)} ${down(base)}V${down(0.45)}L${across(0.12)} ${down(0.42)}L${across(0.42)} ${down(0.38)}C${across(0.52)} ${down(0.25)} ${across(0.5)} ${down(0.1)} ${across(0.36)} 0C${across(-0.2)} ${down(0.05)} ${across(-0.66)} ${down(0.2)} ${across(-0.6)} ${down(0.36)}Q${across(-0.56)} ${down(0.45)} ${across(-0.24)} ${down(base)}Z"/>` + grip;
        if (kind === 'butter') return `<path ${STEEL} d="M${across(0.34)} ${down(base)}V${down(0.36)}Q${across(0.46)} ${down(0.3)} ${across(0.46)} ${down(0.12)}Q${across(0.4)} 0 ${across(-0.05)} 0Q${across(-0.56)} ${down(0.01)} ${across(-0.56)} ${down(0.14)}Q${across(-0.56)} ${down(0.36)} ${across(-0.26)} ${down(base)}Z"/>` + grip;
        return `<path ${STEEL} d="M${across(0.34)} ${down(base)}V${down(0.06)}Q${across(0.34)} 0 ${across(0.1)} 0C${across(-0.34)} ${down(0.02)} ${across(-0.5)} ${down(0.1)} ${across(-0.5)} ${down(0.2)}V${down(0.48)}Q${across(-0.5)} ${down(base)} ${across(-0.26)} ${down(base)}Z"/>` + grip;
      };
      const spoon = (wide, tall, round) => {
        const high = wide * (round ? 0.55 : 0.76), neck = wide * 0.08, end = wide * 0.19;
        return `<path ${STEEL} d="M${n2(-neck)} ${n2(high * 1.9)}C${n2(-neck)} ${n2(tall * 0.7)} ${n2(-end)} ${n2(tall * 0.75)} ${n2(-end)} ${n2(tall - end)}A${n2(end)} ${n2(end)} 0 0 0 ${n2(end)} ${n2(tall - end)}C${n2(end)} ${n2(tall * 0.75)} ${n2(neck)} ${n2(tall * 0.7)} ${n2(neck)} ${n2(high * 1.9)}Z"/><ellipse ${STEEL} cx="0" cy="${n2(high)}" rx="${n2(wide / 2)}" ry="${n2(high)}"/><ellipse ${THIN} cx="0" cy="${n2(high)}" rx="${n2(wide * 0.38)}" ry="${n2(high * 0.8)}"/>`;
      };
      const disc = (x, y, r, fill, w) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${fill}" stroke="#1b2a41" stroke-width="${w || 0.4}"/>`;
      const plate = (x, y, r, fill) => disc(x, y, r, fill || '#fff') + disc(x, y, r * 0.7, '#fff', 0.25);
      const glass = (x, y, r, fill) => disc(x, y, r, '#fff') + disc(x, y, r * 0.8, fill || '#d3e8f5', 0.25);
      const cloth = (x, y, wide, tall) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(wide)}" height="${n2(tall)}" rx=".8" fill="#f6dfb4" stroke="#1b2a41" stroke-width=".4"/><path ${THIN} d="M${n2(x + wide / 2)} ${n2(y)}v${n2(tall)}"/>`;
      const mat = (x, y, wide, tall) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(wide)}" height="${n2(tall)}" rx="4" fill="#f4f7f1" stroke="#1b2a41" stroke-width=".3"/>`;
      const dot = (K, count, x, y) => K.round(x, y, 3.1, '#fff', 0.35) + K.say(String(count), x, y + 1.35, 3.8, 700, 'middle');
      const label = (K, words, x, y, wide, size) => K.say(words, x, y, K.fitSize(words, size || 4.2, wide, 700), 700, 'middle');
      // somebody seen from above: shoulders, head and nose; turn 0 looks up the page
      const person = (x, y, turn, fill) => at(`<ellipse cx="0" cy="0" rx="6.2" ry="3" fill="${fill}" stroke="#1b2a41" stroke-width=".4"/><path d="M-1 -2.6L0 -4.4L1 -2.6" fill="#fff" stroke="#1b2a41" stroke-width=".4" stroke-linejoin="round"/><circle cx="0" cy="-.4" r="2.7" fill="#fff" stroke="#1b2a41" stroke-width=".4"/>`, x, y, turn);
      const arrow = (x1, y1, x2, y2) => { const away = Math.atan2(y2 - y1, x2 - x1), tip = side => `${n2(x2 - 2.6 * Math.cos(away + side))} ${n2(y2 - 2.6 * Math.sin(away + side))}`; return `<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}M${tip(0.5)}L${n2(x2)} ${n2(y2)}L${tip(-0.5)}" fill="none" stroke="#1b2a41" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>`; };
      // a talk in speech bubbles: [[0 left or 1 right, words], …]
      const chat = (K, list) => {
        const size = 4.2, wide = 118, step = size * 1.3, rows = list.map(([side, words]) => ({ side, words, tall: K.flow(words, 0, 0, wide - 9, size, 400, 1.3).rows * step + 4 }));
        return ['draw', rows.reduce((sum, row) => sum + row.tall + 3, 0), (x, y, all) => rows.map(({ side, words, tall }) => {
          const left = side ? x + all - wide - 3 : x + 3, edge = side ? left + wide : left, out = side ? 3 : -3, low = y + tall - 4, body = K.box(left, y, wide, tall, side ? '#fbf1cf' : '#e4ebf4', 3) + `<path d="M${n2(edge)} ${n2(low - 4)}L${n2(edge + out)} ${n2(low + 1)}L${n2(edge)} ${n2(low)}" fill="${side ? '#fbf1cf' : '#e4ebf4'}" stroke="#1b2a41" stroke-width=".4" stroke-linejoin="round"/><path d="M${n2(edge)} ${n2(low - 3.8)}V${n2(low - 0.2)}" stroke="${side ? '#fbf1cf' : '#e4ebf4'}" stroke-width=".7"/>` + K.flow(words, left + 4.5, y + 2 + size * 0.98, wide - 9, size, 400, 1.3).body;
          y += tall + 3; return body;
        }).join('')];
      };
      // i18n-skip-end
      return { rule, whole, matters, NOTE, think, at, fork, knife, spoon, disc, plate, glass, cloth, mat, dot, label, person, arrow, chat, STEEL, THIN };
    })();

    // ---- 1770: the small words ----
    REF11.make(1770, 'manners-words', 'Please, thank you, sorry and excuse me',
      'The small polite words: when people use them, what to say, what they do for the other person, and other ways to say the same without speaking.',
      { web: 'drawn', group: 'manners', tags: 'class', grades: 'K3 46 79 1012' },
      [['rules', 'The small words, and why'], ['ways', 'Other ways that count'], ['think', 'Think about others']],
      [],
      (K, get) => ({
        rules: ['Please, thank you, sorry and excuse me', ...MANNERS.whole(K, get, [
          MANNERS.NOTE,
          MANNERS.rule('Please, when you ask for something',
            'They add “please” when they ask for something: at home, in a shop, in a message.',
            'The salt is beside Imani’s uncle. She asks for it and waits until he hands it to her.',
            '“Could you pass the salt, please?” “A small coffee, please.”',
            'It turns an order into a request. The other person hears that you do not take their help for granted.',
            'How might the uncle feel if he only hears “Salt!”? And with the question?'),
          MANNERS.rule('Thank you, when somebody gives or does something',
            'They say thank you for help, a gift, a meal or a service, also when it is the other person’s job.',
            'A bus driver waits while Tomasz runs to the stop. Tomasz gets in and thanks the driver.',
            '“Thank you for waiting.” “Thanks, that helped me a lot.”',
            'It shows that you noticed the effort. When you say what you are thankful for, it is even clearer.',
            'How might the driver feel for the next few stops?'),
          MANNERS.rule('An answer to “thank you”',
            'They give a short answer, a nod or a smile.',
            'Noor carries a box for a neighbour. The neighbour thanks her, and Noor answers.',
            '“You’re welcome.” “No problem.” “Happy to help.”',
            'The other person knows that the thanks arrived. Some people like one answer better than another, but they all mean: I was glad to do it.',
            'What do you like to hear when you have thanked somebody?'),
          MANNERS.rule('Excuse me, to ask or to get past',
            'They say “excuse me” before they speak to somebody who is busy, or when they want to pass. Then they wait a moment.',
            'Two people stand in front of the yogurt. Kenji says “excuse me” and waits until they have moved.',
            '“Excuse me, may I get by?” “Excuse me, could you help me?”',
            'Nobody is startled or pushed. The other person has time to turn round or step aside.',
            'How does it feel when somebody squeezes past you without a word?'),
          MANNERS.rule('Sorry, for a small accident',
            'When they bump into somebody or spill something, they say sorry at once, even if they did not do it on purpose.',
            'On the stairs, Lucía’s backpack hits somebody’s arm. She stops and turns round.',
            '“Sorry! Are you all right?” “Oh, I’m sorry. Let me help you pick that up.”',
            'It tells the other person: I did not mean it, and I care whether you are hurt. They do not have to wonder.',
            'What might the person on the stairs think if Lucía just walks on?'),
          MANNERS.rule('No, thank you',
            'They say no in a friendly way. They do not have to give a reason.',
            'Grandfather offers Andre a second piece of cake. Andre is full.',
            '“No, thank you. It was very good.” “Not for me, thanks.”',
            'The “no” is clear, and the “thank you” is for the offer. Nobody has to eat, drink or take something in order to be polite.',
            'How can a person say no and still show that they liked the offer?'),
          MANNERS.rule('A compliment',
            'They say what they like about something that a person made, chose or did. They leave out remarks about somebody’s body.',
            'Mei has knitted a hat. Samir tells her that he likes the pattern.',
            '“I like the colours you chose.” “You explained that really well.” To answer: “Thank you, I’m glad you like it.”',
            'It shows that you looked closely. A remark about a body can hurt, even when it is meant kindly.',
            'Which kind words have you remembered for a long time?'),
          MANNERS.rule('When somebody is ill, sad or has lost a person they love',
            'They say something short and honest, or send a card. They do not ask for details.',
            'Olena comes back to work after her father’s funeral. A co-worker stops at her desk for a moment.',
            '“I’m sorry for your loss.” “I’m thinking of you.” “Would you like company, or some quiet?”',
            'The person knows that they are not alone. They do not need an answer or a solution from you.',
            'What would you like to hear on a hard day? What would you rather not hear?'),
        ])],
        ways: ['Other ways that count',
          ['p', 'The words matter less than what they say to the other person: I see you. There are many ways to say that.'],
          ['dots', [
            'A nod, a wave, a thumbs-up or a hand on the heart. A sign in sign language, a picture card, or a button on a speech device.',
            'A card, a drawing or a message. Some people find written words easier than spoken ones.',
            'Thanks or an apology that comes later: “I forgot to say it yesterday. Thank you for the ride.” Late is fine.',
            'The words count without a smile and without looking into anybody’s eyes.',
            'In some families people hardly ever say “please” or “thank you” to each other, because helping goes without saying. They show thanks by helping back.',
            'Somebody who is new to a language may not have found the polite word yet. Their face, their voice and what they do can tell you more.',
          ]],
          ['h', 'What matters, and what is habit'],
          MANNERS.matters(['Asking before you take.', 'Hearing a “no”.', 'Making sure that nobody is hurt.', 'Showing in some way that you noticed what a person did.'],
            ['Which words you use.', 'How often you say them.', 'Whether you smile.', 'Whether you say it at once or later.']),
          ['h', 'If you find this hard'],
          ['dots', ['Choose one word for one week, for example “thank you” in shops.', 'Agree on a sign with your family that means “thank you” or “sorry”.', 'Did you forget? You can always go back and say it.'], 1],
        ],
        think: ['Think about others',
          ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
          ...MANNERS.think([
            'Somebody thanks you for a thing you do every day. How do you feel?',
            'Somebody takes your pen and does not ask. What goes through your mind?',
            'When was it hard for you to say sorry? What made it easier, or what could have?',
            'Who helps you so often that you hardly notice it any more? How could you show that you do?',
            'Which polite words or signs do people use in your family, or in another language you know?',
          ])],
      }));

    // ---- 1771: meeting and talking ----
    REF11.make(1771, 'manners-talk', 'Greetings, small talk and taking turns',
      'Saying hello, names, “How are you?”, small talk, ending a talk, listening, interrupting and disagreeing kindly, with words to say and choices for people who like it another way.',
      { web: 'drawn', group: 'manners', tags: 'class', grades: 'K3 46 79 1012' },
      [['hello', 'Hello, small talk, goodbye'], ['turns', 'Talking with each other'], ['ways', 'Other ways that count'], ['think', 'Think about others']],
      [],
      (K, get) => ({
        hello: ['Hello, small talk, goodbye', ...MANNERS.whole(K, get, [
          MANNERS.NOTE,
          MANNERS.rule('Saying hello',
            'They greet each other when they meet for the first time in a day, or when they come into a small room.',
            'At eight, Farid comes into the staff room. He says one “good morning” for everybody.',
            '“Hello.” “Good morning.” “Hi, everyone.”',
            'A greeting says: I have seen you, and all is well between us. Without it, some people wonder if you are upset with them.',
            'You walk into a room and nobody looks up. How might that feel?'),
          MANNERS.rule('How are you?',
            'In English, “How are you?” is often just a part of hello. Most people expect a short answer and the same question back. A close friend may want the long answer.',
            'In the elevator a neighbour asks Ines how she is. Ines slept badly. She gives a short, true answer.',
            '“Good, thanks. And you?” “A bit tired today, but all right. How about you?”',
            'It is a small sign of friendliness, not an exam about your health. By asking back, you show that you are interested too.',
            'Who would you tell the long answer? How do you know that they want to hear it?'),
          MANNERS.rule('Names',
            'They say their own name and ask for the other one. They use the name, the title and the pronouns that the person gives them, and they ask again if they did not catch the name.',
            'The new teacher says, “I am Ms. Okafor.” Dylan did not hear it well, so he asks.',
            '“I’m Dylan. What is your name?” “Did I say your name right?” “What would you like me to call you?”',
            'A name belongs to a person. Asking shows that you want to get it right. A nickname that nobody asked for does the opposite.',
            'How does it feel when somebody takes the time to learn your name?'),
          MANNERS.rule('A handshake, a wave or a hug',
            'Some shake hands, some wave, nod, bow a little or put a hand on their heart. Some friends hug. People ask, or wait and see what the other person does.',
            'Priya does not shake hands. She puts her hand on her heart and says how glad she is to meet the new neighbour.',
            '“I don’t shake hands, but it’s good to meet you.” “Would you like a hug, a wave, or neither?”',
            'Every one of these says the same. Asking first leaves each person in charge of their own body. Nobody has to be touched, and that includes children with their relatives.',
            'How could you notice that somebody would rather wave?'),
          MANNERS.rule('Small talk',
            'People who do not know each other well talk for a few minutes about something easy: the weather, the place, the weekend, food, pets.',
            'Two parents wait for the swimming lesson to end. One of them asks the other how long her child has been swimming.',
            '“Have you been here before?” “Did you have a good weekend?” “Do you know when it starts?”',
            'It is not really about the weather. Both find out, without any risk, whether the other one would like to talk. A “no” is fine too.',
            'Which questions do you like to be asked? Which ones feel too private?'),
          ['h', 'How small talk often goes'],
          ['p', 'Answer, add one small thing, and ask something back. The small thing gives the other person something to ask about.'],
          MANNERS.chat(K, [[0, '**Zara:** Good morning! How was your weekend?'], [1, '**Leo:** Nice, thanks. We tried the new skating trail by the river. How was yours?'], [0, '**Zara:** Quiet. I baked bread for the first time. Was the trail very busy?'], [1, '**Leo:** Not in the morning. Oh, it’s nine. I have to start. See you at lunch!']]),
          ['small', 'Many people keep these topics for friends: money, weight, age, illness, faith, politics, and why somebody has or does not have children. “Where are you really from?” can sound like “You do not belong here”. Let people tell you what they want to tell.'],
          MANNERS.rule('Ending a talk',
            'They show that they want to stop, say something friendly, and then say goodbye.',
            'Rosa’s bus comes in five minutes, and her friend is still telling a story.',
            '“I have to go now. It was nice talking to you.” “I’ll let you get back to work.” “See you on Monday.”',
            'The other person knows that you are leaving because of the time, and not because they said something wrong.',
            'What might a person think when somebody walks away in the middle of a talk?'),
          ['small', 'Signs that somebody may want to go: they look at the clock or the door, give very short answers, or pack their things. These signs are easy to miss. You can ask: “Do you need to go?”'],
        ])],
        turns: ['Talking with each other', ...MANNERS.whole(K, get, [
          MANNERS.rule('Taking turns',
            'One person speaks and the other listens, then they change. A short pause often means: now you. After a few sentences, many people ask a question.',
            'Owen can talk about trains for an hour. After a few minutes he asks Hana whether she wants to hear more.',
            '“What about you?” “Do you want to hear more, or shall we talk about something else?”',
            'Everybody gets a share. Talking for a long time about something you love is not wrong: it is lovely when both of you enjoy it.',
            'What might Hana feel when Owen asks her?'),
          MANNERS.rule('Showing that you listen',
            'They nod, make a small sound or ask about what was said. They put the phone away, or say why they are looking at it.',
            'Hassan draws while his friend talks. He tells him that drawing helps him listen.',
            '“I’m listening. Drawing helps me.” “So you missed the bus, and then?”',
            'The speaker cannot see into your head. A small sign tells them that their words arrive. Somebody who looks away can be listening very well.',
            'How do you notice that somebody is really listening to you?'),
          MANNERS.rule('When you have to interrupt',
            'They wait for a pause, say “excuse me” or raise a hand. In danger they interrupt at once, as loudly as they need to.',
            'Two teachers are talking. Zoe needs the key to the washroom and cannot wait long.',
            '“Excuse me, may I ask something quickly?” “Sorry, I interrupted you. Please go on.” In danger: “Stop! Fire!”',
            'Somebody who is interrupted can lose their thread. They may think that their words do not count. In some families, talking at the same time shows that everybody is interested.',
            'You are telling something important and somebody starts to talk. What would you like them to say?'),
          MANNERS.rule('Disagreeing kindly',
            'They say what they understood, and then what they think and why. They talk about the idea, not about the person.',
            'Mateo wants to paint the stage blue, and Aisha wants green.',
            '“I see it differently, because…” “I like your idea about the light. What if we…?” “We can each keep our own opinion.”',
            'It is easier to listen when you do not have to defend yourself. And perhaps you are the one who learns something.',
            'How might Mateo feel if Aisha says “That’s ugly”? And if she says “I like it, but it is dark at the back”?'),
          MANNERS.rule('Talking about somebody who is not there',
            'They say only what they would also say if the person were in the room, and they keep what they were told in private.',
            'At lunch somebody begins to talk about Sofia’s divorce. Her friend Paul changes the topic.',
            '“I’d rather not talk about that without her.” “That is for her to tell.”',
            'People can trust you. There is one exception: when somebody is in danger or is being hurt, tell a person who can help.',
            'How would it feel to hear that others talked about you?'),
        ])],
        ways: ['Other ways that count',
          ['h', 'Eye contact'],
          ['p', 'Some people look into others’ eyes to show interest. For others it hurts, distracts them, or is impolite, for example towards an older person. Looking at a mouth, a hand, the table or the window is just as respectful. If you like, you can say: “I listen better when I look away.”'],
          ['h', 'If small talk is tiring'],
          ['dots', ['A greeting is enough. You do not owe anybody a chat.', 'You can say: “I’m not much of a talker in the morning, but I’m glad to see you.”', 'You can talk while you do something together: walking, cooking, a game.', 'You can go straight to a real topic: “May I ask you something about your work?” Many people like that better.', 'Writing, signing, or a talk with one person instead of five also count.']],
          ['h', 'If you never know when it is your turn'],
          ['dots', ['Raise a finger a little, or lean forward. Many people notice that.', 'Say: “I have something to add when you’re done.”', 'Ask friends to tell you openly: “If I talk too long, please say so. I won’t mind.”', 'In a group, agree on a sign or pass an object round. Whoever holds it speaks.']],
          ['h', 'What matters, and what is habit'],
          MANNERS.matters(['Nobody is touched who does not want it.', 'Everybody may speak and everybody may be silent.', 'People are called by their own name.', 'Nobody is mocked for how they speak or move.'],
            ['Eye contact, smiling, shaking hands.', 'How near you stand and how loudly you talk.', 'Small talk before the real topic.', 'How long a pause may last.']),
        ],
        think: ['Think about others',
          ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
          ...MANNERS.think([
            'A new person stands alone at the edge of the room. What might they be hoping for? What could you say?',
            'How do people greet each other in your family? Is it the same with everybody?',
            'Somebody does not look at you while you talk. What reasons could there be?',
            'With whom do you find it easy to talk? What does that person do?',
            'How would you like people to tell you that they need to stop talking?',
          ])],
      }));

    // ---- 1772: sharing space ----
    REF11.make(1772, 'manners-space', 'Sharing space with others',
      'Lines, doors, buses and trains, elevators, noise, phones, personal space and leaving a place clean: what people do, what to say, and why it helps the others.',
      { web: 'drawn', group: 'manners', tags: 'class', grades: 'K3 46 79 1012' },
      [['rules', 'Out among other people'], ['ways', 'When it is too much, and what matters'], ['think', 'Think about others']],
      [],
      (K, get) => {
        const COUNTER = 'Service counter', JOIN = 'Join here', TRAIN = 'Bus or train', ARM = 'about an arm’s length';
        // i18n-skip-start
        const { person, arrow } = MANNERS, { box, say, line, fitSize } = K, OTHER = '#d9e0ea', YOU = '#ffd98a';
        const queue = (x, y, wide) => { const mid = x + wide / 2; return box(mid - 22, y + 1, 44, 8, '#e4ebf4', 1) + say(COUNTER, mid, y + 6.4, fitSize(COUNTER, 4, 40, 600), 600, 'middle') + [16, 26, 36].map(down => person(mid - 10, y + down, 0, OTHER)).join('') + person(mid - 10, y + 48, 0, YOU) + arrow(mid + 9, y + 48, mid - 1.5, y + 48) + say(JOIN, mid + 10.5, y + 49.4, fitSize(JOIN, 4, wide / 2 - 11, 700), 700); };
        const door = (x, y, wide) => { const mid = x + wide / 2, wall = y + 14; return box(x + 1, y + 1, wide - 2, 13, '#e4ebf4', 1) + say(TRAIN, mid, y + 6, fitSize(TRAIN, 3.8, 40, 600), 600, 'middle') + line(mid - 9, wall, mid + 9, wall, 1.6, '#fff') + line(mid - 9, wall - 1.5, mid - 9, wall + 1.5, 0.8) + line(mid + 9, wall - 1.5, mid + 9, wall + 1.5, 0.8) + person(mid, y + 19, 180, OTHER) + person(mid, y + 31, 180, OTHER) + arrow(mid, y + 37, mid, y + 49) + person(mid - 19, y + 23, 0, YOU) + person(mid + 19, y + 23, 0, YOU) + person(mid + 19, y + 34, 0, YOU) + person(mid - 19, y + 34, 0, YOU); };
        const apart = (x, y, wide) => { const mid = x + wide / 2; return person(mid - 14, y + 26, 90, OTHER) + person(mid + 14, y + 26, 270, YOU) + arrow(mid, y + 36, mid - 9, y + 36) + arrow(mid, y + 36, mid + 9, y + 36) + say(ARM, mid, y + 43, fitSize(ARM, 4, wide - 4, 600), 600, 'middle'); };
        // i18n-skip-end
        return {
          rules: ['Out among other people', ...MANNERS.whole(K, get, [
            MANNERS.NOTE,
            ['pics', 3, 52, [[queue, 'A line has an end', 'Whoever came first is served first. New people join at the end.'], [door, 'Out first, then in', 'Wait beside the door until everybody who wants to get out is out.'], [apart, 'A little room', 'With people you do not know well, keep about as much room as your arm is long.']]],
            MANNERS.rule('Waiting in line',
              'They stand behind the last person, leave a little room and wait until it is their turn.',
              'At the bakery people stand side by side, and Femi cannot see where the line ends. So he asks.',
              '“Are you in line?” “Is this the end of the line?” “I think you were here before me.”',
              'Everybody can see that it is fair, and nobody has to push. In an emergency department it is different: there, the person who is most ill goes first.',
              'How do people feel when somebody goes to the front without asking?'),
            MANNERS.rule('Doors',
              'They look behind them and hold the door for a person who is close. They let people come out before they go in.',
              'Beatriz comes with a stroller. The man ahead of her stops and holds the door.',
              '“After you.” “Thanks for holding the door.” “Shall I get the door for you?”',
              'The door does not hit anybody, and people do not get stuck. Anybody can hold a door for anybody. You do not have to let strangers into a locked building.',
              'Your arms are full and the door falls shut in front of you. What might you think?'),
            MANNERS.rule('Buses and trains',
              'They let people get off first. They put a backpack on their lap or on the floor, and they give a seat to somebody who needs it.',
              'Jamal is sitting near the door. Somebody with a cane gets on, and he asks whether they would like his seat.',
              '“Would you like to sit down?” “Is this seat free?” “Excuse me, this is my stop.”',
              'Standing in a moving bus is hard or dangerous for some people. You cannot always see who needs a seat, so people ask and do not judge.',
              'Somebody offers you a seat and you do not need it. How would you like to answer?'),
            MANNERS.rule('Elevators and escalators',
              'In an elevator they move to the back and press the button for others. On an escalator they hold the handrail. In many places people stand on the right, so that others can pass.',
              'The elevator is nearly full. Yusuf sees a person in a wheelchair coming. He steps out and waits for the next one.',
              '“Which floor?” “I’ll wait for the next one.” “Could you press five for me, please?”',
              'The space is small, so each bit of room helps. It is normal to be silent in an elevator. Silence there is not unfriendly.',
              'What might it be like to wait when every elevator is full?'),
            MANNERS.rule('Noise',
              'They speak more quietly where others work, sleep or cannot leave. They use headphones for music, games and videos.',
              'Viktor wants to watch the hockey game on the train. He puts on his headphones.',
              '“Is this too loud for you?” “Could you turn it down a little, please?”',
              'You can look away from a picture, but not from a sound. For some people noise is like pain. Some sounds cannot be held back: a baby’s crying, a tic, a sound that calms somebody. That is not rude.',
              'Which sounds are hard for you to bear? Who could you tell?'),
            MANNERS.rule('Phones',
              'They turn the sound off in class, at a show or in a waiting room. They step aside for a call, and they ask before they take a picture of somebody.',
              'Chloé’s phone rings while she is eating with friends. It is the hospital, so she says why and goes outside.',
              '“Sorry, I need to take this. I’ll be right back.” “May I take a picture of you?”',
              'The people with you know that they still count. And everybody decides for themselves who gets to see their picture.',
              'Your friend looks at a phone while you tell something. What do you feel?'),
            MANNERS.rule('Room for bodies',
              'They ask before they touch a person, their hair, their clothes, a wheelchair, a cane or a dog.',
              'Ravi sees a dog in a harness at the store. He asks if he may pet it. The answer is no, because the dog is working.',
              '“May I pet your dog?” “Could you step back a little, please?” “Would you like some help, or are you all right?”',
              'A body belongs to the person who lives in it, and so do the things that help it. A working dog that is distracted can miss something important.',
              'How would it be if somebody pushed your chair along without asking?'),
            MANNERS.rule('Leaving a place as you would like to find it',
              'They clear their table, take their garbage with them and tell somebody if a thing is broken.',
              'Elif and her family had a picnic. Before they go they look round, and they also pick up a bottle that was not theirs.',
              '“I’ll take this to the garbage.” “The tap in the washroom is dripping. Who can I tell?”',
              'The next person has a nice place too, and whoever cleans has less heavy work.',
              'Who cleans the places where you spend your day? What might make that person glad?'),
        ])],
          ways: ['When it is too much, and what matters',
            ['h', 'If busy places are hard for you'],
            ['dots', ['Headphones, sunglasses, a hood or something to hold in your hand are all fine. You do not have to explain them.', 'Go at a quiet time. Many shops can tell you when that is.', 'You may let a full bus or elevator go and take the next one.', 'You may say: “I need a little more room, please.”', 'Rocking, humming or walking up and down harms nobody. If it is too loud for somebody in a quiet place, look together for a good spot.']],
            ['h', 'Good to know'],
            ['dots', ['Perfume and other scents make some people ill. Many clinics and workplaces ask everybody to come without them.', 'If you have a cough or a fever, stay away from others if you can. Otherwise a mask, some distance and clean hands help.', 'People from places with a lot of people, or a lot of land, are used to standing nearer or farther apart. Neither is wrong.', 'If somebody stares at you or comes too close, you do not have to be polite. Go to where there are other people and ask for help.']],
            ['h', 'What matters, and what is habit'],
            MANNERS.matters(['Ways out stay free.', 'People who need a seat, a ramp or an elevator can use it.', 'Nobody is touched, filmed or followed who does not want it.', 'A person who is in danger gets help first.'],
              ['On which side people stand.', 'How much people talk to strangers.', 'How near they stand.', 'Who goes through a door first.']),
          ],
          think: ['Think about others',
            ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
            ...MANNERS.think([
              'Somebody goes ahead of you in line. What could be the reason? What could you say?',
              'Think of a bus on a rainy morning. Who has the hardest time there? What would help?',
              'Where do you like people to be quiet? Where do you like it lively?',
              'How near is too near for you? How can others tell?',
              'What did a stranger once do that made your day easier?',
            ])],
        };
      });

    // ---- 1773: visits ----
    REF11.make(1773, 'manners-visits', 'Visiting, hosting, gifts and thank-you notes',
      'From the invitation to the thank-you note: what guests and hosts often expect of each other, what to say, and a note to fill in.',
      { web: 'drawn', group: 'manners', tags: 'class', grades: 'K3 46 79 1012' },
      [['guest', 'When you are the guest'], ['host', 'When you are the host, and gifts'], ['note', 'A thank-you note'], ['think', 'Think about others']],
      [],
      (K, get) => ({
        guest: ['When you are the guest', ...MANNERS.whole(K, get, [
          MANNERS.NOTE,
          MANNERS.rule('Answering an invitation',
            'They answer yes or no within a few days. They ask who is invited and tell the host about allergies. “RSVP” on a card means: please answer. It comes from the French “répondez s’il vous plaît”.',
            'Kwame is invited to a dinner. He cannot eat gluten, and he says so when he accepts.',
            '“Thank you for inviting us. We would love to come.” “Thank you, but we can’t make it.” “May I bring my sister?”',
            'The host has to know how many people will eat, and what. A “no” is a good answer too. You do not have to give a reason.',
            'How might it be to plan a party when half of the guests have not answered?'),
          MANNERS.rule('Coming on time',
            'For a meal, many people come at the time they were told or a few minutes later, and not early. If they will be late, they send a message.',
            'Ngoc’s bus is stuck in the snow. She writes to her friend before the dinner begins.',
            '“I’m running 15 minutes late. Please start without me.” “When would you like us to come?”',
            'The food does not get cold, and nobody worries. If you come early, the host may still be cleaning. In some families “seven o’clock” means eight. If you are not sure, ask.',
            'What might the host think when it is late and nobody has written?'),
          MANNERS.rule('Shoes at the door',
            'In many homes people take their shoes off at the door. Guests look where the other shoes are, or ask.',
            'Marek needs his shoes because of his feet. He says so and wipes them well.',
            '“Should I take off my shoes?” “I need my shoes for walking. Is that all right?”',
            'The floor stays clean, above all in snow and mud. In some homes it is a sign of respect. In others people keep their shoes on.',
            'What is the custom in your home? How could a guest find out?'),
          MANNERS.rule('In somebody’s home',
            'They ask before they open a cupboard, the fridge or a closed door. They offer to help.',
            'Daria is thirsty at her friend’s house. She asks for a glass of water.',
            '“May I use your washroom?” “Could I have some water, please?” “Can I carry something?”',
            '“Make yourself at home” is meant kindly: sit down and feel welcome. It seldom means that you may open everything. A home is a private place.',
            'Which places in your home are only for you?'),
          MANNERS.rule('Time to go',
            'They say that they are leaving, thank the host and do not wait too long at the door.',
            'It is ten o’clock. The host yawns and carries the glasses to the kitchen. Ali gets up and says thank you.',
            '“Thank you for having us. We had a lovely evening.” “We should get going. You have to get up early.”',
            'Many hosts do not like to say “please go now”. Yawning, clearing the table or talking about tomorrow can be a hint. If you miss hints, ask at the beginning: “How long would you like us to stay?”',
            'How might a tired host feel when the guests notice it?'),
        ])],
        host: ['When you are the host', ...MANNERS.whole(K, get, [
          MANNERS.rule('Making a guest feel welcome',
            'They come to the door, show where coats and the washroom are, and offer something to drink. They help guests who do not know each other to start a talk.',
            'Omar and Lin have never met. The host tells them that they both play chess.',
            '“Come in. You can put your coat here.” “Would you like something to drink?” “Omar, this is Lin. You both play chess.”',
            'In a strange home, a guest does not know where anything is or what is allowed. If you tell them, they can relax.',
            'What was hard for you when you were in a home for the first time?'),
          MANNERS.rule('Saying clearly what you would like',
            'They tell guests when it starts and ends, who is coming, whether there is a meal and what to bring.',
            'Teresa writes: “Sunday, from two until five. There will be cake and two quiet cats. You do not need to bring anything.”',
            '“It was lovely to have you. I have to get up early tomorrow, so I’ll say good night.” “Please don’t bring a gift. I mean it.”',
            'Nobody has to guess. That is a relief for many people, above all for those who are new or who find hints hard to read.',
            'What do you like to know before you go somewhere?'),
          ['h', 'Gifts'],
          MANNERS.rule('Bringing a gift',
            'For a birthday or a dinner, many people bring something small. Others bring nothing, a drawing, or something they made.',
            'Hyun-woo is invited for dinner. He asks if he may bring dessert.',
            '“I brought you something small.” “Can I bring anything?” “We each brought a dish.”',
            'A gift says: I thought of you. It does not have to cost anything. Some people do not drink alcohol, cannot eat nuts, or are allergic to flowers, so it helps to ask.',
            'Which gift do you still remember? Was it expensive?'),
          MANNERS.rule('Getting a gift',
            'They thank the person and say something true about the gift or about the thought. In some families gifts are opened at once, in others only when the guests have gone.',
            'Emeka gets a book that he already has. He is glad that his aunt knows what he likes.',
            '“Thank you for thinking of me.” “You remembered that I like maps!” “Shall I open it now or later?”',
            'Whoever gives something is often a little nervous. You do not have to pretend that it is perfect. You can thank them for the thought. That is always true.',
            'What might go through the aunt’s mind while Emeka unwraps the book?'),
          ['h', 'What matters, and what is habit'],
          MANNERS.matters(['Allergies are taken seriously.', 'Nobody has to eat, drink or stay.', 'A “no” to an invitation is respected.', 'Children and adults may choose whether they want to be hugged.'],
            ['Shoes on or off.', 'Exactly on time or half an hour later.', 'Whether there is a gift and what it costs.', 'Whether guests help with the dishes.']),
        ])],
        note: ['A thank-you note',
          ['p', 'A note takes a few minutes, and people often keep it for years. A card, a message, a voice message or a drawing is just as good. Late is better than never.'],
          ['table', ['Part of the note', 'For example', 'What it does for the reader'], [3, 6, 6], [
            ['Opening words', '“Dear Aunt Salma,”', 'It is only for her.'],
            ['Thanks', '“Thank you for the book about whales.”', 'You name the thing, so she knows that it arrived.'],
            ['Something of your own', '“I have already read the part about their songs.”', 'She can picture you with the gift. This is the sentence she will remember.'],
            ['A look ahead', '“I hope I’ll see you in the spring.”', 'It tells her that you like being with her, not only the gift.'],
            ['The end', '“Love, Idris”', 'For somebody you know less well: “Kind regards” or “Many thanks”.'],
          ], { shade: true }],
          ['h', 'More sentences to choose from'],
          ['dots', ['After a visit: “We had such a good time at your table.”', 'For help: “Without you I would still be looking for the key.”', 'For money: “I am saving it for a new bicycle bell.”', 'For a teacher: “You explained fractions until I understood them.”', 'For somebody who listened: “It did me good to talk to you.”', 'When you are late: “This comes late, but I have thought of it often.”'], 2],
          ['h', 'My thank-you note'],
          ['p', 'Dear {60},'],
          ['p', 'thank you for {110}.'],
          ['lines', 3, 'What I did with it, or what I liked about it:'],
          ['p', 'I hope {120}.'],
          ['fields', 2, ['Ending:', 'Your name:']],
        ],
        think: ['Think about others',
          ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
          ...MANNERS.think([
            'What makes you feel welcome somewhere?',
            'A guest does not talk much and sits at the edge. What might they need?',
            'You were not invited, and others talk about the party. How does that feel? What could the others do?',
            'Who would be glad to get a note from you? What would you write?',
            'Which customs for visits does your family have? Where do they come from?',
          ])],
      }));

    // ---- 1774: at the table ----
    REF11.make(1774, 'manners-table', 'At the table: manners and why',
      'Eating together without stress: which glass is yours, how to pass and serve, what to say about food you do not want, what knife and fork can tell, and customs at other tables.',
      { web: 'drawn', group: 'manners', tags: 'class food', grades: 'K3 46 79 1012' },
      [['rules', 'Manners at the table'], ['signs', 'What knife, fork and napkin can tell'], ['tables', 'Other tables, other customs'], ['think', 'Think about others']],
      [],
      (K, get) => {
        const YOURS = 'Your place', NEAR = 'Neighbour', BREAD = 'Your bread', DRINK = 'Your drink';
        // i18n-skip-start
        const { at, fork, knife, plate, glass, label } = MANNERS, n1 = value => +value.toFixed(2);
        const seat = (x, y) => plate(x + 30, y + 40, 15) + at(fork(4, 26), x + 9.5, y + 27) + at(knife(3.4, 29), x + 50.5, y + 25) + plate(x + 12, y + 14, 7.5) + `<path d="M${x + 8} ${y + 14.5}q0 -4 4 -4t4 4v2h-8z" fill="#e9c58c" stroke="#1b2a41" stroke-width=".35"/>` + glass(x + 49, y + 14, 5.5);
        const row = (x, y, wide) => { const each = wide / 3, mid = x + each; return K.box(mid, y, each, 66, '#fff4d6', 3) + `<g opacity=".38">${seat(x, y)}${seat(x + 2 * each, y)}</g>` + seat(mid, y) + label(K, NEAR, x + each / 2, y + 63, 50, 4) + label(K, NEAR, x + each * 2.5, y + 63, 50, 4) + label(K, YOURS, mid + each / 2, y + 63, 50, 4.6) + label(K, BREAD, mid + 14, y + 4.4, 26, 3.8) + label(K, DRINK, mid + 46, y + 4.4, 26, 3.8); };
        const dish = (x, y, wide, tall) => plate(x + wide / 2, y + tall / 2, tall / 2 - 1);
        const pausing = (x, y, wide, tall) => dish(x, y, wide, tall) + at(fork(4.4, 27), x + wide / 2 - 3.5, y + tall / 2 - 6, 60) + at(knife(3.8, 28.5), x + wide / 2 + 3.5, y + tall / 2 - 6, -60);
        const done = (x, y, wide, tall) => dish(x, y, wide, tall) + at(fork(4.4, 27), x + wide / 2 - 7.5, y + tall / 2 - 0.5, -60) + at(knife(3.8, 28.5), x + wide / 2 - 4.5, y + tall / 2 - 6.5, -60);
        const left = (x, y, wide, tall) => { const mid = 9.5; return `<g transform="translate(${n1(x + wide / 2)} ${n1(y + 4)}) scale(.82)">` + plate(mid, tall / 2, 17) + at(fork(4.4, 29), mid - 23, tall / 2 - 14) + at(knife(3.8, 32), mid + 23, tall / 2 - 17) + `<path d="M${mid - 43} 12q6 -3 12 0q3 9 0 24q-7 3 -13 -1q3 -12 1 -23z" fill="#f6dfb4" stroke="#1b2a41" stroke-width=".4"/><path d="M${mid - 40} 14q3 9 1 20M${mid - 34} 13q2 10 0 21" fill="none" stroke="#1b2a41" stroke-width=".25"/></g>`; };
        // i18n-skip-end
        return {
          rules: ['Manners at the table', ...MANNERS.whole(K, get, [
            MANNERS.NOTE,
            ['h', 'Which one is mine?'],
            ['draw', 66, row],
            ['p', 'Your bread is on your **left**, and your drink is on your **right**. At a full table this is the question that most people ask themselves.'],
            MANNERS.rule('Starting together',
              'They wash their hands, put phones away and wait until everybody has food or until the host begins.',
              'Five people have their soup. Ruth’s plate has not come yet, and she tells the others to begin.',
              '“May we start?” “Please start, before it gets cold.” “Enjoy your meal!”',
              'Eating together is more than being full. Whoever cooked can sit down too, and nobody has to watch the others eat.',
              'How might it be for the cook when all the plates are empty before they sit down?'),
            MANNERS.rule('Passing and serving',
              'They ask for a dish and do not reach across others. They use the serving spoon, take a little first, and pass the dish on.',
              'The potatoes are at the other end of the table. Santiago asks for them.',
              '“Could you pass the potatoes, please?” “Would anybody like the last piece?”',
              'No sleeve hangs in anybody’s soup. A spoon that was in a mouth does not go back into the shared dish. And there is enough for everybody.',
              'You are the last to get the dish, and it is nearly empty. What do you think?'),
            MANNERS.rule('Chewing and talking',
              'They take small bites, chew with their mouth closed and swallow before they speak.',
              'Leila has just taken a bite when somebody asks her a question. She raises a finger, swallows and then answers.',
              'A raised finger, and then: “Sorry, my mouth was full.”',
              'Others do not have to see or hear the food, and you are less likely to choke. Some people cannot breathe well through the nose or have trouble chewing. They cannot help it.',
              'Which sounds or sights take away your appetite?'),
            MANNERS.rule('Food that you do not want or may not eat',
              'They say “no, thank you” and do not make a face. About an allergy they always speak up, before they eat.',
              'At Jonas’s house there is fish. Amira does not like fish, so she takes rice and vegetables.',
              '“No, thank you.” “I’ll just have the rice, thanks.” “I’m allergic to nuts. Are there any in this?”',
              'Somebody worked for this meal, and “yuck” hurts. “No, thank you” does not. Nobody has to taste everything or empty the plate. With allergies, safety comes before politeness.',
              'You cooked for two hours. What would you like to hear from somebody who does not like it?'),
            MANNERS.rule('Spills, burps and spinach on your teeth',
              'They say one short word, clean up and go on. For coughing and sneezing they turn away. If somebody has food on their face, they say so quietly.',
              'Minh knocks over his juice. His neighbour hands him a napkin, and the conversation goes on.',
              '“Excuse me.” “Sorry, I’ll wipe it up.” Quietly: “You have a bit of sauce on your chin.”',
              'It happens to everybody. When nobody makes much of it, it is soon forgotten.',
              'How would you like to be told that you have something on your teeth?'),
            MANNERS.rule('Talking at the table',
              'They talk so that everybody can join in, and they keep quarrels and disgusting stories for later.',
              'Two cousins talk about a game that Grandmother does not know. One of them explains it to her.',
              '“What was the best thing in your day?” “Grandma, do you want to know how it works?”',
              'A meal is often the only time when all are together. Somebody who eats in silence belongs to the table just as much.',
              'How does it feel when everybody laughs and you do not know why?'),
            MANNERS.rule('Getting up',
              'They thank the cook, ask or say that they are leaving the table, and clear their plate.',
              'Mila has finished and would like to play. She asks first and takes her plate to the kitchen.',
              '“That was good, thank you.” “May I leave the table?” “I’ll clear the plates.”',
              'Cooking and washing up is work. If everybody carries something, it is soon done.',
              'Who does the most work for meals in your home? How do you show that you see it?'),
        ])],
          signs: ['What knife, fork and napkin can tell',
            ['p', 'In many restaurants the staff look at your plate and do not have to ask. At home hardly anybody watches for this.'],
            ['pics', 3, 46, [[pausing, '“I’m not finished”', 'Knife and fork lie apart, their tips towards each other, like a tent.'], [done, '“I’m finished”', 'Knife and fork lie side by side. Think of a clock: the handles point to four.'], [left, 'The napkin at the end', 'Put it loosely to the left of the plate. You do not have to fold it neatly.']]],
            ['dots', ['When you sit down, open the napkin and put it on your lap. It catches crumbs, and you can wipe your mouth or fingers with it.', 'When you get up for a moment, put the napkin on your chair or to the left of the plate. People do both.', 'A knife or fork that has been used stays on the plate and does not go back on the table.', 'If a fork falls down in a restaurant, leave it if you like and ask for another one.']],
            ['h', 'In a restaurant'],
            ['table', ['What you want to do', 'How people often do it'], [4, 9], [
              ['Get the attention of the staff', 'Look towards them and raise a hand a little: “Excuse me, when you have a moment.” No snapping of fingers, no whistling.'],
              ['Find out what is in a dish', '“Is there milk in this?” You may ask as many questions as you need.'],
              ['Send something back', '“I’m sorry, this is still cold in the middle. Could you warm it up?” The person who serves did not cook it.'],
              ['Pay the bill', '“Could we have the bill, please? Together,” or “separate bills, please.” Talk about who pays before you order.'],
              ['Get a quiet table', '“Do you have a table at the edge, away from the kitchen?”'],
            ]],
          ],
          tables: ['Other tables, other customs',
            ['p', 'Good manners at one table can be odd at another. If you are a guest, look at what the others do, or ask: “How do you eat this?” Most people like to show you.'],
            ['table', ['What', 'What people do'], [3, 10], [
              ['Eating with your hands', 'In many homes round the world people eat with their hands or with bread, in some places only with the right hand. They wash their hands before and after.'],
              ['Chopsticks', 'When you pause, lay them side by side on the rest or on the edge of the bowl. Do not stand them upright in the rice: in China, Japan and other places that is a reminder of a funeral.'],
              ['Noodles and soup', 'In parts of East Asia it is fine to slurp hot noodles. At other tables people try to eat them without a sound.'],
              ['Knife and fork', 'Some keep the fork in the left hand all the time. Others cut first and then move the fork to the right hand. Both are correct.'],
              ['The empty plate', 'For some hosts it means “It was good”. For others it means “I would like more”. If you are full, say so.'],
              ['Before the meal', 'Some families pray, sing or are silent for a moment. A guest can just be quiet and wait.'],
              ['Who is served first', 'Often it is guests, older people or children. It depends on the house.'],
            ], { shade: true }],
            ['h', 'When eating with others is hard'],
            ['p', 'Smells, sounds, textures and many voices can be a lot at once. These things are fine:'],
            ['dots', ['Your own fork, cup or straw, or a plate on which the foods do not touch.', 'Headphones or earplugs at the table.', 'Sitting at the edge, standing up in between, leaving the room for a break.', 'Eating the same thing as always, or bringing your own food.', 'Eating before or after, and joining in for the talk.', 'Not being asked about how much or what you eat.'], 2],
            ['h', 'What matters, and what is habit'],
            MANNERS.matters(['Clean hands and clean serving spoons.', 'Allergies.', 'Nobody is made to eat or laughed at while eating.', 'There is enough for everybody.'],
              ['Fork on the left or on the right.', 'Elbows on the table.', 'Talking or silence.', 'Fingers, chopsticks or fork.']),
          ],
          think: ['Think about others',
            ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
            ...MANNERS.think([
              'Which meal do you like to remember? Who was there?',
              'A guest at your table does everything differently from you. What might they be thinking?',
              'Which rule at your table is important to you? What is the reason for it?',
              'Which rule could go? Who could you talk to about it?',
              'How could you show the person who cooks that you see their work?',
            ])],
        };
      });

    // ---- 1775: setting the table ----
    REF11.make(1775, 'manners-setting', 'Setting the table, and what each piece is for',
      'Large drawings of an everyday place, a three-course dinner and a formal dinner, every fork, knife, spoon, plate and glass with its use, and a table to set with scissors and glue.',
      { web: 'drawn', group: 'manners', tags: 'class food cut', grades: 'K3 46 79 1012' },
      [['day', 'Every day'], ['dinner', 'Dinner with three courses'], ['formal', 'A formal dinner'], ['pieces', 'What each piece is for'], ['cut', 'Cut out and set the table'], ['think', 'Think about others', false]],
      [],
      (K, get) => {
        const NAMES = ['Napkin', 'Fork', 'Main plate', 'Knife', 'Spoon', 'Glass'], CUT = 'Cut out along the dashed lines.', GLUE = 'Lay the pieces where they belong. Check with the first page, and then glue them on.';
        // i18n-skip-start
        const { at, fork, knife, spoon, plate, glass, disc, cloth, mat, dot, label, STEEL, THIN } = MANNERS;
        const day = (x, y, wide) => {
          const mid = x + wide / 2, low = y + 82;
          return mat(x + 6, y, wide - 12, 98) + cloth(mid - 76, low - 44, 20, 44) + at(fork(7, 45), mid - 43, low - 45) + plate(mid, y + 57, 31) + at(knife(6, 52), mid + 41, low - 52) + at(spoon(9, 41), mid + 62, low - 41) + glass(mid + 41, y + 15.5, 10)
            + label(K, NAMES[0], mid - 66, low + 9, 22, 4.8) + label(K, NAMES[1], mid - 43, low + 9, 22, 4.8) + label(K, NAMES[2], mid, y + 59, 36, 5.4) + label(K, NAMES[3], mid + 41, low + 9, 20, 4.8) + label(K, NAMES[4], mid + 63, low + 9, 21, 4.8) + label(K, NAMES[5], mid + 63, y + 17, 20, 4.8);
        };
        const bread = (x, y) => plate(x, y, 13) + at(knife(3.8, 25, 'butter'), x - 11, y - 5, -72);
        const sweet = (x, y) => at(spoon(7, 34), x - 17, y, -90) + at(fork(5, 32, 3), x + 17, y + 9, 90);
        const dinner = (x, y, wide) => {
          const mid = x + wide / 2, low = y + 86;
          return mat(x + 2, y, wide - 4, 100) + cloth(mid - 80, low - 42, 18, 42) + at(fork(6.4, 37), mid - 53, low - 37) + at(fork(6.4, 44), mid - 39, low - 44) + plate(mid, y + 59, 28) + disc(mid, y + 59, 16, '#f5dfae') + disc(mid, y + 59, 13.5, '#f3c98b', 0.25) + at(knife(5.6, 51), mid + 38, low - 51) + at(spoon(9.4, 41, true), mid + 53, low - 41)
            + sweet(mid, y + 13) + bread(mid - 52, y + 20) + glass(mid + 40, y + 17, 9) + glass(mid + 60, y + 22, 7.5, '#f6d7dc')
            + [[1, mid - 71, low + 6], [2, mid - 53, low + 6], [3, mid - 39, low + 6], [4, mid, y + 59], [5, mid, y + 80], [6, mid + 38, low + 6], [7, mid + 53, low + 6], [8, mid + 23, y + 13], [9, mid - 23, y + 22], [10, mid - 68, y + 15], [11, mid + 40, y + 17], [12, mid + 60, y + 22]].map(([count, left, down]) => dot(K, count, left, down)).join('');
        };
        const formal = (x, y, wide) => {
          const mid = x + wide / 2, low = y + 95;
          return mat(x, y, wide, 109) + at(fork(6.4, 37), mid - 70, low - 37) + at(fork(6, 40, 3), mid - 57, low - 40) + at(fork(6.4, 44), mid - 44, low - 44) + disc(mid, y + 65, 33, '#f0e3c4') + plate(mid, y + 65, 26) + at(cloth(-8, -15, 16, 30), mid, y + 65)
            + at(knife(5.6, 51), mid + 43, low - 51) + at(knife(5.6, 45, 'fish'), mid + 57, low - 45) + at(spoon(9.4, 41, true), mid + 71, low - 41) + sweet(mid, y + 15) + bread(mid - 58, y + 27) + glass(mid + 43, y + 25, 9) + glass(mid + 61, y + 19, 7.8, '#f6d7dc') + glass(mid + 77, y + 27, 7, '#fbf3c9')
            + [[1, mid - 70, low + 6], [2, mid - 57, low + 6], [3, mid - 44, low + 6], [4, mid, y + 65], [5, mid, y + 87], [6, mid + 27.5, y + 79], [7, mid + 43, low + 6], [8, mid + 57, low + 6], [9, mid + 71, low + 6], [10, mid + 23, y + 15], [11, mid - 23, y + 24], [12, mid - 75, y + 23], [13, mid + 43, y + 25], [14, mid + 61, y + 19], [15, mid + 77, y + 27]].map(([count, left, down]) => dot(K, count, left, down)).join('');
        };
        // all pieces at the same scale, standing on one line
        const stand = (...list) => (x, y, wide, tall) => list.map(([svg, high], place) => at(svg, x + wide / 2 + (place - (list.length - 1) / 2) * 11, y + tall - high)).join('');
        const ware = inside => (x, y, wide, tall) => at(inside, x + wide / 2, y + tall - 1);
        const bowl = (half, high, fill) => `<path d="M${-half} ${-high}C${-half} ${-high * 0.3} ${-half * 0.5} -1 ${-half * 0.36} 0H${half * 0.36}C${half * 0.5} -1 ${half} ${-high * 0.3} ${half} ${-high}Z" fill="${fill || '#fff'}" stroke="#1b2a41" stroke-width=".4"/><ellipse cx="0" cy="${-high}" rx="${half}" ry="${half * 0.17}" fill="#fff" stroke="#1b2a41" stroke-width=".4"/>`;
        const flat = r => (x, y, wide, tall) => plate(x + wide / 2, y + tall / 2, r);
        const cut = (x, y, wide) => {
          const mid = x + wide / 2, low = y + 196, frame = (left, width, high) => `<rect x="${left}" y="${y + 8}" width="${width}" height="${high}" fill="#fff" stroke="#1b2a41" stroke-width=".35" stroke-dasharray="2 1.5"/>`;
          return K.say(CUT, x, y + 4, K.fitSize(CUT, 4.4, wide, 600), 600)
            + frame(x + 2, 26, 60) + cloth(x + 5, y + 16, 20, 44) + frame(x + 34, 22, 60) + at(fork(7, 45), x + 45, y + 15.5) + frame(x + 62, 22, 60) + at(knife(6, 52), x + 73, y + 12) + frame(x + 90, 22, 60) + at(spoon(9, 41), x + 101, y + 17.5) + frame(x + 118, 28, 28) + glass(x + 132, y + 22, 10)
            + K.flow(GLUE, x, y + 82, wide, 4.4, 600, 1.35).body
            + mat(x + 6, y + 94, wide - 12, 116) + plate(mid, low - 40, 31);
        };
        // i18n-skip-end
        return {
          day: ['An everyday place',
            ['draw', 98, day],
            ['p', 'Fork on the left. Knife on the right, with its sharp edge towards the plate. The spoon goes to the right of the knife, and the glass above the knife. The napkin lies to the left of the fork or on the plate.'],
            ['h', 'How to set the table'],
            ['steps', ['Wash your hands and wipe the table.', 'Count: how many people are eating today?', 'Put a plate in front of each chair, about a thumb’s width from the edge of the table.', 'Lay out only the pieces that you need. No soup, no soup spoon.', 'Let the handles end on one line, level with the edge of the plate.', 'Put out glasses, napkins, a jug of water, and a serving spoon for each dish.', 'Look once from every chair: is anything missing?']],
            ['h', 'Why it is always the same'],
            ['p', 'Everybody finds their things without looking for them, and nobody takes the fork of their neighbour. Most people cut with the right hand, so the knife lies on the right. If you are left-handed, you may swap the pieces at your place. The sharp edge faces the plate so that nobody touches it when they reach out.'],
            ['h', 'And if you do not have all that?'],
            ['p', 'A bowl and a spoon make a table too. Chopsticks, bread or clean hands are just as good. What counts is that everybody has a place.'],
          ],
          dinner: ['Dinner with three courses: soup or salad, main course, dessert',
            ['draw', 100, dinner],
            ['p', '**The one rule to remember:** start with the pieces on the outside and work towards the plate, one course after the other.'],
            ['table', ['No.', 'What it is', 'What it is used for'], [1.2, 4.5, 9], [
              ['1', 'Napkin', 'On your lap while you eat'],
              ['2', 'Salad fork', 'For salad or a starter. It is shorter than the other fork.'],
              ['3', 'Dinner fork', 'For the main course'],
              ['4', 'Soup bowl', 'For the soup. It is taken away before the main course.'],
              ['5', 'Dinner plate', 'For the main course'],
              ['6', 'Dinner knife', 'For the main course'],
              ['7', 'Soup spoon', 'For the soup. It lies outside because soup comes first.'],
              ['8', 'Dessert spoon', 'For dessert. Its handle points to the right.'],
              ['9', 'Dessert fork', 'For dessert. Its handle points to the left.'],
              ['10', 'Bread plate with butter knife', 'For your bread. It is always on your left.'],
              ['11', 'Water glass', 'Above the knife, on your right'],
              ['12', 'Second glass', 'For another drink, such as juice or wine'],
            ], { size: 0.9 }],
            ['small', 'Some families lay the salad fork next to the plate, because they eat the salad after the main course. Coffee and tea come at the end, with their own cups and spoons.'],
          ],
          formal: ['A formal dinner: soup, salad, fish, main course, dessert',
            ['draw', 109, formal],
            ['p', 'It looks like a lot, but it works in the same way: from the outside to the plate. With each course, the used pieces are taken away. At the end the table is nearly empty.'],
            ['table', ['No.', 'What it is', 'What it is used for'], [1.2, 4.5, 9], [
              ['1', 'Salad fork', 'For the salad. Here the salad comes before the fish.'],
              ['2', 'Fish fork', 'For the fish course'],
              ['3', 'Dinner fork', 'For the main course'],
              ['4', 'Napkin', 'On the plate, or to the left of the forks'],
              ['5', 'Main plate', 'For the first course'],
              ['6', 'Large plate under it (charger)', 'It protects the table and makes it look festive. Nobody eats from it.'],
              ['7', 'Dinner knife', 'For the main course'],
              ['8', 'Fish knife', 'To lift fish off the bones. It is not sharp.'],
              ['9', 'Soup spoon', 'For the soup, on the far right'],
              ['10', 'Dessert spoon', 'For dessert. It is often brought in only with the dessert.'],
              ['11', 'Dessert fork', 'For dessert, together with the spoon'],
              ['12', 'Bread plate with butter knife', 'Break off a small piece of bread, butter it and eat it. Then take the next one.'],
              ['13', 'Water glass', 'Above the knives'],
              ['14', 'Glass for red wine', 'It stays empty, or is filled with something else, if you do not drink wine.'],
              ['15', 'Glass for white wine', 'For the fish course'],
            ], { size: 0.92 }],
            ['h', 'One course after the other'],
            ['steps', [
              '**Soup:** the spoon on the far right. Many people fill it by moving it away from themselves, because it drips less that way.',
              '**Salad:** the fork on the far left.',
              '**Fish:** the next fork on the left, and the fish knife on the right.',
              '**Main course:** the last fork on the left and the last knife on the right.',
              '**Dessert:** the spoon and the fork above the plate. The fork holds the food, and you eat from the spoon.',
              '**Coffee or tea:** the cup comes with its own small spoon.',
            ]],
            ['small', 'If you do not know which piece to take, wait and see what the others do. If you take the wrong one, just go on eating and ask for another later. The person beside you is probably not sure either.'],
          ],
          pieces: ['What each piece is for',
            ['p', 'All the pieces are drawn at the same scale, so you can compare them. You do not need to own them all. A fork, a knife and two sizes of spoon are enough for almost everything.'],
            ['h', 'Forks'],
            ['pics', 4, 41, [[stand([fork(5.8, 39), 39]), 'Dinner fork', 'The largest fork at your place. For the main course.'], [stand([fork(6, 33), 33]), 'Salad fork', 'Shorter. For salad and starters.'], [stand([fork(4.6, 29, 3), 29]), 'Dessert fork', 'Small. For cake and other desserts.'], [stand([fork(3.2, 28, 3), 28]), 'Seafood fork', 'Narrow. For oysters, shrimp and crab.']]],
            ['h', 'Knives'],
            ['pics', 4, 47, [[stand([knife(4.8, 45), 45]), 'Dinner knife', 'Rounded tip. Cuts most food.'], [stand([knife(4.4, 43, 'steak'), 43]), 'Steak knife', 'Pointed and very sharp, with small teeth. For meat.'], [stand([fork(5.6, 35, 3), 35], [knife(5.4, 40, 'fish'), 40]), 'Fish fork and fish knife', 'The flat blade slides under the fish and lifts it off the bones.'], [stand([knife(4.8, 32, 'butter'), 32]), 'Butter knife', 'Short and blunt. Spreads butter.']]],
            ['h', 'Spoons'],
            ['pics', 4, 46, [[stand([spoon(8.6, 35, true), 35]), 'Soup spoon', 'Often round and deep. Soup only.'], [stand([spoon(7.4, 35), 35]), 'Dessert spoon', 'Pudding, ice cream, cereal.'], [stand([spoon(5.8, 27), 27]), 'Teaspoon', 'Small. For stirring tea or coffee, and for yogurt.'], [stand([spoon(10.5, 44), 44]), 'Serving spoon', 'Large. It stays in the dish that everybody shares.']]],
            ['h', 'Plates, bowls and glasses'],
            ['pics', 4, 27, [
              [flat(13), 'Dinner plate', 'The main course.'], [flat(10), 'Salad plate', 'Salad, a starter or cake.'], [flat(7.5), 'Bread plate', 'Bread and butter, on your left.'], [ware(bowl(12, 9)), 'Soup bowl', 'Soup, stew, cereal.'],
              [ware(`<path d="M-6 -20L-4.8 -1Q-4.7 0 -3.6 0H3.6Q4.7 0 4.8 -1L6 -20Z" fill="#fff" stroke="#1b2a41" stroke-width=".4"/><path d="M-5.6 -14L-4.7 -1.6Q-4.6 -.8 -3.6 -.8H3.6Q4.6 -.8 4.7 -1.6L5.6 -14Z" fill="#d3e8f5"/><ellipse cx="0" cy="-20" rx="6" ry="1.2" fill="#fff" stroke="#1b2a41" stroke-width=".4"/>`), 'Water glass', 'Water, milk, juice.'],
              [ware(`<path d="M-5 -24C-7 -15 -4 -11.500 0 -11.500S7 -15 5 -24Z" fill="#fff" stroke="#1b2a41" stroke-width=".4"/><path d="M-5.700 -18C-5.500 -13.500 -3 -12 0 -12S5.500 -13.500 5.700 -18Z" fill="#f6d7dc"/><ellipse cx="0" cy="-24" rx="5" ry="1" fill="#fff" stroke="#1b2a41" stroke-width=".4"/><path d="M0 -11.500V-1" stroke="#1b2a41" stroke-width=".9"/><ellipse cx="0" cy="-1" rx="5" ry="1" fill="#fff" stroke="#1b2a41" stroke-width=".4"/>`), 'Glass with a stem', 'Wine, or another drink at a festive meal. Hold it by the stem.'],
              [ware(`<ellipse cx="0" cy="-1.500" rx="12" ry="2.200" fill="#fff" stroke="#1b2a41" stroke-width=".4"/><path d="M7 -11q5.500 -.5 5 3t-7 3.500" fill="none" stroke="#1b2a41" stroke-width="1.100"/><path d="M-7.500 -13C-7.500 -5 -4.500 -2 -3 -2H3C4.500 -2 7.500 -5 7.500 -13Z" fill="#fff" stroke="#1b2a41" stroke-width=".4"/><ellipse cx="0" cy="-13" rx="7.500" ry="1.500" fill="#b98b62" stroke="#1b2a41" stroke-width=".4"/>`), 'Cup and saucer', 'Coffee or tea, after the meal. The spoon lies on the saucer.'],
              [ware(`<path d="M-9 0V-18H7V-2" fill="#f6dfb4" stroke="#1b2a41" stroke-width=".4" stroke-linejoin="round"/><path d="M-9 0L7 -2L10 -19L7 -18" fill="#fbeecf" stroke="#1b2a41" stroke-width=".4" stroke-linejoin="round"/><path ${THIN} d="M-1 -18V-1"/>`), 'Napkin', 'Cloth or paper. For your lap, your mouth and your fingers.'],
            ]],
          ],
          cut: ['Set the table', ['draw', 212, cut], ['small', 'Print this page on heavy paper if you can. You can also draw your own food on the plate.']],
          think: ['Think about others',
            ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
            ...MANNERS.think([
              'You come home, and the table is set and your place is ready. How does that feel?',
              'What does a table look like in your family when it is a special day?',
              'Somebody at the table takes the wrong fork and turns red. What could you do?',
              'Who could you set a table for? What would you put on it, just for them?',
            ])],
        };
      });

    // ---- 1776: messages and online ----
    REF11.make(1776, 'manners-messages', 'Messages, email, calls and online',
      'Texting, group chats, email, calls, video meetings and posts: what people often expect, what to write, and what to do when somebody is unkind.',
      { web: 'drawn', group: 'manners', tags: 'class', grades: '46 79 1012' },
      [['rules', 'Messages, calls and posts'], ['mail', 'An email that is easy to answer'], ['think', 'Think about others']],
      [],
      (K, get) => ({
        rules: ['Messages, calls and posts', ...MANNERS.whole(K, get, [
          MANNERS.NOTE,
          ['h', 'Say at once what it is about'],
          ['p', 'If somebody only writes “Hi” or “We need to talk”, the other person waits and may worry. One message with everything in it is easier.'],
          MANNERS.chat(K, [[0, '**Unclear:** Hi. Are you there? I have to ask you something.'], [1, '**Clear:** Hi Malik! Could you lend me your bike pump on Saturday? Tomorrow is soon enough for an answer.']]),
          MANNERS.rule('Answering, and waiting for an answer',
            'They do not expect an answer at once. If they need time, they say so in one line. At night they write only if it is urgent.',
            'Giulia writes in the morning, and in the evening there is still no answer. She waits until the next day and then asks once more.',
            '“I saw your message. I’ll answer tomorrow.” “No rush.” “I need to know by Thursday, please.”',
            'A person who does not answer may be working, sleeping or worn out. Often it has nothing to do with you.',
            'What do you think when an answer takes a long time? What else could be the reason?'),
          MANNERS.rule('How a message sounds',
            'They read a message once more before they send it. They write jokes so that nobody can take them the wrong way, or they add a sign such as a smile.',
            'Ben writes: “Great, you’re late again.” He meant it as a joke. Anjali is hurt.',
            '“That was a joke, sorry! I’m glad you’re here.” “How did you mean that?”',
            'In writing there is no voice and no face. MANY CAPITAL LETTERS look like shouting. A lone “OK.” sounds cold to some people and is quite normal for others. Asking is better than guessing.',
            'Have you ever taken a message the wrong way? What would have helped?'),
          MANNERS.rule('Group chats',
            'They write to the group only what concerns the group. Everybody may turn off the sound or leave.',
            'The team chat has 80 new messages. Ella turns off the sound and tells the others how to reach her.',
            '“I’m muting this chat. Please write to me directly if it’s urgent.” “Can we find another chat for the pictures?”',
            'Every message makes a phone ring or light up for all of them. People who read slowly, or who are tired, can still follow.',
            'How might it feel when everybody in the group gets an answer and you do not?'),
          MANNERS.rule('Phone calls and voice mail',
            'They say who is calling and why, and ask if it is a good moment. In a voice message they say their number slowly, twice.',
            'Kofi calls the dentist. He has written down beforehand what he wants to say.',
            '“Hello, this is Kofi Mensah. I’m calling about my appointment.” “Is this a good time?” “Could you say that more slowly, please?”',
            'The other person cannot see who is there. Many people do not like phone calls. You may ask: “Can we do this by message?”',
            'What makes a call easier for you: notes, a quiet room, somebody beside you?'),
          MANNERS.rule('Video calls',
            'They turn off the microphone when they are not speaking, and raise a hand or write in the chat when they want to speak.',
            'Dogs are barking at Yara’s house. She turns off her microphone and writes her question in the chat.',
            '“You’re on mute.” “I’m leaving my camera off today, but I’m listening.” “I’ll put my question in the chat.”',
            'Every sound from every home is heard by everybody. A camera shows a private room, and looking at many faces is tiring. If nobody needs to see you, it can stay off. If a class or workplace has a rule about it, talk to them.',
            'What reasons might a person have to leave the camera off?'),
          MANNERS.rule('Pictures and posts of others',
            'They ask before they post or pass on a picture, a video or a private message. If somebody says no, they take it down.',
            'Nils has a funny picture of Ada asleep on the bus. He shows it to her first. She does not want it online.',
            '“May I post this?” “Please take that picture down.” “I’d rather not be tagged.”',
            'What is online can be copied, and often you cannot get it back. Whoever is in the picture has to live with it. With pictures of children, ask the parents as well as the child.',
            'What might Ada feel if she finds the picture through somebody else?'),
          MANNERS.rule('When it gets unkind',
            'They do not answer while they are angry. They write about the matter, not the person. If it goes too far, they stop, block and report.',
            'Under a video, somebody calls Aylin stupid. She does not answer. She takes a screenshot, blocks the person and tells her sister.',
            '“I see it differently.” “I’m stopping this conversation now.” “This is not funny to me. Please stop.”',
            'Behind every name there is a person who reads it. But you do not owe politeness to anybody who threatens or harasses you. Keep proof and tell somebody you trust.',
            'Would you say it in the same way if the person were sitting beside you?'),
        ])],
        mail: ['An email that is easy to answer',
          ['table', ['Part of the email', 'For example', 'Why'], [3, 6.5, 5.5], [
            ['Subject line', 'Science project: may I hand it in on Friday?', 'The other person knows what it is about before they open it.'],
            ['Opening words', 'Hello Mr. Haddad,', 'Use the name and title that the person uses. If you do not know, write the full name: “Hello Robin Haddad,”.'],
            ['Your request', 'I would like to hand in my project on Friday instead of Wednesday.', 'It comes first, so nobody has to look for it.'],
            ['The reason, in short', 'I was ill for three days and still have to finish the measurements.', 'Two sentences are enough.'],
            ['A clear question', 'Is that all right with you? I would be glad to have an answer by Tuesday.', 'The person can answer with one word.'],
            ['Thanks and name', 'Thank you! Amina Yusuf, Grade 8B', 'Teachers and offices know many people with the same first name.'],
          ], { shade: true }],
          ['h', 'To, Cc, Bcc and “reply all”'],
          ['table', null, [3, 11], [
            ['To line', 'The people who should do or answer something.'],
            ['Cc', 'People who should know about it but do not have to answer. Everybody sees their addresses.'],
            ['Bcc', 'Nobody sees these addresses. Good for a message to many people who do not know each other.'],
            ['Reply to one', 'Your answer goes only to the person who wrote.'],
            ['Reply all', 'Your answer goes to everybody. Use it only if they all need it. “Thanks!” goes to one person.'],
            ['Forward', 'Somebody else gets the whole message, also what is farther down. Ask first if it is private.'],
          ]],
          ['h', 'Before you send it'],
          ['ticks', ['The name is spelled correctly.', 'The question is easy to find.', 'The attachment is attached.', 'The right people are in the “To” line.', 'I was calm when I wrote it. If not, I will wait until tomorrow.', 'Nothing in it is a secret.'], 2],
          ['h', 'What matters, and what is habit'],
          MANNERS.matters(['Private things stay private.', 'No threats, no insults, no pictures without a yes.', 'Nobody has to be reachable all the time.'],
            ['“Dear”, “Hello” or “Hi”.', 'Smileys, or none.', 'A call or a message.', 'A period at the end of a text message.']),
        ],
        think: ['Think about others',
          ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
          ...MANNERS.think([
            'Which message made you happy? What did it say?',
            'Everybody has read your message, and nobody answers. What goes through your mind? What might be going on with them?',
            'How would you like to be asked whether a picture of you may stay up or should come down?',
            'When would you rather talk to a person than write? When is it the other way round?',
            'What is a good time in the evening to put the phone away? What would help you?',
          ])],
      }));

    // ---- 1777: hidden rules ----
    REF11.make(1777, 'manners-hidden', 'Hidden rules at school and at work',
      'What everybody seems to know and nobody says aloud: rules at school and at work, what people often mean by what they say, rules you may break, and questions to ask in a new place.',
      { web: true, group: 'manners', tags: 'class', grades: '79 1012' },
      [['school', 'Hidden rules at school'], ['work', 'Hidden rules at work'], ['mean', 'What people say and what they often mean'], ['free', 'What politeness does not ask of you'], ['mine', 'My questions in a new place']],
      [],
      () => {
        const HEADS = ['The situation', 'What is often expected', 'Why', 'Words to say'], SHARES = [2.8, 4, 4, 3.6];
        return {
          school: ['Hidden rules at school',
            ['p', 'Some rules are written on the wall. Others nobody says aloud, because people think that everybody knows them. They are called unwritten rules, or the hidden curriculum. If nobody has told you, you cannot know. Asking is not silly. It is clever.'],
            ['table', HEADS, SHARES, [
              ['The teacher says, “Can you open your books?”', 'You open your book. It is a request and not a question about what you can do.', 'A question sounds friendlier than an order.', '“Which page, please?”'],
              ['You are late', 'You come in quietly, sit down and explain later.', 'The others are in the middle of a thought.', 'After class: “I’m sorry I was late. What did I miss?”'],
              ['The bell rings and the teacher is still talking', 'You stay until the teacher has finished the sentence or says that you may go.', 'The last sentence is often about homework or a test.', '“Could you write that on the board, please?”'],
              ['Seats that nobody gave out', 'After a few days people sit where they always sit.', 'A place they know makes many people feel safe.', '“Is somebody sitting here?”'],
              ['“Any questions?”', 'You may really ask. A short question comes now, a long one after class.', 'Others often have the same question.', '“Could you give one more example?”'],
              ['Working in a group', 'Everybody does a part and says early if it does not work out.', 'If not, one person has to do it all at the end.', '“What can I take over?” “I need until Thursday.”'],
              ['Somebody wants to copy your homework', 'You may say no.', 'It can get both of you into trouble, and it does not help them learn.', '“I won’t lend it, but I can show you how it works.”'],
              ['A friend tells you a secret', 'You keep it. If somebody is in danger or is being hurt, tell an adult you trust.', 'Trust grows slowly, but help comes first.', '“That sounds dangerous. Let’s tell somebody together.”'],
            ], { size: 0.92, shade: true }],
            ['h', 'A hidden rule in my school that I would explain to a new student'],
            ['lines', 2, 'The rule, and the reason for it:'],
          ],
          work: ['Hidden rules at work',
            ['p', 'Each workplace has its own. A good time to ask is the first week, when everybody expects questions. A good person to ask is somebody who started not long ago.'],
            ['table', HEADS, SHARES, [
              ['“We start at nine”', 'In many places it means: ready to work at nine, with your coat off and the computer on.', 'Others may be waiting to begin with you.', '“When should I be here, and when does my paid time begin?”'],
              ['“When you have a moment”', 'It often means today or tomorrow, not some day.', 'It is meant to sound friendly, but it can be unclear.', '“By when do you need it?”'],
              ['You are ill or late', 'You let somebody know before work begins.', 'They can plan, and nobody worries about you.', '“Who do I tell when I’m ill, and how?”'],
              ['The shared kitchen', 'You wash your cup, wipe the microwave and leave other people’s food alone.', 'Nobody there is paid to clear up after the others.', '“Whose milk is this? May I have some?”'],
              ['First names', 'In many workplaces people use first names, even for the boss. In others they do not.', 'It shows how formal the place is.', '“What would you like me to call you?”'],
              ['Meetings', 'You read the invitation first, let others finish, and may say that you need time to think.', 'Good ideas often come later.', '“I’d like to think about it. I’ll write to you this afternoon.”'],
              ['Clothes, “business casual”', 'Often a shirt or a sweater, and pants or a skirt, neither a suit nor sports clothes. It differs a lot.', 'The word means something else in every place.', '“Could you show me an example?”'],
              ['Private things', 'People do not ask about pay, faith, health, age or plans for children. Whoever wants to tell, tells.', 'Some answers could be used against a person.', '“I’d rather keep that to myself.”'],
              ['You made a mistake', 'You say so soon, and you bring an idea for putting it right.', 'A small mistake that is known early stays small.', '“I sent the wrong list. I’ll send the right one now.”'],
              ['Lunch break', 'You may join in or be alone. Both are fine.', 'Some rest by talking, others in silence.', '“I need some quiet today. I’ll join you tomorrow.”'],
            ], { size: 0.92, shade: true }],
          ],
          mean: ['What people say and what they often mean',
            ['p', 'Many people do not say directly what they want, because they do not want to push or hurt anybody. That is not a lie to them, but it can be hard to understand. The middle column is a guess, not a rule. If it matters, ask.'],
            ['table', ['They say', 'They often mean', 'You can ask or say'], [4.4, 5.4, 5], [
              ['“We should have coffee some time.”', 'I like you. It is not a plan yet.', '“I’d like that. How about Tuesday?”'],
              ['“You might want to look at this again.”', 'Please change it.', '“What should I change?”'],
              ['“That’s an interesting idea.”', 'It can be praise. It can also mean “I am not sure about it”.', '“What do you like about it, and what not?”'],
              ['“It’s cold in here.”', 'Perhaps: please close the window.', '“Shall I close the window?”'],
              ['“I’m fine.”', 'I am fine. Or: I do not want to talk about it now.', '“All right. I’m here if you want to talk.”'],
              ['“Whatever you like.”', 'I do not mind. Or: I do mind, but I do not want to say so.', '“Which of the two would you choose?”'],
              ['“I’ll let you go now.”', 'I would like to end this talk.', '“Yes, talk to you soon. Bye!”'],
              ['“Make yourself at home.”', 'Feel welcome. It does not mean that you may use everything.', '“Thank you. Where may I sit?”'],
              ['“No offence, but…”', 'Now comes something that could hurt you.', '“Please tell me what you would like me to do.”'],
              ['“With all due respect…”', 'I do not agree with you at all.', '“How do you see it?”'],
            ], { shade: true, bold: false }],
            ['h', 'You may ask for clear words'],
            ['dots', ['“I don’t always notice hints. Please tell me directly.”', '“Was that a request or an idea?”', '“Could you write that down for me?”', '“Is this urgent?”'], 2],
          ],
          free: ['What politeness does not ask of you',
            ['p', 'Some unspoken rules are useful. Others only make life hard for people. Being polite never means that you have to do these things:'],
            ['dots', [
              'let somebody touch, hug or kiss you',
              'laugh at a joke that hurts you or others',
              'stay where you do not feel safe',
              'keep a secret that harms somebody',
              'answer questions about your body, health, faith, family or where you come from',
              'look into people’s eyes, sit perfectly still, or hide movements and sounds that do you good',
              'hide who you are, your language or your accent',
              'say yes when you mean no',
              'eat or drink something that you do not want',
              'do work for others again and again because you are too polite to say no',
            ]],
            MANNERS.NOTE,
            ['h', 'And the other way round'],
            ['p', 'If somebody misses a hidden rule, tell them kindly, alone, and with the reason. Do not laugh and do not roll your eyes. You could say: “People here usually write before they drop in. I didn’t know that at first either.”'],
            ['h', 'Is it a good rule?'],
            ['steps', ['What is it for? Whom does it help?', 'What happens if somebody does not follow it? Is anybody hurt?', 'Can everybody follow it? Who finds it hard?', 'Could we say it aloud, change it, or leave it out?']],
            ['lines', 2, 'A rule that I would like to change, and why:'],
          ],
          mine: ['My questions in a new place',
            ['p', 'Take this page with you on the first day in a new school, job, club or home. Ask one person or several. You do not need every answer at once.'],
            ['fields', 1, ['The place:', 'A person I can ask:']],
            ['table', ['Question', 'Answer'], [6, 7], [
              ['When should I be there, and when may I leave?', ''],
              ['Who do I tell when I am ill or late, and how?', ''],
              ['What do people call each other here?', ''],
              ['Where may I sit, eat and put my things?', ''],
              ['What do people wear here?', ''],
              ['Where can I go when I need quiet?', ''],
              ['How do I ask for help: go there, call or write?', ''],
              ['When may I use my phone?', ''],
              ['What do new people here often get wrong?', ''],
              ['What should I never do here?', ''],
            ], { bold: false, high: 14 }],
          ],
        };
      });

    // ---- 1778: putting it right, no, help ----
    REF11.make(1778, 'manners-repair', 'Putting things right, saying no and asking for help',
      'How an honest apology works, how to answer one, how to say no and hear a no, how to say that something bothers you, and how to ask for help or offer it.',
      { web: 'drawn', group: 'manners', tags: 'class', grades: 'K3 46 79 1012' },
      [['sorry', 'When something went wrong'], ['no', 'Saying no and hearing no'], ['help', 'Asking for help and offering it'], ['think', 'Think about others']],
      [],
      (K, get) => ({
        sorry: ['When something went wrong',
          ['p', 'Everybody makes mistakes, also people with the best manners. What you do afterwards often counts for more than the mistake.'],
          ['h', 'An apology in five steps'],
          ['table', ['Step', 'For example', 'What it does for the other person'], [4, 5.5, 5.5], [
            ['1. Say what you did.', '“I told Ben what you told me in private.”', 'They see that you know what it is about.'],
            ['2. Say what it did to them.', '“You trusted me, and that hurt you.”', 'They do not have to explain it to you.'],
            ['3. Say sorry, without “but”.', '“I’m sorry.”', '“But” sounds as if it were their fault.'],
            ['4. Put right what you can.', '“I asked Ben not to tell anybody else.”', 'Something really changes.'],
            ['5. Say what you will do next time.', '“From now on I’ll ask you first.”', 'It is easier for them to trust you again.'],
          ], { shade: true }],
          ['p', 'After that, give them time. Nobody has to forgive you at once, or at all. You can write it, draw it or say it, today or next week.'],
          ['h', 'Say it better'],
          ['table', ['Not so helpful', 'Better'], [5, 7], [
            ['“I’m sorry if you were hurt.”', '“I’m sorry that I laughed at you.”'],
            ['“Sorry, but you started it.”', '“I’m sorry that I shouted.”'],
            ['“It was only a joke.”', '“I thought it was funny, and it hurt you. I won’t do it again.”'],
            ['“I’m the worst person in the world.”', '“I made a mistake. How can I put it right?”'],
            ['“I said sorry, so it has to be all right now.”', '“I understand that you need time.”'],
          ], { bold: false }],
          ['h', 'When somebody says sorry to you'],
          ['dots', ['If it is all right again: “Thank you for telling me. It’s all right.”', 'If it is not all right yet: “Thank you for saying that. I’m still upset. I need some time.”', 'If it happens again and again: “You often say that. I want it to stop.”', 'You do not have to say “it’s all right” when it is not. And you do not have to be friends again.']],
          ['h', 'When you missed a custom'],
          ['p', 'You did not know, and now you do. One sentence is enough: “I didn’t know that. Thank you for telling me.” You do not have to be ashamed, and you do not have to apologize ten times.'],
          MANNERS.NOTE,
        ],
        no: ['Saying no and hearing no', ...MANNERS.whole(K, get, [
          MANNERS.rule('No to an invitation or a favour',
            'They say a clear “no”, thank the person, and perhaps offer something else. The reason can stay private.',
            'A co-worker asks Fatou to take her shift on Sunday. Fatou needs her day off.',
            '“No, I can’t on Sunday.” “Thanks for asking, but no.” “I can’t do it all, but I could do the first part.”',
            'With a clear “no”, the other person can ask somebody else. “Maybe” leaves them waiting.',
            'What is easier for you to hear: a clear “no”, or a “maybe” that later becomes a “no”?'),
          MANNERS.rule('No to being touched, and in danger',
            'They say no, loudly and without “please” or “sorry”, and go away. Then they tell somebody who can help, until somebody does.',
            'An uncle wants a kiss. Linh does not. She waves instead, and her mother backs her up.',
            '“No.” “Stop. I don’t like that.” “I don’t want a hug. I’ll wave to you.”',
            'Your body belongs to you. This “no” does not have to be polite, and you do not have to give a reason. It is never your fault if somebody does not listen.',
            'How can the people around her help Linh so that it is easy to say no?'),
          MANNERS.rule('When you hear a no',
            'They accept it, say something short, and do not ask again and again.',
            'Diego asks Nadia if she wants to dance. She says no. He says “all right” and goes back to his friends.',
            '“All right.” “Thanks for telling me.” “Maybe another time, if you like.”',
            'The other person can say no without being afraid. Then their “yes” is a real yes. A “no” to a plan is not a “no” to you. It may still hurt a little, and that passes.',
            'How might Nadia feel if Diego asks three more times?'),
          MANNERS.rule('Telling somebody that something bothers you',
            'They say it to the person alone: what happened, how it was for them, and what they would like instead.',
            'Chidi’s roommate leaves dirty dishes standing. Chidi does not wait until he explodes. He says so on the second day.',
            '“When the dishes stay in the sink, I can’t cook. Could you wash them in the evening?” “I felt left out yesterday.”',
            'The other person may not have noticed at all. When you talk about yourself and not about their faults, it is easier for them to listen.',
            'How would you like to be told that you do something that bothers others?'),
        ])],
        help: ['Asking for help and offering it', ...MANNERS.whole(K, get, [
          MANNERS.rule('Asking for help',
            'They say what they need, how long it will take and what they have tried. They give the other person the choice.',
            'Hanna cannot open the file. She asks a classmate, who is just reading, if he has two minutes.',
            '“Do you have two minutes? I can’t get this open.” “Could you show me how it works?” “I need help.”',
            'Many people are glad to help, but they do not see that you need it. In an emergency, do not wait and do not be polite. Call out loudly, or call for help.',
            'How do you feel when somebody asks you for help?'),
          MANNERS.rule('Offering help',
            'They ask first, wait for the answer, and then do it the way the person wants it.',
            'A man with a white cane is standing at the crossing. Joana asks him. He says that he is only waiting for a friend.',
            '“Would you like some help?” “What can I do?” “Shall I carry that for you, or can you manage?”',
            'A person knows best what they need. Help that nobody asked for can feel like “You can’t do that”, and it can even be dangerous.',
            'When did help feel good to you? When was it too much?'),
          MANNERS.rule('When you did not understand',
            'They say so at once and ask for it in another way: more slowly, in other words, in writing.',
            'At the counter, Mehmet understands only half. He asks for the most important words on a piece of paper.',
            '“I didn’t understand that.” “Could you say it in other words?” “So I come back on Monday with the form. Is that right?”',
            'The other person can explain it now. Later it is harder. If you repeat it in your own words, both of you notice whether something is missing.',
            'How would you like people to speak to you if you were learning a new language?'),
          MANNERS.rule('Taking help, or not',
            'They say yes and thank the person, or they say no in a friendly way. Both are fine.',
            'Greta’s neighbour offers to shovel her snow. Greta accepts, and she bakes him a loaf of bread, because she likes to.',
            '“Yes, please. That would help me a lot.” “Thank you, I’d like to do it myself.”',
            'Taking help is not weakness. Nobody has to pay it back at once. People help each other in turns, often over many years.',
            'Is it harder for you to give help or to take it? Why might that be?'),
          ['h', 'What matters, and what is habit'],
          MANNERS.matters(['A “no” counts, the first time.', 'In danger, safety comes before politeness.', 'Whoever did harm helps to put it right.', 'People decide for themselves whether they want help.'],
            ['Whether you give a reason.', 'Whether you apologize in words, in writing or by doing something.', 'How soon you ask for help.', 'Whether you give something in return.']),
        ])],
        think: ['Think about others',
          ['p', 'There are no wrong answers. You can write, draw or talk about it with somebody.'],
          ...MANNERS.think([
            'Which apology did you believe? What was different about it?',
            'Somebody made a mistake and is ashamed. What could you say?',
            'To whom is it hard for you to say no? What are you afraid of?',
            'A person says no to you. How can you be kind to them, and to yourself?',
            'Who can you ask for help, by day and by night? Write down three names.',
          ])],
      }));

    // ---- 1779: practice ----
    REF11.make(1779, 'manners-practice', 'What would you do? Situations and cards',
      'Everyday situations to think through, twelve cards to cut out for each age, question cards, a page for one week, and advice for the person who leads the group.',
      { web: true, group: 'mannersWork', tags: 'class cut', grades: 'K3 46 79 1012' },
      [['sheet', 'Situations to think through'], ['cards', 'Situation cards to cut out'], ['ask', 'Question cards to cut out'], ['week', 'My week'], ['lead', 'For teachers, parents and group leaders']],
      [pSel('who', 'Situations for', 'school', [['young', 'Young children'], ['school', 'Grades 4 to 9'], ['older', 'Teens and adults']])],
      (K, get) => {
        const SHEET = {
          young: ['A child in your class falls down and cries.', 'Your friend has the red crayon. You want it too.', 'Grandma wants a hug. You do not want one today.', 'You bump into somebody’s tower of blocks, and it falls over.'],
          school: ['Two students have saved the last free seat for a friend. You need a place to sit.', 'Your friend shows you a drawing and asks how you like it. You think the hands look odd.', 'You are telling a story, and somebody starts to talk about something else.', 'In the group chat somebody makes fun of a classmate. Others send laughing faces.'],
          older: ['A co-worker eats a sandwich beside you every day, very loudly. You can hardly work.', 'You have promised to come to a party. In the evening you notice that you have no strength left.', 'A friend tells you about a problem for the third time this week. You are tired yourself.', 'At dinner somebody makes a joke about people from another country. Most of them laugh.'],
        };
        const CARDS = {
          young: [
            ['The birthday gift', 'You unwrap a puzzle. You already have the same one. The child who gave it to you is watching.'], ['The door', 'Somebody is walking behind you with a big box.'], ['The slide', 'There are three children on the ladder. You want to slide now.'], ['The soup', 'There is something green in the soup. You do not want to eat it.'],
            ['The new child', 'A new child stands by the wall at recess and looks at your game.'], ['Mom on the phone', 'Mom is on the phone. You want to show her your drawing.'], ['Mom on the phone, again', 'Mom is on the phone. Water is running over the edge of the tub.'], ['The broken cup', 'You broke a cup. Nobody saw it.'],
            ['Too loud', 'It is very loud in the gym. Your ears hurt.'], ['The dog', 'A person walks by with a lovely dog. You want to pet it.'], ['The last cookie', 'There is one cookie left on the plate. Your brother is looking at it too.'], ['Going home', 'Dad comes to pick you up from your friend’s house. You were just having so much fun.'],
          ],
          school: [
            ['The wrong name', 'The new teacher says your name wrong for the third time.'], ['In line', 'Somebody goes ahead of you at the cafeteria. Perhaps they did not see the line.'], ['The borrowed book', 'You lent somebody a book. It comes back with a stain.'], ['Headphones', 'A classmate wears big headphones and does not answer when you say hello.'],
            ['The invitation', 'Two friends invite you for the same Saturday.'], ['Spinach', 'Your friend is about to give a talk and has something green on their front teeth.'], ['Dinner at a friend’s', 'You are a guest. Everybody at the table is silent for a moment, and you do not know why.'], ['The secret', 'A friend tells you that somebody at home hurts them. You are not supposed to tell anybody.'],
            ['The lost game', 'Your team lost. The other team comes to shake hands. You do not like shaking hands.'], ['The bus seat', 'The bus is full. You are very tired, and somebody with a baby gets on.'], ['The picture', 'Somebody posted a picture of you. You do not like it.'], ['The accent', 'Some students copy the way a classmate speaks and laugh.'],
          ],
          older: [
            ['The forgotten name', 'You meet somebody for the third time and cannot think of their name.'], ['The hint', 'Your guests are still sitting there at eleven. You have to get up at six.'], ['The hand', 'At an interview somebody holds out a hand. You do not shake hands.'], ['The compliment', 'A co-worker says: “You look tired today.”'],
            ['The loss', 'A neighbour’s wife has died. You meet him at the mailbox.'], ['“Let’s do lunch”', 'A new acquaintance says: “Let’s do lunch some time!” You would like to.'], ['Too near', 'Somebody you are talking to stands so near that you step back. They come closer again.'], ['The bill', 'Everybody wants to split the bill evenly. You only had a soup.'],
            ['Reply all', 'You answered “to all” by mistake, and it was meant for one person.'], ['The help', 'Somebody takes hold of your arm to help you across the street. You did not ask for it.'], ['The question', 'At a party somebody asks when you are going to have children.'], ['The other language', 'Two co-workers speak in a language that you do not know. They look at you and laugh.'],
          ],
        };
        const who = CARDS[get('who')] ? get('who') : 'school';
        return {
          sheet: ['What would you do?',
            ['p', 'There is seldom only one good answer. Write or draw what comes to your mind, or talk about it with somebody.'],
            ['table', ['The situation', 'What could you say or do?', 'How might the other person feel?'], [4, 5, 5], SHEET[who].map(words => [words, '', '']), { high: 45, bold: false }],
          ],
          cards: ['Situation cards',
            ['small', 'Cut out the cards. Draw one, read it aloud and talk about it, or draw a question card with it. Everybody may say “pass”.'],
            ['cards', 2, CARDS[who]],
          ],
          ask: ['Question cards',
            ['small', 'Lay these cards face down beside the situation cards. Take one of each.'],
            ['cards', 2, [
              ['The other person', 'How might the other person feel? How could you find out?'], ['And you?', 'How would you feel? What would you need?'],
              ['Words', 'What could you say? Find two different sentences.'], ['Without words', 'How could you show it without speaking?'],
              ['Why?', 'Is there an unspoken rule here? What is it for?'], ['Another place', 'Would it be the same in another family, city or country?'],
              ['It matters, or it is habit', 'Is this about safety, consent or respect? Or is it just what people are used to?'], ['Another reason', 'What reason might the other person have that you cannot see?'],
              ['It went wrong', 'It did not work out. How could you put it right?'], ['No', 'What if somebody says no? And then?'],
            ]],
          ],
          week: ['My week',
            ['p', 'Choose one small thing for the week, for example saying hello to the bus driver, asking before you help, or saying no once when you mean no.'],
            ['fields', 1, ['This week I will try:']],
            ['table', ['Day', 'What I did or saw', 'What happened then', 'How it was for me'], [2.4, 5, 4.4, 3.6], [['Monday', '', '', ''], ['Tuesday', '', '', ''], ['Wednesday', '', '', ''], ['Thursday', '', '', ''], ['Friday', '', '', ''], ['Saturday', '', '', ''], ['Sunday', '', '', '']], { high: 17 }],
            ['lines', 2, 'Somebody was kind to me this week. This is what they did:'],
            ['lines', 2, 'What I keep, and what I leave out:'],
          ],
          lead: ['For teachers, parents and group leaders',
            ['h', 'Before you begin'],
            ['dots', [
              'These sheets explain customs. They are not a test and not a list of duties. Do not give marks or stickers for eye contact, smiling, handshakes or sitting still.',
              'Neurodivergent people often work hard to fit in, and that costs strength. Teach the rule as information: “Many people expect this, for this reason. You can choose.”',
              'Teach the others too: how to say things clearly, and how to be kind when somebody misses a hint.',
              'Do not ask anybody to speak for a whole country, faith or group. Ask everybody: “How is it at your house?” Your own home is one of many.',
              'Never let anybody practise hugs or other touch. Practise saying no, and accept it when it is said to you.',
            ]],
            ['h', 'Ways to use the cards'],
            ['table', null, [3.4, 10], [
              ['In pairs', 'One situation card and one question card. Three minutes, then change partners.'],
              ['Two endings', 'Find one ending that goes well and one that does not. What makes the difference?'],
              ['Puppets or drawings', 'If acting is unpleasant, puppets, comics or stick figures can speak.'],
              ['Alone', 'Choose three cards and write or record an answer. Nobody has to share it.'],
              ['Our own cards', 'Everybody writes a situation without names. You read them first and leave out those that could embarrass somebody.'],
            ]],
            ['h', 'Good to know'],
            ['dots', [
              'Some cards are about being hurt, about loss or about insults. Look through them beforehand and leave out what does not suit your group.',
              'If a child tells you about violence or neglect, listen, stay calm, do not promise to keep it secret, and follow the child protection rules of your province and school.',
              'Good questions: “What might be the reason?” “What else could they have meant?” “What would help both of them?”',
              'If you make a mistake yourself, apologize in front of the group. Nobody learns it better in another way.',
            ]],
          ],
        };
      });
