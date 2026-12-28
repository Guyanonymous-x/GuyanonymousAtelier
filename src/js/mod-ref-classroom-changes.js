    // V10.1, reference sheet 14 of 50 (1122): classroom changes that help, by need. Every page here was opened on 2026-12-22: ontario.ca (Special education); understood.org (Common accommodations and modifications in school; Classroom accommodations for ADHD, dyslexia, dysgraphia, dyscalculia and anxiety); kidshealth.org factsheets for schools (ADHD, autism, anxiety disorders, hearing loss, visual impairments); colorincolorado.org (ELL strategies and best practices). Not opened: the special education pages of provinces other than Ontario, so the sheet only says that names differ and to ask the school.
    REF11.make(1122, 'ref-classroom-changes', 'Classroom changes that help, by need',
      'Accommodations and modifications in plain words, the five kinds of change, and ideas for reading, writing, math, attention, worry, autism, hearing, sight and learning English, with a page to track what works.',
      { web: 'drawn', group: 'children', tags: 'class', grades: 'K3 46 79 1012' },
      [['basics', 'Changing how or changing what'], ['kinds', 'Five kinds of change'], ['learning', 'Reading, writing and math'], ['attention', 'Attention, worry and autism'], ['senses', 'Hearing, sight, a new language and tools'], ['track', 'Try it and write it down']],
      [pSel('country', 'Plans and words used in', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada', { box, line, say, num, INK } = K;
        // i18n-skip-start
        const pen = path => `<path d="${path}" fill="none" stroke="${INK}" stroke-width=".5" stroke-linejoin="round" stroke-linecap="round"/>`;
        const ring = (cx, cy, radius) => `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(radius)}" fill="none" stroke="${INK}" stroke-width=".5"/>`;
        const mid = (x, y, wide, tall) => ({ cx: x + wide / 2, cy: y + tall / 2, size: Math.min(wide, tall) * 0.42 });
        // i18n-skip-end
        const timer = (x, y, wide, tall) => { const { cx, cy, size } = mid(x, y, wide, tall), edge = size * 0.85; let out = ring(cx, cy, edge);
          out += pen(`M${num(cx)} ${num(cy)} L${num(cx)} ${num(cy - edge * 0.85)} A${num(edge * 0.85)} ${num(edge * 0.85)} 0 0 1 ${num(cx + edge * 0.85)} ${num(cy)} Z`);
          for (let step = 0; step < 12; step++) { const turn = step * Math.PI / 6; out += line(cx + Math.sin(turn) * edge * 0.9, cy - Math.cos(turn) * edge * 0.9, cx + Math.sin(turn) * edge, cy - Math.cos(turn) * edge, 0.4); }
          for (let cut = 1; cut < 6; cut++) out += line(cx + edge * 0.14 * cut, cy - edge * 0.85 + edge * 0.15 * cut, cx + edge * 0.14 * cut, cy, 0.25);
          return out; };
        const grip = (x, y, wide, tall) => { const { cx, cy, size } = mid(x, y, wide, tall), half = size * 1.1, thick = size * 0.12;
          return pen(`M${num(cx - half)} ${num(cy - thick)} L${num(cx + half * 0.7)} ${num(cy - thick)} L${num(cx + half)} ${num(cy)} L${num(cx + half * 0.7)} ${num(cy + thick)} L${num(cx - half)} ${num(cy + thick)} Z`)
            + pen(`M${num(cx + half * 0.25)} ${num(cy - thick * 2.2)} Q${num(cx + half * 0.45)} ${num(cy)} ${num(cx + half * 0.25)} ${num(cy + thick * 2.2)} L${num(cx - half * 0.15)} ${num(cy + thick * 2.2)} Q${num(cx - half * 0.35)} ${num(cy)} ${num(cx - half * 0.15)} ${num(cy - thick * 2.2)} Z`)
            + line(cx + half * 0.7, cy - thick, cx + half * 0.7, cy + thick, 0.4); };
        const grid = (x, y, wide, tall) => { const { cx, cy, size } = mid(x, y, wide, tall), cell = size * 0.38, left = cx - cell * 2.5, top = cy - cell * 2.5; let out = box(left, top, cell * 5, cell * 5, 'none', 0);
          for (let step = 1; step < 5; step++) out += line(left + cell * step, top, left + cell * step, top + cell * 5, 0.2) + line(left, top + cell * step, left + cell * 5, top + cell * step, 0.2);
          [['', '4', '7'], ['+', '2', '5'], ['', '7', '2']].forEach((row, index) => row.forEach((digit, place) => { if (digit) out += say(digit, left + cell * (place + 1.5), top + cell * (index + 1.5) + 1.1, 3.2, 400, 'middle'); }));
          return out + line(left + cell, top + cell * 3, left + cell * 4, top + cell * 3, 0.6); };
        const strip = (x, y, wide, tall) => { const { cx, cy, size } = mid(x, y, wide, tall), half = size * 1.1; let out = '';
          for (let row = -2; row <= 2; row++) out += line(cx - half, cy + row * size * 0.35, cx + half * (row % 2 ? 0.7 : 1), cy + row * size * 0.35, row === 0 ? 0.7 : 0.25, INK, row === 0 ? 0 : 1);
          return out + box(cx - half - 1.5, cy - size * 0.2, half * 2 + 3, size * 0.4, 'none', 1); };
        const phones = (x, y, wide, tall) => { const { cx, cy, size } = mid(x, y, wide, tall), half = size * 0.8;
          return pen(`M${num(cx - half)} ${num(cy + size * 0.2)} L${num(cx - half)} ${num(cy - size * 0.1)} A${num(half)} ${num(half)} 0 0 1 ${num(cx + half)} ${num(cy - size * 0.1)} L${num(cx + half)} ${num(cy + size * 0.2)}`)
            + box(cx - half - size * 0.25, cy - size * 0.05, size * 0.38, size * 0.6, 'none', 1.5) + box(cx + half - size * 0.13, cy - size * 0.05, size * 0.38, size * 0.6, 'none', 1.5); };
        const schedule = (x, y, wide, tall) => { const { cx, cy, size } = mid(x, y, wide, tall), cell = size * 0.62, top = cy - size * 1.05; let out = '';
          for (let row = 0; row < 3; row++) { const rowTop = top + row * cell * 1.15; out += box(cx - size * 0.9, rowTop, cell, cell, 'none', 0.8) + line(cx - size * 0.9 + cell + 1.5, rowTop + cell / 2, cx + size * 0.9, rowTop + cell / 2, 0.3, INK, 1); }
          out += ring(cx - size * 0.9 + cell / 2, top + cell / 2, cell * 0.28);
          out += pen(`M${num(cx - size * 0.9 + cell * 0.2)} ${num(top + cell * 1.15 + cell * 0.7)} L${num(cx - size * 0.9 + cell * 0.5)} ${num(top + cell * 1.15 + cell * 0.25)} L${num(cx - size * 0.9 + cell * 0.8)} ${num(top + cell * 1.15 + cell * 0.7)} Z`);
          out += box(cx - size * 0.9 + cell * 0.2, top + cell * 2.3 + cell * 0.25, cell * 0.6, cell * 0.5, 'none', 0);
          return out; };
        return {
          basics: ['Changing how or changing what',
            ['p', 'Some students need a change in the classroom to learn as well as their classmates. There are two main kinds of change. Many of them help every student, not only those who have a plan.'],
            ['table', ['', 'What changes', 'Example'], [3, 5, 5], [
              ['Accommodation', 'How the student learns or shows what they know. The goals and the marks stay the same.', 'Extra time on a test, or answers spoken instead of written.'],
              ['Modification', 'What the student is expected to learn. The goals are different from the grade level.', 'Practising addition while the class moves on to multiplication.'],
              canada ? ['Alternative program', 'Skills taught outside the regular subjects of the curriculum.', 'The plan says which skills, and how they are taught and checked.'] : ['Supports and services', 'Help from other staff, inside or outside the classroom.', 'Speech therapy, or time with a special education teacher.'],
            ], { shade: true }],
            ['h', canada ? 'In Canada' : 'In the United States'],
            canada
              ? ['dots', ['Each province and territory has its own rules and names. In Ontario, the plan is an Individual Education Plan (IEP). It lists accommodations, modifications, alternative programs and support services.', 'In Ontario, an Identification, Placement and Review Committee (IPRC) may decide whether a student is exceptional and where they learn: in a regular class with help, or in a special class part or all of the day.', 'Start with the teacher and the principal. The school board can help after that.', 'Other provinces use other names for the plan and the committee. Ask your school which ones it uses.'], 1]
              : ['dots', ['An IEP (Individualized Education Program) can list accommodations, modifications and services.', 'A 504 plan lists accommodations only. A student who needs modifications usually needs an IEP.', 'Start with the teacher. You can also ask the school for a meeting about a plan.'], 1],
            ['note', 'A teacher can make an accommodation without any plan, when they see that a student is having trouble. Write down what you tried and whether it helped. Accommodations are not cheating: like glasses, they take away a barrier without making the work easier.'],
          ],
          kinds: ['Five kinds of change',
            ['p', 'Most accommodations fall into one of five groups. When a student is having trouble, ask which of these could take the barrier away.'],
            ['table', ['Kind', 'What changes', 'Ideas'], [2, 3, 7], [
              ['Showing', 'How the lesson and the instructions reach the student', 'Instructions spoken and written. Audiobooks and videos as well as print. Larger print, fewer questions on a page. A word wall or a chart of steps. A copy of the notes or an outline.'],
              ['Answering', 'How the student shows what they know', 'Speaking the answer, typing, or telling it to an adult who writes it down. Circling instead of writing. A calculator or a table of number facts. Blocks and counters for math.'],
              ['Place', 'Where the student works', 'A seat near the teacher or away from doors and windows. A quiet place for tests. A small group. A wobble cushion or a band around the chair legs.'],
              ['Timing', 'How long and when', 'More time. Breaks after each part. A long test in two or three sittings. Time to think before answering a spoken question.'],
              ['Organizing', 'How the student plans and keeps track', 'A visual timer. A planner or an agenda. One colour for each subject. A checklist for the end of the day.'],
            ], { shade: true }],
            ['small', 'Choose a few changes, not many at once, and keep them the same for some weeks so you can see whether they help.'],
          ],
          learning: ['Reading, writing and math',
            ['table', ['When the trouble is', 'Changes that often help'], [3, 9], [
              ['Reading (for example dyslexia)', 'Teach new words before the lesson. Read instructions aloud. Audiobooks or a program that reads the text aloud. A reading strip to follow the line. Books with grown-up topics in simple words. The same text read more than once. Marks for the ideas, not for spelling. Answers given aloud or by circling.'],
              ['Writing (for example dysgraphia)', 'A pencil grip, or the pen that works best. Handouts instead of copying from the board. Paper with raised or coloured lines. Typing, or speech-to-text. Name and date already on the page. Writing in steps, with an example of finished work. Printing or joined-up writing, as the student likes.'],
              ['Math (for example dyscalculia)', 'Go over what the student already knows first. Real objects: coins, blocks, counters. A list of formulas and number facts. Graph paper to line up numbers. Fewer problems on a page, with more space. Word problems and number problems on separate sheets. A calculator when the lesson is not about calculating.'],
            ], { shade: false }],
            ['small', 'For all three: break long work into small parts, show an example of good work, give a checklist of what a good answer has, and check often that the student understands.'],
          ],
          attention: ['Attention, worry and autism',
            ['table', ['When the student', 'Changes that often help'], [3, 9], [
              ['Has trouble paying attention or sitting still (for example ADHD)', 'Seat near the teacher, away from windows and busy places. Short, clear instructions, spoken and written; ask the student to repeat them. Short breaks to move: hand out papers, take a message. A quiet signal only the two of you know. A fidget toy. Short quizzes instead of one long test. Praise for what goes well, said privately.'],
              ['Worries a lot (anxiety)', 'Tell the student about changes before they happen: a supply teacher, a fire drill, a trip. A break pass. A buddy for recess and the hallway. No surprise tests. Notes for the test, or a word list. No reading aloud in front of the class unless the student agrees. A signal before you call on them. Calm breathing practised together.'],
              ['Is autistic', 'The same routine every day, with a picture schedule. Warning before each change, and time to move to the next activity. Pictures and demonstrations, with few long spoken instructions. Less noise and bright light; a quiet corner. Build on the student’s strong interests.'],
            ], { shade: false }],
            ['note', 'Work with the family: they know what calms their child. If the student sees a counsellor, therapist or doctor, ask the family whether the school may talk with them.'],
          ],
          senses: ['Hearing, sight and a new language',
            ['table', ['When the student', 'Changes that often help'], [3, 9], [
              ['Is deaf or hard of hearing', 'A seat where they can see your face. Face the class when you speak; speak clearly at a normal volume. Chairs in a circle or a U for discussions. Less background noise. A microphone system that sends your voice to the hearing aid, if the audiologist suggests one. Captions on every video. Key words and pictures on the board.'],
              ['Is blind or has low vision', 'A seat with a good view, and more light if needed. Clear walkways; tell the student when furniture moves. Large print, a magnifier, audiobooks. Answers given aloud. Extra time to read, to move between rooms and for tests.'],
              ['Is learning English', 'A buddy who shows the way and helps. Pictures, real objects and gestures. Key words taught first, with sentence starters such as “I think … because …”. Let the student use their first language to plan. Check what background the lesson takes for granted. Look at what the student can do, not only at the English.'],
            ], { shade: false }],
            ['small', 'A student who needs time out of class for appointments also needs a plan for the work they missed.'],
            ['h', 'Simple tools'],
            ['p', 'These cost little and help many students. Show the whole class how to use them, so nobody feels singled out.'],
            ['pics', 6, 26, [
              [timer, 'Visual timer', 'The shaded part shrinks: you can see the time pass.'],
              [grip, 'Pencil grip', 'For a comfortable, steady hold.'],
              [grid, 'Graph paper', 'One digit in each square keeps columns straight.'],
              [strip, 'Reading strip', 'Shows one line at a time.'],
              [phones, 'Ear defenders', 'Make a noisy room quieter.'],
              [schedule, 'Picture schedule', 'Shows what comes next.'],
            ]],
          ],
          track: ['Try it and write it down',
            ['p', 'Try one change at a time for two to four weeks. Write down what you see, so you can tell the family, the next teacher and the school team what helps.'],
            ['table', ['Student', 'Need', 'Change tried', 'Started', 'Does it help?'], [2, 3, 4, 2, 3], [[[' ', ' ', ' '], '', '', '', ''], [[' ', ' ', ' '], '', '', '', ''], [[' ', ' ', ' '], '', '', '', ''], [[' ', ' ', ' '], '', '', '', ''], [[' ', ' ', ' '], '', '', '', ''], [[' ', ' ', ' '], '', '', '', ''], [[' ', ' ', ' '], '', '', '', ''], [[' ', ' ', ' '], '', '', '', '']], { bold: false }],
            ['h', 'Before you start'],
            ['ticks', ['I asked the student what makes the work hard', 'I asked the family what works at home', 'I read the plan, if there is one', 'I chose one or two changes', 'I told the student about the change privately', 'I set a date to look again'], 2],
          ],
        };
      });
