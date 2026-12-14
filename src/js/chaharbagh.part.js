        name: '8-Fold Persian Chahar-Bagh Garden Grid',
        subtitle: 'Four-Fold Paradise Courtyard Plan',
        defaultFold: 8,
        supportsFoldMorph: false,
        ratioText: '1 : √2 Architectural Grid',
        angleText: '45.0° / 90.0° Orthogonal',
        variations: ['Chahar-Bagh Water Channels', 'Double-Band Garden Lattice', 'Octagonal Pavilion Pool'],
        steps: [
          { title: '1. Orthogonal Garden Grid', desc: 'Construct a 3×3 square modular grid centered on the fountain origin.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '2. 45° Diagonal Garden Paths', desc: 'Draw 45° diagonals across every cell to locate the pavilions.', compass: { cx: 0, cy: 0, r: 0.85 } },
          { title: '3. Central Fountain & Corner Pavilions', desc: 'Scribe construction circles at the central pool and 4 corner hubs.', compass: { cx: -0.8, cy: -0.8, r: 0.56 } },
          { title: '4. Interlocking 8-Fold Star Pools', desc: 'Ink the central and corner 8-pointed stars.', compass: { cx: 0, cy: 0, r: 0.65 } },
          { title: '5. Continuous Water Channel Straps', desc: 'Connect the octagonal pools via orthogonal water channels.', compass: { cx: 0, cy: 0, r: 1.15 } }
        ],
        build(R, varIdx) {
          const S = R * 1.15, u = S * 0.5;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [];
          [-S, -u, 0, u, S].forEach(v => {
            guides.push({ step: 0, type: 'line', x1: v, y1: -S, x2: v, y2: S });
            guides.push({ step: 0, type: 'line', x1: -S, y1: v, x2: S, y2: v });
          });
          guides.push({ step: 1, type: 'line', x1: -S, y1: -S, x2: S, y2: S });
          guides.push({ step: 1, type: 'line', x1: S, y1: -S, x2: -S, y2: S });
          guides.push({ step: 1, type: 'line', x1: 0, y1: -S, x2: S, y2: 0 });
          guides.push({ step: 1, type: 'line', x1: S, y1: 0, x2: 0, y2: S });
          guides.push({ step: 1, type: 'line', x1: 0, y1: S, x2: -S, y2: 0 });
          guides.push({ step: 1, type: 'line', x1: -S, y1: 0, x2: 0, y2: -S });

          primary.push({ step: 0, type: 'line', x1: -S, y1: -S, x2: S, y2: -S });
          primary.push({ step: 0, type: 'line', x1: S, y1: -S, x2: S, y2: S });
          primary.push({ step: 0, type: 'line', x1: S, y1: S, x2: -S, y2: S });
          primary.push({ step: 0, type: 'line', x1: -S, y1: S, x2: -S, y2: -S });

          const hubs = [
            { x: 0, y: 0, r: u * 0.88 },
            { x: -u, y: -u, r: u * 0.52 },
            { x: u, y: -u, r: u * 0.52 },
            { x: u, y: u, r: u * 0.52 },
            { x: -u, y: u, r: u * 0.52 }
          ];
          hubs.forEach((h, hIdx) => {
            vertices.push({ x: h.x, y: h.y });
            guides.push({ step: 2, type: 'circle', cx: h.x, cy: h.y, r: h.r });
            const starPts = [];
            for (let i = 0; i < 8; i++) {
              const aTip = i * 45 * DEG, aVal = aTip + 22.5 * DEG;
              const tip = polar(h.x, h.y, h.r, aTip), val = polar(h.x, h.y, h.r * 0.52, aVal);
              vertices.push(tip, val);
              starPts.push(tip, val);
            }
            const stepNum = hIdx === 0 ? 3 : 4;
            for (let i = 0; i < starPts.length; i++) {
              const next = starPts[(i + 1) % starPts.length];
              primary.push({ step: stepNum, type: 'line', x1: starPts[i].x, y1: starPts[i].y, x2: next.x, y2: next.y });
            }
            polygons.push({ role: hIdx === 0 ? 'primary' : 'secondary', points: starPts });
          });
          const bridges = [
            [-S, 0, -u * 0.88, 0], [u * 0.88, 0, S, 0],
            [0, -S, 0, -u * 0.88], [0, u * 0.88, 0, S],
            [-u, -S, -u, -u * 1.52], [u, -S, u, -u * 1.52],
            [-u, S, -u, u * 1.52], [u, S, u, u * 1.52],
            [-S, -u, -u * 1.52, -u], [S, -u, u * 1.52, -u],
            [-S, u, -u * 1.52, u], [S, u, u * 1.52, u]
          ];
          bridges.forEach(b => primary.push({ step: 4, type: 'line', x1: b[0], y1: b[1], x2: b[2], y2: b[3] }));
          if (varIdx === 1) {
            primary.push({ step: 4, type: 'line', x1: 0, y1: -S, x2: S, y2: 0 });
            primary.push({ step: 4, type: 'line', x1: S, y1: 0, x2: 0, y2: S });
            primary.push({ step: 4, type: 'line', x1: 0, y1: S, x2: -S, y2: 0 });
            primary.push({ step: 4, type: 'line', x1: -S, y1: 0, x2: 0, y2: -S });
          }
          dualLines.push({ x1: -u, y1: -u, x2: u, y2: -u }, { x1: u, y1: -u, x2: u, y2: u }, { x1: u, y1: u, x2: -u, y2: u }, { x1: -u, y1: u, x2: -u, y2: -u });
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE XXXV
      {
