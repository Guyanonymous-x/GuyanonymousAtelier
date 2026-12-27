    // V10: Hack Your Brain: skills for thoughts, feelings and actions. Made by tools/models/convert.js from its working model: change the model or tools/models/models.js, then convert again.
    MODEL10.make(1032, 'hack-your-brain', 'Hack Your Brain: skills for thoughts, feelings and actions', 'Teaching',
      'Nineteen units for kindergarten to adults. Each one has an info sheet, a worksheet and a lesson plan. An instructor guide, an index and help pages come with them.',
      [Object.assign(pSel('titleSet', 'Title on the pages', 'Hack Your Brain', ['Hack Your Brain', 'Change Your Brain', ['own', 'My own title']]), { at: 'title', rebuild: true }),
        Object.assign(pText('own', 'My title', ''), { hides: true }),
        pSel('look', 'Drawings', 'colour', [['colour', 'Colour version'], ['outline', 'Blackline master'], ['both', 'Both versions']]),
        pBool('k2', 'Kindergarten to Grade 2 (teacher-led talks and games)', false),
        pBool('g35', 'Grades 3 to 5', true),
        pBool('g68', 'Grades 6 to 8', false),
        pBool('g912', 'Grades 9 to 12', false),
        pBool('adult', 'Adults', false),
        pSel('path', 'Path', 'all', [['all', 'All 19 units'], ['worry', 'Worry and nerves, 6 weeks'], ['low', 'Low mood, 6 weeks'], ['along', 'Getting along and anger, 4 weeks'], ['energy', 'Focus, energy and habits, 4 weeks'], ['pick', 'My own choice']]),
        pBool('unit0', '1. Learning and goals', true),
        pBool('unit1', '2. Feelings', true),
        pBool('unit2', '3. The loop', true),
        pBool('unit3', '4. A calm body', true),
        pBool('unit4', '5. Action and mood', true),
        pBool('unit5', '6. Catching thoughts', true),
        pBool('unit6', '7. Checking thoughts', true),
        pBool('unit7', '8. Worry', true),
        pBool('unit8', '9. Solving problems', true),
        pBool('unit9', '10. Brave steps', true),
        pBool('unit10', '11. Speaking up', true),
        pBool('unit11', '12. Kindness to yourself', true),
        pBool('unit12', '13. Sleep', true),
        pBool('unit13', '14. Anger', true),
        pBool('unit14', '15. Attention', true),
        pBool('unit15', '16. Energy', true),
        pBool('unit16', '17. Habits', true),
        pBool('unit17', '18. Noticing the good', true),
        pBool('unit18', '19. Keeping it up', true),
        pBool('cover', 'Cover and list of what is inside', true),
        pBool('info', 'Info sheets', true),
        pBool('sheet', 'Worksheets', true),
        pBool('extras', 'Skills check, practice log and pocket cards', true),
        pBool('help', 'Help page', true),
        pBool('index', 'Index and page finder', true),
        pBool('guide', 'Guide: planning, safety, running a session', true),
        pBool('back', 'Background for each skill, terms and sources', true),
        pBool('plan', 'Lesson plans', true),
        pBool('answers', 'Answers and notes', true),
        pBool('forms', 'Letter to families and group agreement', true),
        Object.assign(pNum('seed', 'Version (another number gives a new one)', 1, 1, 9999, 1), { seed: true })],
      {  },
      /* i18n-words: ["**1. Define**","**1. Say it**","**10 weeks**","**2. Brainstorm**","**2. Collect**","**2. Generate**","**2. Think of ideas**","**3. Check**","**3. Compare**","**3. Decide**","**3. Weigh**","**4 weeks: focus, energy and habits**","**4 weeks: getting along and anger**","**4. Act**","**4. Choose and plan**","**4. Choose**","**4. Try one**","**5, 4, 3, 2, 1.** Find 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell and 1 you can taste.","**5. Look back**","**5. Plan**","**5. Review**","**5. Test and review**","**6 weeks: low mood**","**6 weeks: worry and nerves**","**6. Do and review**","**A caution for whole classes.** In a study of 84 schools in the United Kingdom, a mindfulness course for all students in early adolescence brought no benefit over the usual lessons after one year. Students who were already at risk did slightly worse. That was a mindfulness course and not this kind of program, but it shows that a well-meant lesson is not harmless just because it is well meant. Researchers do not agree on how much whole-class lessons help or harm.","**A fairer thought:** “I have learned three of them. The others are hard, and I am still learning.”","**Accomplishment:** tasks that leave you with “that is done”","**Achieve:** something that gets a job done","**Adults**","**Against:** My average is 61. The final counts for 30%. I passed the last two assignments.","**Against:** Two people asked for my slides. My review in May was good. People look at their phones all the time.","**Aggressive**","**Agree** on what is next","**Alcohol and cannabis** may make you drowsy, but they make sleep worse.","**All my fault**","**All or nothing**","**Anger:** irritated, resentful, disrespected, outraged. **Fear:** uneasy, on edge, insecure, panicky. **Sadness:** discouraged, lonely, empty, grieving. **Guilt and shame:** regretful, embarrassed, unworthy. **Joy:** content, relieved, hopeful, grateful.","**Anyone may pass**, at any time and without giving a reason.","**Ask for** something exact: “Please take it down and check with me first.”","**Ask more than you tell.** “What makes you think so?” works better than “That is not true.”","**Ask** for something clear","**Assertive**","**Avoid or limit naps:** 20 to 30 minutes at most, before 3:00.","**Avoiding:** brings relief now, and more fear later","**Awareness:** do one ordinary thing and notice it fully. When the mind leaves, name where it went, and return.","**Background for the instructor:** why it works, the professional terms, and common mistakes","**Bad-news glasses**","**Balanced thought:** “I was alone for two lunches, and that hurt. I do have some people. I could ask Aisha about tomorrow.”","**Balanced thought:** “One part went badly. The rest was fine, and my work overall is solid.” (70%)","**Balanced**","**Balanced:** “I am at risk, but I am passing. If I see the teacher on Thursday and catch up on two chapters, I have a fair chance.” (75)","**Bed is for sleep and sex only.** No work, no news, no phone.","**Bed is for sleep.** If you are awake for about 20 minutes, get up, do something quiet in dim light and return when you are sleepy.","**Behaviour:** do something different and see what happens (units 5 and 10).","**Blowing it up**","**Body:** bring the alarm down enough to think (unit 4).","**BounceBack** (Canadian Mental Health Association): free coaching in these skills by phone. Ask about ages.","**Breathe out slowly** ten times.","**Bright light** and movement early in the day.","**Build sleep pressure.** Keep naps under 30 minutes, and before mid-afternoon.","**CBT skills groups** for adults: see Help Starts Here","**Caffeine** stays in the body for many hours. Stop by early afternoon.","**Catastrophizing**","**Check:** What do I know? What am I guessing? What is under this?","**Checking and asking again:** the doubt comes back","**Choose:** let it go, solve it, or speak up when you are at 3 or lower.","**Clear and kind**","**Closeness:** time with people, animals or community","**Coach:** “What would help right now?”","**Come back:** when your mind wanders, name it (“planning”, “worry”) and return. No scolding.","**Common mistake:** a long list of cheerful ideas. Two small, exact plans are better. For people who are overloaded or ill, planning rest is part of it.","**Common mistake:** calling feelings good or bad, or insisting that a certain event must bring a certain feeling.","**Common mistake:** digging into childhood in a group. Stay with the present. Pass deeper work on to a counsellor.","**Common mistake:** ending without a next step. Everyone leaves with a plan, the help page and a date.","**Common mistake:** giving comfort again and again. It helps for a minute and feeds the worry. Try: “What do you think? How could you handle it?”","**Common mistake:** goals about how to feel (“be happy”). Aim for what a person will do.","**Common mistake:** making people afraid of bad nights. One bad night does little harm.","**Common mistake:** mixing up thoughts and feelings. “I feel that nobody likes me” is a thought. The feeling may be sadness.","**Common mistake:** offering your own solution. Ask for three ideas first, and then ask whether they would like yours.","**Common mistake:** praising stillness or an empty mind. The skill is the return.","**Common mistake:** pushing for a positive thought that the person does not believe. Also, testing thoughts about discrimination or harm as if they were in doubt. You can look at “It is my fault”. You do not question whether it happened.","**Common mistake:** relying on willpower. Change the cue or the surroundings instead. Addiction, self-harm and compulsive habits need specialist care.","**Common mistake:** steps that are too big, or surprise. Trust is lost, and the fear grows.","**Common mistake:** telling someone in the middle of a panic to “just breathe deeply”. Big, fast breaths can make dizziness worse. Slow and gentle is better.","**Common mistake:** treating fair anger as a fault. First ask what it is about. Violence at home or in a relationship needs a safety plan and a specialist, not this unit.","**Common mistake:** turning the checklist into a contest, or talking about weight and diet. Leave both out.","**Common mistake:** using it where there is violence or a big difference in power. Safety comes first.","**Common mistake:** using the labels to win an argument: “You are just catastrophizing.”","**Common mistake:** “Look on the bright side.” It shuts people up. Let hard and good things stand side by side.","**Connect:** something with or for another person","**Connection:** brings you closer to people","**Cool:** leave, breathe out slowly, loosen your hands and shoulders.","**Credit:** note what you did, chose or put up with today. Getting up on a bad day counts.","**Credit:** what you did, decided or endured. “I answered the email that I was afraid of.”","**Culture and faith:** people differ in how they show feelings, speak to elders and see the self and the family. Ask, and use their examples.","**Dana’s thought:** “I handled that so badly. They must regret hiring me.” (80%)","**Delay it.** Save worries for a set 15 minutes a day. You are not forbidding them, just moving them.","**Describe** the facts","**Describe** the facts: “You posted that photo of me.”","**Do not collect or mark** private pages. If you do need to look at a page, say so **before** anyone writes on it.","**Do not collect sad stories.** Going over problems at length in a group can make people feel worse. After hearing a problem, move to what helps.","**Done it!** tidying a shelf, finishing a page, learning a trick","**EASE** (Everyday Anxiety Strategies for Educators): free online course and lessons for teachers","**Ella is scared of talking in front of the class.** She reads to her cat, then to her mom, then to one friend, then to a small group, and then to the class.","**Emotional reasoning**","**Enjoy:** something you like, even a little","**Enjoyment:** pleasant for its own sake","**Enjoyment:** what you like, or used to like","**Everyday attention:** wash the dishes and only wash the dishes. Notice warmth, sound and movement. Each time your mind leaves, bring it back without scolding.","**Everyday practice:** do one ordinary thing with full attention, such as a shower, a song or a walk.","**Expect missed practice.** Ask what got in the way, and make the task smaller. Do not scold.","**Express** the effect","**Feeling as proof**","**Feeling is fact**","**Filtering**","**Fixed rising time**, seven days a week.","**Focus:** choose one task, remove what pulls at you, work for 25 minutes and take a break of 5.","**Food and water:** through the day, not only at supper","**For adults,** CBT is among the best studied talking therapies. It is recommended for anxiety and depression, and guided self-help based on it can help people whose difficulties are mild to moderate. Sleep programs based on CBT are a first choice for long-lasting insomnia.","**For children and teens,** CBT programs led by trained staff help many of those who already have anxiety. Programs for whole classes have smaller and less certain effects.","**For:** I failed one test. I have missed three classes.","**For:** I lost my place in the presentation. One person looked at her phone.","**Fortune teller**","**Fortune telling**","**From why to how.** “Why am I so exhausted?” becomes “How can I make tomorrow morning easier?”","**From “why” to “how”.** “Why does this always happen?” becomes “How can I handle the next hour?”","**Fun:** drawing, music, a game, playing outside","**Get up if you are awake for about 20 minutes.** Sit somewhere dim and quiet. Go back when you are sleepy. Repeat if you need to.","**Give yourself credit:** “I tried again.” “I was kind.” You do not need to win to earn credit.","**Go to bed only when you are sleepy**, not just tired.","**Going over it:** feels like solving, and is not","**Good moments:** three small ones a day, as exact as you can","**Grades 3 to 5**","**Grades 6 to 8**","**Grades 9 to 12**","**Green:** I am doing well. What keeps me here?","**Green:** doing well","**Ground yourself.** Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell and 1 you taste.","**Grounding.** Describe what is around you, in detail and without judging it.","**Grounding:** five things you see, four you can touch, three you hear, two you smell, one you taste.","**Half a year, 19 weeks**","**Hunt:** find three good things today. Tiny ones count: warm socks, a joke, a green light.","**I feel** … (one emotion, not an accusation)","**I feel** … **when** … **I would like** …","**I need** … or **I would like** … (one clear request)","**Ideas:** hide them, share some, make a rule together, ask Dad for help.","**In a classroom, teach the idea only.** Planned exposure for panic, trauma, obsessions, or refusing to go to school belongs with a trained clinician.","**Indigenous learners:** ideas of wellness may be different and are often shared by family, community and land. Work with your Indigenous education team and the local community, and let them lead.","**Info sheet:** explains the skill to the learner (not for K to 2)","**Invented people first.** Discuss made-up examples in the group. Personal pages are private.","**K to 2**","**Kelty Mental Health Resource Centre:** information for families and schools","**Labelling**","**Labels**","**Lesson plan:** goal, steps, questions, a closing, a way to use it one-to-one, and cautions","**Let it drift.** Picture the worry as a car going by. You can see it without getting in.","**Listen**, and be ready to work something out.","**Live with “maybe”.** Nobody can be 100% sure. Practise saying: “Maybe, maybe not. I will handle it if it comes.”","**Load:** lack of sleep, hunger, pain, stress from earlier in the day","**Load:** poor sleep, pain, money worries, alcohol, a long day","**Long out-breath.** In for 4, out for 6. Repeat for two minutes. A slow out-breath helps your heart to slow down.","**Make room for uncertainty.** Worry demands a guarantee. Practise small uncertainties: send a message without rereading it, or try a new café without checking the reviews.","**Making it huge**","**Mastery:** gives a sense of progress, even if it is dull","**Meaning:** “They did it on purpose.” “They should know better.” “Nobody respects me.”","**Meaning:** “They have no respect.” “It is always me.” “This should not happen.”","**Mental filter**","**Mind reader**","**Mind reading**","**Move the bait:** put your phone in another room or in your bag.","**Move.** Climb stairs, stretch or walk quickly. Your body is ready to move, so let it.","**Moving:** play, walk, dance","**Muscle release.** Tense each group for 5 seconds, release for 10 to 15. Hands, arms, shoulders, face, stomach, legs, feet.","**Muscle release:** tense a muscle group for 5 seconds, release for 15. Work through the body. Skip painful areas.","**Musts and shoulds**","**Negative filter**","**Neurodiversity:** say things directly, explain figures of speech, and offer choices. Do not require eye contact, sitting still or naming a feeling.","**No labels.** Do not diagnose, and do not let learners diagnose each other.","**No one closes their eyes, holds their breath or is touched** unless they want to.","**Notice it:** “This is hard right now.”","**Notice:** “That is my inner critic.”","**On your own:** older students and adults can work alone, one unit a week. It helps to tell someone about it.","**One lesson**","**One-to-one:** use the “One-to-one” line in each plan. A chat of five to ten minutes is enough. Draw or write together.","**Online:** send the pages ahead. Ask people to be in a private place and to use headphones. Know where each person is, and have a phone number for them in case the line drops or they need help. Use small rooms and polls. Do not record.","**Paced breathing.** In for 4 seconds, out for 6. Go on for three to five minutes. Breathe gently, not deeply.","**Paced breathing:** in for 4, out for 6, for five minutes. Keep it light and easy.","**Passive**","**People and quiet:** time with someone, and time alone","**Personalizing**","**Practice case:** Jade’s group chat went quiet after she posted a joke. Thought: “Everyone thinks I am annoying.” She believes it 90 out of 100.","**Practice:** Malik promised to help a friend move on Saturday. Now his team has made the final, on the same day.","**Practice:** Two friends want to play different games at recess, every day. They argue until the bell rings.","**Practise uncertainty.** Delegate something without checking. Leave a message unanswered for an hour. Watch what happens.","**Praise effort and honesty**, not good moods.","**Predicting the worst**","**Present-moment attention.** Do one everyday thing, such as showering, with full attention. When your mind wanders, bring it back. The bringing back is the exercise.","**Problem:** “From June, the rent is $150 a month more than I can pay.” **Options to collect:** ask the landlord about it, check the local rules for rent increases, call a tenants’ advice service, look for a roommate, cut another cost, ask about rent help, or look for another place. Let the group find its own first.","**Problem:** “My brother is annoying” is too big. “My brother takes my markers without asking” is a problem you can solve.","**Professional terms:** activity pacing, boom and bust cycle, self-care routines, HALT.","**Professional terms:** affect labelling, emotional granularity, mood monitoring.","**Professional terms:** anger management, arousal, hostile attribution, time-out, cognitive reappraisal.","**Professional terms:** arousal, paced breathing, progressive muscle relaxation, grounding, mindfulness.","**Professional terms:** assertiveness training, interpersonal effectiveness, role play.","**Professional terms:** attentional bias, savouring, gratitude practice, positive data log, self-reinforcement.","**Professional terms:** automatic thoughts, cognitive distortions, unhelpful thinking styles, cognitive defusion.","**Professional terms:** avoidance, safety behaviours, graded exposure, fear hierarchy, inhibitory learning.","**Professional terms:** behavioural activation, activity scheduling, reinforcement.","**Professional terms:** cognitive restructuring, thought record, Socratic questioning, behavioural experiment.","**Professional terms:** core beliefs, schemas, conditional assumptions, self-compassion.","**Professional terms:** decisional balance, readiness to change, motivational interviewing, habit loop, implementation intentions.","**Professional terms:** problem-solving therapy, problem orientation, action plan.","**Professional terms:** psychoeducation, neuroplasticity, goal setting, implementation intentions.","**Professional terms:** relapse prevention, maintenance plan, booster session.","**Professional terms:** selective attention, task switching, mindfulness, attention training.","**Professional terms:** sleep hygiene, stimulus control, sleep pressure, circadian rhythm, CBT for insomnia (CBT-I).","**Professional terms:** the cognitive model, the five-part or “hot cross bun” model, maintenance cycle.","**Professional terms:** worry postponement, stimulus control, rumination, intolerance of uncertainty, reassurance seeking.","**Pulling back:** less energy, less joy","**Reading and writing:** read aloud, draw, record a voice or let someone else write.","**Red:** I am not coping. Who do I contact?","**Red:** not coping","**Refocus.** Notice, name it “worry”, and turn to something you can see, hear or do. Repeat as often as you need to.","**Remember:** “Everyone has hard days.”","**Remember:** “Lots of people would find this hard.”","**Repeat.** Use the same words all year: loop, trap, first step.","**Return your attention.** Notice, name (“worrying”), and come back to what you are doing.","**Same wake-up time** every day, within about an hour.","**Savour:** stay with a good moment for ten more seconds. What do you see, hear and feel?","**Say how you feel:** “I felt embarrassed.”","**Say something kind:** “I am doing my best. What do I need?”","**Say thanks:** tell someone exactly what they did, and why it mattered.","**Set a worry time.** Choose 10 to 15 minutes, the same time each day, but not at bedtime. Save your worries for it.","**Shift your attention.** Do something that uses your senses or your hands.","**Should rules**","**Show it yourself** with a small, everyday example: a lost key, not a divorce.","**Single task:** one thing, 15 to 25 minutes, then a real break.","**Situation:** solve the real problem (unit 9).","**Sleep:** 9 to 11 hours a night","**Slow breath.** Breathe in for 4. Breathe out for 6, as if you were cooling hot soup. Do it five times.","**Small group:** 4 to 10 people of similar age or interest. Two leaders are better than one: one leads, and one watches how people are doing.","**Sneaky**","**Squeeze and let go.** Squeeze your hands for a count of 5. Let go. Do the same with your shoulders, face and feet.","**Step away** and say when you will be back.","**Taking it personally**","**Taking the blame**","**Tense and release.** Tighten one muscle group for 5 seconds, then let it go for 10. Move from your feet to your face.","**Thank:** write to someone about one exact thing they did and what came of it.","**Thanks:** tell someone what they did and what it meant to you","**The case:** Ben was not picked for a team. He thinks: “Nobody wants me.”","**Then talk:** “I feel… when… I would like…”","**Thought:** “I have no friends.”","**Thought:** “I will fail the course.” (85 out of 100)","**Thoughts:** notice and test them (units 6 and 7).","**Together:** playing with someone, helping someone, calling your grandma","**Too hard**","**Too little**","**Too much**","**Too soft**","**Trigger:** the event, often a small one","**Trigger:** what just happened","**Unfair treatment:** racism, poverty and violence are real problems. Never treat them as thinking errors.","**Wait** until you are at 3 or lower.","**When** … (the facts, without “always” or “never”)","**Whole class:** keep to general skills and invented people. Offer follow-up in private.","**Within limits**","**Worksheet:** practice with invented people first, and then in private","**Worry time.** Put off worries to a fixed 15 to 20 minutes a day, not near bedtime. Write a keyword and return to what you were doing. At worry time, go through the list. End on time.","**Would you be willing to** … (an open question)","**Yellow:** Signs that I am slipping. What do I do right away?","**Yellow:** slipping","0 to 10","1 and 2, 3, 4, 5, 6, 7, 8 and 9, 10 and 11, 12 and 18, 13 and 19","1 to 19, one a week","1 to 3: a little","10 min","14 to 17","18 to 64","2 and 3, 14, 9, 11","2 and 3, 4, 6, 7, 8, 10 and 19","2 and 3, 5, 6, 7, 12 and 18, 13 and 19","2 min","20 min","3 min","30 min","4 to 6: angry","4, 5, 9, 11 and 13 to 18 also work on their own","5 min","5 things you see, 4 you touch, | 3 you hear, 2 you smell, | 1 you taste.","5 to 13","5, 4, 3, 2, 1 = See 5. Touch 4. | Hear 3. Smell 2. | Taste 1.","65 and over","7 to 10: very angry","7 to 8","7 to 9","8 to 10","9 to 11","9-8-8 Suicide Crisis Helpline","A balanced thought for Jade:","A belief about myself that holds me back:","A bit lonely, 3 out of 10","A boundary says what **you** will do. “You must stop yelling” is a demand. “If the yelling goes on, I will leave and we can talk tomorrow” is a boundary.","A box with a lid, small papers, the picture page","A break with your phone fills your attention again. A break without it empties it.","A card, a sign or a picture is as good as a voice. Not everyone looks people in the eye, and no one has to.","A case","A child can have a sad day and one good minute, both. Never use the jar to stop someone from being sad or angry.","A choice that is good enough today often beats a perfect one that never comes.","A clean jar, slips of paper, the picture page","A coach is honest too, but a coach wants you to get better. Harsh words may seem to push you. In fact they often make people give up or hide their mistakes.","A conversation that I want to have:","A cue that will remind me to practise (after brushing my teeth, on the bus):","A daily time to practise: {60}","A deep belief about yourself, others or the world","A different action","A different thought","A fair thought is not a pretend happy thought. It fits all the clues.","A fairer belief that I would like to grow:","A fairer rule","A fairer thought:","A feeling can be small, like 2 out of 10. It can be huge, like 9 out of 10. It is easier to calm down at 4 than at 9, so it helps to notice early.","A feeling diary. Fill in one line a day. Keep it private if you like.","A feeling is information. It tells you that something matters to you. It does not tell you what to do about it.","A feeling used as proof","A few words are enough. Bring it to the next session if you like.","A flashlight, a bell or a glass to tap, the picture page","A focus block of 25 minutes. Before: what exactly will I finish?","A friend","A friend’s opinion, a team’s plans","A good moment","A good or neutral moment, exactly","A grown-up I can talk to: {80}","A grown-up I can tell: {70}","A guess treated as a fact","A habit is a shortcut: cue, routine, reward. The more often it runs, the less you decide.","A habit is something you do so often that it gets easy. Draw yours.","A habit is something you do without deciding. That saves your brain a lot of work. Habits have three parts.","A habit that I want to start:","A habit that I would like to understand. Watch it for three days.","A habit that makes a fear feel bearable and keeps it alive","A hard day does not mean that it did not work. It means that you are a person. Use your plan, and start again.","A hard moment in which I will use a skill to help me stay:","A help line","A job that wears me out, cut into parts with rests:","A kind word","A kinder sentence for the emotion I judge most:","A lapse is a return of an old habit for a while. A relapse is when you drop your skills altogether. The thought “I am back to square one” is a trap. You have not lost what you learned.","A large part of a day runs on habits. They save effort, but they do not care if they are good for you. Each one has three parts.","A learner who","A letter that I could write. To whom, for what, and what came of it?","A letter to families","A letter to myself. Write as a kind friend who knows the whole story.","A likely order: pictures of dogs (1), video of a puppy (2), across the street (3), pat a calm dog (4). Ravi might feel that another order is right for him.","A little angry","A little distance","A magnifying glass or a paper one, the picture page","A meaning that comes back often, and a fairer version:","A message to myself for a bad day:","A mirror if you have one, the picture page, crayons","A moment when my alarm goes off","A monthly check, ten minutes","A more flexible rule:","A new habit often takes weeks or months. If you miss a day, just go on. One miss does not spoil it.","A new rule","A paper thought bubble on a stick, the picture page","A part of you wants to change, and a part has good reasons not to. Hear both. When the costs of staying the same weigh more than the benefits, change gets easier.","A path in the grass grows over if no one walks on it. The same is true of your new skills. Use them, and they stay.","A pattern I can see:","A plan for keeping skills and spotting early signs","A quick test","A quick thought that comes by itself and feels true","A quiet activity for when I cannot sleep:","A racing heart can also have a medical cause. A new or strong symptom is a reason to see a doctor, not only to question a thought.","A real fight.","A real talk.","A real toolbox or a decorated box, the picture pages the children have made","A reply an hour later.","A reset (unit 4)","A rule for my phone that I am willing to try for one week:","A rule is easiest to find with “If I do not …, then …”. If a person writes something very painful, do not discuss it in the group. Speak with them in private, and offer the help page.","A rule that runs my life: “If I do not {44}, then {40}”","A safe goal that fear is keeping from me:","A script","A setback is not a relapse","A short info sheet, a worksheet and a lesson plan for each unit","A short no is enough: “No thanks, I am not into that.” You do not owe anyone a long excuse. If they push, repeat it calmly.","A situation does not lead straight to a feeling. Your interpretation comes in between, often so fast that you do not notice.","A situation in which I will stay, and use the skill to help me stay:","A small brave step","A small crutch that I could drop:","A small problem I want to solve:","A small real-life test of a prediction","A small step I can do this week:","A small version now","A student may write about vaping, alcohol, self-harm or eating. Say before you start what you must pass on. These need the counsellor or a doctor, not a class exercise.","A student who stops doing most things for two weeks or longer needs more than this page. Involve the counsellor and the family.","A sudden drop in your mood is a clue. Stop and ask: “What just went through my mind?” Traps like words such as **always**, **never**, **everyone** and **no one**.","A table for a situation, thought, feeling and evidence","A task that I have been putting off, in small steps:","A teacher or group leader can teach these skills to people who are doing fairly well. A person who is in crisis, or whose problems get in the way of daily life, needs a trained professional. You can go on being kind and present, and you do not have to be their therapist.","A thank-you that says exactly what someone did:","A theme that comes up again and again:","A thinking pattern that bends the facts; here, a “trap”","A thought can feel completely true and still be only partly true. In a fair trial, both sides get to speak.","A thought is a guess. A detective checks a guess before saying it is true.","A thought is something your brain says to you. No one else can hear it.","A thought that adds fuel","A thought that bothered me:","A thought that does not help","A thought that helps","A thought that keeps me awake, and a calmer one:","A thought that keeps me awake, and a fairer one:","A toy or phone that needs charging, the picture page","A toy with a bandage, the picture page","A walk or a stretch","A week later, look for patterns. Students share only what they want to.","A week of worry time.","A whole person in one word","A worry is a “what if” thought. It can go around and around. This picture helps you decide what to do with it.","A worry that you tell to someone often gets smaller.","A “maybe” that I can practise living with:","A “why” question that I often ask, and a “how” question in its place:","Aaron thinks that people find him boring. At a party he stays by the wall and checks his phone. No one talks to him. He goes home early and thinks: “I knew it.”","About this program","Achieve","Act as if the new rule were true, in small ways, and collect the results.","Act out body signs from 1 to 10 without words.","Act out one idea. Ask if it worked. If not, go back to yellow.","Act out pairs: after I come in, I hang up my coat. After I eat, I wash my hands.","Act out the ball problem with two children or two toys. Freeze at red.","Action","Action first, mood second","Actions","Actions, and what I avoided","Activity (small and exact)","Activity is not a reward for feeling better. It is one of the ways to get there.","Activity pacing","Activity planner","Activity, then the worksheet","Actual","Add","Adults","After","After I do this…","After I {60}, I will {70}","After a slip, start again with the next chance. Not on Monday.","After a week, look at the numbers together. Talk about what they show, not about who did the most.","After a week, students write what they notice. Ask only for general patterns, such as time of day.","After each try, write what happened.","After five days, what has changed?","After that","After the week: what was better than I expected?","After, 0 to 10","After: what happened?","Afternoon","Afterwards, discuss patterns in general terms only.","Afterwards: what went well? What would I change?","Against","Age","Aggressive","Agree","Agree on a one-week trial. Compare results.","Agree on a quiet signal that a student can use to take a minute.","Agree on any follow-up. Give information about further help to everyone.","Agree with what is true: “You are right, I was late. I still want to talk about this.”","Aisha asked me to be her partner. I hang out with my cousin. On Friday I sat with the band kids.","All my fault","All or nothing","Allow about two to three months. For some people it is quicker, and for others much longer.","Also useful","Am I judging the whole by one part?","American Academy of Sleep Medicine, and American Family Physician (insomnia)","American Psychological Association: the cost of switching tasks","An activity","An emotion is a fast summary of a situation. It prepares you to act: fear to escape, anger to defend, sadness to slow down and look for support. The summary is useful, but it can be based on old or missing information.","An everyday task that I will do with full attention:","An example","An experiment with uncertainty.","An uncertainty experiment.","Anger","Anger depends on load, trigger and meaning. People who are often angry tend to read accidents as intent. A review of 154 studies found that calming activities lower anger, while activities that raise arousal do not lower it overall. So do not suggest hitting pillows. A time-out works when the person says that they are leaving and when they will be back.","Anger has a job. It protects limits, points to injustice and gives you force. It becomes a problem when it comes too often, gets too strong, lasts too long, or makes you act in ways that you regret.","Anger is a healthy emotion with a useful job. It tells you that a limit was crossed, or that something needs to change. It turns into a problem when it is too frequent, too strong, lasts too long, or harms your health, work or relationships.","Anger is a normal feeling. It says: “Something is not fair”, “That hurt” or “I need a break”. Anger is not bad. What you do with it can help or hurt.","Anger is a signal. It can tell you that a line was crossed, that something is unfair or that you have had enough. It gives you energy to act. The trouble starts when it chooses the action for you.","Anger is allowed. Hurting is not. Colour the meter.","Anger is often on top of another feeling, such as hurt or fear. Ask: “What is underneath?”","Anger is often on top, where people can see it. Another feeling may be hiding under it.","Anger log","Anger record","Anger under the lens","Anger, 0 to 10","Anger: the signal and the fire","Angry","Another way to get it","Another way to see it","Answers and notes, grades 3 to 5","Answers and notes, grades 6 to 8","Answers and notes, grades 9 to 12","Anxious, 8 out of 10. Tight chest, no appetite.","Anyone may pass.","Approach plan","Approach what you avoid","Area","Arguing with someone’s thought","Arrange your home so that the new way is the easy one.","Arrive","As a boundary","As a class, build a ladder for an invented student who is afraid to phone and order food.","As a class, complete a record for an invented student who was not invited.","Ask","Ask about a habit that someone has changed. What helped?","Ask everyone not to think of a purple penguin for 20 seconds. What happened? Pushing a thought away does not work well.","Ask for a review with nine stars and one complaint. What do people remember?","Ask for help.","Ask for one thing that went wrong today and one thing that went right. Which came to mind faster?","Ask for reasons why worrying helps. List them, and check each one: does it?","Ask for short-term gains first. People do things for good reasons.","Ask for the first thing that comes to mind about yesterday. How many answers are negative?","Ask for times when anger led to something good, such as a rule that was changed.","Ask how many minds wandered. Put up your own hand first.","Ask how weeks change when mood drops. Draw the spiral with the group’s words.","Ask of each “should”: who says so, and what if I do not?","Ask privately about safety at home before anyone practises confronting a partner. Have the number of a local support service ready.","Ask someone for something small today, in a clear and kind way.","Ask someone who cares about you: “What do you like about me?” Write what they say.","Ask students to fold their arms, and then to fold them the other way. Which was automatic?","Ask students to write their name with the other hand. How much of writing is habit?","Ask what a crash looks like, and what came before it.","Ask what children do every morning without being told. Say: “Those are habits.”","Ask what each person learned about anger at home as a child. Sharing is optional.","Ask what fills people up. Quiet children may like to be alone, and that counts.","Ask what people have already tried. Many tips have failed them, so respect that.","Ask what the toy should do before bed. Act out each step.","Ask when anger has been useful to someone. For example, people got angry about something unfair and changed it.","Ask where people’s minds went. Normalize it.","Ask where the belief came from. Is that voice still right?","Ask which one they liked better. Both are good.","Ask which one would help the toy keep trying.","Ask who has ever not wanted to go somewhere, and then had fun. Tell one story of your own.","Ask who used to be scared of something and is not now. What happened in between?","Ask why a scary movie is less scary the fifth time.","Ask yourself","Ask: “Has this led to a decision or a step in the last few minutes?” If not, change gears.","Ask: “How could Zoe find out?” She could wave again, or say hello.","Ask: “The same thing happened to both. What was different?” Help children find the answer: what they were thinking.","Ask: “What did that say about me? What am I afraid will happen?”","Ask: “What do you say to yourself when you fall or make a mistake?”","Ask: “What is the worst, the best and the most likely outcome? How would I cope?”","Ask: “What might she say to herself?” Compare the two lists.","Ask: “When you are scared, what does your tummy do? What do your hands do?” Point to each part together.","Ask: “Which tool did you learn today? Can you show me?”","Ask: “Who was grumpy lately, and later found out that they were just hungry or tired?”","Asking again and again whether it will be all right","Asking for comfort again and again, checking and looking things up feel good for a minute. Then the worry comes back for more.","Asking for help","Asking for help is a skill too. You do not have to wait until things are unbearable.","Asking for help is one of the tools. People who use it are not weak. They have read the manual.","Asking for practical help, such as from a union, a legal clinic, a settlement worker or a food bank, is problem solving.","Asks for help","Asleep","Asleep after (minutes)","Asleep by","Assertive","Assertive communication","Assertive communication and boundaries","Assertive does not mean that you get your way. It means that you said it with respect for both of you.","At 9 out of 10","At first","At home","At school","At the first appointment","At worry time: step, or let go?","At worry time: still important?","Ate and drank","Ate fast and left.","Attention audit","Attention experiment","Attention is a skill","Attention is limited, and many people want yours. Apps are built to pull you back. That is not a weakness in you. It is how they are designed.","Attention practice","Attention wanders for everyone. The skill is the coming back.","Automatic thought","Automatic thought (exact words)","Automatic thought, and belief in %","Automatic thought, word for word","Automatic thought: {84} Belief: {14}","Automatic thoughts and thinking traps","Automatic thoughts are fast and feel true. A shift in emotion is the best clue to one. The list of “traps” is a set of handy labels and not a list of illnesses. Everyone uses such shortcuts. Saying “I am having the thought that…” creates some distance. This idea comes from a related approach, acceptance and commitment therapy.","Automatic thoughts are quick, brief and often unnoticed. They sound like facts. They may be words or pictures.","Average hours asleep: {16} Earliest and latest wake-up time: {40}","Average hours asleep: {18} My fixed rising time: {24}","Avoid","Avoid caffeine after lunch. Energy drinks are not made for people your age.","Avoidance","Avoiding brings relief, and relief rewards avoiding. Facing a safe but scary situation gives the brain new information. The older idea was that fear must drop during the exercise. Newer research puts more weight on what is learned: “What I expected did not happen”, or “I could bear it”. Clear predictions, repetition and different places all help.","Avoiding brings relief, and the relief is a reward. That is why it becomes a habit. The cost is that your world gets smaller, and you never find out what would have happened.","Avoiding something scary brings quick relief. That relief teaches your brain: “Good thing we got out of there!” So next time the alarm is louder.","Avoiding works at once, and that is the problem. The relief makes the next escape more likely, and the feared thing keeps its power.","Awake in the night","Awake in the night (minutes)","Awareness exercises can bring up distress after trauma. Offer an outside focus, such as sounds, and let anyone stop. Students with ADHD are not failing at this. Shorter blocks and movement are part of the plan.","Awareness practice, five minutes a day.","Background: unit 13","Background: units 1 to 3","Background: units 10 to 12","Background: units 14 to 16","Background: units 17 to 19","Background: units 4 to 6","Background: units 7 to 9","Balance the filter","Balance three things","Balanced","Balanced does not mean cheerful. If you do not believe it, it is not the right one yet.","Balanced thought, and how much I believe it (%):","Balanced thought. Belief: {14}","Baseline and goals","Battery, 0 to 10","Be a good friend to yourself","Be a good friend to yourself.","Be a scientist. Try each tool and write your number before and after. 0 is very calm and 10 is very upset.","Be a stiff robot. Then be a floppy rag doll. Do it three times.","Be a thought detective","Be exact","Be on your own side","Be on your own side = This is hard. | Other people struggle too. | What would help right now?","Be quiet for one minute. Children count the sounds on their fingers.","Be ready for substance use, self-harm or disordered eating. Tell students before they write what you have to pass on. Do not collect the page. Offer the help page to everyone.","Be very quiet for one minute. Draw three things that you hear.","Be where you are","Before","Before each step, predict what will happen. Afterwards, check.","Before you begin","Before you decide that your life is a mess, check: sleep, food, water, movement, daylight, people and quiet. A low battery makes every problem look bigger.","Before, 0 to 10","Before: {30} After: {30}","Begin at about 30 to 40. Repeat often, and close together.","Behaviour","Behavioural activation","Behavioural experiment","Behind repeated thoughts there are often rules, and behind the rules there are beliefs about ourselves, other people and the world.","Being assertive means standing up for yourself while respecting the other person. It is a skill, not a type of person.","Being kind to myself","Being kind to yourself does not mean that you give up. People who are kind to themselves often try again sooner.","Belief, 0 to 100","Beliefs about worry","Benefits","Best case","Better sleep","Big step","Blocks to build three steps, a toy, the picture page","Blow slowly","Body","Book a time for step 5. Most people skip it, and it is where the learning is.","Boom and bust","Bored, flat, putting things off","Boredom, weakness, lower mood","Both can be true","Both sides are right","Boundaries","Brains notice threats first. It is an old survival trick. The result is a filter: one mean comment stays for a week, and ten kind ones are gone by lunch. You can balance it on purpose.","Brave steps","Brave steps are for things that are safe but scary. They are not for real dangers.","Break it down.","Break jobs up. Rest before you have to.","Break tasks up: “clean the kitchen” becomes “wash the cups”.","Breathe in for 4, out for 6. | Go on for two minutes. | Then deal with the problem.","Breathe in for 4. | Breathe out for 6. | Do it five times.","Bring back the pages from earlier lessons. Children tell what they remember.","Bring your worksheets, or three notes: what is hardest, how long it has been going on and what you would like to be different. If the first person does not suit you, you may look for someone else.","Bringing your mind back is like lifting a weight. Each time makes you a little stronger.","British Columbia curriculum: Physical and Health Education, mental well-being","Build a clear message","Build a habit","Build a new one","Build a small tower with a puppet. Let it fall.","Build an approach plan for an invented student who avoids phone calls.","Build an example for an invented person who avoids highway driving.","Build three steps with blocks. Step one: watch the slide. Step two: go down a small slide. Step three: go down the big slide while holding a hand.","Build your plan","Bullying, being hurt and family problems are for grown-ups to solve. Say so clearly.","By when","Caffeine after 1:00?","Caffeine, alcohol","Calculate means and ranges in class, with invented data.","Call **1-800-668-6868**, or text **CONNECT** to **686868**","Call **1-855-242-3310**","Call **1-855-242-3310**, day or night, or chat at hopeforwellness.ca","Call **9-1-1**","Call **9-1-1** if someone is in danger right now","Call or text **9-8-8** if you, or someone you know, is thinking about suicide","Call or text **9-8-8**, day or night, in English or French","Calm","Calm my body","Calm my body first","Calm your body","Calm your body.","Calmer thought","Calming down","Can I act on it?","Can I act on it? Then plan one step. | If not, save it for worry time. | Turn to something here and now.","Can I do something? | Yes: do one small thing. | No: let it wait, and play.","Can I play?","Can a trap thought be partly true?","Can two people feel different things about the same event?","Can you be in a trap and still have a point?","Can you feel two things at once?","Can you help me?","Can you think of a loop between two people, or two countries?","Canadian 24-Hour Movement Guidelines (sleep)","Cannot say no","Catastrophizing, feeling as proof","Catch automatic thoughts","Catch it","Catch it early","Catch the thinking trap","Catch the thought","Catch the thought = What just went through my mind? | “I notice the thought that…” | Is it a trap?","Catch the thought, and check it.","Celebrate: each student gets a kind note from you or from a classmate.","Centre for Clinical Interventions (Western Australia): list of workbooks and topics","Challenged, with time to recover","Change","Change Your Brain","Change a habit","Change each mean thought into something you would say to a friend.","Change each thought into “I am having the thought that…” Choose one from above and say it both ways. What is different?","Change the surroundings. That beats willpower.","Change this into a clear and kind message: “You always ruin my game!”","Change three things.","Changing","Check HALT before a big decision or a hard talk. Are you hungry, angry, lonely or tired?","Check after a week. Which zone was I in most of the time?","Check for allergies. Some students, for example with ADHD, need movement, short tasks and fewer things around them. Praise the coming back, not the sitting still.","Check it","Check it = What are the facts, for and against? | What would I tell a friend? | What is most likely?","Check once a week for three weeks. Change the plan when it does not work.","Check the basics first","Checking a thought and finding a fairer one","Checking, asking again and searching for symptoms keep worry alive. Try to cut them down a little at a time.","Checks old emails until midnight. Avoids colleagues.","Child","Children choose one quiet thing to try tonight.","Children choose something small and safe, such as saying good morning to someone new.","Children colour the battery and draw.","Children colour the meter and circle one tool.","Children do the picture page.","Children draw a worry, fold it, and put it in the box or keep it.","Children draw four things, and choose one to do today.","Children draw in their jar.","Children draw it and take the page home.","Children draw or say two thoughts for Leo.","Children draw three sounds.","Children face a small, safe fear one step at a time.","Children fill in the picture page and tell a partner about it.","Children fill the toolbox and tick the tools they like.","Children find that doing something can change how they feel.","Children join one small new action to something they already do.","Children know the steps of a quiet bedtime.","Children know what a thought is, and that some thoughts help and some do not.","Children look for more than one reason before they decide.","Children name five feelings and point to where they feel them.","Children name good things they saw, heard, tasted or did today.","Children notice anger early and choose a safe way to calm down.","Children notice small good things and say one thing that they did well.","Children notice when they are tired, hungry or full of energy, and say what they need.","Children number the pictures. Different orders can be right.","Children point their attention at one thing and bring it back when it wanders.","Children put one hand on their tummy. Breathe in through the nose and feel the hand move. Breathe out slowly, like blowing on hot soup.","Children remember the tools and choose their favourites.","Children say one helpful thought to the person beside them.","Children say that practice makes hard things easier.","Children say to themselves what they would say to a friend.","Children say “Can I play?” in each voice. Ask which one works best.","Children see that what we think can change how we feel and what we do.","Children show angry faces, hands and feet. Ask where they feel it first.","Children show how they feel now with thumbs up, down or sideways.","Children show the size of their feeling now, with their hands. They may pass.","Children show their battery with their arms: wide for full, close together for empty.","Children stop, think of two ideas and try one.","Children tell a grown-up about a worry, and know that some worries can wait.","Children trace the words and draw their helpers.","Children use clear, kind words to ask, to say no and to join in.","Children use slow breathing and loose muscles to settle down.","Children who do not want to draw can act it out or tell you, and you write it.","Choose a goal that matters to you.","Choose a path","Choose a recent situation that bothered you at a level of about 4 to 6. Private.","Choose a step at a level of about 3 to 5.","Choose a time of day and a reminder.","Choose an area of life that you want back.","Choose by reading level and interest, not only by age. An older student may like the 3 to 5 worksheet better.","Choose ideas that need no money, no special place and no grown-up who may be busy.","Choose one area to work on:","Choose one area. Why does it matter to you?","Choose one exact word for right now. Keep it to yourself.","Choose one five-minute thing to do before supper.","Choose one of your “no” sentences and say it under your breath.","Choose one small action. | Do it for five minutes. | Follow the plan, not the mood.","Choose one small uncertainty to allow this week.","Choose one thing to practise","Choose one thought and add “I notice the thought that…”.","Choose some activities because they fit the person you want to be.","Choose something you do every day, such as a cup of tea, the stairs or feeding the cat. For those few minutes, do only that. Notice temperature, weight, sound and smell. When the mind leaves, say to yourself “thinking”, and come back.","Choose something you value.","Choose two changes. Keep them for a week.","Choose two skills to keep in your week. Look at your plan once a month, and before stressful times such as exams, moving or a break-up.","Choose your “maybe” sentence.","Circle how you feel now. You can circle more than one.","Claims to know what others think","Clap for trying, not for being fearless.","Clarity","Clear","Clear and kind","Clear message (unit 11)","Climb a ladder","Close","Clues that Ben’s thought is true: he was not picked. Clues that it is not true: we do not know of any others, so students can say what Ben could check. A fairer thought: “I was not picked this time, and that hurts. It does not mean that nobody wants me.”","Clues that it is not true","Clues that it is true","Coach","Cognitive distortion","Cognitive restructuring","Collect beliefs about worry. Check each one together.","Collect evidence for a fairer belief every day, even small things.","Collect examples of anger that changed something for the better.","Collect options as a group. Allow silly ones, because they loosen thinking.","Collect proof. Fill in what you can.","Collect what is missing","Colour a star each day that you do it. Blank stars are fine.","Colour a star each time you do it.","Colour one star each time you practise.","Colour or tick a box each time you use a tool. You do not have to fill every box.","Colour the parts of the body where you feel a big feeling.","Come back to it in a few days for step 5.","Common traps","Compare a lapse and a relapse with an invented example.","Compare a slip and a slide, with an invented story.","Compare short-term gain with long-term cost.","Compare the signs of excitement and of fear. What makes the difference? (The interpretation.)","Compare your options.","Compare “I am useless” with “I am having the thought that I am useless.” The words are the same. Your position is different.","Compare “Thanks for everything” and an exact thank-you. How would each one feel?","Compare. Some numbers go down, some stay the same, and some may go up. All of that is useful.","Comparing people’s numbers","Comparing your real life to someone else’s best photos is not a fair contest.","Comparing yourself with someone who is worse off is not gratitude. It only adds guilt.","Connect","Cons","Constant checking","Constant checking, repeated rituals or worry that takes hours a day need a professional.","Contact with someone","Control, influence, accept","Cool down first, talk second","Cool down first, then think, then act. Leave the room with a time to return. Slow your breathing and loosen your body. In studies, calming activities reduced anger, and venting did not. When you are back at 3, decide: let it go, solve it or say it clearly.","Cool the body first. In studies, calming activities reduced anger. Venting did not. Then check the meaning. Then choose: let it go, solve the problem or speak up. Take a break before you are at 7, and say when you will come back.","Cool, check, choose","Coping Cat, for children aged 7 to 13 with anxiety: California Evidence-Based Clearinghouse for Child Welfare","Core belief","Core beliefs and self-compassion","Costs","Could a bit of alarm be useful before a game or a test?","Could wait or be smaller","Could you do it so that no one can see?","Crayons, the picture page","Credit account","Credit for me","Credit is not praise","Credit: something that I did","Credit: what I did or got through","Critic","Critic and coach","Critics often have rules: “I must always be nice.” “I should never need help.” Where did yours come from? Try a softer one: “I like to be kind, and I can say no.”","Cue","Cue: when, where, feeling, who","Curious, 2 out of 10.","Cut back, stay home","Cutting time in bed on purpose is a treatment for a clinician to guide. Shift workers, new parents and carers need their own version.","Daily evidence. What did I do that fits a kinder view of me?","Dana’s anxiety went from 8 to 4. It did not go to zero, and it did not have to.","Dana’s manager writes: “Please see me tomorrow.”","Dance or stretch to one song together.","Date","Date and step","Day","Day and time","Daylight and movement early in the day. No caffeine from early afternoon. Little alcohol, because it breaks up sleep. A buffer hour before bed. Worry time in the early evening.","Dear families,","Dear {60}, thank you for","Decide on your first step while you are fine.","Decide where your phone will sleep tonight.","Deciding not to decide is a decision too.","Deciding to change","Decision and habit plan","Decision sheet","Decisional balance","Decode your feelings","Deep beliefs change slowly. If yours are very painful, a counsellor is a good partner for this work.","Defining the problem is half of the work. Coming up with ideas and judging them are kept apart, because judging too early shuts down ideas. Reviewing is the step that most people skip. The three circles (control, influence, accept) help when a problem cannot be fixed.","Demand or boundary? Rewrite the demands as boundaries.","Demonstrate a role play yourself first, and make a mistake on purpose.","Describe","Describe one problem in concrete terms. When does it happen? What is the goal?","Describe two invented coaches after a lost game. Which team tries harder next week?","Design a two-week experiment that changes only one thing.","Design an experiment for one common prediction.","Design good steps","Detective questions","Devon’s loop could be: a low mark. Thought: “I am just stupid.” Feeling: ashamed and hopeless, 8 out of 10. Action: he stops studying. The next mark may be low too. A different thought: “I did not understand this unit yet.” Action: he asks for help.","Did I choose it?","Did it help? 0 to 10","Did it work? If not, what is next?","Did it?","Did what I feared happen? Look back in a week.","Did you give the note? What happened?","Difficult times ahead, and my plan:","Discuss setbacks with an invented example.","Discuss venting. Why does it feel as if it works?","Discuss what to do when the balanced thought feels false: make it more modest.","Discuss when and where each person will do the record.","Discuss “safe but scary” and “really unsafe”. Sort six examples.","Discuss: a trap label is a hint, not a verdict.","Discuss: what did you notice? “Nothing” and “I got more tense” are common answers.","Distance, fear","Distress: before, highest, after","Distrust","Do","Do Ben’s case together. Make sure that both columns have something in them.","Do Devon’s loop in pairs, then change the thought.","Do Jade’s case. Look for missing facts: what does Jade not know?","Do Jordan’s case in pairs. What does he know, and what is he guessing?","Do Leo’s habit together.","Do Malik’s problem. Aim for quantity first.","Do Omar’s loop in pairs.","Do Tess’s layers together.","Do about the same amount on good days and on bad ones.","Do an everyday thing slowly, and notice all of it: the taste, the sound, the smell.","Do an invented case together on the board, step by step.","Do first, feel later","Do less","Do less, see fewer people","Do not argue for change. It makes people defend the habit. For alcohol, drugs, gambling or self-harm, refer to a doctor or an addiction service, and offer to help with the first call.","Do not ask students to share core beliefs. Do not dig for causes. Check on anyone who is quiet or upset afterwards.","Do not debate. Ask. If you find yourself arguing with a participant, stop and listen.","Do not fight with sleep. Breathe slowly. Think of a place you like and look around it in your mind. If a worry comes, tell it to wait for worry time.","Do not jump to the top. Start with a step that is only a little bit scary. Do it again and again until it feels easier. Then take the next one.","Do not make a sad, grieving or hungry child find something to be thankful for. Let them pass. Never read notes aloud without asking.","Do not name traps in other people’s thoughts. “You are just mind reading” is not helpful to hear.","Do not promise to keep it secret. Do not ask for details or question whether it is true.","Do not put racism, bullying or other harm on trial. You can look at the thought about oneself, such as “It is my fault”, but never at whether it happened.","Do not run exposure for students in your class. Teach the idea. Leave the doing to the student, the family and, if needed, a professional.","Do not send a child away to calm down alone as a punishment. If a child is angry on most days, or often gets hurt or hurts others, ask the family and the counsellor what may be behind it.","Do not talk about weight, calories or “good” and “bad” food. Families decide about meals and bedtimes, and some have little choice. Keep the log private.","Do not test whether discrimination or harm was real. Work with what it made the student believe about themselves, and with what they need.","Do not treat fair anger about racism, bullying or injustice as the student’s problem. Act on the cause. If a student scares others, breaks things or gets hurt, involve the counsellor and the family.","Do one small good thing.","Do one thing together that fills people up, such as a stretch or a song.","Do or let go?","Do or wait?","Do question 1 in pairs.","Do question 1 together, and keep the coach honest.","Do question 1 together, and the rest alone.","Do question 1, and compare answers. More than one can be right.","Do the audit. Remind students about hidden costs: worrying, hiding something, caring for family.","Do the green giraffe test for 30 seconds. Count how often it came back.","Do the page in pairs. Leave question 3 private.","Do the recess problem together. Do not judge ideas in step 2.","Do the same quiet things each night, in the same order.","Do the skills check again, and compare it with the first one.","Do the slow snack or a sip of water in silence. Eyes can be open.","Do the thumbs again. Ask who changed. Some will not have changed, and that is fine.","Do the warm-up in pairs.","Do the worksheets yourself first, all of them. You will teach them better.","Do we choose every thought that pops up?","Do we choose every thought that pops up? (No.)","Does being kind to yourself mean that nothing has to change?","Does it help me to keep thinking this way?","Does loop B mean that you should always assume the best?","Does self-kindness make people lazy? What is your evidence?","Doing nothing for a long time also drains you. The aim is the middle.","Doing planned, valued things in order to lift mood","Doing two demanding things at once is mostly fast switching. It takes longer, brings more errors and leaves you drained. Try to do one thing, and finish it or stop it on purpose.","Done","Done it!","Draw Aaron’s loop. Then mark two places where he could step in.","Draw a line from each face to its word.","Draw a line from each thought to its trap.","Draw a line from “too little” to “too much”. Students mark in private where they were last week.","Draw good things from this week. Small things count.","Draw it.","Draw one thing in each box. Then do one of them today.","Draw something that helps you feel cozy.","Draw the cycle on the board with a second invented example from the group.","Draw the downward circle on the board. Ask where you could step out of it.","Draw the loop and choose two ways in.","Draw the spiral. Ask where you could turn it around.","Draw the tools that help you.","Draw the wave. Compare leaving at the peak with staying.","Draw the wave. Fear rises, stays for a bit, and comes down.","Draw the wave. Then draw what happens if you leave at the top.","Draw two lines on one graph: fear if you leave early, and fear if you stay. Discuss what the brain learns in each.","Draw your worry here. Then fold the page. The worry can stay there until it is time to talk.","Draw yourself being brave.","Drink something together in silence for two minutes. Notice temperature, taste and swallowing.","Drop or shrink","Drop your crutches bit by bit, such as staring at your phone so no one will talk to you.","Dropping an idea after one obstacle","E, M or C (enjoyment, mastery, connection)","Each child asks a partner for one small thing, and says thank you.","Each child chooses one tiny habit. Help to make it smaller.","Each child shows one tool to the group.","Each child thanks one person, with words, a wave or a picture.","Each day, write one good thing and one credit for yourself.","Each person chooses one everyday activity and one change to their surroundings.","Each person fills in their own. No one has to choose change.","Each person makes one deposit aloud, or passes.","Each person names a skill that helped and one that did not.","Each person names one activity and its time.","Each person names one thing that they will not do this week.","Each person names their first step, or passes.","Each person says one sentence to the group, or passes.","Each person says their time-out sentence.","Each student names one tool that they will keep.","Eat or drink something slowly for one minute. What did you notice?","Emotion","Emotion (exact word) and size","Emotion log","Emotion, 0 to 10","Emotions and body","Emotions and size: {110}","Emotions carry information, and they get us ready to act. When we push them away, they often come back stronger. When we name them, we have more choice.","Emotions now, 0 to 10: {100}","Emotions now: {110}","Emotions, 0 to 10","Emotions, 0 to 10, and body","End with something light. This unit can bring up strong feelings.","Energy audit","Energy budget","Energy, 0 to 10","Enjoy","Enjoy, achieve or connect?","Estimate. Do not watch the clock.","Evening","Event","Every habit has done something for you. If you list only the bad sides, the other half of you will argue back. Look at both, and then decide. “Not now” is an honest answer.","Every skill you have, from texting to free throws, was once slow and awkward. Practice changed that. When you repeat something, the brain cells that work together build stronger connections, and the skill takes less effort.","Everybody has a voice inside that comments on what they do. For many people it is harsher than anything they would ever say out loud to someone else.","Everyday effect","Everyone blows out ten pretend candles, one slow breath for each finger.","Everyone falls into traps. You are not silly if you do. When you can name the trap, it is easier to climb out.","Everyone in Canada has a duty to report a child who is, or may be, abused or neglected. In British Columbia, call **1-800-663-9122** at any time. You do not have to be certain. You must report it yourself: telling your principal is not enough. Other provinces and territories have their own numbers.","Everyone looks through a pretend magnifying glass and says: “What else could it be?”","Everyone names one thing they will practise this week.","Everyone says “After I …, I will …” and acts it out.","Everyone uses their best tool for 30 seconds.","Everyone writes down their rising time.","Everyone’s mind wanders, many times a day. You have not failed. Noticing it is the skill. Then you bring the light back.","Evidence","Evidence against","Evidence for","Evidence for the fairer belief. Add one a day.","Exact feeling","Exact prediction, and how sure I am","Example","Example goal: join the drama club","Exhaustion, illness, conflict","Expect it to take weeks or months. People differ a lot.","Expect the thought “What is the point?” Do it with the thought there.","Experience of racism, abuse or poverty is not a distorted thought. Do not let anyone, yourself included, argue you out of it.","Explain practice between sessions. Agree on what to do if someone does not get to it.","Explain the diary: one line a day, for five days.","Explain the first half of the thought record. Students need the thought in its exact words.","Explain the record. Estimates are fine.","Explain the record. It is private, and it is not a contest.","Explain why getting up helps: the bed becomes linked with sleep again.","Exposure","Express","Eye contact and speaking up mean different things in different families. A note or a message is fine too. No student has to face someone who hurts them.","Eyes can stay open. Children who need to move can walk slowly and feel their feet instead. A child who cannot hear can look for three small movements.","FRIENDS, for ages 4 to adult: an encyclopedia summary of the program","Face it in steps","Facing a safe but feared thing in planned steps","Facts","Facts against","Facts against, or missing facts","Facts for","Facts for: the chat went quiet after the joke. Missing facts: who had seen it, what time it was and what the others were doing. A balanced thought: “Nobody has answered yet. I do not know why. I can ask someone tomorrow.”","Fair warning","Fairer","Fairer thought","Family","Family and partner","Fear","Feel down","Feeling","Feeling and body","Feeling angry is never the problem. Threatening, hitting, breaking things or controlling someone is, whoever does it. If it happens to you or if you do it, reach out for help.","Feeling grumpy? Before you decide that everything is awful, check: am I hungry, tired, lonely or worn out?","Feeling, 0 to 10","Feelings and body","Feelings are messages","Feelings go up, and they come down again. Even a very big one does not stay big.","Feelings have sizes","Feelings tell you that something matters to you. No feeling is bad. Some feel good and some do not.","Fewer good moments","Fill in all four boxes. Begin with the first one.","Fill in one line each morning.","Fill in one line for today.","Fill in one row of the log from a mild event.","Fill in the budget. In pairs, look for one thing to shrink, share or drop.","Fill in the first table for today.","Fill in the four boxes. Ask for the benefits of staying the same first.","Fill in the map. What do you notice at each level, and what could you do?","Fill in the plan. Keep it light: too much sets people up to fail.","Fill in two days. Write one line for each part of the day.","Fill in yesterday.","Fill it in after getting up. Estimates are enough.","Fills it","Fills me up","Find a rule that you live by, and soften it.","Find out what the reward really is. Then keep the cue, and find a better routine that gives the same thing. If you snack because you need a break, a short walk may work. If you are hungry, it will not.","Find out what you can do on a bad day. Start there.","Find rules in question 1.","Find the hidden statement behind each question, and name the trap.","Find the real reward","Find the rule in each one, and write a fairer rule.","Find the rule: “If I do not …, then …”","Find the three parts. Every time Leo hears his sister practise, he teases her. She yells, and he laughs.","Finish one thing before you start the next.","Finish the sentence: “Next time, I could step in at…”","Finish the sentence: “What else could be true is…”","Finish the sentence: “When …, I will …”","Finish this one. Devon gets a test back with a low mark. His thought is: “I am just stupid.”","First","First and second emotions","First review date: {40}","First step","First step (this week)","First step, this week","First the feeling, then the feeling about the feeling","Fit the program to the people","Five options. Include one that seems silly.","Five steps (unit 9)","Five steps to solve a problem","Fixing the problem before you have listened","Flashlight tests","Fold a sheet of paper once and let it spring open. Fold it on the same line five more times. Ask what changed. It folds more easily each time.","Follow the plan, not the mood.","Follow two invented worries through the picture.","Food","For","For a group, for one-to-one support, or to work through alone","For example: you come home (reminder), you turn on a screen (habit) and you can relax (what you get).","For more training or support in British Columbia","For one week, collect what your filter leaves out.","For someone in deep depression, “nothing” is an honest answer. Lower the bar: “You came here.” Leave this unit out in the first weeks after a loss.","Fortune teller","Fortune telling, catastrophizing","Fortune telling, mind reading","Four approaches","Four parts to notice","Four resets","Four sentences","Free help, day and night, in Canada","Fresh air, daylight","Fri","Friday","Friend is still mad: **do** (talk to the friend)","Friends","Friends and community","Friends and relationships","From 14 to 17, you need about 8 to 10 hours. From 18 on, about 7 to 9. In the teen years the body clock runs later, and school does not. That gap is real.","From belief to rule to thought","Fuel","Fuel: “They left me out on purpose.” Under it: hurt, or fear of losing them. Another way to see it: “I do not know who planned it or who was asked.” First he could put the phone down and breathe. Later: “I saw the photo and felt left out. What happened?”","Full thought record","Fun","Fun and free time","General tips alone (dark room, no screens) rarely cure long-lasting insomnia. The stronger parts are a fixed rising time, going to bed only when sleepy, and leaving the bed when awake. In the teen years the body clock shifts later, so early school times and early bedtimes are a poor fit. Restricting time in bed on purpose is a treatment. It can be unsafe for some people and belongs with a clinician.","Get daylight in the morning, and move during the day.","Get help the same day, following your school’s or organization’s steps. In immediate danger, call 9-1-1.","Get more facts","Get moving before you feel ready","Get professional support for panic attacks, traumatic memories, obsessions and compulsions, or if you use alcohol or drugs to cope. Never use steps like these to get used to a dangerous situation or a violent person.","Get up at about the same time every day, even on weekends.","Getting started: how change happens","Getting to sleep","Give credit","Give each group one emotion family. They put ten words in order from mild to strong.","Give everyone twelve counters or paper clips. Read out an invented day. Students “pay” for each part. When do they run out?","Give groups a tricky but safe problem with a time limit. Then ask what stress did to their ideas.","Give one exact thank-you to someone in the room.","Give one situation: “Your friend posts pictures of a party you did not know about.” In pairs, find four interpretations and the feeling each brings.","Give small groups a silly problem: a moose is asleep in the doorway. List as many ideas as possible in two minutes.","Give the pros and cons for the best three. Think of now and later.","Give two headlines about the same event. Which facts does each leave out?","Give two picture choices to children who find it hard to think of ideas.","Give yourself a small “well done”.","Gives","Gives back","Go around the circle. Each child says: “I am good at…” or passes.","Go back to the agreement. Talk to the person later, in private.","Go back to “thought” and change it. Walk around again. What is different?","Go beyond “fine”, “mad” and “sad”","Go gently. If old hurts come up, you do not have to work through them alone.","Go over the help page together. Make sure that everyone knows how to use it.","Go over the red flags and where to get help.","Go over who needs professional support for this unit.","Go smaller and more exact. Not “I am grateful for my life”, but “The first sip of tea was hot.” Neutral is fine too.","Go through the first example in the table together.","Go through the patterns. Ask for everyday examples, not personal ones.","Go to bed and get up at about the same time every day.","Goal","Goals about marks, weight or looks can do harm. Steer towards actions that the student controls.","Going over the past again and again","Good","Good listening counts too","Good problem solving has two parts. One is your attitude: seeing problems as normal, and believing that effort may help. The other is the method.","Good side","Good-things hunt","Got up","Got up at","Government of British Columbia: reporting child abuse","Greeting, a check-in from 0 to 10, or pass","Ground yourself","Ground yourself = 5 things you see, 4 you touch, | 3 you hear, 2 you smell, | 1 you taste.","Grounding","Habit","Habit lab","Habits of thinking work in a similar way. If your brain has had years of practice at “I will mess this up”, that thought shows up fast. You did not choose it, but you can build another path beside it.","Hack Your Brain","Hack your habits","Had fun","Had quiet time","Hang the toolboxes where children can see them. Use them all year.","Hard days will come","Having these patterns does not mean that something is wrong with you. Everyone has them, and stress makes them louder.","Health, sleep, energy","Help Omar. He asks a question in class, and someone laughs. Fill in the loop.","Help or materials that I need","Here is the pattern that the whole program rests on.","HeretoHelp (British Columbia): information sheet about CBT","Hidden statement","Hide an object in a bag. Give three clues. Notice how the guess changes with each clue.","High-risk times in the next six months:","His behaviour protected him from being rejected. It also made sure that nobody could prove him wrong. This is why avoiding something can keep a belief alive for years.","Hitting a pillow or yelling may feel good, but it keeps your body fired up. Slowing down works better.","Hold a short mock trial about something silly: “Pineapple belongs on pizza.” Only facts are allowed. Notice how hard that is.","Hold it over a toy that is learning to skip rope. Try two thoughts: “I will never do it” and “I am getting better”.","Hold the paper bubble over your own head. Say a thought: “I wonder what is for lunch.”","Hold up the circles. Red: stop and take a breath. Yellow: think of two ideas. Green: try the best one.","Home","Homes are different. Some children share a bed or a room, or move between homes. Do not ask for details in front of the class, and never blame a child for being tired.","Hope for Wellness (Indigenous people)","Hours","Hours asleep","Hours of sleep in 24 hours (Canadian guidelines)","How","How I feel (0 to 10)","How I felt","How I felt (0 to 10)","How I felt, 0 to 10","How I talk to myself","How I treat myself","How I usually act","How I will do it","How I will remember","How I would act this week if I believed it, and what happened:","How approaching helps","How big is the biggest one?","How can I make it even smaller?","How can you tell how a friend feels? Could you be wrong?","How can your values break a tie?","How change works","How confident are you that you will do the first step, from 0 to 10? {14}","How could I use it so that no one would notice?","How could an exact word change what you do next?","How did I feel after? Circle a face.","How did it go?","How did it go? What did I learn?","How did it go? What will I change?","How did practice go? Praise the effort","How do I feel?","How do I usually react?","How do families and cultures differ in what they see as polite?","How do games and apps use cue, routine and reward?","How do gender, age and culture change how assertiveness is received?","How do news and phones feed worry?","How do notifications train us to check?","How do respect and directness go together in your culture?","How do you feel when you did not sleep well?","How do you know that a problem is not yours to solve?","How do you know when checking has become too much?","How do you tell balance from pretending?","How does it feel to hear kind words?","How does social media score on enjoyment, mastery and connection?","How does tone get lost in a text? What could you do about it?","How does your body tell you that it is hungry or tired?","How full are you today? Colour your battery.","How habits work","How important is it to me? How confident am I?","How is credit different from bragging?","How is grounding different from ignoring a problem?","How is self-compassion different from making excuses?","How is this like, and unlike, the scientific method?","How it works","How loops keep themselves going","How many of last week’s worries came true? How did I handle those?","How might one of these shortcuts protect us?","How much I believe it, 0 to 100: {16} Feeling and size: {40}","How much I believe the balanced thought: {16} The feeling now: {16}","How much I finished","How much did it bother me, 0 to 10? Before {14} Now {14}","How much do I want to change it?","How much, 1 to 5","How often did your mind wander? Where did it go?","How ready am I?","How sure am I that I will do it, 0 to 10?","How to begin","How to build a ladder","How to catch them","How to help your flashlight","How to pace","How to reach them","How to run a session","How to switch voices","How to use them","How true is each sentence for you? Circle a number. 1 is “not yet” and 5 is “yes, for sure”. This is not a test. No one gets a mark.","How well does each sentence describe you in the past two weeks? 1 is “hardly at all” and 5 is “very well”. This looks at skills, not at how “well” you are. Keep it, and compare it with the second one at the end.","How will I reward myself for trying?","How will you remember your tools in the summer?","How would you tell real danger from false alarm?","How you can help","How, exactly","Hunt for “always, never, everyone, no one” in ads and headlines.","Hurt, 7 out of 10. Tight chest.","I agree:","I am hard on myself","I approach things that I would like to avoid.","I ate lunch alone on Monday and Tuesday.","I break problems into steps.","I can","I can answer:","I can ask for help","I can ask for what I need, and say no.","I can be kind to myself when I make a mistake.","I can bring my mind back to one thing.","I can calm my body.","I can change a habit in small steps.","I can cool down before I act on anger.","I can cool down when I am angry.","I can influence","I can keep my attention on one thing.","I can learn new things","I can look for another way to see things.","I can name how I feel with an exact word.","I can notice good things, even on a bad day.","I can put a worry aside until later.","I can say exactly what I am feeling.","I can say what I need in a clear and kind way.","I can solve a problem step by step.","I can tell if I can do something about a worry.","I can try something scary in small steps.","I can weigh the evidence for and against a thought.","I cannot change","I catch my automatic thoughts.","I choose to {50} I choose not to {50}","I control","I could answer","I did it!","I did something hard","I did this well: {110}","I do","I do not feel like doing anything","I do what matters to me, even when I feel low.","I feel","I feel {60}","I feel… | when… | I would like…","I felt","I give myself credit for…","I have a way to settle that works for me.","I help","I keep avoiding it","I know that a thought is not always true.","I know when and where to get help.","I know who can help me.","I look after my sleep.","I lost something, or I miss someone","I need a page for…","I need, or would like","I notice early signs of stress in my body.","I notice feelings when they are still small.","I notice what goes well, and give myself credit.","I pace my energy and take breaks.","I saw","I see how thoughts, feelings and actions connect.","I smelled","I tasted","I think","I treat myself as I would treat a friend.","I want to get better at:","I will check in with myself again on {40}","I will do this","I will look back at this on {40}","I will try {60} on {30}","I would like {70}","Idea","Idea 1","Idea 2","If I am slipping:","If I change","If I have a bad day, first I will","If I stay the same","If a child cannot think of anything, tell them something true that you have seen them do.","If a child tells you about real unkindness, believe it and deal with it. Detective work is not for talking a child out of a real problem.","If a friend tells you","If a friend were in my place, what would I tell them?","If a good friend had been there, what might they have thought about the situation?","If a log shows hopelessness or thoughts of death, act the same day. Explain this limit before students write.","If a student is often angry, ask what is going on: hunger, tiredness, bullying, hard work or trouble at home. Anger about unfair treatment needs action from adults, not only a calm student.","If closing your eyes or watching your breath makes you uneasy, keep them open and use sounds or your feet on the floor.","If it does not go to plan","If it does not improve in two weeks","If it feels fake","If it goes wrong","If it is under 7, make the step smaller:","If it lasts for more than two weeks, I will talk to","If recording makes someone feel worse, reduce it to one word a day, or record what went all right.","If so, my next step. If not, what I will turn to","If someone is being hurt, may hurt themselves or may hurt someone else, our leader has to get help.","If someone says “Be grateful!” when you are hurting, you may answer: “I can be grateful and hurt.”","If someone tells you something serious","If the first person does not help, tell another one. Keep telling until someone does.","If the situation itself is harmful, such as abuse or unsafe work, move to safety and support, not to thoughts.","If the thought holds up","If the thought is about bullying, unfair treatment or something at home, do not look for clues against it. Listen, believe and act.","If this happens","If worry takes up hours of most days for months, talk with a doctor or a mental health professional. It can be treated.","If you are afraid of how someone will react, trust that. Assertiveness is not the right tool where there is violence. Contact a support service.","If you are lying awake","If you are under 7, make the step smaller. What might get in the way, and what will you do?","If you are worried about suicide, ask directly and calmly: “Are you thinking about killing yourself?” Asking does not put the idea in someone’s head.","If you drink heavily every day or take sedatives, do not stop suddenly by yourself. Withdrawal can be dangerous. Talk to a doctor first.","If you ever think about ending your life, tell someone now. Call or text 9-8-8 at any hour. You do not have to be sure that it is “serious enough”.","If you feel sick, shaky or panicky when you stop using something, that is more than a habit. Talk to a doctor or a counsellor. It is treatable.","If you have been awake for about 20 minutes, get up. Do something quiet in dim light, and go back when you are sleepy. That way your brain does not learn that bed is a place for being awake.","If you have chest pain, faint or have signs that are new to you, get medical advice. Do not assume it is stress.","If you have had a low mood most of the day for two weeks or more, talk to someone. It is common, and it can be treated.","If you have hurt someone, or are afraid that you might, or if someone frightens you: this page is not enough. Get help today. In danger, call 9-1-1.","If you sleep badly three or more nights a week for three months. If you snore loudly, stop breathing or have restless legs. Also before you change any medicine, or if you have bipolar disorder or epilepsy, or drive for a living.","If you stay, and you are safe, the fear goes up, and then it comes down. Your brain learns: “I can do this.”","If you think about suicide, or are worried about someone, call or text 9-8-8, day or night. In immediate danger, call 9-1-1.","If you use it all on Saturday, Sunday is hard. Do a bit, rest a bit, and do a bit more. Rest before you are empty.","If your idea does not work, you have not failed. You have learned something. Go back to step 2.","If {60} then I will {60}","If {60}, then I will {60}","If “do”: my first small step","Imagine that things are better in three months. What would someone else see me doing?","In British Columbia, the units support the mental well-being part of Physical and Health Education, kindergarten to Grade 10.","In bed","In groups, make a one-minute ad for one tool. Watch them all.","In immediate danger","In low mood, people do less, and so they have fewer rewarding moments, which deepens the low mood. Planning small, valued activities interrupts this. In studies with adults, it does about as well as full CBT for depression. The plan should be easy enough for a bad day.","In one sentence, facts only:","In one well-known study, new habits took from 18 days to more than 200 to become automatic. The average was about two months.","In order: **passive**, **aggressive**, **assertive**, **sneaky**. One possible message: “You cancelled the last three times on the same day. I felt let down. Please tell me the day before if you cannot come.”","In pairs, generate ten options for: “You have a shift, a party and an exam in the same weekend.”","In pairs, list twenty activities that cost little or nothing.","In pairs, students act out small scenes: a borrowed eraser, a place in line, a loud neighbour.","In pairs, tell about an ordinary day. The partner listens for credit and names it.","In plain words","In short","In the coming weeks we will learn some skills for everyday life. The program is called **{TITLE}**. The children will learn to","In threes, practise, with one person observing. Use invented cases.","In threes, rehearse. The observer names one thing that worked.","In threes: one speaks, one answers, one watches for facts, feeling and request. Swap.","In two minutes, groups list as many feeling words as they can. Sort them from mild to strong.","Info sheet or story, with one invented example","Informal practice","Inner coach (unit 12)","Instead of","Interests and fun","Invite someone to one planned activity.","Is Kai’s thought silly?","Is Kai’s thought silly? (No. Many people would think it. It is just not the only one.)","Is a thought always true? Try this one: “There is an elephant behind me.”","Is it all right to feel sad when a tower falls?","Is it all right to feel sad when a tower falls? (Yes.)","Is it bragging to know what you are good at?","Is it safe to have this talk alone? If I am not sure, I will ask:","Is it safe? Is it fair? What might happen?","Is it working?","Is scrolling a plus or a minus? How can you tell?","Is there another way to explain it?","Is this enough for me?","Is willpower overrated?","Is “I was angry” an explanation or an excuse?","It **is** skills education: short readings, practice pages and discussion.","It is **not** therapy, a test or a diagnosis. It does not replace a counsellor, a psychologist or a doctor.","It is **not** “think positive”. Learners look for fair and useful thoughts, not cheerful ones.","It is a set of practical skills. They have been tested in many studies, and they rest on a simple idea: thoughts, actions, feelings and body affect each other. You cannot switch off a feeling, but you can work on what you think and what you do.","It is all right if one of these does not suit you. Pick another one. You can also walk, stretch or drink some water.","It is easier to stop at 3 than at 9. Look for your first signs: hot face, tight fists, loud voice.","It is not positive thinking. It does not claim that problems are all in your head. And it does not replace help from a professional, if that is what you need.","It mattered because","It may be telling you","It pulls me away","It takes time. One try does not make a path. Ten tries might.","It uses skills that have been tested, in our own words and pages. Treat it as a teaching resource, and not as a treatment.","Join it to something you already do: “After I brush my teeth, I will pack my bag.”","Jordan sees a photo of a party. All his friends are in it, and nobody told him. He types: “Thanks a lot, fake friends.”","Joy","Judge afterwards, not before.","Jump on the spot for 30 seconds. Notice your heart. This is what “getting ready” feels like, and it is not dangerous.","Jumps to the worst case","Kai","Kai and Ruby had the same lunch. Their thoughts were different, so the rest was different too.","Keep eyes open or closed, as each student likes. Focusing on breath or body can upset some students, above all after something frightening. Offer movement or grounding.","Keep going","Keep growing","Keep lessons practical and short. Let learners choose.","Keep the class jar open all week. Read a few slips on Friday.","Keep the reminder, and put something better in the middle. You come home, you play outside for ten minutes and you relax.","Keep the room dark, cool and quiet, if that is possible.","Keep the upgrades","Keep this for a week. Do not watch the clock. A good guess is enough.","Keep your bed for sleeping, not for homework.","Keep your path open","Keeps the bad and throws out the good","Kids Help Phone","Kind","Kind voice","Kind voice = This is hard right now. | Everyone has hard days. | What do I need?","Kind words for me","Know the red flags","Know where people can get help with housing, money, law and safety in your area. Bring a current list.","Know your basics: sleep, regular meals, movement, daylight, people.","Know your early signs: less sleep, staying in, snapping at people.","Know your role","Know your triggers: exams, fights, holidays, being ill.","Labelling","Labels, all or nothing","Ladder (unit 10)","Lapse and relapse","Last","Last screen","Later that day, ask who did theirs and how they felt.","Lay the four cards on the floor in a loop. Walk around it with a story about an invented student.","Lead muscle release for ten minutes. Speak slowly.","Lead paced breathing for three minutes. Say that eyes can stay open.","Learning how a problem or a skill works","Leave a little in reserve each day.","Leave ladders for panic, trauma, staying home from school, or strong rituals to a trained professional. Never make a student face a fear in front of the class.","Leave out breath counting for students who feel dizzy, have asthma or do not like it. Do not use a calm tool as a punishment.","Leave out safety behaviours, such as rehearsing each sentence or sitting by the door, when you are ready.","Leave out weight, calories and diet talk. Students who care for family members or have a job may not be able to cut much, so look for help and not for discipline. Tiredness that goes on for weeks is a reason to see a doctor.","Leo is learning to skip rope. What could he be thinking?","Less energy, lower mood","Less joy, contact and progress","Less joy, progress and contact","Let people write first, then share in pairs. Use cards or a poll.","Let students skip it when life is very hard. A student who finds nothing good for two weeks may be depressed. Talk in private and involve the counsellor.","Level","Library book: **do** (put it in the bag tonight)","Likely trap","List at least five options. Do not judge yet.","List facts that do not fit, including the ones you tend to brush off.","List facts that support it. Would they hold up in court?","List five things you do without thinking. How did each become automatic?","List situations and rate them from 0 to 100 for distress.","List situations from a bit scary (2 or 3) to very scary (8 or 9).","List three ideas.","List yesterday. Mark each item with a minus for what it cost or a plus for what it gave, from 1 to 5.","Listen first. A student who is upset may want to be heard before looking for answers.","Listen first. Ask before you give advice.","Listen to one sound until it is gone.","Listen. Take it seriously. Do not promise to keep it secret. Stay with them, and bring in an adult or call 9-8-8 together. It is not your job to fix it alone.","Listening","Live within your energy","Load","Load before","Local help","Local help (crisis line, shelter, legal, money)","Log one moment a day. Private.","Log your own thoughts this week. Private.","Logging can feed brooding in some students. Limit it to two minutes a day, or stop.","Long out-breath","Long term: for and against","Look at all four boxes.","Look at every paper the same day. Talk quietly with any child whose worry needs a grown-up.","Look at one friend’s shoes for ten seconds. Look away and describe them.","Look at pictures of dogs","Look at the basics after a week. Look for patterns, not perfect weeks.","Look at the data after a week. Look for a link with energy.","Look at the log after a week. Talk about patterns, not about scores.","Look at the picture. Follow one invented worry down each side.","Look at your week first. What do you do now, and how does it affect you?","Look back","Look back at the goals from unit 1. What has moved, even by a point?","Look back at yesterday and today.","Look for other explanations.","Look for three small things each day. Be exact. “The bus driver waited for me” works better than “people”.","Look inside the habit","Look or turn towards the person. Let them finish. Say what you heard: “So you are upset because…”","Look out for a student who has stopped enjoying almost everything for two weeks or more. Tell the family and the school counsellor.","Loop A","Loop A felt true. It also helped to make itself come true.","Loop B","Loosen a core belief","Low mood","Low mood and anxiety filter what you see. Mistakes, dangers and losses come through. What went right does not. After a while the filter feels like the truth.","Low mood and energy","Low mood and stress work like dark glasses. Mistakes stand out, and what went well fades. You do not have to argue with the glasses. You can collect the missing data.","Low mood filters out what goes well. Writing it down gives the learner facts to set against the filter. A review of 27 studies found that gratitude exercises have only a small effect on low mood and anxiety, so present this as an extra. Credit for effort fits well with units 5 and 12.","Low mood takes away energy, interest and hope. It is natural to pull back. But pulling back takes away the things that keep a mood up: enjoyment, progress and people.","MYRIAD study of mindfulness lessons in schools, 2022","Mad","Make a class list of free things to do. Sort them into the three kinds.","Make a happy face. Children copy it and name it. Do the same with sad, angry, scared and calm.","Make a list of free things to do near your school.","Make a plan that survives","Make it easy to begin: put the guitar on the bed.","Make it easy to start","Make it last","Make it so small that you cannot say no: one song, one page, one block.","Make it tiny: one page, one minute.","Make it work","Make room. “Take your time. Would you like to stay, or go out with me?” Check in afterwards.","Make sure that every student leaves with the name of one adult and the help page.","Make two deposits a day. They must be true, and they can be small.","Make vague examples exact.","Makes it a disaster","Makes it all about you","Making it huge","Many of us believe that worry keeps us safe, or shows that we care. Ask: “Has worry prevented something, or was it the action I took?”","Many of us learned either to give in or to push back hard. Assertiveness is the middle: honest and respectful.","Many students mix up thoughts and feelings. A feeling is often one word. A thought is a sentence.","Map a loop","Map what keeps it going","Map your loop","Mark I for important and C for confident. What would raise the lower one by one point?","Math: **do** (ask for help)","Maybe it is","Meals and water","Meals, even small ones","Meals, sleep, movement, daylight, medicine as prescribed and some contact. When things get hard, these go first, and they matter most.","Mean voice","Meaning","Meaning I gave it","Meaning is often the strongest part, and the only one you can check right away.","Mia’s tower fell down. Look at what happened next.","Middle step","Milder","Mind in Bexley (UK): handbooks for a depression group and a worry group","Mind reader","Mind reading, predicting the worst","Mindfulness","Minds wander","Mine:","Minus or plus","Minutes","Mirror writing: students write a word backwards ten times and time the first and last. What changed?","Missing a day is fine. No prizes for the most stars. For a child who sucks a thumb or bites nails, do not make it the class example.","Missing data","Mistakes","Mix them: A, 1, B, 2, C, 3… up to J, 10.","Mix three kinds of action","Mixed feelings about change are normal. When an adult argues for change, the learner tends to argue against it. Ask about both sides and listen. In one study of 96 people, a daily habit became automatic after 66 days on average, and the range was very wide. A single missed day made little difference.","Mixing is nearly always slower, because the brain switches each time.","Model one line of the record with an invented day.","Mon","Monday","Monthly check on the {14} of each month.","Mood after","Mood and action log","Mood before","Mood, 0 to 10","Morning","Most adults need 7 to 9 hours. After 65, it is about 7 to 8. A few bad nights are normal. Trouble starts when we try too hard: early to bed, long mornings, naps and clock watching teach the body to lie awake.","Most likely case","Most of us have a habit that helps in the short run and costs us in the long run: putting things off, scrolling, shopping, snapping, drinking. Knowing that it is bad for you is rarely enough.","Most pages have no right or wrong answers. These notes help with the practice examples.","Most pages have no right or wrong answers. These parts do, or have answers that are likely.","Most pages have no right or wrong answers. These parts have answers that are likely. Accept others if the student can explain them.","Move","Move the toy up. It stays on each step until it feels ready.","Move your body during the day.","Moved","Movement","Movement, daylight","Much of what we do and think runs on habit. Habits form through repetition: connections in the brain that are used together become stronger. This goes on at every age. It is slower than advertising suggests, and it is real.","Music or something else:","Music, the picture page","Must do","My anger map","My anger meter","My attention traps, and what I will change.","My average number of hours: {20}","My balance at the end of the week. What had my filter left out?","My balanced thought:","My base for the week. Tick what you managed. Even one tick is a start.","My battery","My battery log","My bedtime helper","My beliefs that make it hard (“If I say no, I am selfish”), and a fairer belief:","My best options","My body is on alert","My brave ladder","My brave steps","My case (private)","My change","My choice, and the first step:","My cool-down that works at school, and one that works at home:","My cycle","My doctor or clinic","My early signs of tension:","My early signs:","My early warning signs:","My effort, my words, my schedule","My everyday activity for this week:","My feelings check","My good-things list","My jar of good things","My kind sentence, to use when things go wrong:","My kind voice","My ladder","My ladder. Choose something that is safe but a bit scary. Write how scary each step is, from 0 to 10.","My limits. How do I notice that I am going over them?","My list of current problems. Mark one that is important and can be changed.","My log.","My mind goes around and around","My new habit","My own idea:","My own log. Choose small or medium events. Private.","My own worries. This part is private.","My people","My people.","My personal manual","My plan","My plan for hard days","My plan for staying well","My plan for the coming week:","My plan.","My plan. If I notice {60}, then I will {60}","My plan. Predict your mood, and check it afterwards.","My plan. When {60}, I will {60}","My practice log","My practice plan","My prediction","My problem","My quiet hour. What will I do, and in what order?","My record this week. Private.","My record. Take one minute a day. This page is private.","My sign: {120}","My signals.","My signs","My sleep week","My spotlight","My steps, from easier to harder. Rate each from 0 to 10.","My steps. Put the easiest at the bottom, with a distress rating from 0 to 100.","My steps. Put the easiest at the bottom. Rate each one from 0 to 10.","My strict rule","My supports (people, services, phone numbers):","My swap or my new habit. When {60}, I will {60}","My thought record, part one. Catch three this week. Private.","My three best tools:","My time-out agreement. Tell the people you live with about it.","My time-out plan: my sign, my words, where I go, when I come back.","My toolbox","My top two resets:","My traffic light plan","My turn","My turn. Think of a small thing that happened this week. This part is private.","My two-week experiment.","My usual triggers:","My wind-down plan for the last 45 minutes:","My worry","My worry list. Write it down now, and think about it later. Private.","My worry sorter","My worry time will be at {24} for {14} minutes.","My worry time: {30} Place: {40} For {14} minutes","My worry time: {30} for {16} minutes, in this place: {40}","My zones. How do I notice each one?","Nadia may feel hurt or sad about the work she lost. First she could walk away and breathe out slowly. Later she could say: “I feel sad when my things get broken. I would like you to ask before you touch them.”","Nadia’s brother broke her model. She yelled: “You wreck everything!” What might be under her anger?","Nail biting, hair pulling or tics are not a choice in the usual way. Do not use them as class examples. A family can ask a doctor.","Name","Name one change to your surroundings, such as a charger in the kitchen.","Name one skill that you would teach to a younger student.","Name one thing that you will do before you press “send”.","Name one thing that you will do smaller this week.","Name one thing that you will leave out.","Name one thing you can do while a worry waits.","Name some moments: you are cross, you are worried about tomorrow, you lost a game. Which tool would you try first?","Name the feeling, and give it a number.","Name the first step and the day.","Name the first step and the time you will take it.","Name the limits of the model. Poverty, racism and violence are not thinking errors.","Name the spot where you would step in.","Name the style: passive, aggressive, sneaky or assertive.","Name the trap, hold a trial (units 6 and 7)","Name the trap. Some have more than one right answer.","Names a feeling","Naming a trap makes a little space between you and the thought. “I am having the thought that nobody will come” is not the same as “Nobody will come”.","Naps (minutes)","Negative filter","Never asks for help","Never asks for help. Rule: “I must cope alone.” Fairer: “I can do a lot, and I can ask.”","Never let students label each other’s traps. It turns a tool into a put-down.","Never mind one missed day. Try not to miss two.","New chest pain, trouble breathing or fainting should be checked by a doctor. In an emergency, call 9-1-1.","New evidence","New feeling","New skill","New thought","Next","Next step, or an experiment to test it:","Night","Nina thinks: “I will never learn the times tables.”","No emotion is wrong. What you do with it is a separate question.","No middle ground","No one has to close their eyes or hold their breath. If breathing feels odd to a child, use rag doll, a slow walk or a drink of water.","No one sat beside her at lunch.","No one sat beside him at lunch.","No trust.","No weight, calorie or diet talk. For some students the load is a job, care for family or money. Look for practical help and extra time. Long-lasting exhaustion needs a doctor.","Nobody talks","Not a cover-up","Not every problem is yours to fix","Not so good side","Note the pros and cons, now and later, for you and for others.","Notes","Notes on the worksheets, adults","Notice","Notice and name","Notice safety behaviours: always sitting by the exit, only going with someone, carrying items “just in case”. Reduce them gradually.","Notice the good stuff","Now","Now draw.","Now give Omar a different thought. What changes?","Now you try","Number the pictures from 1 to 4. What do you do first?","Offer a follow-up session in one to three months. Give extra support to anyone who is not doing better.","Offer a private talk to every student at the end, so that no one stands out for having one.","Offer large print and reading aloud. Do not ask anyone to read aloud without checking first.","Offer time to write or record a thank-you. Sending it is a choice.","Officials, doctors","Older","Omar’s loop could be: he asks a question and someone laughs. Thought: “They are laughing at me.” Feeling: embarrassed, 7 out of 10. What he does: he does not ask again. A different thought, such as “Maybe they are laughing about something else”, brings a smaller feeling, and he may ask again.","On a good day you do everything. The next day you are flat. A steadier way is to do some, rest and do some more. Stop while you still have a little left.","One bad night is not a disaster. You will be tired, and then you will likely sleep better the next night.","One change","One change at a time, very small to begin with.","One change you could test:","One exact word for how you feel now. You can keep it private.","One goal: specific, measurable, realistic, with a date.","One kind sentence to yourself, silently.","One minute of listening to the room.","One minute of silence, or of listening to sounds.","One minute of your best reset.","One minute with nothing to do. What did your mind do?","One ordinary thing that I did with full attention:","One person speaks at a time.","One person talks all the time","One skill in each unit, with a short reading and a practice page.","One slip is information. What was the cue?","One small action (unit 5)","One small thing that I will add or change:","One task that I did from start to finish without switching. How was it?","One text, two loops","One that I want to do again:","One thing I noticed","One thing I will change this week:","One thing I will do next:","One thing at a time","One thing that I will drop, one that I will ask for help with:","One thing that would make it one point better","One thought keeps hitting me","One word for how you are leaving today.","One “should” that I will question:","One-week mood record","Only the negative counts","Open a case","Open questions that help a person find an answer","Option","Options.","Order","Other answers can be right if the student can explain them.","Other explanations","Other ways to see it","Our group agreement","Over time","Overloaded students may need less, not more. Plan rest on purpose. Refer students with a low mood that lasts.","Overwork, putting things off","Pace yourself","Pacing","Pacing means steady amounts with planned rest. It is used with low mood, pain and long illness. Some illnesses, such as chronic fatigue syndrome, get worse after effort, and increasing activity can harm. Follow the care team.","Pairs: “What would you like to be a little different?” Share only what you choose to.","Paper, pencils, the two pages","Papers from 2023 to 2026 on possible harm from school programs, and replies to them","Part","Part of you wants to change, and part of you does not. That is normal. Listen to both before you decide.","Participants analyze their anger in layers, and prepare a time-out agreement.","Participants apply a six-step method to one real problem.","Participants catch automatic thoughts and recognize their usual patterns.","Participants compare their energy with their demands, and plan a week within their limits.","Participants complete a full thought record and write a balanced thought they can believe.","Participants decide if and when to have the conversation.","Participants define their own problem. Help them to make it concrete.","Participants find one rigid rule, write a more flexible one and test it.","Participants keep a sleep diary and change two habits for two weeks.","Participants map one situation and find what keeps it going.","Participants map their own.","Participants plan small activities of three kinds and compare mood before and after.","Participants plan their own. The lowest step should feel possible this week.","Participants practise bringing attention back in an everyday activity.","Participants practise two or three settling skills and choose one for daily use.","Participants prepare and rehearse one assertive conversation.","Participants record emotion, body, urge and action, and look for patterns.","Participants record good moments and credit, and compare them with their usual filter.","Participants review their progress and write a plan for staying well.","Participants set a goal. Use the confidence question.","Participants tell productive from unproductive worry, and set up worry time.","Participants understand avoidance and plan graded steps.","Participants understand the approach, set one goal and choose a first step.","Participants weigh up one change, and plan a replacement for one habit.","Participants work alone or in pairs. They decide what to share.","Participants work alone. Sharing is optional.","Partner or family","Pass it around. Children say any thought they like, or pass.","Passive","Passive-aggressive","Pat a calm dog while its owner holds it","Pattern","Patterns that may fit","Paying attention to now, on purpose, without judging","Peel back the layers. Tess snaps at her dad after he asks about her exam.","People","People I can talk to when I need help:","People do not know what you need.","People get hurt or angry.","People get hurt or stay away.","People know what you need.","People on my team:","People who can help me:","People who can tell their emotions apart often find it easier to choose what to do. Compare: “I feel bad” and “I feel ashamed about what I said, and nervous about seeing her”.","People who find writing hard can use voice notes, or tick patterns from the list.","People who help me","People with trauma, breathing problems, pain or pregnancy may need changes. Give choices, and do not press anyone.","Phone away","Phone near","Pick one change for tonight.","Pick ten minutes in the day, such as after school. When a worry comes at another time, write it down and say: “I will think about you later.” At worry time, read your list. You may find that some worries have already gone.","Pick your project","Plan a swap. Check after one week and after three.","Plan ahead.","Plan breaks before you need them.","Plan first steps, with dates.","Plan for a setback now","Plan for obstacles, such as weather, money, childcare and pain.","Plan one short review a month from now. Let the student decide who gets a copy of the plan.","Plan one small experiment with uncertainty.","Plan practice","Plan the quiet activity in advance: a lamp, a blanket, a puzzle.","Plan the review.","Plan the week. Share ideas that cost nothing.","Plan three for this week. Write how you felt before and after, from 0 (awful) to 10 (great).","Plan three small actions, one of each kind.","Plan tomorrow so that the budget balances.","Plan tomorrow. Cut, shrink, share or move one thing.","Planned activity is one of the best-tested ways to lift a low mood. You act on a plan and not on how you feel.","Planning the steps","Play","Play a quick game. Describe a moment, and students run to the name of the tool that they would use.","Play one conflict three ways: passive, aggressive, assertive.","Play robot and rag doll. Squeeze every muscle for a count of three, then flop.","Please stop.","Please talk to a doctor or a mental health professional if","Pocket cards","Point to the card where you would find it easiest to make a change.","Practice between sessions matters more than the session.","Practice between sessions. This is where most of the change comes from.","Practice log","Practice options","Practise a short no, repeated calmly.","Practise awareness for three minutes, eyes open or closed.","Practise cooling down for two minutes, with slow out-breaths and loose jaw and hands.","Practise credit. It must be true, and it must be something that you did.","Practise daily when you are fairly calm. Then use the skill in hard moments to help you stay and act. You do not have to feel calm before you do something that matters.","Practise for two minutes: listen, notice the wandering, come back.","Practise once a day when you are calm. A skill you have never practised is hard to find in a panic.","Practise one quiet thing: three slow breaths while the toy “sleeps”.","Practise one reset at the start of each class this week.","Practise one sentence for saying no or asking for more time.","Practise one skill a day for a week. Rate your tension from 0 to 10.","Practise savouring with something ordinary, such as a song or the sun.","Practise saying no. Three sentences that fit me:","Practise the cool-down steps at level 1, so that they are ready at level 7.","Practise the cool-down together: ten slow out-breaths and loose hands.","Practise the three tools while everyone is calm. Let the group vote for a favourite.","Practise when everyone is already calm. That makes it easier to use later.","Practise when you are calm. Then it will be there when you need it.","Practise with an invented case: rent is going up by $150 a month.","Practise writing a thought in its exact words, and changing questions to statements.","Practise “Please stop” with a flat hand and a steady voice.","Praise is about being great. Credit is about what you did. If you would notice it in a friend, it counts for you too.","Praise trying, not only success.","Predicted","Prediction","Predicts the worst as a fact","Prepare","Prepare a conversation","Prepare a real conversation. Private.","Prepare the talk","Problem solving","Problem solving under pressure","Problem-solving worksheet","Programs and handbooks compared","Progress is not a straight line. Most people have setbacks. What matters is how soon you notice, and what you do then.","Proof of one of them, from this month:","Pros","Protect the base","Proud","Psychoeducation","Pull back","Puppet one says: “I am no good at this!” It feels sad and walks away. Puppet two says: “Oops! I can build it again.” It feels better and tries again.","Put Ravi’s steps in order. He is scared of dogs. Write 1 for the easiest.","Put Ravi’s steps in order. Talk about what a step in between could be.","Put a star on the idea that is safe and fair.","Put a time in the week when everyone colours a star.","Put away what pulls at you. Out of sight works best.","Put everything away. Look out of the window for one minute.","Put most of your time into those who want more help, in small groups or one-to-one, with a counsellor.","Put something that gives you energy on the list, not only duties.","Put the first step in your calendar.","Put the thought on trial","Put the three circles on the wall and use them when a real problem comes up.","Put your energy in the first two columns. For the third, look at how to take care of yourself while it is hard.","Put your finger on the star. Trace the square. Breathe in, then out.","Put your phone to bed outside your room.","Put “seen, no answer” on the board. Collect ten thoughts that a person might have. Next to each, write the feeling it brings.","Puts the phone down and plays a game.","Putting a feeling into exact words can make it a little easier to handle, and it points to what is needed. The 0 to 10 scale makes change visible. Some people find it hard to identify feelings (this is called alexithymia). It is not a lack of effort.","Question","Questions","Questions for the court","Quiet","Rain on my birthday: **wait** (making an indoor plan is a “do”)","Raise it a little at a time.","Rate each area from 0 (very poor) to 10 (very good).","Rate how ready you feel for your first step.","Rate how things are for you now. 0 is awful and 10 is great.","Rate importance and confidence. Work on the lower one.","Rate your mood after. Your prediction is often too low.","Reach out if","Read Dana’s example. Ask for other possible meanings of the message.","Read Nina’s case. Ask why “I am great at the times tables” would not be a good answer. She would not believe it.","Read a mistake aloud: a girl spills paint on her picture. What would you say to her?","Read a short scene. Students write the first thought that comes. Compare. Same scene, different thoughts.","Read a short scene: “You wave, and your neighbour does not wave back.” Collect thoughts and feelings.","Read a story. Put up a hand when a character falls into a trap.","Read about Aaron. Where is the trap? What did he learn from the party?","Read about Kai and Ruby. Ask what each might do the next day. That is how a loop repeats.","Read out small events, such as “Someone took your crayon”. Children crouch for calm and stand taller for angrier.","Read the example. Why is “I have loads of friends!” a weak answer?","Read the four tools. Ask which one suits which kind of person.","Read the kind words again. This time children put a hand on their own heart and say them to themselves.","Read the page. Act out a feeling with the body only. Others guess, and check whether they were right.","Read the page. Add class ideas for things that fill people up and cost nothing.","Read the page. Ask for a habit that someone has changed in the past. What helped?","Read the page. Ask for exceptions, such as music with homework. How could you test it?","Read the page. Ask what makes a path grow over.","Read the page. Ask which thinking habits people practise without meaning to.","Read the page. Build an invented case in layers. Remove one layer at a time. What happens to the number?","Read the page. Collect rules that people their age live by. Which are helpful?","Read the page. Collect signs for each zone.","Read the page. Collect tiny good things on the board.","Read the page. Compare a day on automatic pilot and a day with some attention.","Read the page. Compare people: the same activity can cost one person and fill another.","Read the page. Compare “why” and “how” questions with an invented example.","Read the page. Discuss credit and praise.","Read the page. Discuss “It is not positive thinking.”","Read the page. Discuss “What is underneath?” with an invented character who slams a door.","Read the page. Discuss “small effect”. Why is it honest to say so?","Read the page. Do the four boxes with an invented person who puts off opening mail.","Read the page. Find first and second emotions in a scene from a novel you are studying.","Read the page. Find rules in proverbs and sayings from different cultures.","Read the page. Find the reminder, the habit and the result in the example.","Read the page. Find the zones in an invented week.","Read the page. Look at the picture. Which feelings could hide under anger?","Read the page. Map a harmless example, such as checking a phone in line.","Read the page. Map one public example, such as opening an app when bored.","Read the page. Rank the habits by effect and by difficulty.","Read the page. Sort thoughts on the board: fuel or water?","Read the page. Stress that the alarm is uncomfortable but not dangerous.","Read the page. Take an invented case, such as a friend who is late again. Vary the load and the meaning. What happens to the number?","Read the page. Talk about the flashlight.","Read the page. Talk about “both are true”.","Read the page. Trace belief, rule and thought for a character in a novel.","Read the page. Vote on which idea is the easiest and which is the hardest.","Read the page. What is a safety behaviour? Which are harmless?","Read the page. Which apps pull the hardest? What tricks do they use?","Read the page. Which ideas are possible in real homes?","Read the page. Why is mastery on the list, and not only fun?","Read the page. Work through one invented example with all four parts.","Read the same request in four styles. Students name each one.","Read the script. Practise with work, group projects and roommates.","Read the steps. Rewrite three complaints as problems.","Read the steps. Show how to turn a complaint into a clear problem.","Read the styles. Ask what each one protects.","Read the three kind steps. Try them with an invented problem.","Read the traps. In groups, make a new example for each. Use invented people only.","Read the traps. Students act out each one in a dramatic voice.","Read the two loops. Ask how loop A made itself come true.","Read thoughts aloud. Students call out the trap. Some fit more than one.","Read your emotions","Read your kind sentence to yourself, silently, two times.","Read your last answer in your coach’s voice.","Read your school’s or organization’s steps for safety concerns. Fill in the help page with local names and numbers.","Read your week again. What would you have forgotten?","Read “Your brain can learn” together. Ask what the path in the grass stands for.","Ready for sleep","Real threats, such as debt, eviction or illness, need practical help first. Have local contacts at hand.","Reassurance seeking","Rebuild your week","Record of my steps.","Record two or three times. Private.","Red, orange, yellow and blue crayons, the picture page","Red, yellow and green circles, one ball, the picture page","Relapse prevention","Relaxation record","Relief","Remind them that a thought can be true. Then it is a problem to solve, and that comes in unit 9.","Reminder","Reminder: he hears his sister practise. Habit: he teases her. What he gets: a laugh and attention. Instead he could ask her to play a silly song, or play a game with someone.","Repeat in different places, with different people.","Repeat the main point before you answer: “You were worried when I came home late. Is that right?”","Repeat the skills check, and compare.","Repeat your point calmly: “I understand, and my answer is still no.”","Repeated thoughts often rest on rules (“I must please everyone”) and beliefs (“I am not good enough”). These change slowly, through new experience more than through argument. In studies, people who treat themselves kindly tend to have less anxiety and low mood, and still try again after they fail.","Repeated use strengthens the connections between nerve cells. This is well supported. Do not promise too much, though: a worksheet does not “rewire the brain” in a week, and pictures of “fear centres” and “thinking centres” are too simple. A goal works better when it is small, exact and chosen by the learner. An “if, then” plan helps because the decision has already been made.","Replace “I should” with “I choose to” or “I choose not to”. What do you notice?","Resentment, exhaustion","Reset","Reset lab","Reset your body","Rest is also an activity. Plan it, and then it does not turn into guilt.","Rest or bedtime as planned","Result","Result after two weeks:","Review after a week.","Review date: {30} Result:","Review of 154 studies on calming and arousing activities for anger, 2024","Review of 27 studies on gratitude exercises, 2020","Review on {30}. What worked? What is next?","Review part one of the record.","Review practice from last time. Praise effort, not results.","Review practice.","Review predictions against results.","Review relaxation practice.","Review the activity plans. What was better than expected?","Review the conversations. Praise attempts.","Review the cycles from last time.","Review the mood records in pairs. Share patterns, not details.","Review the new rules from last time.","Review the nine traps. Groups find examples in fiction, ads or public debate.","Review the problem-solving plans.","Review the step plans.","Review the thought records.","Review worry time. Move the worries marked “can act” into this unit.","Review, on {30}. What happened, and what is next?","Reward","Rewrite it with a different thought. Keep the same low mark.","Rewrite three vague goals as a class. A good one says what, how often and when.","Rewrite weak goals. Use the confidence rule: under 7 means smaller.","Rewrites a message eight times","Rewrites a message eight times. Rule: “I must not sound stupid.” Fairer: “Clear is good enough.”","Ring the bell. Children listen until the sound is gone, and then raise a hand.","Robot and rag doll","Robot, rag doll","Robot, rag doll = Squeeze your muscles. | Count to 5. | Let go and feel floppy.","Routine","Ruby","Rule","Rules for every session","Rules you did not write","Rules, core beliefs and self-compassion","Rumination","Run an experiment. If you predict that people will laugh when you ask a question, ask one, and count.","Run on the spot for 45 seconds. List what you feel. Compare the list with how nerves feel. The signs are almost the same.","Run the lab. Students may sit out any reset.","Rushed, irritable, no breaks","SUDS","Sad","Sad, 8 out of 10","Sadness","Safe and fair?","Safety and privacy","Safety behaviour","Safety behaviours that I can reduce:","Sam and Ada both want the red ball.","Same event, two loops","Sat","Saturday","Savour one moment on purpose. Describe it so that a stranger could feel it.","Say it clearly","Say it clearly = I feel… | when… | I would like…","Say it straight","Say one of your “no” sentences aloud, all together.","Say one problem that needs a grown-up, and one that does not.","Say one sentence in three ways: too soft, too hard, clear and kind. Students name each one.","Say one sign of your own that tells you to slow down.","Say that a detective does not guess. A detective looks for clues.","Say the letters A to J. Then count from 1 to 10.","Say the problem in one sentence.","Say this at the start","Say together, with actions: “I think (touch head), I feel (touch heart), I do (wave hands).”","Say your time-out sentence to a partner.","Say “Hello, trap” to the one you know best, quietly in your head.","Say “I am angry”","Say: “A hammer is good for a nail, but not for a screw. You need different tools at different times.”","Say: “All feelings are allowed. Not everything we do with them is allowed.”","Say: “Brave does not mean you are not scared. It means you try a small step while you are a bit scared.”","Say: “Did your spotlight wander? That is what minds do. Just bring it back.”","Say: “Everyone gets angry. The feeling is allowed. Hitting, breaking and mean words are not.”","Say: “Everyone has worries. A worry is your brain saying: what if?”","Say: “Everyone makes mistakes. That is how we learn.”","Say: “Hello, trap. I see you.”","Say: “I am glad you told me. It is not your fault. I will help you to get support.”","Say: “If you say stop and it does not stop, tell a grown-up. That is not tattling.”","Say: “People run low too. Then small things feel big.”","Say: “Sometimes we wait to feel good before we play. But often we play first, and the good feeling comes after.”","Say: “When we do the same things each night, our body learns that sleep is coming.”","Say: “You can put yourself in the jar too.” Give an example: “I waited for my turn.”","Say: “Your brain works a little like that. When you do something again and again, it gets easier.”","Saying no","Saying “calm down”, “it is not so bad” or “others have it worse”","Says a kind word to self","Says yes to everything","Says yes to everything. Rule: “If I say no, people will leave.” Fairer: “People who care about me can hear a no.”","Scared","Schedule it: what, when, where, with whom.","School counsellor, doctor or clinic","School or work","School work","Score the best three options. Do short term and long term agree?","Score, 0 to 10","Scrolling can be rest. But check your number before and after. Did it really help?","Second step","Seconds","See 5. Touch 4. | Hear 3. Smell 2. | Taste 1.","See a doctor if you sleep badly at least three nights a week for three months, snore loudly or stop breathing, or cannot stay awake in the day.","See the whole picture","Sees only perfect or useless","Self-compassion","Send a copy home with the letter for families, so that everyone can use the same words.","Sends “whatever” and blocks her.","Sentence","Set a date for a short review in four to six weeks.","Set a rising time. It should fit weekends too.","Set a time, not a mood. Try five minutes.","Set a timer for ten minutes. Then take a short break.","Set tomorrow’s wake-up time.","Set up the experiment as homework. Talk about what makes a test fair.","Set up the log.","Set up worry time. Agree on what to do when it feels silly.","Set worry time. Expect the objection “I cannot just switch it off”. It is a delay, not a ban.","Settle","Settle = Breathe in for 4, out for 6. | Go on for two minutes. | Then deal with the problem.","Settle your body, steady your attention","Shake the worry out of your hands and feet. Then play a game.","Shame and guilt","Share a cue that you will use, not the habit.","Share one tool that you will keep.","Share or delay","Share the results. Accept results that do not fit.","She got four wrong on Friday.","She knows the 2s, 5s and 10s. In September, she knew only the 2s.","Shift work, small children at home and noise limit what is possible. Find the one habit that fits.","Shine the flashlight on one thing at a time. Say: “This is how attention works. It lights up one thing.”","Short term and long term, for me and for others? What can I live with?","Short term and long term:","Short term: for and against","Should school start later? What is the evidence?","Show a page with nine correct sums and one wrong. What did everyone see first?","Show a picture that can be seen in two ways, or half of a picture. Ask what it is. Brains guess!","Show a picture that can be seen in two ways. Your brain picked one without asking you.","Show a toy with an empty battery. Ask: “Is it a bad toy? No. It needs a charge.”","Show how a filter works: count everything red in the room for 20 seconds. Then ask what was green.","Show small, middle and big with your hands. Name an invented event, such as a broken crayon. Children show how big the feeling might be. Point out that people are different.","Show that people differ. A party fills one person and empties another.","Show the jar. Put in a slip about something small: “The sun was on my desk.”","Show three voices with a toy: a mouse voice (too quiet), a lion voice (too loud) and a people voice (clear and kind).","Shrink it","Signs","Signs that I am having a hard time:","Sitting still with your thoughts can be hard after a frightening experience. Offer listening, drawing or walking. Phones may be someone’s link to safety or a medical device, so do not take them away.","Situation","Situation (who, where, when)","Situation:","Situation: a party. Thought: “People find me boring.” Emotions: anxious, tense. Behaviour: stays by the wall, looks at his phone. Nobody talks to him, and the belief grows stronger. He could step in at the behaviour (ask one person a question) or at the thought (“I do not know that yet”).","Situation: facts only","Size","Skill","Skills","Skills check","Skills fade if you do not use them. Setbacks will come too. A slip is one bad day. A slide is when you let that day decide the rest.","Skills fade without use. A setback is likely, and it helps to say so in advance. A good plan names early signs, a first step and people to turn to. A short review after one to three months helps people to keep going.","Skills like these can help with everyday stress, worry and low mood. If you find it hard to work, to care for yourself or to get through the day, or if you are thinking about suicide, please get professional help as well. The help page lists where to begin.","Skip drinks with caffeine, such as cola and energy drinks.","Skip it with students in fresh grief or crisis. If nothing brings any pleasure for two weeks, that is a sign of depression. Involve the counsellor.","Sleep","Sleep and energy","Sleep detective","Sleep diary","Sleep helps you to remember, to concentrate and to keep your cool. Most people from 5 to 13 need 9 to 11 hours. From 14 to 17, it is 8 to 10 hours. In the teen years your body clock shifts later, so falling asleep early gets harder. You are not lazy.","Sleep helps your brain","Sleep is a superpower that costs nothing","Sleep log and experiment","Sleep, energy and daily rhythm","Sleep, energy, health","Slept well","Slow breath","Slow breath = Breathe in for 4. | Breathe out for 6. | Do it five times.","Slow breaths","Slow down, go back to units 4 and 5, and involve the counsellor.","Small habits that I use to feel safe, and could drop:","Small step","Small uncertainty I will allow","So a thinking habit such as “I will only embarrass myself” can become automatic, in the same way as typing or driving. It can also be changed by repeating something else. Expect weeks, not hours.","Socratic questions","Solve it","Solve it on paper","Solve the problem step by step.","Solve the solvable","Solving other people’s problems and leaving your own","Solving problems","Some children do not have enough food or sleep, and it is not their choice. Do not ask about it in front of others. Offer a snack or a rest quietly, and tell the person at school who can help.","Some children do not notice body feelings, or read faces easily. That is fine. Give them the words and the pictures, and do not test them.","Some effort, some rest","Some illnesses, such as chronic fatigue syndrome and long COVID, can get worse after effort. Do not urge these people to do more. They follow their care team’s advice. Do not comment on weight or diet.","Some painful thoughts are accurate. Then the next question is: “What do I need, and who can help?”","Some students cannot find a word or a body sign. “I don’t know yet” is a good answer. Offer the word list.","Some students cannot find anything good to say. Give them something true that you have seen. Watch for a student who often says they hate themselves, and pass it on.","Some students carry adult burdens, such as care, work or money. Help them to find real support, not only better planning.","Some students have no quiet place, or have jobs to do at home. Look for one thing they can change. Tell the family if a student is very tired for weeks.","Some students may recognize their own relationship in the red flags. Stay near after class, and know your school’s steps.","Some thoughts are accurate, some are partly true and some are far off. Emotion alone does not tell you which. Look at the evidence.","Some weeks will feel harder. That is not a sign of failure.","Some worries are about real safety, money or family. These need support, not worry time.","Someone I trust","Someone I would like to thank, and for what exactly:","Someone cries","Someone crosses a line","Someone else","Someone feels worse","Someone jokes or mocks","Someone who checks your phone, cuts you off from friends, threatens you or pressures you into sex is not having “a communication problem”. That is not your fault. Get help from someone you trust.","Someone who made a difference, and what I want to tell them:","Something I am good at","Something I am proud of from these lessons:","Something I am still learning","Something I can do now","Something I kept trying","Something I learned to do that was hard at first:","Something fun","Something good","Something good, exactly","Something happens. In a split second your brain says what it means. That thought sets off feelings, body signals and actions. What you do then shapes what happens next.","Something happens. You have a thought about it. The thought brings a feeling. The feeling changes what your body does and how you act. What you do can start the loop again.","Something hard","Something kind I did","Something might go wrong","Something pleasant","Something that helps someone","Something that matters to me, and an activity that fits it:","Something that moves my body","Something with a friend","Sometimes a problem is too big for one person. Then it is brave and smart to ask for help.","Sometimes the facts say: yes, this is a real problem. Then do not argue with it. Go to unit 9 and solve it, or get help.","Somewhere else","Sort facts from thoughts: “He walked past me” and “He snubbed me”.","Sort feeling words from mild to strong in small groups.","Sort it.","Sort some fears: safe but scary (a speech, the dark, a new club) and really unsafe (thin ice, a stranger’s car).","Sort the five worries. Talk about the ones that could be both.","Sort the parts of that problem into control, influence and accept.","Sort these worries. Write **do** if there is something you can do. Write **wait** if there is not.","Sort your worries. Private.","Sounds like","Sources, and where to learn more","Space to stand, the picture page","Speak up","Speak up = These are the facts. | I feel… | I would like…","Speak up without blowing up","Speaking up can be risky for some students. Being safe comes first. Do not have a student confront someone who has harmed them.","Spend it wisely","Spot the trap","Squeeze and let go","Squeeze your muscles. | Count to 5. | Let go and feel floppy.","Stand across the street from a dog on a leash","Start at a level you can manage on a bad day.","Start at the bottom. Take one small step at a time.","Start low. Repeat a step until it gets easier or a bit boring.","Start small","Start small = Choose one small action. | Do it for five minutes. | Follow the plan, not the mood.","Start the account with today’s two deposits.","Start the audit from memory with yesterday evening.","Start the log in class with this morning.","Start tiny, and tie it to something you already do.","Start with","Start with the emotion. When it rises, ask: “What was going through my mind just then?” Write the words down as they came. If it was a picture, describe it.","Start with where you are now, not where you used to be.","State your first step and when you will take it.","Stay calm, and listen. Find a private place, but do not leave the person alone.","Stay for ten more seconds with something pleasant. The mind lets go of it faster than it lets go of trouble.","Stay until you have learned something, not just until you feel calm.","Stay well","Staying away from something because it brings fear","Staying the same","Steady amounts of activity, with rest planned in","Steady energy, slow growth","Steady progress","Steer away from goals about weight. Use actions that are in the student’s control.","Step","Step and date","Step by step","Step plan","Still important at worry time?","Stop and breathe. | Think of two ideas. | Try the safe and fair one.","Stop avoiding, step by step","Stop, think, try","Stop, think, try = Stop and breathe. | Think of two ideas. | Try the safe and fair one.","Strengths that are not about marks or looks. Tick yours, and add two.","Stress makes problems look like one solid wall. This method takes out one brick at a time.","Stress narrows your thinking. You see one way out, or none. A set of steps opens it up again.","Stretch, drink some water and check your number again.","Strict demands on you or others","Stronger","Strongest habits first","Students analyze anger as load, trigger and meaning, and write a time-out plan.","Students begin the week. Offer time for a letter that may or may not be sent.","Students break a safe but scary goal into small steps and learn from each try.","Students catch automatic thoughts in exact words and recognize patterns.","Students catch quick thoughts and name eight common thinking traps.","Students choose a habit that they do not mind writing about.","Students choose a small problem of their own.","Students choose a tiny habit. Test it: could you do it on a bad day?","Students choose one skill for a week.","Students choose their best tools and write a plan for hard days.","Students choose their best tools and write a plan for setbacks.","Students choose their own small problem and make a plan.","Students choose what pulls them away, and make a plan.","Students collect good moments and credit as missing data, and know the limits of the practice.","Students compare four styles and build an assertive message.","Students complete a full thought record and design a simple experiment.","Students complete one alone, on a thought at a level of 3 to 5.","Students complete question 1, then start the log.","Students complete the rest alone.","Students complete the rest in private.","Students decorate their kind sentence and keep it in their desk.","Students define a problem, compare options and test one.","Students define a problem, sort what they control, and compare options over time.","Students do the check on their own.","Students do their own case, on a small thought.","Students do their own on a small event. They do not hand it in.","Students explain habit change in accurate terms and set a goal with a first step that they trust.","Students explain how avoiding keeps fear going, and design a graded approach.","Students explain how avoiding things feeds fear, and break one goal into steps.","Students explain how practice builds skills, and set one small, clear goal.","Students explain that practice changes what the brain can do, and choose one small thing to practise.","Students explain the body’s alarm and test four ways to settle it.","Students fill in part 1 and today’s column.","Students fill in the map. Offer a private place to write.","Students fill in the plan. It is private. They may share the step, but not the reason.","Students fill in the project page. It stays private.","Students fill in the signals on their own.","Students find out that switching costs time, and practise bringing attention back.","Students guess how much they will enjoy a two-minute activity, such as a quick doodle. Do it. Compare. Our guesses are often too low.","Students keep a sleep record and plan a quiet hour.","Students keep the log for a week.","Students link activity and mood in their own data, and schedule three to five activities.","Students list what they did today without deciding.","Students look for clues on both sides and write a fair thought.","Students look through their pages and choose three tools.","Students make a plan for one real moment.","Students map a habit, weigh up a change and plan one small swap.","Students map an event into thought, feeling and action, and see how a new thought changes the rest.","Students map events as loops and find the points where they can step in.","Students map how thoughts and behaviour keep a problem going.","Students map one small event on their own.","Students map their own situation. Remind them to pick a small one.","Students may start a private ladder. Doing the steps is their choice and is not for marks.","Students may start their own plan. It is private and is not marked.","Students measure how often they switch, and practise focus and awareness.","Students name feelings with exact words, rate them from 0 to 10 and notice body signs.","Students name the parts of a habit and build one small habit of their own.","Students notice early signs of anger, look under it and plan how to cool down.","Students notice good moments and their own efforts without denying what is hard.","Students notice how they talk to themselves and practise a kinder voice.","Students notice quick thoughts and name common thinking traps.","Students notice self-criticism and practise an honest, kinder voice.","Students notice small good things, thank someone exactly and give themselves credit.","Students notice what uses and restores their energy, and plan one small change.","Students plan small activities and find out how each one changes their mood.","Students plan their quiet hour.","Students plan three actions and look back after a week.","Students plan three for the week. The plan says what and when.","Students predict their enjoyment of a five-minute walk. Walk. Compare.","Students prepare an assertive message and tell a boundary from a demand.","Students rate each skill: useful, not for me, or want to practise more.","Students recognize three energy zones and change three things in their week.","Students say what they need in a clear and kind way, and listen to the answer.","Students see the link between action and mood in their own records, and plan three small actions.","Students see the link between beliefs, rules and thoughts, and practise self-compassion.","Students see where their energy goes and plan a day that balances.","Students separate emotions, urges and actions, and find patterns.","Students separate the signal of anger from the action, and prepare a cool-down plan.","Students set a private goal.","Students set a worry time and test it for a week.","Students sort worries into “do” and “wait”, and use a set time for worry.","Students start the hunt and write one note.","Students tell useful worry from stuck worry, and try a set worry time.","Students tell worry from problem solving, and test delay and uncertainty.","Students test the cost of switching, and practise returning their attention.","Students test two changes for another week.","Students try four ways to settle the body and choose the one that suits them.","Students understand the stress response and practise a settling skill for a week.","Students use a week of data to choose two changes to their sleep.","Students use exact words for feelings, know their own early signs and look for patterns.","Students use five steps to solve an everyday problem.","Students use their own sleep data to design a two-week experiment.","Students weigh the evidence for a thought and write a balanced one that they believe.","Students weigh up a change and design one habit plan based on its cue and reward.","Students who want to can make their own ladder. No one has to show it or do it at school.","Students who write slowly can tick a box and tell you the rest.","Students work alone on a small thought.","Students work on their own decision.","Students write a number for now on a slip. No name is needed.","Students write a plan with early signs, actions and contacts.","Students write their favourite tools in the toolbox and fill in the plan.","Students write their name with the other hand, five times. Compare the first and the fifth.","Students write their own message. They decide if they will use it.","Students write their own message. Using it is their choice.","Students write their own. Say before you start that you will not collect these.","Students write their plan. Agree on a quiet signal for leaving the room.","Students write today’s line and one credit.","Studies find that gratitude exercises have a small effect on mood. They are a helpful extra, and not a treatment. They should never be used to talk someone out of pain, anger or a fair complaint.","Study of how habits form in daily life (96 people), 2010","Style","Subjective units of distress: a rating of how upset you are","Sun","Sunday","Swallowing anger is not the answer either. Unspoken anger tends to come out as sarcasm, withdrawal or a headache.","Swap, do not just stop","Take a break: “I need twenty minutes. Then I will come back.”","Take a private poll: how many hours last night? Show the answers without names. Find the mean and the range.","Take a small brave step.","Take back your attention","Take every idea without judging it. Then ask of each one: “Is it safe? Is it fair?”","Take off the dark glasses","Take one compliment today and say only “thank you”.","Take one thought. Say it, then say it with “I notice the thought that…” in front. What changes?","Take one “why” and turn it into a “how”.","Take talk about self-hate, not eating or self-harm seriously, and follow your school’s steps the same day.","Take the best, or the least bad.","Takes","Taking on several problems at once","Talk about quiet things and wide-awake things. Children stand up for wide-awake and sit down for quiet. Screens are wide-awake.","Talk about “when the thought is true”. Give examples where action or help is the right answer.","Talk privately with anyone whose plan involves trauma, panic or safety. Slow down, or refer.","Talk with a counsellor or clinician before a person takes part if they:","Teach muscle release. Leave out any sore or injured part.","Teach paced breathing. Try it for three minutes, eyes open or closed.","Teach skills. Do not spend long on lists of symptoms.","Teach the 0 to 10 scale with invented events: your team loses; your pet is sick; it is pizza day. Different numbers are all right.","Teach the four parts. Practise with small, invented conflicts.","Teach the frame “I feel, when, I would like”.","Teach the slow breath. The out-breath is longer. No one has to close their eyes.","Teach the word “yet”. Say: “I can’t do it.” Children answer: “Yet!”","Teach “if, then” plans. They help because the decision is already made.","Teach “turn questions into statements”.","Teaching tips","Tell a grown-up you trust if","Tell a partner about something brave you have already done.","Tell a partner about your two thoughts.","Tell a partner one thing that you saw them do well.","Tell a partner your small step, or show a thumbs up if you have one.","Tell a partner your “After I …, I will …” sentence.","Tell a short story about a child who could not zip a coat in fall, and could by spring. Ask what happened in between.","Tell about a child who always lost a mitten. After taking off the coat, the child put both mittens in the sleeve. After a while it happened by itself.","Tell about a child who worries that it may rain on Saturday. Can he do something? No. He can let it wait and go and play.","Tell about a toy that is scared of the big slide. It feels better when it walks away. Ask: “Will the slide be easier tomorrow?”","Tell about an invented child who worries that her boots are lost. Can she do something? Yes: she can look, and she can ask.","Tell families what you will teach. There is a letter in this guide.","Tell someone what they did and what it meant. It is good for both of you.","Tell the children before they draw that you will look at the papers. Follow your school’s rules at once if a child may not be safe.","Tell the story of Zoe. Ask for other reasons why the friend did not wave. Write or draw every idea.","Tell your principal or manager, and your school counsellor. Agree on who does what if someone needs help.","Tense and release","Tension after","Tension before","Term","Tess shows anger. Under it there may be fear about the mark, or shame. She may need time, comfort or help with studying.","Test","Test each step.","Test it. If you scroll at midnight, is it for fun, company, or so that tomorrow does not start? Try a different routine each night, and see which one takes the craving away.","Test the calm tools","Test the claims: which ones about the brain have you seen online? How would you check them?","Test the rule: hand something in that is good, not perfect.","Test your predictions.","Test your thoughts","Test.","Testing a thought does not mean proving yourself wrong. It means getting an accurate picture, and then acting on it.","Text or tell someone one thing you plan to do with them.","Thank","That is not fair!","The big four","The bus: **useful** (set an alarm)","The change that I am considering:","The change that I am thinking about:","The child chooses the step. Never push, trick or surprise a child. Leave out real dangers. Pass on big fears to the family and the school counsellor.","The closing in the plan, then something light","The cue starts it: a time, a place, a feeling or a person. The routine is what you do. The reward is what you get: rest, fun, company or relief.","The cycle","The duty to report","The end of the program is the start of using the skills on your own. Ups and downs are part of it.","The first sign I notice","The five versions","The five-minute rule: do it for five minutes. Then you may stop. Most of the time you will want to go on.","The full model, with thought records, planned experiments and more detail","The habit up close.","The idea behind the program","The learner looks at the evidence on both sides and writes a thought that fits all of it. The aim is accuracy and usefulness. A small drop, from 8 to 6, is a good result. When thinking it over leads nowhere, a small real-life test often teaches more. If the thought turns out to be true, move on to solving the problem or finding support.","The listener says back what they heard before they answer.","The loop","The loop model","The loop that runs in the background","The message has facts, a feeling and a clear request. Role play is worth the embarrassment, because people learn by doing. Views of directness differ between families and cultures. Clear and respectful can look very different from one to another.","The message it sends","The message was neutral. The meaning Dana gave it was not. Her actions made sense, and they also kept the anxiety going.","The model describes how a problem keeps going, not who is to blame for it. Some situations are unfair or harmful, and those need to change.","The model is not “it is all in your head”. Unfair events are real. Say so.","The model says that the meaning we give to an event shapes how we feel and act, and that our actions can keep the problem going. It does not say that events do not matter. It explains how a problem continues, and not always how it began. The arrows run in both directions: tiredness and pain also shape thoughts.","The more exact the word, the easier it is to know what you need. “Left out” points to something different than “tired”.","The myth of multitasking","The pages are written and drawn for this program. No text or worksheet was copied. These sources were used to choose the topics and to check facts, in December 2026.","The past, other people’s choices, the weather","The patterns that I meet most often:","The picture page, a soft toy","The problem in concrete terms, and my goal:","The problem in one sentence:","The problem, in facts:","The problem: “I promised to help a friend at the same time as the final.” Options could be to help before or after the game, find someone else to help, ask the friend to change the day, or tell the team that he will be late or away.","The reset I will use","The right time and place:","The rule behind it","The same, with experiments and records to keep for a week","The shape of a session","The situation itself","The skills that helped me most, and how I will keep them up:","The stress response is normal and fades on its own. Slow breathing with a long out-breath slows the heart a little. Muscle release teaches the difference between tense and loose. Mindfulness means paying attention to the present on purpose, without judging. None of these is needed in order to do something hard. If a learner uses a calming skill to escape every uncomfortable feeling, it can keep fear going.","The stress response speeds up your heart and breathing and tightens your muscles. It is meant for short emergencies. When it stays on for weeks, you feel tired, tense and irritable.","The student chooses every step. Do not plan ladders for fears that come from something bad that happened, or that keep a student out of school. Pass those on to the counsellor.","The thought","The thought that will try to stop me is:","The thought, word for word","The tool I like best: {80}","The tool that I used","The tool that worked best for me:","The toy has fallen. Children say kind things to it. Write them down.","The trap","The trap I fall into most:","The trial","The two pages","The two pages, a story or a comic","The two pages, a timer","The two pages, a timer, space to move","The two pages, a watch or timer, a small snack that is safe for everyone","The two pages, ads or posts with extreme words (chosen by you)","The two pages, all earlier pages","The two pages, coloured pencils","The two pages, comfortable chairs","The two pages, extra copies of the record","The two pages, four large cards: happened, thought, felt, did","The two pages, name tags, group agreement","The two pages, small cards","The two pages, small cards for thank-you notes","The two pages, tea or water, a timer","The two pages, the first page of each participant, the help page","The two pages, tissues","The two skills I will keep in my week, and when:","The unit that helped before","The wrong career: **stuck** for today","Their likely answer, and my reply:","Then","Then you have a problem, a loss or an injustice, not a thinking error. Problem solving, support and self-compassion are the right tools.","There are four common ways to deal with conflict.","There are three ways to say what you want.","There is a real problem","There is a way out. Do one small thing, even if you do not feel like it. The feeling often comes after.","These are the facts. | I feel… | I would like…","These lessons are not therapy. If you are worried about your child, please talk with us, with your doctor or with the school counsellor. If you would rather that your child does not take part, let us know.","These often began as a sensible answer to an earlier situation. The question is whether they still serve you.","These pages can be one part of looking after yourself. Sometimes more is needed, and it is available.","These skills help you to stay in a situation. They are not a way to get rid of every uncomfortable feeling. If you believe “I can only cope if I breathe”, the skill has become a crutch.","They are the core skills of **cognitive behavioural therapy** (CBT), a widely studied form of talking therapy. The name appears only in these instructor pages. The learner pages speak of skills, tools and practice.","They get help early.","They keep two or three skills in everyday life.","They might say","They notice early signs, and act on them.","They plan for difficult times.","They stay in contact with people.","Things I am good at","Things I enjoy","Things I used to enjoy. What would a small version look like?","Things that help","Things that help me feel good","Things that often make it hard for me:","Things that often make me angry:","Things that pull my attention back to now:","Think about something you do without trying, such as tying a shoe or riding a bike. Once, it was hard. Then you practised.","Think of energy as money. You get a certain amount each day. School, sports, chores, friends and worry all cost something. If you spend more than you have, you borrow from tomorrow.","Think of yourself as a scientist, and of these pages as experiments. An experiment that does not work still tells you something.","Think, feel, do","Thinking can be practised too","Thinking traps","Thinks of two ideas","Third step","This fills me up","This helps a little, not a lot. It is an extra beside the other skills. It is no answer to grief, abuse or poverty, and nobody should tell you to be grateful for those.","This is for situations that are objectively safe. For panic, trauma or obsessive fears, work with a trained professional.","This is for things that are safe. Fear of a real danger is doing its job.","This is hard right now. | Everyone has hard days. | What do I need?","This is hard. | Other people struggle too. | What would help right now?","This is my week. Write in one or two small activities a day, and mark them E, A or C (enjoyment, accomplishment, closeness).","This is not about blame. It is about finding the spot where a small change has the most effect.","This is not “just be positive”. Your problems are real, and so are the good moments. Looking for good things helps a bit with mood. It does not fix unfairness, and it is not a treatment for depression.","This makes me tired","This means treating yourself as you would treat a good friend: notice that it hurts, remember that all people struggle, and be kind. In studies, it goes along with less worry and low mood, and it does not make people lazy.","This program itself has not been tested in a study","This unit can stir up old pain. Do not explore childhood in the group. Check in with people before they leave.","This unit is not a program for partner violence. Do not bring couples together over it. If there is violence or fear at home, plan for safety and refer. New or sudden anger can have a medical cause, so suggest a check-up.","This week. What costs me energy? What gives it back?","Those who are ready write a plan. Those who are not write what would have to be different.","Thought","Thought bubbles","Thought detective","Thought detective = What do I know? | What am I guessing? | What else could be true?","Thought log","Thought record","Thought record, complete","Thought record, part one","Thoughts","Thoughts and pictures in my mind","Thoughts pass through the mind all day. Most leave no trace. Some hit hard, and we take them for facts.","Thoughts that keep you awake","Thoughts, actions, emotions and body affect each other. When you are stressed, low or anxious, they can lock into a pattern that keeps itself going. You will learn to see the pattern, and then to change the two parts you can work on most directly: what you think and what you do.","Three circles","Three ingredients","Three kind steps","Three kinds of things that help","Three layers","Three parts: notice that this is hard; remember that you are not the only one; treat yourself with kindness. It is not self-pity, and it does not lower your standards.","Three practices","Three questions","Three short ways to say no that sound like me:","Three slow breaths together before the next activity.","Three things that I did well this year, big or small:","Three ways to do it","Three ways to notice","Three zones","Thu","Thursday","Tick the basics for a week. Keep it to yourself if you like.","Tick today’s base. Keep the list simple.","Tick what you did. This is not a contest.","Time","Time a task done straight and then mixed, such as naming months and counting by sevens. Work out the cost in per cent.","Time the class: spell a long word aloud and then count down from 20. Then mix the two, one letter and one number. Compare.","Time yourself. Ask a partner to help.","Times my mind left","Tips","Tired and ill more often, more mistakes","Tired and tense at the meeting. The manager wanted to ask her to train someone.","To bed","To bed at","To change a habit","To start a habit","Together","Too little","Too much","Tool","Tools","Trace the path. The more you walk on it, the easier it gets.","Trace the square on the page together, three times around.","Trace the square slowly. Breathe in on one side and out on the next.","Trace the words. Then practise them with a partner.","Track it for a week","Track one evening. Note each time you switch.","Tracking makes some students feel worse. They can stop, or record only good and neutral moments.","Train it","Trap","Trap hunt. This week, write down two traps you hear. They can be in a story, a show or your own head.","Trap spotter","Treat each skill as an experiment. Predict, try, record, decide.","Tries a small brave step","Trigger","Try a tool yourself, and say so: “I am going to take three slow breaths.”","Try a two-minute worry time, and then do something active.","Try adding: “I notice the thought that…” You are the one who notices. You are not the thought.","Try another one: it rains at recess. What could each puppet think?","Try another one: someone bumps into you in the hall. Was it on purpose? What are the clues?","Try each reset for two minutes. Rate your tension from 0 to 10.","Try each tool for one minute. Students write their numbers.","Try it","Try not to think of a green giraffe. See? Pushing a thought away brings it back. Try these instead.","Try one minute of full attention to a sound. Discuss wandering minds.","Try the letter test together. Compare the times.","Try this","Trying new things","Trying to push a thought away tends to bring it back. Putting it off to a set time is easier. Many people believe that worry protects them. Because most of what they worry about does not happen, worry seems to have worked. Learning to live with small uncertainties weakens the habit.","Tue","Tuesday","Turn a big wish into a small step. “Be calmer” becomes “take three slow breaths when I line up”.","Turn demands into boundaries.","Turn down the alarm","Turn it into a small goal. Say what you will do, how often and when.","Turn one “why” question into a “how” question.","Turn questions into statements. “What if I fail?” hides “I will fail, and I will not cope.”","Turn screens off about an hour before bed, and leave them outside the bedroom if you can.","Turn the critic into a coach. Stay honest.","Turn vague lines into exact ones: “my friends”, “school was fine”, “I am good at art”.","Turning attention inward can bring up distress, above all after trauma. Give a choice each time, and offer movement.","Turns one act into a whole person","Two events, two sets of feelings. You can have more than one at once.","Two habits to change, for two weeks:","Two kinds of practice","Two minutes a day are enough. Choose the strongest moment.","Two minutes of your chosen skill.","Two people can meet the same event and react very differently. The thought makes the difference. “They did it on purpose” is fuel. “Maybe they did not see me” is not. Being hungry, tired or already stressed is fuel too.","Two projects: **useful** (plan the first hour)","Two puppets or toys, blocks, the picture page","Two sheets of paper, crayons, the picture page","Two skills that I want to keep working on:","Two tasks that both need thinking are done by switching, which costs time and accuracy. Mindfulness here means noticing on purpose and coming back. It can feel unpleasant, and for a few people it brings up distress. Give a choice and an outside focus.","Two tasks that both need thinking do not run side by side. The brain switches. Each switch costs time and accuracy, and the cost grows with harder tasks. At a desk, that is annoying. While driving, it can kill.","Two toys, the picture page, pencils","Two weeks of practice. Choose one skill and stay with it for at least a week.","Two-sided week","Under your quick thoughts lie deeper beliefs about yourself, other people and the world: “I am not good enough.” “People leave.” They often form early, and they made some sense at the time. They act like tinted glasses: what fits comes through, and the rest is filtered out.","Unit","Unit 1 Learning, unit 12 Self-kindness","Unit 1. How learning changes the brain, and goals","Unit 10 Brave steps","Unit 10. Facing fears in steps","Unit 10. My brave ladder","Unit 11 Speak up","Unit 11. Assertive communication","Unit 11. Clear and kind","Unit 11. Prepare the talk","Unit 11. Say it straight","Unit 11. What a clear request sounds like","Unit 12","Unit 12 Self-kindness","Unit 12. Beliefs, rules and self-kindness","Unit 12. New evidence","Unit 12. Rules","Unit 13 Sleep","Unit 13. Sleep","Unit 14 Anger","Unit 14. Anger","Unit 14. Anger under the lens","Unit 14. My anger map","Unit 15 Attention","Unit 15. Attention","Unit 15. Flashlight tests","Unit 16 Energy","Unit 16. Energy","Unit 17 Habits","Unit 17. Build a habit","Unit 17. Habits and change","Unit 18 Noticing the good","Unit 18. Noticing the good","Unit 19 Keep going","Unit 19. Keeping it up","Unit 2 Feelings","Unit 2. Emotion log","Unit 2. Feelings","Unit 3 The loop","Unit 3. Map a loop","Unit 3. Map what keeps it going","Unit 3. Map your loop","Unit 3. The loop","Unit 4 Calm","Unit 4. Settling the body","Unit 5","Unit 5 Action","Unit 5. Action before mood","Unit 6 Traps","Unit 6. Catching thoughts","Unit 6. Spot the trap","Unit 6. Thought log","Unit 6. Thought record, part one: the warm-up","Unit 6. Trap spotter","Unit 7","Unit 7. Open a case","Unit 7. Testing thoughts","Unit 7. The trial","Unit 8 Worry","Unit 8. My worry sorter","Unit 8. Worry","Unit 8. Worry workshop","Unit 9 Problems","Unit 9. Solve it on paper","Unit 9. Solving problems","Unit 9. The rent case","Units","Units 11 and 13, and see a doctor if it lasts","Units 12, 13 and 18, and tell the counsellor","Units 13 and 16","Units 4 and 11","Units 4 and 7","Units 4, 10, 12, 14 and 17 can stir up strong feelings. Read the cautions in those plans. Teach unit 10 as an idea. Do not make anyone face a fear in class.","Units 6 and 10","Units 6 and 12","Units 6 and 7","Units 6 and 7 belong together, and unit 3 comes before both.","Units 7 and 11","Units 7 and 8","Units 9 and 17","Units that need extra care","Up","Urge","Use a reset to get steady enough to think, and then deal with the problem. If you use it to escape every time, the alarm never learns that it was wrong.","Use a shift in mood as your signal.","Use real toys, not only words. Keep to things that happen at school, not at home.","Use the five-minute rule. After five minutes, you may stop.","Use the picture for two worries.","Use the picture with two invented worries.","Use the skills check before and after. It asks about skills, not symptoms, and it is not for marks. Also ask: “What did you use this week?” If someone gets worse, or stays the same after four to six weeks, talk about more support.","Use with care","Useful or stuck?","Useful or stuck? If it is useful, write a first step.","Useful questions","Uses a calm tool","Uses it up","Using a skill as a punishment or a reward","Using the senses to come back to the present","Vague","Venting feels like it lets the pressure out. In studies, activities that calm the body lowered anger. Letting off steam did not.","Version","Very angry","Volcano: **wait**","Vote: true or false? “You can catch up on all lost sleep on Saturday.” “Alcohol helps you to sleep well.” (Both are false.)","Walk away","Walk past the room. Say hi to someone who goes. Watch one meeting. Go with a friend. Read one line aloud.","Warm-up. Which patterns might fit? More than one is possible.","Was I in the plus or in the minus at the end?","Watch a video of a puppy","Watch during play and lessons. Write a date when you see the skill. It is not a test, and children do not need to see it.","Watch for violence at home or in a relationship, on either side. Assertive talk is not the answer there. Safety is. Involve the counsellor.","Watch how people do, and be ready to stop or change.","Watch out!","Watch the habit.","Watching sleep too closely can make worriers sleep worse. They can skip the record and just try one change.","Water","Waved and moved over.","Way","Ways in","Ways to use it","We agree on these things so that everyone can feel safe here.","We begin on: {50} Questions? {60}","We listen. We do not laugh at anyone, or give advice that was not asked for.","We spend much of the day on automatic pilot: driving, washing up, eating, with the mind somewhere else. That is where worry and brooding grow. Attention can be brought back, again and again.","We start and end on time.","We talk about ourselves, not about people who are not here.","We use stories about invented people. No child has to talk about private things. Personal pages belong to the child. If we are worried about a child’s safety, we have to act on it, and we tell the children this too.","Wed","Wednesday","Weekly activity plan","Weigh it and plan it","Weigh it up","Weigh it up.","Weigh it up. There is a reason why every habit is still there.","Weigh it: what does it give me, and what does it cost?","Weigh the evidence","Weighing the good and bad sides of changing and of not changing","Welcome everyone. Agree on how the group will work, above all on privacy and its limits.","What","What I am asking for","What I am proud of:","What I can ask them for","What I can do","What I can do first, next and after that:","What I conclude","What I did","What I expect","What I fear","What I felt like doing","What I gain at once","What I get","What I get, and what it costs","What I got from it","What I have learned about how my mind works:","What I learned","What I notice in my body","What I noticed","What I noticed that I usually miss:","What I predict","What I said in Grade 4: **stuck**","What I see: a record for the teacher","What I thought","What I was afraid would happen","What I was doing","What I will change around me, and who will know about it:","What I will change at home, and who can support me:","What I will do","What I will do now, or how I will test it:","What I will leave open","What I will move away","What I will say to myself the next time I mess up:","What I will say: {100}","What I would tell a friend","What a kind and wise friend would write to me:","What a person might feel (find three exact words)","What am I only guessing?","What anger is telling you","What are ten options? What would someone I admire do?","What are the facts against it?","What are the facts that support it? (Facts only. A feeling is not evidence.)","What are the facts, for and against? | What would I tell a friend? | What is most likely?","What brings me here now?","What builds it","What can I control? What can I influence? What must I live with for now? Spend your energy in that order.","What can I do with a worry?","What can be smaller, later or shared?","What can you do if someone will not listen?","What can you do if you forget one day?","What can you do on a rainy day with no money?","What can you do that costs nothing?","What changed, and what did not?","What changed? Adjust, or try the next option.","What changed? What did I learn?","What clue would help us know?","What costs you energy that others do not see?","What could I do? List at least three. Silly ones count!","What could Leo do instead that would also be fun?","What could Zoe do now? Draw it.","What could a class do to help each other?","What could get in the way, and what will you do about it?","What could get in the way? What will I do then?","What could he do in the first ten minutes? What could he write later?","What could she do first? What could she say later?","What could they do? Draw two ideas.","What could you do when you must go on with a low battery?","What could you say to yourself on a step?","What counts as rest, and what only looks like rest?","What decisions have you made without being certain?","What did happen","What did my actions give me in the short term?","What did you gain from this behaviour in the short term?","What did you give up last, and what did you give up first?","What did you learn about saying no when you were a child?","What did you notice on the days with high numbers?","What did your family do with anger, or with sadness?","What difference does an exact word make?","What do I avoid? What do I miss because of it?","What do I believe worry does for me? What is the evidence?","What do I feel like doing?","What do I know for sure?","What do I know? | What am I guessing? | What else could be true?","What do I notice when I read the week again?","What do I notice?","What do I usually say to myself when I do something well? What would be fairer?","What do the data suggest?","What do the results show? What else could explain the difference?","What do they cost me in the long term?","What do we get out of worrying? What does it cost?","What do you do if a grown-up is busy?","What do you do on the day after a bad night? Does it help the next night?","What do you do to get your mind back?","What do you do with anger that has no solution?","What do you fear about not sleeping?","What do you hope for, and what are you unsure about?","What do you like to do when you are sad?","What do you miss while you are on automatic pilot?","What do you need? Circle it.","What does it cost me to keep believing this?","What does it cost you in the long term?","What does the word “crutch” mean here? When is one all right?","What does this model leave out?","What does this model not explain?","What does “clear and kind” look like in your family or culture?","What else could be true?","What else could be true? Draw it.","What else could explain this?","What exactly is the problem?","What exactly is wrong? Who, what, when, where? What would “solved” look like?","What exactly would I do?","What facing it teaches","What fills you up that costs nothing?","What follows","What follows from this","What goes together with a good day?","What goes with better nights?","What got in the way? What will I change?","What happened","What happened (facts only)","What happened just before?","What happened next","What happened, and the thought:","What happened? Keep it, change it or try the next one.","What happens","What happens next","What has avoiding cost you?","What has changed since I began? Look at your first page.","What has changed the most?","What has helped you through hard times before?","What has not changing cost you in the past year?","What have you stopped being afraid of? How did it happen?","What he does now","What he gets","What helped me learn it?","What helped me to practise? What got in the way?","What helps","What helps me return to balance","What helps you be brave?","What helps you feel cozy?","What helps you to listen?","What helps you to notice a thought as a thought?","What if I do not understand the math?","What if I forget my library book?","What if I panic on the plane?","What if a step is too big?","What if a step is too big? (Make a smaller one.)","What if a volcano erupts far away?","What if it rains on my birthday?","What if my friend is still mad at me?","What if the first idea does not work?","What if the first tool does not work?","What if the friend really is cross? What could Zoe do then?","What if they do not like me?","What if they say no when you ask to play?","What is hard to say in a text but easier face to face? And the other way around?","What is in each unit","What is missing from my week?","What is most likely? How would I cope if the worst happened?","What is something kind you did this week?","What is something that adults still have to practise?","What is the difference between a problem and a worry?","What is the difference between a reset and running away?","What is the difference between a value and a goal?","What is the difference between a wish and a goal?","What is the difference between anger and aggression?","What is the difference between being lazy and being empty?","What is the difference between feeling angry and acting mean?","What is the difference between relaxing and avoiding?","What is the difference between resting and being bored?","What is the exact word? How strong, from 0 to 10?","What is the first sign that you are getting angry?","What is the first step? What do I need?","What it can and cannot do","What it costs later","What it costs me","What it does","What it gives me","What it is not","What it is, and what it is not","What it looks like at 3 out of 10","What it often leads to","What it says about me","What it sounds like","What just went through my mind? | “I notice the thought that…” | Is it a trap?","What keeps apps so hard to put down?","What keeps people well","What keeps problems going","What makes a clue a good clue?","What makes an option good now but bad later?","What makes it hard for children to get enough sleep?","What makes it hard to accept credit?","What makes it hard to ask for help?","What makes it hard to ask for help? What makes it easier?","What makes people drop a skill that worked?","What makes someone defend a habit that they want to lose?","What makes something evidence?","What makes your anger smaller?","What matters","What may be under it","What may be under the anger","What might happen","What might stop me, and what then?","What might they say? What will I answer?","What must be done today, and what only feels that way?","What our leader has to pass on","What pattern do you see (time, place, people, sleep, food)?","What patterns do I see: times, places, people, sleep, food, alcohol?","What pulled me away","What pulls me away","What pulls my attention away when I work? What will I do about it?","What really happened","What reminders are already in your day?","What sets them off?","What she may need","What shows","What small thing made you smile?","What speaks for it? What speaks against it?","What stands out? What do I want?","What starts it? What does it give you: rest, comfort, company, escape? Keep the cue, and look for another routine that meets the same need.","What support would you want your school to offer?","What surprised you?","What takes energy, and what gives it?","What the research says","What they did","What this has to do with feelings","What this program is","What to do","What to do with a worry","What to expect","What uses up my energy? What fills it?","What was different on days with practice, if anything?","What was going on","What was happening","What was hard before and is easy now?","What was hard for you when you were little?","What was said","What was the quietest sound?","What was under it","What was under the anger?","What was under the anger? What did I need?","What we hear here stays here.","What went well? What was hard? Which skill did I use? Which one have I dropped? What do I want to do in the next month?","What went with higher numbers? What went with lower ones?","What will I do first, and when?","What will fill me up again?","What will you miss? What will you do about it?","What works","What works best","What would I do if fear had less say?","What would I say to a friend who thought this?","What would I say to someone I care about?","What would a school that takes sleep seriously look like?","What would make a step count, even if it feels awful?","What would one point higher look like?","What would you do with the time if you worried half as much?","What would you like to pass on in its place?","What would you lose if you changed?","What would you say to a friend with this thought?","What would you say to someone who is about to begin?","What would you tell a student who starts this next year?","What would “good enough” look like?","What you attend to becomes your day. Attention is limited, and there is a lot of money in catching it.","What you can do","What you can say","What “hacking” means here","What, exactly","What, when, and what might get in the way","When","When (cue), then (action). Write it down.","When (cue), then (small action).","When (facts)","When I am angry, I can do this. Circle the one you will try.","When I come back: {90}","When I feel down, I can do something that helps.","When I will do it, and who can help me:","When I will use it","When a friend makes a mistake, you might say: “It’s OK. Try again.” When you make a mistake, what do you say to yourself?","When a problem feels huge, your brain may want to give up or to grab the first idea. These steps slow it down.","When and how often","When and where","When and where I will do one thing","When and with whom","When anger takes over","When could I use it?","When could you use this?","When do you hold your breath or tighten your shoulders?","When do you need a grown-up right away?","When does positive thinking become harmful?","When does “look on the bright side” not help?","When exactly","When has an emotion given you good information? When has it misled you?","When is accepting something wise, and when is it giving up?","When is automatic pilot useful?","When is distraction the right choice?","When is it better to act than to go on weighing?","When is it fine to do two things at once?","When is it right to be angry?","When is letting your mind wander a good thing?","When is rest the right choice?","When is stress helpful?","When is worst-case thinking part of a job?","When it gets hard","When it is too much","When mood and energy are low, we cut back. First the nice things go, and then the contact with others. Duties remain. No wonder the mood sinks further.","When not to do this alone","When something scares us, we want to stay away. Staying away feels good for a while. But the fear is still there next time, and it may have grown.","When the thought is true","When this happens","When to see a doctor","When to use them","When two things both need thinking, your brain jumps between them. Each jump costs a little time and adds mistakes. You feel busy, and it takes longer. (Walking and talking is fine, because walking needs almost no thought.)","When would it be better to walk away or get help than to speak up?","When you are upset, your body gets ready to run or fight. Your heart beats faster and your muscles get tight. That helps if a dog is chasing you. It does not help in a spelling test.","When you cannot decide by thinking","When you cannot sleep","When you feel low, your brain says: “Wait until you feel like it.” The trouble is that doing nothing gives you fewer good moments, so you feel lower, so you do less.","When you feel sad or bored, you may not want to do anything. So you stay in. Then you feel worse, and you want to do even less.","When you need more support","When you need more than a worksheet","When you stay in a safe but scary situation, your brain gets new information: “It was hard, and I coped.” With practice, the alarm gets quieter.","When your brain senses a threat, it sets off an alarm. Your heart speeds up, your breathing gets quick and your muscles tighten. This is useful in an emergency. It is less useful during a presentation. The alarm is uncomfortable, but it is not dangerous, and it fades.","Where I am, and where I want to go","Where I go, and what I do there: {80}","Where I notice it first","Where can you step in?","Where could I step in next time?","Where could you step in next time?","Where did I learn it? Was it useful then?","Where do I carry tension?","Where do I feel it?","Where do you feel a worry?","Where do you feel it? Colour that part.","Where do you stand today? 0 is awful and 10 is excellent.","Where in the loop could you make a change?","Where my mind went","Where the skills come from","Where to go","Which activities give energy, and which only pass the time?","Which emotion is easiest for you to notice? Which do you hide?","Which emotions do I tend to hide or judge? What was I taught about them?","Which is easier for you to change, a thought or an action?","Which meanings come back again and again? What else could be true?","Which of the four habits that keep problems going do you know best?","Which one would you try first? Why?","Which pattern runs in your family or workplace?","Which problem have you been solving for someone else?","Which problems should a child not have to solve alone?","Which question helped you most?","Which rule did you inherit?","Which rules does our society hand out for free?","Which skill works for me? In what kind of situation?","Which thought helped?","Which tool could you use on a bus?","Which tool surprised you?","Which trap do you fall into most often? You do not have to share this.","Which traps does advertising set on purpose?","Which was slower? Why?","Which way in seems most possible to you?","Which way is it? Write **soft**, **hard** or **clear**.","Which way?","Which?","While a worry waits, I can:","While you sleep, your brain sorts what you learned that day. Your body rests and grows. Children from 5 to 13 need about 9 to 11 hours each night.","Who can be with me? {80}","Who can help","Who can help when it gets very big?","Who can remind you about your tools?","Who can you tell at school? Who can you tell at home?","Who does what, by when, with what?","Who earns money from your attention?","Who helped you practise?","Who helped you this week? How can you thank them?","Who is allowed to show anger, and who gets punished for it? Think of gender, race and age.","Who is allowed to show which emotions? Who decides?","Who may need something else, or something more","Who profits when people feel bad about how they look?","Who will help me remember? {70}","Who, what, when, where?","Whose expectations are you paying for?","Why","Why am I like this?","Why change only one thing at a time?","Why do bad things stick more than good ones?","Why do big plans in January often fail by February?","Why do messages written at 8 out of 10 go wrong?","Why do people brag about being busy?","Why do people brush off compliments?","Why do people say “fine” when they are not?","Why do we feel better after doing something we did not want to do?","Why do we list ideas before we judge them?","Why does a balanced thought work better than a positive one?","Why does a fact against the thought often feel weak at first?","Why does it help to practise when you are calm?","Why does switching feel faster than it is?","Why does “follow the plan, not the mood” help?","Why does “just stop” rarely work?","Why is a small step better than a big promise?","Why is it easier to change a habit than to just stop it?","Why is it hard to give yourself credit?","Why is it hard to talk when you are at 9?","Why is “follow the plan, not the mood” hard?","Why it helps with stress","Why might a scientist be happy with a result that they did not expect?","Why might it help to write a worry down?","Why might repeating a step in a new place matter?","Why should you stay until the fear starts to come down?","Why would a brain do this?","Why would a brain do this? (It is trying to keep us safe, and it is in a hurry.)","Why “just stop worrying” does not work","Will this matter in a week? In a year?","With","With kind regards,","With pain, illness or exhaustion, plan pacing: short periods and planned breaks, on good days too.","With trauma, psychosis or strong dissociation, keep it short, eyes open and focused outward, or leave it out. Ask the person’s clinician.","Words for finer shades","Words that instructors may meet","Work","Work for 15 minutes with your phone near you and on. Then work for 15 minutes with it in another room. Do the same kind of task.","Work on them","Work or daily tasks","Work out how many hours you sleep if you go to bed at 8:45 and get up at 7:00.","Work through the example. Ask what the group would add to “against”.","Work through the example. Mark which statements are facts.","Working with anger","Worried","Worries I put off","Worry","Worry (keyword)","Worry = Can I act on it? Then plan one step. | If not, save it for worry time. | Turn to something here and now.","Worry and rumination","Worry asks “What if?” Rumination asks “Why me? Why then?” Both promise clarity and mostly deliver tiredness.","Worry can be useful when it leads to a plan. It is stuck when it goes around and around and nothing changes.","Worry lives in the future, and regret in the past. Coming back to what is here gives you a choice about what to do next. The aim is not an empty mind, and it is not always relaxing.","Worry log and worry time","Worry looks ahead: “What if…?” Rumination looks back: “Why did I…?” Both feel like problem solving. Usually they are not.","Worry or “why” question","Worry record","Worry sorter","Worry sorter = Can I do something? | Yes: do one small thing. | No: let it wait, and play.","Worry time","Worry time (unit 8)","Worry time should not be just before bed. If a worry is about safety, do not tell a student to let it wait.","Worry time: from {24} to {24} Place: {50}","Worry workshop","Worry, rumination and uncertainty","Worry: useful or stuck?","Worst case, and how I would cope","Would I use it at school?","Would you be willing to","Write a balanced thought. Rate your belief and your emotion again.","Write a clear prediction before, and what you learned after.","Write a fairer thought for Ben.","Write a goal that is specific, measurable, realistic and has a date.","Write a line each day. The hard part may be there too.","Write a more flexible one: “I like to do good work, and mistakes are part of it.”","Write a thought for this trap: bad-news glasses.","Write an assertive message. Your friend keeps cancelling at the last minute.","Write down every idea, without judging. Ask others.","Write down the exact prediction: “If I speak, my voice will shake and people will laugh.”","Write down the one question that helps you most.","Write down three times this week. Small ones teach the most.","Write down what was said, in the person’s own words.","Write down what you did, not how great you are. “I asked a question even though I was nervous.” Effort, courage and rest all count.","Write down your most common trap, and fold the paper.","Write exact predictions that can be tested.","Write one for something in your own life.","Write one for your own life.","Write one prediction that you could test this week.","Write one true and kind sentence to yourself.","Write one true, kind sentence about each student, and hand them out.","Write the first sentence of your talk.","Write the letter from a friend in quiet, for ten minutes. End with something easy.","Write the plan. Do the skills check again, and compare.","Write the plan. Review after two weeks and adjust it.","Write the plan. Share one part in pairs.","Write the problem in one sentence. Facts, not blame.","Write the question from the list that helps you most. Keep it where you will see it.","Write the thought as a statement. Rate how much you believe it.","Write the time-out agreement. Practise saying the sentence.","Write the time-out plan. Share only the words that you would use.","Write the traffic light plan.","Write the “when” of your goal in your planner or phone.","Write two ideas for each kind. Choose things that are free and easy to do.","Write your most useful question on a card for your wallet or phone.","Write your prediction for step one.","Write “good” and “bad” on the board. Collect better words for each. Keep the list on the wall.","You are more than one mistake, one mark or one bad day.","You are moving to a new town.","You assume you know what they think","You can accept an emotion without obeying it.","You can be clear and kind, and still hear “no”. Then you have still done your part.","You can have a bad day with one good minute in it. Finding the good minute does not mean that the bad part was fine. You may still be sad, and you may still ask for help.","You can practise calming down. You can practise solving problems. You can practise talking to yourself in a kind way. That is what these pages are for.","You can send your body the message that you are safe.","You can turn the spiral around by starting with the action. The mood often follows later, and it may be only one point at first. That one point counts.","You can write the words for the child. Drawing is just as good.","You cannot stop every thought. But you can notice it, and that is where change can begin.","You did not cause adult problems, and it is not your job to solve them. If someone is being hurt, or may be, tell an adult you trust.","You do not multitask. You switch.","You do not need every tool. Two or three that work for you are enough.","You fall off a bike. Say the same kind words to yourself!","You feel used, and others do not know.","You find out what really happens, and that you can bear discomfort. The aim is not to feel no fear. It is to do what matters to you, even with some fear on board.","You get a lot done, but you are tense and short-tempered","You lead a talk or a game. Each child has one picture page. No reading is needed.","You may feel hurt, and then angry about being hurt, and then guilty about the anger. The second and third layers often come from what you tell yourself about the first one.","You may find out that the feared thing rarely happens, or that it is less bad than you thought, or that you can handle it. New learning does not wipe out the old fear. It competes with it, so variety and repetition help.","You often cannot change what happened, and you cannot order a feeling to stop. But you can work on the thought and the action. Change one, and the rest starts to move.","You send a message. The app shows “seen”. There is no answer.","You take on all the blame","You wake up with some energy each day. Some things use it up. Others fill it again. When your battery is low, small problems feel huge.","You will drift off many times. That is the exercise and not a mistake. It may be calming or not. The aim is to notice what is here, and then to choose.","You will not delete a feeling or turn into a different person. You will learn how your own thoughts, feelings and actions affect each other, and test some tools. Keep the ones that work for you.","Younger","Younger: about 25 minutes. Older: about 50 minutes. Adults: about 100 minutes, with a break.","Your attention is like a flashlight. It shines on one thing. When you try to do homework and watch a show, the light jumps back and forth. Each jump takes time, and you make more mistakes.","Your best friend gets the part you wanted.","Your block tower falls down. Draw what you could think, feel and do.","Your body has an alarm system. It raises your heart rate, quickens your breathing and moves blood to your large muscles. In a panic it can feel as if something is terribly wrong. The feelings are intense, but the alarm itself is not harmful, and it fades with time.","Your body might","Your body often knows first: tight jaw, hot face, fast heart, heavy arms, knots in your stomach. The sooner you notice, the more choices you have.","Your brain adapts to what you do often. With repetition, connections that are used together become stronger and more efficient. Scientists call this plasticity. It continues all your life, and it does not care whether a habit is good for you.","Your brain can learn","Your brain is fast. It makes a guess before it has all the facts. Sometimes the guess is a trap.","Your brain is made of billions of tiny cells that send messages to each other. When you practise something, the cells that work together make stronger links. It is like walking through tall grass. The first time is slow. After many trips, there is a path.","Your brain is quick to spot what is wrong. That keeps you safe. But it also means that good things slip past. You can train your brain to see both.","Your brain is still under construction","Your brain sorts through a huge amount of information, so it takes shortcuts. Some of them bend the truth.","Your early warning system","Your energy battery","Your energy budget","Your energy is a budget. Stress, pain, illness and low mood lower your income, while the bills stay the same. Spending more than you have leads to a crash.","Your energy is limited, and stress costs energy too. Many people run the same pattern: push hard on good days, crash, feel guilty and push again.","Your friend falls off a bike. What would you say to your friend?","Your inner coach","Your mind has a spotlight. You choose where it shines.","Your numbers may not drop at first. That is normal. Look at the fifth day, not the first.","Your own loop, with a situation that bothers you at a level of 3 to 5 out of 10. Private.","Your toolkit","Your tools","Your turn. Use a small event, not the hardest one of your week. This is private.","Zoe waves at a friend. The friend does not wave back. Zoe thinks: “She does not like me.”","Zone","a good listener","angry","annoyed, frustrated, jealous, let down, furious","ask for help, and speak up in a clear and kind way","awkward, sorry","be a good friend to themselves","bored","brave","calm","calm their bodies","cannot concentrate","cannot say no","cannot say what they feel","completely","confused","content, relieved","cool down when they are angry, and focus on one thing","creative","curious","embarrassed","excited","exhaustion","fair","fast heart","fear","feel heavy or tired","feel hot or tight","flat, disappointed","funny","gets angry fast","grief","grieving, hopeless","happy","has fights with friends","has slipped back into old habits","have a fast heart or cold hands","have a sore tummy","have an eating disorder, or use alcohol or drugs to cope","have had a recent trauma or loss, or have flashbacks","have thoughts of suicide, or harm themselves","headache","hear or see things that others do not, or have very high or very low moods","helpful","helplessness","hopeful","huge","humiliated, ashamed","hurt","irritated, impatient","is afraid to speak or to try new things","is always tired or does too much","is nervous before tests","is sad or has stopped doing things","jaw","jealousy","keep trying","left out","live with violence or are not safe","lonely","lonely, disappointed, left out, homesick, hopeless","loyal","messages","name their feelings, and notice them early","nervous, unsure, tense, overwhelmed, scared","no","noise","not at all","not ready","notice what they say to themselves, and look for a fairer way to see things","one thing","panicked, terrified","patient","phone","proud","proud, thrilled","puts things off","ready now","relieved, proud, hopeful, grateful, excited, calm","resentful, furious","restless","sad","says “I can’t” or “I’m stupid”","scared","sees only what went wrong","shaky hands","shame","short breath","shoulders","sleeps badly","solve problems step by step","someone hurts you, touches you in a way you do not like or tells you to keep a bad secret","someone hurts, threatens or controls you","someone hurts you, threatens you or controls you","stand tall","stomach","then I will","thinks that others do not like them","tiny","tired","tiredness","to-do list","uneasy, tense","very much","wants everything perfect","wants to change a habit","what I choose","when {70}","worried","worries","worries all the time","yes","you are worried about a friend","you can hardly manage work, family, sleep or everyday tasks","you cannot manage school, work, sleep, food or everyday tasks","you feel low, anxious or empty on most days for two weeks or more","you feel low, anxious or empty on most days, for two weeks or more","you feel very sad, scared or angry for many days","you have panic attacks, flashbacks, or thoughts and rituals that you cannot stop","you think about dying or ending your life","you think about ending your life","you think about hurting yourself, or about not wanting to be alive","you use alcohol or drugs to cope","you use alcohol, drugs or self-harm to get through","{TITLE} is a set of 19 units. Each unit teaches one practical skill for everyday stress, worry, low mood, anger and conflict.","“Be more respectful.”","“Could you listen for ten minutes, without giving advice?”","“Everyone is better looking than you.”","“Everyone will laugh at me.”","“Everyone will laugh at me.” Fortune teller","“Feel better about school” becomes “Ask one question in math on Tuesday and Thursday.”","“Give it back, stupid!”","“He is quiet. I must have upset him.”","“He looked bored. He hates my idea.”","“He looked bored. He hates my idea.” Mind reading","“He thinks I am clingy.”","“How full is your battery? What would add one bar?”","“How long have you believed that? Who told you?”","“How would you see this in five years?”","“I am a failure.”","“I am a loser.”","“I am anxious” may turn into “and I am weak because I am anxious.” The second part is a judgment. It adds weight. Try: “I am anxious, and that makes sense today.”","“I am back where I started” is all-or-nothing thinking. You know more than you did. Look at what happened, and pick up one skill.","“I am fine.” (Then you make them pay.)","“I am having the thought that…” Finish it silently.","“I am not OK with copying. I can explain question 3 to you.”","“I am not good enough.”","“I am not saying, but you will notice.”","“I am so dumb. I always mess up.”","“I am terrible at soccer.”","“I am tired, and I am falling behind at school.”","“I am unlovable.”","“I am useless.”","“I can swap one Saturday if you take my Tuesday.”","“I dropped the ball. I ruin every game.”","“I dropped the ball. I ruin every game.” All or nothing, or labels","“I feel guilty, so I am guilty.”","“I feel guilty, so I must have done something wrong.”","“I feel guilty, so I must have done something wrong.” Feeling is fact","“I feel it, so it is true.”","“I feel left out when you start without me. I would like you to wait until I get there.”","“I feel like a burden, so I am one.”","“I feel stupid, so I am.”","“I got one wrong.” (and nine right!)","“I got through bad days before” is a better bedtime thought than “I must sleep now”.","“I had one good day. It does not mean anything.”","“I have done something wrong. I am going to lose my job.”","“I have not been doing well, and I do not want to deal with it alone. Do you have ten minutes?”","“I have to sleep now, or tomorrow is ruined” turns on the alarm. A fairer thought: “Rest is good too. I have managed on little sleep before.”","“I have two projects due on Thursday.”","“I just know I will freeze on stage.”","“I just know I will freeze on stage.” Fortune telling","“I just know it will be awful.”","“I matter, you do not.”","“I missed one goal. I am useless.”","“I missed one goal. I am useless.” All or nothing","“I must be perfect, or people will find out.”","“I must be ready for everything.”","“I must never make a mistake.”","“I must please everyone.”","“I need help. Can I talk to you alone?”","“I need support.”","“I should be able to cope alone.”","“I should have it together by now.”","“I should have known that!”","“I should” is a clue. Try “I choose to” or “I choose not to”. Does it change anything?","“I snapped at my son. I am a terrible mother.”","“I turn my phone off at ten.”","“I turn my phone off at ten.” is a boundary.","“I was using that. Please give it back.”","“I will panic, and I will not cope.”","“I would like a turn when you are done.”","“If I ask for time off, they will think I am lazy.”","“If I blush, I will never live it down.”","“If I cannot do it properly, I will not do it at all.”","“If I do not sleep, tomorrow is ruined” is fortune telling. You have got through tired days before.","“If I do not win, I am a loser.”","“If I held this bubble over your head, what would be in it?”","“If a fair judge watched your week, what would go on your credit side?”","“If it is not an A, I failed.”","“If one thing could be slightly better by next month, what would you choose?”","“If this went to court, what would each side say?”","“If this were solved, what would be different on an ordinary Tuesday?”","“If this worry had an answer, what would you do then?”","“If you had to give back 10% of your week, what would go?”","“If you kept only half of that rule, which half?”","“If your feeling had a colour, what would it be? How big is it?”","“Is it more like annoyed, or more like hurt?”","“Is there something we can do about it? If not, where can we put it for now?”","“Is this a problem for today, or a possibility for some day?”","“Is this a worry we can do something about? Let’s do one small thing.”","“Is this one we can do something about today?”","“It may not suit you. What would make it more useful?”","“It’s OK… never mind.”","“Let’s be detectives. What do we know? What are we guessing?”","“Let’s do it together first. Then we can talk.”","“Let’s draw what happened as a loop. What came first?”","“Let’s look at your plan together. What is missing?”","“Let’s pick one small thing to do together before we talk.”","“Let’s practise what you want to say. I will be the other person.”","“Let’s put the thought on trial. What are the clues?”","“Let’s rehearse. Who am I, and what do I usually say?”","“Let’s say it in one sentence. What are three things we could try?”","“Let’s try it for two minutes now, and see.”","“Look at your toolbox. Which one shall we use?”","“Mom is tired. I made her sad.”","“Mom is tired. I made her sad.” All my fault","“Move! You are in my way!”","“Move!” is **hard**. “I would like a turn” is **clear**. “Oh… I guess” is **soft**. “No, thank you” is **clear**. One possible message: “I feel frustrated when the rules change in the middle of the game. I would like us to agree on them first.”","“My heart is racing. Something must be wrong.”","“My life is over.”","“My needs do not count.”","“No, thank you. I do not want to do that.”","“Nobody likes me.”","“Nobody will come.”","“Nobody would want to sit with me.”","“Oh, sorry, I ‘forgot’ to send it.”","“Oh… I guess you can have it.”","“On one hand… on the other hand… Where does that leave you now?”","“One bad mark, and university is gone.”","“One typo. They will think I am careless.”","“Please ask someone else this month.”","“Please let me finish before you answer.”","“Right before your mood dropped, what went through your mind?”","“School is a disaster” cannot be solved. “I am missing three science labs” can be. If a problem is too big, cut it up until you reach a piece you can start today.","“She did not smile. She hates me.”","“She did not smile. She hates me.” Mind reader","“She is ignoring me.”","“She might be at supper.”","“She thinks I am a bad parent.”","“Show me something you can do now that you could not do last year.”","“Show me your plan. Is there anything you want to change?”","“Stop texting me at midnight!”","“Stop texting me at midnight!” is a demand. As a boundary: “I do not answer texts after ten.”","“Sure, copy it. Whatever.” (You wanted to say no.)","“Tell me about your evening. What is the last thing you do?”","“Tell me only what a camera would have seen. Now, what did your brain say about it?”","“Ten nice comments, one mean one. It was a terrible post.”","“Ten nice comments, one mean one.” Filtering","“Thank you for asking. I cannot take that on.” You do not have to give a reason. If you need time: “I will let you know tomorrow.”","“Thank you for waiting for me. I did not want to walk in alone” is better than “Thanks for everything.”","“Thank you. Let us hear from someone who has not spoken yet.”","“That compliment does not count.”","“That stung. What can you try next time?”","“That was hard. I can try it another way.”","“The coach said I was slow.” (She also said: “Great passing.”)","“The interview will be a disaster.”","“The team lost because of me.”","“The whole day is ruined!”","“The whole day is ruined!” Making it huge","“The world is dangerous.”","“There is something wrong with me.”","“They are fighting because of me.”","“They have not seen me yet.”","“They praised it to be polite.”","“They split up because of me.”","“They think I am weird.”","“They will not like me, and I could not stand it.”","“They will turn me down.”","“This is stupid”","“This is the third time you have asked me to cover your shift.”","“This is the worst thing ever!”","“This pain must be something terrible.”","“We both count.”","“We both matter.”","“What are the good things about it? And the less good ones? Where does that leave you?”","“What are you paying for right now that nobody knows about?”","“What did that mean to you? What was the worst part of it?”","“What did that say about you, in your mind?”","“What did the anger protect? Is there a way to protect it that costs less?”","“What did the anger want for you? Did what you did get it?”","“What did you do next? And what did that lead to?”","“What did you do today that deserves credit? Even something small.”","“What did you do today that took effort, even if nobody saw it?”","“What did you feel like doing? And what did you do?”","“What did you feel like doing? What did you do?”","“What did you need at that moment? How could you ask for it at 3 instead of 9?”","“What did you stop doing? What would 10% of it look like?”","“What did you use to enjoy? What is the smallest bit of it you could do today?”","“What did your brain say to you when that happened?”","“What do you get from that habit? How else could you get it?”","“What do you predict will happen? How could we find out?”","“What do you want them to know? Let’s try it out loud.”","“What do you want to give your attention to? What gets it instead?”","“What does it give you? What does it cost you? What would you like to do?”","“What does the hour before bed look like?”","“What does your body do first? Let’s work with that.”","“What exactly do you think would happen? How could you find out safely?”","“What has emptied you today? What can wait until tomorrow?”","“What have you tried? What have you thought of but not tried?”","“What if I miss the bus tomorrow?”","“What if I panic on the plane?”","“What if I pick the wrong career?”","“What if people still talk about what I said in Grade 4?”","“What if they do not like me?”","“What is one small thing you want to do by yourself? What could remind you?”","“What is one step that is just a little scary, not very?”","“What is the hour before bed like for you?”","“What is the least that would still be good enough?”","“What is the most likely outcome? And if the worst happened, what would you do?”","“What is the one sentence that they must hear?”","“What is the smallest step that would still count?”","“What is the smallest version of that? Could you do it today?”","“What is the tiniest step we could take together?”","“What is your spotlight on right now? Where would you like it to be?”","“What made you decide to do this now?”","“What number is it now? What was it this morning?”","“What time did you get up each day this week?”","“What time do you get up on Sunday? And on Monday?”","“What was one good minute today? What did you do to make it happen?”","“What was the number? What was under it?”","“What was your flashlight on when the work got hard?”","“What went a little better than you expected? What was your part in it?”","“What went through your mind at that moment?”","“What will I see if you are in yellow? What would you like me to do?”","“What would be different if this went one point up?”","“What would be the first sign, for you, and who would notice it?”","“What would help you to stay in the room for five more minutes?”","“What would you do with one more hour of real attention?”","“What would you like to be a little easier for you?”","“What would you like to be able to do again?”","“What would you say if your best friend felt like this?”","“What would you tell your best friend if this had happened to them?”","“What you say here stays here, as far as I am concerned. There are limits. If I think that someone is being hurt, may hurt themselves or may hurt someone else, I have to get help. I cannot promise what other people in the group will do.”","“Where are you right now: yesterday, tomorrow or here?”","“Where on the meter are you now? What would move you down one step?”","“Which part is hardest: the facts, the feeling or the request?”","“Which part of this is yours?”","“Which tool is yours? Let’s do it now, and then talk.”","“Which trap might that be? Let’s look at the list.”","“Why am I like this?”","“Would you be willing to cook on Tuesdays?”","“Would you say that to a friend? What would you say?”","“You are at red. Take a breath with me. What is yellow?”","“You are not allowed to talk about me.”","“You are not allowed to talk about me.” is a demand. As a boundary: “If you share what I tell you, I will stop telling you private things.”","“You are such a user. Do your own work!”","“You choked again. You always do.”","“You could help more.”","“You matter, I do not.”","“You said something so dumb.”","“You will never catch up.”","“Your needs do not count.”"] */
      // i18n-model-code
      '<div><div><label><select id="title"><option value="Hack Your Brain" selected></option><option value="Change Your Brain"></option><option value="own"></option></select></label><label id="ownbox" hidden><input type="text" id="own" maxlength="40"></label><label><select id="look"><option value="colour" selected></option><option value="outline"></option><option value="both"></option></select></label><fieldset><label class="tick"><input type="checkbox" id="k2"></label><label class="tick"><input type="checkbox" id="g35" checked></label><label class="tick"><input type="checkbox" id="g68"></label><label class="tick"><input type="checkbox" id="g912"></label><label class="tick"><input type="checkbox" id="adult"></label></fieldset></div><div><label><select id="path"><option value="all" selected></option><option value="worry"></option><option value="low"></option><option value="along"></option><option value="energy"></option><option value="pick"></option></select></label><fieldset><div id="units"></div></fieldset></div><div><fieldset><label class="tick"><input type="checkbox" id="cover" checked></label><label class="tick"><input type="checkbox" id="info" checked></label><label class="tick"><input type="checkbox" id="sheet" checked></label><label class="tick"><input type="checkbox" id="extras" checked></label><label class="tick"><input type="checkbox" id="help" checked></label></fieldset><fieldset><label class="tick"><input type="checkbox" id="index" checked></label><label class="tick"><input type="checkbox" id="guide" checked></label><label class="tick"><input type="checkbox" id="back" checked></label><label class="tick"><input type="checkbox" id="plan" checked></label><label class="tick"><input type="checkbox" id="answers" checked></label><label class="tick"><input type="checkbox" id="forms" checked></label></fieldset></div></div><div></div><p class="note"></p></div>',
      function (K) {
'use strict'; const { PW, PH, LEFT, RIGHT, WIDE, MID, INK, GREY, PALE, find, num, pen, FACE, safe, wideOf, say, draw1, line, box, round, place, fitSize, lines, flow, Page, table, clock, chance, document, window, print, setTimeout, clearTimeout, addEventListener, held10, inLang, TX, locale10, short10, dots10 } = K;
// Shared drawing kit. All sizes are millimetres on a letter page.

// Text with **bold** words and {20} for a blank line 20 mm wide. A word such as ~10~ keeps its spaces.

// A table: widths are shares, rows are lists of words.

// A clock face with hands.

// --- shared by these makers: outline or colour drawing, form lines, wide pages ---
let look='colour';
const SKIN=['#f6d2b3','#e8b48a','#c98a5a','#8d5a38','#5f3b26'],HAIR=['#2b211d','#5a3620','#8f5a2b','#d9a441','#b5532a','#8b8f98'],SOFT='#55627a';
const tone=fill=>look==='outline'&&fill!=='none'&&fill!==INK?'#fff':fill;
const put=(path,fill='none',wide=.7,stroke=INK)=>`<path d="${path}" fill="${tone(fill)}" stroke="${stroke}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
const disc=(atX,atY,size,fill=INK,wide=0)=>`<circle cx="${num(atX)}" cy="${num(atY)}" r="${num(size)}" fill="${tone(fill)}"${wide?` stroke="${INK}" stroke-width="${wide}"`:''}/>`;
const egg=(atX,atY,wide,tall,fill='#fff',edge=.7,turn=0)=>`<ellipse cx="${num(atX)}" cy="${num(atY)}" rx="${num(wide)}" ry="${num(tall)}" fill="${tone(fill)}"${edge?` stroke="${INK}" stroke-width="${edge}"`:''}${turn?` transform="rotate(${turn} ${num(atX)} ${num(atY)})"`:''}/>`;
const slab=(atX,atY,wide,tall,fill='#fff',edge=.7,round=1)=>`<rect x="${num(atX)}" y="${num(atY)}" width="${num(wide)}" height="${num(tall)}" rx="${round}" fill="${tone(fill)}"${edge?` stroke="${INK}" stroke-width="${edge}"`:''}/>`;
const both=make=>make(1)+make(-1);
const limb=(path,wide,fill,edge=.7)=>`<path d="${path}" fill="none" stroke="${INK}" stroke-width="${num(wide+edge*2)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="${tone(fill)}" stroke-width="${num(wide)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const wrote=(page,words,atX,atY,wide,size=4.6,weight=400,lead=1.42)=>{const part=flow(words,atX,atY,wide,size,weight,lead);page.add(part.body);return part.end};
const rowsIn=(words,wide,size,weight=400)=>flow(words,0,0,wide,size,weight).rows;
// Words centred on a point, on as many rows as they need.
function centred(words,midX,atY,wide,size=4.6,weight=400,lead=1.3,fill=INK){const say=typeof words==='string'?K.said:K.say;if(typeof words==='string')words=inLang(words);const list=String(words).split(/[ \n\t]+/).filter(Boolean),rows=[];let row='';list.forEach(word=>{const next=row?row+' '+word:word;if(row&&wideOf(next,size,weight)>wide){rows.push(row);row=word}else row=next});if(row)rows.push(row);return{body:rows.map((words,index)=>say(words,midX,atY+index*size*lead,Math.min(size,fitSize(words,size,wide,weight)),weight,'middle',fill)).join(''),rows:rows.length,end:atY+rows.length*size*lead}}
const tick=(atX,atY,size=4.4)=>`<rect x="${num(atX)}" y="${num(atY)}" width="${size}" height="${size}" rx=".7" fill="#fff" stroke="${INK}" stroke-width=".4"/>`;
const field=(label,atX,atY,toX,size=4.4,weight=400)=>say(label,atX,atY,size,weight)+line(atX+(label?wideOf(label,size,weight)+2:0),atY+1,toX,atY+1,.35);
const band=(atX,atY,wide,tall,fill=PALE)=>`<rect x="${num(atX)}" y="${num(atY)}" width="${num(wide)}" height="${num(tall)}" fill="${fill}"/>`;
const cutBox=(atX,atY,wide,tall,round=3)=>`<rect x="${num(atX)}" y="${num(atY)}" width="${num(wide)}" height="${num(tall)}" rx="${round}" fill="none" stroke="#8a96a8" stroke-width=".4" stroke-dasharray="3 2"/>`;
const arrow=(fromX,fromY,toX,toY,wide=.9,colour=INK,size=3)=>{const turn=Math.atan2(toY-fromY,toX-fromX),wing=side=>[toX-Math.cos(turn+side*.5)*size,toY-Math.sin(turn+side*.5)*size].map(num).join(' ');return line(fromX,fromY,toX-Math.cos(turn)*size*.6,toY-Math.sin(turn)*size*.6,wide,colour)+`<path d="M${num(toX)} ${num(toY)}L${wing(1)}L${wing(-1)}Z" fill="${colour}"/>`};
// A page turned sideways: 279.4 wide and 215.9 tall. page.right is 261.4 and page.y may go to 203.
document.head.insertAdjacentHTML('beforeend','<style>@page wide{size:letter landscape;margin:0}.page.wide{page:wide;width:min(11in,100%);aspect-ratio:11/8.5}@media print{.page.wide{width:11in;height:8.5in}}textarea{display:block;width:100%;font:inherit;font-weight:400;padding:8px 10px;margin-top:4px;border:1px solid #7c8aa1;border-radius:6px;background:#fff;color:inherit;min-height:96px;resize:vertical}input[type=date]{display:block;width:100%;font:inherit;font-weight:400;padding:8px 10px;margin-top:4px;border:1px solid #7c8aa1;border-radius:6px;background:#fff;color:inherit;min-height:42px}.note{font-size:14px;font-weight:400;color:#55627a}</style>');
class Wide extends Page{constructor(title,options={}){super('',{...options,name:false});this.left=18;this.right=261.4;this.y=18;if(title){const room=options.name===false?243:140;this.body+=say(title,18,21,fitSize(title,8.6,room),700);this.y=32}if(options.name!==false)this.body+=say(TX('Name:'),168,19,4)+line(181,20,261.4,20)}
html(number=''){return super.html('').replace('class="page"','class="page wide"').replace(`viewBox="0 0 ${PW} ${PH}"`,`viewBox="0 0 ${PH} ${PW}"`).replace('</svg>',(number?say(number,PH/2,PW-7,3.8,400,'middle',SOFT):'')+'</svg>')}}
const on=id=>find(id).checked,val=id=>id==='look'&&find('look').value==='both'?(pass||'colour'):find(id).value,int=id=>+find(id).value;
const typed=id=>val(id).split('\n').map(words=>words.trim()).filter(Boolean);
let seed=1;
// Both versions: show() runs a second time in outline, and the blackline pages go first. A page that is the same in both is printed once.
let again=null,pass='',caught=null;
// Blackline master: only black, white and grey. Light colours turn white, strong colours turn to ink.
const blackline=html=>html.replace(/<(\w+)([^>]*)>/g,(tag,kind,rest)=>`<${kind}${rest.replace(/(fill|stroke)="#([0-9a-f]{3}|[0-9a-f]{6})"/gi,(whole,part,code)=>{const full=code.length===3?[...code].map(one=>one+one).join(''):code,[red,green,blue]=[0,2,4].map(at=>parseInt(full.slice(at,at+2),16)/255),light=red*.3+green*.59+blue*.11,strong=Math.max(red,green,blue)-Math.min(red,green,blue)>.2;if(full.toLowerCase()===INK.slice(1))return whole;if(kind==='text')return strong?`${part}="${INK}"`:whole;if(part==='fill'&&light>.55)return'fill="#fff"';return strong?`${part}="${light>.55?'#fff':INK}"`:whole})}>`);
function start(show){again=show;document.querySelectorAll('.controls input,.controls select,.controls textarea').forEach(item=>item.addEventListener('input',show));find('print').onclick=()=>print();if(find('fresh'))find('fresh').onclick=()=>{seed++;show()};show();document.fonts?.ready.then(show)}
const deliver=(list,extra='')=>{let made=list.map(page=>typeof page==='string'?page:page.html());if(look==='outline')made=made.map(blackline);if(pass){caught=made;return}if(find('look')?.value==='both'&&again){pass='outline';try{again()}finally{pass='';look='colour'}made=[...caught,...made.filter(html=>!caught.includes(blackline(html)))];extra=((TX('Blackline pages first, then colour.') + ' ')+extra).trim()}list=made;find('pages').innerHTML=made.join('');find('state').textContent=(list.length?TX('{1} {2} to print.', list.length, list.length===1?'page':'pages'):TX('Choose at least one page.'))+(extra?' '+extra:'')};
// --- a person who can hold any pose ---
// Angles in degrees: 0 points down, 90 to the right (or outwards in the front view), 180 up. lean tips the body to the right.
const aim=(from,turn,far)=>[from[0]+Math.sin(turn*Math.PI/180)*far,from[1]+Math.cos(turn*Math.PI/180)*far];
const joined=list=>list.map((point,index)=>(index?'L':'M')+num(point[0])+' '+num(point[1])).join('');
const darker=hex=>'#'+[1,3,5].map(from=>Math.round(parseInt(hex.slice(from,from+2),16)*.84).toString(16).padStart(2,'0')).join('');
const CAST=[{skin:SKIN[1],hair:'short',tint:HAIR[1],shirt:'#4b8fc9',legs:'#3b4a66',shoe:'#e8edf4'},{skin:SKIN[3],hair:'puffs',tint:HAIR[0],shirt:'#f2a93b',legs:'#5a4a8a',shoe:'#e8edf4'},{skin:SKIN[2],hair:'scarf',tint:'#7a5ea8',shirt:'#3d9b84',legs:'#3b4a66',shoe:'#e8edf4',long:true},{skin:SKIN[0],hair:'tail',tint:HAIR[4],shirt:'#d9606b',legs:'#44546e',shoe:'#e8edf4'},{skin:SKIN[4],hair:'crop',tint:HAIR[0],shirt:'#6aa84f',legs:'#3b4a66',shoe:'#e8edf4'},{skin:SKIN[1],hair:'bob',tint:HAIR[0],shirt:'#c76ba8',legs:'#4a5a78',shoe:'#e8edf4'}];
const HEADSIZE=9.4;
// Face from the front, middle at 0,0. mood: smile, flat, sad, angry, scared, open, shut, smile2
function faceFront(set={},mood='smile'){const size=HEADSIZE,{skin=SKIN[1],hair='short',tint=HAIR[1]}=set,back={scarf:put('M0-11.6C7-11.6 11-7 11-1C11 5 10 9 12 13.5H-12C-10 9-11 5-11-1C-11-7-7-11.6 0-11.6Z',tint),bob:put('M0-11.6C8-11.6 11.4-6 11.2 1C11.2 5 11.6 8 12 9.4H-12C-11.6 8-11.2 5-11.2 1C-11.4-6-8-11.6 0-11.6Z',tint),tail:put('M5-9C12-14 17-8 15.6 1C15 5 12.6 7 11 7.6C12 3 10.6-1 7-4Z',tint),puffs:both(side=>disc(9.4*side,-8.6,5,tint,.7))}[hair]||'';
const front={short:put('M-9.4-.6C-11-9-7-12 0-12C7-12 11-9 9.4-.6C8.6-3.6 7.6-5.4 6.4-6.6C2.4-5.2-2-5.8-4.6-7.6C-6.6-6-8.4-3.6-9.4-.6Z',tint),crop:put('M-9.2-2C-9.6-9-6-11 0-11C6-11 9.6-9 9.2-2C8-5 6.4-7.4 4.6-7.8H-4.6C-6.4-7.4-8-5-9.2-2Z',tint),puffs:put('M-9.2-1.6C-9.6-8.6-5.4-10.6 0-10.6C5.4-10.6 9.6-8.6 9.2-1.6C7.6-5.8 4-7.4 0-7.4C-4-7.4-7.6-5.8-9.2-1.6Z',tint),bob:put('M-9.4 2.4C-11-7.4-6.6-11.6 0-11.6C6.6-11.6 11-7.4 9.4 2.4C9-1 8.4-3.6 7.4-5.6H-7.4C-8.4-3.6-9-1-9.4 2.4Z',tint),tail:put('M-9.4-.6C-10.6-8-6.4-11.6 0-11.6C6.4-11.6 10.6-8 9.4-.6C8-3.6 4-7-.6-8.2C-3-6-6.4-4-9.4-.6Z',tint),scarf:`<path fill-rule="evenodd" d="M0-11.6C7-11.6 11-7 11-1C11 6 7 11 0 12C-7 11-11 6-11-1C-11-7-7-11.6 0-11.6ZM0-7.6C-5-7.6-7.4-4.6-7.4-.6C-7.4 4-4.6 8 0 8C4.6 8 7.4 4 7.4-.6C7.4-4.6 5-7.6 0-7.6Z" fill="${tone(tint)}" stroke="${INK}" stroke-width=".7"/>`,none:''}[hair]||'';
const eye=side=>mood==='shut'||mood==='smile2'?put(`M${1.9*side} -.4Q${3.4*side} ${mood==='shut'?1:-2} ${4.9*side} -.4`,'none',.7):disc(3.4*side,-.6,mood==='scared'?1.25:1.05),brow={angry:both(side=>put(`M${1.8*side}-3L${5*side}-4.6`,'none',.7)),sad:both(side=>put(`M${1.8*side}-4.6L${5*side}-3.4`,'none',.6)),scared:both(side=>put(`M${1.8*side}-5L${5*side}-4.2`,'none',.6))}[mood]||'';
const mouth={smile:'M-3.2 3.6Q0 6.8 3.2 3.6',smile2:'M-3.2 3.6Q0 6.8 3.2 3.6',flat:'M-2.6 4.8H2.6',sad:'M-3 5.6Q0 3 3 5.6',angry:'M-3 5.4Q0 3.8 3 5.4',shut:'M-2 4.6Q0 5.8 2 4.6'}[mood];
return back+(hair==='scarf'||hair==='bob'?'':both(side=>disc(size*.98*side,.6,1.9,skin,.7)))+egg(0,0,size*.96,size,skin,.8)+both(eye)+brow+(mouth?put(mouth,'none',.8):mood==='open'?put('M-3 3.2H3C2.8 6.4 1.4 7.2 0 7.2C-1.4 7.2-2.8 6.4-3 3.2Z','#8c2f39',.7):egg(0,5,1.7,2.1,'#8c2f39',.7))+(set.tear?put('M5 1.6C6.4 3.6 6.4 5 5 5C3.6 5 3.6 3.6 5 1.6Z','#9fd0ee',.5):'')+front}
// Face from the side, looking right.
function faceSide(set={},mood='smile'){const {skin=SKIN[1],hair='short',tint=HAIR[1]}=set,back={tail:put('M-7-6C-14-9-18-3-16 5C-15 8-13 9-12 9C-13 5-12 1-8-1Z',tint),bob:put('M-2-11.4C-10-11-12-4-11 3C-11 6-11.4 8-12 9.4H-1V-2Z',tint),scarf:put('M0-11.6C-8-11.6-12-6-11.4 1C-11 6-11 10-12.6 14H4L3 6Z',tint),puffs:disc(-8.6,-7.4,5,tint,.7)}[hair]||'';
const profile='M-1-9.4C5-9.6 8.6-6 8.8-2.4C9-1.4 10.8.4 10.6 1.4C10.4 2.2 9 2 8.8 2.6C8.8 6.4 6 9.2 1 9.4C-5.4 9.6-9.4 5.6-9.4 0C-9.4-5.6-5.6-9.2-1-9.4Z';
const front={short:put('M7.6-5.6C6-11.6-1-12.6-5.6-10.4C-11-8-11.4-2-9.6 3C-7.6 2.4-6 1-5.4-1L-3.4-3.4C0-3 5-3.6 7.6-5.6Z',tint),crop:put('M7-6C5.6-10.6-1-11.2-5-9.8C-10-7.6-10.6-2-9.2 2.4C-7.4 2-6 .6-5.4-1.4L-3.4-4.4C0-4.4 4-4.6 7-6Z',tint),puffs:put('M7-6C5-10.4-1-11-5-9.6C-9.6-7.4-10-3-9-.6C-6-1-4-2.6-2.6-4.8C1-5 4.6-5 7-6Z',tint),tail:put('M7.6-5.6C6-11.4-1-12-5.6-10C-10.6-7.6-11-2.6-9.4 1.6C-6 1-3.6-1-2.4-3.6C1-4 5-4 7.6-5.6Z',tint),bob:put('M8-5C6-11.6-1-12.2-5.6-10.4C-11-8-11.6-1-10.6 7.4C-6 8-3 7-2 5.4C-3 2-2.4-1-1-4C2-4 6-4 8-5Z',tint),scarf:put('M8-5.6C5-11.6-1-12.4-5.6-10.4C-11.4-8-12-1-10.6 5C-9 10-2 12 4 10.4C7 9.4 7.6 8 7.4 7C1 9 .4 3 1.6-2C2.4-5 5-5.6 8-5.6Z',tint),none:''}[hair]||'';
return back+put(profile,skin,.8)+(hair==='scarf'||hair==='bob'?'':put('M-3.6-1.4C-5.8-2-5.8 2.6-3.4 2.2','none',.6))+(mood==='shut'?put('M3.4-1.6Q4.8-.4 6.2-1.6','none',.7):disc(5,-1.6,1.05))+put({smile:'M8.2 4.4Q6.4 6 4.2 4.6',flat:'M8 5H5',sad:'M8.2 5.6Q6.4 4 4.6 5.6',angry:'M8.2 5.4Q6.4 4.4 4.6 5.4',blow:'M9 4.6L6.6 4.8'}[mood]||'M8.2 4.4Q6.4 6 4.2 4.6','none',.7)+(mood==='roar'?put('M9 2.8C6 2.4 3.6 3 3 4.6C3.6 7.6 6.6 8.6 7.6 7.2Z','#8c2f39',.7)+put('M5 5.6C7 5 8.6 6.4 9.6 9C7.6 9.4 5.8 8 5 5.6Z','#e98a93',.5):'')+front}
// pose: view 'side' or 'front', lean, nod, arms [[upper, lower],[upper, lower]], legs the same, feet [angle, angle], lift.
// roll turns the whole person clockwise. curve rounds the back: above 0 rounds it up, below 0 hollows it.
// The far arm and leg come first. Returns the drawing (ground at y 0, hips at x 0), and how far it reaches.
function person(pose,cast=CAST[0],mood='smile'){const {view='side',lean=0,nod=0,arms=[[0,0],[0,0]],legs=[[0,0],[0,0]],feet,lift=0,behind=false,drop=0,roll=0,curve=0,belly=0}=pose,arm=[13.5,12.5],leg=[19,19],trunk=25,side=view==='side';
const hip=[0,0],neck=[Math.sin(lean*Math.PI/180)*trunk,-Math.cos(lean*Math.PI/180)*trunk],across=far=>[Math.cos(lean*Math.PI/180)*far,Math.sin(lean*Math.PI/180)*far],all=[[-6,4],[6,4]];
const sides=[0,1].map(index=>{const way=side?1:index?1:-1,off=across(7.6*way),root=side?hip:[4.1*way,0],shoulder=side?[neck[0]-Math.sin(lean*Math.PI/180)*3,neck[1]+Math.cos(lean*Math.PI/180)*3]:[neck[0]+off[0],neck[1]+off[1]+3],elbow=aim(shoulder,arms[index][0]*way,arm[0]),hand=aim(elbow,arms[index][1]*way,arm[1]),knee=aim(root,legs[index][0]*way,leg[0]),ankle=aim(knee,legs[index][1]*way,leg[1]),turn=(feet?feet[index]:side?90:62)*way,toe=aim(ankle,turn,side?6.4:4.2);all.push(shoulder,elbow,[hand[0],hand[1]+3],knee,[ankle[0],ankle[1]+2.8],[toe[0],toe[1]+2.6]);return{shoulder,elbow,hand,root,knee,ankle,toe}});
const up=[Math.sin((lean+nod)*Math.PI/180),-Math.cos((lean+nod)*Math.PI/180)],head=[neck[0]+up[0]*12.6,neck[1]+up[1]*12.6];all.push([head[0]-11,head[1]-11.6],[head[0]+11,head[1]+9.6]);const spin=point=>roll?[point[0]*Math.cos(roll*Math.PI/180)-point[1]*Math.sin(roll*Math.PI/180),point[0]*Math.sin(roll*Math.PI/180)+point[1]*Math.cos(roll*Math.PI/180)]:point;if(roll)all.forEach((point,index)=>all[index]=spin(point));const low=Math.max(...all.map(point=>point[1]))+drop;
const between=(one,two,share)=>[one[0]+(two[0]-one[0])*share,one[1]+(two[1]-one[1])*share];
const drawLeg=({root,knee,ankle,toe},far)=>{const cloth=far?darker(cast.legs):cast.legs,skin=far?darker(cast.skin):cast.skin,shoe=far?darker(cast.shoe):cast.shoe;return limb(joined([ankle,toe]),4.6,shoe)+(cast.long?limb(joined([root,knee,between(knee,ankle,.84)]),6.6,cloth):limb(joined([knee,between(knee,ankle,.86)]),5,skin)+limb(joined([root,between(root,knee,.94)]),7.2,cloth))};
const drawArm=({shoulder,elbow,hand},far)=>{const cloth=far?darker(cast.shirt):cast.shirt,skin=far?darker(cast.skin):cast.skin;return(cast.long?'':limb(joined([between(shoulder,elbow,.3),elbow,hand]),4,skin))+disc(hand[0],hand[1],3,skin,.7)+(cast.long?limb(joined([shoulder,elbow,between(elbow,hand,.74)]),5,cloth):limb(joined([shoulder,between(shoulder,elbow,.58)]),5.4,cloth))};
const arch=[neck[0]*.44+Math.cos(lean*Math.PI/180)*-curve,neck[1]*.44+Math.sin(lean*Math.PI/180)*-curve],spine=curve?`M${num(neck[0]*.04)} ${num(neck[1]*.04)}Q${num(arch[0])} ${num(arch[1])} ${num(neck[0]*.84)} ${num(neck[1]*.84)}`:joined([[neck[0]*.04,neck[1]*.04],[neck[0]*.84,neck[1]*.84]]),round1=belly?egg(neck[0]*.34+Math.cos(lean*Math.PI/180)*(belly*.9),neck[1]*.34+Math.sin(lean*Math.PI/180)*(belly*.9),6.2+belly*.12,9,cast.shirt,.7,lean)+`<path d="${spine}" fill="none" stroke="${tone(cast.shirt)}" stroke-width="12.4" stroke-linecap="round"/>`:'',torso=side?limb(spine,12.4,cast.shirt)+round1:place(0,0,put('M-6.4-25C-10.4-24.4-11-20-9.8-14C-9-9-8.6-3-8.6 1.4H8.6C8.6-3 9-9 9.8-14C11-20 10.4-24.4 6.4-25C4-23.6-4-23.6-6.4-25Z',cast.shirt,.8),1,lean);
const throat=limb(joined([[neck[0]-up[0],neck[1]-up[1]],[head[0]-up[0]*6,head[1]-up[1]*6]]),4.6,cast.skin),face=place(head[0],head[1],side?faceSide(cast,mood):faceFront(cast,mood),1,lean+nod);
const hips=side?'':put('M-8.6 0H8.6V4.4C5 6-5 6-8.6 4.4Z',cast.legs,.8),[far,near]=sides,arms2=drawArm(far,side)+drawArm(near,false);
const body=side?drawArm(far,true)+drawLeg(far,true)+drawLeg(near,false)+throat+torso+face+drawArm(near,false):drawLeg(far,false)+drawLeg(near,false)+hips+(behind?arms2:'')+throat+torso+(behind?'':arms2)+face;
const move=point=>{const at=spin(point);return[at[0],at[1]-low-lift]};return{body:`<g transform="translate(0 ${num(-low-lift)})${roll?` rotate(${roll})`:''}">${body}</g>`,left:Math.min(...all.map(point=>point[0]))-3.5,right:Math.max(...all.map(point=>point[0]))+3.5,tall:low-Math.min(...all.map(point=>point[1]))+2+lift,hands:sides.map(one=>move(one.hand)),feet:sides.map(one=>move(one.ankle)),knees:sides.map(one=>move(one.knee)),hip:move(hip),head:move(head),shoulders:sides.map(one=>move(one.shoulder))}}
// --- a set of simple pictures. Each one is drawn in a box from -20 to 20 both ways. Needs base and figure. ---
const RED='#d9534f',BLUE1='#6fa8dc',SKY='#cfe5f7',GREEN='#6fb36a',GOLD='#f4c542',WOOD='#c08a55',LIGHT='#eef2f7',PINK='#ee9fb0',PLUM='#9a7fc4',ORANGE='#f0964a',DARKER='#4a5a78';
const ring=(atX,atY,size,wide=1,fill='none',stroke=INK)=>`<circle cx="${num(atX)}" cy="${num(atY)}" r="${num(size)}" fill="${tone(fill)}" stroke="${stroke}" stroke-width="${wide}"/>`;
const poly=(points,fill='#fff',wide=1)=>put('M'+points.map(([atX,atY])=>num(atX)+' '+num(atY)).join('L')+'Z',fill,wide);
const starPath=(atX,atY,size,deep=.45)=>Array.from({length:10},(_,index)=>{const turn=index*Math.PI/5,far=size*(index%2?deep:1);return[atX+Math.sin(turn)*far,atY-Math.cos(turn)*far]});
const letter=(words,atX,atY,size,fill=INK)=>say(words,atX,atY,size,700,'middle',fill);
const bigFace=(mood,cast=0,extra='')=>place(0,1,faceFront({...CAST[cast]},mood),1.5)+extra;
// A whole person, fitted to the box. thing: more drawing in the person's own millimetres.
const doll=(pose,cast=0,mood='smile',thing='',behind='',room=38)=>{const one=person(pose,CAST[cast],mood),wide=one.right-one.left,more=typeof thing==='function'?thing(one):thing,back=typeof behind==='function'?behind(one):behind,scale=Math.min(room/wide,room/one.tall,1);return place(-(one.left+one.right)/2*scale,one.tall*scale/2,back+one.body+more,+scale.toFixed(3))};
const drop=(atX,atY,size,fill=BLUE1)=>put(`M${num(atX)} ${num(atY-size*1.5)}C${num(atX+size*1.3)} ${num(atY+size*.1)} ${num(atX+size)} ${num(atY+size)} ${num(atX)} ${num(atY+size)}C${num(atX-size)} ${num(atY+size)} ${num(atX-size*1.3)} ${num(atY+size*.1)} ${num(atX)} ${num(atY-size*1.5)}Z`,fill,.8);
const wave=(atY,from=-17,to=17,wide=1.2,stroke='#3d7fb8')=>{let path=`M${from} ${atY}`;for(let atX=from;atX<to-.1;atX+=(to-from)/4)path+=`q${num((to-from)/16)} -4 ${num((to-from)/8)} 0t${num((to-from)/8)} 0`;return`<path d="${path}" fill="none" stroke="${look==='outline'?INK:stroke}" stroke-width="${wide}" stroke-linecap="round"/>`};
const cloud=(fill='#fff')=>put('M-12 6C-18 6-18-2-12-3C-12-9-4-12 0-7C4-12 13-8 12-2C18-1 17 6 12 6Z',fill,1);
const openHand=(fill=SKIN[1])=>put('M-8 18V8C-12 4-15-1-14-3C-13-5-10-4-8 0V-12C-8-15-4-15-4-12V-3V-15C-4-18 0-18 0-15V-3V-13C0-16 4-16 4-13V-2V-9C4-12 8-12 8-9V6C8 11 6 13 6 18Z',fill,1);
const SITS={view:'front',arms:[[20,14],[20,14]],legs:[[70,6],[70,6]]};
const PICS={
yes:[TX('Yes'),()=>ring(0,0,18,1.2,'#dff1dc')+put('M-9 1L-3 8L10-8','none',4.4,look==='outline'?INK:'#2f8f45'),'talk'],
no:[TX('No'),()=>ring(0,0,18,1.2,'#fbe0de')+put('M-8-8L8 8M8-8L-8 8','none',4.4,look==='outline'?INK:'#c23b36'),'talk'],
want:[TX('I want'),()=>doll({view:'front',arms:[[52,120],[52,120]],legs:[[6,2],[6,2]]},0,'smile2',one=>place(0,one.shoulders[0][1]-4,'')),'talk'],
more:[TX('More'),()=>[[-11,9],[-11,1],[-11,-7]].slice(0,1).map(([atX,atY])=>slab(atX-5,atY-4,10,7,GOLD,1,2)).join('')+[9,1,-7].map(atY=>slab(5,atY-4,10,7,GOLD,1,2)).join('')+put('M-3-10H3M0-13V-7','none',2),'talk'],
finished:[TX('Finished'),()=>slab(-17,-12,34,26,'#dff1dc',1.2,3)+put('M-9 1L-3 7L9-6','none',3.4)+put('M-8-17H8','none',2),'talk'],
help:[TX('Help'),()=>doll({view:'front',arms:[[20,14],[168,176]],legs:[[5,2],[5,2]]},3,'scared',one=>place(one.hands[1][0]+9,one.hands[1][1]+3,letter('?',0,0,15))),'talk'],
stop:[TX('Stop'),()=>poly(Array.from({length:8},(_,index)=>[Math.cos((index+.5)*Math.PI/4)*19,Math.sin((index+.5)*Math.PI/4)*19]),RED,1.4)+letter('STOP',0,4,11.4,look==='outline'?INK:'#fff'),'talk'],
go:[TX('Go'),()=>ring(0,0,18,1.2,'#7cc47a')+put('M-8-3H2V-9L12 0L2 9V3H-8Z','#fff',1.1),'talk'],
wait:[TX('Wait'),()=>put('M-11-17H11M-11 17H11','none',2.6)+put('M-9-16C-9-7-2-4-2 0C-2 4-9 7-9 16H9C9 7 2 4 2 0C2-4 9-7 9-16Z','#fff',1.1)+put('M-6-8H6C5-5 1.4-3 .8-1H-.8C-1.4-3-5-5-6-8Z',GOLD,.5)+put('M-7 15.4C-6 11-2 9 0 7C2 9 6 11 7 15.4Z',GOLD,.5)+put('M0 0V7','none',.8),'talk'],
break:[TX('Break'),()=>slab(-16,-4,8,17,PLUM,1.1,3.6)+slab(8,-4,8,17,PLUM,1.1,3.6)+slab(-11,-16,22,20,'#c3b1e0',1.1,5)+slab(-9,2,18,9,PLUM,1.1,3)+put('M-12 13V18M12 13V18','none',2),'talk'],
hello:[TX('Hello'),()=>doll({view:'front',arms:[[18,12],[128,172]],legs:[[5,2],[5,2]]},1,'smile2',one=>put(`M${num(one.hands[1][0]+6)} ${num(one.hands[1][1]-5)}q4 5 1 10M${num(one.hands[1][0]+10)} ${num(one.hands[1][1]-7)}q6 7 1 15`,'none',1)),'talk'],
please:[TX('Please'),()=>doll({view:'front',arms:[[24,-142],[24,-142]],legs:[[5,2],[5,2]]},5,'smile'),'talk'],
thanks:[TX('Thank you'),()=>put('M0 16C-22 2-17-14-8-14C-3-14 0-10 0-8C0-10 3-14 8-14C17-14 22 2 0 16Z',PINK,1.2),'talk'],
talk:[TX('Talk'),()=>put('M-17-14H17V7H-1L-9 16V7H-17Z','#fff',1.3)+[-9,0,9].map(atX=>disc(atX,-3.5,2)).join(''),'talk'],
listen:[TX('Listen'),()=>put('M-6 17C-2 18 1 15 1 11C1 6 8 4 8-4C8-12 2-17-4-17C-11-17-15-12-15-6','none',7.6)+put('M-6 17C-2 18 1 15 1 11C1 6 8 4 8-4C8-12 2-17-4-17C-11-17-15-12-15-6','none',5.6,look==='outline'?'#fff':SKIN[1])+put('M-9-5C-9-9-6-11-4-11C-1-11 2-8 2-5C2-1-4 0-4 5','none',1.4)+put('M13-9Q17-3 13 4M17-12Q23-3 17 7','none',1.2),'talk'],
look:[TX('Look'),()=>put('M-19 0Q0-20 19 0Q0 20-19 0Z','#fff',1.3)+ring(0,0,7.6,1.1,BLUE1)+disc(0,0,3.6)+disc(2,-2,1.2,'#fff')+put('M-14-10L-17-14M-5-14L-6-18M5-14L6-18M14-10L17-14','none',1.2),'talk'],
quiet:['Quiet',()=>place(0,-3,faceFront({...CAST[3]},'flat'),1.35)+limb('M0 14V3',4.4,SKIN[0],1)+put('M-6 19.4V15C-6 11 6 11 6 15V19.4Z',SKIN[0],1.1)+put('M-2 14.4V19M2 14.4V19','none',.8),'talk'],
loud:[TX('Too loud'),()=>put('M-17-6H-9L1-14V14L-9 6H-17Z',DARKER,1.1)+put('M6-7Q10 0 6 7M10-11Q16 0 10 11M14-15Q22 0 14 15','none',1.6,look==='outline'?INK:RED),'talk'],
myturn:['My turn',()=>doll({view:'front',arms:[[18,12],[40,-120]],legs:[[5,2],[5,2]]},4,'smile2'),'talk'],
yourturn:[TX('Your turn'),()=>doll({view:'side',arms:[[6,12],[88,90]],legs:[[4,0],[-4,-4]]},4,'smile'),'talk'],
happy:[TX('Happy'),()=>bigFace('smile2',0),'feel'],
sad:['Sad',()=>place(0,1,faceFront({...CAST[5],tear:true},'sad'),1.5),'feel'],
angry:['Angry',()=>bigFace('angry',3),'feel'],
scared:['Scared',()=>place(0,2,faceFront({...CAST[1]},'scared'),1.3),'feel'],
tired:[TX('Tired'),()=>bigFace('shut',4)+letter('z',14,-11,8)+letter('z',18.4,-16,5.6),'feel'],
calm:['Calm',()=>bigFace('shut',2),'feel'],
sick:[TX('Sick'),()=>place(-2,1,faceFront({...CAST[0],skin:look==='outline'?'#fff':'#dbe3b0'},'flat'),1.45)+limb('M2 9L15 15',2,'#fff',.9)+disc(16,15.4,2,RED,.7),'feel'],
hurt:[TX('Hurt'),()=>place(0,0,slab(-18,-6,36,12,'#eac39d',1.1,6)+slab(-6,-6,12,12,'#fff6ea',.8,1)+[[-2.6,-2.6],[2.6,-2.6],[-2.6,2.6],[2.6,2.6]].map(([atX,atY])=>disc(atX,atY,.8)).join(''),1,-35),'feel'],
hot:[TX('Hot'),()=>slab(-3.6,-17,7.2,25,'#fff',1.2,3.6)+disc(0,11,6.6,RED,1.2)+slab(-1.6,-12,3.2,20,RED,0,1)+put('M7-13H11M7-8H11M7-3H11','none',1)+[-14,14].map(atX=>put(`M${atX} 14q-3-4 0-8t0-8`,'none',1.3)).join(''),'feel'],
cold:[TX('Cold'),()=>Array.from({length:6},(_,index)=>place(0,0,put('M0 0V-17M0-11L-4-15M0-11L4-15M0-6L-3-9M0-6L3-9','none',1.5,look==='outline'?INK:'#3d7fb8'),1,index*60)).join(''),'feel'],
hungry:[TX('Hungry'),()=>doll({view:'front',arms:[[30,-72],[30,-72]],legs:[[5,2],[5,2]]},3,'open'),'feel'],
toilet:[TX('Toilet'),()=>slab(-14,-17,10,15,'#fff',1.1,2)+put('M-12-2H12C13 5 7 9 2 10V17H-9V8C-11 6-12 2-12-2Z','#fff',1.1)+egg(1,-3,13,3.4,LIGHT,1.1)+put('M-11-13H-8','none',1.2),'body'],
wash:[TX('Wash hands'),()=>put('M-18-12H-5C1-12 3-8 3-4H-3C-3-6-5-6.4-7-6.4H-18Z',LIGHT,1.1)+put('M-12-12V-17M-16-17H-8','none',1.8)+drop(0,3,2)+place(1,12,both(side=>egg(4.6*side,0,7.4,4.4,SKIN[2],1,side*-16)))+[[11,2,2.6],[15,7,1.8],[-11,4,2.2],[8,-3,1.4]].map(([atX,atY,size])=>ring(atX,atY,size,.8,SKY)).join(''),'body'],
teeth:[TX('Brush teeth'),()=>place(0,2,slab(-19,-2,29,4.4,BLUE1,1,2)+slab(8,-2,11,4.4,LIGHT,1,1)+slab(9,-8,9.4,6,'#fff',1,1)+put('M12-8V-2M15-8V-2','none',.6)+put('M9-9Q11-13 14-10.4Q16-13 19-9.4','none',2.2,look==='outline'?INK:'#5bb8a8'),1,-24)+drop(-10,-12,2,SKY),'body'],
bath:[TX('Bath'),()=>put('M-18 1H18C18 9 14 13 10 13H-10C-14 13-18 9-18 1Z','#fff',1.2)+put('M-10 13V17M10 13V17','none',2)+[[-10,-3,4],[-3,-5,5],[5,-3,4],[11,-4,3],[2,-11,2.4]].map(([atX,atY,size])=>ring(atX,atY,size,.9,SKY)).join('')+put('M-15 1V-14C-15-18-9-18-9-14','none',1.8),'body'],
sleep:['Sleep',()=>slab(-19,2,38,8,BLUE1,1.1,2)+put('M-19-8V16M19-1V16','none',2.4)+egg(-11,0,6,3.6,'#fff',1)+place(-10,-3,faceSide({...CAST[0]},'shut'),.62,-80)+put('M-5 2C-4-6 14-5 18 2Z','#9cc4ea',1.1)+letter('z',4,-9,7)+letter('z',10,-14,5.4),'body'],
drink:[TX('Drink'),()=>put('M-10-8H10L7 17H-7Z',SKY,1.2)+put('M-9.4-2H9.4L7 17H-7Z',ORANGE,.8)+put('M2 6L6-17L12-19','none',1.6),'food'],
water:['Water',()=>put('M-7-10H7C9-6 9-4 9-2V15Q9 18 6 18H-6Q-9 18-9 15V-2C-9-4-9-6-7-10Z',SKY,1.2)+slab(-5,-17,10,6,BLUE1,1.1,1)+drop(0,5,4.6),'food'],
milk:[TX('Milk'),()=>poly([[-10,-6],[10,-6],[10,18],[-10,18]],'#fff',1.2)+poly([[-10,-6],[-6,-14],[6,-14],[10,-6]],BLUE1,1.2)+slab(-6,-18,12,4,'#fff',1.1,.6)+letter('milk',0,8,8),'food'],
eat:[TX('Eat'),()=>ring(0,0,12,1.2,'#fff')+ring(0,0,7.6,.8,LIGHT)+put('M-17-14V-6M-14.6-14V-6M-19.4-14V-6M-19.4-6Q-17-2-14.6-6M-17-4V15','none',1.2)+put('M17-15C20-11 20-4 17-1V15M17-15V-1','none',1.4),'food'],
snack:[TX('Snack'),()=>ring(0,0,16,1.2,'#d9a566')+[[-6,-6],[5,-8],[8,3],[-1,1],[-8,6],[2,9]].map(([atX,atY])=>disc(atX,atY,2.2,'#5a3620',.4)).join(''),'food'],
apple:[TX('Lunch'),()=>put('M0-8C-6-13-17-9-15 3C-14 12-7 18-3 16.6Q0 15.4 3 16.6C7 18 14 12 15 3C17-9 6-13 0-8Z',RED,1.2)+put('M0-8Q0-14 2-17','none',1.8)+put('M2-13C6-19 12-17 13-15C10-11 5-11 2-13Z',GREEN,1),'food'],
sandwich:[TX('Sandwich'),()=>poly([[-18,-4],[0,-15],[18,-4],[18,0],[-18,0]],'#f3dcae',1.1)+slab(-18,0,36,4,GREEN,1,2)+slab(-17,4,34,3,RED,.8,1)+slab(-18,7,36,6,'#f3dcae',1.1,2),'food'],
banana:[TX('Banana'),()=>put('M-15-9C-12 8 4 16 17 7L18 3C7 6-5 0-9-12L-12-15Z',GOLD,1.2)+put('M-12-15L-9-12','none',2.6)+put('M-11-6C-6 6 6 10 16 5','none',.7),'food'],
bus:[TX('Bus'),()=>slab(-19,-11,38,21,GOLD,1.2,3)+[-16,-8,0].map(atX=>slab(atX,-8,6.4,7,SKY,.8,1)).join('')+slab(9,-8,7,12,SKY,.8,1)+put('M-19 3H8','none',1)+both(side=>ring(10*side,11,4.4,1.2,DARKER)+disc(10*side,11,1.6,'#fff')),'place'],
car:[TX('Car'),()=>put('M-19 7V0L-12-1L-7-9H6L12-1L19 1V7Z',RED,1.2)+put('M-9-1L-6-7H-1V-1ZM1-7H5L9-1H1Z',SKY,.8)+both(side=>ring(10*side,8,4.6,1.2,DARKER)+disc(10*side,8,1.7,'#fff')),'place'],
walk:[TX('Walk'),()=>doll({view:'side',lean:3,arms:[[34,56],[-30,-8]],legs:[[-24,-38],[26,12]],feet:[62,96]},0,'smile'),'place'],
house:['Home',()=>poly([[-15,18],[-15,-2],[15,-2],[15,18]],'#fbe7c4',1.2)+poly([[-19,-1],[0,-18],[19,-1]],RED,1.2)+slab(-4,5,8,13,WOOD,1,.6)+slab(-12.4,3,6,6,SKY,.8,.6)+slab(6.4,3,6,6,SKY,.8,.6)+disc(2,12,.8),'place'],
school:[TX('School'),()=>slab(-19,-3,38,20,'#e9b89a',1.2,1)+poly([[-8,-3],[0,-12],[8,-3]],'#c9705a',1.2)+put('M0-12V-19','none',1.1)+poly([[0,-19],[8,-17],[0,-14.6]],BLUE1,.8)+slab(-3.6,6,7.2,11,WOOD,1,.5)+[-16,-10,6.4,12.4].map(atX=>slab(atX,2,4,5,SKY,.8,.4)).join('')+ring(0,-5,2.2,.8,'#fff'),'place'],
sun:[TX('Outside'),()=>Array.from({length:8},(_,index)=>place(0,0,put('M0-13V-18.4','none',2),1,index*45)).join('')+ring(0,0,9.4,1.2,GOLD),'place'],
playground:[TX('Playground'),()=>put('M-18 18V-13H-6V18M-18 6H-6M-18 0H-6M-18 12H-6','none',1.7)+slab(-19,-15,14,4,GREEN,1.1,1)+put('M-6-10C4-10 4 14 18 14V18H12C0 18 0-4-6-4Z',ORANGE,1.2),'place'],
swing:[TX('Swing'),()=>put('M-18 18L-10-16H10L18 18','none',2)+put('M-5-16V8M5-16V8','none',1.1)+slab(-7,7,14,3.4,ORANGE,1.1,1),'place'],
people:[TX('Circle time'),()=>place(-9,9,faceFront({...CAST[0]},'smile'),.66)+place(9,9,faceFront({...CAST[1]},'smile'),.66)+place(0,-8,faceFront({...CAST[2]},'smile'),.66),'place'],
pool:[TX('Swim'),()=>place(4,10,person({view:'side',lean:74,nod:-44,arms:[[96,92],[150,96]],legs:[[-80,-86],[-88,-94]],feet:[-90,-90]},{...CAST[3],hair:'short',shirt:RED,legs:BLUE1},'smile').body,.46)+`<path d="M-20 1.6H20V19H-20Z" fill="${tone(SKY)}"/>`+wave(2,-20,20)+wave(9,-20,20)+wave(16,-20,20),'place'],
store:[TX('Store'),()=>slab(-16,-4,32,21,'#fbe7c4',1.2,1)+[0,1,2,3].map(index=>put(`M${-18+index*9}-14H${-9+index*9}V-5Q${-13.5+index*9} 0 ${-18+index*9}-5Z`,index%2?'#fff':RED,1)).join('')+slab(-12,3,11,8,SKY,1,.6)+slab(4,3,8,14,WOOD,1,.6),'place'],
book:[TX('Read'),()=>put('M0-9C-5-14-13-13-19-12V12C-13 11-5 10 0 15C5 10 13 11 19 12V-12C13-13 5-14 0-9Z','#fff',1.2)+put('M0-9V15','none',1.1)+put('M-15-6Q-9-7-4-4M-15 0Q-9-1-4 2M-15 6Q-9 5-4 8M15-6Q9-7 4-4M15 0Q9-1 4 2M15 6Q9 5 4 8','none',.9),'learn'],
pencil:[TX('Write'),()=>place(0,0,poly([[-19,0],[-11,-4.4],[-11,4.4]],'#f3dcae',1.1)+slab(-11,-4.4,24,8.8,GOLD,1.1,0)+slab(13,-4.4,3,8.8,LIGHT,1,0)+slab(16,-4.4,4,8.8,PINK,1.1,1)+poly([[-19,0],[-16,-1.7],[-16,1.7]],INK,.6)+put('M-11 0H13','none',.7),1,-45),'learn'],
numbers:['Math',()=>slab(-19,-12,38,24,'#e3eefb',1.2,5)+letter('123',0,6.4,18),'learn'],
music:[TX('Music'),()=>put('M-6 11V-13L14-17V7','none',1.8)+put('M-6-13L14-17V-11L-6-7Z',INK,.8)+egg(-10,12,5,3.8,INK,.6,-20)+egg(10,8,5,3.8,INK,.6,-20),'learn'],
flask:[TX('Science'),()=>put('M-5-17V-5L-16 16H16L5-5V-17','#fff',1.2)+put('M-10.6 6Q-5 3 0 6T10.6 6L16 16H-16Z',GREEN,.8)+put('M-8-17H8','none',2.2)+[[-4,11,2],[4,10,1.4],[1,0,1.4]].map(([atX,atY,size])=>ring(atX,atY,size,.7,'#fff')).join(''),'learn'],
brush:[TX('Art'),()=>place(0,0,slab(-4,-2,23,4,WOOD,1,2)+slab(-10,-4,7,8,LIGHT,1,.6)+put('M-10-4.4C-15-4-19-1-20 0C-19 1-15 4-10 4.4Z',RED,1),1,-45)+put('M-17 16Q-8 11 0 16T17 13','none',2.6,look==='outline'?GREY:RED),'learn'],
computer:[TX('Computer'),()=>slab(-18,-15,36,24,DARKER,1.2,2)+slab(-15.4,-12.4,30.8,18.8,SKY,.7,1)+put('M-3 9L-5 16H5L3 9Z',LIGHT,1.1)+put('M-11 17H11','none',2.2),'learn'],
tablet:[TX('Tablet'),()=>slab(-13,-18,26,36,DARKER,1.2,3)+slab(-10.4,-14.4,20.8,27,SKY,.7,1)+disc(0,15.4,1.2,'#fff')+poly([[-3.6,-6],[6,-1],[-3.6,4]],'#fff',1),'learn'],
ball:[TX('Gym'),()=>ring(0,0,17,1.2,ORANGE)+put('M-17 0H17M0-17V17M-12-12Q-3 0-12 12M12-12Q3 0 12 12','none',1),'learn'],
scissors:[TX('Cut'),()=>put('M-3 3L12-17M3 3L-12-17','none',3.6,'#6b7890')+ring(-8,10,5.4,2.6,'#fff',look==='outline'?INK:RED)+ring(8,10,5.4,2.6,'#fff',look==='outline'?INK:RED)+disc(0,-1,1.3),'learn'],
glue:[TX('Glue'),()=>place(0,1,slab(-7,-6,14,23,'#fff',1.2,2)+slab(-6.4,-11,12.8,5,LIGHT,1,1)+slab(-5,-17,10,7,'#fdf3cf',1.1,3)+slab(-7,0,14,10,BLUE1,.9,0)+letter('glue',0,7.2,6,look==='outline'?INK:'#fff')),'learn'],
blocks:[TX('Blocks'),()=>slab(-17,1,16,16,RED,1.2,1)+slab(1,1,16,16,BLUE1,1.2,1)+slab(-8,-16,16,16,GOLD,1.2,1)+letter('A',0,-4,11)+letter('B',-9,13,11)+letter('C',9,13,11),'play'],
puzzle:[TX('Puzzle'),()=>put('M-14-12H-4C-6-19 4-19 2-12H13V-2C20-4 20 7 13 5V16H-14V5C-7 7-7-4-14-2Z',GREEN,1.2),'play'],
game:[TX('Game'),()=>place(-6,4,slab(-10,-10,20,20,'#fff',1.2,4)+[[-5,-5],[0,0],[5,5]].map(([atX,atY])=>disc(atX,atY,2)).join(''),1,-10)+place(10,-8,slab(-7,-7,14,14,RED,1.2,3)+[[-3,-3],[3,3],[3,-3],[-3,3]].map(([atX,atY])=>disc(atX,atY,1.4,'#fff')).join(''),1,14),'play'],
toy:[TX('Toy'),()=>place(0,14,both(side=>disc(6*side,-24,3.8,'#c98f5a',1))+egg(0,-4,9,8,'#c98f5a',1)+both(side=>egg(9*side,-7,3.2,5,'#c98f5a',1)+egg(5*side,2,4,3,'#c98f5a',1))+disc(0,-18,8.6,'#c98f5a',1)+egg(0,-15,3.8,3,'#f0d9b8',.7)+disc(-3.4,-20,1)+disc(3.4,-20,1)+disc(0,-16.4,1.2)),'play'],
bubbles:[TX('Bubbles'),()=>[[-7,4,8],[8,-6,9],[10,11,5],[-9,-12,4.4],[0,16,2.6]].map(([atX,atY,size])=>ring(atX,atY,size,1,SKY)+put(`M${atX-size*.5} ${atY-size*.2}Q${atX-size*.4} ${atY-size*.6} ${atX} ${atY-size*.6}`,'none',.9)).join(''),'play'],
star:[TX('Special'),()=>poly(starPath(0,2,19),GOLD,1.3),'play'],
coat:[TX('Coat'),()=>put('M-7-16L-18-4L-13 1L-10-3V17H10V-3L13 1L18-4L7-16Q0-10-7-16Z',BLUE1,1.2)+put('M0-12V17','none',1)+[-5,2,9].map(atY=>disc(2.6,atY,1)).join('')+put('M-7 8H-3M7 8H3.8','none',1.1),'wear'],
boots:[TX('Boots'),()=>both(side=>put(side>0?'M3-14H12V6Q19 8 19 14V16H3Z':'M-16-14H-7V6Q0 8 0 14V16H-16Z',side>0?GREEN:'#7fc07a',1.2)+put(side>0?'M3 13H19M3-9H12':'M-16 13H0M-16-9H-7','none',1)),'wear'],
hat:['Hat',()=>put('M-14 5C-15-16 15-16 14 5Z',PLUM,1.2)+slab(-17,4,34,8,'#c3b1e0',1.2,4)+disc(0,-13,4.4,'#fff',1.1)+put('M-8 4V12M0 4V12M8 4V12','none',.7),'wear'],
shoes:[TX('Shoes'),()=>put('M-17 10V-6H-7L-5 1C1 3 14 3 16 10Z',BLUE1,1.2)+slab(-18,10,36,4,'#fff',1.1,2)+put('M-5-3L0-6M-3 0L3-3M1 2L6-1','none',1.2),'wear'],
backpack:[TX('Backpack'),()=>put('M-13 17V-4C-13-15 13-15 13-4V17Z',RED,1.2)+put('M-5-12C-5-18 5-18 5-12','none',1.8)+slab(-8.4,2,16.8,11,'#eb8d86',1.1,2)+put('M-8.4 6H8.4M-7-4H7','none',1)+put('M-13 2C-18 3-18 12-13 14M13 2C18 3 18 12 13 14','none',1.8),'wear'],
line:[TX('Line up'),()=>[-13,0,13].map((atX,index)=>place(atX,17,person({view:'side',arms:[[8,14],[-4,4]],legs:[[4,0],[-4,-4]]},CAST[[0,1,5][index]]).body,.4)).join(''),'move'],
sit:[TX('Sit'),()=>doll({view:'side',arms:[[36,60],[30,58]],legs:[[88,2],[84,-2]],feet:[90,90]},5,'smile','',one=>put(`M-7 ${num(one.hip[1]+7)}H14M-7 ${num(one.hip[1]-22)}V-1M12 ${num(one.hip[1]+7)}V-1`,'none',3)),'move'],
stand:[TX('Stand'),()=>doll({view:'front',arms:[[12,8],[12,8]],legs:[[4,1],[4,1]]},5,'smile'),'move'],
handup:[TX('Hand up'),()=>doll({view:'front',arms:[[14,10],[172,178]],legs:[[4,1],[4,1]]},1,'smile'),'move'],
run:[TX('Run'),()=>doll({view:'side',lean:12,arms:[[62,140],[-46,40]],legs:[[-36,-96],[62,2]],feet:[20,92]},3,'smile'),'move'],
dance:[TX('Dance'),()=>doll({view:'front',lean:6,arms:[[150,190],[70,140]],legs:[[24,6],[14,2]]},1,'smile2'),'move'],
hug:[TX('Hug'),()=>place(-5.4,17,person({view:'side',arms:[[60,80],[60,80]],legs:[[4,0],[-2,-2]]},CAST[0],'smile').body,.42)+`<g transform="scale(-1 1)">`+place(-5.4,17,person({view:'side',arms:[[74,86],[66,84]],legs:[[4,0],[-2,-2]]},CAST[2],'smile').body,.42)+'</g>','move'],
highfive:[TX('High five'),()=>place(0,1,openHand(SKIN[2]))+put('M-15-13L-18-17M14-13L18-17M15-5L19-6','none',1.4),'move'],
friend:[TX('Friend'),()=>place(-9,17,person({view:'front',arms:[[16,12],[30,24]],legs:[[4,1],[4,1]]},CAST[0],'smile2').body,.42)+place(9,17,person({view:'front',arms:[[30,24],[16,12]],legs:[[4,1],[4,1]]},CAST[1],'smile2').body,.42),'who'],
teacher:[TX('Teacher'),()=>slab(-19,-17,24,17,'#3f7d63',1.2,1)+letter(TX('ABC'),-7,-6,7,look==='outline'?INK:'#fff')+place(11,18,person({view:'front',arms:[[60,120],[14,10]],legs:[[4,1],[4,1]]},{...CAST[2],legs:'#6b5a8a'},'smile').body,.41),'who'],
family:['Family',()=>place(-11,18,person({view:'front',arms:[[12,8],[24,20]],legs:[[4,1],[4,1]]},{...CAST[4],legs:'#5a6a88'},'smile').body,.44)+place(11,18,person({view:'front',arms:[[24,20],[12,8]],legs:[[4,1],[4,1]]},{...CAST[5]},'smile').body,.44)+place(0,18,person({view:'front',arms:[[20,16],[20,16]],legs:[[4,1],[4,1]]},CAST[1],'smile2').body,.28),'who'],
doctor:[TX('Nurse'),()=>place(-6,18,person({view:'front',arms:[[14,10],[40,110]],legs:[[4,1],[4,1]]},{...CAST[3],shirt:'#eaf5f2',legs:'#5bb8a8'},'smile').body,.42)+slab(6,-14,13,13,'#fff',1.1,2)+put('M12.5-12V-3M8-7.5H17','none',2.8,look==='outline'?INK:RED),'who'],
dog:[TX('Dog'),()=>put('M-13-8C-20-10-20 6-14 8C-10 6-10-2-9-6Z','#8f5a2b',1.1)+put('M13-8C20-10 20 6 14 8C10 6 10-2 9-6Z','#8f5a2b',1.1)+put('M-11-8C-8-15 8-15 11-8C13 0 11 9 6 13C2 16-2 16-6 13C-11 9-13 0-11-8Z','#d9a566',1.2)+egg(0,8,6,5,'#f3dcae',.9)+egg(0,4.6,2.6,1.9,INK,.4)+put('M0 6.6V9M0 9Q-3 12-5 9.4M0 9Q3 12 5 9.4','none',.9)+disc(-5,-2,1.6)+disc(5,-2,1.6),'who'],
cat:['Cat',()=>poly([[-13,-3],[-13,-18],[-3,-10]],ORANGE,1.2)+poly([[13,-3],[13,-18],[3,-10]],ORANGE,1.2)+egg(0,3,15,13,ORANGE,1.2)+put('M-1.6 5H1.6L0 7ZM0 7V9M0 9Q-3 12-5 9.6M0 9Q3 12 5 9.6','none',.9)+disc(-6,0,1.7)+disc(6,0,1.7)+put('M-9 6L-19 4M-9 8L-19 10M9 6L19 4M9 8L19 10','none',.9),'who'],
rain:[TX('Rain'),()=>place(0,-6,cloud('#d3dbe6'))+[[-9,9],[0,12],[9,9],[-4,17],[5,18]].map(([atX,atY])=>put(`M${atX} ${atY-4}L${atX-2} ${atY}`,'none',1.8,look==='outline'?INK:'#3d7fb8')).join(''),'world'],
snow:[TX('Snow'),()=>disc(0,9,10,'#fff',1.2)+disc(0,-7,7,'#fff',1.2)+disc(-2.4,-9,1)+disc(2.4,-9,1)+poly([[0,-7],[6,-5.6],[0,-4.6]],ORANGE,.7)+[4,9,14].map(atY=>disc(0,atY,1)).join('')+put('M-9 5L-18-1M9 5L18-1','none',1.4)+slab(-6,-20,12,7,DARKER,1,1)+put('M-9-13H9','none',1.8),'world'],
bell:[TX('Bell'),()=>put('M-14 10C-9 5-11-13 0-13C11-13 9 5 14 10Z',GOLD,1.2)+disc(0,13,3,GOLD,1.1)+put('M0-13V-17','none',2.2)+put('M-15-9Q-19-4-17 2M15-9Q19-4 17 2','none',1.2),'world'],
alarm:[TX('Fire bell'),()=>slab(-11,-12,22,28,RED,1.2,2)+letter('FIRE',0,-4,7,look==='outline'?INK:'#fff')+slab(-6,2,12,4.4,'#fff',1,1)+put('M0 6V11','none',2,look==='outline'?INK:'#fff')+put('M-14-14L-18-18M14-14L18-18M-15-6L-20-7M15-6L20-7','none',1.6),'world'],
clock:['Time',()=>clock(0,0,18,{time:[10,10],numbers:false}),'world'],
door:[TX('Door'),()=>slab(-11,-18,22,36,WOOD,1.3,1)+slab(-7,-14,14,12,'#d9a978',.9,.6)+slab(-7,2,14,12,'#d9a978',.9,.6)+disc(8.6,1,1.4,GOLD,.7),'world'],
light:[TX('Light'),()=>put('M-6 8C-7 3-12 0-12-6C-12-22 12-22 12-6C12 0 7 3 6 8Z','#fdf0b8',1.2)+slab(-5,8,10,8,LIGHT,1.1,1.6)+put('M-5 12H5','none',1)+put('M-3 8V-3L0 0L3-3V8','none',1),'world'],
phone:[TX('Phone'),()=>slab(-9,-18,18,36,DARKER,1.2,3)+slab(-6.6,-13,13.2,23,SKY,.7,.6)+disc(0,14,1.7,'#fff')+put('M-3-15.6H3','none',.9,'#fff'),'world'],
gift:[TX('Present'),()=>slab(-15,-4,30,21,BLUE1,1.2,1)+slab(-17,-9,34,7,'#9cc4ea',1.2,1)+slab(-3,-9,6,26,RED,1,0)+put('M0-9C-12-10-12-19-6-18C-2-17 0-12 0-9C0-12 2-17 6-18C12-19 12-10 0-9Z',RED,1.1),'world'],
cake:[TX('Birthday'),()=>slab(-16,1,32,15,PINK,1.2,2)+put('M-16 4Q-12 10-8 4T0 4T8 4T16 4V1H-16Z','#fff',.9)+[-8,0,8].map(atX=>slab(atX-1.2,-9,2.4,10,BLUE1,.8,.4)+drop(atX,-12,1.6,GOLD)).join('')+put('M-19 16H19','none',1.8),'world'],
calendar:[TX('Today'),()=>slab(-16,-13,32,30,'#fff',1.2,2)+slab(-16,-13,32,8,RED,1.1,2)+put('M-8-17V-10M8-17V-10','none',2.2)+[0,1,2].map(row=>[0,1,2,3].map(col=>slab(-12.6+col*6.6,-1.6+row*5.6,5,4,row===1&&col===2?GOLD:LIGHT,.5,.4)).join('')).join(''),'world'],
mask:[TX('Tissue'),()=>slab(-16,2,32,15,BLUE1,1.2,2)+egg(0,3,9,2.4,DARKER,1)+put('M-7 3C-9-6-5-10-8-16C-2-13 2-18 8-15C5-9 9-5 7 3Z','#fff',1.1),'body'],
medicine:[TX('First aid'),()=>slab(-16,-9,32,24,'#fff',1.2,3)+put('M-6-9V-14H6V-9','none',2)+put('M0-4V10M-7 3H7','none',4.6,look==='outline'?INK:RED),'body'],
breathe:[TX('Breathe'),()=>place(-5,1,faceSide({...CAST[2]},'blow'),1.3)+put('M11 4H18M11 8Q16 9 18 12M11 0Q16-1 18-4','none',1.3,look==='outline'?INK:'#3d7fb8'),'body'],
headphones:[TX('Headphones'),()=>put('M-14 6V0C-14-19 14-19 14 0V6','none',3)+slab(-18,2,8,14,PLUM,1.2,3)+slab(10,2,8,14,PLUM,1.2,3),'feel'],
wheelchair:[TX('Wheelchair'),()=>place(-3,18,ring(0,-13,12.4,1.7,'none')+disc(0,-13,1.8)+put('M-6-32V-18H11L14-3H19','none',2.4)+put('M-6-32H-10','none',2.2)+ring(14,-3,2.8,1.4,'#fff')),'move']
};
const PICGROUPS={talk:TX('Talking'),feel:TX('Feelings'),body:TX('Body care'),food:TX('Food and drink'),place:TX('Places and travel'),learn:'School work',play:'Play',wear:TX('Clothes'),move:TX('Moving'),who:TX('People and pets'),world:TX('Weather and things')};
const pic=(name,atX,atY,size)=>place(atX,atY,PICS[name][1](),+(size/40).toFixed(3));
const picWord=name=>PICS[name][0];
// --- the texts: change the words here ---
const TEXTS={
k2:`@unit 1
@sheet I can learn new things
Trace the path. The more you walk on it, the easier it gets.
:: path
# Something I can do now
[[ 48 | Draw it.
# Something I am still learning
[[ 48 | Draw it.
@plan
Goal: Children say that practice makes hard things easier.
Need: Two sheets of paper, crayons, the picture page
1. Fold a sheet of paper once and let it spring open. Fold it on the same line five more times. Ask what changed. It folds more easily each time.
2. Say: "Your brain works a little like that. When you do something again and again, it gets easier."
3. Tell a short story about a child who could not zip a coat in fall, and could by spring. Ask what happened in between.
4. Teach the word "yet". Say: "I can't do it." Children answer: "Yet!"
5. Children fill in the picture page and tell a partner about it.
? What was hard for you when you were little?
? Who helped you practise?
Close: Everyone names one thing they will practise this week.
Chat: "Show me something you can do now that you could not do last year."
Adapt: Children who do not want to draw can act it out or tell you, and you write it.
@unit 2
@sheet How do I feel?
Draw a line from each face to its word.
:: facewords
# Where do I feel it?
Colour the parts of the body where you feel a big feeling.
:: body 92
@plan
Goal: Children name five feelings and point to where they feel them.
Need: A mirror if you have one, the picture page, crayons
1. Make a happy face. Children copy it and name it. Do the same with sad, angry, scared and calm.
2. Say: "All feelings are allowed. Not everything we do with them is allowed."
3. Ask: "When you are scared, what does your tummy do? What do your hands do?" Point to each part together.
4. Show small, middle and big with your hands. Name an invented event, such as a broken crayon. Children show how big the feeling might be. Point out that people are different.
5. Children do the picture page.
? Can you feel two things at once?
? How can you tell how a friend feels? Could you be wrong?
Close: Children show the size of their feeling now, with their hands. They may pass.
Chat: "If your feeling had a colour, what would it be? How big is it?"
Adapt: Some children do not notice body feelings, or read faces easily. That is fine. Give them the words and the pictures, and do not test them.
@unit 3
@sheet Think, feel, do
Mia's tower fell down. Look at what happened next.
:: loopkids
# Now you try
Your block tower falls down. Draw what you could think, feel and do.
:: draw3 I think | I feel | I do
@plan
Goal: Children see that what we think can change how we feel and what we do.
Need: Two puppets or toys, blocks, the picture page
1. Build a small tower with a puppet. Let it fall.
2. Puppet one says: "I am no good at this!" It feels sad and walks away. Puppet two says: "Oops! I can build it again." It feels better and tries again.
3. Ask: "The same thing happened to both. What was different?" Help children find the answer: what they were thinking.
4. Try another one: it rains at recess. What could each puppet think?
5. Children do the picture page.
? Which thought helped?
? Is it all right to feel sad when a tower falls? (Yes.)
Close: Say together, with actions: "I think (touch head), I feel (touch heart), I do (wave hands)."
Chat: "What did your brain say to you when that happened?"
Adapt: Use real toys, not only words. Keep to things that happen at school, not at home.
@unit 4
@sheet Calm my body
Put your finger on the star. Trace the square. Breathe in, then out.
:: breathe 88
# Squeeze and let go
Be a stiff robot. Then be a floppy rag doll. Do it three times.
:: robot
@plan
Goal: Children use slow breathing and loose muscles to settle down.
Need: Space to stand, the picture page
1. Practise when everyone is already calm. That makes it easier to use later.
2. Children put one hand on their tummy. Breathe in through the nose and feel the hand move. Breathe out slowly, like blowing on hot soup.
3. Trace the square on the page together, three times around.
4. Play robot and rag doll. Squeeze every muscle for a count of three, then flop.
5. Ask which one they liked better. Both are good.
? When could you use this?
? Could you do it so that no one can see?
Close: Three slow breaths together before the next activity.
Chat: "Let's do it together first. Then we can talk."
Adapt: No one has to close their eyes or hold their breath. If breathing feels odd to a child, use rag doll, a slow walk or a drink of water.
@unit 5
@sheet Things that help me feel good
Draw one thing in each box. Then do one of them today.
:: draw4 Something fun | Something with a friend | Something that moves my body | Something that helps someone
[] I did it!
How did I feel after? Circle a face.
:: faces3
@plan
Goal: Children find that doing something can change how they feel.
Need: Music, the picture page
1. Children show how they feel now with thumbs up, down or sideways.
2. Dance or stretch to one song together.
3. Do the thumbs again. Ask who changed. Some will not have changed, and that is fine.
4. Say: "Sometimes we wait to feel good before we play. But often we play first, and the good feeling comes after."
5. Children draw four things, and choose one to do today.
? What do you like to do when you are sad?
? What can you do that costs nothing?
Close: Later that day, ask who did theirs and how they felt.
Chat: "Let's pick one small thing to do together before we talk."
Adapt: Choose ideas that need no money, no special place and no grown-up who may be busy.
@unit 6
@sheet Thought bubbles
A thought is something your brain says to you. No one else can hear it.
Leo is learning to skip rope. What could he be thinking?
:: bubbles2 A thought that helps | A thought that does not help
Tell a partner about your two thoughts.
@plan
Goal: Children know what a thought is, and that some thoughts help and some do not.
Need: A paper thought bubble on a stick, the picture page
1. Hold the paper bubble over your own head. Say a thought: "I wonder what is for lunch."
2. Pass it around. Children say any thought they like, or pass.
3. Hold it over a toy that is learning to skip rope. Try two thoughts: "I will never do it" and "I am getting better".
4. Ask which one would help the toy keep trying.
5. Children draw or say two thoughts for Leo.
? Do we choose every thought that pops up? (No.)
? Is a thought always true? Try this one: "There is an elephant behind me."
Close: Children say one helpful thought to the person beside them.
Chat: "If I held this bubble over your head, what would be in it?"
Adapt: You can write the words for the child. Drawing is just as good.
@unit 7
@sheet Thought detective
Zoe waves at a friend. The friend does not wave back. Zoe thinks: "She does not like me."
:: detective
1. What else could be true? Draw it.
[[ 58 |
2. What could Zoe do now? Draw it.
[[ 58 |
@plan
Goal: Children look for more than one reason before they decide.
Need: A magnifying glass or a paper one, the picture page
1. Say that a detective does not guess. A detective looks for clues.
2. Tell the story of Zoe. Ask for other reasons why the friend did not wave. Write or draw every idea.
3. Ask: "How could Zoe find out?" She could wave again, or say hello.
4. Try another one: someone bumps into you in the hall. Was it on purpose? What are the clues?
5. Children do the picture page.
? What clue would help us know?
? What if the friend really is cross? What could Zoe do then?
Close: Everyone looks through a pretend magnifying glass and says: "What else could it be?"
Chat: "Let's be detectives. What do we know? What are we guessing?"
Adapt: If a child tells you about real unkindness, believe it and deal with it. Detective work is not for talking a child out of a real problem.
@unit 8
@sheet What can I do with a worry?
:: worrykids
Draw your worry here. Then fold the page. The worry can stay there until it is time to talk.
[[ 88 | My worry
A grown-up I can tell: {70}
@plan
Goal: Children tell a grown-up about a worry, and know that some worries can wait.
Need: A box with a lid, small papers, the picture page
1. Say: "Everyone has worries. A worry is your brain saying: what if?"
2. Tell about an invented child who worries that her boots are lost. Can she do something? Yes: she can look, and she can ask.
3. Tell about a child who worries that it may rain on Saturday. Can he do something? No. He can let it wait and go and play.
4. Children draw a worry, fold it, and put it in the box or keep it.
5. Look at every paper the same day. Talk quietly with any child whose worry needs a grown-up.
? Who can you tell at school? Who can you tell at home?
? Where do you feel a worry?
Close: Shake the worry out of your hands and feet. Then play a game.
Chat: "Is this a worry we can do something about? Let's do one small thing."
Adapt: Tell the children before they draw that you will look at the papers. Follow your school's rules at once if a child may not be safe.
@unit 9
@sheet Stop, think, try
:: light
Sam and Ada both want the red ball.
# What could they do? Draw two ideas.
:: draw2 Idea 1 | Idea 2
Put a star on the idea that is safe and fair.
@plan
Goal: Children stop, think of two ideas and try one.
Need: Red, yellow and green circles, one ball, the picture page
1. Hold up the circles. Red: stop and take a breath. Yellow: think of two ideas. Green: try the best one.
2. Act out the ball problem with two children or two toys. Freeze at red.
3. Take every idea without judging it. Then ask of each one: "Is it safe? Is it fair?"
4. Act out one idea. Ask if it worked. If not, go back to yellow.
5. Children do the picture page.
? What if the first idea does not work?
? When do you need a grown-up right away?
Close: Put the three circles on the wall and use them when a real problem comes up.
Chat: "You are at red. Take a breath with me. What is yellow?"
Adapt: Give two picture choices to children who find it hard to think of ideas.
@unit 10
@sheet My brave steps
Start at the bottom. Take one small step at a time.
:: ladder 3 | Big step | Middle step | Small step
Draw yourself being brave.
[[ 70 |
@plan
Goal: Children face a small, safe fear one step at a time.
Need: Blocks to build three steps, a toy, the picture page
1. Tell about a toy that is scared of the big slide. It feels better when it walks away. Ask: "Will the slide be easier tomorrow?"
2. Build three steps with blocks. Step one: watch the slide. Step two: go down a small slide. Step three: go down the big slide while holding a hand.
3. Move the toy up. It stays on each step until it feels ready.
4. Say: "Brave does not mean you are not scared. It means you try a small step while you are a bit scared."
5. Children choose something small and safe, such as saying good morning to someone new.
? What helps you be brave?
? What if a step is too big? (Make a smaller one.)
Close: Clap for trying, not for being fearless.
Chat: "What is the tiniest step we could take together?"
Adapt: The child chooses the step. Never push, trick or surprise a child. Leave out real dangers. Pass on big fears to the family and the school counsellor.
@unit 11
@sheet I can ask for help
Trace the words. Then practise them with a partner.
:: trace Can you help me? | Please stop. | Can I play?
# People who help me
:: draw4 At school | At home | A friend | Someone else
@plan
Goal: Children use clear, kind words to ask, to say no and to join in.
Need: Two toys, the picture page, pencils
1. Show three voices with a toy: a mouse voice (too quiet), a lion voice (too loud) and a people voice (clear and kind).
2. Children say "Can I play?" in each voice. Ask which one works best.
3. Practise "Please stop" with a flat hand and a steady voice.
4. Say: "If you say stop and it does not stop, tell a grown-up. That is not tattling."
5. Children trace the words and draw their helpers.
? What if they say no when you ask to play?
? What do you do if a grown-up is busy?
Close: Each child asks a partner for one small thing, and says thank you.
Chat: "Let's practise what you want to say. I will be the other person."
Adapt: A card, a sign or a picture is as good as a voice. Not everyone looks people in the eye, and no one has to.
@unit 12
@sheet Kind words for me
Your friend falls off a bike. What would you say to your friend?
:: speech 40
You fall off a bike. Say the same kind words to yourself!
:: speech 40
# Things I am good at
:: draw2 I can | I help
@plan
Goal: Children say to themselves what they would say to a friend.
Need: A toy with a bandage, the picture page
1. The toy has fallen. Children say kind things to it. Write them down.
2. Ask: "What do you say to yourself when you fall or make a mistake?"
3. Read the kind words again. This time children put a hand on their own heart and say them to themselves.
4. Say: "Everyone makes mistakes. That is how we learn."
5. Children do the picture page.
? What is something kind you did this week?
? How does it feel to hear kind words?
Close: Go around the circle. Each child says: "I am good at..." or passes.
Chat: "What would you say if your best friend felt like this?"
Adapt: If a child cannot think of anything, tell them something true that you have seen them do.
@unit 13
@sheet Ready for sleep
Number the pictures from 1 to 4. What do you do first?
:: bedtime
# My bedtime helper
Draw something that helps you feel cozy.
[[ 80 |
@plan
Goal: Children know the steps of a quiet bedtime.
Need: The picture page, a soft toy
1. Ask what the toy should do before bed. Act out each step.
2. Say: "When we do the same things each night, our body learns that sleep is coming."
3. Talk about quiet things and wide-awake things. Children stand up for wide-awake and sit down for quiet. Screens are wide-awake.
4. Children number the pictures. Different orders can be right.
5. Practise one quiet thing: three slow breaths while the toy "sleeps".
? What helps you feel cozy?
? How do you feel when you did not sleep well?
Close: Children choose one quiet thing to try tonight.
Chat: "Tell me about your evening. What is the last thing you do?"
Adapt: Homes are different. Some children share a bed or a room, or move between homes. Do not ask for details in front of the class, and never blame a child for being tired.
@unit 14
@sheet My anger meter
Anger is allowed. Hurting is not. Colour the meter.
:: thermo Calm | A little angry | Angry | Very angry
When I am angry, I can do this. Circle the one you will try.
:: pics breathe = Blow slowly | walk = Walk away | talk = Say "I am angry"
@plan
Goal: Children notice anger early and choose a safe way to calm down.
Need: Red, orange, yellow and blue crayons, the picture page
1. Say: "Everyone gets angry. The feeling is allowed. Hitting, breaking and mean words are not."
2. Children show angry faces, hands and feet. Ask where they feel it first.
3. Read out small events, such as "Someone took your crayon". Children crouch for calm and stand taller for angrier.
4. Practise the three tools while everyone is calm. Let the group vote for a favourite.
5. Children colour the meter and circle one tool.
? What makes your anger smaller?
? Who can help when it gets very big?
Close: Everyone blows out ten pretend candles, one slow breath for each finger.
Chat: "Where on the meter are you now? What would move you down one step?"
Adapt: Do not send a child away to calm down alone as a punishment. If a child is angry on most days, or often gets hurt or hurts others, ask the family and the counsellor what may be behind it.
@unit 15
@sheet My spotlight
Your mind has a spotlight. You choose where it shines.
:: beam one thing
Be very quiet for one minute. Draw three things that you hear.
:: draw3 1 | 2 | 3
@plan
Goal: Children point their attention at one thing and bring it back when it wanders.
Need: A flashlight, a bell or a glass to tap, the picture page
1. Shine the flashlight on one thing at a time. Say: "This is how attention works. It lights up one thing."
2. Ring the bell. Children listen until the sound is gone, and then raise a hand.
3. Be quiet for one minute. Children count the sounds on their fingers.
4. Say: "Did your spotlight wander? That is what minds do. Just bring it back."
5. Children draw three sounds.
? What was the quietest sound?
? What helps you to listen?
Close: Look at one friend's shoes for ten seconds. Look away and describe them.
Chat: "What is your spotlight on right now? Where would you like it to be?"
Adapt: Eyes can stay open. Children who need to move can walk slowly and feel their feet instead. A child who cannot hear can look for three small movements.
@unit 16
@sheet My battery
How full are you today? Colour your battery.
:: battery 4
What do you need? Circle it.
:: pics sleep = Sleep | eat = Food | water = Water | playground = Play
Now draw.
:: draw2 This fills me up | This makes me tired
@plan
Goal: Children notice when they are tired, hungry or full of energy, and say what they need.
Need: A toy or phone that needs charging, the picture page
1. Show a toy with an empty battery. Ask: "Is it a bad toy? No. It needs a charge."
2. Say: "People run low too. Then small things feel big."
3. Children show their battery with their arms: wide for full, close together for empty.
4. Ask what fills people up. Quiet children may like to be alone, and that counts.
5. Children colour the battery and draw.
? How does your body tell you that it is hungry or tired?
? What fills you up that costs nothing?
Close: Do one thing together that fills people up, such as a stretch or a song.
Chat: "How full is your battery? What would add one bar?"
Adapt: Some children do not have enough food or sleep, and it is not their choice. Do not ask about it in front of others. Offer a snack or a rest quietly, and tell the person at school who can help.
@unit 17
@sheet My new habit
A habit is something you do so often that it gets easy. Draw yours.
:: draw2 After I do this... | I will do this
Colour a star each time you do it.
:: stars 7
:: stars 7
Who will help me remember? {70}
@plan
Goal: Children join one small new action to something they already do.
Need: Crayons, the picture page
1. Ask what children do every morning without being told. Say: "Those are habits."
2. Tell about a child who always lost a mitten. After taking off the coat, the child put both mittens in the sleeve. After a while it happened by itself.
3. Act out pairs: after I come in, I hang up my coat. After I eat, I wash my hands.
4. Each child chooses one tiny habit. Help to make it smaller.
5. Children draw it and take the page home.
? What was hard before and is easy now?
? What can you do if you forget one day?
Close: Everyone says "After I ..., I will ..." and acts it out.
Chat: "What is one small thing you want to do by yourself? What could remind you?"
Adapt: Missing a day is fine. No prizes for the most stars. For a child who sucks a thumb or bites nails, do not make it the class example.
@unit 18
@sheet My jar of good things
Draw good things from this week. Small things count.
:: jar 112
I did this well: {110}
@plan
Goal: Children notice small good things and say one thing that they did well.
Need: A clean jar, slips of paper, the picture page
1. Show the jar. Put in a slip about something small: "The sun was on my desk."
2. Children name good things they saw, heard, tasted or did today.
3. Say: "You can put yourself in the jar too." Give an example: "I waited for my turn."
4. Children draw in their jar.
5. Keep the class jar open all week. Read a few slips on Friday.
? What small thing made you smile?
? Who helped you this week? How can you thank them?
Close: Each child thanks one person, with words, a wave or a picture.
Chat: "What was one good minute today? What did you do to make it happen?"
Adapt: A child can have a sad day and one good minute, both. Never use the jar to stop someone from being sad or angry.
@unit 19
@sheet My toolbox
Draw the tools that help you.
:: toolbox 104
[] Slow breaths | Robot and rag doll | Something fun | A kind word | Asking for help | A small brave step
The tool I like best: {80}
@plan
Goal: Children remember the tools and choose their favourites.
Need: A real toolbox or a decorated box, the picture pages the children have made
1. Bring back the pages from earlier lessons. Children tell what they remember.
2. Say: "A hammer is good for a nail, but not for a screw. You need different tools at different times."
3. Name some moments: you are cross, you are worried about tomorrow, you lost a game. Which tool would you try first?
4. Children fill the toolbox and tick the tools they like.
5. Each child shows one tool to the group.
? What if the first tool does not work?
? Who can remind you about your tools?
Close: Hang the toolboxes where children can see them. Use them all year.
Chat: "Look at your toolbox. Which one shall we use?"
Adapt: Send a copy home with the letter for families, so that everyone can use the same words.`,
g35:`@unit 1
@info Your brain can learn
Think about something you do without trying, such as tying a shoe or riding a bike. Once, it was hard. Then you practised.
:: path
# How it works
Your brain is made of billions of tiny cells that send messages to each other. When you practise something, the cells that work together make stronger links. It is like walking through tall grass. The first time is slow. After many trips, there is a path.
# Thinking can be practised too
You can practise calming down. You can practise solving problems. You can practise talking to yourself in a kind way. That is what these pages are for.
>> It takes time. One try does not make a path. Ten tries might.
@sheet My practice plan
1. Something I learned to do that was hard at first:
__ 2
2. What helped me learn it?
__ 2
# Choose one thing to practise
[] Calming down | Trying new things | Solving problems | Being kind to myself | Asking for help | Getting to sleep
3. I want to get better at:
__ 1
4. A small step I can do this week:
__ 2
5. When I will do it, and who can help me:
__ 2
Colour one star each time you practise.
:: stars 10
@plan
Goal: Students explain that practice changes what the brain can do, and choose one small thing to practise.
Need: Paper, pencils, the two pages
1. Students write their name with the other hand, five times. Compare the first and the fifth.
2. Read "Your brain can learn" together. Ask what the path in the grass stands for.
3. Turn a big wish into a small step. "Be calmer" becomes "take three slow breaths when I line up".
4. Students fill in the plan. It is private. They may share the step, but not the reason.
5. Put a time in the week when everyone colours a star.
? What is something that adults still have to practise?
? Why is a small step better than a big promise?
Close: Tell a partner your small step, or show a thumbs up if you have one.
Chat: "What would you like to be a little easier for you?"
Adapt: Students who write slowly can tick a box and tell you the rest.
@unit 2
@info Feelings are messages
Feelings tell you that something matters to you. No feeling is bad. Some feel good and some do not.
|| Feeling | It may be telling you | Your body might
| Scared | Watch out! | have a fast heart or cold hands
| Angry | That is not fair! | feel hot or tight
| Sad | I lost something, or I miss someone | feel heavy or tired
| Worried | Something might go wrong | have a sore tummy
| Proud | I did something hard | stand tall
# Feelings have sizes
A feeling can be small, like 2 out of 10. It can be huge, like 9 out of 10. It is easier to calm down at 4 than at 9, so it helps to notice early.
>> Feelings go up, and they come down again. Even a very big one does not stay big.
@sheet My feelings check
1. Circle how you feel now. You can circle more than one.
[] happy | calm | excited | proud | sad | worried | angry | lonely | tired | bored | confused | hopeful
2. How big is the biggest one?
%% tiny | huge
3. Where do you feel it? Colour that part.
:: body 78
4. A feeling diary. Fill in one line a day. Keep it private if you like.
|| Day | What was happening | Feeling | Size || 5 x 10
@plan
Goal: Students name feelings with exact words, rate them from 0 to 10 and notice body signs.
Need: The two pages, coloured pencils
1. Write "good" and "bad" on the board. Collect better words for each. Keep the list on the wall.
2. Read the page. Act out a feeling with the body only. Others guess, and check whether they were right.
3. Teach the 0 to 10 scale with invented events: your team loses; your pet is sick; it is pizza day. Different numbers are all right.
4. Students do the check on their own.
5. Explain the diary: one line a day, for five days.
? What is the first sign that you are getting angry?
? Can two people feel different things about the same event?
Close: Students write a number for now on a slip. No name is needed.
Chat: "What number is it now? What was it this morning?"
Adapt: Some students cannot find a word or a body sign. "I don't know yet" is a good answer. Offer the word list.
@unit 3
@info The loop
Something happens. You have a thought about it. The thought brings a feeling. The feeling changes what your body does and how you act. What you do can start the loop again.
:: loop What happened | What I thought | How I felt | What I did
# Same event, two loops
|| | Kai | Ruby
| What happened | No one sat beside him at lunch. | No one sat beside her at lunch.
| Thought | "Nobody likes me." | "They have not seen me yet."
| Feeling | Sad, 8 out of 10 | A bit lonely, 3 out of 10
| What they did | Ate fast and left. | Waved and moved over.
Kai and Ruby had the same lunch. Their thoughts were different, so the rest was different too.
>> You cannot stop every thought. But you can notice it, and that is where change can begin.
@sheet Map a loop
1. Help Omar. He asks a question in class, and someone laughs. Fill in the loop.
:: loopblank
2. Now give Omar a different thought. What changes?
|| New thought | New feeling | What he does now || 1 x 20
3. My turn. Think of a small thing that happened this week. This part is private.
|| What happened | What I thought | How I felt (0 to 10) | What I did || 2 x 24
@plan
Goal: Students map an event into thought, feeling and action, and see how a new thought changes the rest.
Need: The two pages, four large cards: happened, thought, felt, did
1. Lay the four cards on the floor in a loop. Walk around it with a story about an invented student.
2. Go back to "thought" and change it. Walk around again. What is different?
3. Read about Kai and Ruby. Ask what each might do the next day. That is how a loop repeats.
4. Do Omar's loop in pairs.
5. Students do their own on a small event. They do not hand it in.
? Is Kai's thought silly? (No. Many people would think it. It is just not the only one.)
? Where in the loop could you make a change?
Close: Point to the card where you would find it easiest to make a change.
Chat: "Let's draw what happened as a loop. What came first?"
Adapt: Many students mix up thoughts and feelings. A feeling is often one word. A thought is a sentence.
@unit 4
@info Calm your body
When you are upset, your body gets ready to run or fight. Your heart beats faster and your muscles get tight. That helps if a dog is chasing you. It does not help in a spelling test.
You can send your body the message that you are safe.
# Three ways to do it
- **Slow breath.** Breathe in for 4. Breathe out for 6, as if you were cooling hot soup. Do it five times.
- **Squeeze and let go.** Squeeze your hands for a count of 5. Let go. Do the same with your shoulders, face and feet.
- **5, 4, 3, 2, 1.** Find 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell and 1 you can taste.
>> Practise when you are calm. Then it will be there when you need it.
It is all right if one of these does not suit you. Pick another one. You can also walk, stretch or drink some water.
@sheet Test the calm tools
Be a scientist. Try each tool and write your number before and after. 0 is very calm and 10 is very upset.
|| Tool | Before | After | What I noticed || 0
| Slow breath | | |
| Squeeze and let go | | |
| 5, 4, 3, 2, 1 | | |
| A walk or a stretch | | |
| My own idea: | | |
1. The tool that worked best for me:
__ 1
2. When could I use it?
__ 1
3. How could I use it so that no one would notice?
__ 1
Trace the square slowly. Breathe in on one side and out on the next.
:: breathe 50
@plan
Goal: Students try four ways to settle the body and choose the one that suits them.
Need: The two pages, a timer, space to move
1. Jump on the spot for 30 seconds. Notice your heart. This is what "getting ready" feels like, and it is not dangerous.
2. Teach the slow breath. The out-breath is longer. No one has to close their eyes.
3. Try each tool for one minute. Students write their numbers.
4. Compare. Some numbers go down, some stay the same, and some may go up. All of that is useful.
5. Agree on a quiet signal that a student can use to take a minute.
? Why does it help to practise when you are calm?
? Which tool could you use on a bus?
Close: Everyone uses their best tool for 30 seconds.
Chat: "Which tool is yours? Let's do it now, and then talk."
Adapt: Leave out breath counting for students who feel dizzy, have asthma or do not like it. Do not use a calm tool as a punishment.
@unit 5
@info Do first, feel later
When you feel sad or bored, you may not want to do anything. So you stay in. Then you feel worse, and you want to do even less.
:: spiral Feel down | Do less | Fewer good moments
There is a way out. Do one small thing, even if you do not feel like it. The feeling often comes after.
# Three kinds of things that help
- **Fun:** drawing, music, a game, playing outside
- **Done it!** tidying a shelf, finishing a page, learning a trick
- **Together:** playing with someone, helping someone, calling your grandma
>> The five-minute rule: do it for five minutes. Then you may stop. Most of the time you will want to go on.
@sheet My good-things list
1. Write two ideas for each kind. Choose things that are free and easy to do.
|| Fun | Done it! | Together || 2 x 18
2. Plan three for this week. Write how you felt before and after, from 0 (awful) to 10 (great).
|| What I will do | Day | Before | After || 3 x 14
3. What surprised you?
__ 2
4. One that I want to do again:
__ 1
@plan
Goal: Students plan small activities and find out how each one changes their mood.
Need: The two pages
1. Ask who has ever not wanted to go somewhere, and then had fun. Tell one story of your own.
2. Draw the downward circle on the board. Ask where you could step out of it.
3. Make a class list of free things to do. Sort them into the three kinds.
4. Students plan three for the week. The plan says what and when.
5. After a week, look at the numbers together. Talk about what they show, not about who did the most.
? Why do we feel better after doing something we did not want to do?
? What can you do on a rainy day with no money?
Close: Choose one five-minute thing to do before supper.
Chat: "What did you use to enjoy? What is the smallest bit of it you could do today?"
Adapt: Look out for a student who has stopped enjoying almost everything for two weeks or more. Tell the family and the school counsellor.
@unit 6
@info Thinking traps
Your brain is fast. It makes a guess before it has all the facts. Sometimes the guess is a trap.
|| Trap | What it sounds like
| **All or nothing** | "If I do not win, I am a loser."
| **Fortune teller** | "I just know it will be awful."
| **Mind reader** | "They think I am weird."
| **Bad-news glasses** | "I got one wrong." (and nine right!)
| **Making it huge** | "This is the worst thing ever!"
| **All my fault** | "They are fighting because of me."
Everyone falls into traps. You are not silly if you do. When you can name the trap, it is easier to climb out.
>> Say: "Hello, trap. I see you."
@sheet Spot the trap
1. Draw a line from each thought to its trap.
:: match "Everyone will laugh at me." = Fortune teller | "I missed one goal. I am useless." = All or nothing | "She did not smile. She hates me." = Mind reader | "The whole day is ruined!" = Making it huge | "Mom is tired. I made her sad." = All my fault
2. Write a thought for this trap: bad-news glasses.
__ 2
3. Which trap do you fall into most often? You do not have to share this.
__ 1
4. Trap hunt. This week, write down two traps you hear. They can be in a story, a show or your own head.
|| The thought | The trap || 2 x 15
@plan
Goal: Students notice quick thoughts and name common thinking traps.
Need: The two pages, a story or a comic
1. Show a picture that can be seen in two ways, or half of a picture. Ask what it is. Brains guess!
2. Read the traps. Students act out each one in a dramatic voice.
3. Read thoughts aloud. Students call out the trap. Some fit more than one.
4. Do the page in pairs. Leave question 3 private.
5. Read a story. Put up a hand when a character falls into a trap.
? Why would a brain do this? (It is trying to keep us safe, and it is in a hurry.)
? Can a trap thought be partly true?
Close: Say "Hello, trap" to the one you know best, quietly in your head.
Chat: "Which trap might that be? Let's look at the list."
Adapt: Do not name traps in other people's thoughts. "You are just mind reading" is not helpful to hear.
@unit 7
@info Be a thought detective
A thought is a guess. A detective checks a guess before saying it is true.
# Detective questions
- What do I know for sure?
- What am I only guessing?
- What else could be true?
- What would I say to a friend who thought this?
# A case
Nina thinks: "I will never learn the times tables."
|| Clues that it is true | Clues that it is not true
| She got four wrong on Friday. | She knows the 2s, 5s and 10s. In September, she knew only the 2s.
**A fairer thought:** "I have learned three of them. The others are hard, and I am still learning."
>> A fair thought is not a pretend happy thought. It fits all the clues.
@sheet Open a case
**The case:** Ben was not picked for a team. He thinks: "Nobody wants me."
|| Clues that it is true | Clues that it is not true || 1 x 32
1. What else could be true?
__ 2
2. Write a fairer thought for Ben.
__ 2
# My case (private)
3. A thought that bothered me:
__ 2
|| Clues that it is true | Clues that it is not true || 1 x 32
4. A fairer thought:
__ 2
5. How much did it bother me, 0 to 10? Before {14} Now {14}
@plan
Goal: Students look for clues on both sides and write a fair thought.
Need: The two pages
1. Hide an object in a bag. Give three clues. Notice how the guess changes with each clue.
2. Read Nina's case. Ask why "I am great at the times tables" would not be a good answer. She would not believe it.
3. Do Ben's case together. Make sure that both columns have something in them.
4. Students do their own case, on a small thought.
5. Remind them that a thought can be true. Then it is a problem to solve, and that comes in unit 9.
? What makes a clue a good clue?
? What would you say to a friend with this thought?
Close: Finish the sentence: "What else could be true is..."
Chat: "Let's put the thought on trial. What are the clues?"
Adapt: If the thought is about bullying, unfair treatment or something at home, do not look for clues against it. Listen, believe and act.
@unit 8
@info What to do with a worry
A worry is a "what if" thought. It can go around and around. This picture helps you decide what to do with it.
:: worrytree
# Worry time
Pick ten minutes in the day, such as after school. When a worry comes at another time, write it down and say: "I will think about you later." At worry time, read your list. You may find that some worries have already gone.
>> A worry that you tell to someone often gets smaller.
@sheet My worry sorter
1. Sort these worries. Write **do** if there is something you can do. Write **wait** if there is not.
|| Worry | Do or wait?
| What if I forget my library book? |
| What if it rains on my birthday? |
| What if I do not understand the math? |
| What if a volcano erupts far away? |
| What if my friend is still mad at me? |
2. My own worries. This part is private.
|| My worry | Do or wait? | If "do": my first small step || 3 x 18
3. My worry time will be at {24} for {14} minutes.
4. While a worry waits, I can:
__ 1
5. A grown-up I can talk to: {80}
@plan
Goal: Students sort worries into "do" and "wait", and use a set time for worry.
Need: The two pages, small cards
1. Ask everyone not to think of a purple penguin for 20 seconds. What happened? Pushing a thought away does not work well.
2. Look at the picture. Follow one invented worry down each side.
3. Sort the five worries. Talk about the ones that could be both.
4. Students write their own. Say before you start that you will not collect these.
5. Try a two-minute worry time, and then do something active.
? What is the difference between a problem and a worry?
? Why might it help to write a worry down?
Close: Name one thing you can do while a worry waits.
Chat: "Is there something we can do about it? If not, where can we put it for now?"
Adapt: Worry time should not be just before bed. If a worry is about safety, do not tell a student to let it wait.
@unit 9
@info Five steps to solve a problem
When a problem feels huge, your brain may want to give up or to grab the first idea. These steps slow it down.
|| Step | Ask yourself
| **1. Say it** | What exactly is the problem?
| **2. Think of ideas** | What could I do? List at least three. Silly ones count!
| **3. Check** | Is it safe? Is it fair? What might happen?
| **4. Try one** | What will I do first, and when?
| **5. Look back** | Did it work? If not, what is next?
# Example
**Problem:** "My brother is annoying" is too big. "My brother takes my markers without asking" is a problem you can solve.
**Ideas:** hide them, share some, make a rule together, ask Dad for help.
>> If your idea does not work, you have not failed. You have learned something. Go back to step 2.
@sheet Solve it
**Practice:** Two friends want to play different games at recess, every day. They argue until the bell rings.
1. Say the problem in one sentence.
__ 1
2. List three ideas.
|| Idea | What might happen | Safe and fair? || 3 x 13
3. Which one would you try first? Why?
__ 2
# My turn
4. A small problem I want to solve:
__ 2
|| Idea | What might happen | Safe and fair? || 3 x 13
5. I will try {60} on {30}
6. How did it go?
__ 2
@plan
Goal: Students use five steps to solve an everyday problem.
Need: The two pages
1. Give small groups a silly problem: a moose is asleep in the doorway. List as many ideas as possible in two minutes.
2. Read the steps. Show how to turn a complaint into a clear problem.
3. Do the recess problem together. Do not judge ideas in step 2.
4. Students choose a small problem of their own.
5. Come back to it in a few days for step 5.
? Why do we list ideas before we judge them?
? Which problems should a child not have to solve alone?
Close: Say one problem that needs a grown-up, and one that does not.
Chat: "Let's say it in one sentence. What are three things we could try?"
Adapt: Bullying, being hurt and family problems are for grown-ups to solve. Say so clearly.
@unit 10
@info Brave steps
When something scares us, we want to stay away. Staying away feels good for a while. But the fear is still there next time, and it may have grown.
:: wave
If you stay, and you are safe, the fear goes up, and then it comes down. Your brain learns: "I can do this."
# Climb a ladder
Do not jump to the top. Start with a step that is only a little bit scary. Do it again and again until it feels easier. Then take the next one.
**Ella is scared of talking in front of the class.** She reads to her cat, then to her mom, then to one friend, then to a small group, and then to the class.
>> Brave steps are for things that are safe but scary. They are not for real dangers.
@sheet My brave ladder
1. Put Ravi's steps in order. He is scared of dogs. Write 1 for the easiest.
|| Step | Order
| Pat a calm dog while its owner holds it |
| Look at pictures of dogs |
| Stand across the street from a dog on a leash |
| Watch a video of a puppy |
2. My ladder. Choose something that is safe but a bit scary. Write how scary each step is, from 0 to 10.
:: ladder 5
3. Who can be with me? {80}
4. After each try, write what happened.
|| Step | What I was afraid would happen | What did happen || 3 x 14
@plan
Goal: Students break a safe but scary goal into small steps and learn from each try.
Need: The two pages
1. Ask who used to be scared of something and is not now. What happened in between?
2. Draw the wave. Fear rises, stays for a bit, and comes down.
3. Put Ravi's steps in order. Talk about what a step in between could be.
4. Sort some fears: safe but scary (a speech, the dark, a new club) and really unsafe (thin ice, a stranger's car).
5. Students who want to can make their own ladder. No one has to show it or do it at school.
? Why should you stay until the fear starts to come down?
? What could you say to yourself on a step?
Close: Tell a partner about something brave you have already done.
Chat: "What is one step that is just a little scary, not very?"
Adapt: The student chooses every step. Do not plan ladders for fears that come from something bad that happened, or that keep a student out of school. Pass those on to the counsellor.
@unit 11
@info Say it clearly
There are three ways to say what you want.
|| Way | Sounds like | What happens
| **Too soft** | "It's OK... never mind." | People do not know what you need.
| **Too hard** | "Give it back, stupid!" | People get hurt or angry.
| **Clear and kind** | "I was using that. Please give it back." | People know what you need.
# Build a clear message
**I feel** ... **when** ... **I would like** ...
"I feel left out when you start without me. I would like you to wait until I get there."
# Good listening counts too
Look or turn towards the person. Let them finish. Say what you heard: "So you are upset because..."
>> You can be clear and kind, and still hear "no". Then you have still done your part.
@sheet Clear and kind
1. Which way is it? Write **soft**, **hard** or **clear**.
|| What was said | Which way?
| "Move! You are in my way!" |
| "I would like a turn when you are done." |
| "Oh... I guess you can have it." |
| "No, thank you. I do not want to do that." |
2. Change this into a clear and kind message: "You always ruin my game!"
I feel {60}
when {70}
I would like {70}
3. Write one for something in your own life.
I feel {60}
when {70}
I would like {70}
4. People I can talk to when I need help:
|| At school | At home | Somewhere else || 1 x 18
@plan
Goal: Students say what they need in a clear and kind way, and listen to the answer.
Need: The two pages
1. Say one sentence in three ways: too soft, too hard, clear and kind. Students name each one.
2. Teach the frame "I feel, when, I would like".
3. In pairs, students act out small scenes: a borrowed eraser, a place in line, a loud neighbour.
4. The listener says back what they heard before they answer.
5. Students write their own message. They decide if they will use it.
? What does "clear and kind" look like in your family or culture?
? What can you do if someone will not listen?
Close: Ask someone for something small today, in a clear and kind way.
Chat: "What do you want them to know? Let's try it out loud."
Adapt: Eye contact and speaking up mean different things in different families. A note or a message is fine too. No student has to face someone who hurts them.
@unit 12
@info Be a good friend to yourself
When a friend makes a mistake, you might say: "It's OK. Try again." When you make a mistake, what do you say to yourself?
:: twovoices "I am so dumb. I always mess up." | "That was hard. I can try it another way."
Being kind to yourself does not mean that you give up. People who are kind to themselves often try again sooner.
# Three kind steps
- **Notice it:** "This is hard right now."
- **Remember:** "Everyone has hard days."
- **Say something kind:** "I am doing my best. What do I need?"
>> You are more than one mistake, one mark or one bad day.
@sheet My kind voice
1. Change each mean thought into something you would say to a friend.
|| Mean voice | Kind voice
| "I am terrible at soccer." |
| "Nobody would want to sit with me." |
| "I should have known that!" |
2. Collect proof. Fill in what you can.
|| Something I am good at | Something kind I did | Something I kept trying || 1 x 26
3. Ask someone who cares about you: "What do you like about me?" Write what they say.
__ 2
4. My kind sentence, to use when things go wrong:
[[ 24 |
@plan
Goal: Students notice how they talk to themselves and practise a kinder voice.
Need: The two pages, coloured pencils
1. Read a mistake aloud: a girl spills paint on her picture. What would you say to her?
2. Ask: "What might she say to herself?" Compare the two lists.
3. Read the three kind steps. Try them with an invented problem.
4. Do question 1 together, and the rest alone.
5. Students decorate their kind sentence and keep it in their desk.
? Is it bragging to know what you are good at?
? Does being kind to yourself mean that nothing has to change?
Close: Read your kind sentence to yourself, silently, two times.
Chat: "What would you tell your best friend if this had happened to them?"
Adapt: Some students cannot find anything good to say. Give them something true that you have seen. Watch for a student who often says they hate themselves, and pass it on.
@unit 13
@info Sleep helps your brain
While you sleep, your brain sorts what you learned that day. Your body rests and grows. Children from 5 to 13 need about 9 to 11 hours each night.
# Things that help
- Go to bed and get up at about the same time every day.
- Do the same quiet things each night, in the same order.
- Turn screens off about an hour before bed, and leave them outside the bedroom if you can.
- Move your body during the day.
- Keep the room dark, cool and quiet, if that is possible.
- Skip drinks with caffeine, such as cola and energy drinks.
# When you cannot sleep
Do not fight with sleep. Breathe slowly. Think of a place you like and look around it in your mind. If a worry comes, tell it to wait for worry time.
>> One bad night is not a disaster. You will be tired, and then you will likely sleep better the next night.
@sheet My sleep week
1. Fill in one line each morning.
|| Night | To bed | Got up | Hours | How I feel (0 to 10) || 7 x 10
2. What do I notice?
__ 2
3. My quiet hour. What will I do, and in what order?
|| First | Next | Then | Last || 1 x 22
4. One thing I will change this week:
__ 1
@plan
Goal: Students keep a sleep record and plan a quiet hour.
Need: The two pages
1. Work out how many hours you sleep if you go to bed at 8:45 and get up at 7:00.
2. Read the page. Vote on which idea is the easiest and which is the hardest.
3. Explain the record. It is private, and it is not a contest.
4. Students plan their quiet hour.
5. A week later, look for patterns. Students share only what they want to.
? What makes it hard for children to get enough sleep?
? What could a class do to help each other?
Close: Pick one change for tonight.
Chat: "What is the hour before bed like for you?"
Adapt: Some students have no quiet place, or have jobs to do at home. Look for one thing they can change. Tell the family if a student is very tired for weeks.
@unit 14
@info What anger is telling you
Anger is a normal feeling. It says: "Something is not fair", "That hurt" or "I need a break". Anger is not bad. What you do with it can help or hurt.
:: under Anger | hurt | scared | left out | embarrassed | tired
Anger is often on top, where people can see it. Another feeling may be hiding under it.
# Catch it early
It is easier to stop at 3 than at 9. Look for your first signs: hot face, tight fists, loud voice.
# Cool down first, talk second
- **Step away** and say when you will be back.
- **Breathe out slowly** ten times.
- **Wait** until you are at 3 or lower.
- **Then talk:** "I feel... when... I would like..."
>> Hitting a pillow or yelling may feel good, but it keeps your body fired up. Slowing down works better.
@sheet My anger map
1. Fill in the map. What do you notice at each level, and what could you do?
|| Level | What I notice in my body | What I can do || 0
| 1 to 3: a little | |
| 4 to 6: angry | |
| 7 to 10: very angry | |
2. Things that often make me angry:
__ 2
3. Nadia's brother broke her model. She yelled: "You wreck everything!" What might be under her anger?
__ 1
What could she do first? What could she say later?
__ 2
4. My plan. If I notice {60}, then I will {60}
@plan
Goal: Students notice early signs of anger, look under it and plan how to cool down.
Need: The two pages, coloured pencils
1. Ask when anger has been useful to someone. For example, people got angry about something unfair and changed it.
2. Read the page. Look at the picture. Which feelings could hide under anger?
3. Act out body signs from 1 to 10 without words.
4. Practise the cool-down steps at level 1, so that they are ready at level 7.
5. Students fill in the map. Offer a private place to write.
? Why is it hard to talk when you are at 9?
? What is the difference between feeling angry and acting mean?
Close: Say one sign of your own that tells you to slow down.
Chat: "What was the number? What was under it?"
Adapt: If a student is often angry, ask what is going on: hunger, tiredness, bullying, hard work or trouble at home. Anger about unfair treatment needs action from adults, not only a calm student.
@unit 15
@info One thing at a time
Your attention is like a flashlight. It shines on one thing. When you try to do homework and watch a show, the light jumps back and forth. Each jump takes time, and you make more mistakes.
:: beam what I choose | phone | noise | worries
# Minds wander
Everyone's mind wanders, many times a day. You have not failed. Noticing it is the skill. Then you bring the light back.
# How to help your flashlight
- Put away what pulls at you. Out of sight works best.
- Set a timer for ten minutes. Then take a short break.
- Finish one thing before you start the next.
- Do an everyday thing slowly, and notice all of it: the taste, the sound, the smell.
>> Bringing your mind back is like lifting a weight. Each time makes you a little stronger.
@sheet Flashlight tests
1. Time yourself. Ask a partner to help.
|| Test | Seconds || 0
| Say the letters A to J. Then count from 1 to 10. |
| Mix them: A, 1, B, 2, C, 3... up to J, 10. |
Which was slower? Why?
__ 1
2. Eat or drink something slowly for one minute. What did you notice?
|| I saw | I smelled | I felt | I tasted || 1 x 20
3. How often did your mind wander? Where did it go?
__ 1
4. What pulls my attention away when I work? What will I do about it?
|| It pulls me away | My plan || 3 x 14
@plan
Goal: Students find out that switching costs time, and practise bringing attention back.
Need: The two pages, a watch or timer, a small snack that is safe for everyone
1. Try the letter test together. Compare the times.
2. Read the page. Talk about the flashlight.
3. Do the slow snack or a sip of water in silence. Eyes can be open.
4. Ask how many minds wandered. Put up your own hand first.
5. Students choose what pulls them away, and make a plan.
? When is it fine to do two things at once?
? What do you do to get your mind back?
Close: Listen to one sound until it is gone.
Chat: "What was your flashlight on when the work got hard?"
Adapt: Check for allergies. Some students, for example with ADHD, need movement, short tasks and fewer things around them. Praise the coming back, not the sitting still.
@unit 16
@info Your energy battery
You wake up with some energy each day. Some things use it up. Others fill it again. When your battery is low, small problems feel huge.
:: battery 5
# The big four
- **Sleep:** 9 to 11 hours a night
- **Food and water:** through the day, not only at supper
- **Moving:** play, walk, dance
- **People and quiet:** time with someone, and time alone
# Spend it wisely
If you use it all on Saturday, Sunday is hard. Do a bit, rest a bit, and do a bit more. Rest before you are empty.
>> Feeling grumpy? Before you decide that everything is awful, check: am I hungry, tired, lonely or worn out?
@sheet My battery log
1. What uses up my energy? What fills it?
|| Uses it up | Fills it || 4 x 11
2. Tick what you did. This is not a contest.
|| | Mon | Tue | Wed | Thu | Fri | Sat | Sun || 0
| Slept well | | | | | | |
| Ate and drank | | | | | | |
| Moved | | | | | | |
| Had fun | | | | | | |
| Had quiet time | | | | | | |
| Battery, 0 to 10 | | | | | | |
3. What did you notice on the days with high numbers?
__ 2
4. One small thing that I will add or change:
__ 1
@plan
Goal: Students notice what uses and restores their energy, and plan one small change.
Need: The two pages
1. Ask: "Who was grumpy lately, and later found out that they were just hungry or tired?"
2. Read the page. Add class ideas for things that fill people up and cost nothing.
3. Show that people differ. A party fills one person and empties another.
4. Students fill in part 1 and today's column.
5. Look at the log after a week. Talk about patterns, not about scores.
? What is the difference between resting and being bored?
? What could you do when you must go on with a low battery?
Close: Stretch, drink some water and check your number again.
Chat: "What has emptied you today? What can wait until tomorrow?"
Adapt: Do not talk about weight, calories or "good" and "bad" food. Families decide about meals and bedtimes, and some have little choice. Keep the log private.
@unit 17
@info How habits work
A habit is something you do without deciding. That saves your brain a lot of work. Habits have three parts.
:: spiral Reminder | Habit | What I get
For example: you come home (reminder), you turn on a screen (habit) and you can relax (what you get).
# To start a habit
- Make it tiny: one page, one minute.
- Join it to something you already do: "After I brush my teeth, I will pack my bag."
- Give yourself a small "well done".
# To change a habit
Keep the reminder, and put something better in the middle. You come home, you play outside for ten minutes and you relax.
>> A new habit often takes weeks or months. If you miss a day, just go on. One miss does not spoil it.
@sheet Build a habit
1. Find the three parts. Every time Leo hears his sister practise, he teases her. She yells, and he laughs.
|| Reminder | Habit | What he gets || 1 x 16
What could Leo do instead that would also be fun?
__ 1
2. A habit that I want to start:
__ 1
After I {60}, I will {70}
3. How can I make it even smaller?
__ 1
4. Colour a star each day that you do it. Blank stars are fine.
:: stars 10
:: stars 10
5. How did it go? What will I change?
__ 2
@plan
Goal: Students name the parts of a habit and build one small habit of their own.
Need: The two pages
1. Ask students to fold their arms, and then to fold them the other way. Which was automatic?
2. Read the page. Find the reminder, the habit and the result in the example.
3. Do Leo's habit together.
4. Students choose a tiny habit. Test it: could you do it on a bad day?
5. Check once a week for three weeks. Change the plan when it does not work.
? Why is it easier to change a habit than to just stop it?
? What reminders are already in your day?
Close: Tell a partner your "After I ..., I will ..." sentence.
Chat: "What do you get from that habit? How else could you get it?"
Adapt: Nail biting, hair pulling or tics are not a choice in the usual way. Do not use them as class examples. A family can ask a doctor.
@unit 18
@info Notice the good stuff
Your brain is quick to spot what is wrong. That keeps you safe. But it also means that good things slip past. You can train your brain to see both.
# Three ways to notice
- **Hunt:** find three good things today. Tiny ones count: warm socks, a joke, a green light.
- **Say thanks:** tell someone exactly what they did, and why it mattered.
- **Give yourself credit:** "I tried again." "I was kind." You do not need to win to earn credit.
# Both can be true
You can have a bad day with one good minute in it. Finding the good minute does not mean that the bad part was fine. You may still be sad, and you may still ask for help.
>> "Thank you for waiting for me. I did not want to walk in alone" is better than "Thanks for everything."
@sheet Good-things hunt
1. Each day, write one good thing and one credit for yourself.
|| Day | Something good | I give myself credit for... || 0
| Monday | |
| Tuesday | |
| Wednesday | |
| Thursday | |
| Friday | |
2. A thank-you that says exactly what someone did:
Dear {60}, thank you for
__ 2
It mattered because
__ 1
3. Did you give the note? What happened?
__ 1
@plan
Goal: Students notice small good things, thank someone exactly and give themselves credit.
Need: The two pages, small cards for thank-you notes
1. Ask for one thing that went wrong today and one thing that went right. Which came to mind faster?
2. Read the page. Collect tiny good things on the board.
3. Compare "Thanks for everything" and an exact thank-you. How would each one feel?
4. Practise credit. It must be true, and it must be something that you did.
5. Students start the hunt and write one note.
? Why do bad things stick more than good ones?
? How is credit different from bragging?
Close: Give one exact thank-you to someone in the room.
Chat: "What did you do today that deserves credit? Even something small."
Adapt: Do not make a sad, grieving or hungry child find something to be thankful for. Let them pass. Never read notes aloud without asking.
@unit 19
@info Keep your path open
A path in the grass grows over if no one walks on it. The same is true of your new skills. Use them, and they stay.
# Hard days will come
A hard day does not mean that it did not work. It means that you are a person. Use your plan, and start again.
# Your tools
- Name the feeling, and give it a number.
- Calm your body.
- Catch the thought, and check it.
- Do one small good thing.
- Solve the problem step by step.
- Take a small brave step.
- Ask for help.
- Be a good friend to yourself.
>> You do not need every tool. Two or three that work for you are enough.
@sheet My plan for hard days
:: toolbox 62
1. Signs that I am having a hard time:
__ 2
2. Things that often make it hard for me:
__ 2
3. What I can do first, next and after that:
|| First | Next | After that || 1 x 20
4. People who can help me:
__ 2
5. Something I am proud of from these lessons:
__ 2
@plan
Goal: Students choose their best tools and write a plan for hard days.
Need: The two pages, all earlier pages
1. Play a quick game. Describe a moment, and students run to the name of the tool that they would use.
2. Read the page. Ask what makes a path grow over.
3. Students write their favourite tools in the toolbox and fill in the plan.
4. Do the skills check again, and compare it with the first one.
5. Celebrate: each student gets a kind note from you or from a classmate.
? Which tool surprised you?
? How will you remember your tools in the summer?
Close: Each student names one tool that they will keep.
Chat: "Show me your plan. Is there anything you want to change?"
Adapt: Plan one short review a month from now. Let the student decide who gets a copy of the plan.`,
g68:`@unit 1
@info Your brain is still under construction
Every skill you have, from texting to free throws, was once slow and awkward. Practice changed that. When you repeat something, the brain cells that work together build stronger connections, and the skill takes less effort.
:: path
# What this has to do with feelings
Habits of thinking work in a similar way. If your brain has had years of practice at "I will mess this up", that thought shows up fast. You did not choose it, but you can build another path beside it.
# What "hacking" means here
You will not delete a feeling or turn into a different person. You will learn how your own thoughts, feelings and actions affect each other, and test some tools. Keep the ones that work for you.
>> Think of yourself as a scientist, and of these pages as experiments. An experiment that does not work still tells you something.
@sheet Pick your project
1. Rate how things are for you now. 0 is awful and 10 is great.
|| Area | 0 to 10 | One thing that would make it one point better || 0
| Friends | |
| School work | |
| Home | |
| Sleep and energy | |
| Fun and free time | |
| How I talk to myself | |
2. Choose one area to work on:
__ 1
3. Turn it into a small goal. Say what you will do, how often and when.
"Feel better about school" becomes "Ask one question in math on Tuesday and Thursday."
__ 2
4. What could get in the way, and what will you do about it?
|| If this happens | then I will || 2 x 13
5. I will look back at this on {40}
@plan
Goal: Students explain how practice builds skills, and set one small, clear goal.
Need: The two pages
1. Mirror writing: students write a word backwards ten times and time the first and last. What changed?
2. Read the page. Ask which thinking habits people practise without meaning to.
3. Rewrite three vague goals as a class. A good one says what, how often and when.
4. Teach "if, then" plans. They help because the decision is already made.
5. Students fill in the project page. It stays private.
? What is the difference between a wish and a goal?
? Why might a scientist be happy with a result that they did not expect?
Close: Write the "when" of your goal in your planner or phone.
Chat: "If one thing could be slightly better by next month, what would you choose?"
Adapt: Goals about marks, weight or looks can do harm. Steer towards actions that the student controls.
@unit 2
@info Decode your feelings
A feeling is information. It tells you that something matters to you. It does not tell you what to do about it.
# Go beyond "fine", "mad" and "sad"
|| Instead of | Maybe it is
| Mad | annoyed, frustrated, jealous, let down, furious
| Sad | lonely, disappointed, left out, homesick, hopeless
| Worried | nervous, unsure, tense, overwhelmed, scared
| Good | relieved, proud, hopeful, grateful, excited, calm
The more exact the word, the easier it is to know what you need. "Left out" points to something different than "tired".
# Your early warning system
Your body often knows first: tight jaw, hot face, fast heart, heavy arms, knots in your stomach. The sooner you notice, the more choices you have.
>> Anger is often on top of another feeling, such as hurt or fear. Ask: "What is underneath?"
@sheet Track it for a week
1. Two events, two sets of feelings. You can have more than one at once.
|| Event | What a person might feel (find three exact words)
| Your best friend gets the part you wanted. |
| You are moving to a new town. |
2. My signals.
|| Feeling | Where I notice it first | What it looks like at 3 out of 10 | At 9 out of 10 || 0
| Anger | | |
| Worry | | |
| Sadness | | |
3. My record. Take one minute a day. This page is private.
|| Day | What was going on | Exact feeling | 0 to 10 || 7 x 9
4. A pattern I can see:
__ 2
@plan
Goal: Students use exact words for feelings, know their own early signs and look for patterns.
Need: The two pages
1. In two minutes, groups list as many feeling words as they can. Sort them from mild to strong.
2. Read the page. Discuss "What is underneath?" with an invented character who slams a door.
3. Students fill in the signals on their own.
4. Model one line of the record with an invented day.
5. After a week, students write what they notice. Ask only for general patterns, such as time of day.
? How could an exact word change what you do next?
? Why do people say "fine" when they are not?
Close: Choose one exact word for right now. Keep it to yourself.
Chat: "Is it more like annoyed, or more like hurt?"
Adapt: Tracking makes some students feel worse. They can stop, or record only good and neutral moments.
@unit 3
@info The loop that runs in the background
Something happens. In a split second your brain says what it means. That thought sets off feelings, body signals and actions. What you do then shapes what happens next.
:: loop What happened | Thought | Feeling and body | Action
# One text, two loops
You send a message. The app shows "seen". There is no answer.
|| | Loop A | Loop B
| Thought | "She is ignoring me." | "She might be at supper."
| Feeling | Hurt, 7 out of 10. Tight chest. | Curious, 2 out of 10.
| Action | Sends "whatever" and blocks her. | Puts the phone down and plays a game.
| What happens next | A real fight. | A reply an hour later.
Loop A felt true. It also helped to make itself come true.
# Where can you step in?
You often cannot change what happened, and you cannot order a feeling to stop. But you can work on the thought and the action. Change one, and the rest starts to move.
@sheet Map your loop
1. Finish this one. Devon gets a test back with a low mark. His thought is: "I am just stupid."
:: loopblank
2. Rewrite it with a different thought. Keep the same low mark.
|| New thought | Feeling | Action | What happens next || 1 x 24
3. Your turn. Use a small event, not the hardest one of your week. This is private.
|| What happened (facts only) | Thought | Feeling, 0 to 10 | Action | What happened next || 2 x 28
4. Where could you step in next time?
[] A different thought | A different action | Calm my body first | Get more facts
@plan
Goal: Students map events as loops and find the points where they can step in.
Need: The two pages
1. Put "seen, no answer" on the board. Collect ten thoughts that a person might have. Next to each, write the feeling it brings.
2. Read the two loops. Ask how loop A made itself come true.
3. Sort facts from thoughts: "He walked past me" and "He snubbed me".
4. Do Devon's loop in pairs, then change the thought.
5. Students map one small event on their own.
? Does loop B mean that you should always assume the best?
? Which is easier for you to change, a thought or an action?
Close: Finish the sentence: "Next time, I could step in at..."
Chat: "Tell me only what a camera would have seen. Now, what did your brain say about it?"
Adapt: The model is not "it is all in your head". Unfair events are real. Say so.
@unit 4
@info Reset your body
When your brain senses a threat, it sets off an alarm. Your heart speeds up, your breathing gets quick and your muscles tighten. This is useful in an emergency. It is less useful during a presentation. The alarm is uncomfortable, but it is not dangerous, and it fades.
# Four resets
- **Long out-breath.** In for 4, out for 6. Repeat for two minutes. A slow out-breath helps your heart to slow down.
- **Tense and release.** Tighten one muscle group for 5 seconds, then let it go for 10. Move from your feet to your face.
- **Ground yourself.** Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell and 1 you taste.
- **Move.** Climb stairs, stretch or walk quickly. Your body is ready to move, so let it.
# When to use them
Use a reset to get steady enough to think, and then deal with the problem. If you use it to escape every time, the alarm never learns that it was wrong.
>> Practise once a day when you are calm. A skill you have never practised is hard to find in a panic.
@sheet Reset lab
1. Try each reset for two minutes. Rate your tension from 0 to 10.
|| Reset | Before | After | Would I use it at school? || 0
| Long out-breath | | |
| Tense and release | | |
| Ground yourself | | |
| Move | | |
| Music or something else: | | |
2. My top two resets:
__ 1
3. Plan ahead.
|| A moment when my alarm goes off | The first sign I notice | The reset I will use || 3 x 15
4. A daily time to practise: {60}
5. After five days, what has changed?
__ 2
Your numbers may not drop at first. That is normal. Look at the fifth day, not the first.
@plan
Goal: Students explain the body's alarm and test four ways to settle it.
Need: The two pages, a timer
1. Run on the spot for 45 seconds. List what you feel. Compare the list with how nerves feel. The signs are almost the same.
2. Read the page. Stress that the alarm is uncomfortable but not dangerous.
3. Run the lab. Students may sit out any reset.
4. Students make a plan for one real moment.
5. Practise one reset at the start of each class this week.
? Could a bit of alarm be useful before a game or a test?
? What is the difference between a reset and running away?
Close: One minute of your best reset.
Chat: "What does your body do first? Let's work with that."
Adapt: Keep eyes open or closed, as each student likes. Focusing on breath or body can upset some students, above all after something frightening. Offer movement or grounding.
@unit 5
@info Action first, mood second
When you feel low, your brain says: "Wait until you feel like it." The trouble is that doing nothing gives you fewer good moments, so you feel lower, so you do less.
:: spiral Low mood | Do less, see fewer people | Fewer good moments
You can turn the spiral around by starting with the action. The mood often follows later, and it may be only one point at first. That one point counts.
# Mix three kinds of action
- **Enjoy:** something you like, even a little
- **Achieve:** something that gets a job done
- **Connect:** something with or for another person
# Make it easy to start
- Make it so small that you cannot say no: one song, one page, one block.
- Use the five-minute rule. After five minutes, you may stop.
- Follow the plan, not the mood.
>> Scrolling can be rest. But check your number before and after. Did it really help?
@sheet Mood and action log
1. Fill in two days. Write one line for each part of the day.
|| When | What I did | Mood, 0 to 10 | Enjoy, achieve or connect? || 6 x 10
2. What went with higher numbers? What went with lower ones?
__ 2
3. Plan three small actions, one of each kind.
|| Kind | What, exactly | Day and time | Mood before | Mood after || 0
| Enjoy | | | |
| Achieve | | | |
| Connect | | | |
4. The thought that will try to stop me is:
__ 1
5. I can answer:
__ 1
@plan
Goal: Students see the link between action and mood in their own records, and plan three small actions.
Need: The two pages
1. Students guess how much they will enjoy a two-minute activity, such as a quick doodle. Do it. Compare. Our guesses are often too low.
2. Draw the spiral. Ask where you could turn it around.
3. Start the log in class with this morning.
4. Make a list of free things to do near your school.
5. Students plan three actions and look back after a week.
? Why is "follow the plan, not the mood" hard?
? When is rest the right choice?
Close: Text or tell someone one thing you plan to do with them.
Chat: "What is the smallest version of that? Could you do it today?"
Adapt: A student who stops doing most things for two weeks or longer needs more than this page. Involve the counsellor and the family.
@unit 6
@info Catch the thinking trap
Your brain sorts through a huge amount of information, so it takes shortcuts. Some of them bend the truth.
|| Trap | What it does | Example
| **All or nothing** | Sees only perfect or useless | "If it is not an A, I failed."
| **Fortune telling** | Predicts the worst as a fact | "Nobody will come."
| **Mind reading** | Claims to know what others think | "They think I am weird."
| **Filtering** | Keeps the bad and throws out the good | "The coach said I was slow." (She also said: "Great passing.")
| **Blowing it up** | Makes it a disaster | "My life is over."
| **Taking the blame** | Makes it all about you | "They split up because of me."
| **Feeling is fact** | "I feel it, so it is true." | "I feel stupid, so I am."
| **Labels** | Turns one act into a whole person | "I am a loser."
# Catch it
A sudden drop in your mood is a clue. Stop and ask: "What just went through my mind?" Traps like words such as **always**, **never**, **everyone** and **no one**.
>> Naming a trap makes a little space between you and the thought. "I am having the thought that nobody will come" is not the same as "Nobody will come".
@sheet Trap spotter
1. Name the trap. Some have more than one right answer.
|| Thought | Trap
| "He looked bored. He hates my idea." |
| "I dropped the ball. I ruin every game." |
| "I just know I will freeze on stage." |
| "I feel guilty, so I must have done something wrong." |
| "Ten nice comments, one mean one. It was a terrible post." |
2. Change each thought into "I am having the thought that..." Choose one from above and say it both ways. What is different?
__ 2
3. My thought record, part one. Catch three this week. Private.
|| What happened | The thought, word for word | Feeling, 0 to 10 | Trap || 3 x 18
4. The trap I fall into most:
__ 1
@plan
Goal: Students catch quick thoughts and name eight common thinking traps.
Need: The two pages, ads or posts with extreme words (chosen by you)
1. Show a picture that can be seen in two ways. Your brain picked one without asking you.
2. Read the traps. In groups, make a new example for each. Use invented people only.
3. Hunt for "always, never, everyone, no one" in ads and headlines.
4. Do question 1, and compare answers. More than one can be right.
5. Explain the first half of the thought record. Students need the thought in its exact words.
? How might one of these shortcuts protect us?
? Can you be in a trap and still have a point?
Close: Write down your most common trap, and fold the paper.
Chat: "Right before your mood dropped, what went through your mind?"
Adapt: Never let students label each other's traps. It turns a tool into a put-down.
@unit 7
@info Put the thought on trial
A thought can feel completely true and still be only partly true. In a fair trial, both sides get to speak.
# Questions for the court
- What are the facts that support it? (Facts only. A feeling is not evidence.)
- What are the facts against it?
- Is there another way to explain it?
- If a friend were in my place, what would I tell them?
- Will this matter in a week? In a year?
- Does it help me to keep thinking this way?
# An example
**Thought:** "I have no friends."
|| For | Against
| I ate lunch alone on Monday and Tuesday. | Aisha asked me to be her partner. I hang out with my cousin. On Friday I sat with the band kids.
**Balanced thought:** "I was alone for two lunches, and that hurt. I do have some people. I could ask Aisha about tomorrow."
>> Balanced does not mean cheerful. If you do not believe it, it is not the right one yet.
# When the thought is true
Sometimes the facts say: yes, this is a real problem. Then do not argue with it. Go to unit 9 and solve it, or get help.
@sheet The trial
**Practice case:** Jade's group chat went quiet after she posted a joke. Thought: "Everyone thinks I am annoying." She believes it 90 out of 100.
|| Facts for | Facts against, or missing facts || 1 x 26
1. A balanced thought for Jade:
__ 2
# My case (private)
2. What happened, and the thought:
__ 2
How much I believe it, 0 to 100: {16} Feeling and size: {40}
|| Facts for | Facts against | Another way to see it || 1 x 34
3. My balanced thought:
__ 2
How much I believe the balanced thought: {16} The feeling now: {16}
4. One thing I will do next:
__ 1
@plan
Goal: Students weigh the evidence for a thought and write a balanced one that they believe.
Need: The two pages
1. Hold a short mock trial about something silly: "Pineapple belongs on pizza." Only facts are allowed. Notice how hard that is.
2. Read the example. Why is "I have loads of friends!" a weak answer?
3. Do Jade's case. Look for missing facts: what does Jade not know?
4. Students work alone on a small thought.
5. Talk about "when the thought is true". Give examples where action or help is the right answer.
? What makes something evidence?
? Why does a balanced thought work better than a positive one?
Close: Write the question from the list that helps you most. Keep it where you will see it.
Chat: "If this went to court, what would each side say?"
Adapt: Do not put racism, bullying or other harm on trial. You can look at the thought about oneself, such as "It is my fault", but never at whether it happened.
@unit 8
@info Worry: useful or stuck?
Worry can be useful when it leads to a plan. It is stuck when it goes around and around and nothing changes.
:: worrytree
# Why "just stop worrying" does not work
Try not to think of a green giraffe. See? Pushing a thought away brings it back. Try these instead.
- **Set a worry time.** Choose 10 to 15 minutes, the same time each day, but not at bedtime. Save your worries for it.
- **Shift your attention.** Do something that uses your senses or your hands.
- **Let it drift.** Picture the worry as a car going by. You can see it without getting in.
- **Live with "maybe".** Nobody can be 100% sure. Practise saying: "Maybe, maybe not. I will handle it if it comes."
>> Asking for comfort again and again, checking and looking things up feel good for a minute. Then the worry comes back for more.
@sheet Worry workshop
1. Useful or stuck? If it is useful, write a first step.
|| Worry | Useful or stuck? | First step
| "What if I miss the bus tomorrow?" | |
| "What if I pick the wrong career?" | |
| "I have two projects due on Thursday." | |
| "What if people still talk about what I said in Grade 4?" | |
2. My worry time: {30} for {16} minutes, in this place: {40}
3. My worry list. Write it down now, and think about it later. Private.
|| Worry | At worry time: still important? | Do or let go? || 4 x 12
4. Things that pull my attention back to now:
__ 2
5. A "maybe" that I can practise living with:
__ 1
6. Did what I feared happen? Look back in a week.
__ 2
@plan
Goal: Students tell useful worry from stuck worry, and try a set worry time.
Need: The two pages
1. Do the green giraffe test for 30 seconds. Count how often it came back.
2. Follow two invented worries through the picture.
3. Read the four tools. Ask which one suits which kind of person.
4. Do question 1 in pairs.
5. Students set a worry time and test it for a week.
? What do we get out of worrying? What does it cost?
? How do you know when checking has become too much?
Close: Choose your "maybe" sentence.
Chat: "Is this one we can do something about today?"
Adapt: Some worries are about real safety, money or family. These need support, not worry time.
@unit 9
@info Problem solving under pressure
Stress narrows your thinking. You see one way out, or none. A set of steps opens it up again.
|| Step | How
| **1. Define** | Write the problem in one sentence. Facts, not blame.
| **2. Brainstorm** | List at least five options. Do not judge yet.
| **3. Weigh** | Give the pros and cons for the best three. Think of now and later.
| **4. Choose and plan** | Who, what, when, where?
| **5. Test and review** | What happened? Keep it, change it or try the next one.
# Shrink it
"School is a disaster" cannot be solved. "I am missing three science labs" can be. If a problem is too big, cut it up until you reach a piece you can start today.
# Not every problem is yours to fix
You did not cause adult problems, and it is not your job to solve them. If someone is being hurt, or may be, tell an adult you trust.
>> A choice that is good enough today often beats a perfect one that never comes.
@sheet Solve it on paper
**Practice:** Malik promised to help a friend move on Saturday. Now his team has made the final, on the same day.
1. The problem in one sentence:
__ 1
2. Five options. Include one that seems silly.
__ 5
# My problem
3. In one sentence, facts only:
__ 2
|| My best options | Pros | Cons || 3 x 15
4. My plan.
|| What | When and where | Who can help | If it goes wrong || 1 x 20
5. Review, on {30}. What happened, and what is next?
__ 2
@plan
Goal: Students define a problem, compare options and test one.
Need: The two pages
1. Give groups a tricky but safe problem with a time limit. Then ask what stress did to their ideas.
2. Read the steps. Rewrite three complaints as problems.
3. Do Malik's problem. Aim for quantity first.
4. Students choose their own small problem and make a plan.
5. Book a time for step 5. Most people skip it, and it is where the learning is.
? What makes an option good now but bad later?
? How do you know that a problem is not yours to solve?
Close: Name the first step and the time you will take it.
Chat: "What have you tried? What have you thought of but not tried?"
Adapt: Listen first. A student who is upset may want to be heard before looking for answers.
@unit 10
@info Face it in steps
Avoiding something scary brings quick relief. That relief teaches your brain: "Good thing we got out of there!" So next time the alarm is louder.
:: wave
When you stay in a safe but scary situation, your brain gets new information: "It was hard, and I coped." With practice, the alarm gets quieter.
# How to build a ladder
- Choose a goal that matters to you.
- List situations from a bit scary (2 or 3) to very scary (8 or 9).
- Start low. Repeat a step until it gets easier or a bit boring.
- Before each step, predict what will happen. Afterwards, check.
- Drop your crutches bit by bit, such as staring at your phone so no one will talk to you.
# Example goal: join the drama club
Walk past the room. Say hi to someone who goes. Watch one meeting. Go with a friend. Read one line aloud.
>> This is for things that are safe. Fear of a real danger is doing its job.
@sheet My ladder
1. A safe goal that fear is keeping from me:
__ 1
2. My steps. Put the easiest at the bottom. Rate each one from 0 to 10.
:: ladder 6
3. Test each step.
|| Step | My prediction | What really happened | What I learned || 3 x 20
4. A small crutch that I could drop:
__ 1
5. How will I reward myself for trying?
__ 1
@plan
Goal: Students explain how avoiding things feeds fear, and break one goal into steps.
Need: The two pages
1. Ask why a scary movie is less scary the fifth time.
2. Draw the wave. Then draw what happens if you leave at the top.
3. As a class, build a ladder for an invented student who is afraid to phone and order food.
4. Discuss "safe but scary" and "really unsafe". Sort six examples.
5. Students may start a private ladder. Doing the steps is their choice and is not for marks.
? What have you stopped being afraid of? How did it happen?
? What does the word "crutch" mean here? When is one all right?
Close: Rate how ready you feel for your first step.
Chat: "What do you predict will happen? How could we find out?"
Adapt: Leave ladders for panic, trauma, staying home from school, or strong rituals to a trained professional. Never make a student face a fear in front of the class.
@unit 11
@info Speak up without blowing up
There are four common ways to deal with conflict.
|| Style | The message it sends | What it often leads to
| **Passive** | "My needs do not count." | You feel used, and others do not know.
| **Aggressive** | "Your needs do not count." | People get hurt or stay away.
| **Sneaky** | "I am fine." (Then you make them pay.) | No trust.
| **Assertive** | "We both count." | A real talk.
# Build a clear message
1. **Describe** the facts: "You posted that photo of me."
2. **Say how you feel:** "I felt embarrassed."
3. **Ask for** something exact: "Please take it down and check with me first."
4. **Listen**, and be ready to work something out.
# Saying no
A short no is enough: "No thanks, I am not into that." You do not owe anyone a long excuse. If they push, repeat it calmly.
>> Assertive does not mean that you get your way. It means that you said it with respect for both of you.
@sheet Say it straight
1. Name the style: passive, aggressive, sneaky or assertive.
|| What was said | Style
| "Sure, copy it. Whatever." (You wanted to say no.) |
| "You are such a user. Do your own work!" |
| "I am not OK with copying. I can explain question 3 to you." |
| "Oh, sorry, I 'forgot' to send it." |
2. Write an assertive message. Your friend keeps cancelling at the last minute.
|| Facts | Feeling | What I am asking for || 1 x 22
3. Write one for your own life.
|| Facts | Feeling | What I am asking for || 1 x 22
4. Three short ways to say no that sound like me:
__ 3
5. When would it be better to walk away or get help than to speak up?
__ 2
@plan
Goal: Students compare four styles and build an assertive message.
Need: The two pages
1. Read the same request in four styles. Students name each one.
2. Teach the four parts. Practise with small, invented conflicts.
3. In threes: one speaks, one answers, one watches for facts, feeling and request. Swap.
4. Practise a short no, repeated calmly.
5. Students write their own message. Using it is their choice.
? How does tone get lost in a text? What could you do about it?
? How do families and cultures differ in what they see as polite?
Close: Choose one of your "no" sentences and say it under your breath.
Chat: "Which part is hardest: the facts, the feeling or the request?"
Adapt: Speaking up can be risky for some students. Being safe comes first. Do not have a student confront someone who has harmed them.
@unit 12
@info Your inner coach
Everybody has a voice inside that comments on what they do. For many people it is harsher than anything they would ever say out loud to someone else.
:: twovoices "You choked again. You always do." | "That stung. What can you try next time?"
A coach is honest too, but a coach wants you to get better. Harsh words may seem to push you. In fact they often make people give up or hide their mistakes.
# How to switch voices
- **Notice:** "That is my inner critic."
- **Remember:** "Lots of people would find this hard."
- **Coach:** "What would help right now?"
# Rules you did not write
Critics often have rules: "I must always be nice." "I should never need help." Where did yours come from? Try a softer one: "I like to be kind, and I can say no."
>> Comparing your real life to someone else's best photos is not a fair contest.
@sheet Critic and coach
1. Turn the critic into a coach. Stay honest.
|| Critic | Coach
| "You said something so dumb." |
| "Everyone is better looking than you." |
| "You will never catch up." |
| Mine: |
2. Find a rule that you live by, and soften it.
|| My strict rule | What it costs me | A fairer rule || 2 x 18
3. Strengths that are not about marks or looks. Tick yours, and add two.
[] loyal | funny | curious | fair | patient | brave | creative | a good listener | keep trying | helpful | {24} | {24}
4. Proof of one of them, from this month:
__ 2
5. What I will say to myself the next time I mess up:
[[ 22 |
@plan
Goal: Students notice self-criticism and practise an honest, kinder voice.
Need: The two pages
1. Describe two invented coaches after a lost game. Which team tries harder next week?
2. Read the page. Collect rules that people their age live by. Which are helpful?
3. Do question 1 together, and keep the coach honest.
4. Students complete the rest alone.
5. Write one true, kind sentence about each student, and hand them out.
? Does self-kindness make people lazy? What is your evidence?
? Who profits when people feel bad about how they look?
Close: Read your last answer in your coach's voice.
Chat: "Would you say that to a friend? What would you say?"
Adapt: Take talk about self-hate, not eating or self-harm seriously, and follow your school's steps the same day.
@unit 13
@info Sleep is a superpower that costs nothing
Sleep helps you to remember, to concentrate and to keep your cool. Most people from 5 to 13 need 9 to 11 hours. From 14 to 17, it is 8 to 10 hours. In the teen years your body clock shifts later, so falling asleep early gets harder. You are not lazy.
# What helps
- Get up at about the same time every day, even on weekends.
- Get daylight in the morning, and move during the day.
- Avoid caffeine after lunch. Energy drinks are not made for people your age.
- Put your phone to bed outside your room.
- Keep your bed for sleeping, not for homework.
# If you are lying awake
If you have been awake for about 20 minutes, get up. Do something quiet in dim light, and go back when you are sleepy. That way your brain does not learn that bed is a place for being awake.
>> "If I do not sleep, tomorrow is ruined" is fortune telling. You have got through tired days before.
@sheet Sleep detective
1. Keep this for a week. Do not watch the clock. A good guess is enough.
|| Night | In bed | Asleep by | Up | Hours | Last screen | Energy, 0 to 10 || 7 x 9
2. My average number of hours: {20}
3. What goes with better nights?
__ 2
4. Choose two changes. Keep them for a week.
|| Change | When exactly | How I will remember || 2 x 14
5. My wind-down plan for the last 45 minutes:
__ 3
@plan
Goal: Students use a week of data to choose two changes to their sleep.
Need: The two pages
1. Take a private poll: how many hours last night? Show the answers without names. Find the mean and the range.
2. Read the page. Which ideas are possible in real homes?
3. Explain the record. Estimates are fine.
4. Look at the data after a week. Look for a link with energy.
5. Students test two changes for another week.
? Should school start later? What is the evidence?
? What keeps apps so hard to put down?
Close: Decide where your phone will sleep tonight.
Chat: "What does the hour before bed look like?"
Adapt: Watching sleep too closely can make worriers sleep worse. They can skip the record and just try one change.
@unit 14
@info Anger: the signal and the fire
Anger is a signal. It can tell you that a line was crossed, that something is unfair or that you have had enough. It gives you energy to act. The trouble starts when it chooses the action for you.
:: under Anger | hurt | fear | shame | jealousy | tiredness
# Fuel
Two people can meet the same event and react very differently. The thought makes the difference. "They did it on purpose" is fuel. "Maybe they did not see me" is not. Being hungry, tired or already stressed is fuel too.
# Cool, check, choose
- **Cool:** leave, breathe out slowly, loosen your hands and shoulders.
- **Check:** What do I know? What am I guessing? What is under this?
- **Choose:** let it go, solve it, or speak up when you are at 3 or lower.
>> Venting feels like it lets the pressure out. In studies, activities that calm the body lowered anger. Letting off steam did not.
@sheet Anger under the lens
1. Jordan sees a photo of a party. All his friends are in it, and nobody told him. He types: "Thanks a lot, fake friends."
|| A thought that adds fuel | What may be under the anger | Another way to see it || 1 x 22
What could he do in the first ten minutes? What could he write later?
__ 2
2. My own log. Choose small or medium events. Private.
|| What happened | Anger, 0 to 10 | Thought | What was under it | What I did || 3 x 15
3. My early signs:
__ 1
4. My cool-down that works at school, and one that works at home:
|| At school | At home || 1 x 16
5. If {60}, then I will {60}
@plan
Goal: Students separate the signal of anger from the action, and prepare a cool-down plan.
Need: The two pages
1. Ask for times when anger led to something good, such as a rule that was changed.
2. Read the page. Sort thoughts on the board: fuel or water?
3. Do Jordan's case in pairs. What does he know, and what is he guessing?
4. Practise the cool-down together: ten slow out-breaths and loose hands.
5. Students write their plan. Agree on a quiet signal for leaving the room.
? When is it right to be angry?
? Why do messages written at 8 out of 10 go wrong?
Close: Name one thing that you will do before you press "send".
Chat: "What did the anger want for you? Did what you did get it?"
Adapt: Do not treat fair anger about racism, bullying or injustice as the student's problem. Act on the cause. If a student scares others, breaks things or gets hurt, involve the counsellor and the family.
@unit 15
@info Take back your attention
Attention is limited, and many people want yours. Apps are built to pull you back. That is not a weakness in you. It is how they are designed.
:: beam what I choose | messages | noise | worries
# You do not multitask. You switch.
When two things both need thinking, your brain jumps between them. Each jump costs a little time and adds mistakes. You feel busy, and it takes longer. (Walking and talking is fine, because walking needs almost no thought.)
# Train it
- **Single task:** one thing, 15 to 25 minutes, then a real break.
- **Move the bait:** put your phone in another room or in your bag.
- **Come back:** when your mind wanders, name it ("planning", "worry") and return. No scolding.
- **Everyday practice:** do one ordinary thing with full attention, such as a shower, a song or a walk.
>> Attention wanders for everyone. The skill is the coming back.
@sheet Attention experiment
1. Work for 15 minutes with your phone near you and on. Then work for 15 minutes with it in another room. Do the same kind of task.
|| | Phone near | Phone away || 0
| How much I finished | |
| Mistakes | |
| Times my mind left | |
| How I felt, 0 to 10 | |
2. What do the results show? What else could explain the difference?
__ 2
3. One ordinary thing that I did with full attention:
__ 1
What I noticed that I usually miss:
__ 2
4. My plan for the coming week:
|| When and where I will do one thing | What I will move away || 2 x 15
@plan
Goal: Students test the cost of switching, and practise returning their attention.
Need: The two pages, a timer
1. Time the class: spell a long word aloud and then count down from 20. Then mix the two, one letter and one number. Compare.
2. Read the page. Which apps pull the hardest? What tricks do they use?
3. Practise for two minutes: listen, notice the wandering, come back.
4. Set up the experiment as homework. Talk about what makes a test fair.
5. Share the results. Accept results that do not fit.
? Why does switching feel faster than it is?
? When is letting your mind wander a good thing?
Close: One minute with nothing to do. What did your mind do?
Chat: "What do you want to give your attention to? What gets it instead?"
Adapt: Sitting still with your thoughts can be hard after a frightening experience. Offer listening, drawing or walking. Phones may be someone's link to safety or a medical device, so do not take them away.
@unit 16
@info Your energy budget
Think of energy as money. You get a certain amount each day. School, sports, chores, friends and worry all cost something. If you spend more than you have, you borrow from tomorrow.
:: battery 5
# Boom and bust
On a good day you do everything. The next day you are flat. A steadier way is to do some, rest and do some more. Stop while you still have a little left.
# Check the basics first
Before you decide that your life is a mess, check: sleep, food, water, movement, daylight, people and quiet. A low battery makes every problem look bigger.
# Three questions
- What must be done today, and what only feels that way?
- What can be smaller, later or shared?
- What will fill me up again?
>> "I should" is a clue. Try "I choose to" or "I choose not to". Does it change anything?
@sheet Energy budget
1. List yesterday. Mark each item with a minus for what it cost or a plus for what it gave, from 1 to 5.
|| What I did | Minus or plus || 6 x 10
2. Was I in the plus or in the minus at the end?
__ 1
3. Plan tomorrow so that the budget balances.
|| Must do | Could wait or be smaller | Fills me up || 2 x 16
4. Tick the basics for a week. Keep it to yourself if you like.
|| | Mon | Tue | Wed | Thu | Fri | Sat | Sun || 0
| Sleep | | | | | | |
| Meals and water | | | | | | |
| Movement, daylight | | | | | | |
| People | | | | | | |
| Quiet | | | | | | |
5. What goes together with a good day?
__ 1
@plan
Goal: Students see where their energy goes and plan a day that balances.
Need: The two pages
1. Give everyone twelve counters or paper clips. Read out an invented day. Students "pay" for each part. When do they run out?
2. Read the page. Compare people: the same activity can cost one person and fill another.
3. Fill in yesterday.
4. Plan tomorrow. Cut, shrink, share or move one thing.
5. Look at the basics after a week. Look for patterns, not perfect weeks.
? What costs you energy that others do not see?
? Is scrolling a plus or a minus? How can you tell?
Close: Name one thing that you will do smaller this week.
Chat: "What are you paying for right now that nobody knows about?"
Adapt: Leave out weight, calories and diet talk. Students who care for family members or have a job may not be able to cut much, so look for help and not for discipline. Tiredness that goes on for weeks is a reason to see a doctor.
@unit 17
@info Hack your habits
A large part of a day runs on habits. They save effort, but they do not care if they are good for you. Each one has three parts.
:: spiral Cue | Routine | Reward
The cue starts it: a time, a place, a feeling or a person. The routine is what you do. The reward is what you get: rest, fun, company or relief.
# Swap, do not just stop
Find out what the reward really is. Then keep the cue, and find a better routine that gives the same thing. If you snack because you need a break, a short walk may work. If you are hungry, it will not.
# Build a new one
- Start tiny, and tie it to something you already do.
- Make it easy to begin: put the guitar on the bed.
- Expect it to take weeks or months. People differ a lot.
- Never mind one missed day. Try not to miss two.
>> Part of you wants to change, and part of you does not. That is normal. Listen to both before you decide.
@sheet Habit lab
1. A habit that I would like to understand. Watch it for three days.
|| Cue: when, where, feeling, who | Routine | What I got from it || 3 x 13
2. Weigh it up.
|| | Good side | Not so good side || 0
| If I stay the same | |
| If I change | |
3. How much do I want to change it?
%% not at all | very much
4. My swap or my new habit. When {60}, I will {60}
5. What could get in the way? What will I do then?
__ 2
@plan
Goal: Students map a habit, weigh up a change and plan one small swap.
Need: The two pages
1. Ask students to write their name with the other hand. How much of writing is habit?
2. Read the page. Map a harmless example, such as checking a phone in line.
3. Students choose a habit that they do not mind writing about.
4. Weigh it up. There is a reason why every habit is still there.
5. Plan a swap. Check after one week and after three.
? Why does "just stop" rarely work?
? How do games and apps use cue, routine and reward?
Close: Share a cue that you will use, not the habit.
Chat: "What does it give you? What does it cost you? What would you like to do?"
Adapt: A student may write about vaping, alcohol, self-harm or eating. Say before you start what you must pass on. These need the counsellor or a doctor, not a class exercise.
@unit 18
@info See the whole picture
Brains notice threats first. It is an old survival trick. The result is a filter: one mean comment stays for a week, and ten kind ones are gone by lunch. You can balance it on purpose.
# Notice
Look for three small things each day. Be exact. "The bus driver waited for me" works better than "people".
# Thank
Tell someone what they did and what it meant. It is good for both of you.
# Give credit
Write down what you did, not how great you are. "I asked a question even though I was nervous." Effort, courage and rest all count.
# Not a cover-up
This is not "just be positive". Your problems are real, and so are the good moments. Looking for good things helps a bit with mood. It does not fix unfairness, and it is not a treatment for depression.
>> If someone says "Be grateful!" when you are hurting, you may answer: "I can be grateful and hurt."
@sheet Two-sided week
1. Write a line each day. The hard part may be there too.
|| Day | Something hard | Something good, exactly | Credit for me || 0
| Mon | | |
| Tue | | |
| Wed | | |
| Thu | | |
| Fri | | |
2. Someone who made a difference, and what I want to tell them:
__ 3
3. Read your week again. What would you have forgotten?
__ 2
4. Three things that I did well this year, big or small:
__ 3
@plan
Goal: Students notice good moments and their own efforts without denying what is hard.
Need: The two pages
1. Show a page with nine correct sums and one wrong. What did everyone see first?
2. Read the page. Talk about "both are true".
3. Turn vague lines into exact ones: "my friends", "school was fine", "I am good at art".
4. Students write today's line and one credit.
5. Offer time to write or record a thank-you. Sending it is a choice.
? When does "look on the bright side" not help?
? Why is it hard to give yourself credit?
Close: Tell a partner one thing that you saw them do well.
Chat: "What went a little better than you expected? What was your part in it?"
Adapt: Let students skip it when life is very hard. A student who finds nothing good for two weeks may be depressed. Talk in private and involve the counsellor.
@unit 19
@info Keep the upgrades
Skills fade if you do not use them. Setbacks will come too. A slip is one bad day. A slide is when you let that day decide the rest.
# Plan for a setback now
- Know your early signs: less sleep, staying in, snapping at people.
- Know your triggers: exams, fights, holidays, being ill.
- Decide on your first step while you are fine.
# Your toolkit
|| When this happens | Try this
| My body is on alert | A reset (unit 4)
| I do not feel like doing anything | One small action (unit 5)
| One thought keeps hitting me | Name the trap, hold a trial (units 6 and 7)
| My mind goes around and around | Worry time (unit 8)
| There is a real problem | Five steps (unit 9)
| I keep avoiding it | Ladder (unit 10)
| Someone crosses a line | Clear message (unit 11)
| I am hard on myself | Inner coach (unit 12)
>> Asking for help is one of the tools. People who use it are not weak. They have read the manual.
@sheet My personal manual
1. My early warning signs:
__ 2
2. My usual triggers:
__ 2
3. My three best tools:
|| Tool | When I will use it || 3 x 11
4. If I have a bad day, first I will
__ 1
If it lasts for more than two weeks, I will talk to
__ 1
5. People on my team:
|| At school | At home | A friend | A help line || 1 x 16
6. What I am proud of:
__ 2
7. I will check in with myself again on {40}
@plan
Goal: Students choose their best tools and write a plan for setbacks.
Need: The two pages, all earlier pages
1. In groups, make a one-minute ad for one tool. Watch them all.
2. Compare a slip and a slide, with an invented story.
3. Students look through their pages and choose three tools.
4. Write the plan. Do the skills check again, and compare.
5. Set a date for a short review in four to six weeks.
? What would you tell a student who starts this next year?
? What makes it hard to ask for help? What makes it easier?
Close: Share one tool that you will keep.
Chat: "Let's look at your plan together. What is missing?"
Adapt: Make sure that every student leaves with the name of one adult and the help page.`,
g912:`@unit 1
@info How change works
Your brain adapts to what you do often. With repetition, connections that are used together become stronger and more efficient. Scientists call this plasticity. It continues all your life, and it does not care whether a habit is good for you.
So a thinking habit such as "I will only embarrass myself" can become automatic, in the same way as typing or driving. It can also be changed by repeating something else. Expect weeks, not hours.
# What this program is
It is a set of practical skills. They have been tested in many studies, and they rest on a simple idea: thoughts, actions, feelings and body affect each other. You cannot switch off a feeling, but you can work on what you think and what you do.
# What it is not
It is not positive thinking. It does not claim that problems are all in your head. And it does not replace help from a professional, if that is what you need.
>> Treat each skill as an experiment. Predict, try, record, decide.
@sheet Baseline and goals
1. Where do you stand today? 0 is awful and 10 is excellent.
|| Area | Now | What would one point higher look like? || 0
| Friends and relationships | |
| Family | |
| School or work | |
| Sleep, energy, health | |
| Things I enjoy | |
| How I treat myself | |
2. Choose one area. Why does it matter to you?
__ 2
3. Write a goal that is specific, measurable, realistic and has a date.
__ 2
4. Break it down.
|| First step (this week) | Second step | Third step || 1 x 20
5. How confident are you that you will do the first step, from 0 to 10? {14}
If it is under 7, make the step smaller:
__ 1
6. If {60} then I will {60}
@plan
Goal: Students explain habit change in accurate terms and set a goal with a first step that they trust.
Need: The two pages
1. List five things you do without thinking. How did each become automatic?
2. Read the page. Discuss "It is not positive thinking."
3. Test the claims: which ones about the brain have you seen online? How would you check them?
4. Rewrite weak goals. Use the confidence rule: under 7 means smaller.
5. Students set a private goal.
? Why do big plans in January often fail by February?
? What is the difference between a value and a goal?
Close: Put the first step in your calendar.
Chat: "What would be different if this went one point up?"
Adapt: Steer away from goals about weight. Use actions that are in the student's control.
@unit 2
@info Read your emotions
An emotion is a fast summary of a situation. It prepares you to act: fear to escape, anger to defend, sadness to slow down and look for support. The summary is useful, but it can be based on old or missing information.
# Be exact
People who can tell their emotions apart often find it easier to choose what to do. Compare: "I feel bad" and "I feel ashamed about what I said, and nervous about seeing her".
|| Family | Milder | Stronger
| Anger | irritated, impatient | resentful, furious
| Fear | uneasy, tense | panicked, terrified
| Sadness | flat, disappointed | grieving, hopeless
| Shame and guilt | awkward, sorry | humiliated, ashamed
| Joy | content, relieved | proud, thrilled
# First and second emotions
You may feel hurt, and then angry about being hurt, and then guilty about the anger. The second and third layers often come from what you tell yourself about the first one.
>> You can accept an emotion without obeying it.
@sheet Emotion log
1. Peel back the layers. Tess snaps at her dad after he asks about her exam.
|| What shows | What may be under it | What she may need || 1 x 20
2. Log one moment a day. Private.
|| Day | Situation | Emotion (exact word) and size | Body | What I felt like doing | What I did || 6 x 15
3. Which emotion is easiest for you to notice? Which do you hide?
__ 2
4. What pattern do you see (time, place, people, sleep, food)?
__ 2
@plan
Goal: Students separate emotions, urges and actions, and find patterns.
Need: The two pages
1. Give each group one emotion family. They put ten words in order from mild to strong.
2. Read the page. Find first and second emotions in a scene from a novel you are studying.
3. Do Tess's layers together.
4. Students keep the log for a week.
5. Afterwards, discuss patterns in general terms only.
? When has an emotion given you good information? When has it misled you?
? Who is allowed to show which emotions? Who decides?
Close: One exact word for how you feel now. You can keep it private.
Chat: "What did you feel like doing? What did you do?"
Adapt: Logging can feed brooding in some students. Limit it to two minutes a day, or stop.
@unit 3
@info The loop model
A situation does not lead straight to a feeling. Your interpretation comes in between, often so fast that you do not notice.
:: loop Situation | Thoughts | Emotions and body | Behaviour
# How loops keep themselves going
Aaron thinks that people find him boring. At a party he stays by the wall and checks his phone. No one talks to him. He goes home early and thinks: "I knew it."
His behaviour protected him from being rejected. It also made sure that nobody could prove him wrong. This is why avoiding something can keep a belief alive for years.
# Ways in
- **Thoughts:** notice and test them (units 6 and 7).
- **Behaviour:** do something different and see what happens (units 5 and 10).
- **Body:** bring the alarm down enough to think (unit 4).
- **Situation:** solve the real problem (unit 9).
>> The model describes how a problem keeps going, not who is to blame for it. Some situations are unfair or harmful, and those need to change.
@sheet Map what keeps it going
1. Draw Aaron's loop. Then mark two places where he could step in.
:: loopblank
2. Your own loop, with a situation that bothers you at a level of 3 to 5 out of 10. Private.
|| Situation (who, where, when) | Thoughts | Emotions, 0 to 10, and body | Behaviour || 1 x 40
3. What did you gain from this behaviour in the short term?
__ 1
4. What does it cost you in the long term?
__ 2
5. One change you could test:
__ 2
@plan
Goal: Students map how thoughts and behaviour keep a problem going.
Need: The two pages
1. Give one situation: "Your friend posts pictures of a party you did not know about." In pairs, find four interpretations and the feeling each brings.
2. Read about Aaron. Where is the trap? What did he learn from the party?
3. Draw the loop and choose two ways in.
4. Students map their own situation. Remind them to pick a small one.
5. Compare short-term gain with long-term cost.
? Can you think of a loop between two people, or two countries?
? What does this model leave out?
Close: Which way in seems most possible to you?
Chat: "What did you do next? And what did that lead to?"
Adapt: Name the limits of the model. Poverty, racism and violence are not thinking errors.
@unit 4
@info Turn down the alarm
Your body has an alarm system. It raises your heart rate, quickens your breathing and moves blood to your large muscles. In a panic it can feel as if something is terribly wrong. The feelings are intense, but the alarm itself is not harmful, and it fades with time.
# Skills
- **Paced breathing.** In for 4 seconds, out for 6. Go on for three to five minutes. Breathe gently, not deeply.
- **Muscle release.** Tense each group for 5 seconds, release for 10 to 15. Hands, arms, shoulders, face, stomach, legs, feet.
- **Grounding.** Describe what is around you, in detail and without judging it.
- **Present-moment attention.** Do one everyday thing, such as showering, with full attention. When your mind wanders, bring it back. The bringing back is the exercise.
# Use with care
These skills help you to stay in a situation. They are not a way to get rid of every uncomfortable feeling. If you believe "I can only cope if I breathe", the skill has become a crutch.
>> If you have chest pain, faint or have signs that are new to you, get medical advice. Do not assume it is stress.
@sheet Practice log
1. My early signs of tension:
[] jaw | shoulders | stomach | headache | fast heart | shaky hands | short breath | restless | {24}
2. Practise one skill a day for a week. Rate your tension from 0 to 10.
|| Day | Skill | Minutes | Before | After | Notes || 7 x 9
3. Which skill works for me? In what kind of situation?
__ 2
4. A cue that will remind me to practise (after brushing my teeth, on the bus):
__ 1
5. A situation in which I will stay, and use the skill to help me stay:
__ 2
@plan
Goal: Students understand the stress response and practise a settling skill for a week.
Need: The two pages, a timer
1. Compare the signs of excitement and of fear. What makes the difference? (The interpretation.)
2. Teach paced breathing. Try it for three minutes, eyes open or closed.
3. Teach muscle release. Leave out any sore or injured part.
4. Try one minute of full attention to a sound. Discuss wandering minds.
5. Students choose one skill for a week.
? When is stress helpful?
? How is grounding different from ignoring a problem?
Close: Two minutes of your chosen skill.
Chat: "What would help you to stay in the room for five more minutes?"
Adapt: Turning attention inward can bring up distress, above all after trauma. Give a choice each time, and offer movement.
@unit 5
@info Get moving before you feel ready
Low mood takes away energy, interest and hope. It is natural to pull back. But pulling back takes away the things that keep a mood up: enjoyment, progress and people.
:: spiral Low mood and energy | Pull back | Less joy, progress and contact
Planned activity is one of the best-tested ways to lift a low mood. You act on a plan and not on how you feel.
# Three ingredients
- **Enjoyment:** pleasant for its own sake
- **Mastery:** gives a sense of progress, even if it is dull
- **Connection:** brings you closer to people
# Tips
- Look at your week first. What do you do now, and how does it affect you?
- Schedule it: what, when, where, with whom.
- Start at a level you can manage on a bad day.
- Rate your mood after. Your prediction is often too low.
- Choose some activities because they fit the person you want to be.
>> If you have had a low mood most of the day for two weeks or more, talk to someone. It is common, and it can be treated.
@sheet Activity planner
1. Look back at yesterday and today.
|| Time | What I did | Mood, 0 to 10 | E, M or C (enjoyment, mastery, connection) || 5 x 10
2. What is missing from my week?
__ 1
3. My plan. Predict your mood, and check it afterwards.
|| Day | Activity (small and exact) | Predicted | Actual || 5 x 11
4. What got in the way? What will I change?
__ 2
5. Something that matters to me, and an activity that fits it:
|| What matters | An activity || 2 x 12
@plan
Goal: Students link activity and mood in their own data, and schedule three to five activities.
Need: The two pages
1. Students predict their enjoyment of a five-minute walk. Walk. Compare.
2. Read the page. Why is mastery on the list, and not only fun?
3. Fill in the first table for today.
4. Plan the week. Share ideas that cost nothing.
5. Review predictions against results.
? How does social media score on enjoyment, mastery and connection?
? Why does "follow the plan, not the mood" help?
Close: Invite someone to one planned activity.
Chat: "What did you stop doing? What would 10% of it look like?"
Adapt: Overloaded students may need less, not more. Plan rest on purpose. Refer students with a low mood that lasts.
@unit 6
@info Automatic thoughts and thinking traps
Automatic thoughts are quick, brief and often unnoticed. They sound like facts. They may be words or pictures.
|| Trap | Pattern | Example
| **All or nothing** | No middle ground | "One bad mark, and university is gone."
| **Fortune telling** | A guess treated as a fact | "The interview will be a disaster."
| **Mind reading** | You assume you know what they think | "He thinks I am clingy."
| **Mental filter** | Only the negative counts | "They praised it to be polite."
| **Catastrophizing** | Jumps to the worst case | "If I blush, I will never live it down."
| **Personalizing** | You take on all the blame | "The team lost because of me."
| **Emotional reasoning** | A feeling used as proof | "I feel like a burden, so I am one."
| **Should rules** | Strict demands on you or others | "I should be able to cope alone."
| **Labelling** | A whole person in one word | "I am a failure."
# How to catch them
- Use a shift in mood as your signal.
- Ask: "What did that say about me? What am I afraid will happen?"
- Turn questions into statements. "What if I fail?" hides "I will fail, and I will not cope."
>> Try adding: "I notice the thought that..." You are the one who notices. You are not the thought.
@sheet Thought log
1. Find the hidden statement behind each question, and name the trap.
|| Question | Hidden statement | Trap
| "What if they do not like me?" | |
| "Why am I like this?" | |
| "What if I panic on the plane?" | |
2. Log your own thoughts this week. Private.
|| Situation | Automatic thought (exact words) | Belief, 0 to 100 | Emotion, 0 to 10 | Trap || 4 x 22
3. A theme that comes up again and again:
__ 2
4. Take one thought. Say it, then say it with "I notice the thought that..." in front. What changes?
__ 2
@plan
Goal: Students catch automatic thoughts in exact words and recognize patterns.
Need: The two pages
1. Read a short scene. Students write the first thought that comes. Compare. Same scene, different thoughts.
2. Review the nine traps. Groups find examples in fiction, ads or public debate.
3. Teach "turn questions into statements".
4. Students complete question 1, then start the log.
5. Discuss: a trap label is a hint, not a verdict.
? Which traps does advertising set on purpose?
? When is worst-case thinking part of a job?
Close: Choose one thought and add "I notice the thought that...".
Chat: "What did that say about you, in your mind?"
Adapt: If a log shows hopelessness or thoughts of death, act the same day. Explain this limit before students write.
@unit 7
@info Test your thoughts
Testing a thought does not mean proving yourself wrong. It means getting an accurate picture, and then acting on it.
# Step by step
1. Write the thought as a statement. Rate how much you believe it.
2. List facts that support it. Would they hold up in court?
3. List facts that do not fit, including the ones you tend to brush off.
4. Look for other explanations.
5. Ask: "What is the worst, the best and the most likely outcome? How would I cope?"
6. Write a balanced thought. Rate your belief and your emotion again.
# Example
**Thought:** "I will fail the course." (85 out of 100)
**For:** I failed one test. I have missed three classes.
**Against:** My average is 61. The final counts for 30%. I passed the last two assignments.
**Balanced:** "I am at risk, but I am passing. If I see the teacher on Thursday and catch up on two chapters, I have a fair chance." (75)
# When you cannot decide by thinking
Run an experiment. If you predict that people will laugh when you ask a question, ask one, and count.
>> Some painful thoughts are accurate. Then the next question is: "What do I need, and who can help?"
@sheet Full thought record
1. Situation:
__ 1
2. Automatic thought: {84} Belief: {14}
3. Emotions and size: {110}
|| Facts for | Facts against | Other explanations || 1 x 48
|| Worst case, and how I would cope | Best case | Most likely case || 1 x 26
4. Balanced thought. Belief: {14}
__ 2
5. Emotions now: {110}
6. Next step, or an experiment to test it:
|| What I will do | What I predict | What happened | What I learned || 1 x 30
@plan
Goal: Students complete a full thought record and design a simple experiment.
Need: The two pages
1. Give two headlines about the same event. Which facts does each leave out?
2. Work through the example. Mark which statements are facts.
3. As a class, complete a record for an invented student who was not invited.
4. Students complete one alone, on a thought at a level of 3 to 5.
5. Design an experiment for one common prediction.
? Why does a fact against the thought often feel weak at first?
? How is this like, and unlike, the scientific method?
Close: Write down the one question that helps you most.
Chat: "What is the most likely outcome? And if the worst happened, what would you do?"
Adapt: Do not test whether discrimination or harm was real. Work with what it made the student believe about themselves, and with what they need.
@unit 8
@info Worry and rumination
Worry looks ahead: "What if...?" Rumination looks back: "Why did I...?" Both feel like problem solving. Usually they are not.
# A quick test
Ask: "Has this led to a decision or a step in the last few minutes?" If not, change gears.
:: worrytree
# Tools
- **Delay it.** Save worries for a set 15 minutes a day. You are not forbidding them, just moving them.
- **From "why" to "how".** "Why does this always happen?" becomes "How can I handle the next hour?"
- **Return your attention.** Notice, name ("worrying"), and come back to what you are doing.
- **Make room for uncertainty.** Worry demands a guarantee. Practise small uncertainties: send a message without rereading it, or try a new café without checking the reviews.
>> Checking, asking again and searching for symptoms keep worry alive. Try to cut them down a little at a time.
@sheet Worry record
1. Sort your worries. Private.
|| Worry or "why" question | Can I act on it? | If so, my next step. If not, what I will turn to || 4 x 15
2. My worry time: {30} Place: {40} For {14} minutes
3. A week of worry time.
|| Day | Worries I put off | Still important at worry time? || 5 x 9
4. An uncertainty experiment.
|| Small uncertainty I will allow | What I fear | What happened || 2 x 16
5. What do I believe worry does for me? What is the evidence?
__ 2
@plan
Goal: Students tell worry from problem solving, and test delay and uncertainty.
Need: The two pages
1. Ask for reasons why worrying helps. List them, and check each one: does it?
2. Read the page. Compare "why" and "how" questions with an invented example.
3. Use the picture for two worries.
4. Set up worry time. Agree on what to do when it feels silly.
5. Choose one small uncertainty to allow this week.
? How do notifications train us to check?
? What decisions have you made without being certain?
Close: Turn one "why" question into a "how" question.
Chat: "If this worry had an answer, what would you do then?"
Adapt: Constant checking, repeated rituals or worry that takes hours a day need a professional.
@unit 9
@info Solve the solvable
Good problem solving has two parts. One is your attitude: seeing problems as normal, and believing that effort may help. The other is the method.
|| Step | Questions
| **1. Define** | What exactly is wrong? Who, what, when, where? What would "solved" look like?
| **2. Generate** | What are ten options? What would someone I admire do?
| **3. Decide** | Short term and long term, for me and for others? What can I live with?
| **4. Act** | What is the first step? What do I need?
| **5. Review** | What changed? What did I learn?
# Control, influence, accept
|| I control | I can influence | I cannot change
| My effort, my words, my schedule | A friend's opinion, a team's plans | The past, other people's choices, the weather
Put your energy in the first two columns. For the third, look at how to take care of yourself while it is hard.
>> Deciding not to decide is a decision too.
@sheet Decision sheet
1. The problem, in facts:
__ 2
2. What would "good enough" look like?
__ 1
3. Sort it.
|| I control | I can influence | I cannot change || 1 x 24
4. Compare your options.
|| Option | Short term: for and against | Long term: for and against | Score, 0 to 10 || 4 x 15
5. My choice, and the first step:
__ 2
6. What might stop me, and what then?
__ 2
7. Review date: {30} Result:
__ 1
@plan
Goal: Students define a problem, sort what they control, and compare options over time.
Need: The two pages
1. In pairs, generate ten options for: "You have a shift, a party and an exam in the same weekend."
2. Sort the parts of that problem into control, influence and accept.
3. Score the best three options. Do short term and long term agree?
4. Students work on their own decision.
5. Plan the review.
? When is accepting something wise, and when is it giving up?
? How can your values break a tie?
Close: State your first step and when you will take it.
Chat: "Which part of this is yours?"
Adapt: Some students carry adult burdens, such as care, work or money. Help them to find real support, not only better planning.
@unit 10
@info Approach what you avoid
Avoiding brings relief, and the relief is a reward. That is why it becomes a habit. The cost is that your world gets smaller, and you never find out what would have happened.
:: wave
# What facing it teaches
You may find out that the feared thing rarely happens, or that it is less bad than you thought, or that you can handle it. New learning does not wipe out the old fear. It competes with it, so variety and repetition help.
# Design good steps
- Choose something you value.
- Write down the exact prediction: "If I speak, my voice will shake and people will laugh."
- Choose a step at a level of about 3 to 5.
- Leave out safety behaviours, such as rehearsing each sentence or sitting by the door, when you are ready.
- Stay until you have learned something, not just until you feel calm.
- Repeat in different places, with different people.
>> This is for situations that are objectively safe. For panic, trauma or obsessive fears, work with a trained professional.
@sheet Approach plan
1. What do I avoid? What do I miss because of it?
__ 2
2. My steps, from easier to harder. Rate each from 0 to 10.
:: ladder 7
3. Small habits that I use to feel safe, and could drop:
__ 2
4. Test your predictions.
|| Step and date | Exact prediction, and how sure I am | What happened | What I learned || 3 x 24
@plan
Goal: Students explain how avoiding keeps fear going, and design a graded approach.
Need: The two pages
1. Draw two lines on one graph: fear if you leave early, and fear if you stay. Discuss what the brain learns in each.
2. Read the page. What is a safety behaviour? Which are harmless?
3. Build an approach plan for an invented student who avoids phone calls.
4. Write exact predictions that can be tested.
5. Students may start their own plan. It is private and is not marked.
? Why might repeating a step in a new place matter?
? How would you tell real danger from false alarm?
Close: Write one prediction that you could test this week.
Chat: "What exactly do you think would happen? How could you find out safely?"
Adapt: Do not run exposure for students in your class. Teach the idea. Leave the doing to the student, the family and, if needed, a professional.
@unit 11
@info Assertive communication and boundaries
Being assertive means standing up for yourself while respecting the other person. It is a skill, not a type of person.
# A script
|| Part | Example
| **Describe** the facts | "This is the third time you have asked me to cover your shift."
| **Express** the effect | "I am tired, and I am falling behind at school."
| **Ask** for something clear | "Please ask someone else this month."
| **Agree** on what is next | "I can swap one Saturday if you take my Tuesday."
# Boundaries
A boundary says what **you** will do. "You must stop yelling" is a demand. "If the yelling goes on, I will leave and we can talk tomorrow" is a boundary.
# When it gets hard
- Repeat your point calmly: "I understand, and my answer is still no."
- Agree with what is true: "You are right, I was late. I still want to talk about this."
- Take a break: "I need twenty minutes. Then I will come back."
# Know the red flags
Someone who checks your phone, cuts you off from friends, threatens you or pressures you into sex is not having "a communication problem". That is not your fault. Get help from someone you trust.
@sheet Prepare the talk
1. Demand or boundary? Rewrite the demands as boundaries.
|| Sentence | Which? | As a boundary
| "Stop texting me at midnight!" | |
| "I turn my phone off at ten." | |
| "You are not allowed to talk about me." | |
2. Prepare a real conversation. Private.
|| Describe | Express | Ask | Agree || 1 x 36
3. What might they say? What will I answer?
|| They might say | I could answer || 2 x 15
4. The right time and place:
__ 1
5. Afterwards: what went well? What would I change?
__ 2
6. Is it safe to have this talk alone? If I am not sure, I will ask:
__ 1
@plan
Goal: Students prepare an assertive message and tell a boundary from a demand.
Need: The two pages
1. Play one conflict three ways: passive, aggressive, assertive.
2. Read the script. Practise with work, group projects and roommates.
3. Turn demands into boundaries.
4. In threes, practise, with one person observing. Use invented cases.
5. Go over the red flags and where to get help.
? How do gender, age and culture change how assertiveness is received?
? What is hard to say in a text but easier face to face? And the other way around?
Close: Write the first sentence of your talk.
Chat: "Let's rehearse. Who am I, and what do I usually say?"
Adapt: Some students may recognize their own relationship in the red flags. Stay near after class, and know your school's steps.
@unit 12
@info Core beliefs and self-compassion
Under your quick thoughts lie deeper beliefs about yourself, other people and the world: "I am not good enough." "People leave." They often form early, and they made some sense at the time. They act like tinted glasses: what fits comes through, and the rest is filtered out.
# From belief to rule to thought
|| Level | Example
| Core belief | "I am not good enough."
| Rule | "I must be perfect, or people will find out."
| Automatic thought | "One typo. They will think I am careless."
# Loosen a core belief
- Collect evidence for a fairer belief every day, even small things.
- Test the rule: hand something in that is good, not perfect.
- Ask where the belief came from. Is that voice still right?
# Self-compassion
This means treating yourself as you would treat a good friend: notice that it hurts, remember that all people struggle, and be kind. In studies, it goes along with less worry and low mood, and it does not make people lazy.
>> Deep beliefs change slowly. If yours are very painful, a counsellor is a good partner for this work.
@sheet New evidence
1. Find the rule in each one, and write a fairer rule.
|| Behaviour | The rule behind it | A fairer rule
| Rewrites a message eight times | |
| Never asks for help | |
| Says yes to everything | |
2. A belief about myself that holds me back:
__ 1
3. A fairer belief that I would like to grow:
__ 1
4. Evidence for the fairer belief. Add one a day.
|| Date | What happened | What it says about me || 5 x 11
5. A letter to myself. Write as a kind friend who knows the whole story.
__ 6
@plan
Goal: Students see the link between beliefs, rules and thoughts, and practise self-compassion.
Need: The two pages
1. Show how a filter works: count everything red in the room for 20 seconds. Then ask what was green.
2. Read the page. Trace belief, rule and thought for a character in a novel.
3. Find rules in question 1.
4. Students complete the rest in private.
5. End with something light. This unit can bring up strong feelings.
? Which rules does our society hand out for free?
? How is self-compassion different from making excuses?
Close: Write one true and kind sentence to yourself.
Chat: "How long have you believed that? Who told you?"
Adapt: Do not ask students to share core beliefs. Do not dig for causes. Check on anyone who is quiet or upset afterwards.
@unit 13
@info Sleep, energy and daily rhythm
From 14 to 17, you need about 8 to 10 hours. From 18 on, about 7 to 9. In the teen years the body clock runs later, and school does not. That gap is real.
# Strongest habits first
- **Same wake-up time** every day, within about an hour.
- **Bright light** and movement early in the day.
- **Bed is for sleep.** If you are awake for about 20 minutes, get up, do something quiet in dim light and return when you are sleepy.
- **Build sleep pressure.** Keep naps under 30 minutes, and before mid-afternoon.
- **Caffeine** stays in the body for many hours. Stop by early afternoon.
- **Alcohol and cannabis** may make you drowsy, but they make sleep worse.
# Thoughts that keep you awake
"I have to sleep now, or tomorrow is ruined" turns on the alarm. A fairer thought: "Rest is good too. I have managed on little sleep before."
>> See a doctor if you sleep badly at least three nights a week for three months, snore loudly or stop breathing, or cannot stay awake in the day.
@sheet Sleep log and experiment
1. Estimate. Do not watch the clock.
|| Night | To bed | Asleep | Awake in the night | Up | Hours asleep | Caffeine after 1:00? | Energy, 0 to 10 || 7 x 9
2. Average hours asleep: {16} Earliest and latest wake-up time: {40}
3. What do the data suggest?
__ 2
4. My two-week experiment.
|| One change | How I will do it | What I expect || 1 x 22
5. A thought that keeps me awake, and a fairer one:
|| Thought | Fairer thought || 1 x 18
6. Result after two weeks:
__ 2
@plan
Goal: Students use their own sleep data to design a two-week experiment.
Need: The two pages
1. Vote: true or false? "You can catch up on all lost sleep on Saturday." "Alcohol helps you to sleep well." (Both are false.)
2. Read the page. Rank the habits by effect and by difficulty.
3. Set up the log.
4. Calculate means and ranges in class, with invented data.
5. Design a two-week experiment that changes only one thing.
? What would a school that takes sleep seriously look like?
? Why change only one thing at a time?
Close: Set tomorrow's wake-up time.
Chat: "What time do you get up on Sunday? And on Monday?"
Adapt: Shift work, small children at home and noise limit what is possible. Find the one habit that fits.
@unit 14
@info Working with anger
Anger has a job. It protects limits, points to injustice and gives you force. It becomes a problem when it comes too often, gets too strong, lasts too long, or makes you act in ways that you regret.
:: under Anger | hurt | fear | shame | helplessness | exhaustion
# What builds it
- **Load:** lack of sleep, hunger, pain, stress from earlier in the day
- **Trigger:** what just happened
- **Meaning:** "They did it on purpose." "They should know better." "Nobody respects me."
Meaning is often the strongest part, and the only one you can check right away.
# Cool, check, choose
Cool the body first. In studies, calming activities reduced anger. Venting did not. Then check the meaning. Then choose: let it go, solve the problem or speak up. Take a break before you are at 7, and say when you will come back.
>> Feeling angry is never the problem. Threatening, hitting, breaking things or controlling someone is, whoever does it. If it happens to you or if you do it, reach out for help.
@sheet Anger log
1. Record two or three times. Private.
|| Load | Trigger | Meaning I gave it | Anger, 0 to 10 | What I did | Result || 3 x 19
2. Which meanings come back again and again? What else could be true?
__ 2
3. What was under the anger?
__ 1
4. Short term and long term:
|| How I usually act | What I gain at once | What it costs later || 2 x 14
5. My time-out plan: my sign, my words, where I go, when I come back.
__ 3
@plan
Goal: Students analyze anger as load, trigger and meaning, and write a time-out plan.
Need: The two pages
1. Collect examples of anger that changed something for the better.
2. Read the page. Take an invented case, such as a friend who is late again. Vary the load and the meaning. What happens to the number?
3. Discuss venting. Why does it feel as if it works?
4. Fill in one row of the log from a mild event.
5. Write the time-out plan. Share only the words that you would use.
? Is "I was angry" an explanation or an excuse?
? Who is allowed to show anger, and who gets punished for it? Think of gender, race and age.
Close: Say your time-out sentence to a partner.
Chat: "What did the anger protect? Is there a way to protect it that costs less?"
Adapt: Watch for violence at home or in a relationship, on either side. Assertive talk is not the answer there. Safety is. Involve the counsellor.
@unit 15
@info Attention is a skill
What you attend to becomes your day. Attention is limited, and there is a lot of money in catching it.
:: beam what I choose | messages | noise | worries
# The myth of multitasking
Two tasks that both need thinking do not run side by side. The brain switches. Each switch costs time and accuracy, and the cost grows with harder tasks. At a desk, that is annoying. While driving, it can kill.
# Two kinds of practice
- **Focus:** choose one task, remove what pulls at you, work for 25 minutes and take a break of 5.
- **Awareness:** do one ordinary thing and notice it fully. When the mind leaves, name where it went, and return.
# Why it helps with stress
Worry lives in the future, and regret in the past. Coming back to what is here gives you a choice about what to do next. The aim is not an empty mind, and it is not always relaxing.
>> A break with your phone fills your attention again. A break without it empties it.
@sheet Attention audit
1. Track one evening. Note each time you switch.
|| Time | What I was doing | What pulled me away | Did I choose it? || 5 x 10
2. A focus block of 25 minutes. Before: what exactly will I finish?
__ 1
After: what happened?
__ 1
3. Awareness practice, five minutes a day.
|| Day | What I did | Where my mind went | One thing I noticed || 5 x 10
4. A rule for my phone that I am willing to try for one week:
__ 1
5. What changed, and what did not?
__ 2
@plan
Goal: Students measure how often they switch, and practise focus and awareness.
Need: The two pages, a timer
1. Time a task done straight and then mixed, such as naming months and counting by sevens. Work out the cost in per cent.
2. Read the page. Ask for exceptions, such as music with homework. How could you test it?
3. Practise awareness for three minutes, eyes open or closed.
4. Start the audit from memory with yesterday evening.
5. Agree on a one-week trial. Compare results.
? Who earns money from your attention?
? When is distraction the right choice?
Close: Put everything away. Look out of the window for one minute.
Chat: "What would you do with one more hour of real attention?"
Adapt: Awareness exercises can bring up distress after trauma. Offer an outside focus, such as sounds, and let anyone stop. Students with ADHD are not failing at this. Shorter blocks and movement are part of the plan.
@unit 16
@info Pace yourself
Your energy is limited, and stress costs energy too. Many people run the same pattern: push hard on good days, crash, feel guilty and push again.
# Three zones
|| Zone | Signs | What follows
| **Too much** | Rushed, irritable, no breaks | Tired and ill more often, more mistakes
| **Balanced** | Challenged, with time to recover | Steady progress
| **Too little** | Bored, flat, putting things off | Less energy, lower mood
Doing nothing for a long time also drains you. The aim is the middle.
# How to pace
- Know your basics: sleep, regular meals, movement, daylight, people.
- Plan breaks before you need them.
- Leave a little in reserve each day.
- Ask of each "should": who says so, and what if I do not?
>> Check HALT before a big decision or a hard talk. Are you hungry, angry, lonely or tired?
@sheet Energy audit
1. My zones. How do I notice each one?
|| | My signs | What helps me return to balance || 0
| Too much | |
| Balanced | |
| Too little | |
2. This week. What costs me energy? What gives it back?
|| Costs | Gives back || 5 x 9
3. One "should" that I will question:
__ 1
I choose to {50} I choose not to {50}
4. Change three things.
|| Drop or shrink | Share or delay | Add || 1 x 22
5. Check after a week. Which zone was I in most of the time?
__ 1
@plan
Goal: Students recognize three energy zones and change three things in their week.
Need: The two pages
1. Draw a line from "too little" to "too much". Students mark in private where they were last week.
2. Read the page. Collect signs for each zone.
3. Do the audit. Remind students about hidden costs: worrying, hiding something, caring for family.
4. Practise one sentence for saying no or asking for more time.
5. Review after a week.
? Why do people brag about being busy?
? What is the difference between being lazy and being empty?
Close: Name one thing that you will leave out.
Chat: "If you had to give back 10% of your week, what would go?"
Adapt: No weight, calorie or diet talk. For some students the load is a job, care for family or money. Look for practical help and extra time. Long-lasting exhaustion needs a doctor.
@unit 17
@info Change a habit
A habit is a shortcut: cue, routine, reward. The more often it runs, the less you decide.
:: spiral Cue | Routine | Reward
# Find the real reward
Test it. If you scroll at midnight, is it for fun, company, or so that tomorrow does not start? Try a different routine each night, and see which one takes the craving away.
# Weigh it up
Every habit has done something for you. If you list only the bad sides, the other half of you will argue back. Look at both, and then decide. "Not now" is an honest answer.
# Make a plan that survives
- When (cue), then (small action).
- Change the surroundings. That beats willpower.
- In one well-known study, new habits took from 18 days to more than 200 to become automatic. The average was about two months.
- One slip is information. What was the cue?
>> If you feel sick, shaky or panicky when you stop using something, that is more than a habit. Talk to a doctor or a counsellor. It is treatable.
@sheet Decision and habit plan
1. The change that I am thinking about:
__ 1
2. Look at all four boxes.
|| | Benefits | Costs || 0
| Staying the same | |
| Changing | |
3. How important is it to me? How confident am I?
%% not at all | completely
Mark I for important and C for confident. What would raise the lower one by one point?
__ 1
4. Watch the habit.
|| Cue | Routine | Reward || 2 x 12
5. My plan. When {60}, I will {60}
6. What I will change around me, and who will know about it:
__ 2
@plan
Goal: Students weigh up a change and design one habit plan based on its cue and reward.
Need: The two pages
1. Students list what they did today without deciding.
2. Read the page. Map one public example, such as opening an app when bored.
3. Fill in the four boxes. Ask for the benefits of staying the same first.
4. Rate importance and confidence. Work on the lower one.
5. Write the plan. Review after two weeks and adjust it.
? Is willpower overrated?
? What makes someone defend a habit that they want to lose?
Close: Name one change to your surroundings, such as a charger in the kitchen.
Chat: "What are the good things about it? And the less good ones? Where does that leave you?"
Adapt: Be ready for substance use, self-harm or disordered eating. Tell students before they write what you have to pass on. Do not collect the page. Offer the help page to everyone.
@unit 18
@info Balance the filter
Low mood and stress work like dark glasses. Mistakes stand out, and what went well fades. You do not have to argue with the glasses. You can collect the missing data.
# Three practices
- **Savour:** stay with a good moment for ten more seconds. What do you see, hear and feel?
- **Thank:** write to someone about one exact thing they did and what came of it.
- **Credit:** note what you did, chose or put up with today. Getting up on a bad day counts.
# What it can and cannot do
Studies find that gratitude exercises have a small effect on mood. They are a helpful extra, and not a treatment. They should never be used to talk someone out of pain, anger or a fair complaint.
# If it feels fake
Go smaller and more exact. Not "I am grateful for my life", but "The first sip of tea was hot." Neutral is fine too.
>> Comparing yourself with someone who is worse off is not gratitude. It only adds guilt.
@sheet Missing data
1. For one week, collect what your filter leaves out.
|| Day | A good or neutral moment, exactly | Credit: what I did or got through || 7 x 11
2. Savour one moment on purpose. Describe it so that a stranger could feel it.
__ 3
3. A letter that I could write. To whom, for what, and what came of it?
__ 3
4. What do I notice when I read the week again?
__ 2
@plan
Goal: Students collect good moments and credit as missing data, and know the limits of the practice.
Need: The two pages
1. Ask for a review with nine stars and one complaint. What do people remember?
2. Read the page. Discuss "small effect". Why is it honest to say so?
3. Practise savouring with something ordinary, such as a song or the sun.
4. Make vague examples exact.
5. Students begin the week. Offer time for a letter that may or may not be sent.
? When does positive thinking become harmful?
? Why do people brush off compliments?
Close: Take one compliment today and say only "thank you".
Chat: "If a fair judge watched your week, what would go on your credit side?"
Adapt: Skip it with students in fresh grief or crisis. If nothing brings any pleasure for two weeks, that is a sign of depression. Involve the counsellor.
@unit 19
@info Stay well
Progress is not a straight line. Most people have setbacks. What matters is how soon you notice, and what you do then.
# Lapse and relapse
A lapse is a return of an old habit for a while. A relapse is when you drop your skills altogether. The thought "I am back to square one" is a trap. You have not lost what you learned.
# Build your plan
- **Green:** I am doing well. What keeps me here?
- **Yellow:** Signs that I am slipping. What do I do right away?
- **Red:** I am not coping. Who do I contact?
# Keep growing
Choose two skills to keep in your week. Look at your plan once a month, and before stressful times such as exams, moving or a break-up.
>> If you ever think about ending your life, tell someone now. Call or text 9-8-8 at any hour. You do not have to be sure that it is "serious enough".
@sheet My traffic light plan
|| | Signs | What I will do || 0
| **Green:** doing well | |
| **Yellow:** slipping | |
| **Red:** not coping | |
1. High-risk times in the next six months:
__ 2
2. The two skills I will keep in my week, and when:
__ 2
3. What I have learned about how my mind works:
__ 3
4. My people.
|| Name | How to reach them | What I can ask them for || 3 x 12
5. A message to myself for a bad day:
[[ 28 |
6. First review date: {40}
@plan
Goal: Students write a plan with early signs, actions and contacts.
Need: The two pages, all earlier pages
1. Students rate each skill: useful, not for me, or want to practise more.
2. Compare a lapse and a relapse with an invented example.
3. Write the traffic light plan.
4. Repeat the skills check, and compare.
5. Go over the help page together. Make sure that everyone knows how to use it.
? What makes people drop a skill that worked?
? What support would you want your school to offer?
Close: Name one skill that you would teach to a younger student.
Chat: "What will I see if you are in yellow? What would you like me to do?"
Adapt: Offer a private talk to every student at the end, so that no one stands out for having one.`,
adult:`@unit 1
@info Getting started: how change happens
Much of what we do and think runs on habit. Habits form through repetition: connections in the brain that are used together become stronger. This goes on at every age. It is slower than advertising suggests, and it is real.
# The idea behind the program
Thoughts, actions, emotions and body affect each other. When you are stressed, low or anxious, they can lock into a pattern that keeps itself going. You will learn to see the pattern, and then to change the two parts you can work on most directly: what you think and what you do.
# What to expect
- One skill in each unit, with a short reading and a practice page.
- Practice between sessions. This is where most of the change comes from.
- Some weeks will feel harder. That is not a sign of failure.
# Is this enough for me?
Skills like these can help with everyday stress, worry and low mood. If you find it hard to work, to care for yourself or to get through the day, or if you are thinking about suicide, please get professional help as well. The help page lists where to begin.
@sheet Where I am, and where I want to go
1. Rate each area from 0 (very poor) to 10 (very good).
|| Area | Now | What would one point higher look like? || 0
| Work or daily tasks | |
| Family and partner | |
| Friends and community | |
| Health, sleep, energy | |
| Interests and fun | |
| How I treat myself | |
2. What brings me here now?
__ 2
3. Imagine that things are better in three months. What would someone else see me doing?
__ 2
4. One goal: specific, measurable, realistic, with a date.
__ 2
|| First step, this week | When and where | How sure am I that I will do it, 0 to 10? || 1 x 16
5. If you are under 7, make the step smaller. What might get in the way, and what will you do?
__ 2
@plan
Goal: Participants understand the approach, set one goal and choose a first step.
Need: The two pages, name tags, group agreement
1. Welcome everyone. Agree on how the group will work, above all on privacy and its limits.
2. Pairs: "What would you like to be a little different?" Share only what you choose to.
3. Read the page. Ask for a habit that someone has changed in the past. What helped?
4. Participants set a goal. Use the confidence question.
5. Explain practice between sessions. Agree on what to do if someone does not get to it.
? What has helped you through hard times before?
? What do you hope for, and what are you unsure about?
Close: Each person names their first step, or passes.
Chat: "What made you decide to do this now?"
Adapt: Offer large print and reading aloud. Do not ask anyone to read aloud without checking first.
@unit 2
@info Notice and name
Emotions carry information, and they get us ready to act. When we push them away, they often come back stronger. When we name them, we have more choice.
# Four parts to notice
|| Part | Ask
| Emotion | What is the exact word? How strong, from 0 to 10?
| Body | Where do I feel it?
| Urge | What do I feel like doing?
| Trigger | What happened just before?
# Words for finer shades
**Anger:** irritated, resentful, disrespected, outraged. **Fear:** uneasy, on edge, insecure, panicky. **Sadness:** discouraged, lonely, empty, grieving. **Guilt and shame:** regretful, embarrassed, unworthy. **Joy:** content, relieved, hopeful, grateful.
# First the feeling, then the feeling about the feeling
"I am anxious" may turn into "and I am weak because I am anxious." The second part is a judgment. It adds weight. Try: "I am anxious, and that makes sense today."
>> No emotion is wrong. What you do with it is a separate question.
@sheet One-week mood record
1. Two minutes a day are enough. Choose the strongest moment.
|| Day and time | What was happening | Emotion, 0 to 10 | Body | Urge | What I did || 7 x 14
2. What patterns do I see: times, places, people, sleep, food, alcohol?
__ 2
3. Which emotions do I tend to hide or judge? What was I taught about them?
__ 3
4. A kinder sentence for the emotion I judge most:
__ 1
@plan
Goal: Participants record emotion, body, urge and action, and look for patterns.
Need: The two pages
1. Review practice from last time. Praise effort, not results.
2. Sort feeling words from mild to strong in small groups.
3. Read the page. Work through one invented example with all four parts.
4. Fill in one line for today.
5. Discuss when and where each person will do the record.
? What did your family do with anger, or with sadness?
? What difference does an exact word make?
Close: One word for how you are leaving today.
Chat: "What did you feel like doing? And what did you do?"
Adapt: If recording makes someone feel worse, reduce it to one word a day, or record what went all right.
@unit 3
@info The cycle
Here is the pattern that the whole program rests on.
:: loop Situation | Thoughts | Emotions and body | Actions
# An example
Dana's manager writes: "Please see me tomorrow."
|= Thoughts | "I have done something wrong. I am going to lose my job."
| Emotions and body | Anxious, 8 out of 10. Tight chest, no appetite.
| Actions | Checks old emails until midnight. Avoids colleagues.
| Result | Tired and tense at the meeting. The manager wanted to ask her to train someone.
The message was neutral. The meaning Dana gave it was not. Her actions made sense, and they also kept the anxiety going.
# What keeps problems going
- **Avoiding:** brings relief now, and more fear later
- **Checking and asking again:** the doubt comes back
- **Pulling back:** less energy, less joy
- **Going over it:** feels like solving, and is not
>> This is not about blame. It is about finding the spot where a small change has the most effect.
@sheet My cycle
1. Choose a recent situation that bothered you at a level of about 4 to 6. Private.
|| Situation: facts only | Thoughts and pictures in my mind || 1 x 32
|| Emotions, 0 to 10, and body | Actions, and what I avoided || 1 x 32
2. What did my actions give me in the short term?
__ 2
3. What do they cost me in the long term?
__ 2
4. If a good friend had been there, what might they have thought about the situation?
__ 2
5. Where could I step in next time?
[] Thought | Action | Body | The situation itself
6. What exactly would I do?
__ 2
@plan
Goal: Participants map one situation and find what keeps it going.
Need: The two pages
1. Review the mood records in pairs. Share patterns, not details.
2. Read Dana's example. Ask for other possible meanings of the message.
3. Draw the cycle on the board with a second invented example from the group.
4. Participants map their own.
5. Ask for short-term gains first. People do things for good reasons.
? Which of the four habits that keep problems going do you know best?
? What does this model not explain?
Close: Name the spot where you would step in.
Chat: "What went through your mind at that moment?"
Adapt: If the situation itself is harmful, such as abuse or unsafe work, move to safety and support, not to thoughts.
@unit 4
@info Settle your body, steady your attention
The stress response speeds up your heart and breathing and tightens your muscles. It is meant for short emergencies. When it stays on for weeks, you feel tired, tense and irritable.
# Practice options
- **Paced breathing:** in for 4, out for 6, for five minutes. Keep it light and easy.
- **Muscle release:** tense a muscle group for 5 seconds, release for 15. Work through the body. Skip painful areas.
- **Grounding:** five things you see, four you can touch, three you hear, two you smell, one you taste.
- **Everyday attention:** wash the dishes and only wash the dishes. Notice warmth, sound and movement. Each time your mind leaves, bring it back without scolding.
# How to use them
Practise daily when you are fairly calm. Then use the skill in hard moments to help you stay and act. You do not have to feel calm before you do something that matters.
>> New chest pain, trouble breathing or fainting should be checked by a doctor. In an emergency, call 9-1-1.
@sheet Relaxation record
1. Where do I carry tension?
:: body 60
2. Two weeks of practice. Choose one skill and stay with it for at least a week.
|| Date | Skill | Minutes | Tension before | Tension after || 9 x 8
3. What helped me to practise? What got in the way?
__ 2
4. An everyday task that I will do with full attention:
__ 1
5. A hard moment in which I will use a skill to help me stay:
__ 2
@plan
Goal: Participants practise two or three settling skills and choose one for daily use.
Need: The two pages, comfortable chairs
1. Review the cycles from last time.
2. Lead paced breathing for three minutes. Say that eyes can stay open.
3. Lead muscle release for ten minutes. Speak slowly.
4. Discuss: what did you notice? "Nothing" and "I got more tense" are common answers.
5. Choose a time of day and a reminder.
? When do you hold your breath or tighten your shoulders?
? What is the difference between relaxing and avoiding?
Close: One minute of silence, or of listening to sounds.
Chat: "Let's try it for two minutes now, and see."
Adapt: People with trauma, breathing problems, pain or pregnancy may need changes. Give choices, and do not press anyone.
@unit 5
@info Rebuild your week
When mood and energy are low, we cut back. First the nice things go, and then the contact with others. Duties remain. No wonder the mood sinks further.
:: spiral Low mood and energy | Cut back, stay home | Less joy, contact and progress
Activity is not a reward for feeling better. It is one of the ways to get there.
# Balance three things
- **Enjoyment:** what you like, or used to like
- **Accomplishment:** tasks that leave you with "that is done"
- **Closeness:** time with people, animals or community
# Make it work
- Start with where you are now, not where you used to be.
- Break tasks up: "clean the kitchen" becomes "wash the cups".
- Set a time, not a mood. Try five minutes.
- Expect the thought "What is the point?" Do it with the thought there.
- Judge afterwards, not before.
>> Rest is also an activity. Plan it, and then it does not turn into guilt.
@sheet Weekly activity plan
1. This is my week. Write in one or two small activities a day, and mark them E, A or C (enjoyment, accomplishment, closeness).
|| | Morning | Afternoon | Evening | Mood, 0 to 10 || 0
| Monday | | | |
| Tuesday | | | |
| Wednesday | | | |
| Thursday | | | |
| Friday | | | |
| Saturday | | | |
| Sunday | | | |
2. Things I used to enjoy. What would a small version look like?
|| Then | A small version now || 3 x 11
3. A task that I have been putting off, in small steps:
__ 3
4. After the week: what was better than I expected?
__ 2
@plan
Goal: Participants plan small activities of three kinds and compare mood before and after.
Need: The two pages
1. Review relaxation practice.
2. Ask how weeks change when mood drops. Draw the spiral with the group's words.
3. In pairs, list twenty activities that cost little or nothing.
4. Fill in the plan. Keep it light: too much sets people up to fail.
5. Plan for obstacles, such as weather, money, childcare and pain.
? What did you give up last, and what did you give up first?
? Which activities give energy, and which only pass the time?
Close: Each person names one activity and its time.
Chat: "What is the smallest step that would still count?"
Adapt: With pain, illness or exhaustion, plan pacing: short periods and planned breaks, on good days too.
@unit 6
@info Catch automatic thoughts
Thoughts pass through the mind all day. Most leave no trace. Some hit hard, and we take them for facts.
|| Pattern | Example
| **All or nothing** | "If I cannot do it properly, I will not do it at all."
| **Predicting the worst** | "They will turn me down."
| **Mind reading** | "She thinks I am a bad parent."
| **Negative filter** | "That compliment does not count."
| **Catastrophizing** | "This pain must be something terrible."
| **Taking it personally** | "He is quiet. I must have upset him."
| **Feeling as proof** | "I feel guilty, so I am guilty."
| **Musts and shoulds** | "I should have it together by now."
| **Labels** | "I am useless."
# How to catch them
Start with the emotion. When it rises, ask: "What was going through my mind just then?" Write the words down as they came. If it was a picture, describe it.
# A little distance
Compare "I am useless" with "I am having the thought that I am useless." The words are the same. Your position is different.
>> Having these patterns does not mean that something is wrong with you. Everyone has them, and stress makes them louder.
@sheet Thought record, part one
1. Warm-up. Which patterns might fit? More than one is possible.
|| Thought | Pattern
| "I snapped at my son. I am a terrible mother." |
| "If I ask for time off, they will think I am lazy." |
| "I had one good day. It does not mean anything." |
| "My heart is racing. Something must be wrong." |
2. My record this week. Private.
|| Situation | Emotion, 0 to 10 | Automatic thought, word for word | Pattern || 5 x 20
3. The patterns that I meet most often:
__ 1
4. What sets them off?
__ 2
@plan
Goal: Participants catch automatic thoughts and recognize their usual patterns.
Need: The two pages
1. Review the activity plans. What was better than expected?
2. Read a short scene: "You wave, and your neighbour does not wave back." Collect thoughts and feelings.
3. Go through the patterns. Ask for everyday examples, not personal ones.
4. Do the warm-up in pairs.
5. Practise writing a thought in its exact words, and changing questions to statements.
? Which pattern runs in your family or workplace?
? What helps you to notice a thought as a thought?
Close: "I am having the thought that..." Finish it silently.
Chat: "What did that mean to you? What was the worst part of it?"
Adapt: People who find writing hard can use voice notes, or tick patterns from the list.
@unit 7
@info Weigh the evidence
Some thoughts are accurate, some are partly true and some are far off. Emotion alone does not tell you which. Look at the evidence.
# Useful questions
- What speaks for it? What speaks against it?
- What would I say to someone I care about?
- Am I judging the whole by one part?
- What else could explain this?
- What is most likely? How would I cope if the worst happened?
- What does it cost me to keep believing this?
# An example
**Dana's thought:** "I handled that so badly. They must regret hiring me." (80%)
**For:** I lost my place in the presentation. One person looked at her phone.
**Against:** Two people asked for my slides. My review in May was good. People look at their phones all the time.
**Balanced thought:** "One part went badly. The rest was fine, and my work overall is solid." (70%)
Dana's anxiety went from 8 to 4. It did not go to zero, and it did not have to.
# If the thought holds up
Then you have a problem, a loss or an injustice, not a thinking error. Problem solving, support and self-compassion are the right tools.
>> Experience of racism, abuse or poverty is not a distorted thought. Do not let anyone, yourself included, argue you out of it.
@sheet Thought record, complete
|| Situation | Emotions, 0 to 10 | Automatic thought, and belief in % || 1 x 28
|| Evidence for | Evidence against || 1 x 46
|| Other ways to see it | What I would tell a friend || 1 x 28
1. Balanced thought, and how much I believe it (%):
__ 2
2. Emotions now, 0 to 10: {100}
3. What I will do now, or how I will test it:
__ 2
4. Test.
|| What I will do | My prediction | What happened | What I conclude || 1 x 26
@plan
Goal: Participants complete a full thought record and write a balanced thought they can believe.
Need: The two pages, extra copies of the record
1. Review part one of the record.
2. Work through the example. Ask what the group would add to "against".
3. Do an invented case together on the board, step by step.
4. Participants work alone or in pairs. They decide what to share.
5. Discuss what to do when the balanced thought feels false: make it more modest.
? Which question helped you most?
? When is it better to act than to go on weighing?
Close: Write your most useful question on a card for your wallet or phone.
Chat: "How would you see this in five years?"
Adapt: Do not debate. Ask. If you find yourself arguing with a participant, stop and listen.
@unit 8
@info Worry, rumination and uncertainty
Worry asks "What if?" Rumination asks "Why me? Why then?" Both promise clarity and mostly deliver tiredness.
:: worrytree
# Four approaches
- **Worry time.** Put off worries to a fixed 15 to 20 minutes a day, not near bedtime. Write a keyword and return to what you were doing. At worry time, go through the list. End on time.
- **From why to how.** "Why am I so exhausted?" becomes "How can I make tomorrow morning easier?"
- **Refocus.** Notice, name it "worry", and turn to something you can see, hear or do. Repeat as often as you need to.
- **Practise uncertainty.** Delegate something without checking. Leave a message unanswered for an hour. Watch what happens.
# Beliefs about worry
Many of us believe that worry keeps us safe, or shows that we care. Ask: "Has worry prevented something, or was it the action I took?"
>> If worry takes up hours of most days for months, talk with a doctor or a mental health professional. It can be treated.
@sheet Worry log and worry time
1. Worry time: from {24} to {24} Place: {50}
2. My log.
|| Day | Worry (keyword) | Can I act on it? | At worry time: step, or let go? || 7 x 11
3. A "why" question that I often ask, and a "how" question in its place:
|| Why | How || 1 x 16
4. An experiment with uncertainty.
|| What I will leave open | What I expect | What happened || 2 x 15
5. How many of last week's worries came true? How did I handle those?
__ 2
@plan
Goal: Participants tell productive from unproductive worry, and set up worry time.
Need: The two pages
1. Review the thought records.
2. Collect beliefs about worry. Check each one together.
3. Use the picture with two invented worries.
4. Set worry time. Expect the objection "I cannot just switch it off". It is a delay, not a ban.
5. Plan one small experiment with uncertainty.
? What would you do with the time if you worried half as much?
? How do news and phones feed worry?
Close: Take one "why" and turn it into a "how".
Chat: "Is this a problem for today, or a possibility for some day?"
Adapt: Real threats, such as debt, eviction or illness, need practical help first. Have local contacts at hand.
@unit 9
@info Problem solving
Stress makes problems look like one solid wall. This method takes out one brick at a time.
|| Step | What to do
| **1. Define** | Describe one problem in concrete terms. When does it happen? What is the goal?
| **2. Collect** | Write down every idea, without judging. Ask others.
| **3. Compare** | Note the pros and cons, now and later, for you and for others.
| **4. Choose** | Take the best, or the least bad.
| **5. Plan** | Who does what, by when, with what?
| **6. Do and review** | What changed? Adjust, or try the next option.
# Three circles
What can I control? What can I influence? What must I live with for now? Spend your energy in that order.
# Common traps
- Taking on several problems at once
- Dropping an idea after one obstacle
- Solving other people's problems and leaving your own
>> Asking for practical help, such as from a union, a legal clinic, a settlement worker or a food bank, is problem solving.
@sheet Problem-solving worksheet
1. My list of current problems. Mark one that is important and can be changed.
__ 3
2. The problem in concrete terms, and my goal:
__ 2
3. Options.
|| Option | For | Against | Score, 0 to 10 || 4 x 14
4. My plan.
|| Step | By when | Help or materials that I need | Done || 4 x 11
5. Review on {30}. What worked? What is next?
__ 2
@plan
Goal: Participants apply a six-step method to one real problem.
Need: The two pages
1. Review worry time. Move the worries marked "can act" into this unit.
2. Practise with an invented case: rent is going up by $150 a month.
3. Collect options as a group. Allow silly ones, because they loosen thinking.
4. Participants define their own problem. Help them to make it concrete.
5. Plan first steps, with dates.
? What makes it hard to ask for help?
? Which problem have you been solving for someone else?
Close: Name the first step and the day.
Chat: "If this were solved, what would be different on an ordinary Tuesday?"
Adapt: Know where people can get help with housing, money, law and safety in your area. Bring a current list.
@unit 10
@info Stop avoiding, step by step
Avoiding works at once, and that is the problem. The relief makes the next escape more likely, and the feared thing keeps its power.
:: wave
# How approaching helps
You find out what really happens, and that you can bear discomfort. The aim is not to feel no fear. It is to do what matters to you, even with some fear on board.
# Planning the steps
- Choose an area of life that you want back.
- List situations and rate them from 0 to 100 for distress.
- Begin at about 30 to 40. Repeat often, and close together.
- Write a clear prediction before, and what you learned after.
- Notice safety behaviours: always sitting by the exit, only going with someone, carrying items "just in case". Reduce them gradually.
# When not to do this alone
Get professional support for panic attacks, traumatic memories, obsessions and compulsions, or if you use alcohol or drugs to cope. Never use steps like these to get used to a dangerous situation or a violent person.
@sheet Step plan
1. What would I do if fear had less say?
__ 2
2. My steps. Put the easiest at the bottom, with a distress rating from 0 to 100.
:: ladder 8
3. Safety behaviours that I can reduce:
__ 2
4. Record of my steps.
|| Date and step | Prediction | Distress: before, highest, after | What I learned || 5 x 17
@plan
Goal: Participants understand avoidance and plan graded steps.
Need: The two pages
1. Review the problem-solving plans.
2. Draw the wave. Compare leaving at the peak with staying.
3. Build an example for an invented person who avoids highway driving.
4. Participants plan their own. The lowest step should feel possible this week.
5. Go over who needs professional support for this unit.
? What has avoiding cost you?
? What would make a step count, even if it feels awful?
Close: Write your prediction for step one.
Chat: "What would you like to be able to do again?"
Adapt: Talk privately with anyone whose plan involves trauma, panic or safety. Slow down, or refer.
@unit 11
@info Assertive communication
Many of us learned either to give in or to push back hard. Assertiveness is the middle: honest and respectful.
|| Style | In short | Over time
| Passive | "You matter, I do not." | Resentment, exhaustion
| Aggressive | "I matter, you do not." | Distance, fear
| Passive-aggressive | "I am not saying, but you will notice." | Distrust
| Assertive | "We both matter." | Clarity
# Four sentences
- **When** ... (the facts, without "always" or "never")
- **I feel** ... (one emotion, not an accusation)
- **I need** ... or **I would like** ... (one clear request)
- **Would you be willing to** ... (an open question)
# Saying no
"Thank you for asking. I cannot take that on." You do not have to give a reason. If you need time: "I will let you know tomorrow."
# Listening
Repeat the main point before you answer: "You were worried when I came home late. Is that right?"
>> If you are afraid of how someone will react, trust that. Assertiveness is not the right tool where there is violence. Contact a support service.
@sheet Prepare a conversation
1. How do I usually react?
|| With | Style | What I get, and what it costs || 0
| Partner or family | |
| Work | |
| Friends | |
| Officials, doctors | |
2. A conversation that I want to have:
|| When (facts) | I feel | I need, or would like | Would you be willing to || 1 x 34
3. Their likely answer, and my reply:
__ 2
4. My beliefs that make it hard ("If I say no, I am selfish"), and a fairer belief:
__ 2
5. Practise saying no. Three sentences that fit me:
__ 3
6. How did it go? What did I learn?
__ 2
@plan
Goal: Participants prepare and rehearse one assertive conversation.
Need: The two pages
1. Review the step plans.
2. Read the styles. Ask what each one protects.
3. Demonstrate a role play yourself first, and make a mistake on purpose.
4. In threes, rehearse. The observer names one thing that worked.
5. Participants decide if and when to have the conversation.
? What did you learn about saying no when you were a child?
? How do respect and directness go together in your culture?
Close: Say one of your "no" sentences aloud, all together.
Chat: "What is the one sentence that they must hear?"
Adapt: Ask privately about safety at home before anyone practises confronting a partner. Have the number of a local support service ready.
@unit 12
@info Rules, core beliefs and self-compassion
Behind repeated thoughts there are often rules, and behind the rules there are beliefs about ourselves, other people and the world.
|| Core belief | Rule | Everyday effect
| "I am not good enough." | "I must never make a mistake." | Overwork, putting things off
| "I am unlovable." | "I must please everyone." | Cannot say no
| "The world is dangerous." | "I must be ready for everything." | Constant checking
These often began as a sensible answer to an earlier situation. The question is whether they still serve you.
# Work on them
- Find the rule: "If I do not ..., then ..."
- Weigh it: what does it give me, and what does it cost?
- Write a more flexible one: "I like to do good work, and mistakes are part of it."
- Act as if the new rule were true, in small ways, and collect the results.
# Self-compassion
Three parts: notice that this is hard; remember that you are not the only one; treat yourself with kindness. It is not self-pity, and it does not lower your standards.
>> Go gently. If old hurts come up, you do not have to work through them alone.
@sheet A new rule
1. A rule that runs my life: "If I do not {44}, then {40}"
2. Where did I learn it? Was it useful then?
__ 2
|| What it gives me | What it costs me || 1 x 26
3. A more flexible rule:
__ 2
4. How I would act this week if I believed it, and what happened:
|| Action | Result || 3 x 13
5. Daily evidence. What did I do that fits a kinder view of me?
|| Day | Evidence || 5 x 9
6. What a kind and wise friend would write to me:
__ 5
@plan
Goal: Participants find one rigid rule, write a more flexible one and test it.
Need: The two pages, tissues
1. Review the conversations. Praise attempts.
2. Read the page. Find rules in proverbs and sayings from different cultures.
3. Go through the first example in the table together.
4. Participants work alone. Sharing is optional.
5. Write the letter from a friend in quiet, for ten minutes. End with something easy.
? Which rule did you inherit?
? What would you like to pass on in its place?
Close: One kind sentence to yourself, silently.
Chat: "If you kept only half of that rule, which half?"
Adapt: This unit can stir up old pain. Do not explore childhood in the group. Check in with people before they leave.
@unit 13
@info Better sleep
Most adults need 7 to 9 hours. After 65, it is about 7 to 8. A few bad nights are normal. Trouble starts when we try too hard: early to bed, long mornings, naps and clock watching teach the body to lie awake.
# What works best
- **Fixed rising time**, seven days a week.
- **Go to bed only when you are sleepy**, not just tired.
- **Get up if you are awake for about 20 minutes.** Sit somewhere dim and quiet. Go back when you are sleepy. Repeat if you need to.
- **Bed is for sleep and sex only.** No work, no news, no phone.
- **Avoid or limit naps:** 20 to 30 minutes at most, before 3:00.
# Also useful
Daylight and movement early in the day. No caffeine from early afternoon. Little alcohol, because it breaks up sleep. A buffer hour before bed. Worry time in the early evening.
# When to see a doctor
If you sleep badly three or more nights a week for three months. If you snore loudly, stop breathing or have restless legs. Also before you change any medicine, or if you have bipolar disorder or epilepsy, or drive for a living.
>> "I got through bad days before" is a better bedtime thought than "I must sleep now".
@sheet Sleep diary
1. Fill it in after getting up. Estimates are enough.
|| | Mon | Tue | Wed | Thu | Fri | Sat | Sun || 0
| To bed at | | | | | | |
| Asleep after (minutes) | | | | | | |
| Awake in the night (minutes) | | | | | | |
| Got up at | | | | | | |
| Hours asleep | | | | | | |
| Naps (minutes) | | | | | | |
| Caffeine, alcohol | | | | | | |
| Energy, 0 to 10 | | | | | | |
2. Average hours asleep: {18} My fixed rising time: {24}
3. Two habits to change, for two weeks:
|| Habit | How, exactly || 2 x 13
4. A quiet activity for when I cannot sleep:
__ 1
5. A thought that keeps me awake, and a calmer one:
|| Thought | Calmer thought || 1 x 16
@plan
Goal: Participants keep a sleep diary and change two habits for two weeks.
Need: The two pages
1. Review the new rules from last time.
2. Ask what people have already tried. Many tips have failed them, so respect that.
3. Explain why getting up helps: the bed becomes linked with sleep again.
4. Set a rising time. It should fit weekends too.
5. Plan the quiet activity in advance: a lamp, a blanket, a puzzle.
? What do you do on the day after a bad night? Does it help the next night?
? What do you fear about not sleeping?
Close: Everyone writes down their rising time.
Chat: "What time did you get up each day this week?"
Adapt: Cutting time in bed on purpose is a treatment for a clinician to guide. Shift workers, new parents and carers need their own version.
@unit 14
@info When anger takes over
Anger is a healthy emotion with a useful job. It tells you that a limit was crossed, or that something needs to change. It turns into a problem when it is too frequent, too strong, lasts too long, or harms your health, work or relationships.
:: under Anger | hurt | fear | shame | grief | exhaustion
# Three layers
- **Load:** poor sleep, pain, money worries, alcohol, a long day
- **Trigger:** the event, often a small one
- **Meaning:** "They have no respect." "It is always me." "This should not happen."
# What works
Cool down first, then think, then act. Leave the room with a time to return. Slow your breathing and loosen your body. In studies, calming activities reduced anger, and venting did not. When you are back at 3, decide: let it go, solve it or say it clearly.
Swallowing anger is not the answer either. Unspoken anger tends to come out as sarcasm, withdrawal or a headache.
>> If you have hurt someone, or are afraid that you might, or if someone frightens you: this page is not enough. Get help today. In danger, call 9-1-1.
@sheet Anger record
1. Write down three times this week. Small ones teach the most.
|| Load before | Trigger | Meaning I gave it | Anger, 0 to 10 | What I did | Result || 3 x 19
2. A meaning that comes back often, and a fairer version:
|| Meaning | Fairer || 2 x 12
3. What was under the anger? What did I need?
__ 2
4. My time-out agreement. Tell the people you live with about it.
My sign: {120}
What I will say: {100}
Where I go, and what I do there: {80}
When I come back: {90}
@plan
Goal: Participants analyze their anger in layers, and prepare a time-out agreement.
Need: The two pages
1. Review practice.
2. Ask what each person learned about anger at home as a child. Sharing is optional.
3. Read the page. Build an invented case in layers. Remove one layer at a time. What happens to the number?
4. Practise cooling down for two minutes, with slow out-breaths and loose jaw and hands.
5. Write the time-out agreement. Practise saying the sentence.
? What is the difference between anger and aggression?
? What do you do with anger that has no solution?
Close: Each person says their time-out sentence.
Chat: "What did you need at that moment? How could you ask for it at 3 instead of 9?"
Adapt: This unit is not a program for partner violence. Do not bring couples together over it. If there is violence or fear at home, plan for safety and refer. New or sudden anger can have a medical cause, so suggest a check-up.
@unit 15
@info Be where you are
We spend much of the day on automatic pilot: driving, washing up, eating, with the mind somewhere else. That is where worry and brooding grow. Attention can be brought back, again and again.
:: beam what I choose | phone | to-do list | worries
# One thing at a time
Doing two demanding things at once is mostly fast switching. It takes longer, brings more errors and leaves you drained. Try to do one thing, and finish it or stop it on purpose.
# Informal practice
Choose something you do every day, such as a cup of tea, the stairs or feeding the cat. For those few minutes, do only that. Notice temperature, weight, sound and smell. When the mind leaves, say to yourself "thinking", and come back.
# What to expect
You will drift off many times. That is the exercise and not a mistake. It may be calming or not. The aim is to notice what is here, and then to choose.
>> If closing your eyes or watching your breath makes you uneasy, keep them open and use sounds or your feet on the floor.
@sheet Attention practice
1. My everyday activity for this week:
__ 1
|| Day | Did it? | Where my mind went | What I noticed || 7 x 9
2. My attention traps, and what I will change.
|| What pulls me away | What it costs me | My change || 3 x 13
3. One task that I did from start to finish without switching. How was it?
__ 2
4. What was different on days with practice, if anything?
__ 2
@plan
Goal: Participants practise bringing attention back in an everyday activity.
Need: The two pages, tea or water, a timer
1. Review practice.
2. Drink something together in silence for two minutes. Notice temperature, taste and swallowing.
3. Ask where people's minds went. Normalize it.
4. Read the page. Compare a day on automatic pilot and a day with some attention.
5. Each person chooses one everyday activity and one change to their surroundings.
? What do you miss while you are on automatic pilot?
? When is automatic pilot useful?
Close: One minute of listening to the room.
Chat: "Where are you right now: yesterday, tomorrow or here?"
Adapt: With trauma, psychosis or strong dissociation, keep it short, eyes open and focused outward, or leave it out. Ask the person's clinician.
@unit 16
@info Live within your energy
Your energy is a budget. Stress, pain, illness and low mood lower your income, while the bills stay the same. Spending more than you have leads to a crash.
# Three zones
|| Zone | At first | Over time
| **Too much** | You get a lot done, but you are tense and short-tempered | Exhaustion, illness, conflict
| **Within limits** | Some effort, some rest | Steady energy, slow growth
| **Too little** | Relief | Boredom, weakness, lower mood
# Pacing
- Find out what you can do on a bad day. Start there.
- Break jobs up. Rest before you have to.
- Do about the same amount on good days and on bad ones.
- Raise it a little at a time.
- Put something that gives you energy on the list, not only duties.
# Protect the base
Meals, sleep, movement, daylight, medicine as prescribed and some contact. When things get hard, these go first, and they matter most.
>> Replace "I should" with "I choose to" or "I choose not to". What do you notice?
@sheet Energy budget
1. What takes energy, and what gives it?
|| Takes | How much, 1 to 5 | Gives | How much, 1 to 5 || 4 x 9
2. My limits. How do I notice that I am going over them?
__ 1
3. A job that wears me out, cut into parts with rests:
__ 2
4. My base for the week. Tick what you managed. Even one tick is a start.
|| | Mon | Tue | Wed | Thu | Fri | Sat | Sun || 0
| Meals, even small ones | | | | | | |
| Movement | | | | | | |
| Fresh air, daylight | | | | | | |
| Contact with someone | | | | | | |
| Something pleasant | | | | | | |
| Rest or bedtime as planned | | | | | | |
5. One thing that I will drop, one that I will ask for help with:
__ 2
@plan
Goal: Participants compare their energy with their demands, and plan a week within their limits.
Need: The two pages
1. Review practice.
2. Ask what a crash looks like, and what came before it.
3. Read the page. Find the zones in an invented week.
4. Fill in the budget. In pairs, look for one thing to shrink, share or drop.
5. Tick today's base. Keep the list simple.
? Whose expectations are you paying for?
? What counts as rest, and what only looks like rest?
Close: Each person names one thing that they will not do this week.
Chat: "What is the least that would still be good enough?"
Adapt: Some illnesses, such as chronic fatigue syndrome and long COVID, can get worse after effort. Do not urge these people to do more. They follow their care team's advice. Do not comment on weight or diet.
@unit 17
@info Deciding to change
Most of us have a habit that helps in the short run and costs us in the long run: putting things off, scrolling, shopping, snapping, drinking. Knowing that it is bad for you is rarely enough.
# Both sides are right
A part of you wants to change, and a part has good reasons not to. Hear both. When the costs of staying the same weigh more than the benefits, change gets easier.
# Look inside the habit
:: spiral Cue | Routine | Reward
What starts it? What does it give you: rest, comfort, company, escape? Keep the cue, and look for another routine that meets the same need.
# Make it last
- One change at a time, very small to begin with.
- When (cue), then (action). Write it down.
- Arrange your home so that the new way is the easy one.
- Allow about two to three months. For some people it is quicker, and for others much longer.
- After a slip, start again with the next chance. Not on Monday.
>> If you drink heavily every day or take sedatives, do not stop suddenly by yourself. Withdrawal can be dangerous. Talk to a doctor first.
@sheet Weigh it and plan it
1. The change that I am considering:
__ 1
2. Fill in all four boxes. Begin with the first one.
|| | Benefits | Costs || 0
| If I stay the same | |
| If I change | |
3. What stands out? What do I want?
__ 2
4. The habit up close.
|| Cue | Routine | Reward | Another way to get it || 2 x 14
5. My plan. When {60}, I will {60}
6. What I will change at home, and who can support me:
__ 2
7. How ready am I?
%% not ready | ready now
@plan
Goal: Participants weigh up one change, and plan a replacement for one habit.
Need: The two pages
1. Review practice.
2. Ask about a habit that someone has changed. What helped?
3. Read the page. Do the four boxes with an invented person who puts off opening mail.
4. Each person fills in their own. No one has to choose change.
5. Those who are ready write a plan. Those who are not write what would have to be different.
? What would you lose if you changed?
? What has not changing cost you in the past year?
Close: Finish the sentence: "When ..., I will ..."
Chat: "On one hand... on the other hand... Where does that leave you now?"
Adapt: Do not argue for change. It makes people defend the habit. For alcohol, drugs, gambling or self-harm, refer to a doctor or an addiction service, and offer to help with the first call.
@unit 18
@info Take off the dark glasses
Low mood and anxiety filter what you see. Mistakes, dangers and losses come through. What went right does not. After a while the filter feels like the truth.
# Collect what is missing
- **Good moments:** three small ones a day, as exact as you can
- **Credit:** what you did, decided or endured. "I answered the email that I was afraid of."
- **Thanks:** tell someone what they did and what it meant to you
# Credit is not praise
Praise is about being great. Credit is about what you did. If you would notice it in a friend, it counts for you too.
# Fair warning
This helps a little, not a lot. It is an extra beside the other skills. It is no answer to grief, abuse or poverty, and nobody should tell you to be grateful for those.
>> Stay for ten more seconds with something pleasant. The mind lets go of it faster than it lets go of trouble.
@sheet Credit account
1. Make two deposits a day. They must be true, and they can be small.
|| Day | A good moment | Credit: something that I did || 7 x 12
2. What do I usually say to myself when I do something well? What would be fairer?
__ 2
3. Someone I would like to thank, and for what exactly:
__ 2
4. My balance at the end of the week. What had my filter left out?
__ 2
@plan
Goal: Participants record good moments and credit, and compare them with their usual filter.
Need: The two pages
1. Review practice.
2. Ask for the first thing that comes to mind about yesterday. How many answers are negative?
3. Read the page. Discuss credit and praise.
4. In pairs, tell about an ordinary day. The partner listens for credit and names it.
5. Start the account with today's two deposits.
? What makes it hard to accept credit?
? How do you tell balance from pretending?
Close: Each person makes one deposit aloud, or passes.
Chat: "What did you do today that took effort, even if nobody saw it?"
Adapt: For someone in deep depression, "nothing" is an honest answer. Lower the bar: "You came here." Leave this unit out in the first weeks after a loss.
@unit 19
@info Keep going
The end of the program is the start of using the skills on your own. Ups and downs are part of it.
# A setback is not a relapse
"I am back where I started" is all-or-nothing thinking. You know more than you did. Look at what happened, and pick up one skill.
# What keeps people well
- They keep two or three skills in everyday life.
- They notice early signs, and act on them.
- They stay in contact with people.
- They plan for difficult times.
- They get help early.
# A monthly check, ten minutes
What went well? What was hard? Which skill did I use? Which one have I dropped? What do I want to do in the next month?
>> If you think about suicide, or are worried about someone, call or text 9-8-8, day or night. In immediate danger, call 9-1-1.
@sheet My plan for staying well
1. What has changed since I began? Look at your first page.
__ 2
2. The skills that helped me most, and how I will keep them up:
|| Skill | When and how often || 3 x 12
3. My early warning signs:
|| Thoughts | Feelings and body | Behaviour || 1 x 24
4. Difficult times ahead, and my plan:
|| Situation | What I will do || 2 x 14
5. If I am slipping:
|| First | Then | If it does not improve in two weeks || 1 x 20
6. My supports (people, services, phone numbers):
__ 3
7. Monthly check on the {14} of each month.
@plan
Goal: Participants review their progress and write a plan for staying well.
Need: The two pages, the first page of each participant, the help page
1. Look back at the goals from unit 1. What has moved, even by a point?
2. Each person names a skill that helped and one that did not.
3. Discuss setbacks with an invented example.
4. Write the plan. Share one part in pairs.
5. Agree on any follow-up. Give information about further help to everyone.
? What will you miss? What will you do about it?
? What would you say to someone who is about to begin?
Close: Each person says one sentence to the group, or passes.
Chat: "What would be the first sign, for you, and who would notice it?"
Adapt: Offer a follow-up session in one to three months. Give extra support to anyone who is not doing better.`,
guide:`@guide About this program
{TITLE} is a set of 19 units. Each unit teaches one practical skill for everyday stress, worry, low mood, anger and conflict.
# Where the skills come from
They are the core skills of **cognitive behavioural therapy** (CBT), a widely studied form of talking therapy. The name appears only in these instructor pages. The learner pages speak of skills, tools and practice.
# What it is, and what it is not
- It **is** skills education: short readings, practice pages and discussion.
- It is **not** therapy, a test or a diagnosis. It does not replace a counsellor, a psychologist or a doctor.
- It is **not** "think positive". Learners look for fair and useful thoughts, not cheerful ones.
# The five versions
|| Version | How it works
| **K to 2** | You lead a talk or a game. Each child has one picture page. No reading is needed.
| **Grades 3 to 5** | A short info sheet, a worksheet and a lesson plan for each unit
| **Grades 6 to 8** | The same, with experiments and records to keep for a week
| **Grades 9 to 12** | The full model, with thought records, planned experiments and more detail
| **Adults** | For a group, for one-to-one support, or to work through alone
In British Columbia, the units support the mental well-being part of Physical and Health Education, kindergarten to Grade 10.
Choose by reading level and interest, not only by age. An older student may like the 3 to 5 worksheet better.
# What is in each unit
- **Info sheet:** explains the skill to the learner (not for K to 2)
- **Worksheet:** practice with invented people first, and then in private
- **Lesson plan:** goal, steps, questions, a closing, a way to use it one-to-one, and cautions
- **Background for the instructor:** why it works, the professional terms, and common mistakes
@guide Before you begin
# Know your role
A teacher or group leader can teach these skills to people who are doing fairly well. A person who is in crisis, or whose problems get in the way of daily life, needs a trained professional. You can go on being kind and present, and you do not have to be their therapist.
# Prepare
- Tell your principal or manager, and your school counsellor. Agree on who does what if someone needs help.
- Read your school's or organization's steps for safety concerns. Fill in the help page with local names and numbers.
- Tell families what you will teach. There is a letter in this guide.
- Do the worksheets yourself first, all of them. You will teach them better.
# Who may need something else, or something more
Talk with a counsellor or clinician before a person takes part if they:
- have thoughts of suicide, or harm themselves
- have had a recent trauma or loss, or have flashbacks
- hear or see things that others do not, or have very high or very low moods
- have an eating disorder, or use alcohol or drugs to cope
- live with violence or are not safe
# Fit the program to the people
- **Culture and faith:** people differ in how they show feelings, speak to elders and see the self and the family. Ask, and use their examples.
- **Unfair treatment:** racism, poverty and violence are real problems. Never treat them as thinking errors.
- **Neurodiversity:** say things directly, explain figures of speech, and offer choices. Do not require eye contact, sitting still or naming a feeling.
- **Reading and writing:** read aloud, draw, record a voice or let someone else write.
- **Indigenous learners:** ideas of wellness may be different and are often shared by family, community and land. Work with your Indigenous education team and the local community, and let them lead.
@guide Safety and privacy
# Rules for every session
- **Invented people first.** Discuss made-up examples in the group. Personal pages are private.
- **Anyone may pass**, at any time and without giving a reason.
- **Do not collect or mark** private pages. If you do need to look at a page, say so **before** anyone writes on it.
- **No one closes their eyes, holds their breath or is touched** unless they want to.
- **No labels.** Do not diagnose, and do not let learners diagnose each other.
- **Do not collect sad stories.** Going over problems at length in a group can make people feel worse. After hearing a problem, move to what helps.
# Say this at the start
"What you say here stays here, as far as I am concerned. There are limits. If I think that someone is being hurt, may hurt themselves or may hurt someone else, I have to get help. I cannot promise what other people in the group will do."
# If someone tells you something serious
1. Stay calm, and listen. Find a private place, but do not leave the person alone.
2. Say: "I am glad you told me. It is not your fault. I will help you to get support."
3. Do not promise to keep it secret. Do not ask for details or question whether it is true.
4. If you are worried about suicide, ask directly and calmly: "Are you thinking about killing yourself?" Asking does not put the idea in someone's head.
5. Get help the same day, following your school's or organization's steps. In immediate danger, call 9-1-1.
6. Write down what was said, in the person's own words.
# The duty to report
Everyone in Canada has a duty to report a child who is, or may be, abused or neglected. In British Columbia, call **1-800-663-9122** at any time. You do not have to be certain. You must report it yourself: telling your principal is not enough. Other provinces and territories have their own numbers.
# Units that need extra care
Units 4, 10, 12, 14 and 17 can stir up strong feelings. Read the cautions in those plans. Teach unit 10 as an idea. Do not make anyone face a fear in class.
@guide How to run a session
# The shape of a session
|| Part | Younger | Older | Adults | What happens
| Arrive | 2 min | 5 min | 10 min | Greeting, a check-in from 0 to 10, or pass
| Look back | 3 min | 5 min | 20 min | How did practice go? Praise the effort
| New skill | 5 min | 10 min | 20 min | Info sheet or story, with one invented example
| Try it | 10 min | 20 min | 30 min | Activity, then the worksheet
| Plan practice | 2 min | 5 min | 10 min | What, when, and what might get in the way
| Close | 3 min | 5 min | 10 min | The closing in the plan, then something light
Younger: about 25 minutes. Older: about 50 minutes. Adults: about 100 minutes, with a break.
# Choose a path
|| Time | Units
| **Half a year, 19 weeks** | 1 to 19, one a week
| **10 weeks** | 1 and 2, 3, 4, 5, 6, 7, 8 and 9, 10 and 11, 12 and 18, 13 and 19
| **6 weeks: worry and nerves** | 2 and 3, 4, 6, 7, 8, 10 and 19
| **6 weeks: low mood** | 2 and 3, 5, 6, 7, 12 and 18, 13 and 19
| **4 weeks: getting along and anger** | 2 and 3, 14, 9, 11
| **4 weeks: focus, energy and habits** | 1, 15, 16, 17
| **One lesson** | 4, 5, 9, 11 and 13 to 18 also work on their own
Units 6 and 7 belong together, and unit 3 comes before both.
# Ways to use it
- **Whole class:** keep to general skills and invented people. Offer follow-up in private.
- **Small group:** 4 to 10 people of similar age or interest. Two leaders are better than one: one leads, and one watches how people are doing.
- **One-to-one:** use the "One-to-one" line in each plan. A chat of five to ten minutes is enough. Draw or write together.
- **Online:** send the pages ahead. Ask people to be in a private place and to use headphones. Know where each person is, and have a phone number for them in case the line drops or they need help. Use small rooms and polls. Do not record.
- **On your own:** older students and adults can work alone, one unit a week. It helps to tell someone about it.
@guide Teaching tips
# Do
- **Ask more than you tell.** "What makes you think so?" works better than "That is not true."
- **Show it yourself** with a small, everyday example: a lost key, not a divorce.
- **Praise effort and honesty**, not good moods.
- **Expect missed practice.** Ask what got in the way, and make the task smaller. Do not scold.
- **Repeat.** Use the same words all year: loop, trap, first step.
# Avoid
- Arguing with someone's thought
- Saying "calm down", "it is not so bad" or "others have it worse"
- Fixing the problem before you have listened
- Using a skill as a punishment or a reward
- Comparing people's numbers
# If it does not go to plan
|| What happens | What you can do
| Nobody talks | Let people write first, then share in pairs. Use cards or a poll.
| One person talks all the time | "Thank you. Let us hear from someone who has not spoken yet."
| Someone cries | Make room. "Take your time. Would you like to stay, or go out with me?" Check in afterwards.
| Someone jokes or mocks | Go back to the agreement. Talk to the person later, in private.
| "This is stupid" | "It may not suit you. What would make it more useful?"
| Someone feels worse | Slow down, go back to units 4 and 5, and involve the counsellor.
# Is it working?
Use the skills check before and after. It asks about skills, not symptoms, and it is not for marks. Also ask: "What did you use this week?" If someone gets worse, or stays the same after four to six weeks, talk about more support.
@guide What the research says
**For adults,** CBT is among the best studied talking therapies. It is recommended for anxiety and depression, and guided self-help based on it can help people whose difficulties are mild to moderate. Sleep programs based on CBT are a first choice for long-lasting insomnia.
**For children and teens,** CBT programs led by trained staff help many of those who already have anxiety. Programs for whole classes have smaller and less certain effects.
**A caution for whole classes.** In a study of 84 schools in the United Kingdom, a mindfulness course for all students in early adolescence brought no benefit over the usual lessons after one year. Students who were already at risk did slightly worse. That was a mindfulness course and not this kind of program, but it shows that a well-meant lesson is not harmless just because it is well meant. Researchers do not agree on how much whole-class lessons help or harm.
# What follows from this
- Teach skills. Do not spend long on lists of symptoms.
- Keep lessons practical and short. Let learners choose.
- Watch how people do, and be ready to stop or change.
- Put most of your time into those who want more help, in small groups or one-to-one, with a counsellor.
- Practice between sessions matters more than the session.
# This program itself has not been tested in a study
It uses skills that have been tested, in our own words and pages. Treat it as a teaching resource, and not as a treatment.
@guide Background: units 1 to 3
# Unit 1. How learning changes the brain, and goals
**Professional terms:** psychoeducation, neuroplasticity, goal setting, implementation intentions.
Repeated use strengthens the connections between nerve cells. This is well supported. Do not promise too much, though: a worksheet does not "rewire the brain" in a week, and pictures of "fear centres" and "thinking centres" are too simple. A goal works better when it is small, exact and chosen by the learner. An "if, then" plan helps because the decision has already been made.
**Common mistake:** goals about how to feel ("be happy"). Aim for what a person will do.
# Unit 2. Feelings
**Professional terms:** affect labelling, emotional granularity, mood monitoring.
Putting a feeling into exact words can make it a little easier to handle, and it points to what is needed. The 0 to 10 scale makes change visible. Some people find it hard to identify feelings (this is called alexithymia). It is not a lack of effort.
**Common mistake:** calling feelings good or bad, or insisting that a certain event must bring a certain feeling.
# Unit 3. The loop
**Professional terms:** the cognitive model, the five-part or "hot cross bun" model, maintenance cycle.
The model says that the meaning we give to an event shapes how we feel and act, and that our actions can keep the problem going. It does not say that events do not matter. It explains how a problem continues, and not always how it began. The arrows run in both directions: tiredness and pain also shape thoughts.
**Common mistake:** mixing up thoughts and feelings. "I feel that nobody likes me" is a thought. The feeling may be sadness.
@guide Background: units 4 to 6
# Unit 4. Settling the body
**Professional terms:** arousal, paced breathing, progressive muscle relaxation, grounding, mindfulness.
The stress response is normal and fades on its own. Slow breathing with a long out-breath slows the heart a little. Muscle release teaches the difference between tense and loose. Mindfulness means paying attention to the present on purpose, without judging. None of these is needed in order to do something hard. If a learner uses a calming skill to escape every uncomfortable feeling, it can keep fear going.
**Common mistake:** telling someone in the middle of a panic to "just breathe deeply". Big, fast breaths can make dizziness worse. Slow and gentle is better.
# Unit 5. Action before mood
**Professional terms:** behavioural activation, activity scheduling, reinforcement.
In low mood, people do less, and so they have fewer rewarding moments, which deepens the low mood. Planning small, valued activities interrupts this. In studies with adults, it does about as well as full CBT for depression. The plan should be easy enough for a bad day.
**Common mistake:** a long list of cheerful ideas. Two small, exact plans are better. For people who are overloaded or ill, planning rest is part of it.
# Unit 6. Catching thoughts
**Professional terms:** automatic thoughts, cognitive distortions, unhelpful thinking styles, cognitive defusion.
Automatic thoughts are fast and feel true. A shift in emotion is the best clue to one. The list of "traps" is a set of handy labels and not a list of illnesses. Everyone uses such shortcuts. Saying "I am having the thought that..." creates some distance. This idea comes from a related approach, acceptance and commitment therapy.
**Common mistake:** using the labels to win an argument: "You are just catastrophizing."
@guide Background: units 7 to 9
# Unit 7. Testing thoughts
**Professional terms:** cognitive restructuring, thought record, Socratic questioning, behavioural experiment.
The learner looks at the evidence on both sides and writes a thought that fits all of it. The aim is accuracy and usefulness. A small drop, from 8 to 6, is a good result. When thinking it over leads nowhere, a small real-life test often teaches more. If the thought turns out to be true, move on to solving the problem or finding support.
**Common mistake:** pushing for a positive thought that the person does not believe. Also, testing thoughts about discrimination or harm as if they were in doubt. You can look at "It is my fault". You do not question whether it happened.
# Unit 8. Worry
**Professional terms:** worry postponement, stimulus control, rumination, intolerance of uncertainty, reassurance seeking.
Trying to push a thought away tends to bring it back. Putting it off to a set time is easier. Many people believe that worry protects them. Because most of what they worry about does not happen, worry seems to have worked. Learning to live with small uncertainties weakens the habit.
**Common mistake:** giving comfort again and again. It helps for a minute and feeds the worry. Try: "What do you think? How could you handle it?"
# Unit 9. Solving problems
**Professional terms:** problem-solving therapy, problem orientation, action plan.
Defining the problem is half of the work. Coming up with ideas and judging them are kept apart, because judging too early shuts down ideas. Reviewing is the step that most people skip. The three circles (control, influence, accept) help when a problem cannot be fixed.
**Common mistake:** offering your own solution. Ask for three ideas first, and then ask whether they would like yours.
@guide Background: units 10 to 12
# Unit 10. Facing fears in steps
**Professional terms:** avoidance, safety behaviours, graded exposure, fear hierarchy, inhibitory learning.
Avoiding brings relief, and relief rewards avoiding. Facing a safe but scary situation gives the brain new information. The older idea was that fear must drop during the exercise. Newer research puts more weight on what is learned: "What I expected did not happen", or "I could bear it". Clear predictions, repetition and different places all help.
**In a classroom, teach the idea only.** Planned exposure for panic, trauma, obsessions, or refusing to go to school belongs with a trained clinician.
**Common mistake:** steps that are too big, or surprise. Trust is lost, and the fear grows.
# Unit 11. Assertive communication
**Professional terms:** assertiveness training, interpersonal effectiveness, role play.
The message has facts, a feeling and a clear request. Role play is worth the embarrassment, because people learn by doing. Views of directness differ between families and cultures. Clear and respectful can look very different from one to another.
**Common mistake:** using it where there is violence or a big difference in power. Safety comes first.
# Unit 12. Beliefs, rules and self-kindness
**Professional terms:** core beliefs, schemas, conditional assumptions, self-compassion.
Repeated thoughts often rest on rules ("I must please everyone") and beliefs ("I am not good enough"). These change slowly, through new experience more than through argument. In studies, people who treat themselves kindly tend to have less anxiety and low mood, and still try again after they fail.
**Common mistake:** digging into childhood in a group. Stay with the present. Pass deeper work on to a counsellor.
@guide Background: unit 13
# Unit 13. Sleep
**Professional terms:** sleep hygiene, stimulus control, sleep pressure, circadian rhythm, CBT for insomnia (CBT-I).
General tips alone (dark room, no screens) rarely cure long-lasting insomnia. The stronger parts are a fixed rising time, going to bed only when sleepy, and leaving the bed when awake. In the teen years the body clock shifts later, so early school times and early bedtimes are a poor fit. Restricting time in bed on purpose is a treatment. It can be unsafe for some people and belongs with a clinician.
|| Age | Hours of sleep in 24 hours (Canadian guidelines)
| 5 to 13 | 9 to 11
| 14 to 17 | 8 to 10
| 18 to 64 | 7 to 9
| 65 and over | 7 to 8
**Common mistake:** making people afraid of bad nights. One bad night does little harm.
@guide Background: units 14 to 16
# Unit 14. Anger
**Professional terms:** anger management, arousal, hostile attribution, time-out, cognitive reappraisal.
Anger depends on load, trigger and meaning. People who are often angry tend to read accidents as intent. A review of 154 studies found that calming activities lower anger, while activities that raise arousal do not lower it overall. So do not suggest hitting pillows. A time-out works when the person says that they are leaving and when they will be back.
**Common mistake:** treating fair anger as a fault. First ask what it is about. Violence at home or in a relationship needs a safety plan and a specialist, not this unit.
# Unit 15. Attention
**Professional terms:** selective attention, task switching, mindfulness, attention training.
Two tasks that both need thinking are done by switching, which costs time and accuracy. Mindfulness here means noticing on purpose and coming back. It can feel unpleasant, and for a few people it brings up distress. Give a choice and an outside focus.
**Common mistake:** praising stillness or an empty mind. The skill is the return.
# Unit 16. Energy
**Professional terms:** activity pacing, boom and bust cycle, self-care routines, HALT.
Pacing means steady amounts with planned rest. It is used with low mood, pain and long illness. Some illnesses, such as chronic fatigue syndrome, get worse after effort, and increasing activity can harm. Follow the care team.
**Common mistake:** turning the checklist into a contest, or talking about weight and diet. Leave both out.
@guide Background: units 17 to 19
# Unit 17. Habits and change
**Professional terms:** decisional balance, readiness to change, motivational interviewing, habit loop, implementation intentions.
Mixed feelings about change are normal. When an adult argues for change, the learner tends to argue against it. Ask about both sides and listen. In one study of 96 people, a daily habit became automatic after 66 days on average, and the range was very wide. A single missed day made little difference.
**Common mistake:** relying on willpower. Change the cue or the surroundings instead. Addiction, self-harm and compulsive habits need specialist care.
# Unit 18. Noticing the good
**Professional terms:** attentional bias, savouring, gratitude practice, positive data log, self-reinforcement.
Low mood filters out what goes well. Writing it down gives the learner facts to set against the filter. A review of 27 studies found that gratitude exercises have only a small effect on low mood and anxiety, so present this as an extra. Credit for effort fits well with units 5 and 12.
**Common mistake:** "Look on the bright side." It shuts people up. Let hard and good things stand side by side.
# Unit 19. Keeping it up
**Professional terms:** relapse prevention, maintenance plan, booster session.
Skills fade without use. A setback is likely, and it helps to say so in advance. A good plan names early signs, a first step and people to turn to. A short review after one to three months helps people to keep going.
**Common mistake:** ending without a next step. Everyone leaves with a plan, the help page and a date.
@guide Words that instructors may meet
|| Term | In plain words | Unit
| Activity pacing | Steady amounts of activity, with rest planned in | 16
| Automatic thought | A quick thought that comes by itself and feels true | 6
| Avoidance | Staying away from something because it brings fear | 10
| Behavioural activation | Doing planned, valued things in order to lift mood | 5
| Behavioural experiment | A small real-life test of a prediction | 7
| Cognitive distortion | A thinking pattern that bends the facts; here, a "trap" | 6
| Cognitive restructuring | Checking a thought and finding a fairer one | 7
| Core belief | A deep belief about yourself, others or the world | 12
| Decisional balance | Weighing the good and bad sides of changing and of not changing | 17
| Exposure | Facing a safe but feared thing in planned steps | 10
| Grounding | Using the senses to come back to the present | 4
| Mindfulness | Paying attention to now, on purpose, without judging | 4
| Psychoeducation | Learning how a problem or a skill works | 1
| Reassurance seeking | Asking again and again whether it will be all right | 8
| Relapse prevention | A plan for keeping skills and spotting early signs | 19
| Rumination | Going over the past again and again | 8
| Safety behaviour | A habit that makes a fear feel bearable and keeps it alive | 10
| Socratic questions | Open questions that help a person find an answer | 7
| SUDS | Subjective units of distress: a rating of how upset you are | 2, 10
| Thought record | A table for a situation, thought, feeling and evidence | 6, 7
@guide Sources, and where to learn more
The pages are written and drawn for this program. No text or worksheet was copied. These sources were used to choose the topics and to check facts, in December 2026.
# Programs and handbooks compared
- Mind in Bexley (UK): handbooks for a depression group and a worry group
- Coping Cat, for children aged 7 to 13 with anxiety: California Evidence-Based Clearinghouse for Child Welfare
- FRIENDS, for ages 4 to adult: an encyclopedia summary of the program
- Centre for Clinical Interventions (Western Australia): list of workbooks and topics
- HeretoHelp (British Columbia): information sheet about CBT
# Facts
- MYRIAD study of mindfulness lessons in schools, 2022
- Papers from 2023 to 2026 on possible harm from school programs, and replies to them
- Review of 154 studies on calming and arousing activities for anger, 2024
- Study of how habits form in daily life (96 people), 2010
- Review of 27 studies on gratitude exercises, 2020
- American Psychological Association: the cost of switching tasks
- Canadian 24-Hour Movement Guidelines (sleep)
- American Academy of Sleep Medicine, and American Family Physician (insomnia)
- Government of British Columbia: reporting child abuse
- British Columbia curriculum: Physical and Health Education, mental well-being
# For more training or support in British Columbia
- **EASE** (Everyday Anxiety Strategies for Educators): free online course and lessons for teachers
- **Kelty Mental Health Resource Centre:** information for families and schools
- **BounceBack** (Canadian Mental Health Association): free coaching in these skills by phone. Ask about ages.
- **CBT skills groups** for adults: see Help Starts Here
@letter A letter to families
Dear families,
In the coming weeks we will learn some skills for everyday life. The program is called **{TITLE}**. The children will learn to
- name their feelings, and notice them early
- calm their bodies
- notice what they say to themselves, and look for a fairer way to see things
- solve problems step by step
- cool down when they are angry, and focus on one thing
- ask for help, and speak up in a clear and kind way
- be a good friend to themselves
We use stories about invented people. No child has to talk about private things. Personal pages belong to the child. If we are worried about a child's safety, we have to act on it, and we tell the children this too.
# How you can help
- Ask: "Which tool did you learn today? Can you show me?"
- Try a tool yourself, and say so: "I am going to take three slow breaths."
- Listen first. Ask before you give advice.
- Praise trying, not only success.
These lessons are not therapy. If you are worried about your child, please talk with us, with your doctor or with the school counsellor. If you would rather that your child does not take part, let us know.
# When and with whom
We begin on: {50} Questions? {60}
With kind regards,
{80}
@agree Our group agreement
We agree on these things so that everyone can feel safe here.
[1] What we hear here stays here.
[1] Anyone may pass.
[1] One person speaks at a time.
[1] We listen. We do not laugh at anyone, or give advice that was not asked for.
[1] We talk about ourselves, not about people who are not here.
[1] We start and end on time.
[1] {150}
[1] {150}
# What our leader has to pass on
If someone is being hurt, may hurt themselves or may hurt someone else, our leader has to get help.
I agree:
:: signs 12
@check35 What I can do
How true is each sentence for you? Circle a number. 1 is "not yet" and 5 is "yes, for sure". This is not a test. No one gets a mark.
:: rates I can name how I feel with an exact word. | I notice feelings when they are still small. | I can calm my body. | I know that a thought is not always true. | I can look for another way to see things. | When I feel down, I can do something that helps. | I can tell if I can do something about a worry. | I can solve a problem step by step. | I can try something scary in small steps. | I can say what I need in a clear and kind way. | I can be kind to myself when I make a mistake. | I can cool down when I am angry. | I can bring my mind back to one thing. | I can notice good things, even on a bad day. | I know who can help me.
Before: {30} After: {30}
What has changed the most?
__ 2
@check912 Skills check
How well does each sentence describe you in the past two weeks? 1 is "hardly at all" and 5 is "very well". This looks at skills, not at how "well" you are. Keep it, and compare it with the second one at the end.
:: rates I can say exactly what I am feeling. | I notice early signs of stress in my body. | I have a way to settle that works for me. | I see how thoughts, feelings and actions connect. | I catch my automatic thoughts. | I can weigh the evidence for and against a thought. | I do what matters to me, even when I feel low. | I can put a worry aside until later. | I break problems into steps. | I approach things that I would like to avoid. | I can ask for what I need, and say no. | I treat myself as I would treat a friend. | I look after my sleep. | I can cool down before I act on anger. | I can keep my attention on one thing. | I pace my energy and take breaks. | I can change a habit in small steps. | I notice what goes well, and give myself credit. | I know when and where to get help.
Before: {30} After: {30}
Two skills that I want to keep working on:
__ 2
@checkk2 What I see: a record for the teacher
Watch during play and lessons. Write a date when you see the skill. It is not a test, and children do not need to see it.
|| Child | Names a feeling | Uses a calm tool | Thinks of two ideas | Tries a small brave step | Asks for help | Says a kind word to self || 15 x 11
@help35 When it is too much
Sometimes a problem is too big for one person. Then it is brave and smart to ask for help.
# Tell a grown-up you trust if
- you feel very sad, scared or angry for many days
- someone hurts you, touches you in a way you do not like or tells you to keep a bad secret
- you think about hurting yourself, or about not wanting to be alive
- you are worried about a friend
If the first person does not help, tell another one. Keep telling until someone does.
# What you can say
"I need help. Can I talk to you alone?"
# My people
|| At school | At home | Somewhere else || 1 x 22
# Free help, day and night, in Canada
|= Kids Help Phone | Call **1-800-668-6868**, or text **CONNECT** to **686868**
| 9-8-8 | Call or text **9-8-8** if you, or someone you know, is thinking about suicide
| 9-1-1 | Call **9-1-1** if someone is in danger right now
| Hope for Wellness (Indigenous people) | Call **1-855-242-3310**
@help912 When you need more than a worksheet
Asking for help is a skill too. You do not have to wait until things are unbearable.
# Reach out if
- you feel low, anxious or empty on most days for two weeks or more
- you cannot manage school, work, sleep, food or everyday tasks
- you use alcohol, drugs or self-harm to get through
- someone hurts, threatens or controls you
- you think about dying or ending your life
# How to begin
"I have not been doing well, and I do not want to deal with it alone. Do you have ten minutes?"
# Where to go
|= Someone I trust | {90}
| School counsellor, doctor or clinic | {90}
| Kids Help Phone | Call **1-800-668-6868**, or text **CONNECT** to **686868**
| 9-8-8 Suicide Crisis Helpline | Call or text **9-8-8**, day or night, in English or French
| Hope for Wellness (Indigenous people) | Call **1-855-242-3310**, day or night, or chat at hopeforwellness.ca
| In immediate danger | Call **9-1-1**
| Local help | {90}
# If a friend tells you
Listen. Take it seriously. Do not promise to keep it secret. Stay with them, and bring in an adult or call 9-8-8 together. It is not your job to fix it alone.
@helpadult When you need more support
These pages can be one part of looking after yourself. Sometimes more is needed, and it is available.
# Please talk to a doctor or a mental health professional if
- you feel low, anxious or empty on most days, for two weeks or more
- you can hardly manage work, family, sleep or everyday tasks
- you have panic attacks, flashbacks, or thoughts and rituals that you cannot stop
- you use alcohol or drugs to cope
- someone hurts you, threatens you or controls you
- you think about ending your life
# Where to go
|= My doctor or clinic | {90}
| Someone I trust | {90}
| 9-8-8 Suicide Crisis Helpline | Call or text **9-8-8**, day or night, in English or French
| Hope for Wellness (Indigenous people) | Call **1-855-242-3310**, day or night, or chat at hopeforwellness.ca
| In immediate danger | Call **9-1-1**
| Local help (crisis line, shelter, legal, money) | {90}
# At the first appointment
Bring your worksheets, or three notes: what is hardest, how long it has been going on and what you would like to be different. If the first person does not suit you, you may look for someone else.
@finder I need a page for...
|| A learner who | Start with | Then
| gets angry fast | Unit 14 Anger | Units 4 and 11
| worries all the time | Unit 8 Worry | Units 4 and 7
| is sad or has stopped doing things | Unit 5 Action | Units 12, 13 and 18, and tell the counsellor
| says "I can't" or "I'm stupid" | Unit 1 Learning, unit 12 Self-kindness | Units 6 and 7
| is afraid to speak or to try new things | Unit 10 Brave steps | Unit 7
| is nervous before tests | Unit 4 Calm | Units 7 and 8
| thinks that others do not like them | Unit 6 Traps | Units 7 and 11
| has fights with friends | Unit 9 Problems | Unit 11 Speak up
| cannot say no | Unit 11 Speak up | Unit 12
| wants everything perfect | Unit 12 Self-kindness | Units 6 and 10
| puts things off | Unit 5 Action | Units 9 and 17
| sleeps badly | Unit 13 Sleep | Unit 8 Worry
| cannot concentrate | Unit 15 Attention | Units 13 and 16
| is always tired or does too much | Unit 16 Energy | Units 11 and 13, and see a doctor if it lasts
| wants to change a habit | Unit 17 Habits | Unit 5
| sees only what went wrong | Unit 18 Noticing the good | Units 6 and 12
| has slipped back into old habits | Unit 19 Keep going | The unit that helped before
| cannot say what they feel | Unit 2 Feelings | Unit 3 The loop`,
extra:`@answers35 Answers and notes, grades 3 to 5
Most pages have no right or wrong answers. These parts do, or have answers that are likely.
# Unit 3. Map a loop
Omar's loop could be: he asks a question and someone laughs. Thought: "They are laughing at me." Feeling: embarrassed, 7 out of 10. What he does: he does not ask again. A different thought, such as "Maybe they are laughing about something else", brings a smaller feeling, and he may ask again.
# Unit 6. Spot the trap
- "Everyone will laugh at me." Fortune teller
- "I missed one goal. I am useless." All or nothing
- "She did not smile. She hates me." Mind reader
- "The whole day is ruined!" Making it huge
- "Mom is tired. I made her sad." All my fault
Other answers can be right if the student can explain them.
# Unit 7. Open a case
Clues that Ben's thought is true: he was not picked. Clues that it is not true: we do not know of any others, so students can say what Ben could check. A fairer thought: "I was not picked this time, and that hurts. It does not mean that nobody wants me."
# Unit 8. My worry sorter
- Library book: **do** (put it in the bag tonight)
- Rain on my birthday: **wait** (making an indoor plan is a "do")
- Math: **do** (ask for help)
- Volcano: **wait**
- Friend is still mad: **do** (talk to the friend)
# Unit 10. My brave ladder
A likely order: pictures of dogs (1), video of a puppy (2), across the street (3), pat a calm dog (4). Ravi might feel that another order is right for him.
# Unit 11. Clear and kind
"Move!" is **hard**. "I would like a turn" is **clear**. "Oh... I guess" is **soft**. "No, thank you" is **clear**. One possible message: "I feel frustrated when the rules change in the middle of the game. I would like us to agree on them first."
# Unit 14. My anger map
Nadia may feel hurt or sad about the work she lost. First she could walk away and breathe out slowly. Later she could say: "I feel sad when my things get broken. I would like you to ask before you touch them."
# Unit 15. Flashlight tests
Mixing is nearly always slower, because the brain switches each time.
# Unit 17. Build a habit
Reminder: he hears his sister practise. Habit: he teases her. What he gets: a laugh and attention. Instead he could ask her to play a silly song, or play a game with someone.
@answers68 Answers and notes, grades 6 to 8
Most pages have no right or wrong answers. These parts have answers that are likely. Accept others if the student can explain them.
# Unit 3. Map your loop
Devon's loop could be: a low mark. Thought: "I am just stupid." Feeling: ashamed and hopeless, 8 out of 10. Action: he stops studying. The next mark may be low too. A different thought: "I did not understand this unit yet." Action: he asks for help.
# Unit 6. Trap spotter
- "He looked bored. He hates my idea." Mind reading
- "I dropped the ball. I ruin every game." All or nothing, or labels
- "I just know I will freeze on stage." Fortune telling
- "I feel guilty, so I must have done something wrong." Feeling is fact
- "Ten nice comments, one mean one." Filtering
# Unit 7. The trial
Facts for: the chat went quiet after the joke. Missing facts: who had seen it, what time it was and what the others were doing. A balanced thought: "Nobody has answered yet. I do not know why. I can ask someone tomorrow."
# Unit 8. Worry workshop
- The bus: **useful** (set an alarm)
- The wrong career: **stuck** for today
- Two projects: **useful** (plan the first hour)
- What I said in Grade 4: **stuck**
# Unit 9. Solve it on paper
The problem: "I promised to help a friend at the same time as the final." Options could be to help before or after the game, find someone else to help, ask the friend to change the day, or tell the team that he will be late or away.
# Unit 11. Say it straight
In order: **passive**, **aggressive**, **assertive**, **sneaky**. One possible message: "You cancelled the last three times on the same day. I felt let down. Please tell me the day before if you cannot come."
# Unit 14. Anger under the lens
Fuel: "They left me out on purpose." Under it: hurt, or fear of losing them. Another way to see it: "I do not know who planned it or who was asked." First he could put the phone down and breathe. Later: "I saw the photo and felt left out. What happened?"
@answers912 Answers and notes, grades 9 to 12
Most pages have no right or wrong answers. These parts have answers that are likely. Accept others if the student can explain them.
# Unit 2. Emotion log
Tess shows anger. Under it there may be fear about the mark, or shame. She may need time, comfort or help with studying.
# Unit 3. Map what keeps it going
Situation: a party. Thought: "People find me boring." Emotions: anxious, tense. Behaviour: stays by the wall, looks at his phone. Nobody talks to him, and the belief grows stronger. He could step in at the behaviour (ask one person a question) or at the thought ("I do not know that yet").
# Unit 6. Thought log
|| Question | Hidden statement | Likely trap
| What if they do not like me? | "They will not like me, and I could not stand it." | Fortune telling, mind reading
| Why am I like this? | "There is something wrong with me." | Labelling
| What if I panic on the plane? | "I will panic, and I will not cope." | Fortune telling, catastrophizing
# Unit 11. Prepare the talk
- "Stop texting me at midnight!" is a demand. As a boundary: "I do not answer texts after ten."
- "I turn my phone off at ten." is a boundary.
- "You are not allowed to talk about me." is a demand. As a boundary: "If you share what I tell you, I will stop telling you private things."
# Unit 12. New evidence
- Rewrites a message eight times. Rule: "I must not sound stupid." Fairer: "Clear is good enough."
- Never asks for help. Rule: "I must cope alone." Fairer: "I can do a lot, and I can ask."
- Says yes to everything. Rule: "If I say no, people will leave." Fairer: "People who care about me can hear a no."
@answersadult Notes on the worksheets, adults
Most pages have no right or wrong answers. These notes help with the practice examples.
# Unit 6. Thought record, part one: the warm-up
|| Thought | Patterns that may fit
| "I snapped at my son. I am a terrible mother." | Labels, all or nothing
| "If I ask for time off, they will think I am lazy." | Mind reading, predicting the worst
| "I had one good day. It does not mean anything." | Negative filter
| "My heart is racing. Something must be wrong." | Catastrophizing, feeling as proof
A racing heart can also have a medical cause. A new or strong symptom is a reason to see a doctor, not only to question a thought.
# Unit 9. The rent case
**Problem:** "From June, the rent is $150 a month more than I can pay." **Options to collect:** ask the landlord about it, check the local rules for rent increases, call a tenants' advice service, look for a roommate, cut another cost, ask about rent help, or look for another place. Let the group find its own first.
# Unit 11. What a clear request sounds like
|| Vague | Clear
| "You could help more." | "Would you be willing to cook on Tuesdays?"
| "Be more respectful." | "Please let me finish before you answer."
| "I need support." | "Could you listen for ten minutes, without giving advice?"
# Unit 12. Rules
A rule is easiest to find with "If I do not ..., then ...". If a person writes something very painful, do not discuss it in the group. Speak with them in private, and offer the help page.
@log35 My practice log
Colour or tick a box each time you use a tool. You do not have to fill every box.
|| Day | The tool that I used | What was happening | Did it help? 0 to 10 || 14 x 13
@logold Practice log
A few words are enough. Bring it to the next session if you like.
|| Date | Skill | What was happening | Before, 0 to 10 | After, 0 to 10 | What I learned || 16 x 12
@cardsyoung Pocket cards
Slow breath = Breathe in for 4. | Breathe out for 6. | Do it five times.
Robot, rag doll = Squeeze your muscles. | Count to 5. | Let go and feel floppy.
5, 4, 3, 2, 1 = See 5. Touch 4. | Hear 3. Smell 2. | Taste 1.
Thought detective = What do I know? | What am I guessing? | What else could be true?
Worry sorter = Can I do something? | Yes: do one small thing. | No: let it wait, and play.
Stop, think, try = Stop and breathe. | Think of two ideas. | Try the safe and fair one.
Say it clearly = I feel... | when... | I would like...
Kind voice = This is hard right now. | Everyone has hard days. | What do I need?
@cardsold Pocket cards
Settle = Breathe in for 4, out for 6. | Go on for two minutes. | Then deal with the problem.
Ground yourself = 5 things you see, 4 you touch, | 3 you hear, 2 you smell, | 1 you taste.
Catch the thought = What just went through my mind? | "I notice the thought that..." | Is it a trap?
Check it = What are the facts, for and against? | What would I tell a friend? | What is most likely?
Start small = Choose one small action. | Do it for five minutes. | Follow the plan, not the mood.
Worry = Can I act on it? Then plan one step. | If not, save it for worry time. | Turn to something here and now.
Speak up = These are the facts. | I feel... | I would like...
Be on your own side = This is hard. | Other people struggle too. | What would help right now?`
};
// --- units: name, skill being practised, picture ---
const UNITS=[[TX('Learning and goals'),TX('setting a small goal and practising'),'pencil'],[TX('Feelings'),TX('naming feelings and noticing them in the body'),'happy'],['The loop',TX('seeing how thoughts, feelings and actions connect'),'loop'],[TX('A calm body'),TX('settling the body'),'breathe'],[TX('Action and mood'),TX('doing small things that lift your mood'),'ball'],[TX('Catching thoughts'),TX('noticing thoughts and thinking traps'),'light'],[TX('Checking thoughts'),TX('looking at the clues and finding a fair thought'),'glass'],['Worry',TX('sorting worries and letting some of them wait'),'rain'],['Solving problems',TX('working through a problem step by step'),'puzzle'],['Brave steps',TX('facing a safe fear in small steps'),'stairs'],[TX('Speaking up'),TX('asking, saying no and listening with respect'),'talk'],[TX('Kindness to yourself'),TX('answering a harsh inner voice in a fair and kind way'),'thanks'],['Sleep',TX('building habits that help you sleep'),'sleep'],['Anger',TX('cooling down first and looking under the anger'),'angry'],[TX('Attention'),TX('choosing what to pay attention to and coming back'),'look'],[TX('Energy'),TX('noticing what uses energy and what restores it'),'battery'],[TX('Habits'),TX('understanding a habit and changing it in small steps'),'finished'],[TX('Noticing the good'),TX('noticing good moments and giving yourself credit'),'star'],[TX('Keeping it up'),TX('choosing your tools and planning for hard days'),'backpack']];
const LEVELS={k2:{name:TX('Kindergarten to Grade 2'),sizes:[6.6,5],step:14,plan:[5,3.9]},g35:{name:TX('Grades 3 to 5'),sizes:[5.6,4.4],step:10.5,plan:[4.9,3.9]},g68:{name:TX('Grades 6 to 8'),sizes:[5.2,4.1],step:9,plan:[4.9,3.9]},g912:{name:TX('Grades 9 to 12'),sizes:[5,4],step:8.5,plan:[4.9,3.9]},adult:{name:'Adults',sizes:[5,4.1],step:8.5,plan:[4.9,3.9]}};
const ORDER=Object.keys(LEVELS),FLOOR=264;
const curl=words=>words.replace(/(^|[\s(*])"/g,'$1“').replace(/"/g,'”').replace(/(\w)'/g,'$1’').replace(/'/g,'‘').replace(/\.\.\./g,'…');
const bookTitle=()=>find('title').value==='own'?find('own').value.trim()||'Hack Your Brain':find('title').value;
// --- reading the texts: the mark at the start of a line says what it is ---
function readBlocks(rows){const out=[];rows.forEach(raw=>{const row=curl(raw.trim());if(!row)return;const last=out.at(-1);
if(row.startsWith('# '))out.push({kind:'head',words:row.slice(2)});
else if(row.startsWith('>> '))out.push({kind:'note',words:row.slice(3)});
else if(row.startsWith('- ')||row.startsWith('? '))out.push({kind:'dot',words:row.slice(2)});
else if(/^\d+\. /.test(row))out.push({kind:'ask',number:parseInt(row),words:row.replace(/^\d+\. /,'')});
else if(/^__ /.test(row))out.push({kind:'rows',many:+row.slice(3)});
else if(row.startsWith('|=')||row.startsWith('||')){const plain=row[1]==='=',spec=row.match(/\|\|\s*(0|\d+ x \d+)$/),inner=(spec?row.slice(2,spec.index):row.slice(2)).split('|').map(cell=>cell.trim()),table={kind:'table',head:plain?null:inner,rows:plain?[inner]:[],cols:inner.length,tall:0};if(spec&&spec[1]!=='0'){const [many,tall]=spec[1].split(' x ').map(Number);table.tall=tall;for(let one=0;one<many;one++)table.rows.push(inner.map(()=>''))}out.push(table)}
else if(row.startsWith('|')){const cells=row.slice(1).split('|').map(cell=>cell.trim());while(cells.length<last.cols)cells.push('');last.rows.push(cells.slice(0,last.cols))}
else if(row.startsWith('[[')){const [tall,label='']=row.slice(2).split('|');out.push({kind:'space',tall:+tall,label:label.trim()})}
else if(row.startsWith('[] '))out.push({kind:'ticks',list:row.slice(3).split('|').map(one=>one.trim())});
else if(row.startsWith('[1] '))out.push({kind:'tickline',words:row.slice(4)});
else if(row.startsWith('%% '))out.push({kind:'scale',ends:row.slice(3).split('|').map(one=>one.trim())});
else if(row.startsWith(':: ')){const [,name,rest]=row.match(/^:: (\w+)\s*(.*)$/);out.push({kind:'draw',name,rest,parts:rest.split('|').map(one=>one.trim())})}
else if(/^(Goal|Need|Close|Chat|Adapt): /.test(row)){const at=row.indexOf(':');out.push({kind:'label',tag:row.slice(0,at),words:row.slice(at+2)})}
else out.push({kind:'text',words:row})});return out.map(block=>{const turn=words=>typeof words==='string'?inLang(words).replace(/\{TITLE\u2060?\}/g,()=>inLang(bookTitle())):words;if(block.head)block.brief=block.head.map(words=>SHORT.test(words));for(const part of ['words','label'])if(block[part])block[part]=turn(block[part]);for(const part of ['list','ends','head'])if(block[part])block[part]=block[part].map(turn);if(block.kind==='table')block.rows=block.rows.map(row=>row.map(turn));if(block.parts)block.parts=block.parts.map(one=>block.name==='pics'?one.split('=').map((words,at)=>at?turn(words.trim()):words.trim()).join('='):one.split('=').map(words=>turn(words.trim())).join('='));return block})}
const BOOK={},PAGESOF={};
function readAll(){for(const level of ORDER){BOOK[level]=[];let unit=null,part=null;TEXTS[level].split('\n').forEach(row=>{const mark=row.match(/^@(\w+)\s*(.*)$/);if(mark){if(mark[1]==='unit'){unit=BOOK[level][+mark[2]-1]={};part=null}else part=unit[mark[1]]={title:inLang(curl(mark[2])),rows:[]}}else if(part)part.rows.push(row)})}
PAGESOF.guide=[];let part=null;(TEXTS.guide+'\n'+TEXTS.extra).split('\n').forEach(row=>{const mark=row.match(/^@(\w+)\s*(.*)$/);if(mark){part={title:inLang(curl(mark[2])),rows:[]};if(mark[1]==='guide')PAGESOF.guide.push(part);else PAGESOF[mark[1]]=part}else if(part)part.rows.push(row)})}
// --- tables whose cells wrap. The column widths are worked out once: the split that needs the least height ---
const widths=new Map(),longest=(words,size,weight)=>Math.max(0,...[...words.matchAll(/\{(\d+)\}/g)].map(one=>+one[1]),...words.replaceAll('**','').replace(/\{(\d+)\}/g,'').split(/[ \n\t]+/).map(word=>wideOf(word,size,weight)));
const SHORT=/^(day|size|before|after|order|done|up|asleep|hours|date|minutes|now|score|0 to 10|to bed|got up|night|in bed|asleep by|hours asleep|awake in the night|last screen|trap|predicted|actual|mon|tue|wed|thu|fri|sat|sun|style|which|do or wait|useful or stuck|by when|feeling|exact feeling|(mood|energy|score|belief|emotion|before|after|tension|caffeine|did it help|size)\b.*)[?]?(, 0 to 10)?$/i;
function columns(table,wide){const key=wide+JSON.stringify([table.head,table.rows]);if(widths.has(key))return widths.get(key);const size=4.6,count=table.cols,all=table.head?[table.head,...table.rows]:table.rows,least=[],wish=[];
for(let col=0;col<count;col++){least[col]=Math.max(9,...all.map((row,index)=>longest(row[col],size,table.head&&!index||row[col].includes('**')?700:400)+4.8));const empty=table.rows.every(row=>!row[col]);wish[col]=empty?Math.max(table.brief?.[col]?16:44,least[col]):least[col]}
let now=[...wish],spare=wide-now.reduce((sum,one)=>sum+one,0);if(spare<0){const extra=wish.reduce((sum,one,col)=>sum+one-least[col],0),share=extra?Math.max(0,1+spare/extra):0;now=least.map((one,col)=>one+(wish[col]-one)*share);spare=wide-now.reduce((sum,one)=>sum+one,0)}
if(spare<0)now=now.map(one=>one*wide/(wide-spare));else{let open=now.map((_,col)=>table.rows.some(row=>row[col])||!table.brief?.[col]?1:0);if(!open.some(Boolean))open=open.map(()=>1);const share=open.reduce((sum,one)=>sum+one,0);now=now.map((one,col)=>one+spare*open[col]/share)}
const natural=all.map(row=>row.map(words=>wideOf(words.replaceAll('**',''),size)));const hollow=now.map((_,col)=>table.rows.every(row=>!row[col])),blankest=hollow.some(Boolean),full=now.map((_,col)=>Math.max(...natural.map(row=>row[col]))+6);const cost=list=>(blankest?list.reduce((sum,one,col)=>sum+(hollow[col]?0:Math.max(0,one-Math.max(full[col],least[col]))*1.5),0):natural.reduce((sum,row)=>sum+Math.max(...row.map((one,col)=>one/list[col])),0)*.6)+all.reduce((sum,row)=>sum+Math.max(...row.map((words,col)=>words?flow(words,0,0,list[col]-4.4,size).rows:1)),0)*6.5+list.reduce((sum,one,col)=>sum+Math.max(0,wish[col]-one)*1.2,0);
let best=cost(now);for(let step=16;step>=4;step/=2)for(let turn=0;turn<12;turn++){let better=null;for(let from=0;from<count;from++)for(let to=0;to<count;to++)if(from!==to&&now[from]-step>=least[from]){const trial=[...now];trial[from]-=step;trial[to]+=step;const price=cost(trial);if(price<best-.01){best=price;better=trial}}if(!better)break;now=better}
const days=now.map((_,col)=>/^(mon|tue|wed|thu|fri|sat|sun)$/i.test(table.head?.[col]||'')?col:-1).filter(col=>col>=0);if(days.length>1){const mean=days.reduce((sum,col)=>sum+now[col],0)/days.length;days.forEach(col=>now[col]=mean)}widths.set(key,now);return now}
function drawTable(page,table,size,grow){const wide=page.right-page.left,parts=columns(table,wide),lead=1.32,cell=Math.max(3.5,Math.min(4.7,size*.94)),lefts=[page.left];parts.forEach(one=>lefts.push(lefts.at(-1)+one));let top=page.y-4;const first=top,heads=table.head?[table.head]:[];
[...heads,...table.rows].forEach((row,index)=>{const isHead=table.head&&!index,made=row.map((words,col)=>words?flow(words,0,0,parts[col]-4.2,cell,isHead?700:400,lead):null),most=Math.max(1,...made.map(one=>one?.rows||0)),blank=!isHead&&row.some(words=>!words),want=isHead?0:table.tall?table.tall*grow:blank?10.5*grow:0,tall=Math.max(want,most*cell*lead+3.4);
if(isHead)page.add(band(page.left,top,wide,tall));made.forEach((one,col)=>{if(one)page.add(place(lefts[col]+2.2,top+tall/2-(one.rows-1)*cell*lead/2+cell*.35,one.body))});page.add(line(page.left,top,page.right,top,.35));top+=tall});page.add(line(page.left,top,page.right,top,.35)+lefts.map(atX=>line(atX,first,atX,top,.35)).join(''));page.y=top+4+size*1.35}
// --- small drawings used as unit pictures ---
const ICONS={battery:()=>slab(-18,-10,32,20,'#fff',1.4,3)+slab(14,-4,4.4,8,DARKER,1.2,1)+[0,1,2].map(at=>slab(-14.6+at*8.6,-6.6,6.6,13.2,at<2?GREEN:'#fff',.9,1)).join(''),star:()=>poly(starPath(0,0,18),GOLD,1.4),loop:()=>[0,120,240].map(turn=>place(0,0,put('M-9.5-11.5A15 15 0 0 1 10.5-10.5','none',2.6)+put('M13.6-7L5.4-9.6L11.6-15.4Z',INK,.6),1,turn)).join('')+disc(0,0,4.4,GOLD,1),glass:()=>put('M7 7L17 17','none',5)+ring(-3,-3,12.4,2.4,SKY)+put('M-11-4Q-10-10-4-11','none',1.4,look==='outline'?INK:'#fff'),stairs:()=>put('M-18 17V8H-7V-1H4V-10H16V17Z',GREEN,1.3)+put('M10-10V-19L18-16L10-13','none',1.4)};
const icon=(name,atX,atY,size)=>ICONS[name]?place(atX,atY,ICONS[name](),+(size/40).toFixed(3)):pic(name,atX,atY,size);
const cap=(words,midX,atY,wide,size=4.6,weight=600)=>centred(words,midX,atY,wide,size,weight).body;
const boxLabel=(atX,atY,wide,tall,words,fill='#fff',size=4.6)=>{const part=centred(words,atX+wide/2,0,wide-5,size,600);return slab(atX,atY,wide,tall,fill,.6,4)+place(0,atY+tall/2-(part.rows-1)*size*1.3/2+size*.35,part.body)};
const TINTS=['#fdf0c8','#dcebfa','#fbdfe3','#e2f1de'];
// Four boxes in a ring, joined by arrows
function ringOf(page,names,tall,wide,gapX,blank){const top=page.y-3,mid=(page.left+page.right)/2,step=tall+(blank?8:7),spots=[[mid-wide/2,top],[mid+gapX,top+step],[mid-wide/2,top+2*step],[mid-gapX-wide,top+step]];
spots.forEach(([atX,atY],index)=>page.add(blank?slab(atX,atY,wide,tall,TINTS[index],.6,4)+slab(atX+2,atY+7.6,wide-4,tall-9.6,'#fff',.3,2)+say(names[index],atX+wide/2,atY+5.6,fitSize(names[index],4.4,wide-6,600),600,'middle'):boxLabel(atX,atY,wide,tall,names[index],TINTS[index],4.8)));
const side=mid+gapX+wide/2,other=mid-gapX-wide/2,bend=(from,to,turn)=>{const [aX,aY]=from,[bX,bY]=to,cX=turn==='x'?bX:aX,cY=turn==='x'?aY:bY,angle=Math.atan2(bY-cY,bX-cX),wing=way=>`${num(bX-Math.cos(angle+way*.5)*4)} ${num(bY-Math.sin(angle+way*.5)*4)}`;return put(`M${num(aX)} ${num(aY)}Q${num(cX)} ${num(cY)} ${num(bX-Math.cos(angle)*2)} ${num(bY-Math.sin(angle)*2)}`,'none',1)+`<path d="M${num(bX)} ${num(bY)}L${wing(1)}L${wing(-1)}Z" fill="${INK}"/>`};
const midTop=top+tall/2,rowTop=spots[1][1],rowLow=rowTop+tall,midLow=spots[2][1]+tall/2;page.add(bend([mid+wide/2+2,midTop],[side,rowTop-1.5],'x')+bend([side,rowLow+1.5],[mid+wide/2+2,midLow],'y')+bend([mid-wide/2-2,midLow],[other,rowLow+1.5],'x')+bend([other,rowTop-1.5],[mid-wide/2-2,midTop],'y'));page.y=top+2*step+tall+9}
// A speech bubble whose tail points at tailX, tailY: to the side, or down
const speech=(atX,atY,wide,tall,tailX,tailY,fill='#fff')=>{const left=tailX<atX,edge=left?atX:atX+wide,sign=left?1:-1;return slab(atX,atY,wide,tall,fill,.7,6)+`<path d="M${num(edge+sign*.8)} ${num(tailY-4)}L${num(tailX)} ${num(tailY)}L${num(edge+sign*.8)} ${num(tailY+4)}" fill="${tone(fill)}"/>`+put(`M${num(edge)} ${num(tailY-4)}L${num(tailX)} ${num(tailY)}L${num(edge)} ${num(tailY+4)}`,'none',.7)};
const bubblesTo=(fromX,fromY,toX,toY)=>[[.2,2],[.55,1.5],[.88,1]].map(([far,size])=>disc(fromX+(toX-fromX)*far,fromY+(toY-fromY)*far,size,'#fff',.6)).join('');
const kid=(pose,cast,mood,atX,ground,scale)=>place(atX,ground,person(pose,CAST[cast],mood).body,scale);
const WALKS={view:'side',lean:3,arms:[[34,56],[-30,-8]],legs:[[-24,-38],[26,12]],feet:[62,96]};
const grass=(atX,atY,size=1)=>place(atX,atY,put('M-3 0Q-3.4-5-5.4-8M-1 0Q-1-6 0-10M1 0Q2-5 4.6-8','none',.8,look==='outline'?INK:'#4c8f4a'),size);
function boxesFor(page,names,cols,tall){const gap=6,wide=(WIDE-gap*(cols-1))/cols,top=page.y-3;names.forEach((words,index)=>{const atX=LEFT+index%cols*(wide+gap),atY=top+Math.floor(index/cols)*(tall+gap);page.add(slab(atX,atY,wide,tall,'#fff',.5,4)+cap(words,atX+wide/2,atY+7,wide-6,5))});page.y=top+Math.ceil(names.length/cols)*(tall+gap)+4}
const DRAW={
path(page,block,size,grow,level){const top=page.y-3;if(level==='k2'){const tall=56*Math.min(grow,1.3),road=`M${LEFT+24} ${num(top+tall*.62)}C${LEFT+50} ${num(top+tall*1.02)} ${LEFT+62} ${num(top-tall*.05)} ${LEFT+92} ${num(top+tall*.5)}S${LEFT+126} ${num(top+tall*.98)} ${LEFT+154} ${num(top+tall*.42)}`,stroke=(colour,wide,dash='')=>`<path d="${road}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round"${dash}/>`;page.add(slab(LEFT,top,WIDE,tall,'#e7f3df',.6,5)+stroke(INK,12.4)+stroke(tone('#f7ead0'),11)+stroke('#8a96a8',1,' stroke-dasharray="3 3"')+[[40,.3],[52,.92],[74,.86],[70,.2],[104,.24],[112,.95],[136,.28],[166,.9],[100,.9],[22,.95]].map(([atX,share])=>grass(LEFT+atX,top+tall*share,1.1)).join('')+kid(WALKS,1,'smile',LEFT+12,top+tall*.76,.42)+poly(starPath(LEFT+166,top+tall*.34,9),GOLD,.9));page.y=top+tall+9;return}
const wide=(WIDE-12)/3,tall=40*Math.min(grow,1.25);[[TX('The first time'),1.4,'4 3.4'],[TX('After ten times'),4.4,''],[TX('After many times'),10,'']].forEach(([words,thick,dash],index)=>{const atX=LEFT+index*(wide+6),road=`M${num(atX+wide*.34)} ${num(top+tall-.6)}C${num(atX+wide*.2)} ${num(top+tall*.6)} ${num(atX+wide*.8)} ${num(top+tall*.56)} ${num(atX+wide*.62)} ${num(top+.6)}`;page.add(slab(atX,top,wide,tall,'#dff0d6',.6,3)+(index?`<path d="${road}" fill="none" stroke="${INK}" stroke-width="${thick+1.2}"/>`:'')+`<path d="${road}" fill="none" stroke="${index?tone('#f7ead0'):INK}" stroke-width="${thick}"${dash?` stroke-dasharray="${dash}"`:''}/>`+[[.12,.34],[.3,.24],[.86,.4],[.12,.92],[.8,.94],[.92,.7],[.14,.64],[.44,.4],[.62,.92]].filter((_,at)=>at<9-index*2).map(([far,down])=>grass(atX+wide*far,top+tall*down,.9)).join('')+cap(words,atX+wide/2,top+tall+6,wide,4.6))});page.y=top+tall+14},
facewords(page,block,size,grow){const top=page.y-2,step=17*Math.min(grow,1.3),list=[['happy','smile2',0],['sad','sad',5],['angry','angry',3],['scared','scared',1],['calm','shut',2]],turned=[3,0,4,2,1];list.forEach(([,mood,cast],index)=>page.add(place(LEFT+34,top+step*(index+.5),faceFront(CAST[cast],mood),Math.min(.82,.66*grow))+disc(LEFT+56,top+step*(index+.5),1.3)+disc(LEFT+112,top+step*(index+.5),1.3)+say(list[turned[index]][0],LEFT+120,top+step*(index+.5)+2.6,8,600)));page.y=top+step*5+7},
body(page,block,size,grow){const tall=+block.rest*Math.min(grow,grow>1.76?2:1.3),top=page.y-3,scale=tall/100,mid=(page.left+page.right)/2,outline='M50 1C60 1 65 8 65 16C65 23 61 28 57 31V35C66 36 71 39 73 46L80 66C82 72 75 75 72 69L65 53L66 92C66 99 56 99 55.4 93L51.6 68H48.4L44.6 93C44 99 34 99 34 92L35 53L28 69C25 75 18 72 20 66L27 46C29 39 34 36 43 35V31C39 28 35 23 35 16C35 8 40 1 50 1Z';page.add(place(mid-50*scale,top,put(outline,'#fff',.8)+put('M46 15.5v.01M54 15.5v.01','none',2)+put('M45 21Q50 24 55 21','none',.8),scale)+[-1,1].map(way=>[.25,.55,.85].map(share=>line(mid+way*40*Math.max(1,scale),top+tall*share,mid+way*88,top+tall*share,.3,GREY)).join('')).join(''));page.y=top+tall+8},
loopkids(page,block,size,grow){const top=page.y-3,tall=47*Math.min(grow,1.2),wide=(WIDE-22)/3,bricks=[RED,GOLD,BLUE1,GREEN],tower=up=>up?bricks.map((fill,at)=>slab(-5,-9-at*9,10,9,fill,.7,1)).join(''):[[-9,0,12],[4,-1,-8],[15,0,30],[-1,-9,20]].map(([dX,dY,turn],at)=>place(dX,dY-5,slab(-5,-5,10,10,bricks[at],.7,1),1,turn)).join('');
[[TX('I am no good at this.'),'sad',TX('She feels sad.'),TX('She walks away.')],[TX('I can build it again.'),'smile',TX('She feels better.'),TX('She tries again.')]].forEach((row,index)=>{const atY=top+index*(tall+7);[0,1,2].forEach(col=>{const atX=LEFT+col*(wide+11);page.add(slab(atX,atY,wide,tall,TINTS[col],.6,4)+(col<2?arrow(atX+wide+1.6,atY+tall/2,atX+wide+9.6,atY+tall/2,1.2):''));
if(!col)page.add(slab(atX+3,atY+3,wide-6,13,'#fff',.6,6)+bubblesTo(atX+wide*.36,atY+16,atX+wide*.32,atY+tall-18)+cap(row[0],atX+wide/2,atY+11,wide-9,4.1)+place(atX+wide*.3,atY+tall-9,faceFront(CAST[1],index?'smile':'sad'),.66)+place(atX+wide*.72,atY+tall-3,tower(false),.6));
if(col===1)page.add(place(atX+wide/2,atY+tall*.42,faceFront(CAST[1],row[1]),1.05)+cap(row[2],atX+wide/2,atY+tall-4,wide-4,4.6));
if(col===2)page.add((index?kid({view:'side',arms:[[50,80],[60,84]],legs:[[4,0],[-4,-4]]},1,'smile',atX+wide*.34,atY+tall-9,.38)+place(atX+wide*.7,atY+tall-9.4,tower(true),.62):kid(WALKS,1,'sad',atX+wide*.62,atY+tall-9,.38)+place(atX+wide*.22,atY+tall-9,tower(false),.45))+cap(row[3],atX+wide/2,atY+tall-3,wide-4,4.6))})});
page.y=top+2*tall+13;[TX('She thinks'),TX('She feels'),TX('She does')].forEach((words,col)=>page.add(cap(words,LEFT+col*(wide+11)+wide/2,page.y+2,wide,5.4,700)));page.y+=11},
draw2:(page,block,size,grow)=>boxesFor(page,block.parts,2,62*grow),draw3:(page,block,size,grow)=>boxesFor(page,block.parts,3,56*grow),draw4:(page,block,size,grow)=>boxesFor(page,block.parts,2,54*grow),
breathe(page,block,size,grow){const tall=+block.rest*Math.min(grow,1.25),top=page.y,mid=(page.left+page.right)/2,edge=tall-18,atX=mid-edge/2,atY=top+6,far=atX+edge,low=atY+edge;page.add(slab(atX,atY,edge,edge,'#e4f1fa',.5,2)+`<rect x="${num(atX)}" y="${num(atY)}" width="${num(edge)}" height="${num(edge)}" rx="2" fill="none" stroke="${INK}" stroke-width="1.6"/>`+arrow(mid-8,atY,mid+10,atY,1.6,INK,6)+arrow(far,atY+edge/2-8,far,atY+edge/2+10,1.6,INK,6)+arrow(mid+8,low,mid-10,low,1.6,INK,6)+arrow(atX,atY+edge/2+8,atX,atY+edge/2-10,1.6,INK,6)+poly(starPath(atX,atY,6.4),GOLD,.8)+say(TX('Breathe in'),mid,atY-4,5,600,'middle')+say(TX('Breathe in'),mid,low+8,5,600,'middle')+say(TX('Breathe out'),far+7,atY+edge/2+1.8,5,600)+say(TX('Breathe out'),atX-7,atY+edge/2+1.8,5,600,'end')+pic('breathe',mid,atY+edge/2,Math.min(30,edge*.5)));page.y=top+tall+11},
robot(page,block,size,grow){const top=page.y-2,tall=58*Math.min(grow,1.15),scale=(tall-8)/92;page.add(kid({view:'front',arms:[[88,180],[88,0]],legs:[[8,0],[8,0]]},0,'flat',LEFT+48,top+tall-8,scale)+kid({view:'front',lean:-7,nod:-16,arms:[[34,6],[26,2]],legs:[[14,-4],[10,-6]]},1,'shut',LEFT+134,top+tall-8,scale)+say(TX('stiff robot'),LEFT+48,top+tall,6,600,'middle')+say(TX('floppy rag doll'),LEFT+134,top+tall,6,600,'middle'));page.y=top+tall+10},
faces3(page){const top=page.y-2;['sad','flat','smile2'].forEach((mood,index)=>page.add(place(LEFT+38+index*52,top+12,faceFront(CAST[4],mood),1)));page.y=top+34},
bubbles2(page,block,size,grow){const top=page.y-3,tall=78*grow,wide=(WIDE-14)/2,mid=LEFT+WIDE/2,low=top+tall+50;block.parts.forEach((words,index)=>{const atX=LEFT+index*(wide+14),sign=index?-1:1,near=index?atX+20:atX+wide-20;page.add(slab(atX,top+8,wide,tall-8,'#fff',.7,14)+say(words,atX+wide/2,top+4,fitSize(words,5.2,wide,600),600,'middle')+[[0,5,3.4],[8,12,2.6],[15,18,1.8]].map(([aside,down,big])=>disc(near+sign*aside,top+tall+down,big,'#fff',.7)).join(''))});page.add(kid({view:'front',arms:[[44,72],[44,72]],legs:[[8,3],[8,3]],lift:7},4,'smile',mid,low,.5)+put(`M${num(mid-13)} ${num(low-23)}C${num(mid-36)} ${num(low+9)} ${num(mid+36)} ${num(low+9)} ${num(mid+13)} ${num(low-23)}`,'none',1.1));page.y=low+12},
detective(page){const top=page.y-3,tall=54,floor=top+tall-7;page.add(slab(LEFT,top,WIDE,tall,'#e8f2fb',.6,4)+line(LEFT,floor,RIGHT,floor,.6)+kid({view:'front',arms:[[14,10],[140,172]],legs:[[4,1],[4,1]]},5,'smile',LEFT+30,floor,.42)+slab(LEFT+50,top+4,56,13,'#fff',.7,6)+bubblesTo(LEFT+54,top+15,LEFT+40,top+22)+say(TX('She does not like me.'),LEFT+78,top+12,4.4,600,'middle')+place(LEFT+142,floor,(()=>{const one=person(WALKS,CAST[1],'smile');return one.body+place(one.head[0],one.head[1],put('M-9-5C-9-15 4-15 4-6','none',2.2)+egg(-4,0,3.4,4.6,RED,.9))})(),.42)+pic('music',LEFT+163,top+15,11)+icon('glass',LEFT+116,top+31,17));page.y=top+tall+9},
worrykids(page){const top=page.y-3,mid=LEFT+WIDE/2,wide=74,tall=38;page.add(place(mid-50,top+11,cloud('#d3dbe6'),.9)+say(TX('I have a worry.'),mid-34,top+12,6,600)+say(TX('Can I do something?'),mid,top+28,6.4,700,'middle')+arrow(mid-22,top+31,mid-44,top+40,1.2,INK,4)+arrow(mid+22,top+31,mid+44,top+40,1.2,INK,4)+say('yes',mid-42,top+34.6,5.4,600,'end')+say('no',mid+42,top+34.6,5.4,600)+slab(LEFT+6,top+42,wide,tall,'#e2f1de',.6,4)+slab(RIGHT-6-wide,top+42,wide,tall,'#dcebfa',.6,4)+pic('walk',LEFT+22,top+61,27)+cap(TX('Do one small thing.'),LEFT+57,top+58,40,5.2)+pic('friend',RIGHT-6-wide+17,top+61,28)+cap(TX('Tell someone. Let it wait. Go and play.'),RIGHT-6-wide+53,top+54,40,5.2));page.y=top+92},
light(page,block,size,grow){const top=page.y-2,tall=84*Math.min(grow,1.2),step=tall/3;page.add(slab(LEFT+10,top,34,tall,DARKER,.8,8));[[TX('Stop.'),TX('Take a breath.'),RED],[TX('Think.'),TX('Find two ideas.'),GOLD],[TX('Try.'),TX('Do the best one.'),'#7cc47a']].forEach(([words,small,fill],index)=>{const atY=top+step*(index+.5);page.add(ring(LEFT+27,atY,step*.38,1,fill)+say(String(index+1),LEFT+27,atY+3.2,9,700,'middle')+say(words,LEFT+56,atY-.6,9,700)+say(small,LEFT+56,atY+8,6,400))});page.y=top+tall+9},
ladder(page,block,size,grow){const [first,...names]=block.parts,many=+first,top=page.y-3;if(names.length){const step=22*Math.min(grow,1.3),wide=WIDE/many;names.forEach((words,index)=>{const spot=many-1-index,atX=LEFT+spot*wide,tall=step*(spot+1);page.add(slab(atX,top+many*step-tall+12,wide,tall,TINTS[spot],.7,0)+cap(words,atX+wide/2,top+many*step-tall+21,wide-6,5.2))});page.add(kid(WALKS,3,'smile',LEFT+wide*.42,top+many*step-step+12,.34)+put(`M${RIGHT-14} ${num(top+12)}V${num(top)}L${RIGHT-3} ${num(top+3)}L${RIGHT-14} ${num(top+6)}`,GOLD,.8));page.y=top+many*step+21;return}
const step=Math.max(10,11*Math.min(grow,1.4)),start=top+3;for(let index=0;index<many;index++){const share=many-1-index,atX=LEFT+share*5.4,atY=start+index*step;page.add(slab(atX,atY,RIGHT-atX,step,index%2?'#f4f8f1':'#e7f2e2',.45,0)+say(String(share+1),atX+3,atY+step/2+1.7,4.6,700)+slab(RIGHT-15,atY+1.4,12.6,step-2.8,'#fff',.4,1.4))}page.add(say(TX('Rating'),RIGHT-8.7,start-1.4,3.8,600,'middle'));page.y=start+many*step+9},
trace(page,block,size,grow){block.parts.forEach(words=>{const atY=page.y+9;page.add(line(LEFT,atY,RIGHT,atY,.35,GREY)+line(LEFT,atY-9.4,RIGHT,atY-9.4,.25,GREY)+line(LEFT,atY-4.8,RIGHT,atY-4.8,.25,GREY,'2 1.6')+`<text x="${LEFT+3}" y="${num(atY)}" font-size="13" letter-spacing=".8" font-weight="400" fill="#b4bdc9">${safe(words)}</text>`);page.y=atY+7*Math.min(grow,1.4)});page.y+=5},
speech(page,block,size,grow){const top=page.y-3,tall=+block.rest*grow,second=page.said;page.said=true;page.add(speech(LEFT+40,top,WIDE-40,tall,LEFT+30,top+tall*.5)+place(LEFT+15,top+tall*.5+1,faceFront(CAST[second?3:2],'smile'),1.05));page.y=top+tall+9},
bedtime(page,block,size,grow){const top=page.y-3,wide=(WIDE-15)/4,tall=52*Math.min(grow,1.25);[['book',TX('a story')],['sleep',TX('lights out')],['bath',TX('a wash')],['teeth',TX('brush teeth')]].forEach(([name,words],index)=>{const atX=LEFT+index*(wide+5);page.add(slab(atX,top,wide,tall,'#fff',.6,4)+pic(name,atX+wide/2,top+tall*.38,29)+say(words,atX+wide/2,top+tall-16,5,600,'middle')+slab(atX+wide/2-6,top+tall-12.4,12,10.6,'#fff',.5,1.6))});page.y=top+tall+10},
toolbox(page,block,size,grow,level){const tall=+block.rest*grow,top=page.y-1,mid=LEFT+WIDE/2,handle=`M${mid-24} ${num(top+13)}V${num(top+5)}Q${mid-24} ${num(top)} ${mid-19} ${num(top)}H${mid+19}Q${mid+24} ${num(top)} ${mid+24} ${num(top+5)}V${num(top+13)}`;page.add(put(handle,'none',4)+slab(LEFT,top+13,WIDE,tall-13,RED,.8,5)+slab(LEFT+5,top+19,WIDE-10,tall-24,'#fff',.6,3)+slab(mid-8.5,top+10,17,8,GOLD,.7,1.6));if(level!=='k2')page.add(say(TX('My favourite tools'),LEFT+10,top+26,4.4,600));page.y=top+tall+9},
loop:(page,block)=>ringOf(page,block.parts,15,56,20,false),
loopblank:(page,block,size,grow)=>ringOf(page,['What happened','Thought','Feeling','Action'],25*Math.min(grow,grow>1.76?2:1.3),70,18,true),
stars(page,block){const many=+block.rest,step=WIDE/many;for(let index=0;index<many;index++)page.add(poly(starPath(LEFT+step*(index+.5),page.y+3,7),'#fff',.7));page.y+=17},
match(page,block,size,grow){const list=block.parts.map(one=>one.split('=').map(part=>part.trim())),turned=[2,4,0,1,3],step=11*Math.min(grow,1.3);page.y+=1;list.forEach(([words],index)=>{const atY=page.y+index*step;page.add(say(words,LEFT+3,atY,fitSize(words,size,96,400))+disc(LEFT+104,atY-1.5,1)+disc(LEFT+132,atY-1.5,1)+say(list[turned[index]][1],LEFT+137,atY,size,600))});page.y+=list.length*step+2},
spiral(page,block){const top=page.y-3,wide=50,tall=15,gap=15.5;block.parts.forEach((words,index)=>{const atX=LEFT+index*(wide+gap);page.add(boxLabel(atX,top,wide,tall,words,TINTS[[2,0,1][index]],4.6)+(index<2?arrow(atX+wide+1.6,top+tall/2,atX+wide+gap-1.6,top+tall/2,1.1,INK,4):''))});const low=top+tall,far=LEFT+2*(wide+gap)+wide/2,near=LEFT+wide/2;page.add(put(`M${num(far)} ${num(low+1.4)}V${num(low+6)}Q${num(far)} ${num(low+9)} ${num(far-3)} ${num(low+9)}H${num(near+3)}Q${num(near)} ${num(low+9)} ${num(near)} ${num(low+6)}V${num(low+4)}`,'none',1.1)+arrow(near,low+6,near,low+1.4,1.1,INK,4)+band(LEFT+WIDE/2-22,low+5.4,44,7.4,'#fff')+say(TX('and around again'),LEFT+WIDE/2,low+10.6,4.4,600,'middle'));page.y=low+22},
worrytree(page){const top=page.y-3,mid=LEFT+WIDE/2;page.add(boxLabel(mid-46,top,92,11,TX('I notice a worry'),'#d3dbe6',4.8)+arrow(mid,top+11.6,mid,top+17.6,1,INK,3.4)+boxLabel(mid-46,top+18,92,11,TX('Can I do something about it?'),TINTS[0],4.8));[[TX('Yes'),LEFT,TINTS[3],[TX('What can I do, and when?'),TX('Now: do it. Later: write down the time.')]],[TX('No'),RIGHT-84,TINTS[1],[TX('Let it wait for worry time.'),TX('Say so to yourself, without scolding.')]]].forEach(([words,atX,fill,list],index)=>{const centre=atX+42;page.add(arrow(index?mid+30:mid-30,top+29.6,centre+(index?6:-6),top+38,1,INK,3.4)+say(words,index?mid+50:mid-50,top+34,4.8,700,index?'start':'end')+boxLabel(atX,top+38.6,84,10.5,list[0],fill,4.5)+arrow(centre,top+49.6,centre,top+54.4,1,INK,3.2)+boxLabel(atX,top+54.8,84,10.5,list[1],fill,4.3)+arrow(centre,top+65.8,index?mid+20:mid-20,top+71.6,1,INK,3.2))});page.add(boxLabel(mid-56,top+72,112,11,TX('Turn to something here and now'),TINTS[2],4.8));page.y=top+94},
wave(page){const top=page.y-2,tall=46,atX=LEFT+14,low=top+tall,far=RIGHT-6,red=look==='outline'?INK:'#b3322d',green=look==='outline'?INK:'#23682f';page.add(line(atX,top,atX,low,.6)+arrow(atX,top+6,atX,top-1,.6,INK,3)+line(atX,low,far,low,.6)+arrow(far-6,low,far+2,low,.6,INK,3)+place(atX-5,top+tall/2,say('Fear',0,0,4.6,600,'middle'),1,-90)+say('Time',far,low+5.6,4.4,600,'end')+put(`M${atX+3} ${num(low-6)}C${atX+24} ${num(low-10)} ${atX+30} ${num(top+6)} ${atX+50} ${num(top+6)}C${atX+86} ${num(top+6)} ${atX+90} ${num(low-12)} ${atX+150} ${num(low-5)}`,'none',1.3,green)+`<path d="M${atX+50} ${num(top+6)}C${atX+55} ${num(top+8)} ${atX+54} ${num(low-5)} ${atX+62} ${num(low-4)}" fill="none" stroke="${red}" stroke-width="1.3" stroke-dasharray="3 2"/>`+disc(atX+50,top+6,1.6)+say(TX('Leave (dashed line): quick relief, but the fear stays big for next time.'),atX+4,low+6.4,4.1,600,'start',red)+say(TX('Stay, if you are safe: it is hard,'),atX+84,top+8,4.2,600,'start',green)+say(TX('and then the fear comes down.'),atX+84,top+13.6,4.2,600,'start',green));page.y=low+17},
twovoices(page,block){const top=page.y-3,wide=(WIDE-10)/2,parts=block.parts.map((words,index)=>centred(words,LEFT+index*(wide+10)+wide/2+(index?-13:13),0,wide-34,4.6,500)),tall=Math.max(20,Math.max(...parts.map(one=>one.rows))*6+7);parts.forEach((one,index)=>{const atX=LEFT+index*(wide+10),face=index?atX+wide-10:atX+10;page.add(speech(index?atX:atX+26,top,wide-26,tall,index?atX+wide-20.4:atX+20.4,top+tall*.55,index?TINTS[3]:TINTS[2])+place(0,top+tall/2-(one.rows-1)*3+1.6,one.body)+place(face,top+tall*.52,faceFront(CAST[index?2:0],index?'smile':'angry'),.86))});page.y=top+tall+9},
rates(page,block,size,grow){const wide=112,many=block.parts.length>12,step=many?(block.parts.length>16?8.1:8.7)*Math.min(grow,1.2):Math.max(10.2,10.6*Math.min(grow,1.35)),letters=Math.min(size,many?4.3:4.6);page.add(say('Before',LEFT+wide+14,page.y,4.2,600,'middle')+say('After',LEFT+wide+51,page.y,4.2,600,'middle'));page.y+=4;block.parts.forEach((words,index)=>{const atY=page.y,part=flow(words,LEFT,0,wide-3,letters,400,1.25);if(index%2===0)page.add(band(LEFT-2,atY-1,WIDE+4,step));page.add(place(0,atY+step/2-1-(part.rows-1)*letters*.625+letters*.35,part.body)+[0,1].map(col=>[1,2,3,4,5].map(mark=>round(LEFT+wide+col*37+(mark-1)*7,atY+step/2-1,3,'#fff',.35)+say(mark,LEFT+wide+col*37+(mark-1)*7,atY+step/2+.35,3.7,500,'middle')).join('')).join(''));page.y+=step});page.y+=8},
thermo(page,block,size,grow){const names=block.parts,many=names.length,step=22*Math.min(grow,1.25),top=page.y-1,low=top+many*step,mid=LEFT+34,moods=['shut','flat','angry','angry'],sizes=[.58,.62,.68,.84];page.add(ring(mid,low+7,13,1.2,'#fff')+slab(mid-7,top,14,many*step+2,'#fff',1.2,7)+band(mid-6.3,low-3,12.6,8,'#fff'));names.forEach((words,index)=>{const atY=low-(index+.5)*step,line1=low-index*step;page.add((index?line(mid-6.4,line1,mid+6.4,line1,.7):'')+line(mid+10,atY,mid+16,atY,.6)+place(mid+34,atY,faceFront(CAST[[2,4,0,3][index]],moods[index]),sizes[index]*Math.min(grow,1.15))+say(words,mid+55,atY+2.4,7,600));if(index===many-1)[-1,1].forEach(side=>page.add(put(`M${num(mid+34+side*13)} ${num(atY-5)}q${side*4}-3 ${side*2}-7`,'none',1)))});page.y=low+28},
pics(page,block,size,grow){const list=block.parts.map(one=>one.split('=').map(words=>words.trim())),gap=5,wide=(WIDE-gap*(list.length-1))/list.length,tall=(list.length>3?37:42)*Math.min(grow,1.15),top=page.y-3;list.forEach(([name,words],index)=>{const atX=LEFT+index*(wide+gap);page.add(slab(atX,top,wide,tall,'#fff',.6,4)+pic(name,atX+wide/2,top+(tall-9)/2,Math.min(30,tall-13))+cap(words,atX+wide/2,top+tall-4,wide-4,fitSize(words,5.6,wide-5)))});page.y=top+tall+10},
beam(page,block,size,grow,level){const [first,...others]=block.parts,tall=42*Math.min(grow,1.2),top=page.y-3,mid=top+tall/2,far=others.length?LEFT+122:RIGHT-4;page.add(slab(LEFT,top,WIDE,tall,'#e6eaf1',.6,4)+poly([[LEFT+40,mid-6],[far,top+4],[far,top+tall-4],[LEFT+40,mid+6]],'#fdf0c8',.5)+slab(LEFT+7,mid-4.6,24,9.2,BLUE1,.9,2)+poly([[LEFT+31,mid-4.6],[LEFT+40,mid-7],[LEFT+40,mid+7],[LEFT+31,mid+4.6]],DARKER,.9)+slab(LEFT+16,mid-6,6,2.6,RED,.6,1)+(others.length?say(first,(LEFT+44+far)/2+8,mid+1.8,5.4,700,'middle'):poly(starPath(LEFT+128,mid,12),GOLD,1)));others.forEach((words,index)=>{const step=tall/others.length;page.add(say(words,far+6,top+step*(index+.5)+1.6,fitSize(words,4.8,RIGHT-far-10),500,'start',SOFT))});page.y=top+tall+10},
battery(page,block,size,grow,level){const many=+block.rest,tall=(level==='k2'?30:22)*Math.min(grow,1.25),top=page.y-2,wide=WIDE-34,edge=(wide-4)/many;page.add(slab(LEFT+12,top,wide,tall,'#fff',1.2,4)+slab(LEFT+12+wide,top+tall*.3,6,tall*.4,DARKER,1,1.5));for(let index=0;index<many;index++)page.add(slab(LEFT+15+index*edge,top+3,edge-2,tall-6,'#fff',.6,2));page.add(say(TX('empty'),LEFT+12,top+tall+6,4.8,600)+say(TX('full'),LEFT+12+wide,top+tall+6,4.8,600,'end'));page.y=top+tall+15},
jar(page,block,size,grow){const tall=+block.rest*grow,top=page.y-2,mid=LEFT+WIDE/2,half=70;page.add(slab(mid-half+14,top,2*half-28,11,GOLD,1,3)+put(`M${mid-half+17} ${num(top+11)}V${num(top+15)}Q${mid-half} ${num(top+19)} ${mid-half} ${num(top+32)}V${num(top+tall-12)}Q${mid-half} ${num(top+tall)} ${mid-half+12} ${num(top+tall)}H${mid+half-12}Q${mid+half} ${num(top+tall)} ${mid+half} ${num(top+tall-12)}V${num(top+32)}Q${mid+half} ${num(top+19)} ${mid+half-17} ${num(top+15)}V${num(top+11)}Z`,'#fff',1.2));page.y=top+tall+11},
under(page,block){const [first,...others]=block.parts,top=page.y-3,sea=top+20,mid=LEFT+WIDE/2-8,low=sea+31;page.add(slab(LEFT,sea,WIDE,low-sea+3,'#dcebfa',.5,3)+poly([[mid-20,sea],[mid-13,top+7],[mid-3,top],[mid+9,top+5],[mid+20,sea]],'#fbdfe3',.9)+poly([[mid-20,sea],[mid+20,sea],[mid+52,sea+7],[mid+44,sea+22],[mid+18,low],[mid-20,low],[mid-46,sea+22],[mid-52,sea+8]],'#fff',.9)+say(first,mid,sea-4,6,700,'middle')+say(TX('what others see'),mid+25,sea-6,4.4,500,'start',SOFT)+say(TX('what may be'),mid+53,sea+13,4.4,500,'start',SOFT)+say(TX('underneath'),mid+51,sea+18.6,4.4,500,'start',SOFT)+line(LEFT,sea,RIGHT,sea,.7));const split=Math.ceil(others.length/2)+(others.length>4?0:0);[others.slice(0,split),others.slice(split)].forEach((row,index)=>row.forEach((words,at)=>page.add(say(words,mid+(at-(row.length-1)/2)*(index?34:30),sea+12+index*10,fitSize(words,4.8,index?33:29),600,'middle'))));page.y=low+13},
signs(page,block,size,grow){const many=+block.rest,step=11*Math.min(grow,1.3);page.y+=5;for(let index=0;index<many;index++){const atX=LEFT+index%2*94,atY=page.y+Math.floor(index/2)*step;page.add(line(atX,atY,atX+87,atY,.35))}page.y+=many/2*step}
};
// --- one block: text, a table, lines to write on or a drawing ---
const LABELS={Goal:'Goal',Need:TX('You need'),Close:TX('To close'),Chat:TX('One-to-one'),Adapt:TX('Adapt and take care')};
function drawBlock(page,block,size,grow,level){const step=LEVELS[level]?.step||9,wide=page.right-page.left,blank=/\{\d/.test(block.words||''),spaced=blank?1.42+.42*grow:1.42;if(page.last==='dot'&&['text','label'].includes(block.kind))page.y+=size*.45;page.last=block.kind;switch(block.kind){
case'head':page.y+=size*.5;page.head(block.words,size*1.18);page.y-=size*.1;break;
case'text':{if(blank)page.y+=2.2*grow;const part=flow(block.words,page.left,page.y,wide,size,400,spaced);page.add(part.body);page.y=part.end+(blank?1.4*grow:size*.5);break}
case'dot':page.dot(block.words,{size,after:size*.16});break;
case'ask':{page.y+=blank?1.6*grow:.6;page.add(say(block.number+'.',page.left,page.y,size,600));const part=flow(block.words,page.left+8,page.y,wide-8,size,400,spaced);page.add(part.body);page.y=part.end+(blank?1.2*grow:size*.3);break}
case'rows':{const tall=step*Math.min(grow,1.4);page.y+=tall-5;page.add(lines(page.left,page.y,wide,block.many,tall));page.y+=(block.many-1)*tall+7;break}
case'table':drawTable(page,block,size,grow);break;
case'space':page.space(block.tall*grow,block.label);page.y+=1;break;
case'note':{const part=flow(block.words,page.left+6,0,wide-12,size,600,1.38),tall=part.rows*size*1.38+5.4;page.y+=1;page.add(slab(page.left,page.y-4,wide,tall,'#fdf0c8',look==='outline'?.6:0,3)+place(0,page.y-1.3+size*1.02,part.body));page.y+=tall+size*.9;break}
case'ticks':{let atX=page.left,atY=page.y;block.list.forEach(words=>{const gap=words.match(/^\{(\d+)\}$/),need=6.6+(gap?+gap[1]:wideOf(words,size));if(atX>page.left&&atX+need>page.right){atX=page.left;atY+=size*1.75}page.add(tick(atX,atY-3.8)+(gap?line(atX+6.6,atY+.8,atX+need,atY+.8,.35):say(words,atX+6.6,atY,size)));atX+=need+7});page.y=atY+size*1.7;break}
case'tickline':page.y+=blank?2:0;page.add(tick(page.left,page.y-3.8));page.text(block.words,{size,in:8,after:size*.7*grow});break;
case'scale':{const top=page.y,edge=(wide-20)/10;page.add(line(page.left+10,top+2,page.right-10,top+2,.5));for(let mark=0;mark<=10;mark++)page.add(line(page.left+10+mark*edge,top,page.left+10+mark*edge,top+4,.5)+say(mark,page.left+10+mark*edge,top+9.4,4.8,600,'middle'));page.add(say(block.ends[0],page.left+10,top-2,4.2,400,'middle')+say(block.ends[1],page.right-10,top-2,4.2,400,'middle'));page.y=top+18;break}
case'draw':DRAW[block.name](page,block,size,grow,level);break;
case'label':{const name=LABELS[block.tag];if(block.tag==='Goal'){const part=flow(block.words,page.left+5,0,wide-10,size*1.04,600,1.36),tall=part.rows*size*1.42+9.6;page.add(slab(page.left,page.y-4,wide,tall,PALE,look==='outline'?.6:0,3)+say(name,page.left+5,page.y+1.8,4,600,'start',SOFT)+place(0,page.y+2.4+size*1.1,part.body));page.y+=tall+size*.7}else{page.y+=size*.25;page.text(`**${name}:** ${block.words}`,{size,after:size*.5})}}}}
// --- a page or two for one text: the largest letters that fit, then the blanks grow to fill the page ---
const holds=block=>block&&['head','ask'].includes(block.kind);
function lay(make,blocks,level,sizes){const run=(list,turn,size,grow)=>{const page=make(turn);list.forEach(block=>drawBlock(page,block,size,grow,level));return page},fill=(list,turn,size,most=1.75)=>{for(let grow=most;grow>1.01;grow-=.05){const page=run(list,turn,size,grow);if(page.y<=FLOOR+size*.5)return page}return run(list,turn,size,1)};
for(let size=sizes[0];size>=sizes[1]-.001;size-=.1)if(run(blocks,0,size,1).y<=FLOOR+size*.8)return[fill(blocks,0,size)];
// Two pages: the break that leaves them most alike, never between a question and its lines
for(const size of[sizes[1]+.6,sizes[1]+.4,sizes[1]+.2,sizes[1]]){let best=null;for(let at=1;at<blocks.length;at++){if(holds(blocks[at-1])||!['head','ask','table','draw'].includes(blocks[at].kind))continue;const low=Math.max(run(blocks.slice(0,at),0,size,1).y,run(blocks.slice(at),1,size,1).y+8);if(!best||low<best.low)best={at,low}}if(best&&best.low<=FLOOR+size*.8+8)return[fill(blocks.slice(0,best.at),0,size,2.4),fill(blocks.slice(best.at),1,size,2.4)]}
// Longer texts of the guide: page after page
const size=sizes[1]+.3,pages=[];let list=[];blocks.forEach((block,index)=>{const next=[...list,block];let more=[...next];for(let at=index;holds(blocks[at])&&blocks[at+1];at++)more.push(blocks[at+1]);if(list.length&&!holds(blocks[index-1])&&run(more,pages.length,size,1).y>FLOOR+size){pages.push(list);list=[block]}else list=next});pages.push(list);return pages.map((one,turn)=>run(one,turn,size,1))}
// --- page heads ---
function learnerPage(level,unit,title,named,turn){const page=new Page('',{name:false}),top=named&&!turn?24:19,words=turn?TX('{1} (continued)', title):title;if(named&&!turn)page.add(say(TX('Name:'),118,13.4,4)+line(131,14.4,RIGHT,14.4));page.add(say(words,LEFT,top+3.4,fitSize(words,turn?5.6:8.8,unit===null?WIDE:WIDE-24),700));if(turn||unit===null){page.y=top+15;return page}page.add(icon(UNITS[unit][2],RIGHT-7.5,top+3.4,15)+say(TX('Unit {1}. Skill: {2}', unit+1, UNITS[unit][1]),LEFT,top+9.8,4.1,500,'start',SOFT));page.y=top+20.4;return page}
function guidePage(title,small,turn){const page=new Page('',{name:false}),words=turn?TX('{1} (continued)', title):title;page.add((look==='outline'?line(LEFT,11,RIGHT,11,.4):band(0,0,PW,11))+say(small,LEFT,7.4,4,600,'start',SOFT)+say(words,LEFT,24,fitSize(words,turn?5.8:7.8,WIDE-18),700));page.y=35;return page}
// Space left under an info sheet: a question to talk or write about
function addQuestion(page,rows,size){const words=rows.find(row=>row.startsWith('? '));if(!words||page.y>FLOOR-40)return;const lines=Math.min(4,Math.floor((FLOOR-page.y-22)/10));page.y+=3;page.head(TX('Talk or write about it'),size*1.1);page.text(inLang(curl(words.slice(2).replace(/\s*\([^)]*\)\.?/g,'')).trim()),{size,after:0});page.rows(lines,10)}
function fillNotes(page){if(page.y<FLOOR-34){page.y+=3;page.head(TX('My notes'),4.8);page.rows(Math.floor((FLOOR-page.y)/9),9)}}
// --- special pages ---
const brainShape=(fill='#f6b8c4')=>put('M-6 20C-18 24-29 17-28 6C-37 0-35-14-25-16C-22-27-7-30 0-23C7-30 22-27 25-16C35-14 37 0 28 6C29 17 18 24 6 20C4 22-4 22-6 20Z',fill,1.2)+put('M0-23V-8M-25-16C-20-18-15-15-14-11M-28 6C-23 7-19 4-19 0M-12 18C-14 14-12 11-9 10M25-16C20-18 15-15 14-11M28 6C23 7 19 4 19 0M12 18C14 14 12 11 9 10M-8-15C-11-13-10-9-7-8M8-15C11-13 10-9 7-8','none',1);
function coverPage(level){const page=new Page('',{name:false}),mid=PW/2,young=level==='k2'||level==='g35',title=bookTitle();page.add(slab(LEFT,24,WIDE,190,'#e4f1fa',.8,8)+say(title,mid,56,fitSize(title,19,WIDE-24),700,'middle')+cap(level==='k2'?TX('My feelings, my thoughts and my tools'):TX('Skills for thoughts, feelings and actions'),mid,69,WIDE-30,6.6,500));
if(young)page.add(both(side=>put(`M${mid+16*side} 164V188H${mid+25*side}`,'none',2.6)+put(`M${mid+44*side} 136Q${mid+60*side} ${side>0?126:146} ${mid+63*side} ${side>0?110:158}`,'none',2.6))+place(mid,138,brainShape(),1.45)+both(side=>disc(mid+9*side,137,2.4))+put(`M${mid-8} 145Q${mid} 153 ${mid+8} 145`,'none',1.5)+poly(starPath(mid+65,101,9),GOLD,1));
else{const road=`M${mid-70} 196C${mid-50} 172 ${mid-20} 192 ${mid-6} 170S${mid+20} 150 ${mid+6} 134S${mid+34} 112 ${mid+62} 96`;page.add(place(mid,140,brainShape(),1.55)+`<path d="${road}" fill="none" stroke="${INK}" stroke-width="7.4" stroke-linecap="round"/><path d="${road}" fill="none" stroke="${tone('#fdf0c8')}" stroke-width="5.4" stroke-linecap="round"/>`+put(`M${mid+62} 96V78L${mid+77} 82.4L${mid+62} 87`,RED,1.2))}
page.add(say(LEVELS[level].name,mid,207,6,600,'middle')+field(level==='adult'?TX('Name:'):TX('This book belongs to'),LEFT+20,236,RIGHT-20,6,500));return page}
function contentsPage(level,units,numberOf){const page=new Page('',{name:false}),only=on('info')&&level!=='k2';page.add(say(TX('What is inside'),LEFT,28,8.8,700));page.y=39;page.text(level==='k2'?TX('Your teacher will help you. Colour the star when you finish a page.'):TX('Tick a unit when you have finished it. Units 3, 6 and 7 belong together, in that order.'),{size:4.8});page.y+=5;const step=Math.min(17,210/units.length);page.add(say(TX('Page'),RIGHT,page.y-5,4,600,'end',SOFT));units.forEach(unit=>{const atY=page.y,part=BOOK[level][unit],words=`${unit+1}. ${(only?part.info:part.sheet).title}`,at=numberOf(`${level}-${only?'info':'sheet'}-${unit}`);page.add((level==='k2'?poly(starPath(LEFT+4,atY+2,4.6),'#fff',.6):tick(LEFT+1,atY-.6,5.4))+icon(UNITS[unit][2],LEFT+17,atY+2,Math.min(10.4,step-1.6))+say(words,LEFT+27,atY+(step<13?.6:1.4),fitSize(words,step<13?5:5.4,134),600)+say(TX('Skill: {1}', UNITS[unit][1]),LEFT+27,atY+(step<13?5:7),step<13?3.6:4,400,'start',SOFT)+say(at||'–',RIGHT,atY+3.4,5.4,600,'end'));page.y+=step});page.y-=step;return page}
const pageMark=at=>at?(' ' + TX('**page {1}**', at)):'';
function drawIndex(page,heads,rows){const shares=heads.length===4?[11,84,73,13]:[11,64,46,48,12],cell=3.4,lead=1.2;let top=page.y-4;const first=top,lefts=[LEFT];shares.forEach(one=>lefts.push(lefts.at(-1)+one));[heads,...rows].forEach((row,index)=>{const made=row.map((words,col)=>flow(words,0,0,shares[col]-3.6,cell,index?400:700,lead)),tall=Math.max(...made.map(one=>one.rows))*cell*lead+2.2;if(!index)page.add(band(LEFT,top,WIDE,tall));made.forEach((one,col)=>page.add(place(lefts[col]+1.8,top+tall/2-(one.rows-1)*cell*lead/2+cell*.35,one.body)));page.add(line(LEFT,top,RIGHT,top,.3));top+=tall});page.add(line(LEFT,top,RIGHT,top,.3)+lefts.map(atX=>line(atX,first,atX,top,.3)).join(''));page.y=top+9}
function indexPages(levels,units,numberOf){return levels.map(level=>{const page=guidePage(TX('Index: {1}', LEVELS[level].name),TX('For the instructor'),0);page.text(TX('Every unit practises one skill. The numbers are the pages in this printout.'),{size:4.5});page.gap(1);const rows=units.map(unit=>{const part=BOOK[level][unit],skill=UNITS[unit][1],at=kind=>numberOf(`${level}-${kind}-${unit}`);return[String(unit+1),`**${UNITS[unit][0]}.** ${skill[0].toUpperCase()+skill.slice(1)}`,...(level==='k2'?[]:[part.info.title+pageMark(at('info'))]),part.sheet.title+pageMark(at('sheet')),String(at('plan')||'–')]});drawIndex(page,level==='k2'?['Unit',TX('Skill being practised'),TX('Picture page'),TX('Plan')]:['Unit',TX('Skill being practised'),TX('Info sheet'),TX('Worksheet'),TX('Plan')],rows);const more=[['Skills check','check'],['Practice log','log'],['Pocket cards','cards'],[TX('Help page'),'help'],[TX('Answers and notes'),'answers']].map(([words,key])=>[words,numberOf(`${level}-${key}`)]).filter(one=>one[1]);if(more.length)page.text(TX('**Also for this level:** {1}.', more.map(([words,at])=>TX('{1}, page {2}', words, at)).join('; ')),{size:4.3});return page})}
function guideContents(list,numberOf){const page=guidePage(TX('In this guide'),TX('For the instructor'),0);page.y+=2;list.forEach(([words,key])=>{page.add(say(words,LEFT,page.y,5)+line(LEFT+wideOf(words,5)+3,page.y,RIGHT-12,page.y,.3,GREY,'.6 1.8')+say(numberOf(key)||'–',RIGHT,page.y,5,600,'end'));page.y+=9.4});return page}
function cardPage(level){const young=level==='k2'||level==='g35',part=PAGESOF[young?'cardsyoung':'cardsold'],page=new Page('',{name:false}),names=young?['breathe','dance','look','glass','rain','light','talk','thanks']:['breathe','look','light','glass','ball','rain','talk','thanks'];page.add(say(part.title,LEFT,24,7.6,700)+say(TX('Cut them out. Keep one or two in a pocket, a desk or a phone case.'),LEFT,31.6,4.4,400,'start',SOFT));part.rows.filter(row=>row.includes('=')).forEach((row,index)=>{const [name,rest]=curl(row).split('=').map(words=>inLang(words.trim())),atX=LEFT+index%2*91.5,atY=38+Math.floor(index/2)*56;page.add(cutBox(atX,atY,88,53)+say(name.trim(),atX+6,atY+11,fitSize(name.trim(),6.4,58),700)+icon(names[index],atX+75,atY+12,17));rest.split('|').forEach((words,row1)=>page.add(say(words.trim(),atX+6,atY+27+row1*8.6,fitSize(words.trim(),5,77,400))))});page.y=FLOOR;return page}
// --- choose, build, number ---
const PATHS={all:UNITS.map((_,unit)=>unit),worry:[1,2,3,5,6,7,9,18],low:[1,2,4,5,6,11,12,17,18],along:[1,2,8,10,13],energy:[0,14,15,16]};
find('units').innerHTML=UNITS.map(([name],unit)=>`<label class="tick"><input type="checkbox" id="unit${unit}" checked>${unit+1}. ${name}</label>`).join('');
// Laying out a text takes time, so each finished text is kept for the next change of the settings.
const laid=new Map(),kept=(key,make)=>{const full=[key,look,bookTitle()].join('|');if(!laid.has(full))laid.set(full,make());return laid.get(full)};
let textFor='';
function show(){if(held10())return;look=val('look');find('ownbox').hidden=find('title').value!=='own';const path=find('path').value;if(PATHS[path])UNITS.forEach((_,unit)=>find('unit'+unit).checked=PATHS[path].includes(unit));if(textFor!==bookTitle()){textFor=bookTitle();readAll()}
const levels=ORDER.filter(on),units=UNITS.map((_,unit)=>unit).filter(unit=>on('unit'+unit)),list=[],guideList=[],add=(pages,key,foot,secret=false)=>pages.forEach((page,turn)=>list.push({page,key:turn?'':key,foot,secret})),teach=(part,key,foot,level='g912',sizes=[4.9,3.9])=>add(kept(key,()=>lay(turn=>guidePage(part.title,TX('For the instructor'),turn),readBlocks(part.rows),level,sizes)),key,foot,true),learn=(level,unit,part,key,named,foot,sizes=LEVELS[level].sizes,asks=null)=>add(kept(key,()=>{const made=lay(turn=>learnerPage(level,unit,part.title,named,turn),readBlocks(part.rows).map(block=>block.kind==='head'&&/hacking/.test(block.words)&&!/hack/i.test(bookTitle())?{...block,words:TX('What “changing your brain” means here')}:block),level,sizes);if(asks)addQuestion(made.at(-1),asks,sizes[1]+.7);return made}),key,foot);
PAGESOF.guide.forEach((part,index)=>{if(on(index<5?'guide':'back')){teach(part,'guide-'+index,TX('Instructor guide'));guideList.push([part.title,'guide-'+index])}});
if(on('index')){teach(PAGESOF.finder,'finder',TX('Instructor guide'));guideList.push([PAGESOF.finder.title,'finder'])}
if(on('forms')){learn('g912',null,PAGESOF.letter,'letter',false,'',[5,4.2]);guideList.push([PAGESOF.letter.title,'letter']);learn('g35',null,PAGESOF.agree,'agree',false,'',[5.8,4.4]);guideList.push([PAGESOF.agree.title,'agree'])}
levels.forEach(level=>{const set=LEVELS[level],foot=set.name,older=level!=='k2'&&level!=='g35',code=level.replace('g','');
if(on('plan'))units.forEach(unit=>{const part=BOOK[level][unit],key=`${level}-plan-${unit}`;add(kept(key,()=>{const blocks=readBlocks(part.plan.rows);blocks.splice(blocks.findIndex(block=>block.kind==='dot'),0,{kind:'head',words:TX('Ask the group')});blocks.splice(blocks.findIndex(block=>block.kind==='ask'),0,{kind:'head',words:TX('Steps')});const made=lay(turn=>{const page=guidePage(TX('Unit {1}: {2}', unit+1, UNITS[unit][0]),TX('{1} for the instructor. {2}', level==='adult'?TX('Session plan'):TX('Lesson plan'), set.name),turn);if(!turn){page.add(icon(UNITS[unit][2],RIGHT-8,22,15));page.y=33;page.text(TX('**Skill:** {1}. **Pages:** {2}“{3}”', UNITS[unit][1], part.info?(TX('“{1}” and', part.info.title) + ' '):'', part.sheet.title),{size:4.2});page.gap(2)}return page},blocks,level,set.plan);fillNotes(made.at(-1));return made}),key,foot,true)});
if(on('answers')&&PAGESOF['answers'+code])teach(PAGESOF['answers'+code],level+'-answers',foot,level);
if(level==='k2'&&on('extras'))teach(PAGESOF.checkk2,'k2-check',foot);
if(on('cover')){add([coverPage(level)],level+'-cover',null);list.push({page:null,key:level+'-contents',level,foot})}
if(on('extras')&&level!=='k2')learn(level,null,PAGESOF[older?'check912':'check35'],level+'-check',true,foot);
units.forEach(unit=>{const part=BOOK[level][unit];if(on('info')&&part.info)learn(level,unit,part.info,`${level}-info-${unit}`,false,foot,[set.sizes[0]+.5,set.sizes[1]],part.plan.rows);if(on('sheet'))learn(level,unit,part.sheet,`${level}-sheet-${unit}`,true,foot)});
if(on('extras')){if(level!=='k2')learn(level,null,PAGESOF[older?'logold':'log35'],level+'-log',true,foot);add(kept(level+'-cards',()=>[cardPage(level)]),level+'-cards',foot)}
if(on('help')&&level!=='k2')learn(level,null,PAGESOF[level==='adult'?'helpadult':older?'help912':'help35'],level+'-help',false,foot)});
const front=on('index')&&levels.length?(guideList.length?1:0)+levels.length:0,numberOf=key=>{const at=list.findIndex(one=>one.key===key);return at<0?0:at+1+front};
list.forEach(one=>{if(!one.page)one.page=contentsPage(one.level,units,numberOf)});
if(front){const pages=indexPages(levels,units,numberOf).map((page,index)=>({page,key:'index-'+levels[index],foot:TX('Instructor guide'),secret:true}));if(guideList.length)pages.unshift({page:guideContents([...levels.map(level=>[TX('Index: {1}', LEVELS[level].name),'index-'+level]),...guideList],key=>key.startsWith('index-')?levels.indexOf(key.slice(6))+2:numberOf(key)),key:'contents',foot:TX('Instructor guide'),secret:true});list.unshift(...pages)}
window.lastPages=list.map(one=>one.page);window.lastList=list;
deliver(list.map((one,index)=>one.page.html(one.foot===null?'':[inLang(bookTitle()),one.foot,TX('page {1}', index+1)].filter(Boolean).join('  ·  '))))}
find('whole').onclick=()=>{[...ORDER,'cover','info','sheet','extras','help','index','guide','back','plan','answers','forms'].forEach(id=>find(id).checked=true);find('path').value='all';show()};
UNITS.forEach((_,unit)=>find('unit'+unit).addEventListener('input',()=>find('path').value='pick'));
start(show);
// Check: no learner page names the therapy, every number in the indexes and contents is the right page, and the answers match the worksheet
return { draw: show, seed: v => { seed = v; } };
});
