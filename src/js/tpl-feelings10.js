    /**
     * V10: the feelings chart (914): 63 faces drawn for the Atelier in seven families of feelings, with words from mild to
     * strong, a daily check-in page, a page to draw the faces and a teacher page. KIT is in tpl-lessons10.js.
     */
    (() => {
      const K = KIT, M = METRIC, INK = '#1b2a41', GREY = '#7c8aa1';
      const FAMILY = { joy: ['Happy', '#fff0c2', '#e3b64a'], calm: ['Calm and strong', '#dcf1df', '#7fb78a'], wonder: ['Surprised and curious', '#ffe3cc', '#e39a62'], sad: ['Sad', '#dbe9fa', '#7ba2d4'], angry: ['Angry', '#fbdcd9', '#dc857c'], fear: ['Scared and worried', '#e8e0f6', '#a48dcf'], tired: ['Tired and unwell', '#e6eaee', '#98a5b3'] };
      // name, family, first level, brow [inner, outer, arch] (left, right if different), eyes, look [x, y], mouth, extras
      const FEELINGS = [
        ['Happy', 'joy', 1, [[-0.3, 0.2, 1]], 'open', [0, 0], ['grin', 5, 4.2]], ['Excited', 'joy', 1, [[-1.2, -0.8, 1.2]], 'wide', [0, -0.3], ['grin', 5.4, 5.6], 'spark'],
        ['Proud', 'joy', 2, [[-0.3, 0, 1]], 'glad', [0, 0], ['curve', 4.3, 2.8], 'star'], ['Loved', 'joy', 2, [[-0.7, 0.2, 0.9]], 'glad', [0, 0], ['curve', 3.8, 3], 'heart-blush'], ['Silly', 'joy', 2, [[-0.6, -0.6, 1], [0.5, 0.3, 0.4]], 'wink', [0, 0], ['tongue', 4, 1.6]],
        ['Grateful', 'joy', 3, [[-0.9, 0.3, 0.8]], 'shut', [0, 0], ['curve', 3.6, 2.8], 'blush'], ['Hopeful', 'joy', 3, [[-1.2, -0.1, 0.8]], 'open', [0, -0.9], ['curve', 3.4, 2.2]], ['Amused', 'joy', 3, [[-1.2, -1, 1.2], [0.3, 0.1, 0.6]], 'open', [0.9, 0], ['grin', 3.4, 2.6]],
        ['Delighted', 'joy', 4, [[-1, -0.6, 1.2]], 'glad', [0, 0], ['grin', 5, 5.2], 'blush'], ['Inspired', 'joy', 4, [[-1.4, -1, 1.2]], 'wide', [0.6, -1.1], ['grin', 3, 2.6], 'bulb'], ['Satisfied', 'joy', 4, [[0, 0.1, 0.9]], 'half', [0, 0], ['curve', 4.3, 3]], ['Mischievous', 'joy', 4, [[1.5, -0.9, 0.6]], 'half', [0.9, 0], ['smirk', 4.4]],
        ['Calm', 'calm', 1, [[0, 0.1, 0.9]], 'shut', [0, 0], ['curve', 3.2, 1.8]], ['Confident', 'calm', 2, [[0.3, -0.5, 0.7]], 'open', [0, 0], ['smirk', 4.2]], ['Relaxed', 'calm', 3, [[-0.2, 0.3, 0.9]], 'half', [0, 0.3], ['curve', 3.4, 2]], ['Safe', 'calm', 3, [[-0.3, 0.1, 0.8]], 'dot', [0, 0], ['curve', 3.4, 2.4], 'blush'], ['Focused', 'calm', 3, [[1.2, 0.1, 0.4]], 'open', [0.4, 0.9], ['slant', 1.7]],
        ['Determined', 'calm', 4, [[1.9, -0.7, 0.2]], 'open', [0, 0], ['curve', 3, -0.4], 'lines'], ['Relieved', 'calm', 4, [[-1.2, 0.5, 0.8]], 'shut', [0, 0], ['oval', 1.2, 1.1], 'puff'], ['Sympathetic', 'calm', 4, [[-1.4, 0.5, 0.5]], 'open', [-0.5, 0.4], ['curve', 2.6, 1.2], 'heart'],
        ['Surprised', 'wonder', 1, [[-2, -1.6, 1.4]], 'wide', [0, 0], ['oval', 2.2, 2.9]], ['Curious', 'wonder', 2, [[-1.8, -1.5, 1.3], [0.2, 0.2, 0.6]], 'open', [0.8, -0.7], ['curve', 2.4, 1.3]], ['Confused', 'wonder', 2, [[-1.5, -0.8, 0.9], [1, 0.1, 0.3]], 'open', [-0.5, -0.5], ['wavy', 3.2], 'question'],
        ['Interested', 'wonder', 3, [[-1.2, -1, 1]], 'wide', [0, 0], ['curve', 3.4, 2.1]], ['Amazed', 'wonder', 3, [[-2.2, -1.8, 1.5]], 'wide', [0, -0.6], ['grin', 3.4, 5], 'spark'],
        ['Shocked', 'wonder', 4, [[-2.6, -1.6, 1.3]], 'tiny', [0, 0], ['oval', 3, 3.9], 'lines'], ['Undecided', 'wonder', 4, [[-1.2, 0.2, 0.5], [0.4, -0.2, 0.5]], 'open', [-1, 0], ['wavy', 2.4], 'dots'], ['Suspicious', 'wonder', 4, [[1.5, -0.1, 0.3], [-1.4, -1.2, 1.1]], 'half', [1, 0], ['curve', 2.6, -1]],
        ['Sad', 'sad', 1, [[-1.5, 1, 0.2]], 'open', [0, 0.7], ['curve', 3.4, -2.8], 'tear'], ['Lonely', 'sad', 2, [[-1.1, 0.8, 0.3]], 'open', [-0.9, 0.9], ['curve', 2, -1.4]], ['Disappointed', 'sad', 2, [[-0.9, 0.8, 0.2]], 'half', [0, 0.5], ['curve', 3.2, -2]],
        ['Hurt', 'sad', 3, [[-1.6, 0.9, 0.1]], 'shut', [0, 0], ['wavy', 2.8], 'tear'], ['Left out', 'sad', 3, [[-1.2, 0.6, 0.3]], 'open', [1.1, 0.1], ['curve', 2.8, -1.9]], ['Guilty', 'sad', 3, [[-1.7, 0.6, 0.2]], 'half', [-0.9, 0.5], ['wavy', 2], 'sweat'], ['Homesick', 'sad', 3, [[-1.3, 0.7, 0.3]], 'open', [0.8, -0.9], ['curve', 2.4, -1.4], 'home'],
        ['Discouraged', 'sad', 4, [[-1, 1.1, 0.1]], 'half', [0, 0.6], ['curve', 2.6, -1.6], 'puff'], ['Grieving', 'sad', 4, [[-1.9, 1.2, 0.1]], 'shut', [0, 0], ['curve', 3.6, -3.4], 'tears'], ['Hopeless', 'sad', 4, [[-1.6, 1.3, 0]], 'half', [-0.5, 0.6], ['curve', 3.2, -1], 'cloud'],
        ['Angry', 'angry', 1, [[2.1, -0.8, 0.1]], 'open', [0, 0], ['curve', 3.8, -3]], ['Frustrated', 'angry', 2, [[1.7, -0.4, 0.1]], 'tight', [0, 0], ['teeth', 3.4, 2.2]], ['Grumpy', 'angry', 2, [[1.6, 0.3, 0.1]], 'half', [0, 0], ['curve', 3.2, -1.9]],
        ['Annoyed', 'angry', 3, [[1.1, 0, 0.2], [0.2, -0.7, 0.6]], 'half', [0.7, -0.1], ['slant', 2.8]], ['Jealous', 'angry', 3, [[1.5, -0.2, 0.2]], 'open', [1.1, 0.2], ['curve', 2.4, -1.2]], ['Disgusted', 'angry', 3, [[1.6, 0.2, 0.1], [0.3, -0.3, 0.6]], 'half', [-0.6, 0.3], ['bleh', 3.4]],
        ['Furious', 'angry', 4, [[2.6, -1.4, 0]], 'tiny', [0, 0], ['shout', 4.4, 4], 'steam'], ['Resentful', 'angry', 4, [[1.8, 0.1, 0.1]], 'half', [-1, 0], ['slant', -2.8]],
        ['Scared', 'fear', 1, [[-2, -0.4, 0.5]], 'tiny', [0, 0], ['shout', 3.2, 2.8], 'sweat'], ['Shy', 'fear', 1, [[-0.9, 0.3, 0.6]], 'open', [-0.8, 0.9], ['curve', 1.8, 1.1], 'blush'],
        ['Worried', 'fear', 2, [[-1.6, 0.8, 0.2]], 'open', [0, 0], ['wavy', 3], 'sweat'], ['Nervous', 'fear', 2, [[-1.2, 0.2, 0.5]], 'wide', [1, 0], ['teeth', 3.6, 1.8], 'sweat'], ['Embarrassed', 'fear', 2, [[-1.4, 0.4, 0.4]], 'shut', [0, 0], ['wavy', 2.2], 'blush-sweat'],
        ['Stressed', 'fear', 3, [[-0.9, 0.7, 0.1], [1.3, -0.1, 0.2]], 'wide', [0, 0], ['teeth', 3, 2], 'scribble'], ['Anxious', 'fear', 3, [[-1.6, 0.3, 0.4]], 'open', [-1, -0.2], ['curve', 2.8, -1.3], 'shake'],
        ['Overwhelmed', 'fear', 4, [[-1.7, 0.6, 0.3]], 'swirl', [0, 0], ['oval', 1.7, 1.4], 'scribble'], ['Terrified', 'fear', 4, [[-2.6, -0.8, 0.6]], 'tiny', [0, 0], ['shout', 3.8, 4.6], 'shake'], ['Insecure', 'fear', 4, [[-1.4, 0.5, 0.3]], 'open', [0.7, 0.9], ['slant', 1.8], 'sweat'],
        ['Tired', 'tired', 1, [[0, 0.7, 0.4]], 'half', [0, 0.5], ['curve', 2.4, -0.9], 'sleep'], ['Bored', 'tired', 2, [[0, 0, 0.3]], 'half', [0.6, -0.1], ['curve', 2.8, 0]], ['Sick', 'tired', 2, [[-1.2, 0.8, 0.2]], 'tight', [0, 0], ['wavy', 2.8], 'heat'],
        ['Exhausted', 'tired', 3, [[-1, 0.8, 0.4]], 'shut', [0, 0], ['oval', 2.6, 3.2], 'sleep'], ['Burned out', 'tired', 4, [[-0.6, 0.9, 0.1]], 'swirl', [0, 0], ['curve', 2.8, -0.8], 'puff'], ['Indifferent', 'tired', 4, [[-0.1, -0.1, 0.1]], 'dot', [0, 0], ['curve', 2.8, 0]], ['Withdrawn', 'tired', 4, [[-0.6, 0.5, 0.2]], 'dot', [-0.6, 0.8], ['curve', 1.2, -0.4]],
      ];
      const LEVELS = [{ key: 'k1', grades: 'Kindergarten and Grade 1', top: 1, across: 3 }, { key: 'g23', grades: 'Grades 2 and 3', top: 2, across: 4 }, { key: 'g46', grades: 'Grades 4 to 6', top: 3, across: 6 }, { key: 'g712', grades: 'Grades 7 to 12', top: 4, across: 7 }];
      // the words of each family from mild to strong, separated by semicolons (translated as a whole, in the same order)
      const WORDS = {
        3: [['Happy', 'joy', 'pleased; glad; cheerful; amused; grateful; proud; delighted; thrilled; overjoyed'], ['Calm', 'calm', 'okay; comfortable; settled; relaxed; safe; rested; content; peaceful'], ['Confident', 'calm', 'able; ready; sure; capable; brave; determined; strong; fearless'],
          ['Surprised and curious', 'wonder', 'interested; curious; puzzled; confused; startled; amazed; astonished; stunned'], ['Sad', 'sad', 'low; disappointed; lonely; left out; gloomy; hurt; miserable; heartbroken'], ['Angry', 'angry', 'bothered; annoyed; grumpy; frustrated; resentful; mad; furious; enraged'],
          ['Worried', 'fear', 'unsure; shy; uneasy; nervous; anxious; stressed; scared; terrified'], ['Tired', 'tired', 'sleepy; bored; drowsy; weary; drained; worn out; overloaded; exhausted']],
        4: [['Happy', 'joy', 'pleased; glad; cheerful; fortunate; bright; delighted; elated; thrilled; ecstatic'], ['Fulfilled', 'joy', 'content; satisfied; settled; secure; complete; whole; accomplished'], ['Energized', 'joy', 'ready; interested; eager; excited; fascinated; captivated; exhilarated; electrified'], ['Motivated', 'wonder', 'prompted; encouraged; focused; stimulated; inspired; determined; driven; fired up'],
          ['Relaxed', 'calm', 'okay; quiet; mellow; comfortable; calm; composed; peaceful; serene'], ['Hopeful', 'calm', 'open; reassured; encouraged; supported; optimistic; heartened; strengthened; empowered'], ['Confident', 'calm', 'stable; able; sure; balanced; capable; assured; brave; certain; fearless'], ['Valued', 'calm', 'included; useful; helpful; appreciated; respected; important; valuable; cherished'],
          ['Sad', 'sad', 'low; blue; glum; disappointed; gloomy; sorrowful; dejected; forlorn; heartbroken'], ['Discouraged', 'sad', 'daunted; helpless; defeated; despondent; miserable; hopeless; anguished; despairing'], ['Guilty', 'sad', 'sheepish; regretful; embarrassed; judged; sorry; ashamed; remorseful'], ['Hurt', 'sad', 'overlooked; ignored; left out; unimportant; insulted; rejected; humiliated; worthless'],
          ['Angry', 'angry', 'bothered; annoyed; irritated; cranky; frustrated; resentful; indignant; outraged; furious'], ['Fearful', 'fear', 'unsure; shy; concerned; insecure; nervous; scared; intimidated; frightened; terrified'], ['Anxious', 'fear', 'fidgety; restless; uneasy; edgy; jittery; tense; pressured; agitated; panicked'], ['Drained', 'tired', 'tired; weary; stretched; stressed; burdened; depleted; overwhelmed; exhausted; burned out']],
      };
      // ---- a face: everything is drawn around 0,0 with a head 20 units wide ----
      const HAIR = [
        [null, 'M-2 -9.8C-3 -12 -1 -13.4 .4 -12.6M0 -10C-.2 -12.2 1.8 -13.4 3 -12.2M2 -9.8C2.6 -11.4 4.2 -11.8 5 -10.8', true],
        [null, 'M-9.1 -4.2C-11.4 -6 -9.6 -9 -7.4 -8.6C-7.4 -11.2 -4 -12 -2.8 -10.4C-1.6 -12.6 1.6 -12.6 2.8 -10.4C4 -12 7.4 -11.2 7.4 -8.6C9.6 -9 11.4 -6 9.1 -4.2C7.6 -6.4 5.4 -7.6 3 -7.8C1 -8.2 -1 -8.2 -3 -7.8C-5.4 -7.6 -7.6 -6.4 -9.1 -4.2Z'],
        [null, 'M-9 -4.4L-10 -8.4L-6.8 -8L-6 -11.8L-2.8 -9.6L-.4 -13L2 -9.8L5.6 -12L6.4 -8.2L10 -8.6L9 -4.4C7 -7 3.6 -8 0 -8C-3.6 -8 -7 -7 -9 -4.4Z'],
        [null, 'M-9.6 -2.8C-11 -10 -4 -12.4 1 -11.6C7 -11.2 10.8 -7.6 9.6 -2.8C8.6 -5.8 5.4 -7.8 2.4 -8.6C-1.4 -7.4 -6.4 -6.4 -9.6 -2.8Z'],
        ['M3.2 -11.6A3.2 3.2 0 1 1 -3.2 -11.6A3.2 3.2 0 1 1 3.2 -11.6Z', 'M-9.2 -3.9C-8.4 -11 -3 -10.2 0 -10.2C3 -10.2 8.4 -11 9.2 -3.9C7 -7.4 3.4 -8.2 0 -8.2C-3.4 -8.2 -7 -7.4 -9.2 -3.9Z'],
        ['M0 -11.8C-9.6 -11.8 -12.6 -5 -12 -1C-11.6 4 -12.4 8 -13 10.6C-7 12.4 7 12.4 13 10.6C12.4 8 11.6 4 12 -1C12.6 -5 9.6 -11.8 0 -11.8Z', 'M-9.4 -3.4C-7.4 -6 -3.4 -8.4 -.6 -9.8C1.4 -8.2 6.6 -6.4 9.4 -3.4', true],
        ['M-5 -8.4A4 4 0 1 1 -13 -8.4A4 4 0 1 1 -5 -8.4ZM13 -8.4A4 4 0 1 1 5 -8.4A4 4 0 1 1 13 -8.4Z', 'M-9.1 -4.1C-6.6 -7.4 -3.4 -8.2 0 -8.2C3.4 -8.2 6.6 -7.4 9.1 -4.1M0 -10V-8.2', true],
        ['M0 -12.4C-8.6 -12.4 -12.4 -6.6 -12 -.4C-11.8 5 -10.4 8 -12.6 11.4C-6 13 6 13 12.6 11.4C10.4 8 11.8 5 12 -.4C12.4 -6.6 8.6 -12.4 0 -12.4Z', null],
        [null, null],
      ];
      function face(g, item, index, cx, cy, size, empty, bw) {
        const [, family, , brows, eyes, look, mouth, extras] = item, s = size / 20, pale = bw ? '#ffffff' : FAMILY[family][1], deep = bw ? '#ffffff' : FAMILY[family][2], pink = bw ? '#ffffff' : '#f3a6a0', hair = HAIR[index % HAIR.length];
        const at = (x, y) => [cx + x * s, cy + y * s], thin = (d, w, fillC) => K.path(d, at).forEach(p => g.poly(p, { c: INK, w: (w || 0.6) * s, cap: 'round', join: 'round', abs: 1 }, /Z/i.test(d) || !!fillC, fillC));
        const oval = (x, y, rx, ry, fillC, w) => { const [X, Y] = at(x, y); g.ellipse(X, Y, rx * s, ry * s, 0, w ? { c: INK, w: w * s, abs: 1 } : null, fillC); }, dot = (x, y, r, c) => oval(x, y, r, r, c || INK), word = (t, x, y, z) => { const [X, Y] = at(x, y); g.text(t, X, Y, { size: z * s, bold: true, align: 'center', c: INK, free: true }); };
        const drop = (x, y, z) => thin(`M${x} ${y}q${1.3 * z} ${1.8 * z} ${1.3 * z} ${2.6 * z}a${1.3 * z} ${1.3 * z} 0 0 1 ${-2.6 * z} 0q0 ${-0.8 * z} ${1.3 * z} ${-2.6 * z}Z`, 0.45, bw ? '#ffffff' : '#9ccbf2');
        if (hair[0]) thin(hair[0], 0.6, deep);
        if (index % HAIR.length !== 7) { oval(-10, 0.4, 1.5, 2.1, pale, 0.6); oval(10, 0.4, 1.5, 2.1, pale, 0.6); }
        oval(0, 0, 9.8, 10, pale, 0.75);
        if (hair[1]) thin(hair[1], 0.6, hair[2] ? null : deep);
        if (empty) return;
        [-1, 1].forEach(h => {
          const [inn, outr, arch] = (h > 0 && brows[1]) || brows[0], ex = 3.7 * h, ey = -1.2; thin(`M${5.9 * h} ${-5 + outr}Q${3.9 * h} ${-5 + (inn + outr) / 2 - arch} ${1.9 * h} ${-5 + inn}`, 0.85);
          const kind = eyes === 'wink' ? (h < 0 ? 'wide' : 'glad') : eyes, pupil = (r, f) => dot(ex + look[0] * f, ey + look[1] * f, r);
          if (kind === 'open') { oval(ex, ey, 1.9, 2.1, '#ffffff', 0.5); pupil(0.95, 0.85); }
          else if (kind === 'wide' || kind === 'tiny') { oval(ex, ey, 2.5, 2.5, '#ffffff', 0.5); pupil(kind === 'tiny' ? 0.55 : 1.1, 1); }
          else if (kind === 'half') { thin(`M${ex - 2} ${ey}H${ex + 2}A2 2.1 0 0 1 ${ex - 2} ${ey}Z`, 0.5, '#ffffff'); dot(ex + look[0] * 0.75, ey + 0.95, 0.9); }
          else if (kind === 'dot') oval(ex + look[0], ey + look[1], 0.85, 1.15, INK);
          else if (kind === 'glad') thin(`M${ex - 1.9} ${ey + 0.7}Q${ex} ${ey - 2.4} ${ex + 1.9} ${ey + 0.7}`, 0.8);
          else if (kind === 'shut') thin(`M${ex - 1.9} ${ey - 0.2}Q${ex} ${ey + 2.1} ${ex + 1.9} ${ey - 0.2}`, 0.8);
          else if (kind === 'tight') thin(`M${ex + 1.8 * h} ${ey - 1.3}L${ex - 1.4 * h} ${ey}L${ex + 1.8 * h} ${ey + 1.3}`, 0.75);
          else if (kind === 'swirl') thin(`M${ex} ${ey}c.5 -.7 1.3 0 .9 .7c-.6 1.1 -2.2 .8 -2.3 -.6c0 -1.7 2 -2.4 3.1 -1.2c1 1.2 .6 2.8 -.5 3.5`, 0.45);
        });
        const [shape, a, b] = mouth, low = 5;
        if (shape === 'curve') thin(`M${-a} ${low - b * 0.35}Q0 ${low + b * 0.9} ${a} ${low - b * 0.35}`, 0.85);
        else if (shape === 'smirk') thin(`M${1 - a} ${low + 0.2}Q${a * 0.4} ${low + 2.4} ${a} ${low - 1.7}`, 0.85);
        else if (shape === 'slant') thin(`M${-Math.abs(a)} ${low + a * 0.2}L${Math.abs(a)} ${low - a * 0.2}`, 0.85);
        else if (shape === 'wavy') thin(`M${-a} ${low}q${a / 4} -1.5 ${a / 2} 0t${a / 2} 0t${a / 2} 0t${a / 2} 0`, 0.8);
        else if (shape === 'grin') { thin(`M${-a} 3H${a}Q${a * 0.9} ${3 + b} 0 ${3 + b}Q${-a * 0.9} ${3 + b} ${-a} 3Z`, 0.7, INK); g.poly(K.path(`M${0.7 - a} 3.4H${a - 0.7}L${a - 1} 4.4H${1 - a}Z`, at)[0], null, true, '#ffffff'); if (b > 3.5) oval(0, 3 + b * 0.84, a * 0.4, b * 0.13, pink); }
        else if (shape === 'oval') oval(0, low + 0.4, a, Math.min(b, 3.4), INK);
        else if (shape === 'shout') { const t = Math.min(b, 4.4), ty = low + 1 - t * 0.62, ly = low + 1 + t * 0.38; thin(`M${-a * 0.65} ${ty}Q0 ${ty - 1} ${a * 0.65} ${ty}Q${a * 1.1} ${ly - 0.6} ${a} ${ly}Q0 ${ly - 1} ${-a} ${ly}Q${-a * 1.1} ${ly - 0.6} ${-a * 0.65} ${ty}Z`, 0.7, INK); g.poly(K.path(`M${-a * 0.6} ${ty + 0.1}Q0 ${ty - 0.7} ${a * 0.6} ${ty + 0.1}V${ty + 0.9}H${-a * 0.6}Z`, at)[0], null, true, '#ffffff'); }
        else if (shape === 'teeth') { const [X, Y] = at(-a, low - b / 2); K.box(g, X, Y, 2 * a * s, b * s, 0.9 * s, { c: INK, w: 0.65 * s, abs: 1 }, '#ffffff'); thin(`M${-a} ${low}H${a}` + [-0.5, 0, 0.5].map(q => `M${q * a} ${low - b / 2}v${b}`).join(''), 0.35); }
        else if (shape === 'tongue') { thin(`M${-a} ${low - 1}Q0 ${low + b} ${a} ${low - 1}`, 0.85); thin(`M-.4 ${low + 0.3}v1.6a1.5 1.5 0 0 0 3 0V${low - 0.1}`, 0.55, pink); }
        else if (shape === 'bleh') { thin(`M${-a} ${low + 1}Q0 ${low - 2.4} ${a} ${low + 1}`, 0.85); thin(`M-1.2 ${low - 0.7}v2.6a1.3 1.3 0 0 0 2.6 0V${low - 0.7}`, 0.55, pink); }
        const more = {
          blush: () => [-1, 1].forEach(h => (bw ? [-1.2, 0, 1.2].forEach(q => thin(`M${6.3 * h + q} 2.9l.6 -1.2`, 0.35)) : oval(6.3 * h, 2.4, 1.7, 1, '#f2b0a4'))), tear: () => drop(-4.6, 2.9, 1), tears: () => { drop(-4.6, 2.9, 1); drop(4.6, 2.9, 1); drop(-5.2, 6, 0.7); }, sweat: () => drop(9, -6.6, 1.05),
          heart: () => thin('M12 -10.6c-1.2 -2 -3.8 -.6 -2.8 1.2c.5 .9 1.8 1.7 2.8 2.6c1 -.9 2.3 -1.7 2.8 -2.6c1 -1.8 -1.6 -3.2 -2.8 -1.2Z', 0.5, bw ? '#ffffff' : '#ec7f7a'),
          star: () => thin('M12.4 -13l1 2.2l2.4 .3l-1.8 1.6l.5 2.4l-2.1 -1.2l-2.1 1.2l.5 -2.4l-1.8 -1.6l2.4 -.3Z', 0.5, bw ? '#ffffff' : '#f2c94c'), spark: () => thin('M12.6 -12.6v3.6M10.8 -10.8h3.6M-12.6 -11.8v2.8M-14 -10.4h2.8M14.4 -6.6v2M13.4 -5.6h2', 0.55),
          bulb: () => { thin('M12.6 -14.4a2.6 2.6 0 0 0 -1.4 4.8v1.2h2.8v-1.2a2.6 2.6 0 0 0 -1.4 -4.8Z', 0.5, bw ? '#ffffff' : '#f7dd80'); thin('M11.4 -7.4h2.4', 0.5); }, lines: () => thin('M12.2 -7.4l2.4 -1.6M12.8 -4l2.8 -.6M-12.2 -7.4l-2.4 -1.6M-12.8 -4l-2.8 -.6', 0.6),
          puff: () => thin('M10.4 7.4c1.2 -1.4 2.6 -.6 2.4 .6c1.6 -.6 2.8 .8 1.8 2c-1 1 -3.2 .8 -4.2 .2', 0.5), question: () => word('?', 12.4, -7, 7), dots: () => [10.6, 12.8, 15].forEach(x => dot(x, -10.4, 0.6)), sleep: () => { word('z', 11.2, -7.6, 4); word('z', 13.8, -10.2, 5.2); },
          steam: () => thin('M11.8 -3c1.6 -.4 1.2 -2 2.6 -2.2M12 -.4c1.6 -.2 1.8 -1.6 3.2 -1.4M-11.8 -3c-1.6 -.4 -1.2 -2 -2.6 -2.2M-12 -.4c-1.6 -.2 -1.8 -1.6 -3.2 -1.4', 0.6), shake: () => thin('M12.8 -5c1 1.2 -.8 2.2 .2 3.4s-.8 2.2 .2 3.4M15 -3.6c.8 1 -.6 1.8 .2 2.8M-12.8 -5c-1 1.2 .8 2.2 -.2 3.4s.8 2.2 -.2 3.4M-15 -3.6c-.8 1 .6 1.8 -.2 2.8', 0.5),
          scribble: () => thin('M9.6 -11c-1 -2.6 4 -3.6 4.4 -1.4c.4 2 -4.2 2.6 -3.6 .4c.6 -2.4 5.4 -1.6 4.6 .8c-.8 2.2 -4.8 1.4 -4 -.6', 0.5), cloud: () => { thin('M9.6 -9.4c-1.8 -.2 -1.6 -2.8 .2 -2.6c.2 -2 3.2 -2 3.4 -.2c1.8 -.4 2.6 2.4 .8 2.8Z', 0.5, bw ? '#ffffff' : '#c9d4e2'); thin('M10.6 -8l-.4 1.2M12.4 -8l-.4 1.2', 0.4); },
          home: () => thin('M10 -9.8l2.8 -2.6l2.8 2.6M10.8 -10.4v3.4h4v-3.4M12.2 -7v-1.8h1.2V-7', 0.5), heat: () => { thin('M1.6 4.8L9 8.4', 1.7); K.path('M1.6 4.8L9 8.4', at).forEach(p => g.poly(p, { c: '#ffffff', w: 0.8 * s, cap: 'round', abs: 1 })); dot(9, 8.4, 1, bw ? INK : '#dd5a52'); },
        };
        String(extras || '').split('-').filter(Boolean).forEach(k => more[k]());
      }
      const chosen = L => FEELINGS.map((item, i) => ({ item, i })).filter(q => q.item[2] <= L.top), levels = P => (P.level === 'all' ? LEVELS : [LEVELS.find(l => l.key === P.level) || LEVELS[1]]);
      const order = P => [].concat(...levels(P).map(L => [['chart', L]].concat(P.words && L.top > 2 ? [['words', L]] : [], P.check ? [['check', L]] : [], P.blank ? [['blank', L]] : []))).concat(P.guide ? [['guide', LEVELS[1]]] : []);
      function chart(g, P, A, L, bw) {
        const list = chosen(L); if (P.order === 'alphabet') list.sort((a, b) => TX(a.item[0]).localeCompare(TX(b.item[0]), I18N.cur));
        const u = Math.min(A.w / 190, A.h / 256), key = !bw && L.top > 1, top = A.y + 21 * u, n = Math.ceil(list.length / L.across), h = (A.h - 21 * u - (key ? 8 * u : 0)) / n, w = A.w / L.across, label = Math.min(9 * u, w * 0.135, h * 0.17), size = Math.min(w * 0.6, (h - label * 1.5) * 0.74);
        M.fit(g, 'How are you feeling?', A.x + A.w / 2, A.y + 12 * u, A.w, { size: 13 * u, bold: true, align: 'center', c: INK });
        g.layer('Faces', () => list.forEach(({ item, i }, k) => { const x = A.x + w * (k % L.across + 0.5), y = top + h * Math.floor(k / L.across); face(g, item, i, x, y + (h - label * 1.4) / 2 + size * 0.06, size, false, bw); M.fit(g, item[0], x, y + h - label * 0.45, w * 0.97, { size: label, bold: true, align: 'center', c: INK }); }));
        if (key) { const fam = Object.values(FAMILY); let z = 3.1 * u; const wide = q => fam.reduce((t, f) => t + g.textWidth(f[0], q) + 9.4 * q / 3.1, 0) - 4 * u; while (z > 1.5 && wide(z) > A.w) z -= 0.05; let x = A.x + (A.w - wide(z)) / 2; const y = A.y + A.h - 1 * u; fam.forEach(f => { K.box(g, x, y - z * 1.05, z * 1.3, z * 1.3, z * 0.3, { c: INK, w: 0.3 }, f[1]); g.text(f[0], x + z * 1.75, y, { size: z, c: INK }); x += g.textWidth(f[0], z) + 9.4 * z / 3.1; }); }
        return TX('{1} faces. Every feeling is allowed; people show the same feeling in different ways.', list.length);
      }
      function words(g, P, A, L, bw) {
        const u = Math.min(A.w / 190, A.h / 256), list = WORDS[L.top], gap = 4 * u, n = list.length / 4, w = (A.w - 3 * gap) / 4, mid = L.top === 3; let y = A.y + 11 * u;
        M.fit(g, 'Words for feelings', A.x, y, A.w, { size: 10 * u, bold: true, c: INK }); y += 9 * u; y = K.para(g, 'In each box, the words go from mild at the top to strong at the bottom.', A.x, y, A.w, 4.4 * u, { c: INK });
        const h = (A.y + A.h - y - gap * (n - 1)) / n;
        list.forEach(([name, fam, text], i) => {
          const x = A.x + (i % 4) * (w + gap), yy = y + Math.floor(i / 4) * (h + gap), items = TX(text).split(/;\s*/), head = (mid ? 16 : 10) * u, step = (h - head - (mid ? 6 : 3) * u) / 9;
          K.box(g, x, yy, w, h, 3 * u, { c: INK, w: 0.4 }, bw ? '#ffffff' : FAMILY[fam][1]); const q = K.fitLines(g, name, w - 6 * u, head - 3 * u, (mid ? 6 : 4.8) * u, { bold: true }); q.L.forEach((t, k) => g.text(t, x + 3.5 * u, yy + 2.5 * u + q.size + k * q.size * 1.2, { size: q.size, bold: true, c: INK }));
          items.forEach((t, k) => { let z = Math.min((mid ? 6.2 : 4.2) * u, step * 0.78); while (z > 1.6 && K.tw(t, z) > w - 6 * u) z -= 0.05; g.text(t, x + 3.5 * u, yy + head + step * (k + 0.8), { size: z, c: INK, free: true }); });
        });
        return 'Use it to replace “happy”, “sad” or “mad” with a more exact word.';
      }
      function check(g, P, A, L, bw) {
        const u = Math.min(A.w / 190, A.h / 256), young = L.top < 3, R = A.x + A.w, size = (young ? 5.6 : 4.8) * u, base = A.y + A.h; let y = A.y + 11 * u;
        const ask = (s, x, yy, w) => M.fit(g, s, x, yy, w, { size, bold: true, c: INK }), rule = (x1, x2, yy) => g.line(x1, yy, x2, yy, { c: GREY, w: 0.35 });
        M.fit(g, 'My feelings check-in', A.x, y, A.w, { size: 10 * u, bold: true, c: INK }); y += 12 * u; K.field(g, 'Name:', A.x, y, A.w * 0.58, 4.4 * u, INK); K.field(g, 'Date:', A.x + A.w * 0.62, y, A.w * 0.38, 4.4 * u, INK); y += 8 * u;
        const bw0 = 82 * u, bh = 98 * u, x = A.x + 90 * u, w = R - x; K.box(g, A.x, y, bw0, bh, 3 * u, { c: INK, w: 0.4 }); M.fit(g, 'Draw your face today', A.x + bw0 / 2, y + 8 * u, bw0 - 6 * u, { size: 4.8 * u, bold: true, align: 'center', c: INK }); face(g, FEELINGS[0], 8, A.x + bw0 / 2, y + 55 * u, 60 * u, true, bw);
        ask('Today I feel', x, y + 8 * u, w); rule(x, R, y + 24 * u); ask(young ? 'How big is the feeling?' : 'How strong is it?', x, y + 38 * u, w);
        for (let i = 1; i <= 5; i++) { const cx = x + 6 * u + (i - 1) * (w - 14 * u) / 4, r = (young ? 1.6 + i * 1.25 : 5) * u; g.circle(cx, y + 51 * u, r, { c: INK, w: 0.5 }, '#ffffff'); if (!young) g.text(String(i), cx, y + 51 * u, { size: 4.6 * u, bold: true, align: 'center', base: 'middle', c: INK, free: true }); }
        g.text(young ? 'small' : 'mild', x, y + 63 * u, { size: 3.8 * u, c: INK }); g.text(young ? 'big' : 'very strong', R, y + 63 * u, { size: 3.8 * u, align: 'right', c: INK }); ask('Because', x, y + 75 * u, w); rule(x, R, y + 87 * u); rule(x, R, y + 98 * u);
        y += bh + 11 * u; ask(young ? 'Where do you feel it in your body?' : 'What do you notice in your body?', A.x, y, A.w); rule(A.x, R, y + 12 * u); y += (young ? 25 : 22) * u; if (!young) { rule(A.x, R, y); y += 13 * u; }
        ask(young ? 'What could help? Pick one.' : 'What might help right now, or keep it going?', A.x, y, A.w);
        const ideas = young ? ['Take slow breaths', 'Talk to someone', 'Move my body', 'Get a drink of water', 'Draw or read', 'Have quiet time', 'Ask for a hug or high five', 'Keep playing'] : ['Take five slow breaths', 'Talk to someone I trust', 'Move or stretch', 'Get water or a snack', 'Listen to music, draw or read', 'Take a short quiet break', 'Break the job into small steps', 'Share the good news'], step = Math.min(12 * u, (base - y - (young ? 14 : 28) * u) / 4), z = (young ? 4.8 : 4.4) * u;
        const tick = (s, xx, yy, ww, b) => { g.rect(xx, yy - 4.2 * u, 5 * u, 5 * u, { c: INK, w: 0.4 }); M.fit(g, s, xx + 8 * u, yy, ww - 8 * u, { size: z, bold: b, c: INK }); };
        ideas.forEach((s, i) => tick(s, A.x + (i % 2) * A.w * 0.5, y + 10 * u + Math.floor(i / 2) * step, A.w * 0.5 - 3 * u)); y += 10 * u + 4 * step;
        tick(young ? 'I want to tell my teacher more.' : 'I would like to talk with my teacher or another adult.', A.x, y + 2 * u, A.w, true); if (!young) K.field(g, 'Something else that would help:', A.x, y + 14 * u, A.w, 4.4 * u, INK);
        return 'Students may pass. Never ask anyone to explain a private feeling in front of others.';
      }
      function blank(g, P, A, L, bw) {
        const u = Math.min(A.w / 190, A.h / 256), pool = chosen(L), many = L.top === 1 ? 6 : 12, across = L.top === 1 ? 2 : 3, fams = [...new Set(pool.map(q => q.item[1]))], picks = [];
        for (let round = 0; picks.length < many && round < 20; round++) fams.forEach(f => { const list = pool.filter(q => q.item[1] === f), q = list[list.length - 1 - round]; if (q && picks.length < many) picks.push(q); });
        let y = A.y + 11 * u; M.fit(g, 'Draw the feeling', A.x, y, A.w, { size: 10 * u, bold: true, c: INK }); y += 9 * u; y = K.para(g, 'Think about the eyes, the eyebrows and the mouth. Make a face in a mirror to help you.', A.x, y, A.w, 4.4 * u, { c: INK });
        const w = A.w / across, h = (A.y + A.h - y) / (many / across), size = Math.min(w * 0.55, h * 0.55);
        picks.forEach(({ item, i }, k) => { const x = A.x + w * (k % across + 0.5), yy = y + h * Math.floor(k / across); face(g, item, i, x, yy + h * 0.47, size, true, bw); M.fit(g, item[0], x, yy + h - 3 * u, w * 0.95, { size: (L.top === 1 ? 8 : 5.6) * u, bold: true, align: 'center', c: INK }); });
        return 'Compare the drawings: two people may draw the same feeling in two ways.';
      }
      // i18n-skip-start
      const UK_LINE = 'In the UK, children and young people can call Childline free at any time: 0800 1111.';
      // i18n-skip-end
      const LINES = { ca: 'In Canada, young people can reach Kids Help Phone at any time: call 1-800-668-6868 or text CONNECT to 686868.', us: 'In the United States, young people can reach Crisis Text Line at any time: text HOME to 741741. They can also call or text 988.' };
      function guide(g, P, A) {
        const C = K.tone(P);
        K.fill(g, A.y + A.h, (q, u) => {
          const size = 3.8 * u; let y = K.teacherHead(q, A, C, u, 'Using the feelings chart') + 1 * u;
          const part = (s, items) => { M.fit(q, s, A.x, y, A.w, { size: 4.9 * u, bold: true, c: C.dark }); y = K.list(q, items, A.x, y + 6.6 * u, A.w, size, { c: C.text }) + 2.5 * u; };
          y = K.para(q, 'Students who can name a feeling find it easier to understand it, talk about it and choose what to do next. The faces are only a guide: people show the same feeling in different ways, and some hide what they feel.', A.x, y, A.w, size, { c: C.text }) + 3 * u;
          part('Before you start', ['Tell students that every feeling is allowed. Some actions are not.', 'Let students pass, or point instead of speaking. Never ask a student to explain a private feeling in front of others.', 'Teach only a few new words at a time. Act them out, then look for them in stories.']);
          part('Ways to use the pages', ['Morning check-in: students point to a face, or put a clip or name tag beside it.', 'Drama and art: students choose a word, copy the eyebrows, eyes and mouth in a mirror, then draw the face.', 'Reading: students choose a word for a character and find the sentence that shows it.', 'Writing: students replace “happy”, “sad” or “mad” with a more exact word from the words page.', 'Solving a problem: each person chooses a word before they explain what happened.']);
          part('Helping every student', ['Some students find faces hard to read. Use the words, a colour or the size of the feeling instead.', 'Students who are learning the language of the class can write each word in their first language beside it.', 'Print the chart in black and white for students to colour.']);
          part('When to get help', ['Look for a student who chooses the same difficult feeling day after day, or whose feelings suddenly change. Tell the school counsellor or principal and follow your school’s steps.', 'If a student may be in danger, act at once. Do not promise to keep it secret.', K.land() === 'uk' ? UK_LINE : LINES[K.land()], 'Phone numbers can change. This one was checked on 22 December 2026.']);
          return y - 5 * u;
        }, Math.min(1.4, A.w / 145));
        return 'Keep this page for yourself.';
      }
      defTemplate(914, 'feelings-chart', 'Feelings chart', 'Organizers, planning & forms',
        'Faces and words that help students name how they feel: 9, 24, 42 or 63 faces for four grade levels, in seven families of feelings. With feeling words from mild to strong, a daily check-in page, a page to draw the faces and a teacher page.',
        [pSel('level', 'Grade level', 'g23', LEVELS.map(l => [l.key, l.grades]).concat([['all', 'All grade levels']])), pSel('order', 'Order of the faces', 'family', [['family', 'By family of feelings'], ['alphabet', 'Alphabetical']]),
          pSel('look', 'Version', 'colour', [['colour', 'One soft colour for each family'], ['bw', 'Black and white, to colour']]), pBool('words', 'Feeling words, from mild to strong (Grade 4 and up)', true), pBool('check', 'Daily check-in page', true), pBool('blank', 'Draw-the-face page', true), pBool('guide', 'Teacher page', true)],
        (g, P, A, pageIdx) => { const [kind, L] = order(P)[pageIdx] || order(P)[0]; return ({ chart, words, check, blank, guide })[kind](g, P, A, L, P.look === 'bw'); },
        { page: { mt: 12, mb: 12, ml: 13, mr: 13 }, pages: P => order(P).length });
    })();
