    /* V6.1: logical fallacies (497). A reference table of 60 fallacies in nine families, each with what it is, everyday
     * examples and a question to ask yourself, flowing over as many pages as it needs; and a "spot the fallacy" practice
     * sheet with a word bank and an answer key. Text is translated first (T), then wrapped and measured with the PDF
     * font widths, so the page count and the drawing always agree. */
    const FALLACIES = (() => {
      const M = METRIC, tw = M.tw, T = (...a) => I18N.T(...a);
      const CAT = 'Writing & stories', GREY = '#5d6d7e', RED = '#c0392b';

      /* ---------------- the fallacies ----------------
       * n: name, a: also called, w: what it is, e: example, e2: second example (the practice sheet uses it),
       * q: a question to ask yourself, s: one of the 20 to start with */
      const FAM = [
        ['person', 'Attacking the person, not the idea'],
        ['distract', 'Dodging and distracting'],
        ['feelings', 'Pushing with feelings, crowds and big names'],
        ['cause', 'Getting cause and effect wrong'],
        ['general', 'Jumping to conclusions from too little'],
        ['assume', 'Assuming the answer'],
        ['choice', 'Unfair choices and comparisons'],
        ['words', 'Tricks with words'],
        ['form', 'Broken logic steps'],
      ];
      const F = [
        { f: 'person', s: 1, n: "Personal attack", a: "Ad hominem", w: "Attacking the person who made an argument instead of the argument itself.", e: "“Why should we listen to Sam’s idea for the class trip? He can’t even keep his desk tidy.”", e2: "“Don’t believe Maya’s book report. She only got a C in spelling last year.”", q: "Is the idea itself right or wrong, whoever said it?" },
        { f: 'person', s: 1, n: "You do it too", a: "Tu quoque", w: "Saying advice is wrong because the person who gives it doesn’t follow it.", e: "“Dad says screens before bed are bad for sleep, but he’s always on his phone at night, so it must be fine.”", e2: "“Why should I say sorry? You forgot to say sorry last week.”", q: "Even if they don’t follow it, could the advice still be true?" },
        { f: 'person', n: "Whataboutism", a: "“What about…?”", w: "Answering a criticism by pointing to something else that is bad, instead of answering it.", e: "“Yes, I left my bike in the driveway, but what about the time you left the gate open?”", e2: "“Okay, our team bent the rules, but what about their coach yelling at the referee?”", q: "Has the first problem been answered, or only swapped for another one?" },
        { f: 'person', n: "Poisoning the well", a: "", w: "Saying something bad about a person before they speak, so nobody takes them seriously.", e: "“Before Priya tells you her bake sale plan, remember she’s the one who burned the cookies last year.”", e2: "“Liam is about to talk about recycling, but he just likes to show off.”", q: "What does the person actually say, judged on its own?" },
        { f: 'person', n: "Judging by where it came from", a: "Genetic fallacy", w: "Judging an idea as good or bad only because of who or where it came from.", e: "“That trick for remembering the times tables came from a cartoon, so it can’t work.”", e2: "“My little brother suggested we play outside, so it’s a babyish idea.”", q: "Does the idea work, wherever it came from?" },
        { f: 'person', n: "Guilt by association", a: "", w: "Judging a person or an idea by the people linked to it.", e: "“Jordan likes the same band as the kids who wrecked the playground, so Jordan must be a troublemaker.”", e2: "“The grumpy man next door loves that park, so it must be a bad park.”", q: "Is there anything wrong with this person or idea itself?" },
        { f: 'person', n: "Questioning motives", a: "Appeal to motive", w: "Rejecting a claim because the person might gain from it, without checking whether it is true.", e: "“Of course the coach says practice helps. She’s the coach; she would say that.”", e2: "“The bike shop says helmets save lives, but they just want to sell helmets.”", q: "The person may gain, but is the claim true or false?" },

        { f: 'distract', s: 1, n: "Straw man", a: "", w: "Twisting someone’s argument into a weaker or sillier one, then attacking that instead.", e: "“I think we should have fewer worksheets.” “So you want us to learn nothing all year?”", e2: "“Could recess line-up be shorter?” “Oh, so you want everyone running wild in the halls?”", q: "Is that what the person really said?" },
        { f: 'distract', s: 1, n: "Red herring", a: "", w: "Bringing up something unrelated to pull attention away from the real question.", e: "“Did you finish your homework?” “Did you know octopuses have three hearts?”", e2: "“Who ate the last cookie?” “Hey, isn’t it supposed to snow tomorrow?”", q: "What was the question, and has it been answered?" },
        { f: 'distract', s: 1, n: "Two wrongs make a right", a: "", w: "Saying that doing something wrong is fine because someone else did something wrong first.", e: "“He pushed me in line, so it’s okay that I tripped him.”", e2: "“She took my pencil, so I can take her eraser.”", q: "Does the first wrong make the second one right?" },
        { f: 'distract', n: "Moving the goalposts", a: "", w: "Changing what counts as proof once the first proof has been given.", e: "“Prove you can ride without training wheels.” She rides down the street. “Okay, but now do it with no hands.”", e2: "“Show me you cleaned your room.” “Here, look.” “Well, what about under the bed?”", q: "Was the first test passed fairly?" },
        { f: 'distract', n: "Special pleading", a: "", w: "Making an exception to a rule for yourself without a good reason.", e: "“Everyone has to take turns on the swing, except me, because I’m really good at swinging.”", e2: "“No phones at the table, but I can check mine because my messages are important.”", q: "Is there a real reason the rule shouldn’t apply here?" },
        { f: 'distract', n: "Nothing is perfect", a: "Nirvana fallacy", w: "Rejecting a solution because it doesn’t solve the whole problem.", e: "“Helmets don’t stop every injury, so there’s no point wearing one.”", e2: "“Recycling won’t fix all the garbage in the world, so why bother?”", q: "Does it make things better, even if it isn’t perfect?" },
        { f: 'distract', n: "Saying it again and again", a: "Argument from repetition", w: "Repeating a claim many times as if repeating it made it true.", e: "“This is the best video game ever. It’s the best. Seriously, the best!”", e2: "An ad shows the same slogan ten times during one hockey game.", q: "Has any reason been given, or just the same words again?" },

        { f: 'feelings', s: 1, n: "Appeal to emotion", a: "", w: "Trying to win with feelings instead of good reasons.", e: "“You have to let me get a puppy. I’ll be sad forever if you don’t!”", e2: "An ad plays sad music and shows a crying child but never says what the product does.", q: "Leaving the feelings aside, what are the reasons?" },
        { f: 'feelings', n: "Scare tactics", a: "Appeal to fear", w: "Using fear instead of facts to get someone to agree or to buy something.", e: "“If you don’t buy this lock today, burglars will take everything tonight!”", e2: "“If you don’t share your answers, everyone will hate you.”", q: "How likely is the scary thing, really?" },
        { f: 'feelings', n: "Appeal to pity", a: "", w: "Asking people to agree because they feel sorry for someone, not because that person is right.", e: "“I should get an A on this test. I stayed up so late and I’m so tired.”", e2: "“Please pick my drawing as the winner. I’ve had a really bad week.”", q: "Does feeling sorry answer the question?" },
        { f: 'feelings', s: 1, n: "Bandwagon", a: "Appeal to popularity", w: "Saying something is true or good because lots of people believe it or do it.", e: "“Everyone in my class has this game, so it must be the best one.”", e2: "“Millions of people watch this channel, so everything on it must be true.”", q: "Is it right, or only popular?" },
        { f: 'feelings', s: 1, n: "Wrong expert", a: "Appeal to authority", w: "Believing a claim because a famous or important person said it, even though they aren’t an expert on it.", e: "“A famous hockey player says this cereal makes you smarter, so it must.”", e2: "“My favourite singer says the moon landing was fake, so it was.”", q: "Does this person really know about this subject, and do the experts agree?" },
        { f: 'feelings', n: "Appeal to tradition", a: "", w: "Saying something is right because it has always been done that way.", e: "“We’ve always taken the class photo outside in January, so we have to keep doing it, even in the cold.”", e2: "“Grandma always cooked the turkey for eight hours, so that’s the right way.”", q: "Is it good for a reason, or only old?" },
        { f: 'feelings', n: "Appeal to novelty", a: "", w: "Saying something is better just because it is new.", e: "“This phone just came out, so it must be better than the one I have.”", e2: "“These are the newest running shoes, so they’ll make me run faster.”", q: "Better in what way? How do we know?" },
        { f: 'feelings', s: 1, n: "Appeal to nature", a: "", w: "Saying something is good because it is natural, or bad because it isn’t.", e: "“This drink is all natural, so it must be healthy.” (Poison ivy is natural too.)", e2: "“Glasses aren’t natural, so you shouldn’t wear them.”", q: "Natural or not, what does it actually do?" },
        { f: 'feelings', n: "Laughing it off", a: "Appeal to ridicule", w: "Making an idea look silly instead of giving reasons against it.", e: "“Walk to school in winter? Ha! Next you’ll want us to swim there.”", e2: "“A vegetable garden at school? What’s next, a cow in the gym?”", q: "What is actually wrong with the idea?" },
        { f: 'feelings', n: "Wishful thinking", a: "Appeal to consequences", w: "Deciding something is true or false by whether you would like the result.", e: "“The field trip can’t be cancelled. That would be awful.”", e2: "“There’s no test tomorrow, because I really don’t want one.”", q: "Does wanting it make it true?" },
        { f: 'feelings', n: "Flattery", a: "Apple polishing", w: "Using compliments to get someone to agree.", e: "“You’re the best teacher ever, so you’ll agree there should be no homework this weekend.”", e2: "“Someone as smart as you can see why I should get the front seat.”", q: "Without the compliment, what is the reason?" },
        { f: 'feelings', n: "Threats", a: "Appeal to force", w: "Getting people to agree by threatening them, not by giving reasons.", e: "“Agree that my team is the best, or you can’t play with us.”", e2: "“Say my drawing is the nicest, or I’m not coming to your party.”", q: "Is there a real reason, or only a threat?" },

        { f: 'cause', s: 1, n: "False cause", a: "Post hoc", w: "Thinking that because one thing happened after another, the first caused the second.", e: "“I wore my lucky socks and we won, so the socks made us win.”", e2: "“I washed the car and then it rained. Washing the car makes it rain.”", q: "Could it be a coincidence, or something else?" },
        { f: 'cause', s: 1, n: "Together is not because", a: "Correlation is not causation", w: "Thinking that because two things happen together, one must cause the other.", e: "“When more ice cream is sold, more people get sunburns, so ice cream causes sunburns.” (Both happen in hot, sunny weather.)", e2: "“Kids with bigger feet read better, so big feet make you a good reader.” (Older kids have bigger feet and more practice.)", q: "Could a third thing cause both?" },
        { f: 'cause', s: 1, n: "Slippery slope", a: "", w: "Claiming that one small step will lead to a chain of terrible results, without showing why.", e: "“If I let you stay up ten minutes later, next you’ll stay up all night and fail Grade 5.”", e2: "“If one person brings a snack to class, soon everyone will bring a whole pizza.”", q: "Is each step in the chain really likely?" },
        { f: 'cause', n: "Single cause", a: "Oversimplified cause", w: "Saying something had only one cause when many things worked together.", e: "“We lost the game because Ali missed one shot.”", e2: "“The plant died because I forgot to water it once.” (It also had no sun for a month.)", q: "What else could have helped cause it?" },
        { f: 'cause', n: "Gambler’s fallacy", a: "", w: "Thinking that past random results change the chances of the next one.", e: "“The coin landed on heads five times, so tails is due next.”", e2: "“I haven’t won the raffle in years, so I’m sure to win this time.”", q: "Does the coin or the draw remember what happened before?" },

        { f: 'general', s: 1, n: "Hasty generalization", a: "", w: "Drawing a big conclusion from only a few examples.", e: "“I met two grumpy people from that town, so everyone there is grumpy.”", e2: "“The first page of this book is boring, so the whole book is boring.”", q: "Are there enough examples to be sure?" },
        { f: 'general', s: 1, n: "One story as proof", a: "Anecdotal evidence", w: "Using one personal story instead of good evidence.", e: "“My grandpa never wore a seatbelt and he was fine, so seatbelts don’t matter.”", e2: "“My cousin eats candy every day and never gets cavities, so candy doesn’t cause cavities.”", q: "What happens to most people, not just one?" },
        { f: 'general', s: 1, n: "Cherry picking", a: "", w: "Showing only the facts that help your side and hiding the rest.", e: "“Look, I got 9 out of 10 on this quiz!” (Not showing the other three quizzes.)", e2: "A movie poster quotes the only good review the movie got.", q: "What facts might be left out?" },
        { f: 'general', n: "Too broad a rule", a: "Sweeping generalization", w: "Applying a general rule to a case it was never meant for.", e: "“Running in the halls is against the rules, so firefighters shouldn’t run in during a fire.”", e2: "“Lying is wrong, so we can’t keep Mom’s surprise party a secret.”", q: "Is this a special case the rule wasn’t made for?" },
        { f: 'general', n: "Parts to whole", a: "Composition", w: "Thinking that what is true of each part must be true of the whole.", e: "“Every player on our team is great, so our team will be great.”", e2: "“Each brick is light, so the whole wall must be light.”", q: "Do the parts work the same way when they are put together?" },
        { f: 'general', n: "Whole to parts", a: "Division", w: "Thinking that what is true of the whole must be true of each part.", e: "“Our school won the science fair, so every student here is a great scientist.”", e2: "“That’s an expensive restaurant, so a glass of water there will be expensive.”", q: "Is each part really like the whole?" },
        { f: 'general', n: "Painting the target afterwards", a: "Texas sharpshooter", w: "Picking out a pattern after the fact and ignoring everything that doesn’t fit.", e: "“My best days all had a 3 in the date, so 3 is my lucky number.” (Forgetting the bad days with a 3.)", e2: "“Every time I think of my friend, she calls! I can read minds.” (Forgetting the times she didn’t.)", q: "Were all the cases counted, or only the ones that fit?" },
        { f: 'general', n: "Only counting the survivors", a: "Survivorship bias", w: "Looking only at the cases that made it through and forgetting the ones that didn’t.", e: "“All the old houses on our street are solid, so houses were built better long ago.” (The weak ones fell down or were torn down.)", e2: "“Some famous singers quit school, so I can quit and be famous too.” (Most who quit don’t become famous.)", q: "What about the ones we don’t see?" },

        { f: 'assume', s: 1, n: "Circular reasoning", a: "Begging the question", w: "Using the claim itself as the reason for the claim.", e: "“This is the best cereal because no cereal is better.”", e2: "“You can trust me because I’m trustworthy.”", q: "Is there a reason that isn’t just the claim said again?" },
        { f: 'assume', s: 1, n: "Loaded question", a: "", w: "Asking a question that hides an unfair claim, so any answer seems to admit it.", e: "“Have you stopped cheating at cards?”", e2: "“Why are you always so mean to your sister?”", q: "Is there a hidden claim in the question that hasn’t been shown?" },
        { f: 'assume', s: 1, n: "Appeal to ignorance", a: "", w: "Saying something is true because no one has proved it false, or false because no one has proved it true.", e: "“Nobody has proved there isn’t a monster under my bed, so there is one.”", e2: "“No one has proved my lucky pencil doesn’t help on tests, so it does.”", q: "If we don’t know it’s false, does that make it true?" },
        { f: 'assume', n: "Passing the burden", a: "Shifting the burden of proof", w: "Making a claim, then demanding that others prove it wrong instead of giving your own evidence.", e: "“This rock is magic. Prove that it isn’t!”", e2: "“My dog understands French. You can’t show me he doesn’t.”", q: "Who made the claim, and where is their evidence?" },
        { f: 'assume', n: "No true Scotsman", a: "Changing the definition", w: "Changing a definition to get rid of an example that doesn’t fit.", e: "“No real hockey fan cheers for that team.” “My uncle is a huge fan and he does.” “Then he’s not a real fan.”", e2: "“No good artist uses pencil crayons.” “Lots of good artists do.” “Then they aren’t good artists.”", q: "Was the definition changed just to win?" },
        { f: 'assume', n: "Personal disbelief", a: "Argument from incredulity", w: "Saying something can’t be true because it is hard to imagine or understand.", e: "“I can’t understand how a huge airplane stays up, so it must be a trick.”", e2: "“Dinosaurs lived millions of years ago? That’s too long ago to be true.”", q: "Is it hard to believe, or actually wrong?" },

        { f: 'choice', s: 1, n: "False choice", a: "Either-or, false dilemma", w: "Giving only two choices when there are more.", e: "“Either you’re on my side, or you’re my enemy.”", e2: "“We can play soccer, or we can do nothing at all.”", q: "What other choices are there?" },
        { f: 'choice', n: "Splitting the difference", a: "Middle ground", w: "Thinking the answer must be halfway between two claims.", e: "“You say the snow fort is two metres tall and I say it’s flat, so let’s say it’s one metre.” (We could just measure it!)", e2: "“Half the class says the Earth is round and half says it’s flat, so it must be a bit round.”", q: "Can we find out the real answer instead of meeting halfway?" },
        { f: 'choice', n: "Weak comparison", a: "False analogy", w: "Comparing two things that aren’t alike in the way that matters.", e: "“Students should look at their notes during tests. Doctors look at X-rays during operations!”", e2: "“School is like a prison: you have to stay there all day.”", q: "Are the two things really alike in the way that matters?" },
        { f: 'choice', n: "False equivalence", a: "", w: "Treating two things as equally bad, or equally good, when they are not.", e: "“Forgetting your lunch is just as bad as stealing someone else’s.”", e2: "“A paper cut and a broken arm are both injuries, so they’re the same.”", q: "How big is each one, really?" },
        { f: 'choice', s: 1, n: "Sunk cost", a: "", w: "Carrying on with something only because of what has already been spent on it.", e: "“This movie is boring, but we paid for the tickets, so we have to watch the whole thing.”", e2: "“I’ve already built half of this wobbly tower, so I can’t start again, even though it will fall.”", q: "Starting from now, what is the best choice?" },
        { f: 'choice', n: "Not as bad as", a: "Relative privation", w: "Dismissing a problem because worse problems exist.", e: "“Why are you upset about your broken pencil? Some kids don’t have any pencils.”", e2: "“Don’t complain about the cold. It’s colder in the Arctic.”", q: "Can a smaller problem still be worth fixing?" },

        { f: 'words', n: "Two meanings", a: "Equivocation", w: "Switching between two meanings of the same word in one argument.", e: "“A feather is light. Light is the opposite of dark. So a feather can’t be dark.”", e2: "“The sign says ‘Fine for parking here’, so it must be fine to park here.” (A fine is also money you pay!)", q: "Does the key word mean the same thing every time?" },
        { f: 'words', n: "Loaded words", a: "Loaded language", w: "Using words full of feeling to make one side sound good and the other bad, without reasons.", e: "“Our brave plan for recess versus their silly scheme.”", e2: "“We call it a fun family walk; you call it a forced march.”", q: "Said in plain words, what is the real difference?" },
        { f: 'words', n: "Weasel words", a: "", w: "Vague words that seem to say a lot but promise very little.", e: "“This shampoo helps fight up to 50% of tangles.”", e2: "“Some people say our school has the best cafeteria.” (Which people? How many?)", q: "Exactly what is being promised, and by whom?" },
        { f: 'words', n: "The fallacy fallacy", a: "", w: "Thinking a claim must be false because someone argued for it badly.", e: "“You gave a silly reason for brushing your teeth, so brushing your teeth must be useless.”", e2: "“Your reason for wearing mittens was weak, so mittens don’t keep you warm.”", q: "Is there a better reason that the claim is true?" },

        { f: 'form', n: "Doesn’t follow", a: "Non sequitur", w: "A conclusion that has nothing to do with the reason given.", e: "“It’s sunny today, so I should get a new bike.”", e2: "“My sister is good at math, so she should be our goalie.”", q: "How does the reason lead to the conclusion?" },
        { f: 'form', n: "Affirming the consequent", a: "", w: "“If A, then B. B is true, so A must be true.” But B could have another cause.", e: "“If it rains, the grass gets wet. The grass is wet, so it rained.” (The sprinkler was on.)", e2: "“If you have the flu, you feel tired. I feel tired, so I have the flu.”", q: "Could something else have made B happen?" },
        { f: 'form', n: "Denying the antecedent", a: "", w: "“If A, then B. A is false, so B must be false.” But B could still be true another way.", e: "“If you’re a dog, you have four legs. My cat isn’t a dog, so my cat doesn’t have four legs.”", e2: "“If I study, I’ll know the answer. I didn’t study, so I can’t know it.”", q: "Could B be true some other way?" },
        { f: 'form', n: "Undistributed middle", a: "", w: "Thinking two things are the same because they share one feature.", e: "“All cats have tails. My dog has a tail. So my dog is a cat.”", e2: "“Birds lay eggs. Turtles lay eggs. So turtles are birds.”", q: "Does sharing one feature make them the same thing?" },
      ];
      FAM.forEach(fm => { fm.items = F.filter(x => x.f === fm[0]); });

      /* ---------------- text measured with the PDF font ---------------- */
      // wrap already-translated text into lines no wider than w (mm) at this size
      function wrap(s, w, size, bold) {
        const k = bold ? 1.07 : 1, out = []; let cur = '';
        // split on ordinary spaces only, so a non-breaking space (French « … », 50 %) holds its words together
        String(s || '').split(/[ \t\r\n]+/).filter(Boolean).forEach(t => {
          const n = cur ? cur + ' ' + t : t;
          if (cur && tw(n, size) * k > w) { out.push(cur); cur = t; } else cur = n;
          while (tw(cur, size) * k > w && cur.length > 1) { let i = cur.length - 1; while (i > 1 && tw(cur.slice(0, i), size) * k > w) i--; out.push(cur.slice(0, i)); cur = cur.slice(i); }
        });
        if (cur) out.push(cur);
        return out;
      }
      const put = (g, lines, x, y, lh, o) => lines.forEach((t, i) => g.text(t, x, y + i * lh, Object.assign({ free: true }, o)));

      // the usable area of a page, as drawPaperPageIn will give it (a little to spare)
      function area(P) {
        const [W, H] = pageDims(P);
        let w = W - P.ml - P.mr, h = H - P.mt - P.mb;
        if (w < 10 || h < 10) { w = W - 4; h = H - 4; }
        if (P.header && P.header !== 'none') h -= (P.header === 'full' ? 17 : 8.5) + 2;
        if (P.ruler) h -= 10;
        return { w, h: h - 2 };
      }
      function chosen(P) {
        if (P.lfSet === 'starter') return F.filter(x => x.s);
        if (P.lfSet === 'all') return F.slice();
        return F.filter(x => x.f === P.lfSet);
      }

      /* ---------------- the reference table ---------------- */
      const SZ = 2.75, LH = 3.6, PAD = 1.7;
      function colsOf(P, w) {
        const ask = P.lfAsk;
        const fr = ask ? [0.2, 0.25, 0.32, 0.23] : [0.23, 0.32, 0.45];
        let x = 0; return fr.map(f => { const c = { x, w: w * f }; x += w * f; return c; });
      }
      // the cells of one fallacy, wrapped; h = the row height
      function rowOf(P, it, C) {
        const iw = c => c.w - 2 * PAD;
        const name = wrap(T(it.n), iw(C[0]), SZ * 1.1, true), aka = it.a ? wrap(T(it.a), iw(C[0]), SZ * 0.92) : [];
        const what = wrap(T(it.w), iw(C[1]), SZ);
        const ex = [wrap(T(it.e), iw(C[2]) - (P.lfEx === '2' ? 2.4 : 0), SZ)];
        if (P.lfEx === '2') ex.push(wrap(T(it.e2), iw(C[2]) - 2.4, SZ));
        const ask = P.lfAsk ? wrap(T(it.q), iw(C[3]), SZ, false) : [];
        const exH = ex.reduce((s, L) => s + L.length * LH, 0) + (ex.length - 1) * 1.4;
        const h = Math.max(name.length * LH * 1.1 + aka.length * LH * 0.95, what.length * LH, exH, ask.length * LH) + 2 * PAD + 0.6;
        return { it, name, aka, what, ex, ask, h };
      }
      const TOPN = 2, HEADROW = 7, FAMROW = 6.5;
      const introLines = w => wrap(T('A fallacy is a mistake in reasoning: an argument that sounds convincing but doesn’t really prove its point. Spotting fallacies helps you think clearly, argue fairly and not be fooled by ads, rumours or posts online. Someone can use a fallacy and still be right: the fallacy only means that this reason doesn’t prove it.'), w - 6, 2.9);
      const top1 = w => 14.5 + introLines(w).length * 3.8 + 3.4 + 3;
      // pages: [[{kind:'fam'|'row', ...}]]
      function tableLayout(P) {
        const A = area(P), C = colsOf(P, A.w), set = chosen(P), pages = [[]];
        let y = top1(A.w) + HEADROW;
        FAM.forEach(fm => {
          const items = fm.items.filter(x => set.includes(x));
          if (!items.length) return;
          items.forEach((it, k) => {
            const r = rowOf(P, it, C), need = r.h + (k === 0 ? FAMROW : 0);
            if (y + need > A.h && pages[pages.length - 1].length) { pages.push([]); y = TOPN + HEADROW; }
            if (k === 0 || !pages[pages.length - 1].length) { pages[pages.length - 1].push({ kind: 'fam', fm, cont: k > 0 }); y += FAMROW; }
            pages[pages.length - 1].push(Object.assign({ kind: 'row' }, r)); y += r.h;
          });
        });
        return { pages, C };
      }
      function drawTable(g, P, A, local) {
        const L = tableLayout(P), page = L.pages[Math.min(local, L.pages.length - 1)], col = P.lfCol, C = L.C;
        let y = A.y;
        if (local === 0) {
          g.text('Logical fallacies', A.x + A.w / 2, y + 6.5, { size: 6.2, bold: true, align: 'center', c: P.textCol });
          g.text('Mistakes in reasoning, with everyday examples and a question to ask yourself', A.x + A.w / 2, y + 11.5, { size: 3.1, italic: true, align: 'center', c: GREY });
          const intro = introLines(A.w);
          g.rect(A.x, y + 14.5, A.w, intro.length * 3.8 + 3.4, { c: col, w: 0.3 }, M.tint(col, 0.94));
          put(g, intro, A.x + 3, y + 18.6, 3.8, { size: 2.9, c: P.textCol });
          y += top1(A.w);
        } else y += TOPN;
        // column headings
        const heads = ['Fallacy', 'What it is', P.lfEx === '2' ? 'Everyday examples' : 'Everyday example'].concat(P.lfAsk ? ['Ask yourself'] : []);
        g.rect(A.x, y, A.w, HEADROW, null, col);
        heads.forEach((h, i) => M.fit(g, h, A.x + C[i].x + PAD, y + 4.8, C[i].w - 2 * PAD, { size: 3.1, bold: true, c: '#ffffff' }));
        y += HEADROW;
        let zebra = 0;
        page.forEach(e => {
          if (e.kind === 'fam') {
            g.rect(A.x, y, A.w, FAMROW, null, M.tint(col, 0.78));
            const t = T(e.fm[1]) + (e.cont ? ' ' + T('(continued)') : '');
            M.fitFree(g, t, A.x + PAD, y + 4.4, A.w - 2 * PAD, { size: 3.2, bold: true, c: P.textCol });
            y += FAMROW; zebra = 0; return;
          }
          if (zebra++ % 2) g.rect(A.x, y, A.w, e.h, null, M.tint(col, 0.965));
          const ty = y + PAD + 2.2;
          put(g, e.name, A.x + C[0].x + PAD, ty, LH * 1.1, { size: SZ * 1.1, bold: true, c: col });
          put(g, e.aka, A.x + C[0].x + PAD, ty + e.name.length * LH * 1.1, LH * 0.95, { size: SZ * 0.92, italic: true, c: GREY });
          put(g, e.what, A.x + C[1].x + PAD, ty, LH, { size: SZ, c: P.textCol });
          let ey = ty;
          e.ex.forEach((Lx, k) => {
            const ix = e.ex.length > 1 ? 2.4 : 0;
            if (ix) g.text(String(k + 1), A.x + C[2].x + PAD, ey, { size: SZ, bold: true, c: col, free: true });
            put(g, Lx, A.x + C[2].x + PAD + ix, ey, LH, { size: SZ, c: P.textCol });
            ey += Lx.length * LH + 1.4;
          });
          if (P.lfAsk) put(g, e.ask, A.x + C[3].x + PAD, ty, LH, { size: SZ, italic: true, c: P.textCol });
          g.line(A.x, y + e.h, A.x + A.w, y + e.h, { c: M.tint(col, 0.6), w: 0.15 });
          C.slice(1).forEach(c => g.line(A.x + c.x, y, A.x + c.x, y + e.h, { c: M.tint(col, 0.6), w: 0.15 }));
          y += e.h;
        });
        // column rules and the frame
        const top = local === 0 ? A.y + top1(A.w) : A.y + TOPN;
        C.slice(1).forEach(c => g.line(A.x + c.x, top, A.x + c.x, top + HEADROW, { c: '#ffffff', w: 0.2 }));
        g.rect(A.x, top, A.w, y - top, { c: col, w: 0.35 });
        return 'A table of ' + chosen(P).length + ' logical fallacies.';
      }

      /* ---------------- the practice sheet ---------------- */
      function quiz(P) {
        const set = chosen(P), rnd = makeRng(+P.seed || 1), a = set.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a.slice(0, Math.min(+P.lfN, a.length));
      }
      const QSZ = 3.1, QLH = 4.3;
      function quizLayout(P) {
        const A = area(P), qs = quiz(P), bank = qs.slice().sort((x, y) => T(x.n).localeCompare(T(y.n))), pages = [[]];
        const bankLines = bankRows(bank, A.w);
        let y = 8 + 17 + 8 + bankLines.length * 4.4 + 6;
        qs.forEach((q, i) => {
          const L = wrap(T(q.e2), A.w - 8, QSZ), h = L.length * QLH + 9.5;
          if (y + h > A.h && pages[pages.length - 1].length) { pages.push([]); y = 4; }
          pages[pages.length - 1].push({ q, i, L, h }); y += h;
        });
        return { pages, bank, bankLines };
      }
      // the word bank in rows of names that fit the width
      function bankRows(bank, w) {
        const rows = [[]]; let x = 0;
        bank.forEach(b => { const t = T(b.n), bw = tw(t, 3) * 1.07 + 7; if (x + bw > w - 6 && rows[rows.length - 1].length) { rows.push([]); x = 0; } rows[rows.length - 1].push(t); x += bw; });
        return rows;
      }
      function drawQuiz(g, P, A, local) {
        const L = quizLayout(P), n = L.pages.length, isKey = local >= n, pi = local % n, page = L.pages[pi], col = P.lfCol;
        let y = A.y;
        if (pi === 0) {
          y = M.head(g, P, A, 'Spot the fallacy', 'Read each example. Write the name of the fallacy it shows. Use the word bank.', true);
          if (isKey) g.text('Answer key', A.x + A.w, A.y + 15, { size: 3.4, bold: true, align: 'right', c: RED });
          const bh = L.bankLines.length * 4.4 + 7;
          g.rect(A.x, y, A.w, bh, { c: col, w: 0.3 }, M.tint(col, 0.94));
          g.text('Word bank', A.x + 3, y + 4.4, { size: 3, bold: true, c: col });
          L.bankLines.forEach((row, r) => { let x = A.x + 3; row.forEach(t => { g.text(t, x, y + 9 + r * 4.4, { size: 3, c: P.textCol, free: true }); x += tw(t, 3) * 1.07 + 7; }); });
          y += bh + 6;
        } else { y += 4; if (isKey) g.text('Answer key', A.x + A.w, A.y + 2, { size: 3.4, bold: true, align: 'right', c: RED }); }
        page.forEach(e => {
          g.text(String(e.i + 1) + '.', A.x, y + 3, { size: QSZ, bold: true, c: col, free: true });
          put(g, e.L, A.x + 7, y + 3, QLH, { size: QSZ, c: P.textCol });
          const ly = y + e.L.length * QLH + 4.6;
          g.text('Fallacy:', A.x + 7, ly, { size: 3, bold: true, c: GREY });
          const lx = A.x + 7 + tw(T('Fallacy:'), 3) * 1.07 + 2;
          if (isKey) g.text(T(e.q.n), lx + 1, ly - 0.3, { size: 3.2, bold: true, c: RED, free: true });
          g.line(lx, ly + 0.8, A.x + A.w, ly + 0.8, { c: P.ink, w: 0.2 });
          y += e.h;
        });
        return 'A practice sheet of ' + quiz(P).length + ' fallacies to name' + (isKey ? ' (answer key).' : '.');
      }

      function drawFallacies(g, P, A, local) { return P.lfSheet === 'practice' ? drawQuiz(g, P, A, local) : drawTable(g, P, A, local); }
      function pagesOf(P) {
        if (P.lfSheet === 'practice') { const n = quizLayout(P).pages.length; return P.key ? 2 * n : n; }
        return tableLayout(P).pages.length;
      }

      const SETS = [['all', 'All 60 fallacies'], ['starter', 'The 20 to start with']].concat(FAM.map(fm => [fm[0], fm[1]]));
      defTemplate(497, 'logical-fallacies', 'Logical fallacies', CAT,
        'Sixty logical fallacies (personal attack, straw man, red herring, bandwagon, slippery slope, false cause, circular reasoning, false choice and many more) in nine families, each with what it is, everyday examples from school, home and play, and a question to ask yourself. As a reference table over several pages, or as a practice sheet: name the fallacy in each example, with a word bank and an answer key.',
        [pSel('lfSheet', 'Sheet', 'table', [['table', 'Reference table'], ['practice', 'Spot the fallacy (practice)']], { rebuild: true }),
          pSel('lfSet', 'Fallacies', 'all', SETS),
          ...[pSel('lfEx', 'Examples per fallacy', '1', [['1', 'One'], ['2', 'Two']]), pBool('lfAsk', 'Show “Ask yourself” questions', true)].map(p => Object.assign(p, { on: P => P.lfSheet !== 'practice' })),
          ...[pSel('lfN', 'Questions', '12', [['8', '8'], ['12', '12'], ['16', '16'], ['20', '20']]), pInt('seed', 'Shuffle number (new questions)', 1, 1, 9999),
            pBool('key', 'Answer key on the next pages', true)].map(p => Object.assign(p, { on: P => P.lfSheet === 'practice' })),
          pCol('lfCol', 'Colour', '#6c3483')],
        drawFallacies, { page: { orient: 'portrait' }, pages: pagesOf });
      alsoIn('Teaching: reading and writing', ['logical-fallacies']);
      alsoIn('Teaching: organizers and study skills', ['logical-fallacies']);
      return { F, FAM };
    })();
