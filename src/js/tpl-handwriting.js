    /**
     * HANDWRITING: printing and cursive tracing with stroke order and direction arrows,
     * word lists, word tracing, spelling / definition sheets, and maths practice with answer keys.
     *
     * Letters are drawn from pen strokes in "letter units": baseline y = 0, midline y = 1,
     * top (capitals, tall letters) y = 2, descender y = -1. Each stroke is a little path:
     *   M x y (move)  L x y (line)  C x1 y1 x2 y2 x y (curve)  A cx cy r a0 a1 (circle arc, degrees,
     *   anticlockwise when a1 > a0)  E cx cy rx ry a0 a1 (ellipse arc)  D x y (a dot).
     * The order of the strokes is the order children are taught, and each path runs in the pen's direction.
     */
    // ---------- print letters, ball-and-stick (Zaner-Bloser style) ----------
    const HW_PRINT = {
      a: [1, 'A .5 .5 .5 30 390', 'M 1 1 L 1 0'], b: [1, 'M 0 2 L 0 0', 'A .5 .5 .5 180 -180'], c: [1, 'A .5 .5 .5 40 320'],
      d: [1, 'A .5 .5 .5 30 390', 'M 1 2 L 1 0'], e: [1, 'M 0 .5 L 1 .5 A .5 .5 .5 0 320'], f: [.85, 'A .6 1.6 .3 30 180 L .3 0', 'M 0 1 L .75 1'],
      g: [1, 'A .5 .5 .5 30 390', 'M 1 1 L 1 -.6 A .55 -.6 .45 0 -160'], h: [1, 'M 0 2 L 0 0', 'M 0 .5 A .5 .5 .5 180 0 L 1 0'],
      i: [0, 'M 0 1 L 0 0', 'D 0 1.5'], j: [.7, 'M .7 1 L .7 -.6 A .25 -.6 .45 0 -160', 'D .7 1.5'], k: [.8, 'M 0 2 L 0 0', 'M .8 1 L 0 .4 L .8 0'],
      l: [0, 'M 0 2 L 0 0'], m: [1.4, 'M 0 1 L 0 0', 'M 0 .65 A .35 .65 .35 180 0 L .7 0', 'M .7 .65 A 1.05 .65 .35 180 0 L 1.4 0'],
      n: [1, 'M 0 1 L 0 0', 'M 0 .5 A .5 .5 .5 180 0 L 1 0'], o: [1, 'A .5 .5 .5 90 450'], p: [1, 'M 0 1 L 0 -1', 'A .5 .5 .5 180 -180'],
      q: [1, 'A .5 .5 .5 30 390', 'M 1 1 L 1 -1'], r: [.8, 'M 0 1 L 0 0', 'M 0 .55 A .45 .55 .45 180 50'],
      s: [.9, 'M .82 .85 C .67 1.05 .08 1.05 .08 .75 C .08 .45 .85 .55 .85 .25 C .85 -.05 .25 -.05 .05 .15'],
      t: [.7, 'M .35 1.7 L .35 0', 'M 0 1 L .7 1'], u: [1, 'M 0 1 L 0 .5 A .5 .5 .5 180 360', 'M 1 1 L 1 0'],
      v: [.9, 'M 0 1 L .45 0 L .9 1'], w: [1.2, 'M 0 1 L .3 0 L .6 1 L .9 0 L 1.2 1'], x: [.8, 'M 0 1 L .8 0', 'M .8 1 L 0 0'],
      y: [1, 'M 0 1 L .58 0', 'M 1 1 L .2 -1'], z: [.8, 'M 0 1 L .8 1 L 0 0 L .8 0'],
      A: [1.4, 'M .7 2 L 0 0', 'M .7 2 L 1.4 0', 'M .25 .7 L 1.15 .7'], B: [1.2, 'M 0 2 L 0 0', 'M 0 2 L .6 2 A .6 1.5 .5 90 -90 L 0 1', 'M 0 1 L .7 1 A .7 .5 .5 90 -90 L 0 0'],
      C: [1.9, 'E .95 1 .95 1 45 315'], D: [1.3, 'M 0 2 L 0 0', 'M 0 2 L .4 2 E .4 1 .9 1 90 -90 L 0 0'],
      E: [1, 'M 0 2 L 0 0', 'M 0 2 L 1 2', 'M 0 1 L .8 1', 'M 0 0 L 1 0'], F: [1, 'M 0 2 L 0 0', 'M 0 2 L 1 2', 'M 0 1 L .8 1'],
      G: [1.9, 'E .95 1 .95 1 40 360 L 1.15 1'], H: [1.2, 'M 0 2 L 0 0', 'M 1.2 2 L 1.2 0', 'M 0 1 L 1.2 1'],
      I: [.8, 'M .4 2 L .4 0', 'M 0 2 L .8 2', 'M 0 0 L .8 0'], J: [.9, 'M .9 2 L .9 .5 A .45 .5 .45 0 -180'],
      K: [1.1, 'M 0 2 L 0 0', 'M 1.1 2 L 0 .9 L 1.1 0'], L: [1, 'M 0 2 L 0 0 L 1 0'], M: [1.5, 'M 0 2 L 0 0', 'M 0 2 L .75 .6 L 1.5 2 L 1.5 0'],
      N: [1.2, 'M 0 2 L 0 0', 'M 0 2 L 1.2 0 L 1.2 2'], O: [1.9, 'E .95 1 .95 1 90 450'], P: [1.05, 'M 0 2 L 0 0', 'M 0 2 L .5 2 E .5 1.5 .55 .5 90 -90 L 0 1'],
      Q: [1.9, 'E .95 1 .95 1 90 450', 'M 1.1 .5 L 1.75 -.1'], R: [1.1, 'M 0 2 L 0 0', 'M 0 2 L .5 2 E .5 1.5 .55 .5 90 -90 L 0 1', 'M .45 1 L 1.1 0'],
      S: [1.3, 'M 1.2 1.7 C 1 2.1 .15 2.1 .15 1.5 C .15 .95 1.25 1.1 1.25 .5 C 1.25 -.1 .35 -.1 .05 .3'],
      T: [1.2, 'M .6 2 L .6 0', 'M 0 2 L 1.2 2'], U: [1.2, 'M 0 2 L 0 .6 E .6 .6 .6 .6 180 360 L 1.2 2'], V: [1.3, 'M 0 2 L .65 0 L 1.3 2'],
      W: [1.8, 'M 0 2 L .45 0 L .9 2 L 1.35 0 L 1.8 2'], X: [1.2, 'M 0 2 L 1.2 0', 'M 1.2 2 L 0 0'], Y: [1.2, 'M 0 2 L .6 1', 'M 1.2 2 L .6 1', 'M .6 1 L .6 0'],
      Z: [1.2, 'M 0 2 L 1.2 2 L 0 0 L 1.2 0'],
      0: [1.2, 'E .6 1 .6 1 90 450'], 1: [.3, 'M .15 2 L .15 0'], 2: [1.1, 'M .1 1.5 C .1 2.1 1.1 2.1 1.1 1.45 C 1.1 1 .3 .6 0 0 L 1.1 0'],
      3: [1.1, 'M .1 1.75 C .4 2.15 1.05 2 1.05 1.5 C 1.05 1.1 .6 1.05 .45 1.05 C .8 1.05 1.1 .9 1.1 .5 C 1.1 -.05 .35 -.1 .05 .25'],
      4: [1.1, 'M 0 2 L 0 .8 L 1.1 .8', 'M .85 2 L .85 0'], 5: [1.1, 'M .15 2 L .1 1.1 C .5 1.35 1.1 1.25 1.1 .6 C 1.1 -.1 .3 -.1 .05 .2', 'M .15 2 L 1 2'],
      6: [1.1, 'M .95 1.95 C .3 1.9 0 1.3 0 .6 E .55 .6 .55 .6 180 540'], 7: [1.1, 'M 0 2 L 1.1 2 L .35 0'],
      8: [1.1, 'M .95 1.75 C .75 2.1 .15 2.05 .15 1.55 C .15 1.05 1.05 1 1.05 .5 C 1.05 -.15 .05 -.15 .05 .5 C .05 1 .95 1.05 .95 1.75'],
      9: [1.05, 'E .55 1.45 .5 .55 30 390', 'M 1.05 1.45 L 1.05 0'],
      '.': [.2, 'D .1 0'], ',': [.2, 'M .15 .1 L 0 -.35'], '?': [1, 'M .05 1.55 C .05 2.1 1 2.1 1 1.55 C 1 1.1 .5 1.1 .5 .55', 'D .5 0'], '!': [.2, 'M .1 2 L .1 .5', 'D .1 0'],
      "'": [.2, 'M .1 2 L .1 1.5'], '"': [.4, 'M 0 2 L 0 1.5', 'M .4 2 L .4 1.5'], '-': [.7, 'M 0 .9 L .7 .9'], '+': [1, 'M .5 1.5 L .5 .5', 'M 0 1 L 1 1'],
      '=': [1, 'M 0 1.3 L 1 1.3', 'M 0 .7 L 1 .7'], ':': [.2, 'D .1 1', 'D .1 0'], ';': [.25, 'D .15 1', 'M .15 .1 L 0 -.35'],
      '(': [.5, 'M .5 2.1 C .05 1.5 .05 .3 .5 -.3'], ')': [.5, 'M 0 2.1 C .45 1.5 .45 .3 0 -.3'], '/': [.9, 'M .9 2 L 0 0'],
      '$': [1.1, 'M 1.0 1.6 C .85 1.95 .15 1.95 .15 1.45 C .15 1 1.05 1.1 1.05 .55 C 1.05 .05 .3 .05 .05 .35', 'M .55 2.2 L .55 -.2'],
      '%': [1.2, 'M 1.1 2 L .1 0', 'E .3 1.65 .25 .3 90 450', 'E .95 .35 .25 .3 90 450'],
      '#': [1.2, 'M .45 2 L .3 0', 'M .95 2 L .8 0', 'M 0 1.35 L 1.2 1.35', 'M 0 .65 L 1.2 .65'],
    };
    // Zaner-Bloser and HWT teach a b d g h m n p q r u without lifting the pencil ("pull down straight, push up, circle forward")
    // Spanish opening marks: ? and ! turned upside down, hanging from the midline below the baseline
    HW_PRINT['¿'] = [1, 'D .5 1', 'M .5 .45 C .5 -.1 0 -.1 0 -.55 C 0 -1.1 .95 -1.1 .95 -.55'];
    HW_PRINT['¡'] = [.2, 'D .1 1', 'M .1 .5 L .1 -1'];
    const HW_CONT = (() => {
      const out = Object.assign({}, HW_PRINT);
      'abdghmnpqru'.split('').forEach(ch => { const g = HW_PRINT[ch]; out[ch] = [g[0], g.slice(1).filter(s => !/^D/.test(s)).join(' ')].concat(g.slice(1).filter(s => /^D/.test(s))); });
      return out;
    })();
    // D'Nealian / precursive: one-stroke letters and "monkey tails"
    const HW_TAILED = (() => {
      const out = Object.assign({}, HW_CONT);
      out.k = [.85, 'M 0 2 L 0 0 L 0 .4 C .2 .9 .85 1.1 .75 .65 C .7 .45 .4 .45 .2 .45 C .5 .4 .55 0 .85 0'];
      out.y = [1, 'M 0 1 L 0 .5 A .5 .5 .5 180 360 L 1 1 L 1 -.6 A .55 -.6 .45 0 -160'];
      'adhilmntu'.split('').forEach(ch => {
        const g = out[ch].slice(); let tailed = false;
        for (let i = 1; i < g.length; i++) g[i] = g[i].replace(/L (-?[\d.]+) 0\s*$/, (m, x) => { tailed = true; return `L ${x} .25 C ${x} .02 ${+x + .12} -.02 ${+x + .32} .12`; });
        if (tailed) g[0] += .3; out[ch] = g;
      });
      return out;
    })();
    // ---------- cursive: each lowercase body starts where its lead-in stroke arrives; [width, exit high?, strokes…] ----------
    const OVAL = 'M .8 .85 C .65 1.05 .25 1 .25 .5 C .25 .05 .7 0 .85 .45';
    const LOOP = 'M .55 2 C .55 2.15 .3 2.1 .3 1.8';
    const EXIT = (x) => `C ${x} .03 ${x + .1} 0 ${x + .25} 0`;
    const HW_CURSIVE = {
      a: [1.15, 0, `${OVAL} L .9 1 L .9 .15 ${EXIT(.9)}`], b: [1, 1, `${LOOP} L .3 .3 C .3 0 .75 -.05 .8 .5 C .82 .85 .6 1 .5 .9 C .6 .95 .8 1 1 1`],
      c: [.95, 0, 'M .75 .85 C .6 1.05 .2 .95 .2 .5 C .2 .05 .6 0 .95 0'], d: [1.15, 0, `${OVAL} L .95 2 L .9 .15 ${EXIT(.9)}`],
      e: [.85, 0, 'M .25 .45 C .6 .55 .85 .7 .7 .9 C .55 1.05 .2 .85 .2 .45 C .2 .05 .55 0 .85 0'],
      f: [.9, 0, `${LOOP} L .3 -.9 C .3 -1.05 .6 -.95 .55 -.4 C .52 -.1 .7 0 .9 0`],
      g: [1.1, 0, `${OVAL} L .9 1 L .9 -.7 C .9 -1.1 .4 -1.1 .45 -.75 C .5 -.4 .8 -.1 1.1 0`],
      h: [1.15, 0, `${LOOP} L .3 0 C .4 .8 .9 1.1 .9 .5 L .9 .15 ${EXIT(.9)}`],
      i: [.75, 0, `M .5 1 L .5 .15 ${EXIT(.5)}`, 'D .55 1.45'], j: [.75, 0, 'M .5 1 L .5 -.7 C .5 -1.1 0 -1.1 .05 -.75 C .1 -.4 .4 -.1 .75 0', 'D .55 1.45'],
      k: [1.15, 0, `${LOOP} L .3 0 C .4 .8 1 1.05 .85 .7 C .75 .5 .45 .5 .55 .5 C .85 .45 .85 .2 .9 .1 C .95 0 1 0 1.15 0`],
      l: [.6, 0, `${LOOP} L .3 .15 C .3 .03 .4 0 .6 0`],
      m: [1.6, 0, `M .15 .7 C .25 1 .45 1 .45 .6 L .45 0 C .5 .8 .9 1.1 .9 .5 L .9 0 C .95 .8 1.35 1.1 1.35 .5 L 1.35 .15 ${EXIT(1.35)}`],
      n: [1.15, 0, `M .15 .7 C .25 1 .45 1 .45 .6 L .45 0 C .5 .8 .9 1.1 .9 .5 L .9 .15 ${EXIT(.9)}`],
      o: [1.1, 1, 'M .8 .85 C .65 1.05 .25 1 .25 .5 C .25 .05 .75 0 .8 .55 C .82 .85 .7 1 .65 .92 C .75 .97 .9 1 1.1 1'],
      p: [1.1, 0, 'M .5 1 L .45 -1 L .5 .3 C .6 .9 1 1 .95 .5 C .9 .05 .6 0 .5 .1 C .7 0 .9 0 1.1 0'],
      q: [1.2, 0, `${OVAL} L .9 1 L .9 -.9 C .9 -1.05 .75 -1 .85 -.6 C .95 -.2 1 0 1.2 0`],
      r: [.95, 0, `M .45 1.12 C .55 1 .62 .95 .76 .97 L .7 .15 ${EXIT(.7)}`], s: [.95, 0, 'M .5 1.08 C .85 .6 .95 .2 .6 .03 C .45 -.03 .28 .05 .3 .18 C .45 .05 .7 0 .95 0'],
      t: [.8, 0, `M .55 1.6 L .5 .15 ${EXIT(.5)}`, 'M .25 1 L .85 1'], u: [1.15, 0, `M .4 1 L .4 .3 C .4 0 .8 0 .85 .5 L .9 1 L .9 .15 ${EXIT(.9)}`],
      v: [1.1, 1, 'M .15 .7 C .25 1 .45 1 .45 .6 C .45 .2 .6 0 .75 .3 C .8 .5 .8 .85 .75 1 C .85 .95 .95 1 1.1 1'],
      w: [1.45, 1, 'M .3 1 C .25 .3 .35 0 .5 0 C .65 0 .7 .3 .72 .7 C .75 .3 .85 0 1 0 C 1.15 0 1.2 .5 1.15 .95 C 1.2 .95 1.3 1 1.45 1'],
      x: [.95, 0, 'M .15 .7 C .25 1 .5 1 .55 .6 C .6 .2 .7 0 .95 0', 'M .85 .95 L .25 .05'],
      y: [1.1, 0, 'M .15 .7 C .25 1 .45 1 .45 .6 C .45 .2 .6 0 .9 .4 L .9 1 L .9 -.7 C .9 -1.1 .4 -1.1 .45 -.75 C .5 -.4 .8 -.1 1.1 0'],
      z: [1.05, 0, 'M .15 .8 C .35 1.05 .85 1 .7 .7 L .35 .15 C .6 .2 .75 .05 .75 -.3 C .75 -.9 .35 -1 .35 -.75 C .35 -.4 .8 -.1 1.05 0'],
      // capitals: [width, joins to the next letter?, strokes…]
      A: [1.55, 1, 'M 1.3 1.6 C 1.1 2.1 .15 2 .15 .9 C .15 0 .95 .05 1.2 .8 L 1.35 2 L 1.3 .15 C 1.3 .03 1.4 0 1.55 0'],
      B: [1.4, 0, 'M .1 1.8 C .3 2.05 .6 2.05 .55 1.6 L .5 .05 C .4 -.05 .15 0 .15 .2', 'M .55 1.6 C .8 2.15 1.4 2 1.2 1.4 C 1.1 1.1 .8 1.05 .7 1.05 C 1.1 1.05 1.35 .8 1.3 .45 C 1.25 0 .7 -.05 .5 .2'],
      C: [1.35, 1, 'M 1.1 1.7 C 1.15 2.05 .65 2.1 .35 1.7 C .05 1.3 .05 .5 .3 .2 C .6 -.05 1.1 0 1.35 0'],
      D: [1.6, 0, 'M .6 1.9 L .45 .3 C .4 0 .1 0 .1 .2 C .1 .4 .6 .1 1 .1 C 1.5 .2 1.6 1.4 1.3 1.8 C 1 2.15 .3 2.05 .2 1.7'],
      E: [1.3, 1, 'M 1 1.75 C 1 2.05 .3 2.05 .35 1.55 C .4 1.2 .8 1.1 .75 1.05 C .2 1 .05 .6 .25 .25 C .45 -.05 1 0 1.3 0'],
      F: [1.4, 0, 'M .2 1.8 C .5 2.05 1 1.85 1.4 2', 'M .9 1.95 L .7 .3 C .65 0 .3 -.05 .1 .25', 'M .5 1 L 1.1 1.05'],
      G: [1.2, 0, 'M .3 .6 C .4 1.6 1.1 2.3 1.15 1.7 C 1.15 1.3 .9 1 .8 1 C 1.05 1 1.15 .7 1.1 .3 C 1.05 0 .5 -.1 .3 .25'],
      H: [1.4, 1, 'M .1 1.8 C .3 2 .5 2 .45 1.5 L .3 0', 'M 1.3 2 L 1.15 .15 C 1.15 .03 1.25 0 1.4 0', 'M .35 .9 C .7 1.2 1 .8 1.2 1.1'],
      I: [1.2, 0, 'M .2 .9 C .6 1.3 1 1.7 1.2 2 C .9 2.05 .7 1.6 .65 .8 C .6 .1 .35 -.05 .1 .15'],
      J: [1.2, 1, 'M .2 .9 C .6 1.3 1 1.7 1.2 2 C .9 2.05 .75 1.5 .7 .8 L .65 -.6 C .6 -1.05 .2 -1 .35 -.6 C .5 -.2 .8 -.05 1.2 0'],
      K: [1.35, 1, 'M .1 1.8 C .3 2 .5 2 .45 1.5 L .3 0', 'M 1.3 1.95 C 1.1 1.8 .7 1.2 .45 1 C .8 1 .9 .8 .95 .4 C 1 .1 1.1 0 1.35 0'],
      L: [1.35, 1, 'M .9 1.5 C 1.1 2 .8 2.1 .65 1.9 C .45 1.6 .5 .6 .3 .15 C .2 -.05 0 0 .1 .15 C .25 .3 .6 0 .9 0 C 1.1 0 1.2 0 1.35 0'],
      M: [1.7, 1, 'M .1 .1 C .2 1 .35 2.05 .5 1.9 C .65 1.75 .55 .6 .5 0 C .6 1 .8 2 .95 1.9 C 1.1 1.8 1 .6 .95 0 C 1.05 1 1.25 1.95 1.4 1.85 C 1.55 1.7 1.45 .4 1.45 .15 C 1.45 .03 1.55 0 1.7 0'],
      N: [1.25, 1, 'M .1 .1 C .2 1 .35 2.05 .5 1.9 C .65 1.75 .55 .6 .5 0 C .6 1 .8 2 .95 1.9 C 1.1 1.8 1 .4 1 .15 C 1 .03 1.1 0 1.25 0'],
      O: [1.3, 0, 'M 1 1.85 C .7 2.15 .1 1.8 .1 1 C .1 .1 1 0 1.15 .8 C 1.25 1.5 1.1 2 .85 1.95 C .9 2.1 1.1 2.05 1.3 1.9'],
      P: [1.4, 0, 'M .55 1.95 L .4 0', 'M .55 1.95 C .9 2.15 1.4 2 1.3 1.5 C 1.2 1 .6 .95 .45 1.1'],
      Q: [1.25, 0, 'M .2 1.5 C .3 2 1.1 2.1 1 1.4 C .9 .8 .5 .3 .1 .05 C .3 .3 .6 0 .8 0 C 1 0 1.1 .05 1.25 .15'],
      R: [1.4, 1, 'M .55 1.95 L .4 0', 'M .55 1.95 C .9 2.15 1.4 2 1.3 1.5 C 1.2 1 .6 .95 .5 1.1 C .9 1 1 .7 1.05 .4 C 1.1 .1 1.2 0 1.4 0'],
      S: [1.2, 0, 'M .1 .1 C .4 .8 .7 1.5 1.1 2 C .7 1.7 .5 1.4 .8 1.1 C 1.2 .7 1 0 .5 0 C .25 0 .1 .15 .2 .3 C .25 .35 .3 .3 .3 .25'],
      T: [1.5, 0, 'M .2 1.75 C .45 2.1 1 1.85 1.5 2', 'M 1 1.95 L .75 .3 C .7 0 .3 -.05 .15 .25'],
      U: [1.35, 1, 'M .2 1.6 C .4 2.1 .6 1.9 .5 1.4 L .4 .4 C .35 0 .9 -.05 1 .5 L 1.15 1.95 L 1.1 .15 C 1.1 .03 1.2 0 1.35 0'],
      V: [1.55, 0, 'M .2 1.6 C .4 2.1 .6 1.9 .55 1.4 C .5 .9 .6 0 .75 0 C .9 .2 1.1 1.4 1.3 2 C 1.35 1.95 1.45 1.95 1.55 1.95'],
      W: [1.85, 0, 'M .2 1.6 C .4 2.1 .6 1.9 .5 1.4 C .4 .5 .5 0 .6 0 C .75 0 .8 .8 .85 1.4 C .9 .6 1 0 1.15 0 C 1.3 0 1.4 1.2 1.6 2 C 1.65 1.95 1.75 1.95 1.85 1.95'],
      X: [1.25, 1, 'M .2 1.7 C .4 2.1 .7 2 .75 1.4 C .8 .7 .9 0 1.25 0', 'M 1.15 1.95 L .25 .05'],
      Y: [1.3, 1, 'M .2 1.6 C .4 2.1 .6 1.9 .5 1.4 L .4 .4 C .35 0 .9 -.05 1 .5 L 1.15 1.95 L 1.05 -.7 C 1 -1.1 .55 -1.05 .65 -.7 C .75 -.35 1 -.1 1.3 0'],
      Z: [1.2, 1, 'M .2 1.75 C .5 2.1 1.25 2.05 1 1.6 L .3 .2 C .6 .3 .9 .2 .9 -.2 C .9 -.8 .5 -1 .5 -.75 C .5 -.4 .9 -.1 1.2 0'],
    };
    const PRINT_STYLES = {
      zb: { name: 'Zaner-Bloser manuscript', set: HW_CONT, slant: 0 },
      hwt: { name: 'Handwriting Without Tears print (vertical, double lines)', set: HW_CONT, slant: 0, guides: 'double' },
      bs: { name: 'Traditional ball and stick (pencil lifts between sticks and circles)', set: HW_PRINT, slant: 0 },
      dn: { name: "D'Nealian manuscript (slanted, monkey tails)", set: HW_TAILED, slant: 10 },
      pre: { name: 'Precursive / Foundation (UK, Australia: exit flicks)', set: HW_TAILED, slant: 3 },
    };
    const CURSIVE_STYLES = {
      zbc: { name: 'Zaner-Bloser cursive', slant: 12 },
      dnc: { name: "D'Nealian cursive", slant: 15 },
      hwtc: { name: 'Handwriting Without Tears cursive (vertical)', slant: 0, guides: 'double' },
      palmer: { name: 'Palmer Method', slant: 30, asc: 1.5, desc: 1.4 },
      spencer: { name: 'Spencerian (shaded)', slant: 38, asc: 2, desc: 1.8, shade: true },
    };
    // ---------- path engine ----------
    const HW_CACHE = new Map();
    function hwParse(str) {
      const key = str; if (HW_CACHE.has(key)) return HW_CACHE.get(key);
      const t = str.trim().split(/[\s,]+/); let i = 0, cur = null; const pts = []; let dot = null;
      const num = () => +t[i++];
      const arc = (cx, cy, rx, ry, a0, a1) => { const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 6)); for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * DEG; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } cur = pts[pts.length - 1]; };
      while (i < t.length) {
        const c = t[i++];
        if (c === 'M') { cur = [num(), num()]; pts.push(cur); }
        else if (c === 'L') { const p = [num(), num()]; if (cur) for (let k = 1; k <= 6; k++) pts.push([cur[0] + (p[0] - cur[0]) * k / 6, cur[1] + (p[1] - cur[1]) * k / 6]); else pts.push(p); cur = p; }
        else if (c === 'C') { const a = [num(), num()], b = [num(), num()], p = [num(), num()]; for (let k = 1; k <= 16; k++) { const s = k / 16, u = 1 - s; pts.push([u * u * u * cur[0] + 3 * u * u * s * a[0] + 3 * u * s * s * b[0] + s * s * s * p[0], u * u * u * cur[1] + 3 * u * u * s * a[1] + 3 * u * s * s * b[1] + s * s * s * p[1]]); } cur = p; }
        else if (c === 'A') { const cx = num(), cy = num(), r = num(), a0 = num(), a1 = num(); arc(cx, cy, r, r, a0, a1); }
        else if (c === 'E') { const cx = num(), cy = num(), rx = num(), ry = num(), a0 = num(), a1 = num(); arc(cx, cy, rx, ry, a0, a1); }
        else if (c === 'D') { dot = [num(), num()]; }
      }
      const out = dot ? { dot } : { pts };
      HW_CACHE.set(key, out); return out;
    }
    // A glyph for character ch in a family; returns { w, strokes:[{pts}|{dot}], hi, join, lower }
    function hwGlyph(ch, fam, style, enterHigh) {
      if (fam === 'cursive') {
        const g = HW_CURSIVE[ch];
        if (g) {
          const lower = ch >= 'a' && ch <= 'z';
          const strokes = g.slice(2).map(hwParse);
          if (lower) { // lead-in stroke from the baseline (or the midline after b, o, v, w) to where the letter's body starts
            const b0 = strokes[0].pts[0], y0 = enterHigh ? 1 : 0, lead = [];
            const c1 = [b0[0] * 0.5, y0], c2 = enterHigh ? [b0[0] * 0.8, (1 + b0[1]) / 2] : [b0[0] * 0.85, b0[1] * 0.55];
            for (let k = 0; k <= 12; k++) { const s = k / 12, u = 1 - s; lead.push([3 * u * u * s * c1[0] + 3 * u * s * s * c2[0] + s * s * s * b0[0], u * u * u * y0 + 3 * u * u * s * c1[1] + 3 * u * s * s * c2[1] + s * s * s * b0[1]]); }
            strokes[0] = { pts: lead.concat(strokes[0].pts.slice(1)), brk: [lead.length - 1] }; // the lead-in swoop is a movement of its own
          }
          return { w: g[0], strokes, hi: lower && !!g[1], join: lower || !!g[1], lower };
        }
        const p = HW_PRINT[ch]; if (!p) return null;
        return { w: p[0] + .5, strokes: p.slice(1).map(hwParse), x0: .25, hi: false, join: false };
      }
      const set = (style && style.set) || HW_PRINT, p = set[ch] || HW_PRINT[ch];
      if (!p) return null;
      return { w: p[0], strokes: p.slice(1).map(hwParse), hi: false, join: false };
    }
    // Map letter units to the page: (x, y) → page mm
    function hwMap(style, ox, base, u) {
      const asc = style.asc || 1, desc = style.desc || 1, tn = Math.tan((style.slant || 0) * DEG);
      return (x, y) => { const Y = y > 1 ? 1 + (y - 1) * asc : (y < 0 ? y * desc : y); return [ox + (x + Y * tn) * u, base - Y * u]; };
    }
    function hwArrowHead(g, p, q, size, col) {
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      g.poly([[q[0] + ux * size * 0.6, q[1] + uy * size * 0.6], [q[0] - ux * size * 0.5 - uy * size * 0.5, q[1] - uy * size * 0.5 + ux * size * 0.5], [q[0] - ux * size * 0.5 + uy * size * 0.5, q[1] - uy * size * 0.5 - ux * size * 0.5]], null, true, col);
    }
    // Draw one glyph. mode: 'model' (solid with numbered starts and arrows), 'trace' (dashed), 'solid'.
    // o: { col, w, arrows, starts, dash, alpha, numbers }; returns the advance in mm
    function hwDraw(g, P, glyph, style, ox, base, u, mode, o) {
      o = o || {};
      const map = hwMap(style, ox + (glyph.x0 || 0) * u, base, u);
      const w = o.w || Math.max(0.35, u * (mode === 'trace' ? 0.07 : 0.1));
      const col = o.col || (mode === 'trace' ? (P.traceCol || '#9a9a9a') : (P.letterCol || P.ink));
      glyph.strokes.forEach((s, k) => {
        if (s.dot) {
          const [x, y] = map(s.dot[0], s.dot[1]);
          if (mode === 'trace') g.circle(x, y, w * 0.9, { c: col, w: w * 0.6, dash: o.dash }); else g.circle(x, y, w * 0.9, null, col);
          return;
        }
        const pts = s.pts.map(p => map(p[0], p[1]));
        if (mode === 'model' && style.shade) { // Spencerian shades: heavier on downstrokes
          const segs = []; for (let i = 1; i < pts.length; i++) { const dy = pts[i][1] - pts[i - 1][1], L = Math.hypot(pts[i][0] - pts[i - 1][0], dy) || 1; segs.push([pts[i - 1], pts[i], dy / L]); }
          segs.forEach(([a, b, d]) => g.line(a[0], a[1], b[0], b[1], { c: col, w: w * (1 + 2.2 * Math.max(0, d) ** 2), cap: 'round', abs: true }));
        } else g.poly(pts, { c: col, w, dash: mode === 'trace' ? (o.dash || [u * 0.13, u * 0.11]) : null, cap: 'round', join: 'round', abs: true, a: o.alpha });
      });
      // Published convention (Zaner-Bloser, D'Nealian, HWT charts): a thin arrow drawn BESIDE each stroke,
      // following it and ending in an arrowhead, and a tiny stroke-order number beside the starting point.
      if (o.arrows || o.starts || o.stops || o.numbers === true) {
        const ARC = P.arrowCol || '#8a8a8a', full = P.arrowLen !== 'short', d = Math.max(0.7, u * 0.2), num = Math.max(1.5, u * 0.3) * (o.markScale || 1), dotR = Math.max(0.45, w * 0.75);
        const lineW = Math.max(0.12, num * 0.07); // one thickness for arrows, number circles and their joining lines
        const segDist = (p, poly) => { if (poly.length === 1) return Math.hypot(poly[0][0] - p[0], poly[0][1] - p[1]); let m = Infinity; for (let i = 1; i < poly.length; i++) { const a = poly[i - 1], b = poly[i], vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1, t = clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / L2, 0, 1); m = Math.min(m, Math.hypot(a[0] + t * vx - p[0], a[1] + t * vy - p[1])); } return m; };
        const polysOf = glyph.strokes.map(s => s.dot ? [map(s.dot[0], s.dot[1])] : s.pts.map(p => map(p[0], p[1])));
        const all = [].concat(...polysOf.filter(pl => pl.length > 1));
        const gc = all.length ? [all.reduce((a, p) => a + p[0], 0) / all.length, all.reduce((a, p) => a + p[1], 0) / all.length] : [ox, base];
        const arrowsDone = [], numReq = [], heads = [];
        const nearArrows = (pts, lim) => pts.some(p => arrowsDone.some(a => segDist(p, a) < lim));
        // Every arrowed movement gets its own number, counted in the order the movements are made
        let seq = 0; const label = o.numbers !== false && P.strokeNums !== false;
        glyph.strokes.forEach((s, k) => {
          if (s.dot) { const [x, y] = map(s.dot[0], s.dot[1]); seq++; numReq.push({ t: seq, a: [x, y], tg: [-1, 0], n: [0.6, -0.8], dot: true }); return; }
          // mapped points, densified so arrows can start and stop anywhere along a straight line
          const pts = [], brkAt = new Set(); s.pts.forEach((p, oi) => { const q = map(p[0], p[1]); const l = pts[pts.length - 1]; if (s.brk && s.brk.includes(oi)) brkAt.add(l && Math.hypot(q[0] - l[0], q[1] - l[1]) <= 1e-4 ? pts.length - 1 : pts.length + Math.max(0, Math.ceil(Math.hypot(q[0] - (l || q)[0], q[1] - (l || q)[1]) / (d * 0.4))) - 1); if (!l) { pts.push(q); return; } const D = Math.hypot(q[0] - l[0], q[1] - l[1]); if (D <= 1e-4) return; const n = Math.ceil(D / (d * 0.4)); for (let i = 1; i <= n; i++) pts.push([l[0] + (q[0] - l[0]) * i / n, l[1] + (q[1] - l[1]) * i / n]); });
          if (pts.length < 2) return;
          // Split the stroke into motions at sharp turns ("pull down | push up | circle forward"): one arrow each
          const pieces = []; let cur = [pts[0]];
          for (let i = 1; i < pts.length; i++) {
            cur.push(pts[i]);
            if (i < pts.length - 1) { const a = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]], b = [pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]]; const cs = (a[0] * b[0] + a[1] * b[1]) / ((Math.hypot(...a) * Math.hypot(...b)) || 1); if (cs < -0.25 || brkAt.has(i)) { pieces.push(cur); cur = [pts[i]]; } }
          }
          pieces.push(cur);
          // A retrace that carries on into a new shape (b: push up, then circle forward) is two motions
          for (let pi = 1; pi < pieces.length; pi++) {
            const pc = pieces[pi], prev = pieces[pi - 1]; let j = 1;
            while (j < pc.length && segDist(pc[j], prev) < d * 0.3) j++;
            if (j > 2 && j < pc.length - 2) {
              // only where the pen turns as it leaves the line (b's bowl), not where it carries straight on (cursive a's down stroke into its tail)
              const k1 = Math.max(0, j - 3), k2 = Math.min(pc.length - 1, j + 3), v1 = [pc[j - 1][0] - pc[k1][0], pc[j - 1][1] - pc[k1][1]], v2 = [pc[k2][0] - pc[j - 1][0], pc[k2][1] - pc[j - 1][1]];
              const cs = (v1[0] * v2[0] + v1[1] * v2[1]) / ((Math.hypot(...v1) * Math.hypot(...v2)) || 1);
              let turn = 0; for (let q = j; q < pc.length - 1; q++) { const a1 = Math.atan2(pc[q][1] - pc[q - 1][1], pc[q][0] - pc[q - 1][0]), a2 = Math.atan2(pc[q + 1][1] - pc[q][1], pc[q + 1][0] - pc[q][0]); let da = a2 - a1; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; turn += da; }
              if (cs < 0.87 || Math.abs(turn) > Math.PI * 0.7) pieces.splice(pi, 1, pc.slice(0, j), pc.slice(j - 1));
            }
          }
          let prevSide = 0, prevPts = null, numbered = false;
          pieces.forEach((pc, pi) => {
            const nrm = pc.map((p, i) => { const a = pc[Math.max(0, i - 1)], b = pc[Math.min(pc.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
            // Outside the letter (away from its centre); a motion that retraces the last one goes on the other side
            let side = 0; pc.forEach((p, i) => { side += (p[0] - gc[0]) * nrm[i][0] + (p[1] - gc[1]) * nrm[i][1]; });
            let s1 = side >= 0 ? 1 : -1;
            // option: arrows inside / under curves (a piece that bends away from its chord by more than an arrow gap)
            if (P.arrowSide === 'inside' && pc.length > 2) { const a = pc[0], b = pc[pc.length - 1], cl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const dev = Math.max(...pc.map(p => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / cl)); if (dev > d * 1.2 || cl < d) { let bend = 0; pc.forEach((p, i) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; bend += (p[0] - m[0]) * nrm[i][0] + (p[1] - m[1]) * nrm[i][1]; }); s1 = bend >= 0 ? -1 : 1; if (cl < d) s1 = -(side >= 0 ? 1 : -1); } }
            let retrace = false;
            if (prevPts) { const mid = pc[Math.floor(pc.length / 2)]; if (prevPts.some(q => Math.hypot(q[0] - mid[0], q[1] - mid[1]) < d * 0.6)) { s1 = prevSide; retrace = true; } }
            if (!o.arrows) { prevSide = s1; prevPts = pc; return; }
            // the letter's other lines: other strokes and the other motions of this stroke
            const others = polysOf.filter((pl, kk) => kk !== k && pl.length > 1).concat(pieces.filter(q => q !== pc));
            const hitsLetter = q => others.some(pl => segDist(q, pl) < d * 0.7);
            // Fits an arrow on one side: from the start of the movement (cursive: the lead-in at the bottom left) to its end,
            // pulling the ends in only where they would run into another arrow or another line of the letter
            // cursive lowercase: arrow 1 always starts at the bottom-left start of the lead-in, as on a
            const lockStart = k === 0 && pi === 0 && !!s.brk;
            const fit = (sg, free) => {
              const off = pc.map((p, i) => [p[0] + sg * d * nrm[i][0], p[1] + sg * d * nrm[i][1]]);
              const cum = [0]; for (let i = 1; i < off.length; i++) cum.push(cum[i - 1] + Math.hypot(off[i][0] - off[i - 1][0], off[i][1] - off[i - 1][1]));
              const L = cum[cum.length - 1], gap = Math.min(L * 0.1, d * 0.6);
              let t0 = lockStart ? Math.min(gap, d * 0.25) : gap, t1 = full ? L - gap : Math.min(L - d * 0.3, t0 + Math.max(d * 1.6, Math.min(L * 0.5, u * 0.7)));
              const cut = () => off.filter((p, i) => cum[i] >= t0 && cum[i] <= t1);
              let seg = cut();
              const bad = q => !free && (nearArrows([q], d * 0.75) || hitsLetter(q));
              for (let tries = 0; tries < 12 && !lockStart && seg.length >= 2 && bad(seg[0]); tries++) { t0 += d * 0.35; seg = cut(); }
              for (let tries = 0; tries < 12 && seg.length >= 2 && bad(seg[seg.length - 1]); tries++) { t1 -= d * 0.35; seg = cut(); }
              return { sg, off, cum, L, seg, t0, t1, keep: seg.length >= 2 ? t1 - t0 : 0 };
            };
            let F = fit(s1);
            const L = F.L;
            if (L < d * 1.5) { prevSide = s1; prevPts = pc; if (pi === 0) { seq++; numbered = true; numReq.push({ t: seq, a: pc[0], tg: [0, 1], n: [s1 * nrm[0][0], s1 * nrm[0][1]] }); } return; }
            // crowded on this side (a crossbar next to the stem's arrow): try the other side
            if (!retrace && F.keep < L * 0.7) { const G = fit(-s1); if (G.keep > F.keep) F = G; }
            // nowhere clear (a crossbar with the stem's arrow on both sides): draw it across from its true start, as the charts do
            if (F.keep < Math.min(d * 1.2, L * 0.4)) F = fit(F.sg, true);
            s1 = F.sg; prevSide = s1; prevPts = pc;
            let { seg, t0, cum } = F;
            if (seg.length < 2 || F.keep < Math.min(d * 1.2, L * 0.4)) return;
            // an arrowhead that would overlap another one is moved a little back along its own line
            const hs = Math.max(0.9, u * 0.22), clash = q => heads.some(h => Math.hypot(h[0] - q[0], h[1] - q[1]) < hs * 1.25);
            let segLen = 0; for (let k = 1; k < seg.length; k++) segLen += Math.hypot(seg[k][0] - seg[k - 1][0], seg[k][1] - seg[k - 1][1]);
            for (let back = 0; clash(seg[seg.length - 1]) && back < segLen * 0.5;) {
              const a = seg[seg.length - 2], b = seg[seg.length - 1], sl = Math.hypot(b[0] - a[0], b[1] - a[1]), step = hs * 0.25;
              if (sl > step * 1.2) { seg = seg.slice(0, -1).concat([[b[0] + (a[0] - b[0]) * step / sl, b[1] + (a[1] - b[1]) * step / sl]]); back += step; }
              else if (seg.length > 2) { seg = seg.slice(0, -1); back += sl; }
              else break;
            }
            g.poly(seg, { c: ARC, w: lineW, cap: 'round', join: 'round', abs: true }); hwArrowHead(g, seg[seg.length - 2], seg[seg.length - 1], hs, ARC);
            heads.push(seg[seg.length - 1]);
            arrowsDone.push(seg);
            seq++; numbered = true;
            const i0 = Math.max(0, cum.findIndex(c => c >= t0)), tx = seg[1][0] - seg[0][0], ty = seg[1][1] - seg[0][1], tl = Math.hypot(tx, ty) || 1;
            numReq.push({ t: seq, a: seg[0], tg: [tx / tl, ty / tl], n: [s1 * nrm[i0][0], s1 * nrm[i0][1]], own: seg });
          });
          const st = pts[0], dl = Math.hypot(pts[1][0] - st[0], pts[1][1] - st[1]) || 1, tg = [(pts[1][0] - st[0]) / dl, (pts[1][1] - st[1]) / dl];
          if (o.starts) g.circle(st[0], st[1], dotR, null, P.mono ? '#000000' : '#2e9e4f');
          if (o.stops) { const en = pts[pts.length - 1]; if (P.mono) g.circle(en[0], en[1], dotR, { c: '#000000', w: Math.max(0.12, dotR * 0.35), abs: true }, '#ffffff'); else g.circle(en[0], en[1], dotR, null, '#d0312d'); }
          if (!o.arrows || !numbered) { seq++; numReq.push({ t: seq, a: st, tg, n: [-tg[1], tg[0]] }); }
        });
        // Numbers go in last, each at the tail of its arrow, in the first nearby spot that is clear of
        // the other numbers, every arrow and the letter itself
        if (label) {
          const ring = P.numCircle !== false, placed = [], rN = num * (ring ? 0.62 : 0.45);
          const clearance = (x, y, own) => {
            let m = Infinity;
            placed.forEach(q => { m = Math.min(m, Math.hypot(q[0] - x, q[1] - y) - 2 * rN - 0.2); });
            arrowsDone.forEach(a => {
              // the circle may touch the base of its own arrow, but not the rest of it
              const aa = a === own ? a.filter(p => Math.hypot(p[0] - a[0][0], p[1] - a[0][1]) > rN * 2.2) : a;
              if (aa.length > 1) m = Math.min(m, segDist([x, y], aa) - rN - 0.15);
            });
            polysOf.forEach(pl => { m = Math.min(m, segDist([x, y], pl) - rN - w / 2 - 0.15); });
            return m;
          };
          numReq.forEach(r => {
            const [ax, ay] = r.a, [tx, ty] = r.tg, [nx, ny] = r.n, c = [];
            // first choice: touching the base of the arrow (behind it, then turned towards its outer side or inner side)
            [[-1, 0], [-0.7, 0.7], [0, 1], [-0.7, -0.7], [0, -1]].forEach(([bt, bn]) => { const k = rN + 0.05; c.push([ax + (bt * tx + bn * nx) * k, ay + (bt * ty + bn * ny) * k]); });
            // then nearby spots, joined to the base by a short line: behind the tail, beside the start on the outer side, further out
            [1.2, 1.7].forEach(f => [[-0.8, 0.25], [0, 0.95], [-0.75, 0.95], [0.6, 1.0], [1.2, 1.0], [-1.3, 0], [1.8, 1.0], [-1.2, 0.8]].forEach(([bt, bn]) => c.push([ax + (bt * tx + bn * nx) * num * f, ay + (bt * ty + bn * ny) * num * f])));
            [[0, -0.95], [-0.75, -0.95], [0.8, -1.0]].forEach(([bt, bn]) => c.push([ax + (bt * tx + bn * nx) * num, ay + (bt * ty + bn * ny) * num]));
            let best = c[0], bestM = -Infinity;
            for (const [x, y] of c) { const m = clearance(x, y, r.own); if (m >= 0) { best = [x, y]; bestM = m; break; } if (m > bestM) { bestM = m; best = [x, y]; } }
            placed.push(best);
            // a circle that could not touch its arrow is joined to the arrow's base by a short line
            const gap = Math.hypot(best[0] - ax, best[1] - ay);
            if (gap > rN + 0.3 && !r.dot) g.line(best[0] + (ax - best[0]) / gap * rN, best[1] + (ay - best[1]) / gap * rN, ax, ay, { c: ARC, w: lineW, abs: true });
            // each number sits in its own small circle
            if (ring) g.circle(best[0], best[1], rN, { c: ARC, w: lineW, abs: true }, '#ffffff');
            g.text(String(r.t), best[0], best[1] + num * 0.04, { size: num * (ring ? (r.t > 9 ? 0.66 : 0.8) : 1), align: 'center', base: 'middle', bold: true, c: ARC });
          });
        }
      }
      return glyph.w * u;
    }
    // Lay out a word; returns [{glyph, x}] and total width (letter units)
    // Accented letters (é, ü, ñ, ç ...): the plain letter with its mark drawn above (or the cedilla below)
    function hwAccented(ch, fam, style, enterHigh) {
      const d = ch.normalize('NFD'); if (d.length < 2) return null;
      const gl = hwGlyph(d[0], fam, style, enterHigh); if (!gl) return null;
      const up = d[0] !== d[0].toLowerCase(), y0 = up ? 2.12 : (d[0] === 'i' || d[0] === 'j' ? 1.25 : 1.22), h = 0.3;
      const cx = fam === 'cursive' && gl.lower ? gl.w * 0.62 : (gl.x0 || 0) + (gl.w - (gl.x0 ? 0.5 : 0)) / 2;
      const f = n => (+n).toFixed(3), marks = [];
      for (const m of d.slice(1)) {
        if (m === '\u0301') marks.push(`M ${f(cx - 0.08)} ${f(y0)} L ${f(cx + 0.14)} ${f(y0 + h)}`);
        else if (m === '\u0300') marks.push(`M ${f(cx + 0.08)} ${f(y0)} L ${f(cx - 0.14)} ${f(y0 + h)}`);
        else if (m === '\u0302') marks.push(`M ${f(cx - 0.17)} ${f(y0)} L ${f(cx)} ${f(y0 + h)} L ${f(cx + 0.17)} ${f(y0)}`);
        else if (m === '\u030C') marks.push(`M ${f(cx - 0.17)} ${f(y0 + h)} L ${f(cx)} ${f(y0)} L ${f(cx + 0.17)} ${f(y0 + h)}`);
        else if (m === '\u0308') marks.push(`D ${f(cx - 0.18)} ${f(y0 + 0.12)}`, `D ${f(cx + 0.18)} ${f(y0 + 0.12)}`);
        else if (m === '\u0303') marks.push(`M ${f(cx - 0.22)} ${f(y0 + 0.05)} C ${f(cx - 0.12)} ${f(y0 + 0.3)} ${f(cx + 0.02)} ${f(y0 + 0.02)} ${f(cx + 0.1)} ${f(y0 + 0.15)} C ${f(cx + 0.14)} ${f(y0 + 0.22)} ${f(cx + 0.2)} ${f(y0 + 0.25)} ${f(cx + 0.24)} ${f(y0 + 0.22)}`);
        else if (m === '\u030A') marks.push(`A ${f(cx)} ${f(y0 + 0.14)} 0.11 0 360`);
        else if (m === '\u0327') marks.push(`M ${f(cx)} 0 L ${f(cx)} -0.12 C ${f(cx + 0.18)} -0.14 ${f(cx + 0.18)} -0.34 ${f(cx - 0.08)} -0.32`);
      }
      if (!marks.length) return gl;
      const own = d[0] === 'i' || d[0] === 'j' ? gl.strokes.filter(st => !st.dot) : gl.strokes; // the mark replaces the dot of i and j
      return Object.assign({}, gl, { strokes: own.concat(marks.map(hwParse)) });
    }
    function hwWord(word, fam, style) {
      const out = []; let x = 0, prev = null;
      for (const ch of String(word)) {
        if (ch === ' ') { x += fam === 'cursive' ? 0.9 : 1; prev = null; continue; }
        const gl = hwGlyph(ch, fam, style, prev && prev.hi) || hwAccented(ch, fam, style, prev && prev.hi);
        if (!gl) { x += 0.6; prev = null; continue; }
        if (fam !== 'cursive' && out.length && prev) x += 0.35;
        if (fam === 'cursive' && prev && !prev.join && gl.lower) x += 0.15;
        out.push({ glyph: gl, x }); x += gl.w; prev = gl;
      }
      return { items: out, w: x };
    }
    function hwDrawWord(g, P, word, fam, style, ox, base, u, mode, o) {
      const L = hwWord(word, fam, style);
      L.items.forEach(it => hwDraw(g, P, it.glyph, style, ox + it.x * u, base, u, mode, o));
      return L.w * u;
    }
    // Handwriting guide lines for one row; returns {top, mid, base, bottom}
    function hwGuides(g, P, x0, x1, base, u, style, kind) {
      const asc = style.asc || 1, desc = style.desc || 1;
      const top = base - (1 + asc) * u, mid = base - u, bot = base + desc * u;
      kind = kind === 'style' ? (style.guides || 'four') : kind;
      if (kind === 'none') return { top, mid, base, bot };
      if (kind !== 'double') g.hline(x0, x1, top, { c: P.hwTop, w: 0.3 });
      if (kind === 'double') g.fillRect(x0, mid, x1 - x0, u, P.hwBand, 1);
      g.hline(x0, x1, mid, { c: P.hwMid, w: 0.25, dash: kind === 'double' ? null : [1.6, 1.2] });
      g.hline(x0, x1, base, { c: P.hwBase, w: 0.4 });
      if (kind === 'four') g.hline(x0, x1, bot, { c: P.hwTop, w: 0.15, dash: [0.5, 1] });
      return { top, mid, base, bot };
    }
    // Black and white for monochrome printers: every colour becomes black or a grey that photocopies cleanly
    const MONO_P = { hwTop: '#000000', hwMid: '#606060', hwBase: '#000000', hwBand: '#ececec', traceCol: '#000000', arrowCol: '#808080', letterCol: '#000000', ink: '#000000', ink2: '#555555', textCol: '#000000' };
    const hwP = P => P.mono ? Object.assign({}, P, MONO_P) : P;
    const hwDef = (n, id, name, cat, desc, params, draw, extra) => defTemplate(n, id, name, cat, desc, params, (g, P, ...rest) => draw(g, hwP(P), ...rest), extra);
    const MONO = pBool('mono', 'Black and white (for monochrome printers)', false);
    const HW_LOOK = [MONO, pCol('letterCol', 'Model letter colour', '#3d6fa8'),
      pSel('guides', 'Guide lines', 'style', [['style', 'As taught in this method'], ['four', 'Four lines (top, dashed midline, baseline, descender)'], ['three', 'Three lines'], ['double', 'Double lines with shaded middle (HWT)'], ['none', 'No lines']]),
      pCol('hwTop', 'Top line colour', '#3a78c2'), pCol('hwMid', 'Midline colour', '#7aa6d8'), pCol('hwBase', 'Baseline colour', '#d9342b'), pCol('hwBand', 'Double-line band colour', '#eef3fa'),
      pSel('traceStyle', 'Tracing line', 'dash', [['dash', 'Dashes'], ['dot', 'Dots'], ['grey', 'Pale solid']]), pCol('traceCol', 'Tracing colour', '#000000'),
      pSel('arrowLen', 'Direction arrows', 'full', [['full', 'Arrow alongside each whole movement, to its end'], ['short', 'Short arrow at the start of each movement']]), pSel('arrowSide', 'Arrows on curves and circles', 'outside', [['outside', 'Outside each curve'], ['inside', 'Inside / under each curve']]), pBool('strokeNums', 'Stroke-order number on each arrow', true), pBool('numCircle', 'Stroke numbers in small circles', true), pCol('arrowCol', 'Arrow and number colour', '#8a8a8a'),
      pBool('nameLine', 'Name and date line at the top', true),
    ];
    const traceOpts = (P, u) => ({ col: P.traceCol, dash: P.traceStyle === 'dot' ? [0.01, u * 0.16] : P.traceStyle === 'grey' ? null : [u * 0.13, u * 0.11], w: P.traceStyle === 'dot' ? Math.max(0.5, u * 0.09) : undefined });
    function hwTraceDraw(g, P, glyph, style, x, base, u, extra) {
      const o = Object.assign(traceOpts(P, u), extra || {});
      if (P.traceStyle === 'grey') return hwDraw(g, P, glyph, style, x, base, u, 'solid', Object.assign(o, { col: '#cfcfcf' }));
      return hwDraw(g, P, glyph, style, x, base, u, 'trace', o);
    }
    // Exact height drawPaperPage gives a template (page minus margins, header and ruler)
    function hwAreaH(P) {
      const H = pageDims(P)[1]; let h = H - P.mt - P.mb; if (h < 10) h = H - 4;
      if (P.header && P.header !== 'none') h -= (P.header === 'full' ? 17 : (P.header === 'title' || P.header === 'nameDate') ? 8.5 : 0) + 2;
      if (P.ruler) h -= 10;
      return h - (P.nameLine ? 11 : 0);
    }
    function hwNameLine(g, P, A) {
      if (!P.nameLine) return A;
      g.field(A.x, A.y + 6, A.w * 0.62, 'Name', { size: 3.6 }); g.field(A.x + A.w * 0.67, A.y + 6, A.w * 0.33, 'Date', { size: 3.6 });
      return { x: A.x, y: A.y + 11, w: A.w, h: A.h - 11 };
    }
    // The letters of the language the sheet is in (Spanish adds ñ; the French and Spanish sheets can practise accented letters)
    const HW_SETS = {
      get lower() { return abcLower(); }, get upper() { return abcUpper(); }, digits: '0123456789',
      get symbols() { return ".,?!'\"-+=:;()/$%#" + (langNow() === 'es' ? '¿¡' : ''); },
      get pairs() { const lo = Array.from(abcLower()); return Array.from(abcUpper()).map((c, i) => c + lo[i]).join(''); },
      get accents() { const a = LANG_ACCENTS[langNow()] || ''; return a + a.toLocaleUpperCase(); },
    };
    const hwStyleOf = (P, fam) => fam === 'cursive' ? (CURSIVE_STYLES[P.cstyle] || CURSIVE_STYLES.zbc) : (PRINT_STYLES[P.pstyle] || PRINT_STYLES.zb);
    const P_STYLE = pSel('pstyle', 'Printing method', 'zb', Object.keys(PRINT_STYLES).map(k => [k, PRINT_STYLES[k].name]));
    const C_STYLE = pSel('cstyle', 'Cursive method', 'zbc', Object.keys(CURSIVE_STYLES).map(k => [k, CURSIVE_STYLES[k].name]));

    // ---------- letter practice: model with arrows, then tracing copies, then space to write ----------
    function hwPracticeChars(P) {
      const s = P.which === 'custom' ? String(P.chars || '') : HW_SETS[P.which] || HW_SETS.lower;
      return Array.from(s.replace(/\s+/g, ''));
    }
    const HW_PRACTICE = [
      pSel('which', 'Characters', 'lower', [['lower', 'Lowercase a–z'], ['upper', 'Capitals A–Z'], ['pairs', 'Capital and lowercase pairs (Aa Bb …)'], ['digits', 'Numbers 0–9'], ['symbols', 'Punctuation and symbols'], ['custom', 'Only the characters typed below']]),
      pText('chars', 'Characters to practise', 'aAbB'),
      pLen('xh', 'Letter size (baseline to midline)', 9, 3, 30), pInt('rowsEach', 'Rows for each character', 1, 1, 6),
      pInt('traces', 'Tracing copies (0 = fill the row)', 4, 0, 30), pBool('fade', 'Copies fade out', false), pBool('arrowsAll', 'Numbers and arrows on the tracing copies too', true),
      pBool('startDots', 'Green dot at each starting point', false), pBool('arrows', 'Direction arrows on the model', true), pInt('perPage', 'Rows per page (0 = as many as fit)', 0, 0, 40),
    ];
    function hwPracticeLayout(P, A, fam) {
      const style = hwStyleOf(P, fam), u = P.xh, lineH = (1 + (style.asc || 1) + (style.desc || 1)) * u, rowH = lineH + u * 0.5;
      let rows = Math.floor(A.h / rowH); if (P.perPage) rows = Math.min(rows, P.perPage);
      return { style, u, rowH, rows: Math.max(1, rows) };
    }
    function hwPracticePages(P, fam) {
      const A = { h: hwAreaH(P) };
      const L = hwPracticeLayout(P, A, fam), total = hwPracticeChars(P).length * P.rowsEach;
      return Math.max(1, Math.ceil(total / L.rows));
    }
    function hwPracticeDraw(g, P, A0, pageIdx, fam) {
      const A = hwNameLine(g, P, A0), L = hwPracticeLayout(P, A, fam), { style, u } = L;
      const chars = hwPracticeChars(P), rows = []; chars.forEach(ch => { for (let r = 0; r < P.rowsEach; r++) rows.push([ch, r]); });
      const mine = rows.slice(pageIdx * L.rows, (pageIdx + 1) * L.rows), tn = Math.tan((style.slant || 0) * DEG) * (1 + (style.asc || 1)) * u;
      mine.forEach(([ch, r], i) => {
        const base = A.y + i * L.rowH + (1 + (style.asc || 1)) * u + u * 0.25;
        hwGuides(g, P, A.x, A.x + A.w, base, u, style, P.guides);
        const gl = hwGlyph(ch, fam, style, false); if (!gl) return;
        const adv = gl.w * u + u * (fam === 'cursive' ? 0.35 : 0.9);
        let x = A.x + u * 0.3, n = 0;
        if (r === 0) { hwDraw(g, P, gl, style, x, base, u, 'model', { arrows: P.arrows, starts: P.startDots }); x += adv + u * 0.4; }
        const max = P.traces || 999;
        while (x + gl.w * u + tn <= A.x + A.w + 1e-6 && n < max) {
          const alpha = P.fade ? Math.max(0.15, 1 - n / Math.max(2, max === 999 ? 8 : max)) : 1;
          hwTraceDraw(g, P, gl, style, x, base, u, { arrows: P.arrowsAll, starts: P.arrowsAll && P.startDots, alpha });
          x += adv; n++;
        }
      });
      const used = mine.map(m => m[0]).filter((c, i, a) => a.indexOf(c) === i).join(' ');
      return `${style.name}: ${used || 'nothing'} on this page (${chars.length} characters, ${hwPracticePages(P, fam)} page${hwPracticePages(P, fam) > 1 ? 's' : ''}).`;
    }
    hwDef(156, 'print-tracing', 'Printing practice: trace letters with arrows', 'Handwriting',
      'For teaching printing: each row starts with a model letter with a tiny number and a short arrow at the start of every stroke, then dashed letters to trace (numbered too) and room to write. Choose Zaner-Bloser, Handwriting Without Tears, D’Nealian or precursive.',
      [P_STYLE].concat(HW_PRACTICE, HW_LOOK),
      (g, P, A, lp, { pageIdx }) => hwPracticeDraw(g, P, A, pageIdx, 'print'), { pages: P => hwPracticePages(P, 'print') });
    hwDef(158, 'cursive-tracing', 'Cursive practice: trace letters with arrows', 'Handwriting',
      'Cursive letters with their lead-in and exit strokes: a model with stroke numbers and direction arrows, then tracing copies. Choose Zaner-Bloser, D’Nealian, Handwriting Without Tears, Palmer Method or Spencerian.',
      [C_STYLE].concat(HW_PRACTICE.map(p => p.k === 'xh' ? pLen('xh', 'Letter size (baseline to midline)', 8, 3, 30) : p), HW_LOOK),
      (g, P, A, lp, { pageIdx }) => hwPracticeDraw(g, P, A, pageIdx, 'cursive'), { pages: P => hwPracticePages(P, 'cursive') });

    // ---------- stroke charts: every character with arrows ----------
    function hwChartDraw(g, P, A0, pageIdx, fam) {
      const A = hwNameLine(g, P, A0), style = hwStyleOf(P, fam);
      const sets = P.chartSet === 'all' ? ['lower', 'upper', 'digits'] : [P.chartSet];
      const set = sets[Math.min(pageIdx, sets.length - 1)];
      let chars = Array.from(set === 'digits' ? HW_SETS.digits + HW_SETS.symbols : HW_SETS[set]);
      const asc = style.asc || 1, desc = style.desc || 1, cols = P.chartCols, cw = A.w / cols;
      const rowsN = Math.ceil(chars.length / cols), ch = A.h / rowsN, u = Math.min(ch * 0.78 / (1 + asc + desc), cw * 0.75 / 2);
      chars.forEach((c, i) => {
        const col = i % cols, row = Math.floor(i / cols), x0 = A.x + col * cw, y0 = A.y + row * ch, base = y0 + ch * 0.1 + (1 + asc) * u;
        g.rect(x0, y0, cw, ch, { c: '#cccccc', w: 0.15 });
        hwGuides(g, P, x0 + 1, x0 + cw - 1, base, u, style, P.guides);
        const gl = hwGlyph(c, fam, style, false); if (!gl) return;
        const slantW = Math.tan((style.slant || 0) * DEG) * u;
        hwDraw(g, P, gl, style, x0 + (cw - gl.w * u) / 2 - slantW / 2, base, u, 'model', { arrows: true, starts: P.startDots });
      });
      return `${style.name}: ${set === 'digits' ? 'numbers and symbols' : set === 'upper' ? 'capitals' : 'lowercase'}; tiny numbers at each starting point give the stroke order; the arrows show which way each stroke goes.`;
    }
    const CHART_PARAMS = [pSel('chartSet', 'Characters', 'lower', [['lower', 'Lowercase'], ['upper', 'Capitals'], ['digits', 'Numbers and symbols'], ['all', 'All three (3 pages)']]), pInt('chartCols', 'Columns', 5, 2, 10), pBool('startDots', 'Green dot at each starting point', false)];
    hwDef(157, 'print-stroke-chart', 'Printing stroke chart (all characters with arrows)', 'Handwriting',
      'Wall chart or desk reference of every printed letter, number and symbol, capitals and lowercase, with a tiny number at the start of each stroke and an arrow for its direction.',
      [P_STYLE].concat(CHART_PARAMS, HW_LOOK.filter(p => !/^trace/.test(p.k))),
      (g, P, A, lp, { pageIdx }) => hwChartDraw(g, P, A, pageIdx, 'print'), { pages: P => P.chartSet === 'all' ? 3 : 1 });
    hwDef(159, 'cursive-stroke-chart', 'Cursive stroke chart (all letters with arrows)', 'Handwriting',
      'Every cursive letter, capitals and lowercase, with lead-in strokes, stroke numbers and direction arrows, in the method you choose.',
      [C_STYLE].concat(CHART_PARAMS, HW_LOOK.filter(p => !/^trace/.test(p.k))),
      (g, P, A, lp, { pageIdx }) => hwChartDraw(g, P, A, pageIdx, 'cursive'), { pages: P => P.chartSet === 'all' ? 3 : 1 });

    // ---------- word lists ----------
    hwDef(160, 'word-list', 'Sight-word / spelling list', 'Handwriting',
      'Prints a word list (Dolch, common words or your own) in columns with tick boxes, or as cut-apart flash cards, in a classroom printing style.',
      WORD_PARAMS.concat([pSel('wlLayout', 'Layout', 'list', [['list', 'Columns with tick boxes'], ['cards', 'Flash cards to cut out']]), pInt('wlCols', 'Columns', 3, 1, 6), P_STYLE,
        pSel('wlFont', 'Letters', 'hand', [['hand', 'Printing (as taught)'], ['type', 'Typeface']]), pLen('wlSize', 'Letter size (baseline to midline)', 4, 2, 30), pBool('wlNum', 'Number the words', true), pBool('nameLine', 'Name and date line', false)]),
      (g, P, A0, lp, { pageIdx }) => {
        const A = hwNameLine(g, P, A0), words = wordsFor(P), style = hwStyleOf(P, 'print');
        const wn = wordListName(P), wnW = g.textWidth(wn, 5) * 1.1; // bold runs about a tenth wider
        g.text(wn, A.x, A.y + 5, { size: wnW > A.w ? 5 * A.w / wnW : 5, bold: true }); const B = { x: A.x, y: A.y + 9, w: A.w, h: A.h - 9 };
        const u = P.wlSize;
        if (P.wlLayout === 'cards') {
          const cw = B.w / P.wlCols, chh = Math.max(u * 5, 25), rows = Math.floor(B.h / chh), per = rows * P.wlCols, mine = words.slice(pageIdx * per, (pageIdx + 1) * per);
          const cardU = Math.min(u * 2.2, chh / 4.5);
          mine.forEach((w, i) => {
            const x = B.x + (i % P.wlCols) * cw, y = B.y + Math.floor(i / P.wlCols) * chh;
            g.rect(x, y, cw, chh, { c: '#999999', w: 0.2, dash: [2, 1.5] });
            if (P.wlFont === 'hand') { let uu = cardU; let ww = hwWord(w, 'print', style).w * uu; if (ww > cw * 0.85) { uu *= cw * 0.85 / ww; ww = cw * 0.85; } hwDrawWord(g, P, w, 'print', style, x + (cw - ww) / 2, y + chh / 2 + uu, uu, 'solid', { w: uu * 0.14 }); }
            else g.text(w, x + cw / 2, y + chh / 2 + cardU * 0.7, { size: cardU * 2.4, align: 'center' });
          });
          return `${words.length} words; ${mine.length} cards on this page.`;
        }
        const rowH = Math.max(u * 3.2, 7), rows = Math.floor(B.h / rowH), per = rows * P.wlCols, mine = words.slice(pageIdx * per, (pageIdx + 1) * per), cw = B.w / P.wlCols;
        mine.forEach((w, i) => {
          const c = Math.floor(i / rows), r = i % rows, x = B.x + c * cw, y = B.y + r * rowH, base = y + rowH * 0.7, k = pageIdx * per + i + 1;
          g.rect(x + 1, base - 3.6, 3.6, 3.6, { c: '#777777', w: 0.2 });
          let tx = x + 7; if (P.wlNum) { g.text(k + '.', tx + 5, base, { size: 2.6, align: 'right', c: '#888888' }); tx += 7; }
          // a word too long for its column (the Word Collections' very long words) is drawn smaller to fit
          const room = x + cw - tx - 2;
          if (P.wlFont === 'hand') { const uu = Math.min(u, room / Math.max(1, hwWord(w, 'print', style).w)); hwDrawWord(g, P, w, 'print', style, tx, base, uu, 'solid', { w: Math.max(0.3, uu * 0.12) }); }
          else { const tw = g.textWidth(w, u * 2.2); g.text(w, tx, base, { size: tw > room ? u * 2.2 * room / tw : u * 2.2 }); }
        });
        return `${words.length} words; ${mine.length} on this page.`;
      }, { pages: P => { const n = wordsFor(P).length, H = hwAreaH(P) - 9, u = P.wlSize; const per = P.wlLayout === 'cards' ? Math.floor(H / Math.max(u * 5, 25)) * P.wlCols : Math.floor(H / Math.max(u * 3.2, 7)) * P.wlCols; return Math.max(1, Math.ceil(n / Math.max(1, per))); } });

    // ---------- word tracing in print, cursive or both ----------
    const WT_PARAMS = WORD_PARAMS.concat([pSel('wtMode', 'Writing', 'print', [['print', 'Printing'], ['cursive', 'Cursive'], ['both', 'Printing and cursive']]), P_STYLE, C_STYLE,
      pLen('xh', 'Letter size (baseline to midline)', 7, 3, 25), pInt('traces', 'Tracing copies after the model', 2, 0, 10), pBool('blank', 'Leave room to write it alone', true), pBool('arrows', 'Numbers and arrows on the model', false)]).concat(HW_LOOK);
    function wtRows(P) { const words = wordsFor(P), rows = []; words.forEach(w => { if (P.wtMode !== 'cursive') rows.push([w, 'print']); if (P.wtMode !== 'print') rows.push([w, 'cursive']); }); return rows; }
    function wtLayout(P, H) {
      const ps = PRINT_STYLES[P.pstyle] || PRINT_STYLES.zb, cs = CURSIVE_STYLES[P.cstyle] || CURSIVE_STYLES.zbc;
      const fam = P.wtMode === 'cursive' ? cs : P.wtMode === 'print' ? ps : { asc: Math.max(ps.asc || 1, cs.asc || 1), desc: Math.max(ps.desc || 1, cs.desc || 1) };
      const rowH = (1 + (fam.asc || 1) + (fam.desc || 1)) * P.xh + P.xh * 0.6;
      return { rowH, rows: Math.max(1, Math.floor(H / rowH)) };
    }
    hwDef(161, 'word-tracing', 'Word tracing (print, cursive or both)', 'Handwriting',
      'Each word from a sight-word list or your own spelling list: written once as a model, then in dashed letters to trace, then space to write it alone. Printing, cursive, or a printing row followed by a cursive row.',
      WT_PARAMS,
      (g, P, A0, lp, { pageIdx }) => {
        const A = hwNameLine(g, P, A0), rows = wtRows(P), L = wtLayout(P, A.h), mine = rows.slice(pageIdx * L.rows, (pageIdx + 1) * L.rows), u = P.xh;
        mine.forEach(([w, fam], i) => {
          const style = hwStyleOf(P, fam), base = A.y + i * L.rowH + (1 + (style.asc || 1)) * u + u * 0.3;
          hwGuides(g, P, A.x, A.x + A.w, base, u, style, P.guides);
          const lay = hwWord(w, fam, style), ww = lay.w * u, gap = u * 1.2, slantW = Math.tan((style.slant || 0) * DEG) * (1 + (style.asc || 1)) * u;
          let x = A.x + u * 0.3;
          if (x + ww <= A.x + A.w) { lay.items.forEach(it => hwDraw(g, P, it.glyph, style, x + it.x * u, base, u, 'model', { arrows: P.arrows, starts: false })); x += ww + gap + slantW; }
          for (let k = 0; k < P.traces && x + ww <= A.x + A.w - (P.blank ? ww * 0.6 : 0); k++) { lay.items.forEach(it => hwTraceDraw(g, P, it.glyph, style, x + it.x * u, base, u)); x += ww + gap + slantW; }
        });
        return `${rows.length} rows (${wordsFor(P).length} words); ${mine.length} on this page.`;
      }, { pages: P => Math.max(1, Math.ceil(wtRows(P).length / wtLayout(P, hwAreaH(P)).rows)) });

    // ---------- spelling words with definition lines ----------
    hwDef(162, 'spelling-definitions', 'Spelling words with lines for definitions', 'Handwriting',
      'Each spelling word printed on the left with writing lines beside it for the definition, plus optional lines to use it in a sentence. Use a word list or type your own.',
      WORD_PARAMS.map(p => p.k === 'list' ? pSel('list', 'Word list', 'custom', WORD_LIST_OPTS) : p.k === 'words' ? pText('words', 'My own words (commas or new lines)', 'enormous, gentle, curious, vanish, harvest, journey, brave, whisper') : p).concat([
        pInt('defLines', 'Lines for the definition', 2, 1, 6), pInt('sentLines', 'Lines for a sentence (0 = none)', 1, 0, 4), pLen('lineSp', 'Line spacing', 9, 5, 16),
        pSel('wordFont', 'Word letters', 'type', [['type', 'Typeface'], ['hand', 'Printing (as taught)'], ['cursive', 'Cursive']]), P_STYLE, C_STYLE, pLen('wordSize', 'Word size', 6, 3, 14),
        pNum('wordCol', 'Word column share of the width', 0.3, 0.15, 0.5, 0.01), pBool('nameLine', 'Name and date line', true), pText('heading', 'Heading', 'Spelling words')]),
      (g, P, A0, lp, { pageIdx }) => {
        const A = hwNameLine(g, P, A0), words = wordsFor(P);
        let y0 = A.y; if (P.heading) { g.text(P.heading, A.x, A.y + 6, { size: 5, bold: true }); y0 += 10; }
        const blockH = (P.defLines + P.sentLines) * P.lineSp + (P.sentLines ? 3 : 0) + 5, per = Math.max(1, Math.floor((A.y + A.h - y0) / blockH)), mine = words.slice(pageIdx * per, (pageIdx + 1) * per);
        const wx = A.x + A.w * P.wordCol;
        mine.forEach((w, i) => {
          const y = y0 + i * blockH, n = pageIdx * per + i + 1;
          g.text(n + '.', A.x, y + P.lineSp - 1, { size: 3, c: '#777777' });
          const tx = A.x + 7, maxW = wx - tx - 3, base = y + P.lineSp - 1;
          if (P.wordFont === 'type') g.text(w, tx, base, { size: Math.min(P.wordSize, maxW / Math.max(1, g.textWidth(w, 1))), bold: true });
          else { const fam = P.wordFont === 'cursive' ? 'cursive' : 'print', st = hwStyleOf(P, fam); let u = P.wordSize * 0.45; const ww = hwWord(w, fam, st).w * u; if (ww > maxW) u *= maxW / ww; hwDrawWord(g, P, w, fam, st, tx, base, u, 'solid', { w: Math.max(0.3, u * 0.12) }); }
          g.text('Definition', wx, y + 2.5, { size: 2.2, italic: true, c: '#999999' });
          for (let l = 1; l <= P.defLines; l++) g.hline(wx, A.x + A.w, y + l * P.lineSp + 2, { c: P.ink, w: 0.2 });
          if (P.sentLines) { const sy = y + P.defLines * P.lineSp + 3; g.text('Sentence', wx, sy + 2.5, { size: 2.2, italic: true, c: '#999999' }); for (let l = 1; l <= P.sentLines; l++) g.hline(wx, A.x + A.w, sy + l * P.lineSp + 2, { c: P.ink2, w: 0.15 }); }
          g.hline(A.x, A.x + A.w, y + blockH - 1, { c: '#dddddd', w: 0.15 });
        });
        return `${words.length} words; ${mine.length} on this page.`;
      }, { pages: P => { const n = wordsFor(P).length, H = hwAreaH(P) - (P.heading ? 10 : 0), bh = (P.defLines + P.sentLines) * P.lineSp + (P.sentLines ? 3 : 0) + 5; return Math.max(1, Math.ceil(n / Math.max(1, Math.floor(H / bh)))); } });

    // ---------- maths practice with answer key ----------
    const OPS = { add: '+', sub: '−', mul: '×', div: '÷' };
    function mathDigits(n) { return String(n).split('').reverse().map(Number); }
    function mathProblems(P) {
      const rnd = makeRng(P.mseed), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
      const span = (d) => [d <= 1 ? 0 : Math.pow(10, d - 1), Math.pow(10, d) - 1];
      // automatic: a range you have changed is used; otherwise the number of digits
      const useA = P.numMode === 'range' || (P.numMode !== 'digits' && (P.aMin !== 0 || P.aMax !== 20));
      const useB = P.numMode === 'range' || (P.numMode !== 'digits' && (P.bMin !== 0 || P.bMax !== 10));
      const [a0, a1] = useA ? [Math.min(P.aMin, P.aMax), Math.max(P.aMin, P.aMax)] : span(P.digA);
      let [b0, b1] = useB ? [Math.min(P.bMin, P.bMax), Math.max(P.bMin, P.bMax)] : span(P.digB);
      if (P.fixB) b0 = b1 = P.fixB;
      const ops = P.op === 'mixed' ? ['add', 'sub', 'mul', 'div'] : P.op === 'addsub' ? ['add', 'sub'] : P.op === 'muldiv' ? ['mul', 'div'] : [P.op];
      const n = P.mTotal > 0 ? P.mTotal : P.mCols * P.mRows, out = [], seen = new Set();
      for (let k = 0; k < n; k++) {
        let pr = null;
        for (let tries = 0; tries < 400 && !pr; tries++) {
          const op = ops[Math.floor(rnd() * ops.length)];
          let a = ri(a0, a1), b = ri(b0, b1), ans, rem = 0;
          if (op === 'add') {
            const carry = (() => { const x = mathDigits(a), y = mathDigits(b); let c = 0; for (let i = 0; i < Math.max(x.length, y.length); i++) { const s = (x[i] || 0) + (y[i] || 0) + c; if (s >= 10) return true; } return false; })();
            if (P.regroup === 'none' && carry || P.regroup === 'must' && !carry) continue;
            ans = a + b;
          } else if (op === 'sub') {
            if (!P.negatives && a < b) [a, b] = [b, a];
            const borrow = (() => { const x = mathDigits(a), y = mathDigits(b); for (let i = 0; i < y.length; i++) if ((x[i] || 0) < y[i]) return true; return false; })();
            if (P.regroup === 'none' && borrow || P.regroup === 'must' && !borrow) continue;
            ans = a - b;
          } else if (op === 'mul') ans = a * b;
          else {
            if (b === 0) continue;
            if (!P.remainders) { const q0 = Math.ceil(a0 / b), q1 = Math.floor(a1 / b); if (q1 < q0) continue; a = ri(q0, q1) * b; }
            ans = Math.floor(a / b); rem = a - ans * b;
          }
          const key = op + a + ',' + b; if (seen.has(key) && tries < 300) continue; seen.add(key);
          pr = { op, a, b, ans, rem };
        }
        out.push(pr || { op: ops[0], a: a0, b: b0, ans: ops[0] === 'sub' ? a0 - b0 : ops[0] === 'mul' ? a0 * b0 : ops[0] === 'div' ? Math.floor(a0 / Math.max(1, b0)) : a0 + b0, rem: 0 });
      }
      return out;
    }
    // Squared-grid layout: every digit sits in its own square of one page-wide grid, and each problem's block
    // is tall and wide enough for the whole traditional working (carries, partial products, long-division steps).
    function mathNeed(p) {
      const la = String(p.a).length, lb = String(p.b).length, lans = String(p.ans).length;
      if (p.op === 'div') return { cols: lb + 1 + Math.max(la, lans) + (p.rem ? 3 : 0) + 2, rows: 2 + 2 * Math.max(1, lans) + 1 }; // quotient, dividend, then a product row and a difference row for each quotient digit
      if (p.op === 'mul') { const w = Math.max(la, lb + 1, lans, la + lb); return { cols: w + 2, rows: 3 + (lb > 1 ? lb + 1 : 1) + 1 }; } // carries, a, b, one row per partial product and the total
      return { cols: Math.max(la, lb + 1, lans) + 2, rows: 5 }; // carries or borrows, a, b, answer, spare
    }
    const ansCol0 = P => P.mono ? '#000000' : P.ansCol;
    function mathGrid(g, P, A, probs, key, ansCol, pageIdx, all, sheetInfo) {
      // square size and width come from every sheet, so all pages of a set match
      const pT = P.gPadT || 0, pB = P.gPadB || 0, pR = P.gPadR || 0, nc0 = all.reduce((m, p) => Math.max(m, mathNeed(p).cols), 0), nc = nc0 + pR;
      const rowsOf = list => { const rn = []; list.forEach((p, i) => { const r = Math.floor(i / P.mCols); rn[r] = Math.max(rn[r] || 0, mathNeed(p).rows + pT + pB); }); return rn; };
      const per = P.mCols * P.mRows; let tallest = 1;
      for (let s0 = 0; s0 < all.length; s0 += per) tallest = Math.max(tallest, rowsOf(all.slice(s0, s0 + per)).reduce((a, b) => a + b, 0));
      // each row of boxes is only as tall as its problems need
      const rowN = rowsOf(probs);
      const rowY = [0]; rowN.forEach((n, r) => rowY.push(rowY[r] + n));
      const q = Math.min(P.mSize * 1.3, A.w / (P.mCols * nc), A.h / tallest), fs = q * 0.72;
      // the grid fills the whole area so there is room beyond each block too
      g.grid(A, q, q, { minor: { c: '#c9dbee', w: 0.12 }, align: 'start' });
      const dig = (ch, col, row, X, Y, c, bold) => g.text(ch, X + (col + 0.5) * q, Y + (row + 0.5) * q, { size: fs, align: 'center', base: 'middle', c: c || P.ink, bold });
      const rowStr = (str, rightCol, row, X, Y, c, bold) => { const t = String(str); for (let i = 0; i < t.length; i++) dig(t[t.length - 1 - i], rightCol - i, row, X, Y, c, bold); };
      const rule = (c0, c1, row, X, Y) => g.hline(X + c0 * q, X + (c1 + 1) * q, Y + row * q, { c: P.ink, w: 0.45 });
      const blkW = nc * q;
      if (P.groupRows) for (let r0 = 0; r0 < rowN.length; r0 += P.groupRows) g.rect(A.x, A.y + rowY[r0] * q, P.mCols * blkW, (rowY[Math.min(rowN.length, r0 + P.groupRows)] - rowY[r0]) * q, { c: '#666666', w: 0.4 });
      probs.forEach((p, i) => {
        const r = Math.floor(i / P.mCols), X = A.x + (i % P.mCols) * blkW, Y0 = A.y + rowY[r] * q, Y = Y0 + pT * q, blkH = rowN[r] * q;
        g.rect(X, Y0, blkW, blkH, { c: '#8fb1d6', w: 0.3 });
        g.text(String(p.no) + '.', X + 0.6, Y0 + q * 0.62, { size: Math.min(fs * 0.55, 3.2), c: '#888888' });
        const la = String(p.a).length, lb = String(p.b).length;
        if (p.op === 'div') {
          // centred across the box: quotient in the top row, divisor and dividend on the second row, then two rows per digit for the working
          const wq = Math.max(la, String(p.ans).length), wd = lb + 1 + wq + (p.rem ? 3 : 0), l0 = Math.floor((nc0 - wd) / 2);
          const dv0 = l0 + lb + 1, dvR = dv0 + wq - 1, bx = X + dv0 * q;
          rowStr(p.b, dv0 - 2, 1, X, Y); rowStr(p.a, dvR, 1, X, Y);
          g.hline(bx, X + (dvR + 1) * q, Y + 1 * q, { c: P.ink, w: 0.5 });
          g.poly([[bx, Y + 1 * q], [bx + q * 0.18, Y + 1.5 * q], [bx, Y + 2 * q]], { c: P.ink, w: 0.5 });
          if (key) { rowStr(p.ans, dvR, 0, X, Y, ansCol, true); if (p.rem) g.text('R' + p.rem, X + (dvR + 1.2) * q, Y + 0.5 * q, { size: fs * 0.85, base: 'middle', c: ansCol, bold: true }); }
          return;
        }
        // centred across the box: carries in the top row, first number on the second row, operator and second number on the third, rule, answer (or partial products)
        const wUse = Math.max(la, lb + 1, String(p.ans).length, p.op === 'mul' && lb > 1 ? la + lb : 0), Rc = Math.floor((nc0 - wUse) / 2) + wUse - 1;
        rowStr(p.a, Rc, 1, X, Y); rowStr(p.b, Rc, 2, X, Y); dig(OPS[p.op], Rc - Math.max(la, lb), 2, X, Y);
        const left = Rc - Math.max(la, lb);
        rule(left, Rc, 3, X, Y);
        if (p.op === 'mul' && lb > 1) {
          const wAll = String(p.ans).length;
          rule(Math.min(left, Rc - wAll + 1), Rc, 3 + lb, X, Y);
          if (key) { mathDigits(p.b).forEach((d, k) => rowStr(p.a * d, Rc - k, 3 + k, X, Y, P.mono ? '#555555' : '#e08a80')); rowStr(p.ans, Rc, 3 + lb, X, Y, ansCol, true); }
          return;
        }
        if (key) rowStr(p.ans, Rc, 3, X, Y, ansCol, true);
      });
      const opsN = { add: 'addition', sub: 'subtraction', mul: 'multiplication', div: 'division', addsub: 'addition and subtraction', muldiv: 'multiplication and division', mixed: 'mixed' }[P.op];
      return `${all.length} ${opsN} problems on a ${fmtLen(q, P)} grid, ${nc} squares wide and ${Math.min(...rowN)}${Math.max(...rowN) > Math.min(...rowN) ? '–' + Math.max(...rowN) : ''} tall (set ${P.mseed})${sheetInfo}.`;
    }
    hwDef(163, 'math-practice', 'Maths practice sheet with answer key', 'Maths, science & technical',
      'Addition, subtraction, multiplication and division drills. Set the number range or the number of digits for each number, fix a times table, control regrouping (carrying / borrowing), remainders and negatives, group problems into boxes, and print a matching answer key.',
      [pSel('op', 'Operation', 'add', [['add', 'Addition'], ['sub', 'Subtraction'], ['mul', 'Multiplication'], ['div', 'Division'], ['addsub', 'Addition and subtraction'], ['muldiv', 'Multiplication and division'], ['mixed', 'All four mixed']]),
        Object.assign(pSel('numMode', 'Choose numbers by', 'auto', [['auto', 'Automatic: a From/To range once you change it, otherwise the digits'], ['digits', 'Number of digits only'], ['range', 'From/To range only']]), { rebuild: true }),
        ...[pInt('digA', 'First number: digits', 2, 1, 7), pInt('digB', 'Second number: digits', 2, 1, 7)].map(p => Object.assign(p, { on: P => P.numMode !== 'range' })),
        ...[pInt('aMin', 'First number from', 0, 0, 9999999), pInt('aMax', 'First number to', 20, 0, 9999999), pInt('bMin', 'Second number from', 0, 0, 9999999), pInt('bMax', 'Second number to', 10, 0, 9999999)].map(p => Object.assign(p, { on: P => P.numMode !== 'digits' })),
        pInt('fixB', 'Always use this second number (0 = off; e.g. 7 for the 7 times table)', 0, 0, 1000),
        pSel('regroup', 'Regrouping (carrying / borrowing)', 'any', [['any', 'Either'], ['none', 'Never'], ['must', 'Always']]),
        pBool('remainders', 'Division: allow remainders', false), pBool('negatives', 'Subtraction: allow answers below zero', false),
        Object.assign(pSel('mLayout', 'Layout', 'vertical', [['vertical', 'Stacked (column) form'], ['grid', 'Squared grid: one digit per square, room for all the working'], ['horizontal', 'In a line (a + b = __)']]), { rebuild: true }),
        // more blank squares around each problem, for more room or another method of working
        ...[pInt('gPadT', 'Blank rows of squares at the top', 0, 0, 10), pInt('gPadB', 'Blank rows of squares at the bottom', 0, 0, 10), pInt('gPadR', 'Blank columns of squares on the right', 0, 0, 10)].map(p => Object.assign(p, { on: P => P.mLayout === 'grid' })),
        pInt('mTotal', 'Total number of problems (0 = one page full; more than a page full adds pages)', 0, 0, 500), pInt('mCols', 'Problems across (per page)', 4, 1, 8), pInt('mRows', 'Problems down (per page)', 5, 1, 15), pInt('groupRows', 'Box every this many rows (0 = no boxes)', 0, 0, 15),
        pLen('mSize', 'Number size', 6, 3, 14), pInt('mseed', 'Problem set number (change for a new set)', 1, 1, 99999), pBool('answers', 'Add an answer key page', true),
        pBool('nameLine', 'Name, date and score line', true), pText('heading', 'Heading', ''), MONO, pCol('ansCol', 'Answer-key colour', '#c0392b')],
      (g, P, A0, lp, { pageIdx }) => {
        const all = mathProblems(P).map((p, i) => Object.assign({ no: i + 1 }, p)), per = P.mCols * P.mRows, sheets = Math.max(1, Math.ceil(all.length / per));
        // problem pages first, then the answer-key pages in the same order
        const key = pageIdx >= sheets, sh = pageIdx % sheets;
        const sheetInfo = (sheets > 1 ? `, problems ${sh * per + 1}–${Math.min(all.length, (sh + 1) * per)}, ${key ? 'answer key ' : 'sheet '}${sh + 1} of ${sheets}` : key ? ': answer key' : '') + (!key && P.answers ? `; ${sheets > 1 ? 'the answer keys follow' : 'page 2 is the answer key'}` : '');
        let A = A0;
        if (P.nameLine && !key) { g.field(A.x, A.y + 6, A.w * 0.5, 'Name', { size: 3.6 }); g.field(A.x + A.w * 0.55, A.y + 6, A.w * 0.22, 'Date', { size: 3.6 }); g.field(A.x + A.w * 0.8, A.y + 6, A.w * 0.2, 'Score', { size: 3.6 }); A = { x: A.x, y: A.y + 11, w: A.w, h: A.h - 11 }; }
        const head = key ? `ANSWER KEY${P.heading ? ': ' + P.heading : ''}` : P.heading;
        if (head) { g.text(head, A.x, A.y + 6, { size: 5, bold: true, c: key ? ansCol0(P) : P.textCol }); A = { x: A.x, y: A.y + 10, w: A.w, h: A.h - 10 }; }
        const probs = all.slice(sh * per, (sh + 1) * per), cw = A.w / P.mCols, ch = A.h / P.mRows, s = P.mSize, ansCol = P.mono ? '#000000' : P.ansCol;
        if (P.mLayout === 'grid') return mathGrid(g, P, A, probs, key, ansCol, pageIdx, all, sheetInfo);
        if (P.groupRows) for (let r0 = 0; r0 < P.mRows; r0 += P.groupRows) g.rect(A.x, A.y + r0 * ch, A.w, Math.min(P.groupRows, P.mRows - r0) * ch, { c: '#888888', w: 0.3 });
        probs.forEach((p, i) => {
          const c = i % P.mCols, r = Math.floor(i / P.mCols), x0 = A.x + c * cw, y0 = A.y + r * ch;
          g.text(String(p.no) + '.', x0 + 2, y0 + s * 0.9, { size: s * 0.42, c: '#888888' });
          const ansStr = p.op === 'div' && p.rem ? `${p.ans} R${p.rem}` : String(p.ans);
          if (P.mLayout === 'horizontal') {
            const str = `${p.a} ${OPS[p.op]} ${p.b} =`, y = y0 + ch / 2 + s * 0.35;
            g.text(str, x0 + 7, y, { size: s });
            const ex = x0 + 7 + g.textWidth(str, s) + 2;
            if (key) g.text(ansStr, ex + 1, y, { size: s, c: ansCol, bold: true }); else g.hline(ex, Math.min(x0 + cw - 3, ex + s * 3.2), y + 1, { c: P.ink, w: 0.25 });
            return;
          }
          if (p.op === 'div') { // long-division bracket
            const ds = String(p.a), dw = g.textWidth(ds, s), bs = String(p.b), bw = g.textWidth(bs, s), xr = x0 + cw / 2 + dw / 2, yb = y0 + ch * 0.55;
            g.text(bs, xr - dw - 3.2, yb, { size: s, align: 'right' }); g.text(ds, xr, yb, { size: s, align: 'right' });
            const top = yb - s * 0.95, bx = xr - dw - 1.8;
            g.poly([[bx - 0.6, yb + s * 0.25], [bx + 0.5, yb - s * 0.35], [bx, top]], { c: P.ink, w: 0.3 }); g.hline(bx, xr + 1, top, { c: P.ink, w: 0.3 });
            if (key) g.text(ansStr, xr, top - 1.2, { size: s, c: ansCol, bold: true, align: 'right' });
            void bw; return;
          }
          const as = String(p.a), bs = String(p.b), wmax = Math.max(g.textWidth(as, s), g.textWidth(bs, s)), xr = x0 + cw / 2 + wmax / 2 + s * 0.3, y1 = y0 + ch * 0.28 + s * 0.4, y2 = y1 + s * 1.2;
          g.text(as, xr, y1, { size: s, align: 'right' }); g.text(bs, xr, y2, { size: s, align: 'right' });
          g.text(OPS[p.op], xr - wmax - s * 0.9, y2, { size: s, align: 'center' });
          g.hline(xr - wmax - s * 1.4, xr + 1, y2 + s * 0.35, { c: P.ink, w: 0.35 });
          if (key) g.text(ansStr, xr, y2 + s * 1.5, { size: s, c: ansCol, bold: true, align: 'right' });
        });
        const opsN = { add: 'addition', sub: 'subtraction', mul: 'multiplication', div: 'division', addsub: 'addition and subtraction', muldiv: 'multiplication and division', mixed: 'mixed' }[P.op];
        return `${all.length} ${opsN} problems (set ${P.mseed})${sheetInfo}.`;
      }, { pages: P => { const sheets = Math.max(1, Math.ceil((P.mTotal > 0 ? P.mTotal : P.mCols * P.mRows) / (P.mCols * P.mRows))); return P.answers ? 2 * sheets : sheets; } });
