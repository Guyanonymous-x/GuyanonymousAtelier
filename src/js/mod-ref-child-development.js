    // V10.1, reference sheet 11 of 50: child development by age. Every page here was opened on 2026-12-22: cdc.gov/act-early/milestones (2, 4, 6, 9 and 18 months, 1, 2, 3, 4 and 5 years), medlineplus.gov (school-age children development, adolescent development, delayed puberty in boys and in girls, precocious puberty), caringforkids.cps.ca (healthy sleep, healthy teeth), csepguidelines.ca (24-hour movement, 5 to 17 years), who.int (movement under 5 years), nhs.uk (teething, early or delayed puberty), healthlinkbc.ca, quebec.ca (811, CLSC), parentcenterhub.org (public school help from age 3). cdc.gov/FindEI is named on the CDC milestone pages.
    (() => {
      // i18n-skip-start
      const DARK = '#333', kid = (limbs, headX, headY, headR, extra) => (x, y, wide, tall) => {
        const side = Math.min(wide, tall), left = x + (wide - side) / 2, k = side / 100;
        return `<g transform="translate(${left.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(4)})" fill="none" stroke="${DARK}" stroke-linecap="round" stroke-linejoin="round"><path d="M4 97H96" stroke-width="1"/><path d="${limbs}" stroke-width="8"/><circle cx="${headX}" cy="${headY}" r="${headR}" fill="${DARK}" stroke="none"/><g stroke-width="2" fill="#fff">${extra || ''}</g></g>`;
      };
      const PIC = {
        tummy: kid('M36 80L68 88L88 91M38 82L30 92L18 92', 24, 62, 13),
        prop: kid('M66 90L50 56M66 90L20 92M50 58L36 82', 45, 36, 13),
        sits: kid('M60 90V54M60 90L24 92M60 60L42 66', 60, 34, 13, '<rect x="26" y="56" width="14" height="14"/><rect x="8" y="78" width="14" height="14" transform="rotate(8 15 85)"/>'),
        stands: kid('M64 66V44M64 66L57 92M64 66L74 92M64 48L42 50', 64, 25, 12, '<path d="M8 54H42V60H8ZM13 60V96M37 60V96"/>'),
        walks: kid('M50 62V42M50 62L36 78L32 92M50 62L62 76L68 92M50 45L30 52M50 45L70 40', 50, 23, 12),
        kicks: kid('M42 60V38M42 60L38 92M42 60L56 72L68 76M42 42L24 50M42 42L58 34', 42, 20, 11, '<circle cx="86" cy="74" r="9"/>'),
        catches: kid('M38 60V38M38 60L30 92M38 60L48 92M38 42L62 30M38 46L62 50', 37, 20, 11, '<circle cx="76" cy="40" r="14"/>'),
        hops: kid('M50 56V34M50 56L50 86M50 56L64 66L52 74M50 38L30 28M50 38L70 28', 50, 16, 10, '<path d="M38 92Q34 90 34 86M62 92Q66 90 66 86" fill="none"/>'),
      };
      // i18n-skip-end
      REF11.make(1119, 'ref-child-development', 'Child development by age',
        'What most children can do from 2 months to 17 years, how much sleep and movement they need, ideas for playing together, and when to ask for help.',
        { web: 'drawn', group: 'children', tags: 'class', grades: '79 1012' },
        [['look', 'First movements in pictures'], ['baby', 'The first 18 months'], ['early', '2 to 5 years'], ['school', '6 to 11 years'], ['teen', '12 to 17 years'], ['care', 'Sleep, movement and teeth'], ['play', 'Playing and helping'], ['help', 'When to ask for help'], ['notes', 'My notes about a child', false]],
        [pSel('form', 'Show the skills as', 'table', [['table', 'Rows in a table'], ['ticks', 'Lists to tick']]), pSel('country', 'Who to ask in', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
        (K, get) => {
          const canada = get('country') === 'canada', ticks = get('form') === 'ticks', PEOPLE = 'With other people', AREAS = ['**With other people**', '**Sounds and words**', '**Finding things out**', '**Moving and using hands**'];
          const age = (name, areas) => [['h', name]].concat(ticks ? [['ticks', [].concat(...areas), 2]] : [['table', null, [1, 1], [0, 2].map(i => [[AREAS[i], ...areas[i]], [AREAS[i + 1], ...areas[i + 1]]]), { bold: false }]]);
          const big = (name, rows) => [['h', name], ['table', null, [2.6, 9.4], rows, { size: 0.92 }]];
          return {
            look: ['Child development: first movements',
              ['p', 'By the age under each picture, most children can do this. Many do it earlier, some later.'],
              ['pics', 4, 36, [
                [PIC.tummy, '2 months', 'Lifts the head while lying on the tummy'], [PIC.prop, '6 months', 'Sits with the hands on the floor for support'],
                [PIC.sits, '9 months', 'Sits alone, with both hands free'], [PIC.stands, '1 year', 'Pulls up and stands holding on'],
                [PIC.walks, '18 months', 'Walks alone'], [PIC.kicks, '2 years', 'Runs, and kicks a ball'],
                [PIC.catches, '4 years', 'Catches a large ball most of the time'], [PIC.hops, '5 years', 'Hops on one foot'],
              ]],
              ['h', 'How to read these pages'],
              ['dots', ['The skills up to 5 years are things that at least 3 out of 4 children can do **by** that age. They are not a test, and one missing skill is not a diagnosis.', 'Children learn in their own order. One talks early and walks late, another does the opposite.', 'Being born early, an illness or a disability can change the picture. Tell the doctor or nurse about it.', 'From 6 years on, children differ so much that the pages describe what is usual, not what a child must do.']],
              ['warn', 'Do not wait if a child loses a skill that was there before, or if something worries you. Ask a doctor or nurse.'],
            ],
            baby: ['The first 18 months',
              ...age('By 2 months', [['Calms down when picked up or spoken to', 'Smiles back at you'], ['Makes sounds other than crying', 'Reacts to a loud noise'], ['Follows you with the eyes', 'Looks at a toy for a few seconds'], ['Lifts the head when on the tummy', 'Moves both arms and both legs', 'Opens the hands for a moment']]),
              ...age('By 4 months', [['Smiles to get your attention', 'Starts to chuckle'], ['Coos: “ooo”, “aah”', 'Turns the head toward your voice'], ['Opens the mouth at the sight of breast or bottle', 'Studies the hands'], ['Holds the head steady', 'Holds a toy you put in the hand', 'Pushes up on the forearms']]),
              ...age('By 6 months', [['Knows familiar people', 'Laughs', 'Likes the mirror'], ['Takes turns making sounds with you', 'Squeals and blows raspberries'], ['Puts things in the mouth to explore them', 'Reaches for a toy', 'Closes the lips when full'], ['Rolls from tummy to back', 'Pushes up with straight arms', 'Sits leaning on the hands']]),
              ['page'], ...age('By 9 months', [['May be shy or afraid with strangers', 'Reacts when you leave', 'Looks up when called by name'], ['Babbles: “mamama”, “bababa”', 'Lifts the arms to be picked up'], ['Looks for a toy that fell out of sight', 'Bangs two things together'], ['Gets into a sitting position alone', 'Passes things from one hand to the other', 'Rakes food closer with the fingers']]),
              ...age('By 1 year', [['Plays clapping games with you'], ['Waves goodbye', 'Has a special name for a parent, such as “mama” or “dada”', 'Stops for a moment at “no”'], ['Puts a block in a cup', 'Finds a toy you put under a blanket'], ['Pulls up to stand', 'Walks holding on to furniture', 'Picks up small bits with thumb and finger', 'Drinks from an open cup that you hold']]),
              ...age('By 18 months', [['Moves away, but checks that you are near', 'Points to show you something', 'Helps when you dress them: an arm in a sleeve'], ['Tries three words or more besides “mama” and “dada”', 'Does one thing you ask without a gesture: “Give it to me.”'], ['Copies housework, such as sweeping', 'Pushes a toy car'], ['Walks without holding on', 'Climbs on and off a couch', 'Scribbles', 'Eats with the fingers and tries a spoon']]),
            ],
            early: ['2 to 5 years',
              ...age('By 2 years', [['Notices when somebody is hurt or sad', 'Watches your face to know what to do in a new place'], ['Puts two words together: “More milk.”', 'Points to things in a book when you ask', 'Points to two parts of the body', 'Nods, blows a kiss'], ['Uses both hands for different jobs: holds a jar and takes off the lid', 'Tries switches and buttons', 'Plays with two toys together'], ['Runs', 'Kicks a ball', 'Walks up a few stairs', 'Eats with a spoon']]),
              ...age('By 3 years', [['Settles within 10 minutes after you leave', 'Joins other children to play'], ['Has a small conversation with you', 'Asks who, what, where and why', 'Says their first name', 'Is understood by other people most of the time'], ['Draws a circle after you show how', 'Keeps away from a hot stove when warned'], ['Puts on loose clothes without help', 'Strings large beads', 'Uses a fork']]),
              ['note', 'Big feelings are normal at this age. Children this young need an adult to help them calm down: a quiet voice, a hug if they want one, few words.'],
              ['page'],
              ...age('By 4 years', [['Pretends to be someone else: a teacher, a hero, a dog', 'Comforts a friend who is sad', 'Likes to help', 'Acts differently in a library and in a playground'], ['Says sentences of four words or more', 'Knows some words of a song or story', 'Tells one thing that happened today'], ['Names a few colours', 'Knows what comes next in a story they know well', 'Draws a person with three parts or more'], ['Catches a large ball most of the time', 'Pours water while you watch', 'Undoes some buttons', 'Holds a pencil with fingers and thumb']]),
              ...age('By 5 years', [['Takes turns and follows the rules of a game', 'Sings, dances or acts for you', 'Does simple jobs at home, such as matching socks'], ['Tells a story with two events or more', 'Answers questions about a story', 'Keeps a conversation going', 'Hears or makes simple rhymes'], ['Counts to 10', 'Names some letters and some numbers from 1 to 5', 'Writes some letters of their name', 'Stays with an activity for 5 to 10 minutes', 'Says “yesterday”, “tomorrow”, “morning”, “night”'], ['Closes some buttons', 'Hops on one foot']]),
              ['note', 'Starting school is easier for a child who can open a lunch box, use the washroom, put on a coat and ask an adult for help. Reading before the first day is not needed.'],
            ],
            school: ['6 to 11 years',
              ['p', 'At this age children differ a lot in height, strength and neat handwriting.'],
              ...big('About 6 to 8 years', [
                [PEOPLE, ['Friends and being accepted matter more and more.', 'May try out a lie, or cheat at a game, while learning where the limits are.']], ['Words and sentences', ['Speaks in whole sentences of about 5 to 7 words.', 'Around 6, can follow three instructions in a row.']],
                ['Learning', ['Learns the basics of reading, writing and numbers.', 'Around 6, can stay with a task for about 15 minutes.']], ['Body', ['Baby teeth start to fall out at about 5 or 6.', 'Runs, climbs and balances with ease. Skill in sports and crafts varies.', 'Begins to notice how their own body looks.']],
              ]),
              ...big('About 9 to 11 years', [
                [PEOPLE, ['Wants to belong to a group and may copy what the group does.', 'Learns to lose, to fail and to try again.']], ['Words and sentences', ['Sentences become longer and more complex.', 'Around 10, most can follow five instructions in a row.']],
                ['Learning', ['Reads to find out things, no longer only to learn the words.', 'By 9, should be able to pay attention for about an hour.']], ['Body', ['Puberty may begin. It usually starts between 8 and 13 years in girls and between 9 and 14 in boys.', 'Friends of the same age can look years apart.']],
              ]),
              ['h', 'What helps'],
              ['dots', ['A regular job at home, such as setting the table', 'Free time that is not planned by adults', 'Reading together, even after they can read alone', 'Praise for effort, not only for good marks', 'Talking about body changes before they happen', 'Knowing their friends and their friends’ parents'], 2],
              ['note', 'Often a sore tummy or headache, but no illness? Have it checked. Then ask what is hard at school or with friends.'],
            ],
            teen: ['12 to 17 years',
              ['p', 'The body, the feelings and the way of thinking all change in these years, and not at the same speed.'],
              ...big('About 12 to 14 years', [
                [PEOPLE, ['Friends become more important, and time with parents less.', 'Groups often dress, talk and act alike.']], ['Feelings', ['Very aware of their looks. May feel that everybody is watching.', 'Compares their body with those of others.']],
                ['Thinking', ['Starts to understand ideas that cannot be seen or touched, such as justice or algebra.', 'Questions rules.']], ['Body', ['Girls grow fastest at about 11 or 12, boys at about 13 or 14.', 'First periods come at about 12 on average, but can start anywhere from 9 to 16.', 'Voices deepen in boys.', 'May be clumsy for a while.']],
              ]),
              ...big('About 15 to 17 years', [
                [PEOPLE, ['May fall in love or start to date.', 'Wants more privacy and more say in decisions.']], ['Feelings', ['Works out who they are and what matters to them.']],
                ['Thinking', ['Thinks about rights, values and the future.', 'May believe “it will not happen to me” and take risks, most of all with friends.']], ['Body', ['Growth slows down at about 16 in girls and 18 in boys.', 'Looks like an adult before having an adult’s judgement.']],
              ]),
              ['h', 'What helps'],
              ['dots', ['Clear limits that they helped to set', 'Listening first, advice second', 'No jokes about their body', 'Some privacy, and a door they can close', 'Plain talk about alcohol, drugs, sex, driving and life online', 'A way home at any hour, no questions until tomorrow'], 2],
              ['warn', 'Take it seriously when a teen pulls away from friends, loses interest in everything, or talks about dying. In Canada and the United States you can call or text 988 at any hour. If life is in danger, call 911.'],
            ],
            care: ['Sleep, movement and teeth',
              ['h', 'Sleep in 24 hours, naps included'],
              ['table', ['Child’s age', 'Hours of sleep', 'Good to know'], [3, 3, 7], [
                ['Newborn', 'Up to 18 hours', 'Sleeps 3 or 4 hours at a time. Always on the back, on a firm, flat bed without pillows or soft toys.'], ['4 to 12 months', '12 to 16 hours', 'By 4 months about three naps a day, later two.'], ['1 and 2 years', '11 to 14 hours', 'The same quiet steps every evening help.'],
                ['3 to 5 years', '10 to 13 hours', 'Many stop napping. Bad dreams are common.'], ['6 to 12 years', '9 to 12 hours', 'No screens in the last hour before bed.'], ['13 to 18 years', '8 to 10 hours', 'Phones spend the night outside the bedroom.'],
              ], { shade: true }],
              ['h', 'Moving every day'],
              ['table', ['Child’s age', 'How much movement'], [3, 10], [
                ['Under 1 year', 'Play on the floor several times a day. Babies who do not crawl yet: at least 30 minutes on the tummy, in short turns, awake and watched.'], ['1 and 2 years', 'At least 3 hours of all kinds of movement, spread over the day.'],
                ['3 and 4 years', 'At least 3 hours, 1 hour of it lively enough to breathe faster.'], ['5 to 17 years', 'At least 1 hour that makes them breathe faster, and several hours of light movement. At most 2 hours of screens for fun.'],
              ], { shade: true }],
              ['h', 'Teeth'],
              ['table', ['When it happens', 'What to expect'], [3, 10], [
                ['About 6 months', 'The first tooth comes through. Anywhere from 3 to 12 months is usual.'], ['By 1 year', 'First visit to the dentist.'], ['By 3 years', 'All 20 baby teeth are there.'], ['At 5 or 6 years', 'The first baby teeth fall out and adult teeth begin to come in.'],
              ], { shade: true }],
            ],
            play: ['Playing and helping',
              ['p', 'The best toy is an adult with time. These ideas cost little or nothing.'],
              ['table', ['Child’s age', 'Play together', 'Help them learn'], [2, 5, 5], [
                ['First 6 months', ['Sing, talk and copy their sounds, then wait for an answer.', 'Hold a bright toy where they can reach it.'], ['Pick them up when they cry. You cannot spoil a young baby.', 'Put them on the tummy to play, awake and watched.']],
                ['6 to 12 months', ['Peek-a-boo. Drop a ball in a box and take it out again.', 'Look at picture books and name what you see.'], ['Put a toy just out of reach.', 'Say what you are doing: “Now we wash your hands.”']],
                ['1 and 2 years', ['Stack boxes and knock them down. Dance.', 'Let them cook beside you with a pot and a spoon.'], ['Add a word to theirs: “Truck.” “Yes, a big red truck.”', 'Offer two things to choose from.']],
                ['3 to 5 years', ['Dress up and play shop.', 'Draw, cut and glue. Jump, balance, throw and catch.'], ['Let them pour, button and carry, even if it takes longer.', 'Ask “What do you think happens next?”']],
                ['6 to 8 years', ['Board games, card games, bicycle and ball.', 'Build with whatever there is.'], ['Give one real job at home.', 'Read a chapter aloud every evening.']],
                ['9 to 11 years', ['Cook a whole meal. Go exploring with a map.', 'Make up a game with its own rules.'], ['Let them plan and pack for a trip.', 'Talk about what is true online.']],
                ['12 to 17 years', ['Do something side by side: repair, cook, walk.', 'Let them choose the music.'], ['Let them make small mistakes and fix them.', 'Teach laundry, money and simple repairs.']],
              ], { shade: true }],
              ['warn', 'Babies put everything in their mouths. Keep small, sharp and poisonous things out of reach.'],
            ],
            help: ['When to ask for help',
              ['p', 'You know your child best. If something worries you, ask now instead of waiting to see. Often the answer is that all is well.'],
              ['h', 'Ask soon if a child'],
              ['dots', ['has lost a skill, such as words or walking', 'does not seem to hear or see well', 'is missing one or more skills for that age', 'does not smile back at you or answer to their name', 'is not understood by other people at 3 years', 'does not want to play with others or go to school for weeks', 'is sad, afraid or angry most days', 'often has pain that nobody can explain'], 2],
              ['h', 'Puberty: ask the doctor'],
              ['dots', ['if it begins before 8 years in a girl or before 9 years in a boy', 'if nothing has begun by 13 years in a girl or by 14 years in a boy', 'if periods have not begun by 15 years']],
              ['h', 'Who to ask'],
              ['table', ['Question about', 'Who can help'], [4, 8], [
                ['Anything at all', canada ? 'Your doctor, nurse practitioner or public health nurse. In many provinces, such as British Columbia and Quebec, you can call 811 for health advice.' : 'Your child’s doctor. Ask about a developmental screening, which is a closer look at what your child can do.'],
                ['Under 3 years', canada ? 'Ask the public health unit or health centre about early help for young children. Its name differs from province to province.' : 'Your state’s early intervention program. The numbers are at cdc.gov/FindEI.'],
                ['3 years and older', canada ? 'The child’s daycare or school, and the school board' : 'The public school near you'], ['Talking or hearing', 'A speech-language pathologist or an audiologist'], ['Feelings and behaviour', 'The school counsellor, a psychologist, the doctor'],
              ], { shade: true }],
              ['h', 'What to say'],
              ['steps', ['Say what you see, with an example: “She is 2 and says five words.”', 'Say since when, and where it happens: at home, at daycare, everywhere.', 'Ask: “What can we do now, while we wait?”', 'Not satisfied? Ask for a second opinion.']],
              ['small', 'These pages give general information. They do not replace an examination by a doctor or another professional.'],
            ],
            notes: ['My notes about a child',
              ['fields', 2, ['Child’s first name:', 'Date of birth:', 'Date of these notes:', 'Age today:']],
              ['lines', 4, 'New things this child can do'], ['lines', 3, 'What this child loves'], ['lines', 4, 'What I wonder about, and since when'], ['lines', 3, 'What others have noticed (daycare, school, family)'], ['lines', 4, 'Questions for the doctor or the teacher'],
            ],
          };
        });
    })();
