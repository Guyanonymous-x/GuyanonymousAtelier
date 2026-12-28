    // V10.1, reference sheet 19 of 50 (1127): brain breaks and calming methods. Every page here was opened on 2026-12-22: understood.org (Brain breaks: an evidence-based behavior strategy); edutopia.org (17 brain breaks tailored for high schoolers; Research-tested benefits of breaks); csepguidelines.ca (24-Hour Movement Guidelines, children and youth); nhs.uk (Breathing exercises for stress); health.clevelandclinic.org (Box breathing); en.wikipedia.org (Progressive muscle relaxation); urmc.rochester.edu (5-4-3-2-1 coping technique); kidshealth.org (Relaxation exercises: breathing basics); sesameworkshop.org (Breathing strategies, spaghetti breathing); kidshelpphone.ca and jeunessejecoute.ca (phone, text CONNECT / PARLER to 686868); 988.ca; 988lifeline.org (English and Spanish). The games (Simon says, mirror, freeze dance, group count, quick draw, word chain) are common classroom games, given in my own words, not taken from one source.
    (() => {
      // i18n-skip-start
      // a picture: [width, height, [[path, fill, line width], …]] in its own units; 'ink' fills with the ink colour, a missing width is a thin line
      const art = (wide, tall, paths) => (K => (x, y, w, h) => { const s = Math.min(w / wide, h / tall), left = x + (w - wide * s) / 2, top = y + (h - tall * s) / 2; return `<g transform="translate(${K.num(left)} ${K.num(top)}) scale(${K.num(s)})">` + paths.map(p => K.draw1(p[0], p[2] || 0.45 / s, p[1] === 'ink' ? K.INK : p[1] || 'none')).join('') + '</g>'; });
      const ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
      const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
      const tip = (x1, y1, x2, y2, size) => { const a = Math.atan2(y2 - y1, x2 - x1), len = size || 3; return `M${x2 - len * Math.cos(a - 0.5)} ${y2 - len * Math.sin(a - 0.5)}L${x2} ${y2}L${x2 - len * Math.cos(a + 0.5)} ${y2 - len * Math.sin(a + 0.5)}`; };
      const head = (cx, cy) => [ring(cx, cy, 5), 'ink'], limb = d => [d, 'none', 2.6];
      const ART = {
        // arms reaching up and out, feet apart
        stretch: [40, 60, [head(20, 9), limb('M20 15L20 38'), limb('M20 22L6 4M20 22L34 4'), limb('M20 38L13 58M20 38L27 58')]],
        // a jumping jack: arms and legs out
        jack: [40, 60, [head(20, 8), limb('M20 14L20 36'), limb('M20 18L4 8M20 18L36 8'), limb('M20 36L7 58M20 36L33 58')]],
        // standing on one foot, arms out, the other foot resting on the standing knee
        balance: [40, 60, [head(20, 8), limb('M20 14L20 36'), limb('M4 21L36 21'), limb('M20 36L20 58'), limb('M20 36L29 44L21 47')]],
        // one knee lifted, the hand of the other side touching it
        cross: [44, 60, [head(20, 8), limb('M20 14L20 36'), limb('M20 36L18 58'), limb('M20 36L33 30L32 45'), limb('M20 18L9 26L31 29'), limb('M20 18L36 11')]],
        // shoulders up, fists squeezed
        squeeze: [40, 60, [head(20, 9), limb('M20 15L20 38'), limb('M20 17L9 27L11 16M20 17L31 27L29 16'), [ring(11, 13, 2.8), 'ink'], [ring(29, 13, 2.8), 'ink'], limb('M20 38L14 58M20 38L26 58')]],
        // one hand up to ask for help
        help: [40, 60, [head(18, 11), limb('M18 17L18 39'), limb('M18 21L28 11L29 1'), limb('M18 21L10 34'), limb('M18 39L12 58M18 39L24 58')]],
        // a balloon that fills as you breathe in
        balloon: [40, 62, [[oval(20, 20, 14, 17), 'none', 1.4], ['M17 37L23 37L20 41Z', 'ink'], ['M20 41Q15 48 20 53Q25 58 20 62', 'none', 1]]],
        // box breathing: a square traced with a finger, a dot at the start and an arrow on each side
        box: [60, 60, [['M8 52L8 8L52 8L52 52Z', 'none', 1.4], [ring(8, 52, 2.6), 'ink'], [tip(8, 40, 8, 28, 4), 'none', 1.4], [tip(20, 8, 32, 8, 4), 'none', 1.4], [tip(52, 20, 52, 32, 4), 'none', 1.4], [tip(40, 52, 28, 52, 4), 'none', 1.4]]],
        // hand breathing: the outline of a hand, traced up and down each finger from the dot
        hand: [56, 66, [['M16 63L14 41L4 29Q2 24 7 23L18 33L15 13Q15 8 19 8Q23 8 23 13L23 29L24 9Q24 4 28 4Q32 4 32 9L32 29L33 11Q33 6 37 6Q41 6 41 11L41 31L42 17Q42 13 45.5 13Q49 13 49 17L48 43Q47 57 44 63', 'none', 1.4], [ring(16, 63, 2.4), 'ink'], [tip(7, 31, 4, 27, 3.5), 'none', 1.2]]],
        // spaghetti: stiff lines, an arrow, then soft wavy lines
        spaghetti: [90, 40, [['M6 6L6 34M13 6L13 34M20 6L20 34', 'none', 1.6], [`M34 20L54 20${tip(34, 20, 54, 20, 4)}`, 'none', 1.2], ['M68 6Q62 13 68 20Q74 27 68 34M76 6Q70 13 76 20Q82 27 76 34M84 6Q78 13 84 20Q90 27 84 34', 'none', 1.6]]],
        // an eye, for noticing what is around you
        eye: [60, 40, [['M4 20Q30 0 56 20Q30 40 4 20Z', 'none', 1.4], [ring(30, 20, 8), 'none', 1.4], [ring(30, 20, 3.5), 'ink']]],
        // a glass of water
        water: [50, 60, [['M10 6L14 56L36 56L40 6', 'none', 1.4], ['M12 24Q18 21 25 24Q32 27 38 24', 'none', 1]]],
      };
      // i18n-skip-end
      REF11.make(1127, 'ref-brain-breaks', 'Brain breaks and calming methods',
        'Short breaks that wake a class up or calm it down: when to use them, moving and seated breaks, breathing, senses and muscles, a calm corner with a calm-down plan, and cards to cut out.',
        { web: 'drawn', group: 'children', tags: 'class', grades: 'K3 46 79 1012' },
        [['how', 'When and how to take a break'], ['tips', 'Making breaks work, with a class list'], ['move', 'Moving breaks'], ['seated', 'Quiet and seated breaks'], ['breathe', 'Calm breathing'], ['body', 'Calming with the senses and the muscles'], ['corner', 'A calm corner and a calm-down plan'], ['cards', 'Calm choice cards to cut out']],
        [pSel('country', 'Help lines for', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
        (K, get) => {
          const canada = get('country') === 'canada', pic = (name, tall) => ({ pic: art(...ART[name])(K), tall }), draw = name => art(...ART[name])(K);
          return {
            how: ['Brain breaks: when and how',
              ['p', 'A brain break is a short pause in the lesson, usually one to five minutes, in which students move, laugh, breathe or rest their eyes. They then come back to the work more ready to listen and think.'],
              ['h', 'When to take one'],
              ['dots', ['Before students tire, not after: often after 10 to 25 minutes of hard work for younger students, and after 20 to 30 minutes for older ones.', 'Between two subjects, or before a long time of sitting still.', 'After a test or a hard piece of work.', 'When the room gets slow and sleepy, or loud and wound up.', 'After recess or gym, when a class needs to settle down again.', 'Before a test, to take the edge off worry.']],
              ['h', 'Pick the break that fits the room'],
              ['table', ['The class seems…', 'Choose a break that…', 'Breaks to try'], [4, 4, 5], [
                ['Slow, sleepy, slumped in their chairs', 'wakes the body up', 'Stretch high, 5-4-3-2-1 moves, jumping jacks, walk and talk'],
                ['Restless, loud, too excited', 'slows everything down', 'Belly or box breathing, squeeze and let go, the silent puzzle'],
                ['Stuck, bored or frustrated', 'changes the thinking', 'Would you rather, quick draw, the group count'],
                ['Worried before a test or a hard task', 'calms and grounds', '5-4-3-2-1 senses, hand breathing, a calm place in your mind'],
              ], { shade: true }],
            ],
            tips: ['Making brain breaks work',
              ['steps', ['Teach each break once, on a calm day: show it, practise it together, then use it often until it is a routine.', 'Use the same signal to start, such as a chime or a raised hand.', 'Set a timer that students can see, so they know how long the break lasts.', 'Use the same signal to end, then a ready step: two slow breaths, then eyes on the teacher.', 'Let students choose sometimes. Keep a list of the class’s favourite breaks on the wall.']],
              ['note', 'Every student can take part. Give a seated choice for every moving break, ask nobody to touch anybody, and let a student watch first and join when ready.'],
              ['small', 'Canada’s 24-Hour Movement Guidelines for ages 5 to 17 ask for at least 60 minutes a day of moderate to vigorous activity, and for limiting long periods of sitting. Short moving breaks in class add to the day’s activity.'],
              ['h', 'Our class list of brain breaks'],
              ['table', ['Name of the break', 'Good for', 'Minutes', 'Who leads'], [5, 5, 2, 3], [0, 1, 2, 3, 4, 5, 6, 7].map(() => [0, 1, 2, 3].map(() => ({ pic: () => '', tall: 7 })))],
            ],
            move: ['Moving breaks',
              ['p', 'Clear a little space around the desks. Students can always do a smaller version standing at their place or sitting down.'],
              ['pics', 4, 26, [
                [draw('stretch'), 'Stretch high, stretch wide', 'Reach for the ceiling for five counts, then out to the sides, then down to the knees or toes. Go slowly.'],
                [draw('jack'), 'Jumping jacks', 'Ten together, counted out loud. Seated: open and close the arms only.'],
                [draw('balance'), 'Flamingo', 'Stand on one foot for a count of 15, then the other. Older students can try it with their eyes closed.'],
                [draw('cross'), 'Cross over', 'Touch your right hand to your left knee, then your left hand to your right knee. Ten times, slowly, then faster.'],
              ]],
              ['table', ['The game', 'How to play'], [3, 10], [
                ['5, 4, 3, 2, 1', 'Five high knees, four jumping jacks, three push-ups against the wall or the desk, two slow breaths, one squat. Seated: five arm circles, four shoulder rolls, three toe taps, two breaths, one big stretch.'],
                ['Teacher says', 'The leader gives quick moves: touch your nose, hop twice, wave. Only moves that start with “Teacher says” are done. Nobody is out: if you get caught, you just keep playing.'],
                ['Mirror', 'Partners face each other. One moves slowly, the other copies like a mirror. Switch after 30 seconds. Slow moves are the secret.'],
                ['Shake it out', 'Shake the right hand five times, the left hand, the right foot, the left foot. Then four times each, then three, two, one, and freeze.'],
                ['Freeze dance', 'Play music and move. When the music stops, everybody freezes like a statue until it starts again.'],
                ['Rock, paper, scissors tournament', 'Everybody plays a partner. Whoever loses becomes the cheering fan of the winner and follows them to the next game. The last two players have the whole class cheering.'],
                ['Walk and talk', 'Walk around the room. At the signal, stop beside someone and answer a question together: “What did you learn today?”'],
                ['Follow the leader', 'One student leads a short line of moves at the front, and the class follows. Change leaders each day.'],
              ], { shade: true }],
            ],
            seated: ['Quiet and seated breaks',
              ['p', 'Good for small rooms, for older students, for the end of the day, and for calming down after excitement.'],
              ['table', ['The break', 'How to play', 'Ages'], [3, 8, 2], [
                ['Would you rather', 'Partners talk about a fun question for a minute: “Would you rather talk to animals or speak every language in the world?” A few share their reasons.', 'All ages'],
                ['Quick draw', 'Draw a cat, a house or a bicycle in 30 seconds, with the other hand, or with eyes closed. Show your neighbour.', 'All ages'],
                ['Clap it back', 'The teacher claps a short rhythm and the class claps it back. Make it longer, then let a student lead.', 'K to 6'],
                ['The group count', 'The class counts from 1 to 20, one voice at a time, in no set order and without signals. If two people speak at once, start again from 1.', 'Grades 4 and up'],
                ['Silent puzzle', 'Each small group puts together a few puzzle pieces without saying a word.', 'Grades 4 and up'],
                ['What changed?', 'Students look at the teacher, then close their eyes. The teacher changes three things (glasses off, sleeve rolled up). Who can find them?', 'K to 6'],
                ['Word chain', 'Each word starts with the last letter of the one before: apple, egg, giraffe… Go around the room. Older students can keep to one subject.', 'Grades 2 and up'],
                ['Doodle to music', 'Play quiet music for two minutes. Students draw lines and shapes that follow the music.', 'All ages'],
              ], { shade: true }],
              ['note', 'A quiet break is still a break: no marks, no winners or losers, and it ends when the timer ends.'],
            ],
            breathe: ['Calm breathing',
              ['p', 'Slow breathing helps the body and the mind settle. Breathe in through the nose and out through the mouth, gently, never forcing it. Do each one for a minute or two; it works best when it is practised often, on calm days too.'],
              ['cards', 2, [
                ['Belly breathing', ['Put one hand on your belly. Breathe in slowly through your nose and feel your belly fill up like a balloon. Breathe out slowly through your mouth and feel it go down.', 'Some people like to count from 1 to 5 breathing in and from 1 to 5 breathing out.'], pic('balloon', 22)],
                ['Box breathing', ['Trace a square in the air or on the picture, starting at the dot.', 'Up: breathe in, counting slowly to 4. Across: hold for 4. Down: breathe out for 4. Back: hold for 4. Go around four times.'], pic('box', 22)],
                ['Hand breathing', ['Spread one hand out. With a finger of the other hand, trace around it, starting at the dot by the wrist.', 'Breathe in as you go up each finger, breathe out as you go down. One hand is five slow breaths.'], pic('hand', 22)],
                ['Spaghetti body', ['For the youngest. Lie down or sit, stiff as uncooked spaghetti, and squeeze the whole body while you breathe in.', 'Breathe out loudly and go soft and floppy like cooked spaghetti. Do it until you feel “cooked”.'], pic('spaghetti', 16)],
              ]],
              ['small', 'Box breathing is also called square breathing or 4-4-4-4 breathing. Young children can count to 3 instead of 4. If holding the breath feels uncomfortable, leave the holds out.'],
            ],
            body: ['Calming with the senses and the muscles',
              ['h', '5, 4, 3, 2, 1: notice what is around you'],
              ['p', 'Take a slow breath first. Then name, out loud or in your head:'],
              ['table', null, [1, 3, 8], [
                ['5', 'things you can see', 'a pencil, a window, a spot on the ceiling'],
                ['4', 'things you can touch', 'your sleeve, the desk, your feet on the floor'],
                ['3', 'things you can hear', 'a fan, a voice in the hall, your own breathing'],
                ['2', 'things you can smell', 'soap on your hands, paper, the air outside'],
                ['1', 'thing you can taste', 'toothpaste, a drink of water, or name a taste you like'],
              ], { bold: true, shade: true }],
              ['h', 'Squeeze and let go'],
              ['p', 'This is a short version of progressive muscle relaxation, a method first taught by the doctor Edmund Jacobson more than 100 years ago. Breathe in and squeeze one part of the body for about 5 seconds. Breathe out and let go all at once, then rest for about 10 seconds and notice how loose it feels.'],
              ['steps', ['Hands: make tight fists, then open them.', 'Arms: bend them and make big muscles, then let them hang.', 'Shoulders: lift them up to your ears, then drop them.', 'Face: scrunch up your nose and eyes, then let your face go smooth.', 'Tummy: make it hard, as if a ball were about to land on it, then let it go soft.', 'Legs and feet: push your feet into the floor and curl your toes, then relax them.']],
              ['h', 'More ways to calm down'],
              ['dots', ['Picture a calm place: close your eyes and imagine a place where you feel safe. What do you see, hear and smell there?', 'Count slowly backwards from 20.', 'Take a drink of water, or a short walk to the end of the hall and back with permission.', 'Colour or draw for a few minutes.', 'Listen to quiet music with headphones.', 'Hold or squeeze something soft.'], 2],
            ],
            corner: ['A calm corner and a calm-down plan',
              ['p', 'A calm corner is a quiet place in the classroom where any student can go for a few minutes to settle down, then come back to the group. It is a place to feel better, not a punishment.'],
              ['h', 'What to put there'],
              ['dots', ['A cushion, a beanbag or a soft chair', 'A timer for 3 to 5 minutes', 'The calm choice cards from this sheet', 'Something soft to squeeze', 'Paper and crayons', 'Headphones to block out noise', 'The feelings scale below', 'A sign: “Back in a few minutes”'], 2],
              ['h', 'Using the calm corner'],
              ['steps', ['Notice the feeling: “I am getting upset.”', 'Give the signal, or ask, and go to the corner.', 'Set the timer.', 'Choose one calming card and do it.', 'When the timer rings, check the scale. At 1 or 2, go back. Still at 4 or 5? Ask an adult for help.']],
              ['h', 'Feelings scale'],
              ['table', ['How high', 'How it feels', 'What I can do'], [2, 5, 6], [
                ['5', 'I might explode. I cannot think.', 'Stop. Get an adult. Breathe.'],
                ['4', 'Very upset, hot, shaky.', 'Go to the calm corner. Squeeze and let go.'],
                ['3', 'Worried, cross or silly. Hard to sit still.', 'Belly breathing, a drink of water, a stretch.'],
                ['2', 'A bit bothered, but okay.', 'Hand breathing, then keep working.'],
                ['1', 'Calm and ready.', 'Keep going!'],
              ], { bold: true }],
              ['page'],
              ['h', 'My calm-down plan'],
              ['fields', 2, ['My name:', 'Date:']],
              ['lines', 2, 'When I start to get upset, my body feels like this:'],
              ['lines', 2, 'Things that can make me upset:'],
              ['lines', 3, 'Calming things that work for me:'],
              ['fields', 1, ['My signal to the teacher:', 'An adult I can go to:', 'Where I can go to calm down:']],
              ['h', 'When calming down is not enough'],
              ['p', 'If a child is often very upset, cannot calm down, or talks about hurting themselves or someone else, tell the parents and the school counsellor or principal. In danger right now, call 911.'],
              ['table', null, [5, 6], canada ? [
                ['Kids Help Phone, for children, teens and young adults, any time, in many languages', ['Call **1-800-668-6868**', 'Text CONNECT to **686868**']],
                ['Thoughts of suicide, or worry about somebody else', '**988**, call or text'],
              ] : [
                ['Thoughts of suicide, a crisis, or worry about somebody else, any time, also in Spanish', ['Call or text **988**', 'Chat at 988lifeline.org']],
                ['Help at school', 'The school counsellor, psychologist or nurse'],
              ], { bold: true }],
            ],
            cards: ['Calm choice cards',
              ['p', 'Cut out the cards. Keep them in the calm corner, on a ring, or taped to a desk. A student points to the card they want to use.'],
              ['cards', 4, [
                ['Belly breathing', 'Fill the balloon in your belly. Let it out slowly.', pic('balloon', 20)],
                ['Box breathing', 'In 4, hold 4, out 4, hold 4.', pic('box', 20)],
                ['Hand breathing', 'Up a finger: breathe in. Down: breathe out.', pic('hand', 20)],
                ['Squeeze and let go', 'Squeeze tight, then let go and feel loose.', pic('squeeze', 20)],
                ['5, 4, 3, 2, 1', 'See 5, touch 4, hear 3, smell 2, taste 1.', pic('eye', 20)],
                ['Stretch up and out', 'Reach up high, then out wide, then down low.', pic('stretch', 20)],
                ['A drink of water', 'Take small sips. Breathe between them.', pic('water', 20)],
                ['Ask for help', 'Raise your hand or give your signal.', pic('help', 20)],
              ]],
              ['p', 'Make your own cards for the calming ways that work for your class: draw a picture, give it a name, and write a few words.'],
              ['cards', 4, [0, 1, 2, 3].map(() => ['', ['{30}', '{30}', '{30}'], { pic: () => '', tall: 20 }])],
            ],
          };
        });
    })();
