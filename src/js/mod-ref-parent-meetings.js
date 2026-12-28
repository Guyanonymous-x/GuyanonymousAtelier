    // V10.1, reference sheet 15 of 50 (1123): questions for parent-teacher meetings. Every page here was opened on 2026-12-22: understood.org (Parent-teacher conferences: tips and questions to ask, updated October 2026); peopleforeducation.ca (Tips for parents: Parent-Teacher Interviews, the one-page sheet in English); colorincolorado.org (Tips for successful parent-teacher conferences with multilingual families, 2024). Not opened: any province's or state's own rules on interpreters or support plans, so the sheet only says that names and rules differ and to ask the school.
    (() => {
      // i18n-skip-start
      // a picture: [width, height, [[path, fill, line width], …]] in its own units; 'ink' fills with the ink colour, a missing width is a thin line
      const art = (wide, tall, paths) => (K => (x, y, w, h) => { const s = Math.min(w / wide, h / tall), left = x + (w - wide * s) / 2, top = y + (h - tall * s) / 2; return `<g transform="translate(${K.num(left)} ${K.num(top)}) scale(${K.num(s)})">` + paths.map(([d, fill, width]) => `<path d="${d}" fill="${fill === 'ink' ? K.INK : fill || 'none'}" stroke="${K.INK}" stroke-width="${width || 0.8}" stroke-linejoin="round" stroke-linecap="round"/>`).join('') + '</g>'; });
      const ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
      const head = (cx, cy) => [ring(cx, cy, 5), 'ink'], limb = d => [d, 'none', 3.4], body = d => [d, 'none', 6];
      // a family member and a teacher sitting face to face at a small table, with a sheet of the child's work between them and a speech bubble on each side
      const MEET = [130, 64, [
        ['M2 62L128 62'],
        ['M44 34L86 34', 'none', 1.6], ['M50 34L50 62M80 34L80 62', 'none', 1.4],
        ['M58 33L72 33L71 29L59 29Z', '#fff', 1],
        head(30, 17), body('M30 24L30 42'), limb('M30 43L44 44L44 62'), limb('M30 27L40 34L54 32'), ['M20 44L20 62M20 30L20 44L32 44', 'none', 1.4],
        head(100, 17), body('M100 24L100 42'), limb('M100 43L86 44L86 62'), limb('M100 27L90 34L76 32'), ['M110 44L110 62M110 30L110 44L98 44', 'none', 1.4],
        ['M2 3Q2 0 6 0L24 0Q28 0 28 3L28 6Q28 9 24 9L14 9L10 12L10 9L6 9Q2 9 2 6Z', '#fff', 1],
        ['M102 3Q102 0 106 0L124 0Q128 0 128 3L128 6Q128 9 124 9L120 9L120 12L116 9L106 9Q102 9 102 6Z', '#fff', 1],
        ['M7 4.5L23 4.5M107 4.5L123 4.5', 'none', 1],
      ]];
      // i18n-skip-end
      REF11.make(1123, 'ref-parent-meetings', 'Questions for parent-teacher meetings',
        'How to get ready for a short meeting with the teacher, questions to ask about learning, habits, friends and extra help, what to tell the teacher, what to do afterwards, tips for teachers, and a page for notes.',
        { web: 'drawn', group: 'children', tags: 'family', grades: 'K3 46 79 1012' },
        [['before', 'Getting ready'], ['questions', 'Questions to ask'], ['during', 'During the meeting'], ['after', 'After the meeting'], ['teachers', 'For teachers: meetings that work for every family'], ['notes', 'A page for notes']],
        [pSel('country', 'Plans and words used in', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
        (K, get) => {
          const canada = get('country') === 'canada';
          return {
            before: ['Getting ready',
              ['draw', 30, art(...MEET)(K)],
              ['small', 'A family member and the teacher sit together and look at the child’s work. Both of them talk, and both of them listen.'],
              ['p', 'Most parent-teacher meetings (also called interviews or conferences) last only 10 to 15 minutes, often near the time report cards come home. A little getting ready helps you use that short time well. If you need more time, ask for another meeting.'],
              ['h', 'A few days before'],
              ['steps', [
                'Read the report card and any notes or emails from the teacher.',
                'Look over homework, tests and projects. Notice what has gone up or down, and keep one or two pieces to bring.',
                canada ? 'If your child has an Individual Education Plan (IEP) or another support plan (the name differs from one province to another), bring your copy. You can ask the school for one.'
                  : 'If your child has an Individualized Education Program (IEP) or a 504 plan, bring your copy. You can ask the school for one.',
                'Talk with your child (see the questions below).',
                'Write down your questions, then number them: the most important first, in case time runs out. Three to five is plenty.',
                'If you need an interpreter, or the room is hard for you to reach, ask the school early: it can take a few days to arrange.',
              ]],
              ['h', 'Ask your child'],
              ['dots', ['What is the best part of your school day?', 'What is the hardest part?', 'Is anything confusing or worrying you right now?', 'Who do you like to spend time with at school?', 'Is there anything you want me to tell your teacher?'], 1],
              ['note', 'Tell your child that every family has these meetings, so they do not think they are in trouble.'],
            ],
            questions: ['Questions to ask',
              ['p', 'Tick the ones that matter most for your child. You will not have time for all of them.'],
              ['h', 'Learning'],
              ['ticks', ['What does my child do well? Can you show me an example?', 'Which subject or skill is hardest right now?', 'Is the work too easy, too hard or about right?', 'What skills should we work on over the next few months?'], 1],
              ['h', 'Work habits and homework'],
              ['ticks', ['Does my child hand in work on time?', 'How long should homework take each night?', 'Do test results match what you see in daily work?', 'Does my child join in and ask for help when stuck?'], 1],
              ['h', 'Friends and feelings'],
              ['ticks', ['How does my child get along with the other students?', 'When does my child seem happiest or most interested?', 'Have you noticed any change in mood, energy or behaviour?', 'Is there a time of day when things get harder?'], 1],
              ['h', 'Extra help'],
              ['ticks', ['Is my child getting extra help? In which subjects?', canada ? 'Which parts of the support plan or IEP are used in class, and are they working?' : 'Which parts of the IEP or 504 plan are used in class, and are they working?', 'If there is no plan: what have you noticed, and what have you tried?', 'Who else at school should I talk to?'], 1],
              ['h', 'Working together'],
              ['ticks', ['What is the one thing you would most like us to practise at home?', 'What helps when my child is frustrated in class?', 'What is the best way to reach you, and how often should we check in?'], 1],
            ],
            during: ['During the meeting',
              ['h', 'Making the most of the time'],
              ['dots', [
                'Arrive on time, with your list of questions.',
                'Start with the question that matters most to you.',
                'Ask to see examples of your child’s work.',
                'If the teacher uses a word you do not know, stop and ask: “What does that mean?”',
                'Take notes, so you can share what was said with your child and others at home.',
                'Before you leave, agree on one or two next steps and on how you will keep in touch.',
              ], 1],
              ['h', 'What the teacher may not know'],
              ['p', 'You know your child at home; the teacher sees them at school. Share what helps your child understand, for example:'],
              ['dots', [
                'what your child likes and dislikes about school',
                'what has helped your child learn in the past',
                'big changes at home, such as a move, a new baby, an illness or a loss',
                'absences coming up, such as a trip or a religious holiday',
                'signs of stress or frustration you see at home',
                'whether the homework seems like too much or too little',
              ], 1],
              ['note', 'What you share at the meeting is private. It helps the teacher understand your child better.'],
              ['small', canada
                ? 'A meeting with the teacher is not a meeting about the support plan. If you have many questions about the plan, ask the school for a separate meeting with the school team.'
                : 'A meeting with the teacher is not an IEP meeting. You can ask for an IEP team meeting at any time; you do not have to wait for the yearly review.'],
            ],
            after: ['After the meeting',
              ['steps', [
                'Talk with your child. Start with the good things the teacher said.',
                'Explain how you and the teacher will help with the things that need work.',
                'Send the teacher a short note or email with what you agreed, so you both remember it the same way.',
                'Try the next steps at home.',
                'Check in with the teacher after a few weeks to see how it is going.',
              ]],
              ['h', 'If you are still worried'],
              ['dots', [
                'Ask for another meeting, with more time.',
                canada ? 'Ask to meet the principal or the special education (resource) teacher.' : 'Ask to meet the principal, the special education teacher or the school counsellor.',
                canada ? 'Ask whether your child should be assessed for extra support. Each province and school board has its own steps; the school can explain them.' : 'Ask in writing whether your child should be evaluated for special education. The school can explain the steps in your state.',
              ], 1],
              ['note', 'Every family has the right to ask questions about their child’s learning. It is all right to ask again if an answer was not clear.'],
            ],
            teachers: ['For teachers: meetings that work for every family',
              ['p', 'For some families, a parent-teacher meeting is something new. In some cultures, parents do not question the teacher, or a request for help can sound like bad news. A little planning makes every family welcome.'],
              ['h', 'Before'],
              ['dots', [
                'Explain what the meetings are, that every family is invited, and that families are welcome to take part, in more than one way (flyers, email, texts, at school events).',
                'Send the invitation in the family’s own language, and give an appointment time with a way to ask for another.',
                'Remind families the day before. Remember that some have children in other classes or schools.',
                canada ? 'Find out early what interpreters or phone interpreting your school board offers.' : 'Find out early what interpreters or phone interpreting your district offers. In the United States, families have a right to language support.',
                'Meet the interpreter beforehand if you can, especially if special education words will come up.',
                'Plan more time for a meeting with an interpreter.',
              ], 1],
              ['warn', 'Do not ask a student to interpret. It is a heavy load for a child, they may hear private information, and they may not know the school words.'],
              ['h', 'During and after'],
              ['dots', [
                'Show real examples of the student’s work.',
                'Ask the family what they see at home, and what they hope for.',
                'Agree on one or two next steps, and how you will stay in touch.',
                'Learn about the family’s culture and hopes for school, with help from a family liaison or a colleague who knows the language.',
              ], 1],
            ],
            notes: ['A page for notes',
              ['fields', 2, ['Child:', 'Teacher:', 'Date and time:', 'Room or link:', 'Interpreter needed?', 'Language:']],
              ['lines', 5, 'My most important questions, in order:'],
              ['lines', 5, 'What the teacher said:'],
              ['table', ['Next step', 'Who', 'By when'], [8, 3, 3], [[[' ', ' '], '', ''], [[' ', ' '], '', ''], [[' ', ' '], '', ''], [[' ', ' '], '', '']], { bold: false }],
              ['fields', 2, ['Best way to reach the teacher:', 'Check in again on:']],
            ],
          };
        });
    })();
