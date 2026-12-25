    /**
     * ============================================================================
     * ISLAMIC PLATES — each one is a real construction from ISLAMIC.build().
     * Names describe the geometry honestly; none claims a particular monument.
     * Steps are written from the numbers of the current build.
     * ============================================================================
     */
    function toRoman(n) {
      const map = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      let s = '';
      map.forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } });
      return s;
    }

    const ISLAMIC_PLATE_DEFS = [
      // 6 / 12-fold family
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '6.6.6' }, name: 'Hexagonal Hankin Stars', sub: 'Six-point stars on the 6³ honeycomb', th: [60, 30, 45] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.3.3.3.3.3' }, name: 'Triangular Hankin Lattice', sub: 'Hexagram lattice from the 3⁶ tiling', th: [30, 45, 72] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.6.3.6' }, name: 'Trihexagonal Stars', sub: 'Six-point stars & triangles on 3.6.3.6', th: [60, 45, 75] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.6.3.6', dual: true }, name: 'Rhombille (Tumbling Blocks) Lattice', sub: 'Hankin rays on the 60° rhomb tiling', th: [60, 45, 72] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.4.6.4' }, name: 'Rhombitrihexagonal Rosettes', sub: 'Hexagons, squares & triangles (3.4.6.4)', th: [60, 45, 72] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.4.6.4', dual: true }, name: 'Deltoidal Trihexagonal Kites', sub: 'Kite tiling, dual of 3.4.6.4', th: [60, 72, 30] },
      { cat: 'islamic6', fold: 12, spec: { kind: 'periodic', tiling: '3.12.12' }, name: 'Twelve-Point Stars on 3.12.12', sub: 'Dodecagons & triangles', th: [75, 60, 45] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.12.12', dual: true }, name: 'Triakis Triangular Lattice', sub: 'Isosceles triangles, dual of 3.12.12', th: [30, 22.5, 60] },
      { cat: 'islamic6', fold: 12, spec: { kind: 'periodic', tiling: '4.6.12' }, name: 'Twelve-Point Stars on 4.6.12', sub: 'Dodecagons, hexagons & squares', th: [60, 45, 75] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '4.6.12', dual: true }, name: 'Kisrhombille Lattice', sub: '30-60-90 triangles, dual of 4.6.12', th: [30, 22.5, 60] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.3.3.3.6' }, name: 'Snub Hexagonal Stars', sub: 'Chiral 3.3.3.3.6 tiling', th: [60, 45, 72] },
      { cat: 'islamic6', fold: 6, spec: { kind: 'periodic', tiling: '3.3.3.3.6', dual: true }, name: 'Floret Pentagonal Rosettes', sub: 'Six-petal florets, dual of 3.3.3.3.6', th: [60, 72, 54] },
      { cat: 'islamic6', fold: 12, spec: { kind: 'rosette', N: 12 }, name: '12-Point Rosette', sub: 'Dodecagon ringed by 12 pentagons', th: null },
      { cat: 'islamic6', fold: 18, spec: { kind: 'rosette', N: 18 }, name: '18-Point Rosette', sub: '18-gon ringed by 18 pentagons', th: null },
      { cat: 'islamic6', fold: 24, spec: { kind: 'rosette', N: 24 }, name: '24-Point Rosette', sub: '24-gon ringed by 24 pentagons', th: null },
      // 4 / 8 / 16-fold family
      { cat: 'islamic8', fold: 4, spec: { kind: 'periodic', tiling: '4.4.4.4' }, name: 'Square Hankin Lattice', sub: 'Stars & crosses from the 4⁴ grid', th: [60, 67.5, 30] },
      { cat: 'islamic8', fold: 8, spec: { kind: 'periodic', tiling: '4.8.8' }, name: 'Eight-Point Stars & Crosses', sub: 'Octagons & squares (4.8.8)', th: [67.5, 45, 60] },
      { cat: 'islamic8', fold: 8, spec: { kind: 'periodic', tiling: '4.8.8', dual: true }, name: 'Tetrakis Square Lattice', sub: 'Right isosceles triangles, dual of 4.8.8', th: [45, 36, 22.5] },
      { cat: 'islamic8', fold: 4, spec: { kind: 'periodic', tiling: '3.3.4.3.4' }, name: 'Snub Square Stars', sub: 'Squares & triangles (3.3.4.3.4)', th: [60, 45, 72] },
      { cat: 'islamic8', fold: 4, spec: { kind: 'periodic', tiling: '3.3.4.3.4', dual: true }, name: 'Cairo Pentagonal Lattice', sub: 'Pentagons, dual of the snub square', th: [60, 72, 45] },
      { cat: 'islamic8', fold: 4, spec: { kind: 'periodic', tiling: '3.3.3.4.4' }, name: 'Elongated Triangular Bands', sub: 'Rows of squares & triangles (3.3.3.4.4)', th: [60, 45, 72] },
      { cat: 'islamic8', fold: 4, spec: { kind: 'periodic', tiling: '3.3.3.4.4', dual: true }, name: 'Prismatic Pentagonal Lattice', sub: 'House-shaped pentagons, dual of 3.3.3.4.4', th: [60, 72, 54] },
      { cat: 'islamic8', fold: 8, spec: { kind: 'rosette', N: 8 }, name: '8-Point Rosette', sub: 'Octagon ringed by 8 pentagons', th: null },
      { cat: 'islamic8', fold: 16, spec: { kind: 'rosette', N: 16 }, name: '16-Point Rosette', sub: '16-gon ringed by 16 pentagons', th: null },
      // Girih & other symmetries
      { cat: 'complex', fold: 7, spec: { kind: 'rosette', N: 7 }, name: '7-Point Rosette', sub: 'Heptagon ringed by 7 pentagons', th: null },
      { cat: 'complex', fold: 9, spec: { kind: 'rosette', N: 9 }, name: '9-Point Rosette', sub: 'Nonagon ringed by 9 pentagons', th: null },
      { cat: 'complex', fold: 10, spec: { kind: 'rosette', N: 10 }, name: '10-Point Rosette', sub: 'Decagon ringed by 10 regular pentagons', th: [72, 54, 36] },
      { cat: 'complex', fold: 11, spec: { kind: 'rosette', N: 11 }, name: '11-Point Rosette', sub: 'Hendecagon ringed by 11 pentagons', th: null },
      { cat: 'complex', fold: 14, spec: { kind: 'rosette', N: 14 }, name: '14-Point Rosette', sub: '14-gon ringed by 14 pentagons', th: null },
      { cat: 'complex', fold: 20, spec: { kind: 'rosette', N: 20 }, name: '20-Point Rosette', sub: '20-gon ringed by 20 pentagons', th: null },
      { cat: 'complex', fold: 36, spec: { kind: 'rosette', N: 36 }, name: '36-Point Rosette', sub: '36-gon ringed by 36 pentagons', th: null },
      { cat: 'complex', fold: 10, spec: { kind: 'penrose', p: 'P3' }, name: 'Penrose Rhombs with Girih Lines', sub: 'Non-repeating P3 tiling, Hankin at 54°', th: [54, 36, 60] },
      { cat: 'complex', fold: 10, spec: { kind: 'penrose', p: 'P2' }, name: 'Penrose Kites & Darts', sub: 'Non-repeating P2 tiling with Hankin rays', th: [36, 30, 22.5] }
    ];

    // The visible region in mm for the current tile setting
    function islamicView(R, single) {
      if (single || state.tileCount === 1) return { type: 'circle', r: R };
      const f = state.tileCount === 3 ? 0.5 : 0.3;
      const scale = state.pxPerMM * f;
      return {
        type: 'rect',
        hw: Math.max(R, (state.viewW / 2 - 22) / scale),
        hh: Math.max(R, (Math.max(220, state.viewH - 115) / 2 - 10) / scale)
      };
    }

    var islamicLessonHook = null;
    function makeIslamicPlate(def, index) {
      const isRosette = def.spec.kind === 'rosette';
      const thetaPresets = def.th || [Math.round((90 - 180 / def.spec.N) * 10) / 10, 60, 45];
      const presets = thetaPresets.map(t => ({ th: t, d: 0 }));
      presets.push({ th: thetaPresets[0], d: 0.12 });
      const plate = {
        id: def.id || `islamic-${def.spec.kind}-${def.spec.tiling || def.spec.N || def.spec.p}${def.spec.dual ? '-dual' : ''}`,
        plate: def.plate || toRoman(16 + index),
        category: def.cat,
        name: def.name,
        subtitle: def.sub,
        defaultFold: def.fold,
        supportsFoldMorph: isRosette,
        minFold: isRosette ? 7 : 3,
        single: isRosette || !!def.single,
        islamic: true,
        spec: def.spec,
        presets,
        ratioText: def.ratio ? def.ratio : def.spec.kind === 'periodic' ? def.spec.tiling + (def.spec.dual ? ' dual' : '') : (isRosette ? `${def.spec.N}-gon + pentagons` : `Penrose ${def.spec.p}`),
        angleText: `${(360 / def.fold).toFixed(1)}°`,
        variations: presets.map(p => `θ ${p.th}°${p.d ? ` · offset δ ${p.d}` : ''}`),
        _steps: null,
        get steps() { return this._steps || placeholderSteps; },
        currentTheta(varIdx) {
          const p = this.presets[Math.min(varIdx, this.presets.length - 1)] || this.presets[0];
          return state.thetaOverride != null ? state.thetaOverride : p.th;
        },
        currentDelta(varIdx) {
          const p = this.presets[Math.min(varIdx, this.presets.length - 1)] || this.presets[0];
          return state.deltaOverride != null ? state.deltaOverride : p.d;
        },
        build(R, varIdx, fold) {
          const spec = Object.assign({}, this.spec);
          if (isRosette) spec.N = Math.max(7, Math.min(36, Math.round(fold || def.fold)));
          const th = this.currentTheta(varIdx), dl = this.currentDelta(varIdx);
          const g = ISLAMIC.build(spec, R, th, dl, islamicView(R, isRosette || !!def.single), { tile: isRosette || def.single ? 100 : state.adv.plate.tile, turn: state.adv.plate.turn });
          g.theta = th; g.delta = dl;
          if (islamicLessonHook) {
            try {
              const out = islamicLessonHook(spec, g, R, th, dl);
              out.g.theta = th; out.g.delta = dl;
              this._steps = out.steps;
              if (isRosette) { this.subtitle = `${spec.N}-gon ringed by ${spec.N} pentagons`; this.ratioText = `${spec.N}-gon + pentagons`; }
              return out.g;
            } catch (err) { console.error(err); }
          }
          this._steps = islamicSteps(spec, g, R, th, dl);
          if (isRosette) {
            this.subtitle = `${spec.N}-gon ringed by ${spec.N} pentagons`;
            this.ratioText = `${spec.N}-gon + pentagons`;
          }
          return g;
        }
      };
      return plate;
    }

    const placeholderSteps = [1, 2, 3, 4, 5].map(i => ({ title: `${i}.`, desc: '', compass: null }));

    function islamicSteps(spec, g, R, th, dl) {
      const i = g.info, e = i.edgeMM;
      const fmt1 = v => (Math.round(v * 10) / 10).toFixed(1);
      const steps = [];
      const c0 = { cx: 0, cy: 0, r: 1 };
      const cE = { cx: 0, cy: 0, r: Math.min(1, e / R) };
      if (spec.kind === 'periodic') {
        steps.push({
          title: '1. Frame & Repeat Cell',
          desc: `Draw the frame circle R = ${formatMMCM(R)}. The pattern repeats on a lattice; its cell is a parallelogram with sides ${formatMMCM(i.cell.a)} and ${formatMMCM(i.cell.b)} meeting at ${fmt1(i.cell.ang)}°. The faint lines mark the cells.`,
          compass: c0
        });
      } else if (spec.kind === 'rosette') {
        const inner = e / (2 * Math.sin(Math.PI / spec.N));
        steps.push({
          title: '1. Frame, Sectors & Two Circles',
          desc: `Draw the frame circle R = ${formatMMCM(R)} and divide it into ${spec.N} sectors of ${fmt1(360 / spec.N)}°. Draw circles of radius ${formatMMCM(inner)} and ${formatMMCM(inner + e)}: the corners of the central ${spec.N}-gon lie on the first, the pentagons' side corners on the second.`,
          compass: { cx: 0, cy: 0, r: inner / R }
        });
      } else if (spec.kind === 'custom') {
        steps.push({ title: `1. ${i.step1[0]}`, desc: i.step1[1], compass: c0 });
      } else {
        steps.push({
          title: '1. The Sun of Golden Triangles',
          desc: `Start from a wheel of 10 golden (Robinson) triangles, 36° each. Cut every triangle into smaller golden triangles ${i.depth} times; each cut shrinks the edges by φ ≈ 1.618.`,
          compass: c0
        });
      }
      const edgeNote = spec.dual ? `Its edges differ in length; the scale unit is e = ${formatMMCM(e)}.` : `Every edge is e = ${formatMMCM(e)}.`;
      steps.push({
        title: `2. ${i.tilingName}`,
        desc: `Draw the tiling of ${i.tileWords}. ${edgeNote} About ${i.tileCount} tiles fall inside the frame.`,
        compass: cE
      });
      steps.push({
        title: '3. Mark Every Edge Midpoint',
        desc: `Mark the midpoint of every edge (${i.midCount} inside the frame). Two strands will cross at each of them.`,
        compass: { cx: 0, cy: 0, r: Math.min(1, e / (2 * R)) }
      });
      let rayText = `From each midpoint draw two rays into every tile, each at the contact angle θ = ${fmt1(th)}° to the edge. Stop each ray where it meets the ray from the next edge of the same tile.`;
      if (dl > 0) rayText += ` Here the two rays start ${formatMMCM(dl * e)} either side of the midpoint (offset δ = ${dl}), so they cross just inside the tile.`;
      if (i.failedPairs > 0) rayText += ` At this angle some corners are too uneven for the rays to meet inside the tile, so those rays run to the corner.`;
      steps.push({ title: `4. Hankin Rays at θ = ${fmt1(th)}°`, desc: rayText, compass: null });
      steps.push({
        title: '5. Interlace & Illumination',
        desc: 'Erase the tiling. Thicken the lines into bands and weave them over and under in turn at every crossing (Strapwork toggle). Colour the stars and the shapes between them (Illumination).',
        compass: null
      });
      return steps;
    }

    ISLAMIC_PLATE_DEFS.forEach((def, idx) => PATTERNS.push(makeIslamicPlate(def, idx)));
