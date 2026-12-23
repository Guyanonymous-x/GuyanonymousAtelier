    /**
     * V10: sheets Dave asked for on 22 December 2026: Read it all first (905), People bingo (906) and the consent
     * lessons (907 to 911, one sheet for each grade level, so that the older pages never show under younger grades).
     * KIT holds what these and the other sheets of that day share.
     */
    const KIT = (() => {
      const M = METRIC, S = { cap: 'round', join: 'round', abs: 1 };
      // a pen that measures and draws nothing
      const hush = g => new Proxy(g, { get: (t, k) => (k === 'textWidth' || k === 'P' ? t[k] : k === 'layer' ? (n, f) => f() : () => undefined) });
      // draws at the largest scale that fits: draw(pen, u) returns the y it ends at
      function fill(g, bottom, draw, max, min) {
        const q = hush(g); let u = max || 1;
        while (u > (min || 0.4) && draw(q, u) > bottom + 0.01) u -= 0.015;
        draw(g, u); return u;
      }
      const wide = (g, s, size) => g.textWidth(s, size) * 1.07;      // bold letters are a little wider
      // the widths of Helvetica Bold, space to ~; a letter with an accent is as wide as the letter
      const HEAVY = '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
      const heavy = s => [...String(s)].reduce((t, c) => { const n = c.normalize('NFD').charCodeAt(0); return t + (n >= 32 && n < 127 ? HEAVY[n - 32] : '’‘'.includes(c) ? 278 : '“”'.includes(c) ? 500 : pdfTextWidth(c)); }, 0);
      const tw = (s, size, bold) => (bold ? heavy(s) : pdfTextWidth(String(s))) * size / 1000;
      const para = (g, s, x, y, w, size, o) => M.para(g, s, x, y, w, Object.assign({ size, lh: size * 1.32 }, o || {}));
      // the user's own words, not translated
      function wrapFree(s, w, size, bold) {
        const out = []; let cur = '';
        String(s || '').split(/\s+/).filter(Boolean).forEach(t => { const n = cur ? cur + ' ' + t : t; if (cur && tw(n, size, bold) > w) { out.push(cur); cur = t; } else cur = n; });
        if (cur) out.push(cur); return out;
      }
      // lines of a text at the largest size that fits a box; free: the user's own words
      function fitLines(g, s, w, h, max, o) {
        o = o || {}; let size = max, L = [];
        for (;;) {
          const k = o.bold ? 1.07 : 1; L = o.free ? wrapFree(s, w, size, o.bold) : M.wrapLines(g, s, w, size * k);
          const most = Math.max(0, ...L.map(t => (o.free ? tw(t, size) : g.textWidth(t, size)) * k));
          if (size < 1.6 || (most <= w && L.length * size * 1.22 <= h)) break;
          size *= 0.96;
        }
        return { size, L, h: L.length * size * 1.22 };
      }
      // a text in the middle of a box; returns the size it was set at
      function middle(g, s, x, y, w, h, max, o) {
        const q = fitLines(g, s, w, h, max, o), cx = x + w / 2, y0 = y + h / 2 - (q.L.length - 1) * q.size * 0.61;
        q.L.forEach((t, i) => g.text(t, cx, y0 + i * q.size * 1.22, Object.assign({}, o, { size: q.size, align: 'center', base: 'middle' })));
        return q.size;
      }
      // a list: numbers, dots or tick boxes; returns the y below it
      function list(g, items, x, y, w, size, o) {
        o = o || {}; const inset = o.inset || size * (o.kind === 'num' && items.length > 9 ? 2.05 : 1.6), gap = o.gap != null ? o.gap : size * 0.35;
        items.forEach((s, i) => {
          if (o.kind === 'num') g.text((o.from || 1) + i + '.', x + inset - size * 0.45, y, { size, bold: true, align: 'right', c: o.c, free: true });
          else if (o.kind === 'tick') g.rect(x, y - size * 0.82, size * 0.9, size * 0.9, { c: o.c, w: 0.3 });
          else g.circle(x + size * 0.5, y - size * 0.32, size * 0.15, null, o.c);
          y = para(g, s, x + inset, y, w - inset, size, { c: o.c, bold: o.bold }) + gap;
          if (o.lines) { for (let k = 0; k < o.lines; k++) { y += o.lineH; g.line(x + inset, y - o.lineH * 0.55, x + w, y - o.lineH * 0.55, { c: '#8a9bb0', w: 0.25 }); } y += o.lineH * 0.25; }
        });
        return y;
      }
      // the outline of a box with round corners
      function round(x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2); const pts = [], arc = (cx, cy, a0) => { for (let k = 0; k <= 6; k++) { const t = (a0 + k * 15) * Math.PI / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
        arc(x + w - r, y + r, -90); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90); arc(x + r, y + r, 180); return pts;
      }
      const box = (g, x, y, w, h, r, line, fillC) => g.poly(round(x, y, w, h, r), line || null, true, fillC);
      // "Name ______" on a line, to the width given
      function field(g, label, x, y, w, size, c) { g.text(label, x, y, { size, bold: true, c }); g.line(x + wide(g, label, size) + size * 0.5, y + size * 0.2, x + w, y + size * 0.2, { c, w: 0.3 }); }
      // the lines of a path written as in SVG (M L H V C S Q T A Z, large letters or small); at(x, y) places its points
      const PATH_N = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
      function path(d, at) {
        const out = []; let cur = null, x = 0, y = 0, sx = 0, sy = 0, hx = 0, hy = 0, was = '';
        const put = (a, b) => cur.push(at ? at(a, b) : [a, b]);
        const cubic = (a, b, c, e, X, Y) => { const p = x, q = y; for (let j = 1; j <= 12; j++) { const t = j / 12, u = 1 - t; put(u * u * u * p + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * X, u * u * u * q + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * Y); } hx = c; hy = e; x = X; y = Y; };
        const quad = (a, b, X, Y) => { const p = x, q = y; for (let j = 1; j <= 10; j++) { const t = j / 10, u = 1 - t; put(u * u * p + 2 * u * t * a + t * t * X, u * u * q + 2 * u * t * b + t * t * Y); } hx = a; hy = b; x = X; y = Y; };
        const arc = (rx, ry, large, sweep, X, Y) => { // a round or upright oval arc
          const px = (x - X) / 2, py = (y - Y) / 2, l = (px * px) / (rx * rx) + (py * py) / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
          const m = rx * rx * py * py + ry * ry * px * px, f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - m) / m)), cx = f * rx * py / ry, cy = -f * ry * px / rx, mx = (x + X) / 2 + cx, my = (y + Y) / 2 + cy;
          const a0 = Math.atan2((y - my) / ry, (x - mx) / rx); let a1 = Math.atan2((Y - my) / ry, (X - mx) / rx); if (sweep && a1 < a0) a1 += 2 * Math.PI; if (!sweep && a1 > a0) a1 -= 2 * Math.PI;
          for (let j = 1; j <= 14; j++) { const t = a0 + (a1 - a0) * j / 14; put(mx + rx * Math.cos(t), my + ry * Math.sin(t)); } x = X; y = Y; };
        (d.match(/[a-zA-Z][^a-zA-Z]*/g) || []).forEach(q => {
          const n = (q.slice(1).match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number), rel = q[0] === q[0].toLowerCase(), k0 = q[0].toUpperCase(), size = PATH_N[k0];
          if (k0 === 'Z') { cur.push(cur[0].slice()); x = sx; y = sy; was = 'Z'; return; }
          for (let i = 0; i + size <= n.length; i += size) {
            const v = n.slice(i, i + size), k = k0 === 'M' && i ? 'L' : k0, ox = rel ? x : 0, oy = rel ? y : 0;
            if (k === 'M') { cur = []; out.push(cur); x = sx = v[0] + ox; y = sy = v[1] + oy; put(x, y); }
            else {
              if (was === 'Z') { cur = []; out.push(cur); put(x, y); }
              if (k === 'L') { x = v[0] + ox; y = v[1] + oy; put(x, y); } else if (k === 'H') { x = v[0] + ox; put(x, y); } else if (k === 'V') { y = v[0] + oy; put(x, y); }
              else if (k === 'C') cubic(v[0] + ox, v[1] + oy, v[2] + ox, v[3] + oy, v[4] + ox, v[5] + oy);
              else if (k === 'S') cubic(/[CS]/.test(was) ? 2 * x - hx : x, /[CS]/.test(was) ? 2 * y - hy : y, v[0] + ox, v[1] + oy, v[2] + ox, v[3] + oy);
              else if (k === 'Q') quad(v[0] + ox, v[1] + oy, v[2] + ox, v[3] + oy);
              else if (k === 'T') quad(/[QT]/.test(was) ? 2 * x - hx : x, /[QT]/.test(was) ? 2 * y - hy : y, v[0] + ox, v[1] + oy);
              else if (k === 'A') arc(Math.abs(v[0]), Math.abs(v[1]), v[3], v[4], v[5] + ox, v[6] + oy);
            }
            was = k;
          }
        });
        return out;
      }
      function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
      function shuffle(items, next) { const a = items.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
      // whose help lines, laws and words for the curriculum to print: French and Canadian English: Canada; Spanish and US English: the United States; UK English: the UK
      const land = () => (I18N.cur === 'fr' ? 'ca' : I18N.cur === 'es' ? 'us' : I18N.spelling === 'us' || I18N.spelling === 'uk' ? I18N.spelling : 'ca');
      const LOOK = pSel('look', 'Version', 'colour', [['colour', 'Colour'], ['bw', 'Black and white']]);
      // the colours of a page in either version
      const tone = P => (P.look === 'bw' ? { bw: true, dark: '#000000', text: '#000000', soft: '#444444', line: '#555555', tint: '#ffffff' } : { bw: false, dark: '#1f3a5f', text: '#22303f', soft: '#4a5a6c', line: '#7c8aa1', tint: '#edf2f8' });
      const TINTS = ['#dcebfa', '#fdeccb', '#dff1e1', '#f9dcd8', '#e9e1f5', '#d8f0ef'];
      // the heading of a page for the teacher; returns the y below it
      function teacherHead(g, A, C, u, title, small) {
        const h = 12 * u; box(g, A.x, A.y, A.w, h, 2 * u, C.bw ? { c: C.dark, w: 0.4 } : null, C.bw ? '#ffffff' : C.dark);
        const s = 'For the teacher', w1 = g.textWidth(s, 3.4 * u); g.text(s, A.x + A.w - 4 * u, A.y + h / 2, { size: 3.4 * u, align: 'right', base: 'middle', c: C.bw ? C.dark : '#ffffff' });
        let z = 6 * u; while (z > 2 && wide(g, title, z) > A.w - w1 - 14 * u) z -= 0.1;
        g.text(title, A.x + 4 * u, A.y + h / 2, { size: z, bold: true, base: 'middle', c: C.bw ? C.dark : '#ffffff' });
        if (small) g.text(small, A.x, A.y + h + 5.2 * u, { size: 3.2 * u, c: C.soft });
        return A.y + h + (small ? 11 : 8) * u;
      }
      return { S, land, hush, fill, wide, tw, para, wrapFree, fitLines, middle, list, round, box, field, path, rng, shuffle, LOOK, tone, TINTS, teacherHead };
    })();

    // ---- Read it all first (905) ----
    (() => {
      const LEVELS = [
        { key: "g12", grades: "Grades 1 and 2", pt: 20, box: "Drawing box", sheets: [
          { v: "A", title: "Robot helper", lead: "Read every step first. Do not start yet. When you have read them all, you may begin.", right: "A name on the line and nothing else.",
            steps: ["Write your name on the line.", "Draw a robot in the box.", "Give your robot three buttons.", "Write the number that comes after 9.", "Draw a hat on your robot.", "Clap two times.", "You read all the steps! Do only step 1. Then put your pencil down and smile."] },
          { v: "B", title: "In the garden", lead: "Read every step first. Do not start yet. When you have read them all, you may begin.", right: "A name on the line and a sun in the box. No flower, bee or word.",
            steps: ["Write your name on the line.", "Draw a big flower in the box.", "Draw a bee next to the flower.", "Write a word that starts with b.", "Draw a sun in the box.", "Tap your desk three times.", "You read all the steps! Do only step 1 and step 5."] }] },
        { key: "g34", grades: "Grades 3 and 4", pt: 16, box: "Map or picture box", sheets: [
          { v: "A", title: "The treasure map", lead: "Explorers read the whole map before they set out. Read all the instructions before you do any of them. You have five minutes.", right: "A name on the line, and the paper turned over.",
            steps: ["Write your name on the line.", "Draw an island in the box. Make it as big as your hand.", "Put a small X in the middle of the island.", "Draw a palm tree to the left of the X.", "How many letters are in the word “treasure”? Write the number under the box.", "Add 14 and 9. Write the answer next to your palm tree.", "Say “Land ahead!” in a quiet voice.", "Draw a boat with two sails.", "Give your boat a name and write it on the side.", "You have read the whole map. Do only number 1. Then turn your paper over and wait quietly."] },
          { v: "B", title: "Ready for lift-off", lead: "Astronauts read the whole checklist before they press a button. Read all the instructions before you do any of them. You have five minutes.", right: "A name, a moon in the top right corner and three stars. No rocket, planets or numbers.",
            steps: ["Write your name on the line.", "Draw a rocket in the box.", "Give the rocket four round windows.", "Draw a moon in the top right corner of the box.", "Count backward from 10 to 0 in a whisper.", "Write the names of two planets under the box.", "Take 8 away from 30. Write the answer on the rocket.", "Draw three stars around the moon.", "Write one thing you would pack for a trip to space.", "The checklist is complete. Do only numbers 1, 4 and 8, and leave out the rest."] }] },
        { key: "g56", grades: "Grades 5 and 6", pt: 14, box: "Work space", sheets: [
          { v: "A", title: "Detective training", lead: "A good detective looks at all the evidence before acting. Read all of the instructions before you carry out any of them. You have six minutes.", right: "A full name on the line and nothing in the work space.",
            steps: ["Print your full name on the line.", "Choose a code name and write it in the work space.", "Draw a magnifying glass beside your code name.", "Multiply 12 by 7. Write the answer inside the magnifying glass.", "Write the word “clue” backward.", "Underline every word on this page that has the letter v in it.", "List three things you can see from your seat that are made of metal.", "Write the third month of the year and the number of days in it.", "Draw a fingerprint in the bottom left corner of the work space.", "Hum the first line of a song you know, very quietly.", "Write a sentence of exactly six words about a missing sandwich.", "Case closed. You now know all the instructions, so carry out only the first one. Then sit back and watch who else has solved the case."] },
          { v: "B", title: "The baker’s test", lead: "Bakers read the whole recipe before they switch on the oven. Read all of the instructions before you carry out any of them. You have six minutes.", right: "The date in the top right corner, the number 72 and a full name. No cookie, list or slogan.",
            steps: ["Print your full name on the line.", "Invent a new kind of cookie and write its name in the work space.", "Draw your cookie. Make it perfectly round.", "One batch makes 18 cookies. Write how many cookies four batches make.", "List five ingredients in alphabetical order.", "Cross out the ingredient you like least.", "Write a price for one cookie.", "Draw a box for your cookies with a bow on top.", "Write a slogan of no more than five words.", "Pretend to stir a bowl for five seconds.", "Write today’s date in the top right corner of the page.", "The recipe is finished. Carry out numbers 1, 4 and 11 only. Do them in the opposite order: 11 first, then 4, then 1."] }] },
        { key: "g79", grades: "Grades 7 to 9", pt: 14, box: "Work space", sheets: [
          { v: "A", title: "Before you enter the lab", lead: "In a laboratory, one missed line can spoil an experiment or hurt someone. Read all of the instructions before you carry out any of them. You have six minutes.", right: "A name and date, a blank work space and a pen across the top of the page.",
            steps: ["Print your name and the date on the line.", "In the work space, draw a beaker that is half full.", "Label the beaker with its volume: half of 250 mL.", "Write the chemical formula for water.", "List three pieces of safety equipment found in a science room.", "Draw an arrow from the beaker to the longest word in your list.", "Convert 3.5 metres to centimetres.", "Write the state of matter that has a fixed volume but no fixed shape.", "Circle every number that is written in digits on this page.", "Write one question you would like to test with an experiment.", "Name the variable you would change in that experiment.", "Put your initials in all four corners of the page.", "Raise your hand for three seconds, then lower it.", "You have read the full procedure. Carry out number 1 only. Leave the rest of the page blank and place your pen across the top of it."] },
          { v: "B", title: "Stage crew checklist", lead: "The crew reads the whole checklist before the curtain goes up, because one cue can change another. Read all of the instructions before you carry out any of them. You have six minutes.", right: "Numbers 1 and 5 only: a name and date, and 9:15 p.m. Number 13 cancels 2, 4, 6, 8, 10 and 12. Number 14 cancels 3, 7, 9 and 11.",
            steps: ["Print your name and the date on the line.", "In the work space, draw a stage seen from above.", "Mark the place where the audience sits.", "Write the title of an imaginary play.", "The show starts at 7:30 p.m. and lasts 105 minutes. Write the time it ends.", "List four props the play would need.", "Put a star beside the prop that would be hardest to find.", "Draw two spotlights on the stage.", "Write a warning the crew should give before the lights go out.", "Tickets cost $8 each. Write how much 45 tickets bring in.", "Write the first line of the play.", "Sign your name at the bottom of the page as stage manager.", "Cancel every instruction with an even number, except number 14.", "Cancel numbers 3, 7, 9 and 11 as well. Carry out what is left."] }] },
        { key: "g1012", grades: "Grades 10 to 12", pt: 13, box: "Response space", sheets: [
          { v: "A", title: "Practice exam: read before you write", lead: "Exams, contracts and application forms often place an important condition near the end. Read all of the instructions before you respond to any of them. You have eight minutes.", right: "Number 1, and two reasons for number 6. Everything else blank.",
            steps: ["Print your name, the date and the course on the line.", "Define the word “condition” in one sentence.", "Write two synonyms for “careful”.", "A jacket costs $80 and is reduced by 15%. Calculate the sale price.", "Name one form or document that you expect to sign in the next five years.", "Give two reasons why people sign documents without reading them.", "Sketch a line graph that rises, levels off and then falls.", "Give your graph a title and label both axes.", "Write a sentence that contains a semicolon.", "Rewrite the sentence from number 9 as two sentences.", "State one advantage and one disadvantage of a time limit.", "Choose any three of numbers 2 to 11 and write a short paragraph that connects them.", "Estimate how many words are on this page.", "Rank numbers 2 to 13 from easiest to hardest.", "This is the condition: answer number 1 and number 6 only. Anything else you write will not be marked."] },
          { v: "B", title: "Applying for the job", lead: "Employers use instructions like these to see who reads carefully. Read all of the instructions before you respond to any of them. You have eight minutes.", right: "A name and date, $468.00 and one interview question. No signature.",
            steps: ["Print your name and the date on the line.", "Write the title of a job you would like to have.", "List three skills that the job needs.", "Describe a time when you solved a problem, in two or three sentences.", "The job pays $19.50 an hour. Calculate the pay for a 24-hour week before deductions.", "Write the name of someone who could give you a reference, using an invented name.", "State the earliest date you could start.", "Write one question you would ask at an interview.", "Describe your ideal workplace in exactly ten words.", "Rewrite number 9 for a reader who is in a hurry.", "Draw a simple logo for the company.", "Explain why the company should choose you, in one sentence.", "List two things you should never put on an application form.", "Sign at the bottom of the page.", "To apply, complete numbers 1, 5 and 8 only. An application with any other answer will be returned. Do not sign the page."] }] }
      ];
      const HOW = ['Hand the sheets out face down. Say only: “Follow the instructions on the page.”',
        'Use version A first. In version A, only the first instruction counts. Version B is for later, when students know the trick. Its last lines ask for something different, so they still have to read them.',
        'Some students will be caught out. Keep it friendly, and do not show anyone’s paper to the class.',
        'For students who find reading hard, read the page aloud once from start to finish, or let them work with a partner.',
        'Skip any spoken or movement step that does not suit your class. None of them ask students to touch each other.'];
      const TALK = ['When did you find out what the last instruction said?', 'What made you want to start right away?', 'Where else does it matter to read everything first? Think of recipes, medicine, tests, games and tools.', 'What will you do differently next time?'];
      const K = KIT, levelOf = P => LEVELS.find(l => l.key === P.level) || LEVELS[1];
      defTemplate(905, 'read-it-all-first', 'Read it all first (following instructions)', 'Organizers, planning & forms',
        'A page of instructions with a surprise in the last one: students who read everything first have very little to do. Five grade levels, two versions each, and a teacher page with the correct result and questions to talk about.',
        [pSel('level', 'Grade level', 'g34', LEVELS.map(l => [l.key, l.grades])), pSel('version', 'Version', 'A', [['A', 'Version A: use this one first'], ['B', 'Version B: when students know the trick']]),
          pSel('type', 'Size of the print', '1', [['0.85', 'Smaller'], ['1', 'Normal'], ['1.2', 'Larger']]), pBool('teacher', 'Teacher page', true), K.LOOK],
        (g, P, A, pageIdx) => {
          const L = levelOf(P), sh = L.sheets.find(s => s.v === P.version) || L.sheets[0], C = K.tone(P), bottom = A.y + A.h;
          if (pageIdx === 1) {
            K.fill(g, bottom, (q, u) => {
              let y = K.teacherHead(q, A, C, u, 'Read it all first', L.grades); const size = 3.9 * u, head = s => { q.text(s, A.x, y + 2.5 * u, { size: 5 * u, bold: true, c: C.dark }); y += 9.5 * u; };
              y = K.para(q, 'These sheets practise one habit: reading all of the instructions before starting, when the page says to. The last instruction changes what students should do.', A.x, y, A.w, size, { c: C.text }) + 3 * u;
              head('How to use them'); y = K.list(q, HOW, A.x, y, A.w, size, { c: C.text }) + 2 * u;
              head('Talk about it afterward'); y = K.list(q, TALK, A.x, y, A.w, size, { c: C.text }) + 2 * u;
              head('What a correct page looks like');
              L.sheets.forEach(s => {
                const x = A.x + 13 * u, w = A.w - 17 * u, y0 = y - 4 * u; let yy = y + 1.5 * u;
                const inside = pen => { yy = y + 1.5 * u; pen.text(s.v, A.x + 6.5 * u, yy + 0.8 * u, { size: 6 * u, bold: true, align: 'center', c: C.dark }); pen.text(s.title, x, yy, { size, bold: true, c: C.dark }); yy = K.para(pen, s.right, x, yy + size * 1.4, w, size, { c: C.text }); };
                inside(K.hush(q)); K.box(q, A.x, y0, A.w, yy - y0 - 0.5 * u, 2 * u, { c: C.line, w: 0.3 }, C.tint); inside(q); y = yy + 5.5 * u;
              });
              return y - 5 * u;
            }, Math.min(1.5, A.w / 142));
            return 'Print the student page once for each student, and this page for yourself.';
          }
          const base = L.pt * 0.3528 * (+P.type || 1);
          K.fill(g, bottom, (q, u) => {
            const size = base * u, room = Math.max(A.h * 0.2, 40 * u); let y = A.y + 3.4 * u;
            q.text(L.grades, A.x, y, { size: 3.2 * u, c: C.soft }); q.text(TX('Version {1}', sh.v), A.x + A.w, y, { size: 3.2 * u, c: C.soft, align: 'right' });
            let z = 10 * u; while (z > 3 && K.wide(q, sh.title, z) > A.w) z -= 0.2;
            y += 11.5 * u; q.text(sh.title, A.x, y, { size: z, bold: true, c: C.dark }); y += 12 * u;
            K.field(q, 'Name', A.x, y, A.w, 4.8 * u, C.dark); y += 7 * u;
            const lead = Math.max(3.6 * u, size * 0.95), pad = 3.2 * u, lines = METRIC.wrapLines(q, sh.lead, A.w - 2 * pad, lead * 1.07), h = lines.length * lead * 1.32 + 2 * pad - lead * 0.25;
            K.box(q, A.x, y, A.w, h, 2.2 * u, C.bw ? { c: C.dark, w: 0.5 } : null, C.bw ? '#ffffff' : '#fdeccb');
            K.para(q, sh.lead, A.x + pad, y + pad + lead * 0.78, A.w - 2 * pad, lead, { bold: true, c: C.text }); y += h + size * 1.35;
            y = K.list(q, sh.steps, A.x, y, A.w, size, { kind: 'num', c: C.text, gap: size * 0.42 }) - size * 0.6;
            if (bottom - y >= room) { K.box(q, A.x, y, A.w, bottom - y - 0.4, 3 * u, { c: C.dark, w: 0.45 }); q.text(L.box, A.x + 3 * u, y + 5 * u, { size: 3.4 * u, c: C.soft }); }
            return y + room;
          }, Math.min(1.35, A.w / 185));
          return 'Tell students only to follow the instructions on the page. The surprise is in the last line.';
        }, { page: { mt: 14, mb: 14, ml: 16, mr: 16 }, pages: P => (P.teacher ? 2 : 1) });
    })();

    // ---- People bingo (906) ----
    (() => {
      const LEVELS = [
        { key: "k1", grades: "Kindergarten and Grade 1", side: 3,
          squares: ["likes apples", "has a pet", "can hop on one foot", "likes to draw", "can whistle", "likes the colour blue", "has a loose tooth", "likes rain", "can count to 20", "likes to sing", "has built a snowman", "likes dinosaurs", "can ride a bike or scooter", "likes pizza", "likes to swim", "has a favourite book", "can snap their fingers", "likes the colour green", "likes to dance", "has seen a rainbow", "likes carrots", "can say hello in another language", "likes trucks", "has planted a seed", "likes puzzles", "can clap a beat", "likes the colour red", "has seen a frog"] },
        { key: "g23", grades: "Grades 2 and 3", side: 4,
          squares: ["has a birthday in the summer", "has a birthday in the winter", "can say hello in two languages", "likes spicy food", "has read a book this week", "can do a cartwheel", "has held a worm", "likes math", "has slept in a tent", "likes mornings", "has made cookies", "has five letters in their first name", "can name four planets", "has collected rocks or shells", "likes to tell jokes", "plays a sport", "has flown a kite", "can tie a bow", "likes olives", "has been to a farm", "is wearing something green", "likes scary stories", "has grown a vegetable", "can hum a tune", "has the same favourite colour as you", "likes snow better than sand", "has made a paper airplane that flew well", "can jump rope", "likes board games", "has seen a shooting star", "can spell “because”", "has seen the moon in the daytime", "likes broccoli", "has written a letter or card", "can name three kinds of birds", "has helped cook supper"] },
        { key: "g46", grades: "Grades 4 to 6", side: 5,
          squares: ["has read more than one book in a series", "can name five rivers or lakes", "plays an instrument", "has the same birthday month as you", "can juggle or wants to learn", "has taught someone a game", "likes to be up early", "has made up a song", "can count to ten in another language", "has fixed something that was broken", "likes a food most people do not", "has been in a play or concert", "can solve a puzzle cube or wants to", "has caught a fish", "keeps a collection", "has cooked a meal", "would rather explore the ocean than space", "would rather explore space than the ocean", "has seen a wild animal close up", "likes to draw comics", "has a favourite scientist", "has ridden a horse", "can do a magic trick", "has stayed up to see a meteor or eclipse", "likes to write stories", "has built something out of wood", "knows a good riddle", "has paddled a canoe or kayak", "has more than seven letters in their first name", "has an unusual pet or wants one", "can say a tongue twister without a mistake", "has made a stop-motion or home video", "likes winter best", "has climbed a tree", "can name six countries", "has won or lost a very close game", "likes rainy days", "has tried to write code", "has knitted, sewn or woven something", "can draw a star without lifting the pencil", "has seen a sunrise this year", "has invented a game", "likes to take photos", "can play chess", "has helped a neighbour", "has a lucky number", "has walked across a long bridge", "can make a bird call", "remembers a dream from this week", "likes the same kind of music as you"] },
        { key: "g79", grades: "Grades 7 to 9", side: 5,
          squares: ["can name a song that improves their day", "has changed their mind about something this year", "has learned a skill from a video", "would rather live in the past than the future", "has cooked for other people", "prefers paper books to screens", "can say thank you in three languages", "has performed in front of an audience", "has a hobby nobody here knows about", "has volunteered", "likes a school subject you do not", "has stayed awake to finish a book", "can explain the rules of an unusual sport", "has repaired a bike", "has written a poem by choice", "has grown something they could eat", "would try an unusual food", "has been lost and found their way", "plays a strategy game", "has made a piece of clothing or jewellery", "can name the last film that made them laugh", "has a favourite podcast or radio show", "knows how to change a tire or wants to learn", "has met someone they admire", "can do a good impression", "has kept a plant alive for a year", "prefers mountains to beaches", "prefers beaches to mountains", "has built a computer, model or robot", "has a favourite word", "can read music", "has gone a whole day without a screen", "would go to Mars if asked", "has edited a video or photo", "can name a book everyone should read", "has tried a sport for the first time this year", "has a family recipe they like", "knows a constellation by sight", "has finished a puzzle of 500 pieces or more", "has taken apart something to see how it works", "likes to work in silence", "likes to work with music", "has coached or taught someone younger", "can type without looking", "has a goal for this term", "has seen a play, musical or live concert", "can fold an origami model", "has camped in the rain", "has asked a question that surprised a teacher", "shares a favourite food with you"] },
        { key: "g1012", grades: "Grades 10 to 12", side: 5,
          squares: ["has a plan for next year", "has no plan yet and is fine with that", "has had a job or volunteer role", "has read a book that changed their opinion", "can cook three different meals", "has given a speech", "would rather start a business than work for one", "can recommend a documentary", "has learned something from a mistake this month", "speaks or is learning another language", "has written to a company, politician or newspaper", "has a skill they taught themselves", "follows the news every day", "has mentored or tutored someone", "would live in another country for a year", "has a strong opinion about breakfast", "can explain a scientific idea in one minute", "has made something they are proud of", "has changed a course or a plan", "prefers a deadline to an open schedule", "keeps a journal, sketchbook or planner", "has organized an event", "can name a historical figure they would like to meet", "plays or follows a less common sport", "has a study method that works", "would choose a time machine over a teleporter", "would choose a teleporter over a time machine", "has visited a museum or gallery this year", "can play a song on an instrument", "has solved a problem with math outside school", "has tried meditation or yoga", "likes public transit", "has debated a topic from the side they disagree with", "knows basic first aid", "has designed a poster, website or logo", "has a favourite quotation", "has grown, built or sewn something useful", "can explain a news story from this week", "prefers working in a team", "prefers working alone", "has gone outside to look at the night sky this month", "has a favourite place to think", "has asked for advice and followed it", "can describe their ideal workday", "has finished something they wanted to quit", "has written code, a story or music", "can name a teacher who made a difference", "has read a contract or an agreement to the end", "wants to learn a trade or hands-on skill", "has an unusual talent"] }
      ];
      // things a classmate does on the spot; they are mixed in with the squares of the grade level
      const ACTS = { k1: ["will hop five times with you", "can make a silly face", "will clap a beat with you", "can stand on one foot"], g23: ["will do five jumping jacks with you", "will hum a tune for you", "can make you laugh without touching you", "will do a silly dance for ten seconds", "can balance on one foot for 20 seconds"], other: ["will do ten jumping jacks with you", "will sing or hum a line of a song for you", "can make you laugh without touching you", "will do a dance move for ten seconds", "can balance on one foot, eyes closed, for 10 seconds", "was born in the month just before or after yours"] };
      const K = KIT, levelOf = P => LEVELS.find(l => l.key === P.level) || LEVELS[2];
      const own = P => String(P.own || '').split(/\n+/).map(s => s.trim()).filter(Boolean).slice(0, 200);
      const freeMiddle = (P, side) => P.free && side % 2 === 1;
      const names = P => (P.who === 'list' ? namesFor(P).filter(Boolean) : []);
      const cardCount = P => (P.who === 'list' ? Math.max(1, names(P).length) : Math.max(1, Math.round(P.cards || 1)));
      // deals from a shuffled pile, so all squares are used about equally often, and no two cards of a set are the same
      let kept = { key: '', cards: [] };
      function deal(P) {
        const L = levelOf(P), side = +P.side || L.side, mine = own(P), pool = mine.length && P.mix === 'only' ? mine.map(s => [s, true]) : L.squares.concat(P.acts ? ACTS[L.key] || ACTS.other : []).map(s => [s, false]).concat(mine.map(s => [s, true]));
        const need = side * side - (freeMiddle(P, side) ? 1 : 0), count = cardCount(P), key = JSON.stringify([P.level, side, need, count, P.set, P.mix, P.acts, mine]);
        if (kept.key === key) return kept.cards;
        const next = K.rng(P.set * 7919 + L.squares.length * 31 + side), cards = [], seen = new Set(); let pile = [], tries = 0;
        while (cards.length < count) {
          const card = [];
          while (card.length < Math.min(need, pool.length)) {
            if (!pile.length) pile = K.shuffle(pool, next);
            const at = pile.findIndex(x => !card.includes(x));
            if (at < 0) { pile = pile.concat(K.shuffle(pool, next)); continue; }
            card.push(pile.splice(at, 1)[0]);
          }
          const mixed = K.shuffle(card.concat(Array(need - card.length).fill(null)), next), k = mixed.map(x => x && x[0]).join('|');
          if (seen.has(k) && tries++ < 400) continue;
          seen.add(k); cards.push(mixed);
        }
        kept = { key, cards }; return cards;
      }
      defTemplate(906, 'people-bingo', 'People bingo (find someone who…)', 'Games & puzzles',
        'An ice-breaker: students look for a classmate who fits each square and collect a signature. Every card in the set is different. Five grade levels, some “do it now” squares, your own squares, and a card with a name on it for each student on your class list.',
        [pSel('level', 'Grade level', 'g46', LEVELS.map(l => [l.key, l.grades])), pSel('side', 'Squares on a card', '0', [['0', 'The usual number for the grade'], ['3', '3 × 3'], ['4', '4 × 4'], ['5', '5 × 5']]),
          Object.assign(pSel('who', 'Cards to print', 'number', [['number', 'A number of cards'], ['list', 'One for each name on a class list']]), { rebuild: true }),
          Object.assign(pInt('cards', 'Number of cards', 24, 1, 40), { on: P => P.who !== 'list' }),
          Object.assign({}, NAME_PARAMS[0], { on: P => P.who === 'list' }), Object.assign({}, NAME_PARAMS[1], { on: P => P.who === 'list' && P.names === 'typed' }),
          Object.assign({}, NAME_PARAMS[2], { on: P => P.who === 'list' }), Object.assign({}, NAME_PARAMS[3], { on: P => P.who === 'list' }),
          pInt('set', 'Set number (another number: all new cards)', 1, 1, 9999),
          pSel('signs', 'One person may sign', '1', [['1', 'One square on a card'], ['2', 'Two squares on a card (small classes)'], ['0', 'As many squares as fit them']]),
          pBool('free', 'Free square in the middle', true), Object.assign(pBool('acts', 'Some “do it now” squares', true), { on: P => !(P.mix === 'only' && own(P).length) }), Object.assign(pText('own', 'Your own squares (one per line)', ''), { multi: true }),
          Object.assign(pSel('mix', 'Your own squares', 'add', [['add', 'Mixed with the ready-made squares'], ['only', 'Only these']]), { on: P => own(P).length > 0 }), K.LOOK],
        (g, P, A, pageIdx) => {
          const L = levelOf(P), side = +P.side || L.side, C = K.tone(P), cards = deal(P), card = cards[pageIdx % cards.length].slice(), u = Math.min(1.4, A.w / 180, A.h / 250), mid = (side * side - 1) / 2;
          if (freeMiddle(P, side)) card.splice(mid, 0, 'free');
          let y = A.y + 9 * u, z = 10 * u; while (z > 3 && K.wide(g, 'Find someone who…', z) > A.w) z -= 0.2;
          g.layer('Heading', () => {
            g.text('Find someone who…', A.x, y, { size: z, bold: true, c: C.dark }); y += 11 * u;
            const who = names(P)[pageIdx]; K.field(g, 'Name', A.x, y, A.w, 4.8 * u, C.dark); if (who) g.text(who, A.x + K.wide(g, 'Name', 4.8 * u) + 6 * u, y - 0.4 * u, { size: 5 * u, c: C.text, free: true });
            y += 8.5 * u;
            const size = 3.9 * u, how = [L.key === 'k1' || L.key === 'g23' ? 'Ask your classmates. When someone says yes, they write their name in the square.' : 'Find a classmate for each square and ask for one more detail. They sign the square.',
              P.signs === '1' ? 'Each person can sign only one square.' : P.signs === '2' ? 'Each person can sign up to two squares.' : 'A person can sign every square that fits them.'];
            how.forEach(s => { y = K.para(g, s, A.x, y, A.w, size, { c: C.text }); });
          });
          const foot = 6 * u, top = y - 1 * u, s = Math.min(A.w, A.y + A.h - foot - top) / side, hh = Math.min((A.y + A.h - foot - top) / side, s * 1.18), x0 = A.x + (A.w - s * side) / 2;
          g.layer('Squares', () => card.forEach((c, i) => {
            const x = x0 + (i % side) * s, yy = top + Math.floor(i / side) * hh, pad = s * 0.07, col = K.TINTS[(i % side + 2 * Math.floor(i / side)) % 6];
            if (c === 'free') { g.rect(x, yy, s, hh, { c: C.dark, w: 0.5 }, C.bw ? '#ffffff' : C.dark); K.middle(g, 'Free', x + pad, yy + pad, s - 2 * pad, hh - 2 * pad, s * 0.24, { bold: true, c: C.bw ? '#000000' : '#ffffff' }); return; }
            g.rect(x, yy, s, hh, { c: C.dark, w: 0.5 }, C.bw ? '#ffffff' : col);
            const line = yy + hh - pad * 1.3; g.line(x + pad, line, x + s - pad, line, { c: C.soft, w: 0.3 });
            if (c) K.middle(g, c[0], x + pad, yy + pad * 0.8, s - 2 * pad, hh - pad * 2.3 - hh * 0.17, Math.min(6.4 * u, s * (side === 3 ? 0.13 : 0.135)), { c: C.text, free: c[1] });
          }));
          g.text(L.grades, A.x, A.y + A.h - 1 * u, { size: 3 * u, c: C.soft }); g.text(TX('Set {1}, card {2}', P.set, pageIdx + 1), A.x + A.w, A.y + A.h - 1 * u, { size: 3 * u, c: C.soft, align: 'right' });
          return TX('{1} different cards. Play until someone has a full row, or until every square is signed.', cards.length);
        }, { page: { mt: 14, mb: 12, ml: 16, mr: 16 }, pages: cardCount });
    })();

    // ---- Consent lessons (907 to 911) ----
    (() => {
      const BEFORE = [
        ["Plan", [{"ca": "Check your province’s curriculum and your school’s rules on telling families and on students opting out.", "us": "Check your state’s curriculum and your school’s rules on telling families and on students opting out."}, "Tell students the topic the day before. Let anyone pass on a question or take a break without explaining.", "Do not ask for personal stories. Say “someone” or “a friend” in examples.", "Ask your school counsellor to be available on the day. One lesson is not enough, so return to the topic during the year."]],
        ["If a student tells you about harm", ["Stay calm, listen and say, “I’m glad you told me. It is not your fault.”", "Do not promise to keep it secret, do not press for details and do not contact the other person.", {"ca": "Follow your school’s steps and the reporting law in your province the same day. If someone is in danger, call 911.", "us": "Follow your school’s steps and the reporting law in your state the same day. If someone is in danger, call 911."}]],
        ["The four kinds in every grade", ["Two kinds are free. One is lively, and the other is quiet. Both count.", "Two kinds are not permission. In one, somebody kept pushing. In the other, somebody made a threat.", "Up to Grade 3 they are called big, calm, wobbly and trapped. From Grade 4 they are called full, calm, worn-down and cornered.", "One question works at every age: “What would have happened if this person had said no?”"]]
      ];
      const LEVELS = [
        { key: "k1", grades: "Kindergarten and Grade 1", title: "Ask, look and listen", time: "Lesson, about 20 minutes", 
          intro: "You are the boss of your body. Other people are the boss of theirs. So we ask first, and then we look and listen.", 
          kinds: [
            ["Big yes", "The person smiles and joins in right away.", ["“Want to build a tower?” “Yes! I’ll get the blocks!”", "Nina opens her arms for a hug as soon as you ask."], "Go ahead and have fun."],
            ["Calm yes", "The person is quiet and relaxed. They picked yes by themselves.", ["“May I hold your hand in line?” “All right.”", "“You can have the red crayon,” says Omar. “I’ll use blue.”"], "Go ahead, and be kind."],
            ["Wobbly yes", "The mouth says yes, but the face looks sad or unsure.", ["“Please, please, please?” begs Max. Ben whispers, “Fine.”", "Ella says yes to a tickle, but she pulls away."], "Stop. Say, “You can say no.”"],
            ["Trapped yes", "Someone was mean or scary, so the person thinks they have to.", ["“Give me the swing or you can’t come to my party.”", "“Let me, or I’ll pinch you.”"], "This is never fair. Tell a grown-up."]], 
          askTitle: "What kind of yes is it? Talk about it.", ask: [
            ["Ravi asks, “Can I sit with you?” Zoe pats the seat beside her.", "A big yes. Zoe did not even need words."],
            ["“Show me your drawing or I’ll rip it,” says Jon. Mei shows it.", "A trapped yes. Jon was unfair, and Mei can tell a grown-up."],
            ["Pia loves being spun around. Now she says, “No more.”", "Stop spinning right away. The yes is over."]], 
          words: ["No, thank you.", "Please stop now.", "I’d like a wave instead."], 
          help: "Did a touch or a secret make you feel bad? Tell a grown-up you trust. If they do not help, tell another one. You did nothing wrong.", 
          goal: "Children ask before they touch, notice how the answer looks and sounds, and know whom to tell.", 
          steps: [
            "Everyone stretches out their arms and turns slowly. That is the space each person is the boss of.",
            "Say yes in four ways: cheerful, calm, wobbly and scared. The class listens and says what they hear.",
            "In pairs, children take turns asking, “May I shake your hand?” After a yes or a no, the answer is, “Thanks for telling me.”",
            "Each child draws two or three grown-ups they could tell."], 
          watch: "Sometimes a parent, nurse or doctor has to help with washing, a bandage or a checkup. They should explain what they are doing, and it is never a secret." },
        { key: "g23", grades: "Grades 2 and 3", title: "Three clues to a real yes", time: "Lesson, about 30 minutes", 
          intro: "Before you borrow, hug, tickle or take a picture, ask. Then check three clues: the words, the voice and the body. If they do not match, wait.", 
          kinds: [
            ["Big yes", "All three clues match. The person can hardly wait.", ["“Race you to the fence?” Tariq is already running.", "You ask to see a friend’s new puppy, and they pull you through the door."], "Go ahead. Check that it stays fun for both of you."],
            ["Calm yes", "No cheering, but the person looks relaxed and made up their own mind.", ["“You pick the movie today,” says your sister, and she sits down beside you.", "Your partner says, “Sure, I can read first.”"], "Go ahead, and say thanks."],
            ["Wobbly yes", "The words say yes, but the voice is small or the body turns away. Often someone has asked too many times.", ["“Can I use your scooter? Can I? Can I?” “Okay, whatever.”", "“Don’t be boring! Everybody else is jumping off the wall.”"], "Stop. Say, “No is okay too,” and mean it."],
            ["Trapped yes", "The person says yes to stay out of trouble or to keep from being hurt.", ["“Carry my bag, or I’ll tell Kai what you said.”", "Two older kids stand in your way until you hand over your cards."], "This is not a yes. Get help from an adult."]], 
          askTitle: "What do you notice?", ask: [
            ["“Can I take your picture?” asks Noor. Eli shrugs and covers his face.", "Noor should put the camera away. A shrug is not a yes, and his hands say no."],
            ["Two friends are wrestling for fun. One says, “Enough.” The other laughs and holds on.", "The yes was for a game, and the game is over. Let go right away."],
            ["Grandpa would like a kiss goodbye. You do not feel like it.", "You can offer something else: a wave, a high five or “See you on Sunday!”"]], 
          words: ["Not today, thanks.", "I thought I wanted to, but I don’t.", "Please don’t ask me again."], 
          help: "Tell an adult you trust if someone keeps going after you say stop, or wants you to keep a touch secret. If that does not help, tell a different adult.", 
          goal: "Students compare words, voice and body to decide whether a yes is real.", 
          steps: [
            "Say “Sure” three ways: delighted, relaxed and miserable. What changed? Make a chart with three columns: words, voice and body.",
            "Read about the four kinds of yes. Students act one out without speaking, and the class guesses which it is.",
            "Practise both sides of a no: “No, thanks.” “Okay, thanks for telling me.”",
            "Talk through the three questions. Then each student writes down two adults they could go to."], 
          watch: "Keep the calm yes for small, everyday things such as taking turns. Good manners never require anyone to accept a hug or a kiss." },
        { key: "g46", grades: "Grades 4 to 6", title: "More than the word yes", time: "Lesson, about 45 minutes", 
          intro: "Consent is an agreement that someone makes freely. You need it for touch, and also for borrowing, sharing photos, joining games and passing on private information. Anyone can cancel their agreement, and then it is over.", 
          kinds: [
            ["Full yes", "There is energy in it. The person asks questions, adds ideas or starts right away.", ["“Want to make a video together?” “Yes, and I know just the song!”", "You offer a turn on your drums. Your friend is already holding the sticks."], "Go ahead, and check in as you go."],
            ["Calm yes", "It is quieter, but steady. The person had other choices and picked this one.", ["The team needs a goalie. Sami says, “I’ll take the first half.”", "“You can post it, as long as you leave my name off.”"], "Go ahead, and stick to what was agreed."],
            ["Worn-down yes", "The first answer was no, maybe or silence. The yes came only after begging, teasing or sulking.", ["After nine messages of “come onnn”, Dee joins the call she wanted to skip.", "“Real friends share passwords,” says Theo, and he ignores you until you do."], "That is not agreement. Back off and let it be a no."],
            ["Cornered yes", "The person was answering a threat, not a question.", ["“Give me your account, or the whole class sees your diary.”", "An older student blocks the doorway with one arm and asks for your lunch money."], "That is not agreement. Get help from an adult."]], 
          askTitle: "What would you do next?", ask: [
            ["Jay let you take a silly photo of him. That evening he writes, “Please don’t post it.”", "Do not post it. He agreed to be in a photo, not to show it to everyone."],
            ["Your friend greets everyone with a hug. Priya stands very still and waits for it to end.", "A still body is a message too. Your friend could ask, “Hug, fist bump or just hi?” and let Priya choose."],
            ["You ask a classmate to be your partner. “Um, maybe,” they say.", "Leave it open: “Tell me if you’d like to.” Then ask someone else."],
            ["Someone you met in a game asks for a private photo and says, “Don’t tell anyone.”", "Send nothing and stop answering. Keep the messages and show them to an adult you trust today."]], 
          words: ["That doesn’t work for me.", "I’ll tell you tomorrow.", "I know what I said. It’s different now.", "Okay, no problem."], 
          help: {"ca": "If someone pressures or threatens you, that person is doing wrong, not you. Talk to an adult you trust, or contact Kids Help Phone: call 1-800-668-6868 or text CONNECT to 686868.", "us": "If someone pressures or threatens you, that person is doing wrong, not you. Talk to an adult you trust, or contact Childhelp: call 1-800-422-4453, or text GO to the same number."}, 
          goal: "Students can tell whether a yes was given freely, face to face and online, and can take back their own.", 
          steps: [
            "Write on the board: “He said yes, so it’s fine.” Ask what else students would want to know before they agree.",
            "Read about the four kinds of yes. For each one, groups write what happened just before the yes.",
            "Each group chooses one of the four questions and acts out the next ten seconds, done well.",
            "Exit note: finish the sentence “I can tell it’s a real yes when…”"], 
          watch: "Stay with friends, family, sport and life online. Answer questions about sex within your curriculum, or save them for the health lesson." },
        { key: "g79", grades: "Grades 7 to 9", title: "What came before the yes?", time: "Lesson, about 45 minutes", 
          intro: "Two people can say the same word and mean opposite things. To understand a yes, look at what came before it. Was it a real question or a push? This matters with friends, on dates, in photos and in everything you share online.", 
          kinds: [
            ["Full yes", "Nobody had to talk the person into it. They lean in, add to the plan or say it first.", ["“Can I hold your hand?” A hand is already reaching for yours.", "“Dance on Friday?” “I was about to ask you!”"], "Go ahead, and keep checking in."],
            ["Calm yes", "Not thrilled, not worried. The person thought about it, knew that a no would go over fine, and had reasons of their own.", ["Your date’s cousin has a recital. You would not have picked it, and you do not mind going.", "“Meeting your parents makes me nervous, but let’s do it. I’ll tell you if I need to leave.”"], "Go ahead, and make it easy to stop."],
            ["Worn-down yes", "The no was there first. It got buried under guilt, sulking or one more “please”.", ["“After all I’ve done for you, I don’t even get a kiss?”", "You turn on location sharing because the arguments about it never end."], "That is not consent. Stop asking."],
            ["Cornered yes", "Saying no has a price, and both people know it.", ["“Send one, or your brother finds out where you were.”", "“If you leave me, I’ll hurt myself.”"], "That is not consent. Get help right away."]], 
          askTitle: "Think it over", ask: [
            ["Alex leans in for a kiss. Sam giggles, goes stiff and looks at the door.", "Stop there. Alex could say, “Too soon? That’s okay,” and move back. Nerves are not a yes."],
            ["“We kissed at the party, so why not now?”", "Because that was then. A yes covers one thing at one time. The next time needs its own."],
            ["Someone you are dating says, “If you trusted me, you’d send a picture.”", "Nobody has to prove trust with a picture. You can say no and leave it there. Sexual pictures of anyone under 18 can also be against the law."],
            ["You ask someone out. The answer is no. What do you say?", "Something short and kind, such as “Okay, thanks for telling me.” After that, no hints, no second try and no messages through friends."]], 
          words: ["I’d like us to stay friends.", "Not now, and please don’t wait for me.", "This isn’t okay for me anymore.", "What would you like to do?"], 
          help: {"ca": "Talk to an adult you trust, or contact Kids Help Phone: call 1-800-668-6868 or text CONNECT to 686868. If someone shares a private picture of you or threatens to, NeedHelpNow.ca explains how to get it taken down. In danger, call 911.", "us": "Talk to an adult you trust, or contact love is respect: call 1-866-331-9474 or text LOVEIS to 22522. If someone shares a private picture of you or threatens to, takeitdown.ncmec.org can help get it removed. In danger, call 911."}, 
          goal: "Students can spot pressure between friends and in dating, and can ask, say no and hear a no with respect.", 
          steps: [
            "Read two lines aloud: “Come on, don’t be like that” and “Either way is fine with me.” What does each one do to the listener?",
            "Read about the four kinds of yes. In pairs, students write one question that separates the top two from the bottom two. (For example: what would a no have cost?)",
            "Each small group takes one of the four questions and writes what both people could say next.",
            "Private exit note: something people say to wear others down, and what I could say instead."], 
          watch: "Use names that could be anyone’s, and use friendships as well as couples, so that everyone can join in. With anything sexual, treat doubt as a no." },
        { key: "g1012", grades: "Grades 10 to 12", title: "Was the yes free?", time: "Lesson, about 45 minutes", 
          intro: "“Nobody said no” is a low bar. People go quiet, freeze or agree just to get out of a situation. A better test is freedom: could this person have refused, changed the plan or left, and been fine afterward?", 
          kinds: [
            ["Full yes", "Interest runs both ways. Each person speaks up, suggests things and notices how the other is doing.", ["“I’ve been hoping to kiss you all evening.” “So what are you waiting for?”", "A friend suggests a weekend away. By the end of lunch you have a packing list."], "Go ahead, and keep paying attention."],
            ["Calm yes", "The answer comes from thought more than excitement. The person sets any limits they like and can drop out without a scene.", ["“I’m shy about holding hands at school. Let’s try it on the way home.”", "You are worn out, but it is your partner’s birthday dinner. You decide to go for an hour."], "Go ahead, within those limits."],
            ["Worn-down yes", "The answer was no, until no was treated as the wrong answer. Arguing, sulking or blaming did the rest.", ["“Not tonight,” says Jo. After an hour of sighing and arguing, Jo gives in to sex.", "Whenever Mika says no, the silent treatment lasts until Mika says sorry."], "That is not consent. Stop."],
            ["Cornered yes", "Someone has made refusing costly, with a threat, a job, a secret or a blocked door.", ["“Break up with me and everyone gets those pictures.”", "A manager gives the good shifts to people who go for drinks with him."], "That is not consent, and it may be a crime. Get help."]], 
          askTitle: "Discuss", ask: [
            ["Calm or worn-down: how could you tell the two apart?", "Look at what a no would have cost. If the person could have refused without anger, guilt or punishment, the yes was their own."],
            ["It is late at a party. Someone who can hardly stand says yes.", "There is no consent. A person who is too drunk or high to decide cannot agree to sex. Help them get somewhere safe."],
            ["“We’ve been together for a year. I don’t need to ask.”", "Being a couple settles nothing in advance. Each person can say no, or stop partway, on any day."],
            ["Looking back, you think you may have pushed someone. What now?", "Listen without defending yourself. Accept what they tell you, give them the space they ask for, and talk to an adult or a counsellor about doing better."]], 
          words: ["What would you like?", "Let’s stop. I’m not sure about this.", "No is my whole answer.", "I’m glad you said so."], 
          help: {"ca": "Kids Help Phone: call 1-800-668-6868 or text CONNECT to 686868. For private pictures that are shared or used as a threat: NeedHelpNow.ca. A doctor, a counsellor or a local sexual assault centre can also help. In danger, call 911.", "us": "love is respect: call 1-866-331-9474 or text LOVEIS to 22522. Crisis Text Line: text HOME to 741741. For private pictures that are shared or used as a threat: takeitdown.ncmec.org. A doctor, a counsellor or a local rape crisis centre can also help. In danger, call 911."}, 
          law: {"ca": "The law in Canada: the age of consent is 16. There are narrow exceptions for people close in age: a partner less than 5 years older at age 14 or 15, and less than 2 years older at age 12 or 13. A person aged 16 or 17 cannot consent to someone in a position of trust or authority, such as a teacher or coach, or in a relationship that is exploitative or one of dependency.", "us": "The law in the United States: each state sets its own rules. The age of consent is 16, 17 or 18, depending on the state. Some states also look at how far apart in age the two people are, and others do not. Look up the law in your own state, and ask a counsellor if anything is unclear."}, 
          goal: "Students can judge whether an agreement was free, and can explain the main points of the law.", 
          steps: [
            "Put “No means no” on the board. Whom does that rule miss? (People who freeze, go quiet or are afraid to refuse.)",
            "Read about the four kinds of yes. Groups write six short scenes and place them on a line from free to not free. The hard cases are the most useful.",
            "Discuss the four questions, then the box about the law.",
            "Write two or three sentences to a friend who says, “But I got a yes.”"], 
          watch: "Say it plainly: a calm yes is allowed, never owed. No one has a duty to touch a partner or to have sex. With sex, doubt means stop. Wearing someone down does harm and can be a crime." }
      ];
      // each country has its own help lines, law and sources: { ca, us } in the texts above, the UK below (English only)
      const SOURCES = { ca: ['Age of consent: Justice Canada, justice.gc.ca', 'Kids Help Phone, kidshelpphone.ca', 'Help with shared pictures: NeedHelpNow.ca, Canadian Centre for Child Protection'],
        us: ['Age of consent: Cornell Law School, law.cornell.edu', 'love is respect, loveisrespect.org', 'Childhelp, childhelphotline.org', 'Crisis Text Line, crisistextline.org', 'Help with shared pictures: Take It Down, takeitdown.ncmec.org, National Center for Missing and Exploited Children'] };
      // i18n-skip-start
      const UK = {
        sources: ['Age of consent: NSPCC, nspcc.org.uk', 'Childline and Report Remove, childline.org.uk', 'Rape Crisis England & Wales, rapecrisis.org.uk'],
        plan: 'Check your curriculum and your school’s rules on telling families and on withdrawing students from the lesson.',
        harm: 'Follow your school’s safeguarding steps the same day. If someone is in danger, call 999.',
        help: { g46: 'If someone pressures or threatens you, that person is doing wrong, not you. Talk to an adult you trust, or call Childline free at any time: 0800 1111.',
          g79: 'Talk to an adult you trust, or call Childline free at any time: 0800 1111. If someone shares a private picture of you or threatens to, Report Remove at childline.org.uk can help get it taken down. In danger, call 999.',
          g1012: 'Childline: call 0800 1111 or visit childline.org.uk, which also has Report Remove for private pictures that are shared or used as a threat. Rape Crisis England & Wales: call 0808 500 2222. A doctor or a counsellor can also help. In danger, call 999.' },
        law: 'The law in the UK: the age of consent is 16. It is a crime for an adult in a position of trust, such as a teacher, to have sexual contact with someone under 18 in their care, even if that person agrees. It is also against the law to share a sexual picture of anyone under 18.' };
      // i18n-skip-end
      const own = (v, uk) => (typeof v === 'string' || !v ? v : KIT.land() === 'uk' ? uk : v[KIT.land()] || v.ca);
      const NAMES = { k1: 'Consent lesson: kindergarten and grade 1', g23: 'Consent lesson: grades 2 and 3', g46: 'Consent lesson: grades 4 to 6', g79: 'Consent lesson: grades 7 to 9', g1012: 'Consent lesson: grades 10 to 12' };
      const DESCS = {
        k1: 'Ask, look and listen: young children learn to ask first, to notice how an answer looks and sounds, and to tell a grown-up. A student page, a teacher page with a lesson and answers, and a page to read before you teach.',
        g23: 'Words, voice and body: three clues that show whether a yes is real, with examples from play and belongings. A student page, a teacher page with a lesson and answers, and a page to read before you teach.',
        g46: 'Consent with friends, belongings, photos and online: what makes an agreement free, and how to take it back. A student page, a teacher page with a lesson and answers, and a page to read before you teach.',
        g79: 'Consent in friendship, dating and online: what came before the yes, how pressure works, and how to hear a no. A student page, a teacher page with a lesson and answers, and a page to read before you teach.',
        g1012: 'Was the yes free? Consent in dating and relationships, and the main points of the law in Canada, the US or the UK. A student page, a teacher page with a lesson and answers, and a page to read before you teach.' };
      const K = KIT, order = P => ['student'].concat(P.teacher ? ['teacher'] : [], P.before ? ['before'] : []);
      function head(q, s, x, y, u, C) { q.text(s, x, y, { size: 4.9 * u, bold: true, c: C.dark }); return y + 6.6 * u; }
      function student(g, P, A, L, C) {
        const young = L.key === 'k1', base = { k1: 4.7, g23: 4.3, g46: 4, g79: 3.8, g1012: 3.7 }[L.key], bottom = A.y + A.h;
        K.fill(g, bottom, (q, u) => {
          const size = base * u, go = C.bw ? '#000000' : '#2c7a4b', stop = C.bw ? '#000000' : '#b23a26'; let y = A.y + 3 * u;
          q.text(L.grades, A.x, y, { size: 3 * u, c: C.soft });
          let z = 8.6 * u; while (z > 3 && K.wide(q, L.title, z) > A.w) z -= 0.2;
          y += 10 * u; q.text(L.title, A.x, y, { size: z, bold: true, c: C.dark }); y += 9.5 * u;
          K.field(q, 'Name', A.x, y, A.w, 4.2 * u, C.dark); y += 8 * u;
          y = K.para(q, L.intro, A.x, y, A.w, size, { c: C.text }) + 0.5 * u;
          // the four kinds, two beside two: a full line for a free yes, a broken line for one that is not
          const gap = 4 * u, w = (A.w - gap) / 2, pad = 3.4 * u;
          for (let r = 0; r < 2; r++) {
            const cell = (pen, i, top) => {
              const kd = L.kinds[i], x = A.x + (i % 2) * (w + gap) + pad, cw = w - 2 * pad, c = i < 2 ? go : stop; let yy = top + pad + size * 0.95;
              pen.text(kd[0], x, yy, { size: size * 1.2, bold: true, c }); yy += size * 1.45;
              yy = K.para(pen, kd[1], x, yy, cw, size, { c: C.text }) + size * 0.35;
              yy = K.list(pen, kd[2], x, yy, cw, size, { c: C.text, gap: size * 0.2, inset: size }) + size * 0.25;
              return K.para(pen, kd[3], x, yy, cw, size, { bold: true, c }) - size * 0.9 + pad;
            };
            const h = Math.max(cell(K.hush(q), 2 * r, y), cell(K.hush(q), 2 * r + 1, y)) - y;
            [0, 1].forEach(k => { K.box(q, A.x + k * (w + gap), y, w, h, 2.5 * u, { c: r ? stop : go, w: 0.6, dash: r ? [2.4, 1.6] : null }, C.bw ? '#ffffff' : r ? '#fdf4f2' : '#f1f9f4'); cell(q, 2 * r + k, y); });
            y += h + gap;
          }
          y = head(q, L.askTitle, A.x, y + 4.5 * u, u, C);
          y = K.list(q, L.ask.map(a => a[0]), A.x, y, A.w, size, { kind: 'num', c: C.text, gap: 0, lines: 1, lineH: (young ? 8.5 : 7) * u }) + 2.5 * u;
          const words = pen => K.list(pen, L.words.map(s => TX('“{1}”', TX(s))), A.x, y + 7 * u, w, size, { c: C.text }), help = pen => K.para(pen, own(L.help, UK.help[L.key]), A.x + w + gap, y + 7 * u, w, size, { c: C.text });
          q.text('Words I can use', A.x, y, { size: 4.9 * u, bold: true, c: C.dark }); q.text('Getting help', A.x + w + gap, y, { size: 4.9 * u, bold: true, c: C.dark });
          y = Math.max(words(q), help(q));
          if (L.law) { const inside = pen => K.para(pen, own(L.law, UK.law), A.x + pad, y + pad + size * 0.6, A.w - 2 * pad, size, { c: C.text }) - size * 0.9 + pad, h = inside(K.hush(q)) - y; K.box(q, A.x, y, A.w, h, 2.5 * u, { c: C.soft, w: 0.4 }, C.tint); inside(q); y += h + size; }
          return y - size;
        }, Math.min(1.3, A.w / 180));
        return 'Read the teacher page before you use this page. Check your curriculum and your school’s rules first.';
      }
      function teacher(g, P, A, L, C) {
        K.fill(g, A.y + A.h, (q, u) => {
          const size = 3.9 * u; let y = K.teacherHead(q, A, C, u, L.title, L.grades) + 1 * u;
          y = head(q, 'Goal', A.x, y, u, C); y = K.para(q, L.goal, A.x, y, A.w, size, { c: C.text }) + 3 * u;
          y = head(q, L.time, A.x, y, u, C); y = K.list(q, L.steps, A.x, y, A.w, size, { kind: 'num', c: C.text }) + 2 * u;
          y = head(q, 'Suggested answers', A.x, y, u, C);
          L.ask.forEach((a, i) => { q.text(i + 1 + '.', A.x + size * 1.15, y, { size, bold: true, align: 'right', c: C.text, free: true }); y = K.para(q, a[0], A.x + size * 1.6, y, A.w - size * 1.6, size, { bold: true, c: C.text }); y = K.para(q, a[1], A.x + size * 1.6, y, A.w - size * 1.6, size, { c: C.text }) + size * 0.4; });
          y = head(q, 'Keep in mind', A.x, y + 2 * u, u, C); return K.para(q, L.watch, A.x, y, A.w, size, { c: C.text }) - size;
        }, Math.min(1.45, A.w / 145));
        return 'The answers are suggestions: listen to what students notice first.';
      }
      function before(g, P, A, L, C) {
        K.fill(g, A.y + A.h, (q, u) => {
          const size = 3.9 * u; let y = K.teacherHead(q, A, C, u, 'Before you teach this lesson') + 1 * u;
          y = K.para(q, 'Each lesson shows how to tell a free yes from one that was pushed or forced. The youngest students meet it in hugs, games and toys. Dating comes in at Grade 7, and sexual consent and the law at Grade 10. Nothing is graphic.', A.x, y, A.w, size, { c: C.text }) + 3 * u;
          BEFORE.forEach((b, i) => { y = head(q, b[0], A.x, y, u, C); y = K.list(q, b[1].map(s => own(s, i ? UK.harm : UK.plan)), A.x, y, A.w, size, { c: C.text }) + 2 * u; });
          y = head(q, 'Sources', A.x, y, u, C); y = K.list(q, own(SOURCES, UK.sources), A.x, y, A.w, size, { c: C.text }) + 1 * u;
          y = K.para(q, 'Laws, phone numbers and web addresses can change. These were checked on 22 December 2026.', A.x, y, A.w, size, { c: C.text }) + 1 * u;
          return K.para(q, 'The idea of sorting a yes into four kinds comes from Emily Nagoski’s work for adults. The names, wording, examples and lessons here are our own.', A.x, y, A.w, size, { c: C.soft }) - size;
        }, Math.min(1.45, A.w / 145));
        return 'Read this page before the lesson.';
      }
      LEVELS.forEach((L, i) => defTemplate(907 + i, 'consent-' + L.key, NAMES[L.key], 'Organizers, planning & forms', DESCS[L.key],
        [pBool('teacher', 'Teacher page', true), pBool('before', 'Page to read before you teach', true), K.LOOK],
        (g, P, A, pageIdx) => ({ student, teacher, before })[order(P)[pageIdx] || 'student'](g, P, A, L, K.tone(P)),
        { page: { mt: 12, mb: 12, ml: 15, mr: 15 }, pages: P => order(P).length }));
    })();
