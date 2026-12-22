    /**
     * ============================================================================
     * ATELIER V2 — CORE CONSTANTS, STATE, LESSON TEXT & SHARED HELPERS
     * Units: millimetres and degrees. All drawing code works in mm and is scaled
     * to pixels (or SVG units) by the caller.
     * ============================================================================
     */
    const APP_VERSION = '10.0';
    const TAU = Math.PI * 2;
    const DEG = Math.PI / 180;
    const PHI = (1 + Math.sqrt(5)) / 2;
    const SQRT2 = Math.SQRT2;
    const SQRT3 = Math.sqrt(3);

    // Master application state
    const state = {
      patternIndex: 0,
      variationIndex: 0,
      customFold: null,       // null = plate default, otherwise 3..36
      thetaOverride: null,    // Hankin contact angle chosen with the slider (degrees)
      deltaOverride: null,    // Hankin contact offset chosen with the slider (fraction of edge)
      mode: 'guided',         // 'guided' | 'practice' | 'perspective' | 'generators' | 'lissajous'
      currentStep: 4,         // plates open on the finished pattern (the last of the five steps)
      stepProgress: 1,
      isPlaying: false,
      animSpeed: 1.0,
      guideOpacity: 0.75,
      strapwork: false,
      showDual: false,
      compare: { on: false, patternIndex: 0, variationIndex: 0, theta: null }, // v4.1 side-by-side view
      showInstruments: true,
      inkColor: '#241f1c',
      illumination: 'none',
      tileCount: 1,
      baseRadiusMM: 45,
      pxPerMM: 3.4,
      plateZoom: 1,           // plate view zoom and pan (screen only; exports stay at true scale)
      platePanX: 0,
      platePanY: 0,
      viewW: 900,             // canvas size in CSS px, kept by resizeCanvas
      viewH: 600,
      // Practice
      practiceTool: 'compass',
      showLoupe: true,
      sandboxMode: false,
      userStrokes: [],
      dragStart: null,
      pointerPos: null,
      pointerPx: null,
      snappedVertex: null,
      // Lissajous & harmonic lab
      lissajous: {
        a: 3, b: 4, phaseDeg: 45, damping: 0, overtone: 0,
        drift: false, showWheels: true, stepIndex: 4
      },
      // Perspective atelier
      perspective: {
        lessonIndex: 0,
        stepIndex: 4,
        horizonMM: -8,        // horizon height relative to the drawing centre (negative = above)
        vpSpreadMM: 68,       // viewing distance D (= distance from the centre to VPL / VPR at 45°)
        tiltDeg: 24,          // camera pitch (3-point) or slope angle (inclined planes)
        showGuides: true,
        allowDrag: true,
        draggingHandle: null  // 'hl' | 'vp' | 'vpz'
      },
      // Pattern generators
      generators: {
        activeId: 'rose-trochoid',
        stepIndex: 4,
        rose: { kind: 'rose', k: 5, dDeg: 71, loops: 1 },
        celtic: { rows: 4, cols: 4, strands: 2, weave: true },
        truchet: { grid: 6, mode: 'arcs', seed: 108 },
        penrose: { kind: 'rhombus', iterations: 4, girih: true },
        chladni: { m: 3, n: 5, shape: 'square', sharpness: 0.08 },
        phyllo: { count: 180, angleDeg: 137.508, spirals: true },
        kaleido: { n: 8, mode: 'dihedral', complexity: 5, showLines: true },
        ext: {}               // V4 generators (gen-ext.js): one settings object per generator
      },
      lastFrameTime: 0
    };

    const LISSAJOUS_STEPS = [
      { title: '1. Orthogonal Axes & Amplitude', desc: 'Draw the horizontal and vertical axes and mark the amplitude A = 45.0 mm on each side of the centre.' },
      { title: '2. Horizontal Oscillator (frequency a)', desc: 'The upper wheel turns a times per cycle; its pen projects vertical drop-lines: x(t) = A·sin(a·t + δ).' },
      { title: '3. Vertical Oscillator (frequency b) & Phase δ', desc: 'The left wheel turns b times per cycle; its pen projects horizontal scan-lines: y(t) = A·sin(b·t). The phase δ shifts the first wheel.' },
      { title: '4. Trace the Locus', desc: 'Plot the point where each drop-line meets its scan-line. For whole-number a and b the figure closes after one full turn (t = 0 → 2π).' },
      { title: '5. Harmonograph Decay & Overtones', desc: 'A real pendulum loses energy: multiply both motions by e^(−γt) for a spiralling harmonograph, or add an overtone for guilloché-like ribbons.' }
    ];

    const LISSAJOUS_PRESETS = [
      { a: 1, b: 1, phase: 90, label: '1 : 1 Circle (δ = 90°)' },
      { a: 1, b: 2, phase: 90, label: '1 : 2 Figure-eight' },
      { a: 2, b: 3, phase: 90, label: '2 : 3 Perfect fifth' },
      { a: 3, b: 4, phase: 45, label: '3 : 4 Perfect fourth' },
      { a: 4, b: 5, phase: 90, label: '4 : 5 Major third' },
      { a: 5, b: 6, phase: 90, label: '5 : 6 Minor third' },
      { a: 3, b: 5, phase: 90, label: '3 : 5 Major sixth' },
      { a: 5, b: 8, phase: 90, label: '5 : 8 Minor sixth' },
      { a: 1, b: 3, phase: 0, label: '1 : 3 Twelfth' },
      { a: 7, b: 8, phase: 30, label: '7 : 8 Whole tone' }
    ];

    /**
     * PERSPECTIVE LESSONS (6 lessons, 5 steps each). Every drawing is a true
     * projection, so the construction lines in the text land exactly on the
     * projected points.
     */
    const PERSPECTIVE_LESSONS = [
      {
        id: 'one-point', tag: '1-PT',
        title: 'One-Point Perspective: Cube & Arcade Bays',
        subtitle: 'Horizon, VP, Distance Point & Repeating Bays',
        ratioText: 'Diagonals vanish at DP',
        uses: 'Horizon height • Viewing distance D (VP ↔ DP)',
        steps: [
          { title: '1. Horizon Line, VP & Distance Points', desc: 'Draw the horizon (HL) at eye level. Mark the vanishing point VP straight ahead and the two distance points DP at a distance D on either side; D is how far your eye is from the picture.' },
          { title: '2. Front Face in the Picture Plane', desc: 'Draw the front face of the cube as a true square: it touches the picture plane, so it keeps its real size and shape.' },
          { title: '3. Orthogonals to VP', desc: 'From each corner of the square draw an orthogonal (a line going straight back) to the VP. Every edge that runs straight back meets there.' },
          { title: '4. Depth by the Distance-Point Diagonal', desc: 'A 45° diagonal on the ground vanishes at a distance point. Draw from the front-left corner to the right DP: where it cuts the right-hand orthogonal is exactly one side-length back. Close the cube there.' },
          { title: '5. Repeat Equal Bays (Midpoint Method)', desc: 'On a wall to the right, set the first bay (two posts) by eye. Run the top, middle and foot of the front post to the VP. A diagonal from the top of one post through the middle of the next meets the foot line exactly where the following post stands. Repeat, then swing a round arch over each bay.' }
        ]
      },
      {
        id: 'two-point', tag: '2-PT',
        title: 'Two-Point Perspective: Block & Gable Roof',
        subtitle: 'Leading Edge, VPL & VPR, Measured Roof Ridge',
        ratioText: 'Box turned 45° to the picture',
        uses: 'Horizon height • VP spread (D)',
        steps: [
          { title: '1. Horizon & Two Vanishing Points', desc: 'Draw HL and mark VPL and VPR. For a block turned 45° to you they sit an equal distance D either side of the centre of vision.' },
          { title: '2. Leading Vertical Edge', desc: 'Draw the corner nearest you as a true vertical. It is the only edge seen at full height.' },
          { title: '3. Sightlines to VPL & VPR', desc: 'Join the top and bottom of the leading edge to both vanishing points. These lines carry the two walls away from you.' },
          { title: '4. Close the Walls', desc: 'Cut the walls with verticals at their back corners. The hidden back corner is where the remaining lines to VPL and VPR cross.' },
          { title: '5. Gable Roof from the Wall Centre', desc: 'Find the centre of the end wall by crossing its diagonals. Raise a vertical there, mark the ridge height, and run the ridge back to the VP of the long wall. Join the ridge ends to the eaves.' }
        ]
      },
      {
        id: 'three-point', tag: '3-PT',
        title: 'Three-Point Perspective: Tower Seen from Above',
        subtitle: 'Tilted Picture Plane & Vertical VP',
        ratioText: 'Verticals converge',
        uses: 'Horizon height • VP spread (D) • Camera tilt',
        steps: [
          { title: '1. Horizon & Lateral VPs', desc: 'Draw HL with VPL and VPR. When the camera tilts, these two points move apart: they sit D ÷ cos(tilt) from the centre line.' },
          { title: '2. Vertical Vanishing Point', desc: 'Looking down (positive tilt) all verticals meet at a nadir below; looking up (negative tilt) at a zenith above. Its distance from the centre of vision is D ÷ tan(tilt).' },
          { title: '3. Converging Vertical Edges', desc: 'Draw the tower’s vertical edges toward the vertical VP instead of keeping them parallel.' },
          { title: '4. Top & Base to VPL and VPR', desc: 'Run the top and base outlines to VPL and VPR. Where these lines cross the converging verticals you get the tower’s corners.' },
          { title: '5. Floors & Plinth', desc: 'Divide the tower into storeys. Equal storeys look shorter as they move away from you; take each floor line to VPL and VPR.' }
        ]
      },
      {
        id: 'inclined-planes', tag: 'TILT',
        title: 'Inclined Planes & the Auxiliary Vanishing Point',
        subtitle: 'Ramps and Roof Slopes Above VPR',
        ratioText: 'Slope VP above VPR',
        uses: 'Horizon height • VP spread (D) • Slope angle (tilt slider)',
        steps: [
          { title: '1. Horizon, VPL & VPR', desc: 'Set up an ordinary two-point view: HL with VPL and VPR.' },
          { title: '2. Ground Footprint', desc: 'Draw the rectangular footprint of the ramp on the ground plane using VPL and VPR.' },
          { title: '3. Auxiliary VP for the Slope', desc: 'A slope that rises toward VPR vanishes on the vertical through VPR. Its distance above HL is the distance from VPR to your eye (D·√2 in this 45° view) times tan(slope). Rising slopes vanish above HL, falling ones below.' },
          { title: '4. Sloping Edges', desc: 'Draw the two rising edges of the ramp to the auxiliary VP and close the top with a line to VPL.' },
          { title: '5. Equal Steps on the Slope', desc: 'Divide the slope into equal bays: cross the diagonals of each bay to find its centre, or step the bays back to the auxiliary VP. Every bay edge across the ramp goes to VPL.' }
        ]
      },
      {
        id: 'perspective-ellipses', tag: 'ELLIPSE',
        title: 'Circles in Perspective: Ellipse, Drum & Dome',
        subtitle: 'The 8-Point Method in a Perspective Square',
        ratioText: '0.707 from the centre',
        uses: 'Horizon height • Viewing distance D',
        steps: [
          { title: '1. Perspective Square', desc: 'Draw a square lying on the ground in one-point perspective. The circle will touch the middle of each of its sides.' },
          { title: '2. Diagonals & Centre Lines', desc: 'Draw both diagonals; they cross at the true centre. Through it draw a line to the VP and a horizontal. They meet the sides at the 4 points where the circle touches.' },
          { title: '3. Four Diagonal Points (0.707 Rule)', desc: 'On the front edge mark two points 0.707 of the half-side out from its middle (about 0.146 of the side in from each corner). Run them to the VP. They cut the diagonals at 0.707 of the half-diagonal from the centre — that is 0.293 of it in from each corner. These are 4 more points on the circle.' },
          { title: '4. Ellipse Through 8 Points', desc: 'Draw a smooth ellipse through all 8 points. Its widest part (the major axis) lies a little in front of the true centre: the perspective centre is not the middle of the ellipse.' },
          { title: '5. Drum & Dome', desc: 'Lift a second ellipse straight up for the top of a drum and join the two with vertical tangents. The dome above is shown by its front and side meridian arcs.' }
        ]
      },
      {
        id: 'sightline-grid', tag: 'GRID',
        title: 'Perspective Floor Grid by Diagonal Sightlines',
        subtitle: 'Equal Depth Intervals from One Diagonal',
        ratioText: 'Depths shrink toward HL',
        uses: 'Horizon height • Viewing distance D (VP ↔ DP)',
        steps: [
          { title: '1. Horizon, VP & Distance Point', desc: 'Set HL, the central VP and a distance point DP at distance D to one side.' },
          { title: '2. Equal Baseline Divisions', desc: 'Mark equal intervals of 12.0 mm (1.2 cm) along the front edge of the floor (the ground line).' },
          { title: '3. Orthogonal Fan', desc: 'Draw a line from every division to the VP.' },
          { title: '4. One Diagonal to DP', desc: 'Draw a single diagonal from the front-left corner to DP. It crosses each orthogonal one tile further back than the last.' },
          { title: '5. Horizontal Depth Lines', desc: 'Through each crossing draw a horizontal. The floor is now a grid of equal squares; notice how each row is shallower than the one in front.' }
        ]
      }
    ];

    /**
     * 8 PATTERN GENERATORS
     */
    const GENERATORS_LIST = [
      { id: 'rose-trochoid', code: 'G1', name: 'Rose Curves & Trochoids', subtitle: 'r = R·cos(kθ), hypotrochoid & epitrochoid (spirograph)' },
      { id: 'maurer-star', code: 'G2', name: 'Maurer Roses', subtitle: 'Points every d° on a rose r = sin(nθ), joined in order' },
      { id: 'celtic-knots', code: 'G3', name: 'Celtic Knots & Plaitwork', subtitle: 'Medial-graph plait, break-lines and true over-under' },
      { id: 'truchet-tiles', code: 'G4', name: 'Truchet & Smith Tiles', subtitle: 'Quarter-arcs, two-colour Smith fill, diagonals, multi-scale' },
      { id: 'penrose-girih', code: 'G5', name: 'Penrose Tilings & Girih Lines', subtitle: 'P3 rhombs or P2 kite & dart by subdivision; Hankin girih overlay' },
      { id: 'chladni-nodal', code: 'G6', name: 'Chladni & Cymatic Nodal Figures', subtitle: 'Square-plate modes, circular Bessel modes, octagon approximation' },
      { id: 'phyllotaxis', code: 'G7', name: 'Phyllotaxis & Parastichies', subtitle: 'Vogel spiral at divergence angle α, Fibonacci spiral arms' },
      { id: 'kaleidoscope', code: 'G8', name: 'Kaleidoscope & Wallpaper', subtitle: 'Dihedral Dₙ mirrors and p4m wallpaper group' }
    ];

    const GENERATOR_STEPS = {
      'rose-trochoid': [
        ['Frame circle', 'Draw the bounding circle of radius R = 45.0 mm.'],
        ['Polar grid', 'Divide the circle into equal sectors; each petal or loop is centred on one of them.'],
        ['Rolling circle', 'For a trochoid, show the fixed circle and the rolling circle with its pen arm.'],
        ['Trace the curve', 'Trace the full closed curve. A rose r = R·cos(kθ) with k = p/q closes after qπ (p·q odd) or 2qπ.'],
        ['Copies & ink', 'Add rotated copies (copies slider) and ink.']
      ],
      'maurer-star': [
        ['Frame circle', 'Draw the bounding circle.'],
        ['Underlying rose', 'Draw the rose r = sin(nθ) lightly.'],
        ['Step points', 'Mark 361 points on the rose, every d degrees: θ = 0, d, 2d, …'],
        ['Join in order', 'Join the points in order with straight lines: this is the Maurer rose.'],
        ['Copies & ink', 'Add rotated copies (copies slider) and ink.']
      ],
      'celtic-knots': [
        ['Grid of dots', 'Lay out a grid of rows × columns squares.'],
        ['Grid edges', 'Every edge of the grid will carry one crossing of the knot.'],
        ['Crossings & breaks', 'Mark the midpoint of every edge. Break-lines (red) stop strands from crossing there and turn them back instead.'],
        ['Strand path', 'Join the midpoints diagonally inside each square and loop round the border: this is the medial graph of the grid.'],
        ['Over & under', 'Thicken the strands into bands and alternate over-under at every crossing.']
      ],
      'truchet-tiles': [
        ['Square grid', 'Divide the frame into equal squares.'],
        ['Tile orientations', 'Each tile has two (arcs) or four (triangles) possible orientations, chosen by the seed.'],
        ['Place the tiles', 'Draw each tile in its chosen orientation.'],
        ['Continuous paths', 'The motifs meet edge to edge and form continuous paths or regions.'],
        ['Colour & ink', 'Fill regions in two colours where the mode allows and ink.']
      ],
      'penrose-girih': [
        ['Sun of triangles', 'Start from a wheel of 10 Robinson (golden) triangles.'],
        ['Subdivide', 'Cut every triangle into smaller golden triangles, as many times as the depth slider says.'],
        ['Join into tiles', 'Pair the halves into rhombs (P3) or kites and darts (P2). The tiling never repeats.'],
        ['Girih lines', 'Draw Hankin rays at 54° from the middle of every edge: the result resembles girih strapwork.'],
        ['Colour & ink', 'Colour the two tile types and ink.']
      ],
      'chladni-nodal': [
        ['Plate outline', 'Draw the plate: square, circle or octagon.'],
        ['Mode numbers', 'Choose the mode numbers (m, n).'],
        ['Vibration field', 'Compute how far each point of the plate moves in that mode.'],
        ['Sand settles', 'Sand gathers where the plate does not move. The band width slider sets how much sand is shown.'],
        ['Nodal lines', 'Ink the exact nodal lines (where the movement is zero).']
      ],
      'phyllotaxis': [
        ['Frame', 'Draw the frame circle.'],
        ['Divergence angle', 'Each new floret turns by the divergence angle α from the last (137.508° is the golden angle).'],
        ['Vogel spiral', 'Place floret i at radius ∝ √i and angle i·α, so every floret gets the same area.'],
        ['Parastichies', 'Join each floret to its nearest neighbours: two families of spirals appear, usually consecutive Fibonacci numbers.'],
        ['Ink', 'Ink the florets.']
      ],
      'kaleidoscope': [
        ['Frame', 'Draw the frame.'],
        ['Mirror lines', 'Draw the mirror lines: n mirrors through the centre (Dₙ), or the square-and-diagonal mirrors of p4m.'],
        ['Motif in one cell', 'Draw a random motif in one fundamental cell (set by the complexity slider).'],
        ['Reflect', 'Reflect the motif across every mirror line.'],
        ['Ink', 'Ink the completed symmetric design.']
      ]
    };

    // Illumination palettes
    const PALETTES = {
      none: null,
      lapis: { primary: 'rgba(24, 64, 138, 0.78)', secondary: 'rgba(218, 173, 68, 0.82)', accent: 'rgba(245, 236, 218, 0.85)' },
      emerald: { primary: 'rgba(18, 104, 72, 0.78)', secondary: 'rgba(214, 174, 78, 0.78)', accent: 'rgba(232, 241, 229, 0.8)' },
      vermilion: { primary: 'rgba(168, 42, 36, 0.78)', secondary: 'rgba(224, 180, 74, 0.82)', accent: 'rgba(25, 48, 92, 0.75)' },
      turquoise: { primary: 'rgba(17, 126, 138, 0.78)', secondary: 'rgba(228, 186, 84, 0.8)', accent: 'rgba(32, 54, 96, 0.75)' },
      royal: { primary: 'rgba(28, 58, 118, 0.8)', secondary: 'rgba(178, 52, 42, 0.76)', accent: 'rgba(226, 182, 72, 0.85)' }
    };

    const PARCHMENT = '#f4e8cc';
    const GUIDE_COLOR = '#8b6c42';
    const HILITE_COLOR = '#b03a24'; // what the current lesson step adds

    function formatMMCM(mm) {
      return `${mm.toFixed(1)} mm (${(mm / 10).toFixed(1)} cm)`;
    }

    function polar(cx, cy, r, angleRad) {
      return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
    }

    function dist(a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    function lineIntersection(p1, p2, p3, p4) {
      const denom = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
      if (Math.abs(denom) < 1e-9) return null;
      const t = ((p1.x - p3.x) * (p3.y - p4.y) - (p1.y - p3.y) * (p3.x - p4.x)) / denom;
      return { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
    }

    // Seeded pseudo-random generator (mulberry32) so seeds give repeatable designs
    function makeRng(seed) {
      let a = (seed >>> 0) || 1;
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function gcd(a, b) {
      a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
      while (b) { [a, b] = [b, a % b]; }
      return a || 1;
    }

    // Draws a band (strap) along a polyline: dark outline then light core
    function strokeBandPath(c, pts, widthPx, outlinePx, coreColor, inkColor, cap) {
      if (pts.length < 2) return;
      c.save();
      c.lineCap = cap || 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y);
      c.strokeStyle = inkColor;
      c.lineWidth = widthPx + outlinePx * 2;
      c.stroke();
      c.strokeStyle = coreColor;
      c.lineWidth = widthPx;
      c.stroke();
      c.restore();
    }
