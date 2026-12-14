
      // PLATE XIX
      {
        id: 'islamic-6-tumbling-blocks',
        plate: 'XIX',
        category: 'islamic6',
        name: '6-Fold Tumbling Blocks (Muqarnas Plan)',
        subtitle: 'Isometric Cubic Illusion & Star Lozenge',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '1 : √3 Rhombic Lozenge',
        angleText: '60.0° / 120.0° Isometric',
        variations: ['3D Isometric Cube Cluster', 'Star-Core Tumbling Blocks', 'Double-Tier Muqarnas Vault'],
        steps: [
          { title: '1. Isometric Circle & 60° Axes', desc: 'Scribe circle R = 53.0 mm and draw three axes at 60° intervals.', compass: { cx: 0, cy: 0, r: 1.18 } },
          { title: '2. Half-Radius Isometric Ring', desc: 'Scribe inner circle at R/2 (26.5 mm) to locate the cube corner vertices.', compass: { cx: 0, cy: 0, r: 0.59 } },
          { title: '3. Central 6-Lozenge Star', desc: 'Connect the center to the 6 inner vertices and outer mid-vertices to form 6 isometric diamonds.', compass: { cx: 0, cy: 0, r: 0.59 } },
          { title: '4. Surrounding Cube Faces', desc: 'Extend parallel 60° edges outward to complete the 6 surrounding isometric cubes.', compass: { cx: 0, cy: 0, r: 1.18 } },
          { title: '5. Outer Hexagonal Architectural Frame', desc: 'Enclose the tumbling block cluster inside a regular hexagonal frame.', compass: { cx: 0, cy: 0, r: 1.18 } }
        ],
        build(R, varIdx) {
          const r = R * 1.18, rHalf = r * 0.52;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          guides.push({ step: 0, type: 'circle', cx: 0, cy: 0, r });
          guides.push({ step: 1, type: 'circle', cx: 0, cy: 0, r: rHalf });
          const out6 = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, r, i * 60 * DEG - Math.PI / 2));
          const in6 = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, rHalf, i * 60 * DEG - Math.PI / 2));
          const mid6 = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, r * 0.866, i * 60 * DEG));
          vertices.push(...out6, ...in6, ...mid6);

          for (let i = 0; i < 6; i++) {
            const next = (i + 1) % 6, prev = (i + 5) % 6;
            guides.push({ step: 0, type: 'line', x1: 0, y1: 0, x2: out6[i].x, y2: out6[i].y });
            // Central 6 rhombi
            primary.push({ step: 2, type: 'line', x1: 0, y1: 0, x2: in6[i].x, y2: in6[i].y });
            primary.push({ step: 2, type: 'line', x1: in6[i].x, y1: in6[i].y, x2: mid6[i].x, y2: mid6[i].y });
            primary.push({ step: 2, type: 'line', x1: mid6[i].x, y1: mid6[i].y, x2: in6[next].x, y2: in6[next].y });
            polygons.push({ role: i % 3 === 0 ? 'primary' : (i % 3 === 1 ? 'secondary' : 'accent'), points: [{ x: 0, y: 0 }, in6[i], mid6[i], in6[next]] });

            // Outer isometric cube faces
            primary.push({ step: 3, type: 'line', x1: in6[i].x, y1: in6[i].y, x2: out6[i].x, y2: out6[i].y });
            primary.push({ step: 3, type: 'line', x1: out6[i].x, y1: out6[i].y, x2: mid6[i].x, y2: mid6[i].y });
            primary.push({ step: 3, type: 'line', x1: out6[i].x, y1: out6[i].y, x2: mid6[prev].x, y2: mid6[prev].y });
            polygons.push({ role: (i + 1) % 3 === 0 ? 'primary' : 'secondary', points: [in6[i], out6[i], mid6[i]] });

            if (varIdx >= 1) {
              primary.push({ step: 4, type: 'line', x1: out6[i].x, y1: out6[i].y, x2: out6[next].x, y2: out6[next].y });
            }
            dualLines.push({ x1: mid6[i].x, y1: mid6[i].y, x2: mid6[next].x, y2: mid6[next].y });
          }
          return { guides, primary, polygons, dualLines, vertices };
        }
      },
