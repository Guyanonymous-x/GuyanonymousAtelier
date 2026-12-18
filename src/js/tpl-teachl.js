    /**
     * V6.1 Teaching batch L: literacy, study skills and classroom slips (templates 440 to 455; plan in
     * Releases/V5/planning/teaching/TEACHING-PLAN.md). Desk reference mats, discussion frames, editing checklists,
     * the anticipation guide, close reading, the plot arc, bell-ringers, scratch paper, the study grid, classroom slips,
     * the make-up work sheet, group role cards, the gallery-walk grid, the project proposal, the verb grid and the
     * dry-erase insert. The English reference mats (phonics, grammar, punctuation, literary devices, pronunciation,
     * the word mat with its word list) are about English, so they always draw in English (langOf); everything else
     * draws in the app's language.
     */
    const TEACHL = (() => {
      const SPELL = 'Spelling & word work', ORG = 'Organizers, planning & forms', CLASS = 'Class lists & records';
      const M = METRIC;
      const fit = (g, s, x, y, w, o) => M.fit(g, s, x, y, Math.max(1, w), o);
      const fitFree = (g, s, x, y, w, o) => M.fitFree(g, s, x, y, Math.max(1, w), o);
      const para = (g, s, x, y, w, o) => M.para(g, s, x, y, Math.max(2, w), o);
      const nLines = (g, s, w, size) => M.wrapLines(g, s, Math.max(2, w), size).length;
      const tint = M.tint;
      const ink = P => P.ink2 || '#3f75a6';
      const GREY = '#777777';
      const COLS = ['#1f618d', '#1e8449', '#6c3483', '#c0392b', '#d35400', '#148f77', '#7d6608'];
      const linesOf = s => String(s || '').split(/\n+/).map(t => t.trim()).filter(Boolean);
      const listOf = s => String(s || '').split(/[,;\n]+/).map(t => t.trim()).filter(Boolean);
      const NAME = pBool('nameLine', 'Name and date line', true);
      const CUT = pSel('cutLine', 'Cut lines', 'dashed', [['dashed', 'Dashed'], ['solid', 'Solid'], ['none', 'None']]);
      const cutStyle = P => (P.cutLine === 'solid' ? { c: '#999999', w: 0.25 } : { c: '#999999', w: 0.25, dash: [2, 1.5] });

      // ---- small drawing pieces ----
      function rule(g, P, x0, x1, y) { if (x1 - x0 > 2) g.line(x0, y, x1, y, { c: P.ink, w: 0.2 }); }
      // "Label: ______" from x0 to x1; returns nothing
      function field(g, P, label, x0, x1, y, s, o) {
        s = s || 3; o = o || {}; const room = (x1 - x0) * 0.6;
        const used = Math.min(o.free ? M.tw(label, s * 1.07) : g.textWidth(label, s) * 1.07, room);
        (o.free ? fitFree : fit)(g, label, x0, y, room, Object.assign({ size: s, bold: true, c: P.textCol }, o));
        rule(g, P, x0 + used + 1.5, x1, y + 0.6);
      }
      function nameRow(g, P, x, y, w, s) { field(g, P, 'Name:', x, x + w * 0.62, y, s); field(g, P, 'Date:', x + w * 0.66, x + w, y, s); }
      // writing lines inside a box
      function writeLines(g, P, x, y, w, h, gap) {
        gap = gap || 7; const segs = [];
        for (let yy = y + gap; yy <= y + h - 1; yy += gap) segs.push([x, yy, x + w, yy]);
        if (segs.length && w > 3) g.lines(segs, { c: P.ink, w: 0.15 });
      }
      // name line and a title; returns the area below
      function top(g, P, A, title) {
        let y = A.y;
        if (P.nameLine) { nameRow(g, P, A.x, y + 4.5, A.w, 3.2); y += 9; }
        if (title) { fit(g, title, A.x + A.w / 2, y + 6, A.w, { size: 5.5, bold: true, align: 'center', c: P.textCol }); y += 10; }
        return { x: A.x, y, w: A.w, h: A.y + A.h - y };
      }
      // a labelled box with writing lines; returns nothing
      function lbox(g, P, x, y, w, h, label, sub, o) {
        o = o || {};
        g.rect(x, y, w, h, { c: ink(P), w: 0.35 }, o.fill || null);
        let yy = y + 1.5;
        const s = Math.min(o.size || 3.4, Math.max(1.8, h * 0.28));
        if (label) { fit(g, label, x + 2, yy + s * 1.15, w - 4, { size: s, bold: true, c: o.lc || P.textCol }); yy += s * 1.5; }
        if (sub && h > 14) { fit(g, sub, x + 2, yy + 2.6, w - 4, { size: 2.6, italic: true, c: GREY }); yy += 3.6; }
        if (o.lines !== false) writeLines(g, P, x + 2, yy - (o.gap || 7) + 5, w - 4, y + h - yy + (o.gap || 7) - 5, o.gap || 7);
      }
      // cells of a cols × rows grid with gap, cut lines down the middle of each gap
      function cutGrid(g, P, A, cols, rows, gap) {
        gap = gap == null ? 5 : gap;
        const cw = (A.w - gap * (cols - 1)) / cols, ch = (A.h - gap * (rows - 1)) / rows, cells = [], segs = [];
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ x: A.x + c * (cw + gap), y: A.y + r * (ch + gap), w: cw, h: ch });
        for (let c = 1; c < cols; c++) { const x = A.x + c * (cw + gap) - gap / 2; segs.push([x, A.y, x, A.y + A.h]); }
        for (let r = 1; r < rows; r++) { const y = A.y + r * (ch + gap) - gap / 2; segs.push([A.x, y, A.x + A.w, y]); }
        if (P.cutLine !== 'none' && segs.length) g.layer('Cut lines', () => g.lines(segs, cutStyle(P)));
        return cells;
      }
      const perGrid = (per, A) => { const land = A.w > A.h; if (per === 4) return [2, 2]; if (per === 6) return land ? [3, 2] : [2, 3]; if (per === 8) return land ? [4, 2] : [2, 4]; return land ? [per, 1] : [1, per]; };
      function roundPts(x, y, w, h, r) {
        const pts = [], arc = (cx, cy, a0) => { for (let k = 0; k <= 6; k++) { const a = (a0 + k * 15) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
        arc(x + w - r, y + r, -90); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); arc(x + r, y + r, 180); return pts;
      }
      function tickBox(g, P, x, y, s) { g.rect(x, y - s * 0.85, s, s, { c: ink(P), w: 0.3 }, '#ffffff'); }
      // the largest text size (≤ max) at which the paragraphs fit in w × h
      function fitSize(g, texts, w, h, max, min, gapK) {
        min = min || 1.6; gapK = gapK == null ? 0.6 : gapK;
        for (let s = max; s > min; s -= 0.1) {
          let tot = 0; texts.forEach(t => { tot += nLines(g, t, w, s) * s * 1.38 + s * gapK; });
          if (tot <= h) return s;
        }
        return min;
      }

      /* ======================================================================
         440 Desk reference mats
         ====================================================================== */
      // English content: drawn only in English, so it sits outside the translation lists
      // i18n-skip-start
      const HF = ('a about after again all am an and any are as ask at away be because been before big but by came can come could day did do does down eat every ' +
        'find first for friend from get give go good had has have he help her here him his how I if in into is it jump just keep know like little look made make many ' +
        'me my new no not now of off old on one only or other our out over people play please put quiet ran read ride right said saw say see she so some soon ' +
        'that the their them then there they this three to too two under up us very was we went were what when where which who will with would yes you your zoo').split(' ');
      const PHON = {
        title: 'Phonics code chart', sub: 'Each sound, its common spellings and an example word',
        heads: ['Consonant sounds', 'Vowel sounds'], cols: ['Sound', 'Spellings', 'Example'],
        cons: [['b', 'b, bb', 'bed'], ['d', 'd, dd, ed', 'dog'], ['f', 'f, ff, ph, gh', 'fish'], ['g', 'g, gg, gh, gu', 'goat'], ['h', 'h, wh', 'hat'], ['j', 'j, g, ge, dge', 'jam'],
          ['k', 'c, k, ck, ch, q', 'king'], ['l', 'l, ll, le', 'leg'], ['m', 'm, mm, mb', 'map'], ['n', 'n, nn, kn, gn', 'net'], ['p', 'p, pp', 'pig'], ['r', 'r, rr, wr', 'run'],
          ['s', 's, ss, c, ce, se', 'sun'], ['t', 't, tt, ed', 'top'], ['v', 'v, ve', 'van'], ['w', 'w, wh', 'web'], ['y', 'y', 'yes'], ['z', 'z, zz, s, se, ze', 'zip'],
          ['sh', 'sh, ch, ti, ci, ss', 'ship'], ['ch', 'ch, tch', 'chin'], ['th (voiceless)', 'th', 'thumb'], ['th (voiced)', 'th', 'this'], ['ng', 'ng, n (before k)', 'ring'], ['zh', 's, si, ge', 'vision']],
        vow: [['short a', 'a', 'cat'], ['short e', 'e, ea', 'egg'], ['short i', 'i, y', 'in'], ['short o', 'o, a (after w)', 'hot'], ['short u', 'u, o, ou', 'cup'],
          ['long a', 'a_e, ai, ay, ei, eigh', 'cake'], ['long e', 'ee, ea, e_e, y, ie', 'tree'], ['long i', 'i_e, igh, y, ie', 'kite'], ['long o', 'o_e, oa, ow, oe', 'boat'], ['long u', 'u_e, ew, ue', 'cube'],
          ['oo (short)', 'oo, u, oul', 'book'], ['oo (long)', 'oo, ew, ue, u_e, ou', 'moon'], ['ow', 'ow, ou', 'cow'], ['oi', 'oi, oy', 'coin'], ['aw', 'aw, au, a (in all), augh', 'saw'],
          ['ar', 'ar', 'car'], ['or', 'or, ore, oar, our', 'fork'], ['er', 'er, ir, ur, ear', 'bird'], ['air', 'air, are, ear, ere', 'hair'], ['ear', 'ear, eer, ere', 'deer'], ['schwa', 'a, e, o, u (unstressed)', 'sofa']]
      };
      const REF = {
        grammar: { title: 'Grammar mat', sub: 'The parts of speech and the four kinds of sentences', secs: [
          { h: 'Parts of speech', items: [
            ['Noun', 'Names a person, place, thing or idea.', 'girl, Ottawa, pencil, courage'],
            ['Pronoun', 'Takes the place of a noun.', 'I, you, she, it, we, they, him'],
            ['Verb', 'Shows an action or a state of being.', 'run, think, is, became'],
            ['Adjective', 'Describes a noun or pronoun.', 'tall, three, shiny, happy'],
            ['Adverb', 'Tells how, when, where or how much.', 'quickly, soon, here, very'],
            ['Preposition', 'Links a noun to another word, often by place or time.', 'under, after, with, between'],
            ['Conjunction', 'Joins words or groups of words.', 'and, but, or, because'],
            ['Interjection', 'Shows a sudden, strong feeling.', 'Wow! Oops! Hey!'],
            ['Determiner', 'Comes before a noun to point it out (articles are determiners).', 'a, an, the, this, some']] },
          { h: 'Parts of a sentence', items: [
            ['Subject', 'Who or what the sentence is about.', 'The tiny frog | jumped into the pond.'],
            ['Predicate', 'What the subject does or is.', 'The tiny frog | jumped into the pond.']] },
          { h: 'Four kinds of sentences', items: [
            ['Statement (declarative)', 'Tells something. Ends with a period.', 'Maple trees grow in Canada.'],
            ['Question (interrogative)', 'Asks something. Ends with a question mark.', 'Where is my hat?'],
            ['Command (imperative)', 'Tells someone to do something. Ends with a period or !', 'Please close the door.'],
            ['Exclamation (exclamatory)', 'Shows strong feeling. Ends with an exclamation mark.', 'What a great game that was!']] }] },
        punct: { title: 'Punctuation and capitals', sub: 'Each mark, its rule and an example', secs: [
          { h: 'Punctuation', items: [
            ['.  Period', 'Ends a statement or a command.', 'We walked home.'],
            ['?  Question mark', 'Ends a question.', 'Are you ready?'],
            ['!  Exclamation mark', 'Shows strong feeling.', 'Watch out!'],
            [',  Comma', 'Separates items in a list, and sets off words at the start of a sentence.', 'After lunch, we packed apples, cheese and crackers.'],
            ['\u2019  Apostrophe', 'Shows who owns something, or where letters are left out.', 'Sam\u2019s bike; don\u2019t = do not'],
            ['\u201c \u201d  Quotation marks', 'Show the exact words someone said.', '\u201cLet\u2019s go,\u201d said Mia.'],
            [':  Colon', 'Introduces a list or an explanation.', 'Bring three things: a pencil, a ruler and an eraser.'],
            [';  Semicolon', 'Joins two closely linked sentences.', 'It rained all day; the game was cancelled.'],
            ['-  Hyphen', 'Joins words that work as one.', 'well-known, twenty-one'],
            ['\u2014  Dash', 'Marks a sudden break or adds emphasis.', 'I opened the box \u2014 it was empty!'],
            ['( )  Parentheses', 'Add extra information.', 'The CN Tower (553 m tall) is in Toronto.'],
            ['\u2026  Ellipsis', 'Shows words left out, or a pause.', 'Well \u2026 maybe.']] },
          { h: 'Capital letters', items: [
            ['First word', 'Every sentence starts with a capital.', 'My dog is brown.'],
            ['The word I', 'Always a capital.', 'Ali and I swam.'],
            ['Names', 'People, pets and titles before a name.', 'Maya, Rex, Dr. Lee'],
            ['Places', 'Cities, provinces, lakes and streets.', 'Halifax, Nunavut, Lake Louise'],
            ['Days, months, holidays', 'But not the seasons.', 'Monday, June, Canada Day (summer)'],
            ['Languages and peoples', 'Languages, nationalities and nations.', 'French, Canadian, Cree'],
            ['Titles', 'The first word and the main words of a title.', 'The Wind in the Willows']] }] },
        devices: { title: 'Literary devices and rhetorical appeals', sub: 'Each one with a one-line example', secs: [
          { h: 'Literary devices', items: [
            ['Simile', 'Compares two things using like or as.', 'Her hands were as cold as ice.'],
            ['Metaphor', 'Says one thing is another.', 'The classroom was a zoo.'],
            ['Personification', 'Gives human qualities to a thing.', 'The wind whispered through the trees.'],
            ['Hyperbole', 'A huge exaggeration.', 'I have told you a million times.'],
            ['Alliteration', 'Repeats the first sound of nearby words.', 'Silly snakes slide south.'],
            ['Onomatopoeia', 'A word that sounds like what it means.', 'buzz, crash, sizzle'],
            ['Imagery', 'Words that appeal to the senses.', 'The warm bread smelled of butter and honey.'],
            ['Foreshadowing', 'A hint of what will happen later.', 'Dark clouds gathered as they set out.'],
            ['Flashback', 'A scene from an earlier time.', 'She remembered her first day of school.'],
            ['Irony', 'The opposite of what is expected.', 'The fire station burned down.'],
            ['Symbol', 'An object that stands for an idea.', 'A dove stands for peace.'],
            ['Mood', 'The feeling the reader gets.', 'A tense, creepy mood in a ghost story.'],
            ['Tone', 'The writer\u2019s attitude to the subject.', 'serious, playful, angry, hopeful'],
            ['Point of view', 'Who tells the story.', 'first person (I), third person (she, they)'],
            ['Theme', 'The big message or lesson.', 'Friendship matters more than winning.'],
            ['Conflict', 'The struggle the story turns on.', 'person against nature, against self']] },
          { h: 'Rhetorical appeals', items: [
            ['Ethos', 'Trust in the speaker.', 'As a nurse for 20 years, I know rest matters.'],
            ['Pathos', 'An appeal to feelings.', 'Imagine a lost puppy alone in the cold.'],
            ['Logos', 'An appeal to facts and reason.', 'The bus takes 20 minutes and walking takes 40, so take the bus.']] }] },
        pron: { title: 'Pronunciation guide', sub: 'Syllables, stress and a simple respelling key', secs: [
          { h: 'Syllables', items: [
            ['A syllable', 'A beat with one vowel sound. Clap it out.', 'but\u00b7ter\u00b7fly = 3 syllables'],
            ['Splitting words', 'Dictionaries split words between syllables with a dot or a hyphen.', 'ba\u00b7by, rab\u00b7bit, ti\u00b7ger'],
            ['Silent letters', 'Some letters make no sound.', 'knee, write, lamb, castle']] },
          { h: 'Stress', items: [
            ['The stressed syllable', 'Said a little louder and longer. Dictionaries put a mark like \' before it, or print it in bold.', 'ba\'nan\u00b7a'],
            ['In respelling', 'The stressed syllable is written in capitals.', 'banana = buh-NAN-uh'],
            ['Stress can change a word', 'Nouns often stress the first syllable, verbs the second.', 'a PREZ-ent (gift), to pree-ZENT (show)']] },
          { cols: 4, h: 'Respelling key (sound, as in, example)', items: [
            ['AY', 'as in day', 'cake = KAYK'], ['EE', 'as in see', 'team = TEEM'], ['EYE, Y', 'as in my', 'kite = KYT'], ['OH', 'as in go', 'boat = BOHT'],
            ['OO', 'as in moon', 'rule = ROOL'], ['YOO', 'as in cube', 'music = MYOO-zik'], ['AH', 'as in father', 'calm = KAHM'], ['AW', 'as in saw', 'talk = TAWK'],
            ['OW', 'as in cow', 'loud = LOWD'], ['OY', 'as in boy', 'coin = KOYN'], ['A', 'as in cat', 'laugh = LAF'], ['EH', 'as in bed', 'said = SEHD'],
            ['IH', 'as in sit', 'busy = BIH-zee'], ['O', 'as in hot', 'box = BOKS'], ['UH', 'as in cup', 'love = LUHV'], ['UU', 'as in book', 'put = PUUT'],
            ['UR', 'as in her', 'bird = BURD'], ['AIR', 'as in hair', 'bear = BAIR'], ['EER', 'as in ear', 'here = HEER'], ['ZH', 'as in vision', 'measure = MEZH-ur'],
            ['TH', 'as in thin', 'thumb = THUM'], ['DH', 'as in this', 'then = DHEN'], ['NG', 'as in ring', 'sing = SING'], ['KS', 'as in box', 'tax = TAKS']] }] }
      };
      const HF_TITLE = 'High-frequency words';
      // i18n-skip-end
      const WORD_TITLE = 'My word mat';

      // cards in rows under section bars, set as large as the page allows
      // free: the words are already in the sheet's own language (the French and Spanish mats), so none is looked up
      function refCards(g, P, A, secs, free) {
        const ft = free ? fitFree : fit;
        const gap = 2.2, land = A.w > A.h;
        const colsOf = sec => sec.cols ? (land ? sec.cols + 2 : sec.cols) : (land ? 3 : 2);
        const cardH = (it, cw, s) => { const ts = 3 * s; return 1.6 * s + 3.9 * s + (nLines(g, it[1], cw - 4, ts) + nLines(g, it[2], cw - 4, ts)) * ts * 1.32 + 1.8 * s; };
        const rowsOf = s => { const out = []; secs.forEach(sec => { const cols = colsOf(sec), cw = (A.w - gap * (cols - 1)) / cols; out.push({ head: sec.h, h: 6.5 * s, c: sec.c });
          for (let i = 0; i < sec.items.length; i += cols) { const its = sec.items.slice(i, i + cols), w2 = its.length < cols ? (A.w - gap * (its.length - 1)) / its.length : cw; out.push({ its, cw: w2, h: Math.max(...its.map(it => cardH(it, w2, s))), c: sec.c }); } }); return out; };
        const total = rows => rows.reduce((t, r) => t + r.h + gap, -gap);
        let s = 1.6, rows = rowsOf(s);
        while (s > 0.42 && total(rows) > A.h) { s -= 0.04; rows = rowsOf(s); }
        const cards = rows.filter(r => r.its), extra = Math.max(0, A.h - total(rows)) / Math.max(1, cards.length);
        let y = A.y;
        rows.forEach(r => {
          if (!r.its) { g.rect(A.x, y, A.w, r.h, null, r.c); ft(g, r.head, A.x + 2.5, y + r.h * 0.7, A.w - 5, { size: 3.6 * s, bold: true, c: '#ffffff' }); y += r.h + gap; return; }
          const h = r.h + extra, ts = 3 * s;
          r.its.forEach((it, k) => {
            const x = A.x + k * (r.cw + gap);
            g.rect(x, y, r.cw, h, { c: r.c, w: 0.3 }, tint(r.c, 0.94));
            let yy = y + 1.6 * s + 3.2 * s;
            ft(g, it[0], x + 2, yy, r.cw - 4, { size: 3.5 * s, bold: true, c: r.c });
            yy += 0.7 * s + ts * 1.32;
            yy = para(g, it[1], x + 2, yy, r.cw - 4, { size: ts, lh: ts * 1.32, c: P.textCol, free: !!free });
            para(g, it[2], x + 2, yy, r.cw - 4, { size: ts, lh: ts * 1.32, italic: true, c: '#555555', free: !!free });
          });
          y += h + gap;
        });
      }
      function phonics(g, P, A, PH) {
        PH = PH || PHON;
        const ft = PH === PHON ? fit : fitFree;
        const land = A.w > A.h, gap = 4, cw = (A.w - gap) / 2, hh = 7, sh = 5;
        [[PH.cons, PH.heads[0], COLS[0]], [PH.vow, PH.heads[1], COLS[3]]].forEach(([list, head, c], side) => {
          const x = A.x + side * (cw + gap), rh = (A.h - hh - sh) / 24, s = Math.min(3.8, rh * 0.5), w1 = cw * 0.27, w2 = cw * 0.5;
          g.rect(x, A.y, cw, hh, null, c); ft(g, head, x + cw / 2, A.y + 5, cw - 4, { size: 3.8, bold: true, align: 'center', c: '#ffffff' });
          PH.cols.forEach((t, k) => ft(g, t, x + [1.5, w1 + 1.5, w1 + w2 + 1.5][k], A.y + hh + 3.7, [w1, w2, cw - w1 - w2][k] - 3, { size: 2.6, italic: true, c: GREY }));
          list.forEach((r, i) => {
            const y = A.y + hh + sh + i * rh;
            if (i % 2 === 0) g.fillRect(x, y, cw, rh, tint(c, 0.94), 1);
            g.poly(roundPts(x + 1, y + rh * 0.12, w1 - 3, rh * 0.76, Math.min(2, rh * 0.3)), { c, w: 0.3 }, true, '#ffffff');
            ft(g, r[0], x + 1 + (w1 - 3) / 2, y + rh * 0.5 + s * 0.35, w1 - 5, { size: s, bold: true, align: 'center', c });
            ft(g, r[1], x + w1 + 1.5, y + rh * 0.5 + s * 0.35, w2 - 3, { size: s, c: P.textCol });
            ft(g, r[2], x + w1 + w2 + 1.5, y + rh * 0.5 + s * 0.35, cw - w1 - w2 - 3, { size: s, italic: true, c: P.textCol });
          });
          g.rect(x, A.y, cw, hh + sh + list.length * rh, { c, w: 0.35 });
        });
      }
      const LETTERS = () => { const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''); if (I18N.cur === 'es') L.splice(14, 0, '\u00d1'); return L; };
      function wordMat(g, P, A, hf) {
        const L = LETTERS(), land = A.w > A.h, cols = land ? 6 : 4, rows = Math.ceil(L.length / cols), gap = 1.6;
        const cw = (A.w - gap * (cols - 1)) / cols, ch = (A.h - gap * (rows - 1)) / rows;
        L.forEach((ch0, i) => {
          const x = A.x + (i % cols) * (cw + gap), y = A.y + Math.floor(i / cols) * (ch + gap), c = COLS[i % 6], tag = Math.min(8, ch * 0.3);
          g.rect(x, y, cw, ch, { c: ink(P), w: 0.3 });
          g.rect(x, y, tag * 1.5, tag, null, tint(c, 0.85));
          g.text(ch0 + ch0.toLowerCase(), x + tag * 0.75, y + tag * 0.75, { size: tag * 0.72, bold: true, align: 'center', c, free: true });
          let yy = y + tag + 0.5;
          if (hf) {
            const ws = HF.filter(w => w.charAt(0).toUpperCase() === ch0), wc = 3, s = Math.min(2.9, (cw - 2) / wc / 5.2, (ch - tag - 2) / (Math.ceil(ws.length / wc) * 1.35 + 0.4));
            ws.forEach((w, k) => fitFree(g, w, x + 1.5 + (k % wc) * (cw - 2) / wc, yy + s * 1.1 + Math.floor(k / wc) * s * 1.35, (cw - 3) / wc, { size: s, c: P.textCol }));
            yy += Math.ceil(ws.length / wc) * s * 1.35 + 0.5;
          }
          const lg = Math.max(5, Math.min(7, ch / 4));
          writeLines(g, P, x + 1.5, yy - lg + 4.5, cw - 3, y + ch - yy + lg - 4.5, lg);
        });
        const left = L.length % cols;
        if (left) { const x = A.x + left * (cw + gap), y = A.y + (rows - 1) * (ch + gap); lbox(g, P, x, y, A.x + A.w - x, ch, 'More words', null, { size: Math.min(3.6, ch * 0.12), gap: Math.max(5, Math.min(7, ch / 4)) }); }
      }
      defTemplate(440, 'desk-mats', 'Desk reference mats', SPELL,
        'Mats to keep on a desk: a word mat with a box for each letter (and, if you like, about 100 common English words), a phonics code chart of the 44 or so sounds of English with their spellings, a grammar mat, punctuation and capitals, literary devices with ethos, pathos and logos, and a pronunciation guide with syllables, stress and a respelling key. The English mats always print in English; the blank word mat prints in the app’s language.',
        [pSel('mat', 'Mat', 'word', [['word', 'Word mat (a box for each letter)'], ['phonics', 'Phonics code chart (English)'], ['grammar', 'Grammar (English)'], ['punct', 'Punctuation and capitals (English)'],
          ['devices', 'Literary devices and rhetorical appeals (English)'], ['pron', 'Pronunciation guide (English)']]),
        Object.assign(pBool('hfWords', 'Word mat: about 100 common English words in the boxes', false), { on: P => P.mat === 'word' }),
        pBool('nameLine', 'Name and date line', false), PRINT_TIPS.param()],
        (g, P, A) => {
          A = PRINT_TIPS.reserve(g, P, A, 'mat');
          if (P.mat === 'word') {
            const B = top(g, P, A, P.hfWords ? HF_TITLE : WORD_TITLE);
            wordMat(g, P, B, P.hfWords);
            return 'A word mat: a box for each letter.';
          }
          const sheet = P.mat === 'phonics' ? PHON : REF[P.mat] || REF.grammar;
          let B = top(g, P, A, sheet.title);
          fit(g, sheet.sub, B.x + B.w / 2, B.y + 1.5, B.w, { size: 3, italic: true, align: 'center', c: GREY });
          B = { x: B.x, y: B.y + 4.5, w: B.w, h: B.h - 4.5 };
          if (P.mat === 'phonics') phonics(g, P, B);
          else refCards(g, P, B, sheet.secs.map((s, k) => Object.assign({ c: COLS[k % COLS.length] }, s)));
          return 'An English reference mat.';
        }, { langOf: P => (P.mat === 'word' && !P.hfWords ? null : 'en') });

      /* ======================================================================
         456, 457 Desk reference mats in French and in Spanish (V7, Dave, 17 December 2026: "Yes, French and Spanish").
         Written for each language, not translated from the English mats: the sounds and spellings of French or
         Spanish, its grammar as taught in Quebec or Latin America, its punctuation and capitals, its figures of
         speech, and its syllables and stress. The sheets draw in their own language whatever the app's language.
         ====================================================================== */
      // i18n-skip-start
      const NB = '\u00a0';
      const MATS = {
        fr: {
          phonics: {
            title: 'Les sons et leurs graphies', sub: 'Chaque son, ses façons de l’écrire et un exemple',
            heads: ['Les consonnes', 'Les voyelles'], cols: ['Son', 'Graphies', 'Exemple'],
            cons: [['p', 'p, pp', 'papa'], ['b', 'b, bb', 'bébé'], ['t', 't, tt, th', 'tortue'], ['d', 'd, dd', 'dé'], ['k', 'c, k, qu, ck, ch', 'coq'],
              ['g', 'g, gu, gg', 'guitare'], ['f', 'f, ff, ph', 'photo'], ['v', 'v, w', 'vélo'], ['s', 's, ss, c, ç, sc, t', 'garçon'], ['z', 's (entre deux voyelles), z', 'maison'],
              ['ch', 'ch, sh', 'chat'], ['j', 'j, g, ge', 'girafe'], ['m', 'm, mm', 'maman'], ['n', 'n, nn', 'nez'], ['gn', 'gn', 'montagne'], ['l', 'l, ll', 'lune'],
              ['r', 'r, rr', 'robot'], ['ill', 'ill, y, i', 'fille'], ['ks, gz', 'x', 'taxi']],
            vow: [['a', 'a, à, â', 'ami'], ['é', 'é, er, ez, et', 'été'], ['è', 'è, ê, ai, ei, e', 'mère'], ['i', 'i, î, y', 'lit'], ['o', 'o, ô, au, eau', 'bateau'],
              ['ou', 'ou, où, oû', 'loup'], ['u', 'u, û', 'jus'], ['eu', 'eu, œu', 'feu'], ['e', 'e', 'cheval'], ['an', 'an, am, en, em', 'enfant'], ['on', 'on, om', 'bonbon'],
              ['in', 'in, im, ain, ein, un', 'lapin'], ['oi', 'oi, oy', 'roi'], ['oin', 'oin', 'loin'], ['ui', 'ui', 'huit'], ['eil, ail', 'eil, eille, ail, aille', 'soleil'],
              ['euil, ouil', 'euil, euille, ouil, ouille', 'grenouille']]
          },
          grammar: { title: 'Ma fiche de grammaire', sub: 'Les classes de mots, la phrase de base et les types de phrases', secs: [
            { h: 'Les classes de mots', items: [
              ['Nom', 'Désigne une personne, un animal, une chose, un lieu ou une idée.', 'fille, Gatineau, crayon, courage'],
              ['Déterminant', 'Se place devant le nom et en montre le genre et le nombre.', 'le, la, les, un, une, des, ce, mon'],
              ['Adjectif', 'Précise le nom et s’accorde avec lui.', 'grand, petite, rouges, heureuses'],
              ['Pronom', 'Remplace un nom ou un groupe du nom.', 'je, tu, il, elle, nous, vous, ils, elles'],
              ['Verbe', 'Exprime une action ou un état. Il se conjugue.', 'courir, penser, être, devenir'],
              ['Adverbe', 'Précise un verbe, un adjectif ou un autre adverbe. Il est invariable.', 'vite, demain, ici, très'],
              ['Préposition', 'Relie un mot à un groupe de mots. Elle est invariable.', 'à, de, dans, sur, avec, pour'],
              ['Conjonction', 'Joint des mots ou des phrases. Elle est invariable.', 'et, mais, ou, car, parce que'],
              ['Interjection', 'Exprime une émotion forte.', 'Oh' + NB + '! Ouf' + NB + '! Bravo' + NB + '!']] },
            { h: 'La phrase de base', items: [
              ['Sujet', 'De qui ou de quoi on parle. On peut le remplacer par il, elle, ils ou elles.', 'La petite grenouille | saute dans l’étang.'],
              ['Prédicat', 'Ce qu’on dit du sujet. Il contient le verbe.', 'La petite grenouille | saute dans l’étang.'],
              ['Complément de phrase', 'Dit où, quand ou pourquoi. On peut le déplacer ou l’effacer.', 'Ce matin, | la grenouille saute.']] },
            { h: 'Les types de phrases', items: [
              ['Déclarative', 'Donne une information. Elle se termine par un point.', 'Les érables poussent au Canada.'],
              ['Interrogative', 'Pose une question. Elle se termine par un point d’interrogation.', 'Où est ma tuque' + NB + '?'],
              ['Impérative', 'Donne un ordre ou un conseil. Point ou point d’exclamation.', 'Ferme la porte, s’il te plaît.'],
              ['Exclamative', 'Exprime une émotion forte. Elle se termine par un point d’exclamation.', 'Quelle belle partie' + NB + '!']] }] },
          punct: { title: 'La ponctuation et les majuscules', sub: 'Chaque signe, sa règle et un exemple', secs: [
            { h: 'La ponctuation', items: [
              ['.  Point', 'Termine une phrase déclarative ou impérative.', 'Nous sommes rentrés à pied.'],
              ['?  Point d’interrogation', 'Termine une question.', 'Es-tu prêt' + NB + '?'],
              ['!  Point d’exclamation', 'Exprime une émotion forte.', 'Attention' + NB + '!'],
              [',  Virgule', 'Sépare les éléments d’une énumération et détache le complément de phrase placé au début.', 'Au dîner, nous avons mangé des pommes, du fromage et des biscuits.'],
              ['’  Apostrophe', 'Remplace une voyelle effacée devant une voyelle ou un h muet.', 'l’arbre, j’aime, l’hiver'],
              ['« »  Guillemets', 'Encadrent les paroles exactes de quelqu’un.', '«' + NB + 'On y va' + NB + '!' + NB + '» dit Mia.'],
              ['—  Tiret', 'Montre qu’une autre personne parle dans un dialogue.', '— Bonjour' + NB + '! — Salut' + NB + '!'],
              [':  Deux-points', 'Annoncent une énumération, une explication ou des paroles.', 'Apporte trois choses' + NB + ': un crayon, une règle et une gomme.'],
              [';  Point-virgule', 'Sépare deux phrases étroitement liées.', 'Il a plu toute la journée' + NB + '; la partie est annulée.'],
              ['-  Trait d’union', 'Relie des mots, ou le verbe et le pronom dans une question.', 'arc-en-ciel, vingt-deux, viens-tu' + NB + '?'],
              ['( )  Parenthèses', 'Ajoutent une information.', 'La tour CN (553' + NB + 'm) est à Toronto.'],
              ['…  Points de suspension', 'Montrent une phrase inachevée ou une pause.', 'Eh bien… peut-être.']] },
            { h: 'Les majuscules', items: [
              ['Début de phrase', 'Chaque phrase commence par une majuscule.', 'Mon chien est brun.'],
              ['Noms de personnes et d’animaux', 'Prénoms, noms de famille et noms d’animaux.', 'Maya, Rex, M.' + NB + 'Tremblay'],
              ['Noms de lieux', 'Villes, provinces, pays, lacs et rues.', 'Québec, Nunavut, le lac Louise'],
              ['Fêtes', 'Le nom d’une fête prend la majuscule.', 'la fête du Canada, Noël'],
              ['Pas de majuscule', 'Les jours, les mois, les saisons et les langues.', 'lundi, juin, l’été, le français'],
              ['Peuples', 'Le nom d’un peuple, mais pas l’adjectif.', 'les Canadiens, les Cris' + NB + '; un livre canadien'],
              ['Titres', 'Le premier mot du titre d’une œuvre.', 'Le Petit Prince']] }] },
          devices: { title: 'Les figures de style et la persuasion', sub: 'Chacune avec un exemple', secs: [
            { h: 'Les figures de style', items: [
              ['Comparaison', 'Rapproche deux choses avec un mot comme «' + NB + 'comme' + NB + '».', 'Ses mains étaient froides comme la glace.'],
              ['Métaphore', 'Rapproche deux choses sans mot de comparaison.', 'La classe était un zoo.'],
              ['Personnification', 'Donne des traits humains à une chose ou à un animal.', 'Le vent chuchotait dans les arbres.'],
              ['Hyperbole', 'Une exagération.', 'Je te l’ai dit mille fois' + NB + '!'],
              ['Allitération', 'Répète un même son de consonne.', 'Six souris sautent sur le sofa.'],
              ['Onomatopée', 'Un mot qui imite un bruit.', 'boum, crac, miaou'],
              ['Énumération', 'Une suite de mots ou d’idées.', 'Il y avait des pommes, des poires, des prunes…'],
              ['Répétition', 'Reprend un mot pour insister.', 'Il marche, marche, marche sans s’arrêter.'],
              ['Antithèse', 'Oppose deux idées.', 'Dehors il fait froid, dedans il fait chaud.'],
              ['Litote', 'Dit moins pour faire entendre plus.', 'Ce n’est pas mauvais' + NB + '! (C’est très bon.)'],
              ['Ironie', 'Dit le contraire de ce qu’on pense.', 'Quel beau temps' + NB + '! (sous la pluie)'],
              ['Symbole', 'Un objet représente une idée.', 'La colombe représente la paix.'],
              ['Retour en arrière', 'Raconte un moment du passé.', 'Elle se rappela sa première journée d’école.'],
              ['Narrateur', 'Celui qui raconte l’histoire.', 'participant (je), témoin (il, elle)'],
              ['Thème', 'Le grand message du texte.', 'L’amitié compte plus que la victoire.'],
              ['Ton', 'L’attitude de l’auteur.', 'sérieux, humoristique, triste, plein d’espoir']] },
            { h: 'Pour convaincre', items: [
              ['Crédibilité (ethos)', 'On fait confiance à celui qui parle.', 'Infirmière depuis 20 ans, je sais que le repos compte.'],
              ['Émotion (pathos)', 'On touche les sentiments.', 'Imagine un chiot perdu, seul dans le froid.'],
              ['Raison (logos)', 'On s’appuie sur des faits.', 'L’autobus prend 20 minutes et la marche 40' + NB + ': prends l’autobus.']] }] },
          pron: { title: 'Les syllabes et la prononciation', sub: 'Les syllabes, les accents et les liens entre les mots', secs: [
            { h: 'Les syllabes', items: [
              ['La syllabe', 'Un groupe de sons dits d’un seul coup de voix. Frappe dans tes mains.', 'pa·pil·lon = 3 syllabes'],
              ['À l’écrit et à l’oral', 'À l’écrit, le e final forme une syllabe. À l’oral, souvent non.', 'é·co·le (3 à l’écrit, 2 à l’oral)'],
              ['Couper un mot', 'On coupe entre deux consonnes.', 'pom·me, gar·çon, bal·lon']] },
            { h: 'Les accents et les signes', items: [
              ['é  accent aigu', 'Se prononce [é].', 'été, bébé'],
              ['è  accent grave', 'Se prononce [è]. Sur a et u, il distingue deux mots.', 'mère, à (a), où (ou)'],
              ['ê  accent circonflexe', 'Souvent la trace d’un s disparu.', 'forêt, fête, hôpital'],
              ['ç  cédille', 'Le c se prononce [s] devant a, o et u.', 'garçon, reçu, ça'],
              ['ë ï  tréma', 'On prononce les deux voyelles séparément.', 'Noël, maïs']] },
            { h: 'Les liens entre les mots', items: [
              ['La liaison', 'Une consonne muette se prononce devant une voyelle.', 'les amis [lé-za-mi]'],
              ['L’élision', 'Une voyelle est remplacée par une apostrophe.', 'le arbre → l’arbre'],
              ['Les lettres muettes', 'Elles s’écrivent mais ne se prononcent pas.', 'petit, grand, ils mangent'],
              ['Le h', 'Le h ne se prononce jamais. Devant un h muet, on fait l’élision.', 'l’hiver, mais le hibou']] }] }
        },
        es: {
          phonics: {
            title: 'Los sonidos y sus letras', sub: 'Cada sonido, cómo se escribe y un ejemplo',
            heads: ['Consonantes', 'Vocales y diptongos'], cols: ['Sonido', 'Se escribe', 'Ejemplo'],
            cons: [['p', 'p', 'pato'], ['b', 'b, v', 'vaca'], ['t', 't', 'taza'], ['d', 'd', 'dedo'], ['k', 'c (ca, co, cu), qu (que, qui), k', 'queso'],
              ['g', 'g (ga, go, gu), gu (gue, gui)', 'guitarra'], ['gü', 'gü (güe, güi)', 'pingüino'], ['f', 'f', 'foca'], ['s', 's, z, c (ce, ci), x', 'cielo'], ['j', 'j, g (ge, gi)', 'jirafa'],
              ['ch', 'ch', 'chocolate'], ['y', 'y, ll', 'llave'], ['m', 'm', 'mano'], ['n', 'n', 'nube'], ['ñ', 'ñ', 'niño'], ['l', 'l', 'luna'],
              ['r suave', 'r (entre vocales)', 'pera'], ['rr fuerte', 'rr, r (al inicio)', 'perro'], ['ks', 'x', 'taxi'], ['h', 'h: no suena', 'helado']],
            vow: [['a', 'a', 'árbol'], ['e', 'e', 'elefante'], ['i', 'i, y (al final)', 'isla'], ['o', 'o', 'oso'], ['u', 'u', 'uva'],
              ['ai', 'ai, ay', 'aire'], ['ei', 'ei, ey', 'rey'], ['oi', 'oi, oy', 'hoy'], ['au', 'au', 'auto'], ['eu', 'eu', 'Europa'],
              ['ia', 'ia', 'piano'], ['ie', 'ie', 'tierra'], ['io', 'io', 'radio'], ['ua', 'ua', 'agua'], ['ue', 'ue', 'huevo'], ['ui', 'ui, uy', 'muy']]
          },
          grammar: { title: 'Mi ficha de gramática', sub: 'Las clases de palabras, la oración y sus clases', secs: [
            { h: 'Las clases de palabras', items: [
              ['Sustantivo', 'Nombra personas, animales, cosas, lugares o ideas.', 'niña, Lima, lápiz, valentía'],
              ['Artículo', 'Va antes del sustantivo y señala su género y número.', 'el, la, los, las, un, una'],
              ['Adjetivo', 'Describe al sustantivo y concuerda con él.', 'alto, pequeña, rojos, felices'],
              ['Pronombre', 'Toma el lugar del sustantivo.', 'yo, tú, él, ella, nosotros, ellos'],
              ['Verbo', 'Expresa una acción o un estado. Se conjuga.', 'correr, pensar, ser, estar'],
              ['Adverbio', 'Dice cómo, cuándo, dónde o cuánto.', 'rápido, mañana, aquí, muy'],
              ['Preposición', 'Une palabras, a menudo de lugar o de tiempo.', 'a, con, de, en, entre, para'],
              ['Conjunción', 'Une palabras u oraciones.', 'y, o, pero, porque'],
              ['Interjección', 'Expresa una emoción fuerte.', '¡Ay! ¡Uy! ¡Bravo!']] },
            { h: 'Las partes de la oración', items: [
              ['Sujeto', 'De quién o de qué se habla.', 'La ranita | saltó al estanque.'],
              ['Predicado', 'Lo que se dice del sujeto. Lleva el verbo.', 'La ranita | saltó al estanque.']] },
            { h: 'Las clases de oraciones', items: [
              ['Enunciativa', 'Informa algo. Termina en punto.', 'Los arces crecen en Canadá.'],
              ['Interrogativa', 'Pregunta algo. Va entre ¿ y ?', '¿Dónde está mi gorro?'],
              ['Exhortativa', 'Pide u ordena algo.', 'Cierra la puerta, por favor.'],
              ['Exclamativa', 'Expresa una emoción. Va entre ¡ y !', '¡Qué buen partido!']] }] },
          punct: { title: 'La puntuación y las mayúsculas', sub: 'Cada signo, su regla y un ejemplo', secs: [
            { h: 'La puntuación', items: [
              ['.  Punto', 'Termina una oración.', 'Caminamos a casa.'],
              ['¿ ?  Signos de interrogación', 'Abren y cierran una pregunta.', '¿Estás listo?'],
              ['¡ !  Signos de exclamación', 'Abren y cierran una emoción fuerte.', '¡Cuidado!'],
              [',  Coma', 'Separa los elementos de una lista y las palabras al inicio de la oración.', 'Después del almuerzo, comimos manzanas, queso y galletas.'],
              [':  Dos puntos', 'Anuncian una lista o una explicación.', 'Trae tres cosas: un lápiz, una regla y una goma.'],
              [';  Punto y coma', 'Une dos oraciones muy relacionadas.', 'Llovió todo el día; se canceló el partido.'],
              ['« »  “ ”  Comillas', 'Marcan las palabras exactas de alguien.', 'Mía dijo: «Ya nos vamos».'],
              ['—  Raya', 'Marca quién habla en un diálogo.', '—Hola —dijo Mía.'],
              ['-  Guion', 'Une dos palabras o parte una palabra al final de la línea.', 'franco-canadiense'],
              ['( )  Paréntesis', 'Añaden información.', 'La Torre CN (553' + NB + 'm) está en Toronto.'],
              ['…  Puntos suspensivos', 'Muestran una pausa o algo sin terminar.', 'Bueno… tal vez.'],
              ['´  Tilde', 'Marca la sílaba fuerte cuando la regla lo pide.', 'canción, árbol, médico']] },
            { h: 'Las mayúsculas', items: [
              ['Al inicio', 'Toda oración empieza con mayúscula.', 'Mi perro es café.'],
              ['Después de punto', 'Después de un punto va mayúscula.', 'Llegué. Luego comí.'],
              ['Nombres propios', 'Personas, mascotas y lugares.', 'Ana, Toby, Bogotá, Canadá'],
              ['Fiestas', 'Los nombres de las fiestas.', 'Navidad, Día de Canadá'],
              ['Sin mayúscula', 'Días, meses, estaciones, idiomas y nacionalidades.', 'lunes, junio, verano, español, mexicano'],
              ['Títulos', 'Solo la primera palabra del título de una obra.', 'El principito']] }] },
          devices: { title: 'Las figuras literarias y la persuasión', sub: 'Cada una con un ejemplo', secs: [
            { h: 'Figuras literarias', items: [
              ['Símil', 'Compara dos cosas con «como».', 'Sus manos estaban frías como el hielo.'],
              ['Metáfora', 'Dice que una cosa es otra.', 'El salón era un zoológico.'],
              ['Personificación', 'Da rasgos humanos a una cosa.', 'El viento susurraba entre los árboles.'],
              ['Hipérbole', 'Una gran exageración.', '¡Te lo he dicho un millón de veces!'],
              ['Aliteración', 'Repite un mismo sonido.', 'Tres tristes tigres tragaban trigo.'],
              ['Onomatopeya', 'Una palabra que imita un sonido.', 'pum, crac, miau'],
              ['Imagen sensorial', 'Palabras que llegan a los sentidos.', 'El pan tibio olía a mantequilla y miel.'],
              ['Anáfora', 'Repite una palabra al inicio de varias frases.', 'Te espero en la casa, te espero en la plaza.'],
              ['Antítesis', 'Opone dos ideas.', 'Afuera hace frío, adentro hace calor.'],
              ['Ironía', 'Dice lo contrario de lo que piensa.', '¡Qué buen día! (bajo la lluvia)'],
              ['Símbolo', 'Un objeto representa una idea.', 'La paloma representa la paz.'],
              ['Anticipación', 'Una pista de lo que pasará.', 'Unas nubes negras aparecieron al salir.'],
              ['Retrospección', 'Una escena de un tiempo anterior.', 'Recordó su primer día de escuela.'],
              ['Narrador', 'Quien cuenta la historia.', 'en primera persona (yo), en tercera (ella, ellos)'],
              ['Tema', 'El gran mensaje del texto.', 'La amistad vale más que ganar.'],
              ['Tono', 'La actitud del autor.', 'serio, divertido, triste, esperanzado']] },
            { h: 'Para convencer', items: [
              ['Ethos', 'Confianza en quien habla.', 'Soy enfermera desde hace 20 años: sé que el descanso importa.'],
              ['Pathos', 'Llega a los sentimientos.', 'Imagina un cachorro perdido, solo en el frío.'],
              ['Logos', 'Usa hechos y razones.', 'El autobús tarda 20 minutos y caminar 40: toma el autobús.']] }] },
          pron: { title: 'Las sílabas y la acentuación', sub: 'Sílabas, sílaba tónica y letras especiales', secs: [
            { h: 'Las sílabas', items: [
              ['La sílaba', 'Un golpe de voz. Da una palmada por cada una.', 'ma·ri·po·sa = 4 sílabas'],
              ['Separar sílabas', 'Una consonante entre dos vocales va con la segunda.', 'pe·rro, ca·sa, li·bro'],
              ['Diptongo e hiato', 'Un diptongo queda en una sílaba; un hiato se separa.', 'cie·lo, pa·ís']] },
            { h: 'La sílaba tónica', items: [
              ['Sílaba tónica', 'La que se dice con más fuerza.', 'ca·MI·sa'],
              ['Aguda', 'Fuerte en la última. Tilde si termina en n, s o vocal.', 'can·CIÓN, re·LOJ'],
              ['Llana', 'Fuerte en la penúltima. Tilde si no termina en n, s o vocal.', 'CA·sa, ÁR·bol'],
              ['Esdrújula', 'Fuerte en la antepenúltima. Siempre lleva tilde.', 'MÉ·di·co, PÁ·ja·ro'],
              ['Tilde diacrítica', 'Distingue palabras que se escriben igual.', 'tú / tu, él / el, sí / si']] },
            { h: 'Letras especiales', items: [
              ['h', 'No suena.', 'helado, ahora'],
              ['gue, gui', 'La u no suena; con diéresis (ü) sí suena.', 'guerra, pingüino'],
              ['ll, y', 'Casi siempre suenan igual.', 'llave, yo'],
              ['b, v', 'Suenan igual.', 'barco, vaca'],
              ['c, s, z', 'En Latinoamérica ce, ci, s y z suenan igual.', 'cielo, sol, zapato'],
              ['r, rr', 'La r es suave entre vocales; rr y la r inicial son fuertes.', 'pero, perro, rosa']] }] }
        }
      };
      const MAT_NAME = { fr: 'Fiches de référence pour le pupitre (français)', es: 'Fichas de referencia para el pupitre (español)' };
      // i18n-skip-end
      I18N.keep(Object.values(MAT_NAME));
      I18N.keep(Object.values(MATS).flatMap(L => Object.values(L).flatMap(m => [m.title, m.sub])));   // drawn in their own language
      const OPTS = {
        fr: [['phonics', 'Sounds and spellings (French)'], ['grammar', 'Grammar (French)'], ['punct', 'Punctuation and capitals (French)'], ['devices', 'Figures of speech and persuasion (French)'], ['pron', 'Syllables and pronunciation (French)']],
        es: [['phonics', 'Sounds and spellings (Spanish)'], ['grammar', 'Grammar (Spanish)'], ['punct', 'Punctuation and capitals (Spanish)'], ['devices', 'Literary devices and persuasion (Spanish)'], ['pron', 'Syllables and stress (Spanish)']]
      };
      [['fr', 456], ['es', 457]].forEach(([l, n]) => {
        const S = MATS[l];
        defTemplate(n, 'desk-mats-' + l, MAT_NAME[l], SPELL,
          l === 'fr'
            ? 'Desk mats written for French: the sounds of French and their spellings, a grammar mat (word classes, the basic sentence and the four sentence types, as taught in Quebec), punctuation and capitals with French spacing, figures of speech and ways to persuade, and syllables, accents, liaison and elision. A blank word mat too. They always print in French.'
            : 'Desk mats written for Spanish: the sounds of Spanish and their letters, a grammar mat (word classes, subject and predicate, the kinds of sentences), punctuation and capitals with the opening ¿ and ¡, literary devices and ways to persuade, and syllables, stress and the written accent. A blank word mat with Ñ too. They always print in Spanish.',
          [pSel('mat', 'Mat', 'phonics', OPTS[l].concat([['word', 'Word mat (a box for each letter)']])),
          pBool('nameLine', 'Name and date line', false), PRINT_TIPS.param()],
          (g, P, A) => {
            A = PRINT_TIPS.reserve(g, P, A, 'mat');
            if (P.mat === 'word') { const B = top(g, P, A, WORD_TITLE); wordMat(g, P, B, false); return 'A word mat: a box for each letter.'; }
            const sheet = S[P.mat] || S.phonics;
            let B = top(g, P, A, sheet.title);
            fit(g, sheet.sub, B.x + B.w / 2, B.y + 1.5, B.w, { size: 3, italic: true, align: 'center', c: GREY });
            B = { x: B.x, y: B.y + 4.5, w: B.w, h: B.h - 4.5 };
            if (sheet.cons) phonics(g, P, B, sheet);
            else refCards(g, P, B, sheet.secs.map((s, k) => Object.assign({ c: COLS[k % COLS.length] }, s)), true);
            return l === 'fr' ? 'A French reference mat.' : 'A Spanish reference mat.';
          }, { lang: l });
      });

      /* ======================================================================
         441 Sentence starters and discussion frames
         ====================================================================== */
      const STEMS = [
        ['Agreeing', ['I agree with ___ because…', 'I also think that…', 'That is true, and I would add…']],
        ['Disagreeing', ['I see it differently because…', 'I respectfully disagree with ___ because…', 'Have you thought about…?']],
        ['Adding on', ['I would like to add to what ___ said.', 'Another example is…', 'Building on that idea…']],
        ['Citing evidence', ['In the text, it says…', 'On page ___, the author writes…', 'This shows that…']],
        ['Asking', ['Can you explain what you mean by…?', 'Why do you think…?', 'What in the text makes you think so?']],
        ['Explaining', ['I think ___ because…', 'For example…', 'In other words…']]
      ];
      function stemCell(g, P, x, y, w, h, grp, c, max) {
        const hh = Math.min(7, h * 0.2);
        g.rect(x, y, w, h, { c, w: 0.35 }, tint(c, 0.95));
        g.rect(x, y, w, hh, null, c);
        fit(g, grp[0], x + w / 2, y + hh * 0.72, w - 3, { size: hh * 0.55, bold: true, align: 'center', c: '#ffffff' });
        const items = grp[1].map(t => '• ' + t), iw = w - 4, s = fitSize(g, items, iw, h - hh - 3, max, 1.6, 0.5);
        let yy = y + hh + 1.5 + s;
        items.forEach(t => { yy = para(g, t, x + 2, yy, iw, { size: s, lh: s * 1.38, c: P.textCol }) + s * 0.5; });
      }
      defTemplate(441, 'sentence-starters', 'Sentence starters and discussion frames', ORG,
        'Stems for agreeing, disagreeing, adding on, citing evidence, asking and explaining, as desk strips to cut apart or as one full sheet for a binder or the wall.',
        [pSel('ssLayout', 'Layout', 'strips', [['strips', 'Desk strips'], ['sheet', 'Full sheet']]), Object.assign(pSel('ssPer', 'Strips per page', '3', [['2', '2'], ['3', '3']]), { on: P => P.ssLayout === 'strips' }),
          pText('ssTitle', 'Title', 'Talk like a thinker'), CUT, PRINT_TIPS.param()],
        (g, P, A) => {
          A = PRINT_TIPS.reserve(g, P, A, 'mat');
          const strips = P.ssLayout === 'strips', per = strips ? +P.ssPer : 1;
          const cells = strips ? cutGrid(g, P, A, 1, per, 6) : [A];
          cells.forEach(C => {
            let y = C.y;
            if (P.ssTitle) { const ts = Math.min(strips ? 4.2 : 6, C.h * 0.08); fit(g, P.ssTitle, C.x + C.w / 2, y + ts * 1.1, C.w, { size: ts, bold: true, align: 'center', c: P.textCol }); y += ts * 1.6; }
            const B = { x: C.x, y, w: C.w, h: C.y + C.h - y }, wide = B.w / B.h > 2.6, cols = wide ? 6 : (B.w > B.h ? 3 : 2), rows = Math.ceil(6 / cols), gap = 2;
            const cw = (B.w - gap * (cols - 1)) / cols, ch = (B.h - gap * (rows - 1)) / rows;
            STEMS.forEach((grp, k) => stemCell(g, P, B.x + (k % cols) * (cw + gap), B.y + Math.floor(k / cols) * (ch + gap), cw, ch, grp, COLS[k], strips ? 4.2 : 6));
          });
          return strips ? 'Desk strips to cut apart.' : 'One full sheet.';
        }, { page: { orient: 'landscape' } });

      /* ======================================================================
         442 Editing and revision checklists
         ====================================================================== */
      const ED = {
        k2: [['cap', 'I start with a capital letter.'], ['space', 'I leave spaces between words.'], ['stop', 'I end with . ? or !'], ['spell', 'I spell the words I know.'],
          ['read', 'I read it again. Does it make sense?'], ['pic', 'My picture matches my words.']],
        g36: [['Capitals', ['Every sentence starts with a capital letter.', 'Names and the word “I” have capitals.']],
          ['Punctuation', ['Every sentence ends with . ? or !', 'Commas separate items in a list.', 'Words people say are in quotation marks.']],
          ['Spelling', ['I checked words I was not sure of.']],
          ['Revising', ['My beginning makes the reader want to read on.', 'My ideas are in an order that makes sense.', 'I used strong verbs and describing words.', 'I added details or examples.', 'I took out parts that do not fit.', 'My ending wraps things up.']]],
        g712: [['Revising', ['My thesis or main idea is clear.', 'Each paragraph has one focus and a topic sentence.', 'Each point is backed by evidence that I explain.', 'Transitions link my ideas and paragraphs.',
          'My word choice is precise and fits my audience.', 'My sentences vary in length and structure.', 'My conclusion goes beyond repeating the thesis.']],
          ['Editing', ['No run-on sentences or fragments.', 'Subjects and verbs agree, and the verb tense is consistent.', 'Each pronoun clearly refers to a noun.', 'Commas, semicolons and apostrophes are used correctly.',
            'Quotations are introduced, explained and cited.', 'Homophones checked (their, there, they’re; its, it’s).', 'Format and citations follow the assignment.']]]
      };
      function edIcon(g, P, kind, cx, cy, s) {
        const c = ink(P), o = { c, w: 0.35 };
        if (kind === 'cap') g.text('A', cx, cy + s * 0.35, { size: s * 1.2, bold: true, align: 'center', c, free: true });
        else if (kind === 'space') { g.line(cx - s * 0.85, cy + s * 0.25, cx - s * 0.2, cy + s * 0.25, { c, w: 0.6 }); g.line(cx + s * 0.2, cy + s * 0.25, cx + s * 0.85, cy + s * 0.25, { c, w: 0.6 }); g.circle(cx, cy - s * 0.15, s * 0.14, null, '#c0392b'); }
        else if (kind === 'stop') g.text('. ? !', cx, cy + s * 0.3, { size: s * 0.95, bold: true, align: 'center', c, free: true });
        else if (kind === 'spell') { g.text('abc', cx - s * 0.15, cy + s * 0.25, { size: s * 0.75, bold: true, align: 'center', c, free: true }); M.tick(g, cx + s * 0.65, cy - s * 0.2, s * 0.55, '#1e8449'); }
        else if (kind === 'read') { g.ellipse(cx, cy, s * 0.75, s * 0.42, 0, o); g.circle(cx, cy, s * 0.24, null, c); }
        else { g.rect(cx - s * 0.75, cy - s * 0.55, s * 1.5, s * 1.1, o); g.circle(cx + s * 0.4, cy - s * 0.25, s * 0.15, null, '#d4ac0d'); g.poly([[cx - s * 0.75, cy + s * 0.55], [cx - s * 0.2, cy - s * 0.1], [cx + s * 0.25, cy + s * 0.55]], o, false); }
      }
      function edPiece(g, P, C) {
        const band = P.edBand, peer = P.edKind === 'peer', checks = peer ? ['Me', 'Partner'] : ['Me'], k2 = band === 'k2';
        g.rect(C.x, C.y, C.w, C.h, { c: ink(P), w: 0.4 });
        const x = C.x + 3, w = C.w - 6, base = Math.min(1.4, Math.max(0.55, Math.min(C.w / 180, C.h / 120)));
        let y = C.y + 3;
        const ts = 4.6 * Math.max(0.8, base);
        fit(g, peer ? 'Peer editing checklist' : 'Editing checklist', x + w / 2, y + ts, w, { size: ts, bold: true, align: 'center', c: P.textCol }); y += ts * 1.5;
        const fs = 3 * Math.max(0.9, base);
        if (peer) { field(g, P, 'Writer:', x, x + w * 0.48, y + fs, fs); field(g, P, 'Editor:', x + w * 0.52, x + w, y + fs, fs); y += fs * 2.2; }
        else if (P.nameLine) { field(g, P, 'Name:', x, x + w, y + fs, fs); y += fs * 2.2; }
        field(g, P, 'Title of my work:', x, x + w, y + fs, fs); y += fs * 2.4;
        const cw = Math.min(16, w * 0.12) * Math.max(0.8, base), colsW = cw * checks.length, iconW = k2 ? Math.min(18, w * 0.16) : 0, tw = w - colsW - iconW - 2;
        checks.forEach((t, k) => fit(g, t, x + w - colsW + (k + 0.5) * cw, y + 2.5, cw - 1, { size: 2.6 * Math.max(0.8, base), bold: true, align: 'center', c: GREY }));
        y += 4;
        const rows = []; // { head } or { text, icon }
        if (k2) ED.k2.forEach(([ic, t]) => rows.push({ text: t, icon: ic }));
        else ED[band].forEach(([h, items]) => { rows.push({ head: h }); items.forEach(t => rows.push({ text: t })); });
        const avail = C.y + C.h - 3 - y;
        let s = k2 ? 5.5 : 4;
        const need = sz => rows.reduce((t, r) => t + (r.head ? sz * 1.7 : Math.max(k2 ? sz * 2.6 : 0, nLines(g, r.text, tw, sz) * sz * 1.3 + sz * 0.7)), 0);
        while (s > 1.6 && need(s) > avail) s -= 0.1;
        const spare = Math.max(0, avail - need(s)) / Math.max(1, rows.length);
        rows.forEach(r => {
          if (r.head) { const hh = s * 1.7 + spare * 0.4; fit(g, r.head, x, y + hh * 0.75, tw, { size: s * 1.05, bold: true, c: ink(P) }); y += hh; return; }
          const rh = Math.max(k2 ? s * 2.6 : 0, nLines(g, r.text, tw, s) * s * 1.3 + s * 0.7) + spare;
          g.line(x, y, x + w, y, { c: '#dddddd', w: 0.15 });
          if (k2) edIcon(g, P, r.icon, x + iconW / 2, y + rh / 2, Math.min(iconW * 0.32, rh * 0.36));
          const n = nLines(g, r.text, tw, s);
          para(g, r.text, x + iconW + 1, y + rh / 2 - (n - 1) * s * 0.65 + s * 0.35, tw, { size: s, lh: s * 1.3, c: P.textCol });
          const bs = Math.min(cw * 0.5, rh * 0.6, 5);
          checks.forEach((_, k) => tickBox(g, P, x + w - colsW + (k + 0.5) * cw - bs / 2, y + rh / 2 + bs * 0.4, bs));
          y += rh;
        });
      }
      defTemplate(442, 'editing-checklists', 'Editing and revision checklists', ORG,
        'Checklists for checking your own writing or a partner’s: kindergarten to grade 2 with little pictures and simple words, grades 3 to 6 (capitals, punctuation, spelling and revising) and grades 7 to 12 (revising and editing). One, two or four to a page.',
        [pSel('edBand', 'Grades', 'g36', [['k2', 'Kindergarten to grade 2'], ['g36', 'Grades 3 to 6'], ['g712', 'Grades 7 to 12']]), pSel('edKind', 'Checked by', 'self', [['self', 'The writer'], ['peer', 'The writer and a partner']]),
          pSel('edPer', 'Checklists per page', '1', [['1', '1'], ['2', '2'], ['4', '4']]), NAME, CUT],
        (g, P, A) => {
          const per = +P.edPer, [cols, rows] = perGrid(per, A);
          cutGrid(g, P, A, cols, rows, 6).forEach(C => edPiece(g, P, C));
          return per > 1 ? 'Checklists to cut apart.' : 'One checklist.';
        });

      /* ======================================================================
         443 Anticipation guide
         ====================================================================== */
      defTemplate(443, 'anticipation-guide', 'Anticipation guide', ORG,
        'Statements about a text or topic to agree or disagree with before reading, then again after, with a column for what the text says and the page. Type your statements, or leave the rows blank to write in.',
        [pText('agTopic', 'Topic line', 'Topic or text'), Object.assign(pText('agStatements', 'Statements (one per line; blank for empty rows)', ''), { multi: true }), pInt('agRows', 'Rows', 6, 3, 12),
          pBool('agLines', 'Writing lines in the cells', true), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, 'Anticipation guide');
          let y = A.y;
          if (P.agTopic) { field(g, P, P.agTopic + ':', A.x, A.x + A.w, y + 4, 3.4, { free: true }); y += 8; }
          y = para(g, 'Before reading, tick Agree or Disagree for each statement. After reading, tick again and write what the text says, with the page.', A.x, y + 3, A.w, { size: 3, italic: true, c: '#555555' }) + 1;
          const st = linesOf(P.agStatements), n = Math.max(P.agRows, st.length), hh = 11, H = A.y + A.h - y, rh = (H - hh) / n;
          const cols = [['#', 0.45], ['Statement', 3.6], ['Before reading', 1.35], ['After reading', 1.35], ['What the text says (page)', 3.6]], tot = cols.reduce((s, c) => s + c[1], 0), xs = [A.x];
          cols.forEach(c => xs.push(xs[xs.length - 1] + A.w * c[1] / tot));
          g.rect(A.x, y, A.w, hh, null, '#e8ecef');
          cols.forEach((c, k) => { const s = 3.1, L = M.wrapLines(g, c[0], xs[k + 1] - xs[k] - 2, s).slice(0, 2); L.forEach((t, i) => g.text(t, (xs[k] + xs[k + 1]) / 2, y + hh / 2 + (i - (L.length - 1) / 2) * s * 1.25 + s * 0.35, { size: s, bold: true, align: 'center', c: P.textCol })); });
          for (let r = 0; r < n; r++) {
            const yy = y + hh + r * rh;
            g.line(A.x, yy, A.x + A.w, yy, { c: '#999999', w: 0.25 });
            fitFree(g, String(r + 1), (xs[0] + xs[1]) / 2, yy + Math.min(6, rh * 0.5), xs[1] - xs[0] - 1, { size: 3.4, bold: true, align: 'center', c: P.textCol });
            if (st[r]) para(g, st[r], xs[1] + 2, yy + 4.5, xs[2] - xs[1] - 4, { size: 3.2, c: P.textCol, free: true });
            else if (P.agLines) writeLines(g, P, xs[1] + 2, yy, xs[2] - xs[1] - 4, rh, Math.max(6, Math.min(8, rh / 2)));
            [2, 3].forEach(k => {
              const cw = xs[k + 1] - xs[k], bs = Math.min(3.6, rh * 0.22), s = Math.min(3, rh * 0.2);
              ['Agree', 'Disagree'].forEach((t, i) => { const by = yy + rh * (i ? 0.7 : 0.38); tickBox(g, P, xs[k] + 2, by + bs * 0.4, bs); fit(g, t, xs[k] + 3.5 + bs, by + s * 0.35, cw - bs - 5, { size: s, c: P.textCol }); });
            });
            if (P.agLines) writeLines(g, P, xs[4] + 2, yy, xs[5] - xs[4] - 4, rh, Math.max(6, Math.min(8, rh / 2)));
          }
          g.rect(A.x, y, A.w, H, { c: ink(P), w: 0.4 });
          xs.slice(1, -1).forEach(xx => g.line(xx, y, xx, y + H, { c: '#999999', w: 0.25 }));
          return 'An anticipation guide.';
        }, { page: { orient: 'landscape' } });

      /* ======================================================================
         444 Close-reading guide
         ====================================================================== */
      const SYMS = [['main', 'Main idea', 'Underline the main idea.'], ['word', 'New word', 'Draw a box around a new or tricky word.'], ['q', 'Question', 'Write ? beside a part you wonder about.'],
        ['imp', 'Important', 'Draw a star beside an important detail.'], ['conn', 'Connection', 'Draw a link beside a part that reminds you of something.'], ['wow', 'Surprise', 'Write ! beside something that surprises you.']];
      function symbol(g, kind, cx, cy, s, c) {
        const o = { c, w: Math.max(0.3, s * 0.09), cap: 'round', join: 'round' };
        if (kind === 'main') { g.line(cx - s * 0.8, cy + s * 0.35, cx + s * 0.8, cy + s * 0.35, o); g.text('abc', cx, cy + s * 0.05, { size: s * 0.8, align: 'center', c: '#555555', free: true }); }
        else if (kind === 'word') { g.rect(cx - s * 0.85, cy - s * 0.5, s * 1.7, s * 1, o); g.text('abc', cx, cy + s * 0.22, { size: s * 0.8, align: 'center', c: '#555555', free: true }); }
        else if (kind === 'q') g.text('?', cx, cy + s * 0.5, { size: s * 1.5, bold: true, align: 'center', c, free: true });
        else if (kind === 'wow') g.text('!', cx, cy + s * 0.5, { size: s * 1.5, bold: true, align: 'center', c, free: true });
        else if (kind === 'imp') g.poly(Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.32 : s * 0.75; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }), o, true, tint(c, 0.6));
        else { g.ellipse(cx - s * 0.35, cy, s * 0.5, s * 0.32, 0, o); g.ellipse(cx + s * 0.35, cy, s * 0.5, s * 0.32, 0, o); }
      }
      function symRows(g, P, x, y, w, h, withDo) {
        const rh = h / SYMS.length;
        SYMS.forEach((sy, k) => {
          const yy = y + k * rh, c = COLS[k], ss = Math.min(rh * 0.42, 7), sx = x + ss * 1.1 + 1;
          symbol(g, sy[0], sx, yy + rh / 2, ss, c);
          const tx = sx + ss * 1.2 + 1.5, tw = x + w - tx, s = Math.min(3.6, rh * 0.22);
          if (withDo) { fit(g, sy[1], tx, yy + rh * 0.3 + s * 0.5, tw, { size: s * 1.1, bold: true, c }); para(g, sy[2], tx, yy + rh * 0.3 + s * 2, tw, { size: s * 0.88, lh: s * 1.15, c: P.textCol }); }
          else fit(g, sy[1], tx, yy + rh / 2 + s * 0.4, tw, { size: s * 1.1, bold: true, c });
          if (k) g.line(x + 1, yy, x + w - 1, yy, { c: '#dddddd', w: 0.15 });
        });
      }
      defTemplate(444, 'close-reading', 'Close-reading guide', ORG,
        'An annotation key (main idea, new word, question, important, connection, surprise) as bookmarks or desk strips, and a passage sheet: lines for the passage (or room to glue it), wide margin boxes for notes, the key along the top and a summary box.',
        [pSel('crKind', 'Sheet', 'passage', [['passage', 'Passage sheet with margin boxes'], ['bookmarks', 'Annotation key bookmarks'], ['strips', 'Annotation key strips']]),
          Object.assign(pSel('crBody', 'Passage area', 'lines', [['lines', 'Numbered lines to copy the passage'], ['blank', 'Blank to glue the passage in']]), { on: P => P.crKind === 'passage' }),
          Object.assign(pInt('crBoxes', 'Margin boxes', 5, 2, 8), { on: P => P.crKind === 'passage' }), NAME, CUT],
        (g, P, A0) => {
          if (P.crKind === 'bookmarks' || P.crKind === 'strips') {
            const bm = P.crKind === 'bookmarks', n = bm ? (A0.w > A0.h ? 5 : 4) : (A0.w > A0.h ? 3 : 5);
            cutGrid(g, P, A0, bm ? n : 1, bm ? 1 : n, 6).forEach(C => {
              g.poly(roundPts(C.x, C.y, C.w, C.h, 3), { c: ink(P), w: 0.4 }, true);
              const hs = Math.min(4.6, C.w * 0.09, C.h * 0.12);
              fit(g, 'Close-reading marks', C.x + C.w / 2, C.y + hs * 1.6, C.w - 4, { size: hs, bold: true, align: 'center', c: P.textCol });
              const y0 = C.y + hs * 2.6;
              if (bm) symRows(g, P, C.x + 2, y0, C.w - 4, C.h - (y0 - C.y) - 3, true);
              else {
                const cw = (C.w - 4) / 6;
                SYMS.forEach((sy, k) => {
                  const x = C.x + 2 + k * cw, hh = C.h - (y0 - C.y) - 2, ss = Math.min(cw * 0.18, hh * 0.18), c = COLS[k];
                  symbol(g, sy[0], x + cw / 2, y0 + ss * 1.2, ss, c);
                  fit(g, sy[1], x + cw / 2, y0 + ss * 2.6 + 3, cw - 2, { size: Math.min(3.6, ss * 0.7), bold: true, align: 'center', c });
                  const s = fitSize(g, [sy[2]], cw - 3, y0 + hh - (y0 + ss * 2.6 + 6), 3.2, 1.6, 0);
                  M.wrapLines(g, sy[2], cw - 3, s).forEach((t, i) => g.text(t, x + cw / 2, y0 + ss * 2.6 + 7 + i * s * 1.3, { size: s, align: 'center', c: P.textCol }));
                });
              }
            });
            return 'Annotation keys to cut apart.';
          }
          const A = top(g, P, A0, 'Close reading');
          field(g, P, 'Title and author:', A.x, A.x + A.w, A.y + 4, 3.2);
          const ky = A.y + 7, kh = 9, kw = A.w / 6;
          SYMS.forEach((sy, k) => { const ss = 3.4; symbol(g, sy[0], A.x + k * kw + ss + 1.5, ky + kh / 2, ss, COLS[k]); fit(g, sy[1], A.x + k * kw + ss * 2 + 3.5, ky + kh / 2 + 1, kw - ss * 2 - 4.5, { size: 2.8, bold: true, c: COLS[k] }); });
          g.rect(A.x, ky, A.w, kh, { c: '#bbbbbb', w: 0.25 });
          const y0 = ky + kh + 3, sumH = Math.min(30, A.h * 0.14), bodyH = A.y + A.h - y0 - sumH - 3, tw = A.w * 0.6, mx = A.x + tw + 4, mw = A.w - tw - 4;
          g.rect(A.x, y0, tw, bodyH, { c: ink(P), w: 0.4 });
          if (P.crBody === 'lines') {
            const gap = 8, n = Math.floor((bodyH - 2) / gap);
            for (let i = 1; i <= n; i++) { const yy = y0 + i * gap; g.line(A.x + 8, yy, A.x + tw - 2, yy, { c: P.ink, w: 0.15 }); if (i % 5 === 0) g.text(String(i), A.x + 6, yy - 0.8, { size: 2.6, align: 'right', c: GREY, free: true }); }
          } else fit(g, 'Glue the passage here.', A.x + tw / 2, y0 + bodyH / 2, tw - 6, { size: 3.4, italic: true, align: 'center', c: '#999999' });
          const nb = P.crBoxes, bg = 2.5, bh = (bodyH - bg * (nb - 1)) / nb;
          for (let i = 0; i < nb; i++) lbox(g, P, mx, y0 + i * (bh + bg), mw, bh, i ? '' : 'Notes and questions', null, { size: 3, gap: 6.5 });
          lbox(g, P, A.x, A.y + A.h - sumH, A.w, sumH, 'The main idea in one or two sentences:', null, { size: 3.2 });
          return 'A passage sheet.';
        });

      /* ======================================================================
         445 Plot arc (story mountain) and character map
         ====================================================================== */
      function mountain(g, P, A, nRise) {
        const w = A.w, bh = Math.min(A.h * 0.24, 42), base = A.y + A.h - bh - 4, ch = Math.min(A.h * 0.2, 34), peak = A.y + ch + 5;
        const xA = A.x + w * 0.2, xP = A.x + w * 0.6, xB = A.x + w * 0.82;
        g.poly([[A.x, base], [xA, base], [xP, peak], [xB, base], [A.x + w, base]], { c: ink(P), w: 0.9, join: 'round' }, false);
        g.poly([[xA, base], [xP, peak], [xB, base]], null, true, tint(ink(P), 0.93));
        g.line(xA, base, xB, base, { c: tint(ink(P), 0.5), w: 0.3, dash: [1.5, 1] });
        const ew = w * 0.3;
        lbox(g, P, A.x, base + 4, ew, bh, 'Exposition', 'Characters, setting, the problem begins', { fill: '#ffffff' });
        lbox(g, P, A.x + w - ew, base + 4, ew, bh, 'Resolution', 'How it ends', { fill: '#ffffff' });
        const cw = w * 0.26;
        lbox(g, P, xP - cw / 2, A.y, cw, ch, 'Climax', 'The turning point', { fill: '#ffffff' });
        const n = nRise, ts = n > 1 ? [...Array(n)].map((_, k) => 0.1 + k * 0.62 / (n - 1)) : [0.4], step = n > 1 ? 0.62 / (n - 1) : 0.5;
        const rw = w * 0.19, rh = Math.max(12, Math.min(bh, step * (base - peak) - 3));
        ts.forEach((t, k) => {
          const sx = xA + t * (xP - xA), sy = base - t * (base - peak), y = Math.max(A.y, sy - 2 - rh);
          lbox(g, P, Math.max(A.x, sx - 3 - rw), y, Math.min(rw, sx - 3 - A.x), rh, n > 1 ? TX('Rising action {1}', k + 1) : 'Rising action', k ? null : 'Events that build tension', { fill: '#ffffff' });
        });
        const ft = 0.42, fx = xP + ft * (xB - xP), fy = peak + ft * (base - peak), fh = Math.max(12, Math.min(bh, fy - 2 - (A.y + ch) - 3)), fw = Math.min(w * 0.27, A.x + w - fx - 3);
        lbox(g, P, fx + 3, fy - 2 - fh, fw, fh, 'Falling action', 'Events after the climax', { fill: '#ffffff' });
      }
      function charTable(g, P, A) {
        const rows = ['Name', 'Role in the story', 'Looks', 'Personality traits', 'What they want', 'What they do to get it', 'How they change', 'Evidence (quote and page)'];
        const hh = 10, ch = 14, H = A.h - ch - 3, rh = (H - hh) / rows.length, lw = A.w * 0.24, cw = (A.w - lw) / 2;
        g.rect(A.x, A.y, A.w, hh, null, '#e8ecef');
        ['Protagonist', 'Antagonist'].forEach((t, k) => fit(g, t, A.x + lw + (k + 0.5) * cw, A.y + 7, cw - 4, { size: 4.2, bold: true, align: 'center', c: k ? COLS[3] : COLS[0] }));
        rows.forEach((r, i) => {
          const y = A.y + hh + i * rh;
          g.line(A.x, y, A.x + A.w, y, { c: '#999999', w: 0.25 });
          para(g, r, A.x + 2, y + 4.6, lw - 4, { size: 3.2, bold: true, c: P.textCol });
          [0, 1].forEach(k => writeLines(g, P, A.x + lw + k * cw + 2, y, cw - 4, rh, Math.max(6, Math.min(8, rh / 2))));
        });
        g.rect(A.x, A.y, A.w, H, { c: ink(P), w: 0.4 });
        [lw, lw + cw].forEach(dx => g.line(A.x + dx, A.y, A.x + dx, A.y + H, { c: '#999999', w: 0.3 }));
        const y = A.y + H + 3 + ch * 0.6;
        field(g, P, 'The conflict:', A.x, A.x + A.w * 0.57, y, 3.4);
        g.text('against', A.x + A.w * 0.62, y, { size: 3.2, italic: true, align: 'center', c: P.textCol }); rule(g, P, A.x + A.w * 0.67, A.x + A.w, y + 0.6);
      }
      defTemplate(445, 'plot-arc', 'Plot arc and protagonist–antagonist map', ORG,
        'A story mountain with boxes for the exposition, the rising action, the climax, the falling action and the resolution, and a table comparing the protagonist and the antagonist. For the simpler story map and character-traits map, see 342 and 348.',
        [pSel('paKind', 'Sheet', 'mountain', [['mountain', 'Story mountain'], ['chars', 'Protagonist and antagonist'], ['both', 'Both (two pages)']]), pInt('paRise', 'Rising-action boxes', 3, 1, 4), NAME],
        (g, P, A0, local) => {
          const which = P.paKind === 'both' ? (local ? 'chars' : 'mountain') : P.paKind;
          const A = top(g, P, A0, which === 'mountain' ? 'Plot arc' : 'Protagonist and antagonist');
          field(g, P, 'Title:', A.x, A.x + A.w * 0.55, A.y + 4, 3.2); field(g, P, 'Author:', A.x + A.w * 0.6, A.x + A.w, A.y + 4, 3.2);
          const B = { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 };
          if (which === 'mountain') mountain(g, P, B, P.paRise); else charTable(g, P, B);
          return which === 'mountain' ? 'A story mountain.' : 'A character table.';
        }, { page: { orient: 'landscape' }, pages: P => (P.paKind === 'both' ? 2 : 1) });

      /* ======================================================================
         446 Bell-ringer and warm-up sheet
         ====================================================================== */
      defTemplate(446, 'bell-ringers', 'Bell-ringer and warm-up sheet', ORG,
        'A week of warm-ups on one page: Monday to Friday, or ten numbered boxes, each with a date, a space for the prompt (written or glued in) and lines for the answer.',
        [pSel('brLayout', 'Layout', 'week', [['week', 'Monday to Friday'], ['ten', 'Ten boxes']]), pText('brTitle', 'Title', 'Bell-ringers'), pBool('brWeek', '“Week of” line', true), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, P.brTitle);
          let y = A.y;
          if (P.brWeek) { field(g, P, 'Week of:', A.x, A.x + A.w * 0.5, y + 4, 3.2); y += 8; }
          if (P.brLayout === 'week') {
            const n = 5, gap = 3, rh = (A.y + A.h - y - gap * (n - 1)) / n, lw = A.w * 0.17, pw = A.w * 0.36;
            ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].forEach((d, i) => {
              const yy = y + i * (rh + gap);
              g.rect(A.x, yy, A.w, rh, { c: ink(P), w: 0.4 }); g.fillRect(A.x, yy, lw, rh, tint(COLS[i], 0.88), 1);
              fit(g, d, A.x + 2, yy + 6, lw - 4, { size: 3.8, bold: true, c: COLS[i] });
              fit(g, 'Date:', A.x + 2, yy + 12, lw - 4, { size: 2.8, c: P.textCol }); rule(g, P, A.x + 2, A.x + lw - 2, yy + 18);
              g.line(A.x + lw, yy, A.x + lw, yy + rh, { c: ink(P), w: 0.3 });
              g.rect(A.x + lw + 2, yy + 2, pw - 4, rh - 4, { c: P.ink, w: 0.25, dash: [1.5, 1] });
              fit(g, 'Prompt', A.x + lw + 4, yy + 6, pw - 8, { size: 2.8, italic: true, c: GREY });
              fit(g, 'My answer', A.x + lw + pw + 2, yy + 5, A.w - lw - pw - 4, { size: 2.8, italic: true, c: GREY });
              writeLines(g, P, A.x + lw + pw + 2, yy + 3, A.w - lw - pw - 4, rh - 3, 7);
            });
          } else {
            const cols = 2, rows = 5, gap = 3, cw = (A.w - gap) / cols, rh = (A.y + A.h - y - gap * (rows - 1)) / rows;
            for (let i = 0; i < 10; i++) {
              const x = A.x + (i % cols) * (cw + gap), yy = y + Math.floor(i / cols) * (rh + gap);
              g.rect(x, yy, cw, rh, { c: ink(P), w: 0.4 });
              g.circle(x + 5, yy + 5, 3.2, { c: ink(P), w: 0.35 }, tint(ink(P), 0.88)); g.text(String(i + 1), x + 5, yy + 6.1, { size: 3.2, bold: true, align: 'center', c: P.textCol, free: true });
              field(g, P, 'Date:', x + cw * 0.5, x + cw - 2, yy + 6, 2.8);
              const ph = (rh - 11) * 0.42;
              g.rect(x + 2, yy + 10, cw - 4, ph, { c: P.ink, w: 0.25, dash: [1.5, 1] }); fit(g, 'Prompt', x + 4, yy + 14, cw - 8, { size: 2.6, italic: true, c: GREY });
              writeLines(g, P, x + 2, yy + 10 + ph, cw - 4, rh - 10 - ph, 6.5);
            }
          }
          return 'A warm-up sheet.';
        });

      /* ======================================================================
         447 Scratch paper for tests
         ====================================================================== */
      defTemplate(447, 'scratch-paper', 'Scratch paper for tests', ORG,
        'Workspace to hand in with a test: numbered boxes with lines in the top half and a grid in the bottom half, or all lines, all grid or blank.',
        [pSel('spFill', 'Inside the boxes', 'mixed', [['mixed', 'Lines above, grid below'], ['lines', 'Lines'], ['grid', 'Grid'], ['blank', 'Blank']]), pSel('spBoxes', 'Workspace boxes', '4', [['1', '1'], ['2', '2'], ['4', '4'], ['6', '6'], ['8', '8']]),
          pLen('spGrid', 'Grid square', 5, 3, 10, 0.5), pLen('spGap', 'Line spacing', 8, 5, 12, 0.5), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, 'Scratch paper');
          field(g, P, 'Test:', A.x, A.x + A.w * 0.6, A.y + 4, 3.2);
          fit(g, 'Hand this in with your test.', A.x + A.w, A.y + 4, A.w * 0.36, { size: 2.8, italic: true, align: 'right', c: GREY });
          const n = +P.spBoxes, B = { x: A.x, y: A.y + 8, w: A.w, h: A.h - 8 }, cols = n === 1 ? 1 : 2, rows = Math.ceil(n / cols), gap = 3;
          const cw = (B.w - gap * (cols - 1)) / cols, rh = (B.h - gap * (rows - 1)) / rows;
          for (let i = 0; i < n; i++) {
            const r = Math.floor(i / cols), x = B.x + (i % cols) * (cw + gap), y = B.y + r * (rh + gap);
            const kind = P.spFill === 'mixed' ? (n === 1 ? 'split' : rows === 1 ? (i ? 'grid' : 'lines') : (r < rows / 2 ? 'lines' : 'grid')) : P.spFill;
            const inner = { x: x + 1, y: y + (n > 1 ? 9 : 1), w: cw - 2, h: rh - (n > 1 ? 10 : 2) };
            const doGrid = R => g.clip(R.x, R.y, R.w, R.h, () => g.grid(R, P.spGrid, P.spGrid, { minor: { c: tint(P.ink, 0.45), w: 0.12 } }));
            if (kind === 'lines') writeLines(g, P, inner.x + 1, inner.y, inner.w - 2, inner.h, P.spGap);
            else if (kind === 'grid') doGrid(inner);
            else if (kind === 'split') { writeLines(g, P, inner.x + 1, inner.y, inner.w - 2, inner.h / 2, P.spGap); doGrid({ x: inner.x, y: inner.y + inner.h / 2, w: inner.w, h: inner.h / 2 }); }
            g.rect(x, y, cw, rh, { c: ink(P), w: 0.45 });
            if (n > 1) { g.circle(x + 5, y + 5, 3.2, { c: ink(P), w: 0.35 }, '#ffffff'); g.text(String(i + 1), x + 5, y + 6.1, { size: 3.2, bold: true, align: 'center', c: P.textCol, free: true }); field(g, P, 'Question:', x + 10, x + cw * 0.6, y + 6, 2.8); }
          }
          return 'Scratch paper.';
        });

      /* ======================================================================
         448 Study guide review grid
         ====================================================================== */
      defTemplate(448, 'study-grid', 'Study guide review grid', ORG,
        'A grid for reviewing before a test: the topic, key terms, the rule or formula, a sample problem, and “how sure am I?” with four circles to colour.',
        [pInt('sgRows', 'Rows', 6, 3, 12), pBool('sgReview', '“Review again” box at the foot', true), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, 'Study guide');
          field(g, P, 'Subject:', A.x, A.x + A.w * 0.45, A.y + 4, 3.2); field(g, P, 'Test date:', A.x + A.w * 0.5, A.x + A.w, A.y + 4, 3.2);
          const rv = P.sgReview ? 22 : 0, y0 = A.y + 8, H = A.y + A.h - y0 - rv - (rv ? 3 : 0), hh = 10, n = P.sgRows, rh = (H - hh) / n;
          const cols = [['Topic', 1.4], ['Key terms', 2], ['Rule or formula', 2], ['Sample problem', 2.4], ['How sure am I?', 1.3]], tot = cols.reduce((s, c) => s + c[1], 0), xs = [A.x];
          cols.forEach(c => xs.push(xs[xs.length - 1] + A.w * c[1] / tot));
          g.rect(A.x, y0, A.w, hh, null, '#e8ecef');
          cols.forEach((c, k) => fit(g, c[0], (xs[k] + xs[k + 1]) / 2, y0 + 6.5, xs[k + 1] - xs[k] - 2, { size: 3.3, bold: true, align: 'center', c: P.textCol }));
          for (let r = 0; r < n; r++) {
            const y = y0 + hh + r * rh, cx = xs[4], cw = xs[5] - xs[4], cr = Math.min(cw / 10, rh * 0.18, 3.4);
            g.line(A.x, y, A.x + A.w, y, { c: '#999999', w: 0.25 });
            for (let k = 0; k < 4; k++) { const ccx = cx + cw * (k + 0.5) / 4; g.circle(ccx, y + rh / 2, cr, { c: ink(P), w: 0.3 }); g.text(String(k + 1), ccx, y + rh / 2 + cr + 3, { size: 2.4, align: 'center', c: GREY, free: true }); }
          }
          fit(g, '1 = not yet   4 = I could teach it', xs[4] + (xs[5] - xs[4]) / 2, y0 + H + 3.2, xs[5] - xs[4] + 20, { size: 2.4, italic: true, align: 'center', c: GREY });
          g.rect(A.x, y0, A.w, H, { c: ink(P), w: 0.4 });
          xs.slice(1, -1).forEach(xx => g.line(xx, y0, xx, y0 + H, { c: '#999999', w: 0.25 }));
          if (rv) lbox(g, P, A.x, A.y + A.h - rv, A.w * 0.8, rv, 'To review again:', null, { size: 3.2 });
          return 'A review grid.';
        }, { page: { orient: 'landscape' } });

      /* ======================================================================
         449 Classroom slips
         ====================================================================== */
      const SUPPLIES = 'Tissues, Pencils, Glue sticks, Erasers, Markers, Zip-top bags, Paper towels, Wipes';
      function slip(g, P, C, kind) {
        g.rect(C.x, C.y, C.w, C.h, { c: ink(P), w: 0.4 });
        const x = C.x + 3, w = C.w - 6, k = Math.max(0.55, Math.min(1.35, C.h / 80, C.w / 120)), s = 3.2 * k, lg = 7.5 * k;
        let y = C.y + 3 + 4.6 * k;
        const title = { loan: 'Supply loan', pass: 'Hall pass', goal: 'Goal check-in', family: 'Can you help?' }[kind];
        fit(g, title, x + w / 2, y, w, { size: 4.6 * k, bold: true, align: 'center', c: P.textCol }); y += 4 * k;
        const F = (label, x0, x1) => field(g, P, label, x0, x1, y + s, s);
        const bot = C.y + C.h - 3;
        if (kind === 'loan') {
          const rows = [['Student:'], ['Item borrowed:'], ['Date out:', 'Date back:'], ['Teacher’s initials:']], step = Math.min(lg * 1.3, (bot - y - 6 * k) / 5);
          rows.forEach(r => { y += step; if (r.length > 1) { field(g, P, r[0], x, x + w * 0.48, y, s); field(g, P, r[1], x + w * 0.52, x + w, y, s); } else field(g, P, r[0], x, x + w, y, s); });
          y += step; tickBox(g, P, x, y, s); fit(g, 'Returned in good shape', x + s + 2, y, w - s - 2, { size: s, c: P.textCol });
        } else if (kind === 'pass') {
          const step = Math.min(lg * 1.25, (bot - y) / 6.2);
          y += step; field(g, P, 'Student:', x, x + w * 0.62, y, s); field(g, P, 'Date:', x + w * 0.66, x + w, y, s);
          y += step; fit(g, 'Going to:', x, y, w * 0.3, { size: s, bold: true, c: P.textCol });
          const dest = ['Washroom', 'Office', 'Library', 'Nurse'], dw = w / 4.2;
          y += step * 0.9; dest.forEach((d, i) => { tickBox(g, P, x + i * dw, y, s); fit(g, d, x + i * dw + s + 1.5, y, dw - s - 2.5, { size: s, c: P.textCol }); });
          y += step * 0.9; tickBox(g, P, x, y, s); field(g, P, 'Other:', x + s + 1.5, x + w, y, s);
          y += step; field(g, P, 'Time out:', x, x + w * 0.48, y, s); field(g, P, 'Time back:', x + w * 0.52, x + w, y, s);
          y += step; field(g, P, 'Teacher:', x, x + w, y, s);
        } else if (kind === 'goal') {
          y += s * 1.6; field(g, P, 'Name:', x, x + w * 0.62, y, s); field(g, P, 'Week of:', x + w * 0.66, x + w, y, s);
          const rest = bot - y - 2, part = rest / 3.6;
          const sec = (label, h) => { y += s * 1.6; fit(g, label, x, y, w, { size: s, bold: true, c: P.textCol }); writeLines(g, P, x, y - lg + s, w, h - s, lg); y += h - s * 1.6; };
          sec('My goal this week:', part);
          y += s * 1.8; fit(g, 'My effort:', x, y, w * 0.3, { size: s, bold: true, c: P.textCol });
          const ex = x + Math.min(g.textWidth('My effort:', s), w * 0.3) + 4;
          for (let i = 0; i < 4; i++) { g.circle(ex + i * s * 3 + s, y - s * 0.35, s * 0.9, { c: ink(P), w: 0.3 }); g.text(String(i + 1), ex + i * s * 3 + s, y - s * 0.35 + s * 0.35, { size: s * 0.9, align: 'center', c: P.textCol, free: true }); }
          y += s * 0.6;
          sec('What helped:', part); sec('What got in the way:', bot - y);
        } else {
          y += s * 1.2;
          y = para(g, 'We are running low on a few things in our classroom. If you are able to send any of these in, thank you!', x, y + s, w, { size: s, lh: s * 1.35, c: P.textCol }) + s * 0.4;
          const items = listOf(P.slSupplies), cols = C.w > 120 ? 3 : 2, iw = w / cols, step = s * 1.75;
          items.forEach((it, i) => { const yy = y + Math.floor(i / cols) * step + s; tickBox(g, P, x + (i % cols) * iw, yy, s); fitFree(g, it, x + (i % cols) * iw + s + 1.5, yy, iw - s - 3, { size: s, c: P.textCol }); });
          y += Math.ceil(items.length / cols) * step + s * 0.8;
          const nh = bot - y - s * 3.2;
          if (nh > s * 2) { fit(g, 'Note:', x, y + s, w, { size: s, bold: true, c: P.textCol }); writeLines(g, P, x + g.textWidth('Note:', s) + 2, y - lg + s + 0.6, w - g.textWidth('Note:', s) - 2, nh, lg); y += nh; }
          y = bot - s * 0.6; field(g, P, 'Teacher:', x, x + w * 0.62, y, s); field(g, P, 'Date:', x + w * 0.66, x + w, y, s);
        }
      }
      defTemplate(449, 'class-slips', 'Classroom slips: supply loan, hall pass, goal check-in, family note', CLASS,
        'Slips to cut apart, two, three or four to a page: a supply loan (student, item, date out and back), a hall pass (washroom, office, library, nurse or other, with times out and back), a weekly goal check-in, and a short note home asking for classroom supplies.',
        [pSel('slKind', 'Slip', 'loan', [['loan', 'Supply loan'], ['pass', 'Hall pass'], ['goal', 'Goal check-in'], ['family', 'Family note: supplies we need']]),
          pSel('slPer', 'Slips per page', '4', [['2', '2'], ['3', '3'], ['4', '4']]), Object.assign(pText('slSupplies', 'Supplies to list', SUPPLIES), { on: P => P.slKind === 'family' }), CUT],
        (g, P, A) => {
          const per = +P.slPer, [cols, rows] = (P.slKind === 'loan' || P.slKind === 'pass') && A.h > A.w ? [1, per] : perGrid(per, A);
          cutGrid(g, P, A, cols, rows, 6).forEach(C => slip(g, P, C, P.slKind));
          return 'Slips to cut apart.';
        });

      /* ======================================================================
         450 Missing and make-up work cover sheet
         ====================================================================== */
      defTemplate(450, 'makeup-work', 'Missing and make-up work cover sheet', CLASS,
        'A full page to send with the work a student missed: the dates away, a table of the assignments with where to find the resources and the due dates, a note from the teacher and signatures.',
        [pText('mwTitle', 'Title', 'Make-up work'), pInt('mwRows', 'Assignment rows', 8, 3, 14), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, P.mwTitle);
          let y = A.y + 4;
          field(g, P, 'Class:', A.x, A.x + A.w * 0.45, y, 3.3); field(g, P, 'Teacher:', A.x + A.w * 0.5, A.x + A.w, y, 3.3); y += 8;
          field(g, P, 'Absent from:', A.x, A.x + A.w * 0.45, y, 3.3); field(g, P, 'to:', A.x + A.w * 0.5, A.x + A.w, y, 3.3); y += 6;
          const foot = 52, H = A.y + A.h - y - foot, hh = 10, n = P.mwRows, rh = (H - hh) / n;
          const cols = [['Date', 1], ['Assignment or work missed', 3], ['Resources (where to find them)', 2.4], ['Due date', 1.1], ['Done', 0.6]], tot = cols.reduce((s, c) => s + c[1], 0), xs = [A.x];
          cols.forEach(c => xs.push(xs[xs.length - 1] + A.w * c[1] / tot));
          g.rect(A.x, y, A.w, hh, null, '#e8ecef');
          cols.forEach((c, k) => { const s = 3, L = M.wrapLines(g, c[0], xs[k + 1] - xs[k] - 2, s).slice(0, 2); L.forEach((t, i) => g.text(t, (xs[k] + xs[k + 1]) / 2, y + hh / 2 + (i - (L.length - 1) / 2) * s * 1.25 + s * 0.35, { size: s, bold: true, align: 'center', c: P.textCol })); });
          for (let r = 0; r < n; r++) { const yy = y + hh + r * rh; g.line(A.x, yy, A.x + A.w, yy, { c: '#999999', w: 0.25 }); const bs = Math.min(4, rh * 0.4); tickBox(g, P, (xs[4] + xs[5]) / 2 - bs / 2, yy + rh / 2 + bs / 2, bs); }
          g.rect(A.x, y, A.w, H, { c: ink(P), w: 0.4 });
          xs.slice(1, -1).forEach(xx => g.line(xx, y, xx, y + H, { c: '#999999', w: 0.25 }));
          y += H + 3;
          lbox(g, P, A.x, y, A.w, 26, 'Notes from the teacher:', null, { size: 3.2 }); y += 26 + 8;
          field(g, P, 'I will hand it in by:', A.x, A.x + A.w * 0.45, y, 3.2); field(g, P, 'Student’s signature:', A.x + A.w * 0.5, A.x + A.w, y, 3.2); y += 9;
          field(g, P, 'Family signature (optional):', A.x, A.x + A.w * 0.6, y, 3.2);
          return 'A make-up work sheet.';
        });

      /* ======================================================================
         451 Group role cards
         ====================================================================== */
      const ROLES = [
        ['fac', 'Facilitator', ['I keep the group on task.', 'I make sure everyone gets a turn to speak.', 'I check that we all understand the job.']],
        ['rec', 'Recorder', ['I write down the group’s ideas and answers.', 'I check that what I wrote is what we meant.', 'I read our notes back to the group.']],
        ['time', 'Timekeeper', ['I watch the time and tell the group how much is left.', 'I help us move on when we are stuck.', 'I make sure we finish on time.']],
        ['pres', 'Presenter', ['I share our work with the class.', 'I practise what I will say with the group.', 'I answer questions for the group.']],
        ['mat', 'Materials manager', ['I collect the materials we need.', 'I make sure we use them safely.', 'I clean up and put things away.']],
        ['enc', 'Encourager', ['I notice good ideas and say so.', 'I invite quiet members to share.', 'I help the group stay kind and positive.']],
        ['blank', '', []]
      ];
      // a small icon made of shapes; f = -1 turns it upside down (for the back of a tent card)
      function roleIcon(g, kind, cx, cy, s, c, f) {
        f = f || 1; const p = (x, y) => [cx + f * x * s, cy + f * y * s], o = { c, w: Math.max(0.35, s * 0.08), join: 'round', cap: 'round' }, light = tint(c, 0.8);
        if (kind === 'fac') { g.circle(cx, cy, s * 0.42, o, light); [[0, -0.78], [0.68, 0.39], [-0.68, 0.39]].forEach(([x, y]) => { const q = p(x, y); g.circle(q[0], q[1], s * 0.2, o, '#ffffff'); }); }
        else if (kind === 'rec') { g.poly([p(-0.7, 0.55), p(0.35, -0.5), p(0.6, -0.25), p(-0.45, 0.8)], o, true, light); g.poly([p(-0.7, 0.55), p(-0.45, 0.8), p(-0.85, 0.95)], o, true, c); g.line(...p(0.2, -0.35), ...p(0.45, -0.1), o); }
        else if (kind === 'time') { g.circle(cx, cy, s * 0.85, o, light); g.line(cx, cy, ...p(0, -0.55), o); g.line(cx, cy, ...p(0.4, 0.1), o); g.circle(cx, cy, s * 0.07, null, c); }
        else if (kind === 'pres') { g.poly([p(-0.9, -0.7), p(0.9, -0.7), p(0.9, 0.35), p(-0.1, 0.35), p(-0.5, 0.85), p(-0.45, 0.35), p(-0.9, 0.35)], o, true, light); [-0.35, -0.05].forEach(y => g.line(...p(-0.6, y), ...p(0.6, y), o)); }
        else if (kind === 'mat') { g.poly([p(-0.85, -0.25), p(0.85, -0.25), p(0.85, 0.75), p(-0.85, 0.75)], o, true, light); g.poly([p(-0.95, -0.6), p(0.95, -0.6), p(0.95, -0.25), p(-0.95, -0.25)], o, true, '#ffffff'); g.line(...p(-0.25, 0.1), ...p(0.25, 0.1), o); }
        else if (kind === 'enc') { const pts = []; for (let k = 0; k < 40; k++) { const t = k / 40 * Math.PI * 2, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); pts.push(p(x / 19, y / 19 + 0.05)); } g.poly(pts, o, true, light); }
        else g.circle(cx, cy, s * 0.8, { c, w: 0.3, dash: [1.2, 1] });
      }
      function roleFace(g, P, r, x, y, w, h, c, duties) {
        const nameS = Math.min(6.5, w * 0.075, h * 0.13), icS = Math.min(h * 0.16, w * 0.12, 11);
        roleIcon(g, r[0], x + icS + 3, y + icS + 3, icS, c);
        const tx = x + icS * 2 + 7, tw = x + w - 3 - tx;
        if (r[1]) fit(g, r[1], tx, y + icS + 3 + nameS * 0.35, tw, { size: nameS, bold: true, c });
        else { fit(g, 'Role:', tx, y + icS + 3 + nameS * 0.3, tw * 0.3, { size: nameS * 0.6, bold: true, c }); rule(g, P, tx + g.textWidth('Role:', nameS * 0.6) + 2, x + w - 3, y + icS + 3 + nameS * 0.4); }
        if (!duties) return;
        const y0 = y + icS * 2 + 6, hh = y + h - y0 - 2, items = r[2].length ? r[2] : ['I', 'I', 'I'];
        if (!r[2].length) { const step = hh / 3; items.forEach((t, k) => { const yy = y0 + step * (k + 0.6); g.text('I', x + 4, yy, { size: 3.2, bold: true, c, free: true }); rule(g, P, x + 7, x + w - 3, yy + 0.6); }); return; }
        const s = fitSize(g, items.map(t => '• ' + t), w - 8, hh, 4.4, 1.6, 0.6);
        let yy = y0 + s;
        items.forEach(t => { yy = para(g, '• ' + t, x + 4, yy, w - 8, { size: s, lh: s * 1.38, c: P.textCol }) + s * 0.6; });
      }
      defTemplate(451, 'role-cards', 'Group role cards', CLASS,
        'Cards for group work: facilitator, recorder, timekeeper, presenter, materials manager and encourager, plus a blank card for your own role. Each has a small picture and the role’s jobs written as “I …” sentences. Print them flat to hand out, or as desk tents that fold in half to stand up.',
        [pSel('rcPer', 'Cards per page', '4', [['2', '2'], ['4', '4'], ['6', '6']]), pBool('rcTent', 'Fold into desk tents', false), pBool('rcBlank', 'A blank card for your own role', true), pBool('rcColour', 'Colour', true), CUT, PRINT_TIPS.param()],
        (g, P, A, local) => {
          A = PRINT_TIPS.reserve(g, P, A, 'cards');
          const roles = ROLES.filter(r => r[0] !== 'blank' || P.rcBlank), per = P.rcTent ? Math.min(4, +P.rcPer) : +P.rcPer, [cols, rows] = P.rcTent ? (per === 4 ? [2, 2] : [1, 2]) : perGrid(per, A);
          const mine = roles.slice(local * per, local * per + per);
          cutGrid(g, P, A, cols, rows, 6).forEach((C, i) => {
            const r = mine[i]; if (!r) return;
            const c = P.rcColour ? COLS[ROLES.indexOf(r) % COLS.length] : '#444444';
            g.poly(roundPts(C.x, C.y, C.w, C.h, 3), { c, w: 0.6 }, true);
            if (!P.rcTent) { roleFace(g, P, r, C.x, C.y, C.w, C.h, c, true); return; }
            const hh = C.h / 2;
            g.line(C.x, C.y + hh, C.x + C.w, C.y + hh, { c: '#999999', w: 0.3, dash: [3, 1.2, 0.6, 1.2] });
            fit(g, 'fold', C.x + C.w - 2, C.y + hh - 1, 12, { size: 2.2, italic: true, align: 'right', c: '#999999' });
            // the back, upside down: the role and its picture, large
            const icS = Math.min(hh * 0.22, 14), nameS = Math.min(9, C.w * 0.08, hh * 0.18);
            roleIcon(g, r[0], C.x + C.w / 2, C.y + hh * 0.36, icS, c, -1);
            if (r[1]) fit(g, r[1], C.x + C.w / 2, C.y + hh * 0.75, C.w - 10, { size: nameS, bold: true, align: 'center', c, rot: 180, base: 'middle' });
            roleFace(g, P, r, C.x, C.y + hh, C.w, hh, c, true);
          });
          return 'Role cards.';
        }, { pages: P => { const n = 6 + (P.rcBlank ? 1 : 0), per = P.rcTent ? Math.min(4, +P.rcPer) : +P.rcPer; return Math.ceil(n / per); } });

      /* ======================================================================
         452 Gallery walk and peer feedback grid
         ====================================================================== */
      defTemplate(452, 'gallery-walk', 'Gallery walk feedback grid', ORG,
        'A grid of boxes to fill in on a gallery walk: for each piece of work, “I notice…”, “I wonder…” and “A suggestion…”. Six, eight or twelve boxes.',
        [pSel('gwN', 'Boxes', '6', [['6', '6'], ['8', '8'], ['12', '12']]), pText('gwTitle', 'Title', 'Gallery walk'), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, P.gwTitle), n = +P.gwN, land = A.w > A.h, cols = n === 12 ? (land ? 4 : 3) : (land ? n / 2 : 2), rows = Math.ceil(n / cols), gap = 3;
          const cw = (A.w - gap * (cols - 1)) / cols, ch = (A.h - gap * (rows - 1)) / rows, prompts = ['I notice…', 'I wonder…', 'A suggestion…'];
          for (let i = 0; i < n; i++) {
            const x = A.x + (i % cols) * (cw + gap), y = A.y + Math.floor(i / cols) * (ch + gap), s = Math.min(3.2, ch * 0.06, cw * 0.06);
            g.rect(x, y, cw, ch, { c: ink(P), w: 0.4 });
            g.circle(x + 4, y + 4, 2.8, null, tint(ink(P), 0.8)); g.text(String(i + 1), x + 4, y + 5, { size: 2.8, bold: true, align: 'center', c: P.textCol, free: true });
            field(g, P, 'Work by:', x + 8, x + cw - 2, y + 5, s);
            const ph = (ch - 9) / 3;
            prompts.forEach((t, k) => {
              const yy = y + 9 + k * ph;
              g.fillRect(x + 0.5, yy, 1.6, ph - 1, COLS[k + 1], 1);
              fit(g, t, x + 3.5, yy + s * 1.2, cw - 6, { size: s, bold: true, c: COLS[k + 1] });
              writeLines(g, P, x + 3.5, yy + s * 1.4 - 6 + 0.1, cw - 6, ph - s * 1.4 + 6 - 1, 6);
            });
          }
          return 'A feedback grid.';
        });

      /* ======================================================================
         453 Project proposal and milestones
         ====================================================================== */
      defTemplate(453, 'project-proposal', 'Project proposal and milestone checklist', ORG,
        'A one-page plan for a project: the goal, what will be handed in or shown, the materials and resources, then a table of checkpoints with due dates and the teacher’s initials, and an approval line.',
        [pText('ppTitle', 'Title', 'Project proposal'), pInt('ppSteps', 'Checkpoints', 5, 3, 10), NAME],
        (g, P, A0) => {
          const A = top(g, P, A0, P.ppTitle);
          let y = A.y + 4;
          field(g, P, 'Project title:', A.x, A.x + A.w, y, 3.3); y += 4;
          const n = P.ppSteps, rh = 9, hh = 9, tH = hh + n * rh, foot = 10, boxes = A.y + A.h - y - tH - foot - 10, bh = boxes / 2 - 2;
          lbox(g, P, A.x, y, A.w, bh, 'My goal', 'What I want to make, find out or show', { size: 3.6 }); y += bh + 3;
          const hw = (A.w - 3) / 2;
          lbox(g, P, A.x, y, hw, bh, 'Deliverables', 'What I will hand in or present', { size: 3.6 });
          lbox(g, P, A.x + hw + 3, y, hw, bh, 'Materials and resources', 'What I need, and where I will get it', { size: 3.6 }); y += bh + 5;
          fit(g, 'Checkpoints', A.x, y + 3, A.w, { size: 3.8, bold: true, c: P.textCol }); y += 5;
          const cols = [['#', 0.4], ['Checkpoint', 4], ['Due date', 1.2], ['Done', 0.7], ['Teacher’s initials', 1.3]], tot = cols.reduce((s, c) => s + c[1], 0), xs = [A.x];
          cols.forEach(c => xs.push(xs[xs.length - 1] + A.w * c[1] / tot));
          g.rect(A.x, y, A.w, hh, null, '#e8ecef');
          cols.forEach((c, k) => fit(g, c[0], (xs[k] + xs[k + 1]) / 2, y + 6, xs[k + 1] - xs[k] - 2, { size: 3, bold: true, align: 'center', c: P.textCol }));
          for (let r = 0; r < n; r++) { const yy = y + hh + r * rh; g.line(A.x, yy, A.x + A.w, yy, { c: '#999999', w: 0.25 }); g.text(String(r + 1), (xs[0] + xs[1]) / 2, yy + 6, { size: 3, align: 'center', c: P.textCol, free: true }); tickBox(g, P, (xs[3] + xs[4]) / 2 - 2, yy + 6.5, 4); }
          g.rect(A.x, y, A.w, tH, { c: ink(P), w: 0.4 });
          xs.slice(1, -1).forEach(xx => g.line(xx, y, xx, y + tH, { c: '#999999', w: 0.25 }));
          y = A.y + A.h - 2;
          field(g, P, 'Approved by:', A.x, A.x + A.w * 0.6, y, 3.2); field(g, P, 'Date:', A.x + A.w * 0.64, A.x + A.w, y, 3.2);
          return 'A project plan.';
        });

      /* ======================================================================
         454 Verb conjugation grid and vocabulary list
         ====================================================================== */
      // the pronouns of the language studied: never translated
      // i18n-skip-start
      const PRON = { en: ['I', 'you', 'he / she / it', 'we', 'you (plural)', 'they'], fr: ['je', 'tu', 'il / elle / on', 'nous', 'vous', 'ils / elles'],
        es: ['yo', 'tú', 'él / ella / usted', 'nosotros / nosotras', 'vosotros / vosotras', 'ellos / ellas / ustedes'] };
      // i18n-skip-end
      Object.values(PRON).forEach(l => I18N.keep(l));
      defTemplate(454, 'verb-grid', 'Verb conjugation grid and vocabulary list', SPELL,
        'A blank tense table for conjugating verbs, with the pronouns of the language studied (English, French or Spanish) down the side and the tenses across, one to three verbs a page; or a three-column vocabulary list: word, meaning and an example.',
        [pSel('vgKind', 'Sheet', 'conj', [['conj', 'Conjugation grid'], ['vocab', 'Vocabulary list']]),
          Object.assign(pSel('vgLang', 'Pronouns of', 'fr', [['fr', 'French'], ['es', 'Spanish'], ['en', 'English']]), { on: P => P.vgKind === 'conj' }),
          Object.assign(pBool('vgVos', 'Spanish: include vosotros / vosotras', false), { on: P => P.vgKind === 'conj' && P.vgLang === 'es' }),
          Object.assign(pSel('vgPer', 'Verbs per page', '2', [['1', '1'], ['2', '2'], ['3', '3']]), { on: P => P.vgKind === 'conj' }),
          Object.assign(pInt('vgTenses', 'Tenses across', 3, 1, 4), { on: P => P.vgKind === 'conj' }),
          Object.assign(pText('vgNames', 'Tense names (blank to write in)', ''), { on: P => P.vgKind === 'conj' }),
          Object.assign(pInt('vgRows', 'Vocabulary rows', 12, 5, 20), { on: P => P.vgKind === 'vocab' }), NAME],
        (g, P, A0) => {
          if (P.vgKind === 'vocab') {
            const A = top(g, P, A0, 'Vocabulary'), hh = 10, n = P.vgRows, rh = (A.h - hh) / n;
            const cols = [['Word', 1.3], ['Meaning', 2], ['Example', 3]], tot = 6.3, xs = [A.x];
            cols.forEach(c => xs.push(xs[xs.length - 1] + A.w * c[1] / tot));
            g.rect(A.x, A.y, A.w, hh, null, '#e8ecef');
            cols.forEach((c, k) => fit(g, c[0], (xs[k] + xs[k + 1]) / 2, A.y + 6.5, xs[k + 1] - xs[k] - 2, { size: 3.6, bold: true, align: 'center', c: P.textCol }));
            for (let r = 0; r < n; r++) { const yy = A.y + hh + r * rh; g.line(A.x, yy, A.x + A.w, yy, { c: '#999999', w: 0.25 }); if (rh > 13) g.line(xs[2] + 2, yy + rh / 2, xs[3] - 2, yy + rh / 2, { c: '#dddddd', w: 0.15 }); }
            g.rect(A.x, A.y, A.w, A.h, { c: ink(P), w: 0.4 });
            xs.slice(1, -1).forEach(xx => g.line(xx, A.y, xx, A.y + A.h, { c: '#999999', w: 0.25 }));
            return 'A vocabulary list.';
          }
          const A = top(g, P, A0, 'Verb conjugation'), per = +P.vgPer, gap = 6, gh = (A.h - gap * (per - 1)) / per;
          const pr = PRON[P.vgLang].filter((p, i) => !(P.vgLang === 'es' && i === 4 && !P.vgVos)), names = listOf(P.vgNames), nt = P.vgTenses;
          for (let v = 0; v < per; v++) {
            const y0 = A.y + v * (gh + gap), s = Math.min(3.4, gh * 0.05 + 1.4);
            field(g, P, 'Verb:', A.x, A.x + A.w * 0.45, y0 + 4.5, s + 0.2); field(g, P, 'Meaning:', A.x + A.w * 0.5, A.x + A.w, y0 + 4.5, s + 0.2);
            const ty = y0 + 8, hh = 9, th = gh - 8, rh = (th - hh) / pr.length, pw = A.w * 0.22, tw = (A.w - pw) / nt;
            g.rect(A.x, ty, A.w, hh, null, '#e8ecef');
            for (let k = 0; k < nt; k++) {
              const tx = A.x + pw + k * tw;
              if (names[k]) fitFree(g, names[k], tx + tw / 2, ty + 6.2, tw - 3, { size: 3.4, bold: true, align: 'center', c: P.textCol });
              else { fit(g, 'Tense:', tx + 2, ty + 6, tw * 0.35, { size: 2.6, italic: true, c: GREY }); rule(g, P, tx + 2 + Math.min(g.textWidth('Tense:', 2.6), tw * 0.35) + 1.5, tx + tw - 2, ty + 6.6); }
            }
            pr.forEach((p, i) => {
              const yy = ty + hh + i * rh;
              g.line(A.x, yy, A.x + A.w, yy, { c: '#999999', w: 0.25 });
              if (i % 2) g.fillRect(A.x, yy, pw, rh, '#f5f5f5', 1);
              fitFree(g, p, A.x + 2, yy + rh / 2 + s * 0.35, pw - 4, { size: s, bold: true, c: COLS[0] });
            });
            g.rect(A.x, ty, A.w, th, { c: ink(P), w: 0.4 });
            for (let k = 0; k < nt; k++) g.line(A.x + pw + k * tw, ty, A.x + pw + k * tw, ty + th, { c: '#999999', w: k ? 0.25 : 0.4 });
          }
          return 'A conjugation grid.';
        });

      /* ======================================================================
         455 Dry-erase sleeve insert
         ====================================================================== */
      const NOD = ['In words', 'Tally marks', 'One before and one after', 'Even or odd?', 'Add 10', 'Take away 10', 'Expanded form', 'Draw it'];
      const WOD = ['Say it in syllables', 'What it means', 'Part of speech', 'Draw it', 'Use it in a sentence', 'A word that means the same', 'A word that means the opposite', 'Related words'];
      defTemplate(455, 'dry-erase', 'Dry-erase sleeve insert', ORG,
        'A full sheet with a light border to slide into a clear sleeve or sheet protector and write on with a dry-erase marker: blank, lines, a grid, handwriting lines, a number of the day or a word of the day.',
        [pSel('deKind', 'Inside', 'hand', [['blank', 'Blank'], ['lines', 'Lines'], ['grid', 'Grid'], ['hand', 'Handwriting lines'], ['nod', 'Number of the day'], ['wod', 'Word of the day']]),
          Object.assign(pLen('deGap', 'Line spacing or grid square', 10, 5, 25, 0.5), { on: P => P.deKind === 'lines' || P.deKind === 'grid' }),
          Object.assign(pLen('deHand', 'Handwriting line height', 18, 10, 40, 0.5), { on: P => P.deKind === 'hand' }), pBool('deName', 'Name box at the top', true), PRINT_TIPS.param()],
        (g, P, A) => {
          A = PRINT_TIPS.reserve(g, P, A, 'mat');
          const c = tint(ink(P), 0.35);
          g.poly(roundPts(A.x, A.y, A.w, A.h, 5), { c, w: 1.2 }, true); g.poly(roundPts(A.x + 2.5, A.y + 2.5, A.w - 5, A.h - 5, 3.5), { c: tint(ink(P), 0.6), w: 0.3 }, true);
          let B = { x: A.x + 7, y: A.y + 7, w: A.w - 14, h: A.h - 14 };
          if (P.deName) { field(g, P, 'Name:', B.x, B.x + B.w * 0.6, B.y + 5, 3.6); B = { x: B.x, y: B.y + 11, w: B.w, h: B.h - 11 }; }
          const k = P.deKind;
          if (k === 'lines') writeLines(g, P, B.x, B.y - P.deGap + 2, B.w, B.h + P.deGap - 2, P.deGap);
          else if (k === 'grid') g.grid(B, P.deGap, P.deGap, { minor: { c: tint(P.ink, 0.3), w: 0.15 } });
          else if (k === 'hand') {
            const H = P.deHand, row = H * 1.55, n = Math.max(1, Math.floor((B.h + H * 0.55) / row));
            for (let i = 0; i < n; i++) {
              const t = B.y + i * row, x0 = B.x, x1 = B.x + B.w;
              g.line(x0, t, x1, t, { c: P.ink, w: 0.3 }); g.line(x0, t + H / 2, x1, t + H / 2, { c: P.ink, w: 0.25, dash: [2, 1.5] });
              g.line(x0, t + H, x1, t + H, { c: ink(P), w: 0.45 });
              if (t + H * 1.4 <= B.y + B.h) g.line(x0, t + H * 1.4, x1, t + H * 1.4, { c: tint(P.ink, 0.5), w: 0.15, dash: [0.6, 1.2] });
            }
          } else if (k === 'nod' || k === 'wod') {
            const labels = k === 'nod' ? NOD : WOD, gap = 3, cw = (B.w - 2 * gap) / 3, ch = (B.h - 2 * gap) / 3;
            let j = 0;
            for (let i = 0; i < 9; i++) {
              const x = B.x + (i % 3) * (cw + gap), y = B.y + Math.floor(i / 3) * (ch + gap);
              if (i === 4) {
                g.rect(x, y, cw, ch, { c: ink(P), w: 0.8 }, tint(ink(P), 0.93));
                fit(g, k === 'nod' ? 'Number of the day' : 'Word of the day', x + cw / 2, y + 7, cw - 4, { size: 4.2, bold: true, align: 'center', c: ink(P) });
                g.rect(x + cw * 0.12, y + 11, cw * 0.76, ch - 15, { c: ink(P), w: 0.4 }, '#ffffff');
              } else {
                const t = labels[j++], cc = COLS[j % COLS.length];
                g.rect(x, y, cw, ch, { c: cc, w: 0.4 });
                fit(g, t, x + 2.5, y + 5.5, cw - 5, { size: 3.4, bold: true, c: cc });
              }
            }
          }
          return 'A dry-erase insert.';
        });

      // the Teaching area
      alsoIn('Teaching: reading and writing', ['desk-mats', 'sentence-starters', 'editing-checklists', 'anticipation-guide', 'close-reading', 'plot-arc']);
      alsoIn('Teaching: organizers and study skills', ['anticipation-guide', 'close-reading', 'bell-ringers', 'scratch-paper', 'study-grid', 'gallery-walk', 'project-proposal', 'dry-erase']);
      alsoIn('Teaching: social studies and languages', ['verb-grid']);
      alsoIn('Teaching: classroom management and forms', ['class-slips', 'makeup-work', 'role-cards', 'dry-erase', 'sentence-starters']);
      return { STEMS, ROLES };
    })();
