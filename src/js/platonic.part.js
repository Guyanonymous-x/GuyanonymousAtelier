    function buildPlatonicProjection(R, type, varIdx) {
      const guides = [];
      const primary = [];
      const polygons = [];
      const dualLines = [];
      const vertices = [{ x: 0, y: 0 }];

      guides.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: R });
      guides.push({ step: 0, type: 'line', x1: 0, y1: -R * 1.1, x2: 0, y2: R * 1.1 });
      guides.push({ step: 0, type: 'line', x1: -R * 1.1, y1: 0, x2: R * 1.1, y2: 0 });

      if (type === 'tetra') {
        // Tetrahedron & Star Tetrahedron (Merkaba)
        const up = [0, 1, 2].map(i => polar(0, 0, R, i * 120 * DEG - Math.PI / 2));
        const dn = [0, 1, 2].map(i => polar(0, 0, R, i * 120 * DEG + Math.PI / 2));
        vertices.push(...up, ...dn);

        // Step 1: Upward Tetrahedron
        for (let i = 0; i < 3; i++) {
          primary.push({ step: 1, type: 'line', x1: up[i].x, y1: up[i].y, x2: up[(i + 1) % 3].x, y2: up[(i + 1) % 3].y });
          primary.push({ step: 1, type: 'line', x1: 0, y1: 0, x2: up[i].x, y2: up[i].y });
        }
        polygons.push({ role: 'primary', points: up });

        // Step 2: Interpenetrating Downward Tetrahedron (Merkaba)
        for (let i = 0; i < 3; i++) {
          primary.push({ step: 2, type: 'line', x1: dn[i].x, y1: dn[i].y, x2: dn[(i + 1) % 3].x, y2: dn[(i + 1) % 3].y });
          primary.push({ step: 2, type: 'line', x1: 0, y1: 0, x2: dn[i].x, y2: dn[i].y });
        }
        polygons.push({ role: 'secondary', points: dn });

        // Step 3: Outer Hexagonal Hull & Inner Octahedron Core
        const hex = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, R, i * 60 * DEG - Math.PI / 2));
        const inner = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, R / SQRT3, i * 60 * DEG));
        for (let i = 0; i < 6; i++) {
          primary.push({ step: 3, type: 'line', x1: hex[i].x, y1: hex[i].y, x2: hex[(i + 1) % 6].x, y2: hex[(i + 1) % 6].y });
          primary.push({ step: 4, type: 'line', x1: inner[i].x, y1: inner[i].y, x2: inner[(i + 1) % 6].x, y2: inner[(i + 1) % 6].y });
          dualLines.push({ x1: hex[i].x, y1: hex[i].y, x2: inner[i].x, y2: inner[i].y });
        }
      } else if (type === 'cube-octa') {
        // Hexahedron (Cube) & Octahedron Dual Isometric Projection
        const hex = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, R, i * 60 * DEG - Math.PI / 2));
        vertices.push(...hex);
        guides.push({ step: 1, type: 'circle', cx: 0, cy: 0, r: R * 0.5 });

        // Cube isometric edges
        for (let i = 0; i < 6; i++) {
          primary.push({ step: 1, type: 'line', x1: hex[i].x, y1: hex[i].y, x2: hex[(i + 1) % 6].x, y2: hex[(i + 1) % 6].y });
          if (i % 2 === 0) {
            primary.push({ step: 2, type: 'line', x1: 0, y1: 0, x2: hex[i].x, y2: hex[i].y });
          } else {
            guides.push({ step: 2, type: 'line', x1: 0, y1: 0, x2: hex[i].x, y2: hex[i].y });
          }
        }
        polygons.push({ role: 'primary', points: [{ x: 0, y: 0 }, hex[0], hex[1], hex[2]] });
        polygons.push({ role: 'secondary', points: [{ x: 0, y: 0 }, hex[2], hex[3], hex[4]] });
        polygons.push({ role: 'accent', points: [{ x: 0, y: 0 }, hex[4], hex[5], hex[0]] });

        // Dual Octahedron inscribed at midpoints
        const octa = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, R * 0.5, i * 60 * DEG));
        for (let i = 0; i < 6; i++) {
          primary.push({ step: 3, type: 'line', x1: octa[i].x, y1: octa[i].y, x2: octa[(i + 1) % 6].x, y2: octa[(i + 1) % 6].y });
          primary.push({ step: 4, type: 'line', x1: octa[i].x, y1: octa[i].y, x2: octa[(i + 2) % 6].x, y2: octa[(i + 2) % 6].y });
          dualLines.push({ x1: hex[i].x, y1: hex[i].y, x2: octa[i].x, y2: octa[i].y });
        }
      } else if (type === 'dodeca') {
        // Dodecahedron Golden 10-Fold Projection
        const outer10 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => polar(0, 0, R, i * 36 * DEG - Math.PI / 2));
        const mid10 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => polar(0, 0, R / PHI, i * 36 * DEG - Math.PI / 2));
        const inner5 = [0, 1, 2, 3, 4].map(i => polar(0, 0, R / (PHI * PHI), i * 72 * DEG - Math.PI / 2));
        vertices.push(...outer10, ...mid10, ...inner5);
        guides.push({ step: 1, type: 'circle', cx: 0, cy: 0, r: R / PHI });
        guides.push({ step: 1, type: 'circle', cx: 0, cy: 0, r: R / (PHI * PHI) });

        for (let i = 0; i < 10; i++) {
          primary.push({ step: 1, type: 'line', x1: outer10[i].x, y1: outer10[i].y, x2: outer10[(i + 1) % 10].x, y2: outer10[(i + 1) % 10].y });
          primary.push({ step: 2, type: 'line', x1: outer10[i].x, y1: outer10[i].y, x2: mid10[i].x, y2: mid10[i].y });
          primary.push({ step: 3, type: 'line', x1: mid10[i].x, y1: mid10[i].y, x2: mid10[(i + 2) % 10].x, y2: mid10[(i + 2) % 10].y });
        }
        for (let i = 0; i < 5; i++) {
          primary.push({ step: 4, type: 'line', x1: inner5[i].x, y1: inner5[i].y, x2: inner5[(i + 1) % 5].x, y2: inner5[(i + 1) % 5].y });
          primary.push({ step: 4, type: 'line', x1: inner5[i].x, y1: inner5[i].y, x2: mid10[i * 2].x, y2: mid10[i * 2].y });
          dualLines.push({ x1: 0, y1: 0, x2: outer10[i * 2].x, y2: outer10[i * 2].y });
        }
        polygons.push({ role: 'primary', points: inner5 });
      } else {
        // Icosahedron Triangular Projection
        const hex = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, R, i * 60 * DEG - Math.PI / 2));
        const triIn = [0, 1, 2].map(i => polar(0, 0, R * 0.52, i * 120 * DEG - Math.PI / 2));
        const triOut = [0, 1, 2].map(i => polar(0, 0, R * 0.52, i * 120 * DEG + Math.PI / 2));
        vertices.push(...hex, ...triIn, ...triOut);
        guides.push({ step: 1, type: 'circle', cx: 0, cy: 0, r: R * 0.52 });

        for (let i = 0; i < 6; i++) {
          primary.push({ step: 1, type: 'line', x1: hex[i].x, y1: hex[i].y, x2: hex[(i + 1) % 6].x, y2: hex[(i + 1) % 6].y });
        }
        for (let i = 0; i < 3; i++) {
          primary.push({ step: 2, type: 'line', x1: triIn[i].x, y1: triIn[i].y, x2: triIn[(i + 1) % 3].x, y2: triIn[(i + 1) % 3].y });
          primary.push({ step: 2, type: 'line', x1: hex[i * 2].x, y1: hex[i * 2].y, x2: triIn[i].x, y2: triIn[i].y });
          primary.push({ step: 3, type: 'line', x1: triIn[i].x, y1: triIn[i].y, x2: hex[(i * 2 + 1) % 6].x, y2: hex[(i * 2 + 1) % 6].y });
          primary.push({ step: 3, type: 'line', x1: triIn[i].x, y1: triIn[i].y, x2: hex[(i * 2 + 5) % 6].x, y2: hex[(i * 2 + 5) % 6].y });
          primary.push({ step: 4, type: 'line', x1: triOut[i].x, y1: triOut[i].y, x2: triOut[(i + 1) % 3].x, y2: triOut[(i + 1) % 3].y });
          dualLines.push({ x1: triIn[i].x, y1: triIn[i].y, x2: triOut[i].x, y2: triOut[i].y });
        }
        polygons.push({ role: 'primary', points: triIn });
        polygons.push({ role: 'secondary', points: triOut });
      }

      return { guides, primary, polygons, dualLines, vertices };
    }
