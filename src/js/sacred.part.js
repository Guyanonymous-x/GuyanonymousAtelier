      // PLATE I
      {
        id: 'vesica-seed',
        plate: 'I',
        category: 'sacred',
        name: 'Vesica Piscis & Seed of Life',
        subtitle: '6-Fold Genesis & √3 Proportion',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '√3 ≈ 1.732 (Mandorla)',
        angleText: '60.0° / 120.0°',
        variations: ['7-Circle Seed of Life', 'Vesica Piscis & √3 Axis', '12-Petal Genesis Lens'],
        steps: [
          { title: '1. The Central Monad', desc: 'Set compass to R = 45.0 mm. Place needle at center origin and scribe the primary circle.', compass: { cx: 0, cy: 0, r: 1 } },
          { title: '2. The Vesica Piscis', desc: 'Move compass needle to top intersection and scribe a second equal circle (R = 45.0 mm) to form the sacred mandorla.', compass: { cx: 0, cy: -1, r: 1 } },
          { title: '3. Upper Triquetra Arcs', desc: 'Place needle on upper-left and upper-right Vesica intersections and swing two equal circles.', compass: { cx: 0.866, cy: -0.5, r: 1 } },
          { title: '4. Lower Petal Completion', desc: 'Continue stepping the compass around the circumference at 60° intervals to complete all 6 surrounding circles.', compass: { cx: 0, cy: 1, r: 1 } },
          { title: '5. Sacred Lens & Hexagonal Matrix', desc: 'Inscribe the central 6-fold rosette lenses and connecting √3 structural chords.', compass: { cx: -0.866, cy: 0.5, r: 1 } }
        ],
        build(R, varIdx) {
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          primary.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: R });
          const angles = [0, 1, 2, 3, 4, 5].map(i => i * 60 * DEG - Math.PI / 2);
          const centers = angles.map(a => polar(0, 0, R, a));
          vertices.push(...centers);
          primary.push({ step: 1, type: 'circle', cx: centers[0].x, cy: centers[0].y, r: R });
          if (varIdx === 1) {
            guides.push({ step: 1, type: 'line', x1: -R * SQRT3 / 2, y1: -R / 2, x2: R * SQRT3 / 2, y2: -R / 2 });
            guides.push({ step: 1, type: 'line', x1: 0, y1: -R, x2: 0, y2: 0 });
          }
          primary.push({ step: 2, type: 'circle', cx: centers[1].x, cy: centers[1].y, r: R });
          primary.push({ step: 2, type: 'circle', cx: centers[5].x, cy: centers[5].y, r: R });
          primary.push({ step: 3, type: 'circle', cx: centers[2].x, cy: centers[2].y, r: R });
          primary.push({ step: 3, type: 'circle', cx: centers[3].x, cy: centers[3].y, r: R });
          primary.push({ step: 3, type: 'circle', cx: centers[4].x, cy: centers[4].y, r: R });
          guides.push({ step: 3, type: 'circle', cx: 0, cy: 0, r: R * 2 });
          if (varIdx === 2) {
            for (let i = 0; i < 6; i++) {
              const cMid = polar(0, 0, R, i * 60 * DEG);
              primary.push({ step: 4, type: 'circle', cx: cMid.x, cy: cMid.y, r: R });
            }
          }
          for (let i = 0; i < 6; i++) {
            const next = (i + 1) % 6;
            guides.push({ step: 4, type: 'line', x1: centers[i].x, y1: centers[i].y, x2: centers[next].x, y2: centers[next].y });
            dualLines.push({ x1: 0, y1: 0, x2: centers[i].x, y2: centers[i].y });
            const mid1 = polar(0, 0, R * 0.52, angles[i] + 30 * DEG);
            const mid2 = polar(0, 0, R * 0.52, angles[i] - 30 * DEG);
            polygons.push({ role: i % 2 === 0 ? 'primary' : 'secondary', points: [{ x: 0, y: 0 }, mid2, centers[i], mid1] });
          }
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE II
      {
        id: 'egg-of-life',
        plate: 'II',
        category: 'sacred',
        name: 'Egg of Life & Morphogenetic Lattice',
        subtitle: '8-Sphere Cellular Division & Cube Core',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '1 : √2 : √3 Cellular',
        angleText: '60.0° / 120.0°',
        variations: ['7-Sphere Planar Egg of Life', 'Inscribed Cubic Core Lattice', 'Dual Tetrahedron Resonance'],
        steps: [
          { title: '1. Primary Seed Construction', desc: 'Draft the faint Seed of Life guide circles at radius r = 26.0 mm.', compass: { cx: 0, cy: 0, r: 0.58 } },
          { title: '2. Upper Triadic Spheres', desc: 'Ink the three upper alternating spheres centered at 0°, 120°, and 240°.', compass: { cx: 0, cy: -0.58, r: 0.58 } },
          { title: '3. Lower Triadic Spheres', desc: 'Ink the three alternating spheres centered at 60°, 180°, and 300° plus the central core sphere.', compass: { cx: 0.5, cy: 0.29, r: 0.58 } },
          { title: '4. Hexagonal Cellular Envelope', desc: 'Connect the 6 outer sphere centers to reveal the isometric cube projection within the Egg of Life.', compass: { cx: 0, cy: 0, r: 1.16 } },
          { title: '5. Harmonic Containment Ring', desc: 'Scribe the outer bounding circle (R = 52.0 mm) tangentially enclosing the cellular cluster.', compass: { cx: 0, cy: 0, r: 1.16 } }
        ],
        build(R, varIdx) {
          const r = R * 0.52;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          guides.push({ step: 0, type: 'circle', cx: 0, cy: 0, r });
          const cPts = [0, 1, 2, 3, 4, 5].map(i => polar(0, 0, r, i * 60 * DEG - Math.PI / 2));
          vertices.push(...cPts);
          cPts.forEach(c => guides.push({ step: 0, type: 'circle', cx: c.x, cy: c.y, r }));

          primary.push({ step: 2, type: 'circle', cx: 0, cy: 0, r });
          [0, 2, 4].forEach(i => primary.push({ step: 1, type: 'circle', cx: cPts[i].x, cy: cPts[i].y, r }));
          [1, 3, 5].forEach(i => primary.push({ step: 2, type: 'circle', cx: cPts[i].x, cy: cPts[i].y, r }));

          for (let i = 0; i < 6; i++) {
            primary.push({ step: 3, type: 'line', x1: cPts[i].x, y1: cPts[i].y, x2: cPts[(i + 1) % 6].x, y2: cPts[(i + 1) % 6].y });
            if (varIdx >= 1 && i % 2 === 0) {
              primary.push({ step: 3, type: 'line', x1: 0, y1: 0, x2: cPts[i].x, y2: cPts[i].y });
            }
            dualLines.push({ x1: cPts[i].x, y1: cPts[i].y, x2: cPts[(i + 2) % 6].x, y2: cPts[(i + 2) % 6].y });
          }
          primary.push({ step: 4, type: 'circle', cx: 0, cy: 0, r: r * 2 });
          polygons.push({ role: 'primary', points: [cPts[0], cPts[2], cPts[4]] });
          polygons.push({ role: 'secondary', points: [cPts[1], cPts[3], cPts[5]] });
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE III
      {
        id: 'flower-of-life',
        plate: 'III',
        category: 'sacred',
        name: 'Flower of Life (19 Circles)',
        subtitle: 'Harmonic Hexagonal Lattice',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '1 : 2 : √3 Lattice',
        angleText: '60.0° Hexagonal',
        variations: ['Classic 19-Circle & Double Ring', 'Expanded 37-Circle Matrix', 'Seed & Egg of Life Core'],
        steps: [
          { title: '1. Central Seed of Life', desc: 'Construct the 7-circle Seed of Life at unit radius r = 22.5 mm.', compass: { cx: 0, cy: 0, r: 0.5 } },
          { title: '2. Second Harmonic Ring (6 Circles)', desc: 'Place compass on outer intersections at distance r√3 and scribe 6 new circles.', compass: { cx: 0.866, cy: 0, r: 0.5 } },
          { title: '3. Third Harmonic Ring (6 Vertex Circles)', desc: 'Place compass at the 6 cardinal tips (distance 2r) to complete the 19-circle Flower of Life.', compass: { cx: 0, cy: -1, r: 0.5 } },
          { title: '4. Peripheral Guard Frame', desc: 'Add the hexagonal perimeter chords framing the 19-circle matrix.', compass: { cx: 0.866, cy: -0.5, r: 0.5 } },
          { title: '5. Double Containment Ring', desc: 'Open compass to R = 67.5 mm (3r) and R = 71.0 mm to scribe the sacred double boundary.', compass: { cx: 0, cy: 0, r: 1.5 } }
        ],
        build(R, varIdx) {
          const r = R * 0.48;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          primary.push({ step: 0, type: 'circle', cx: 0, cy: 0, r });
          for (let i = 0; i < 6; i++) {
            const c = polar(0, 0, r, i * 60 * DEG - Math.PI / 2);
            vertices.push(c);
            primary.push({ step: 0, type: 'circle', cx: c.x, cy: c.y, r });
          }
          for (let i = 0; i < 6; i++) {
            const c = polar(0, 0, r * SQRT3, i * 60 * DEG);
            vertices.push(c);
            primary.push({ step: 1, type: 'circle', cx: c.x, cy: c.y, r });
          }
          for (let i = 0; i < 6; i++) {
            const c = polar(0, 0, r * 2, i * 60 * DEG - Math.PI / 2);
            vertices.push(c);
            primary.push({ step: 2, type: 'circle', cx: c.x, cy: c.y, r });
          }
          if (varIdx === 1) {
            for (let i = 0; i < 12; i++) {
              const c = polar(0, 0, r * 2.65, i * 30 * DEG);
              primary.push({ step: 3, type: 'circle', cx: c.x, cy: c.y, r });
            }
          } else {
            for (let i = 0; i < 6; i++) {
              const p1 = polar(0, 0, r * 2, i * 60 * DEG - Math.PI / 2);
              const p2 = polar(0, 0, r * 2, ((i + 1) % 6) * 60 * DEG - Math.PI / 2);
              guides.push({ step: 3, type: 'line', x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
            }
          }
          const boundR = varIdx === 1 ? r * 3.55 : r * 3.0;
          primary.push({ step: 4, type: 'circle', cx: 0, cy: 0, r: boundR });
          primary.push({ step: 4, type: 'circle', cx: 0, cy: 0, r: boundR * 1.06 });
          for (let i = 0; i < 6; i++) {
            const a = i * 60 * DEG - Math.PI / 2;
            const c1 = polar(0, 0, r, a);
            const c2 = polar(0, 0, r * 2, a);
            const s1 = polar(0, 0, r * 1.4, a - 18 * DEG);
            const s2 = polar(0, 0, r * 1.4, a + 18 * DEG);
            polygons.push({ role: 'primary', points: [c1, s1, c2, s2] });
            dualLines.push({ x1: 0, y1: 0, x2: c2.x, y2: c2.y });
          }
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE IV
      {
        id: 'metatrons-cube',
        plate: 'IV',
        category: 'sacred',
        name: "Fruit of Life & Metatron's Cube",
        subtitle: '13 Circles & 78 Lines (a Modern Figure)',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '1 : 2 : 4 Radial Nodes',
        angleText: '30.0° / 60.0° Isometric',
        variations: ["Full Metatron's Cube (78 Lines)", 'Star Tetrahedron (Merkaba) Focus', 'Icosahedron / Dodecahedron Net'],
        steps: [
          { title: '1. Central Sphere & Tri-Axial Grid', desc: 'Scribe central circle (r = 15.3 mm) and draw three axes spaced at 60°.', compass: { cx: 0, cy: 0, r: 0.34 } },
          { title: '2. Inner Ring of 6 Spheres', desc: 'Step outward by 2r (30.6 mm) along each axis to place the 6 inner Fruit of Life circles.', compass: { cx: 0, cy: -0.68, r: 0.34 } },
          { title: '3. Outer Ring of 6 Spheres (13 Total)', desc: 'Step outward to 4r (61.2 mm) along the 6 axes to complete the 13 feminine circles.', compass: { cx: 0, cy: -1.36, r: 0.34 } },
          { title: '4. Masculine Star Tetrahedron & Hexagon', desc: 'Connect outer centers into a hexagon and dual equilateral triangles.', compass: { cx: 0, cy: 0, r: 1.36 } },
          { title: '5. Complete 78-Line Platonic Matrix', desc: 'Connect all 13 circle centres to every other centre: 13 × 12 ÷ 2 = 78 lines. Flat outlines of the cube, octahedron and star tetrahedron can be traced in it. The popular claim that all 5 Platonic solids appear is modern folklore: the icosahedron and dodecahedron need golden-ratio points that the figure does not contain.', compass: { cx: 0, cy: 0, r: 1.7 } }
        ],
        build(R, varIdx) {
          const r = R * 0.33;
          const guides = [], primary = [], polygons = [], dualLines = [], centers = [{ x: 0, y: 0 }];
          primary.push({ step: 0, type: 'circle', cx: 0, cy: 0, r });
          for (let i = 0; i < 6; i++) {
            const p = polar(0, 0, r * 4.6, i * 60 * DEG - Math.PI / 2);
            guides.push({ step: 0, type: 'line', x1: 0, y1: 0, x2: p.x, y2: p.y });
          }
          for (let i = 0; i < 6; i++) {
            const c = polar(0, 0, r * 2, i * 60 * DEG - Math.PI / 2);
            centers.push(c);
            primary.push({ step: 1, type: 'circle', cx: c.x, cy: c.y, r });
          }
          for (let i = 0; i < 6; i++) {
            const c = polar(0, 0, r * 4, i * 60 * DEG - Math.PI / 2);
            centers.push(c);
            primary.push({ step: 2, type: 'circle', cx: c.x, cy: c.y, r });
          }
          const outer = centers.slice(7, 13), inner = centers.slice(1, 7);
          for (let i = 0; i < 6; i++) {
            const next = (i + 1) % 6, skip2 = (i + 2) % 6;
            primary.push({ step: 3, type: 'line', x1: outer[i].x, y1: outer[i].y, x2: outer[next].x, y2: outer[next].y });
            primary.push({ step: 3, type: 'line', x1: outer[i].x, y1: outer[i].y, x2: outer[skip2].x, y2: outer[skip2].y });
            primary.push({ step: 3, type: 'line', x1: inner[i].x, y1: inner[i].y, x2: inner[next].x, y2: inner[next].y });
          }
          polygons.push({ role: 'primary', points: [outer[0], outer[2], outer[4]] });
          polygons.push({ role: 'secondary', points: [outer[1], outer[3], outer[5]] });
          for (let i = 0; i < centers.length; i++) {
            for (let j = i + 1; j < centers.length; j++) {
              if (varIdx === 1 && (i > 0 && j > 0 && dist(centers[i], centers[j]) > r * 4.1)) continue;
              primary.push({ step: 4, type: 'line', x1: centers[i].x, y1: centers[i].y, x2: centers[j].x, y2: centers[j].y });
            }
          }
          for (let i = 0; i < 6; i++) dualLines.push({ x1: inner[i].x, y1: inner[i].y, x2: outer[(i + 1) % 6].x, y2: outer[(i + 1) % 6].y });
          return { guides, primary, polygons, dualLines, vertices: centers };
        }
      },

      // PLATE V
      {
        id: 'platonic-tetrahedron',
        plate: 'V',
        category: 'sacred',
        name: 'Tetrahedron & Star Merkaba Projection',
        subtitle: '4-Face Fire Solid & Dual Interpenetration',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '1 : √3 Edge-to-Height',
        angleText: '60.0° / 120.0° Isometric',
        variations: ['Complete Star Tetrahedron (Merkaba)', 'Single Tetrahedron Elevation', 'Inscribed Octahedral Heart'],
        steps: [
          { title: '1. Circumscribing Sphere & Axes', desc: 'Scribe outer sphere R = 52.0 mm and establish vertical and horizontal axes.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '2. Ascending Fire Tetrahedron', desc: 'Connect vertices at 0°, 120°, and 240° plus the central apex.', compass: { cx: 0, cy: -1.15, r: 1.15 } },
          { title: '3. Descending Water Tetrahedron', desc: 'Invert the compass to 60°, 180°, and 300° to interlace the counter-rotating tetrahedron.', compass: { cx: 0, cy: 1.15, r: 1.15 } },
          { title: '4. Hexagonal Containment Envelope', desc: 'Join all 6 exterior vertices to form the orthographic hexagonal silhouette.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '5. Inner Octahedral Intersection', desc: 'Highlight the central regular hexagon where the two tetrahedra interpenetrate.', compass: { cx: 0, cy: 0, r: 0.66 } }
        ],
        build(R, varIdx) { return buildPlatonicProjection(R * 1.15, 'tetra', varIdx); }
      },

      // PLATE VI
      {
        id: 'platonic-cube-octa',
        plate: 'VI',
        category: 'sacred',
        name: 'Hexahedron (Cube) & Octahedron Dual',
        subtitle: 'Earth & Air Platonic Reciprocity',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '1 : √2 : √3 Isometric',
        angleText: '60.0° / 120.0° Isometric',
        variations: ['Cube with Inscribed Dual Octahedron', 'Necker Wireframe Cube', 'Cuboctahedron Vector Equilibrium'],
        steps: [
          { title: '1. Isometric Hexagon Perimeter', desc: 'Scribe circle R = 52.0 mm and mark 6 equal chords around the circumference.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '2. Three Visible Cubic Faces', desc: 'Draw three radii at 0°, 120°, and 240° from the center to define the isometric cube.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '3. Midpoint Face-Center Ring', desc: 'Scribe inner circle r = 26.0 mm locating the exact centers of all 6 cubic faces.', compass: { cx: 0, cy: 0, r: 0.58 } },
          { title: '4. Dual Octahedron Perimeter', desc: 'Connect the 6 face-centers to construct the dual regular octahedron.', compass: { cx: 0, cy: 0, r: 0.58 } },
          { title: '5. Internal Octahedral Triangulation', desc: 'Draw the triangular facets of the octahedron suspended inside the cube.', compass: { cx: 0, cy: 0, r: 0.58 } }
        ],
        build(R, varIdx) { return buildPlatonicProjection(R * 1.15, 'cube-octa', varIdx); }
      },

      // PLATE VII
      {
        id: 'platonic-dodecahedron',
        plate: 'VII',
        category: 'sacred',
        name: 'Dodecahedron Golden Projection',
        subtitle: '12-Pentagon Aether Solid & φ Tiers',
        defaultFold: 10,
        supportsFoldMorph: false,
        ratioText: 'φ ≈ 1.618 Pentagonal',
        angleText: '36.0° / 72.0° / 108.0°',
        variations: ['Full 20-Vertex Projection', 'Central Pentagon & Spokes', 'Stellated Dodecahedron'],
        steps: [
          { title: '1. Outer Decagonal Horizon', desc: 'Scribe outer sphere R = 52.0 mm and divide into 10 equal 36° segments.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '2. Golden Ratio Mid-Tier Ring', desc: 'Set compass to R/φ (32.1 mm) and scribe the middle vertex ring.', compass: { cx: 0, cy: 0, r: 0.71 } },
          { title: '3. Radial Edge Spokes', desc: 'Connect the outer 10 vertices to the inner φ-ring along 36° spokes.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '4. Pentagonal Face Chords', desc: 'Bridge alternate vertices on the φ-ring to form the visible pentagonal faces.', compass: { cx: 0, cy: 0, r: 0.71 } },
          { title: '5. Polar Pentagon Core (R/φ²)', desc: 'Inscribe the central pentagon at radius R/φ² (19.8 mm) to complete the Aether solid.', compass: { cx: 0, cy: 0, r: 0.44 } }
        ],
        build(R, varIdx) { return buildPlatonicProjection(R * 1.15, 'dodeca', varIdx); }
      },

      // PLATE VIII
      {
        id: 'platonic-icosahedron',
        plate: 'VIII',
        category: 'sacred',
        name: 'Icosahedron Triangular Projection',
        subtitle: '20-Face Water Solid & Golden Sub-Triangles',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: 'φ : 1 : √3 Triangulation',
        angleText: '60.0° Geodesic',
        variations: ['Orthographic 20-Triangle Net', 'Dual Counter-Triangles', 'Geodesic Sub-Division'],
        steps: [
          { title: '1. Outer Hexagonal Hull', desc: 'Scribe circle R = 52.0 mm and construct the outer regular hexagon.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '2. Primary Equilateral Face', desc: 'Inscribe the front-facing equilateral triangle at radius 27.0 mm.', compass: { cx: 0, cy: 0, r: 0.6 } },
          { title: '3. Lateral Geodesic Struts', desc: 'Connect each vertex of the central triangle to its three nearest outer hexagon corners.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '4. Rear Inverted Triangle', desc: 'Construct the hidden rear triangle rotated by 60° to complete all 12 vertices.', compass: { cx: 0, cy: 0, r: 0.6 } },
          { title: '5. 20-Facet Symmetry Verification', desc: 'Verify the 20 equilateral triangular facets radiating symmetrically from the core.', compass: { cx: 0, cy: 0, r: 1.15 } }
        ],
        build(R, varIdx) { return buildPlatonicProjection(R * 1.15, 'icosa', varIdx); }
      },

      // PLATE IX
      {
        id: 'sri-yantra',
        plate: 'IX',
        category: 'sacred',
        name: 'Sri Yantra (9 Interlocking Triangles)',
        subtitle: '43 Triangles, 18 Marmas, Lotus & Bhupura',
        defaultFold: 8,
        supportsFoldMorph: false,
        ratioText: 'φ & π Sacred Harmonics',
        angleText: '45.0° / 22.5° Lotus Symmetry',
        variations: ['Complete Yantra with Bhupura', '9 Triangles Core Diagram', '16-Petal Padma Focus'],
        steps: [
          { title: '1. Central Bindu & Outer Perimeter', desc: 'Mark central Bindu and scribe primary circle (R = 45.0 mm) with cardinal axes.', compass: { cx: 0, cy: 0, r: 1.0 } },
          { title: '2. Four Upward Shiva Triangles', desc: 'Construct the 4 upward-pointing triangles anchored along the vertical meridian.', compass: { cx: 0, cy: -0.5, r: 0.8 } },
          { title: '3. Five Downward Shakti Triangles', desc: 'Interlace the 5 downward (Shakti) triangles with the 4 upward ones. Together they make 43 small triangles around the central bindu, with 18 marma points (where three lines meet) and 24 sandhi points (where two lines cross). The drawing here is a schematic: a true Sri Yantra needs its lines solved so the three-line meetings are exact.', compass: { cx: 0, cy: 0.5, r: 0.8 } },
          { title: '4. Inner 8-Petal & Outer 16-Petal Lotus', desc: 'Scribe two concentric rings around the yantra and divide into 8 and 16 lotus petals.', compass: { cx: 0, cy: 0, r: 1.25 } },
          { title: '5. The Square Bhupura (Earth Gate)', desc: 'Frame the entire mandala inside a stepped square sanctuary with 4 cardinal T-gates.', compass: { cx: 0, cy: 0, r: 1.55 } }
        ],
        build(R, varIdx) {
          const rCore = R * 0.82;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          guides.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: rCore });
          guides.push({ step: 0, type: 'line', x1: 0, y1: -rCore * 1.15, x2: 0, y2: rCore * 1.15 });
          guides.push({ step: 0, type: 'line', x1: -rCore * 1.15, y1: 0, x2: rCore * 1.15, y2: 0 });
          primary.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: 2.2 });
          const upTris = [
            { topY: -0.96, baseY: 0.28, halfW: 0.78 },
            { topY: -0.66, baseY: 0.56, halfW: 0.84 },
            { topY: -0.34, baseY: 0.80, halfW: 0.64 },
            { topY: -0.14, baseY: 0.96, halfW: 0.42 }
          ];
          const downTris = [
            { botY: 0.96, baseY: -0.30, halfW: 0.82 },
            { botY: 0.68, baseY: -0.58, halfW: 0.80 },
            { botY: 0.42, baseY: -0.82, halfW: 0.62 },
            { botY: 0.18, baseY: -0.14, halfW: 0.34 },
            { botY: 0.84, baseY: 0.08, halfW: 0.52 }
          ];
          upTris.forEach((t, idx) => {
            const p1 = { x: 0, y: t.topY * rCore }, p2 = { x: -t.halfW * rCore, y: t.baseY * rCore }, p3 = { x: t.halfW * rCore, y: t.baseY * rCore };
            vertices.push(p1, p2, p3);
            primary.push({ step: 1, type: 'line', x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
            primary.push({ step: 1, type: 'line', x1: p2.x, y1: p2.y, x2: p3.x, y2: p3.y });
            primary.push({ step: 1, type: 'line', x1: p3.x, y1: p3.y, x2: p1.x, y2: p1.y });
            if (idx === 0) polygons.push({ role: 'primary', points: [p1, p2, p3] });
          });
          downTris.forEach((t, idx) => {
            const p1 = { x: 0, y: t.botY * rCore }, p2 = { x: -t.halfW * rCore, y: t.baseY * rCore }, p3 = { x: t.halfW * rCore, y: t.baseY * rCore };
            vertices.push(p1, p2, p3);
            primary.push({ step: 2, type: 'line', x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
            primary.push({ step: 2, type: 'line', x1: p2.x, y1: p2.y, x2: p3.x, y2: p3.y });
            primary.push({ step: 2, type: 'line', x1: p3.x, y1: p3.y, x2: p1.x, y2: p1.y });
            if (idx === 0) polygons.push({ role: 'secondary', points: [p1, p2, p3] });
          });
          if (varIdx !== 1) {
            const rLotus1 = rCore * 1.02, rLotus1Out = rCore * 1.22, rLotus2Out = rCore * 1.40;
            primary.push({ step: 3, type: 'circle', cx: 0, cy: 0, r: rLotus1 });
            primary.push({ step: 3, type: 'circle', cx: 0, cy: 0, r: rLotus1Out });
            primary.push({ step: 3, type: 'circle', cx: 0, cy: 0, r: rLotus2Out });
            for (let i = 0; i < 8; i++) {
              const a1 = i * 45 * DEG, aMid = a1 + 22.5 * DEG, a2 = (i + 1) * 45 * DEG;
              const b1 = polar(0, 0, rLotus1, a1), tip = polar(0, 0, rLotus1Out, aMid), b2 = polar(0, 0, rLotus1, a2);
              primary.push({ step: 3, type: 'line', x1: b1.x, y1: b1.y, x2: tip.x, y2: tip.y });
              primary.push({ step: 3, type: 'line', x1: tip.x, y1: tip.y, x2: b2.x, y2: b2.y });
              polygons.push({ role: 'accent', points: [b1, tip, b2] });
            }
            for (let i = 0; i < 16; i++) {
              const a1 = i * 22.5 * DEG, aMid = a1 + 11.25 * DEG, a2 = (i + 1) * 22.5 * DEG;
              const b1 = polar(0, 0, rLotus1Out, a1), tip = polar(0, 0, rLotus2Out, aMid), b2 = polar(0, 0, rLotus1Out, a2);
              primary.push({ step: 3, type: 'line', x1: b1.x, y1: b1.y, x2: tip.x, y2: tip.y });
              primary.push({ step: 3, type: 'line', x1: tip.x, y1: tip.y, x2: b2.x, y2: b2.y });
            }
          }
          if (varIdx === 0) {
            const B = rCore * 1.54, gateW = B * 0.22, gateD = B * 0.12;
            const pts = [
              { x: -B, y: -B }, { x: -gateW, y: -B }, { x: -gateW, y: -B - gateD }, { x: gateW, y: -B - gateD }, { x: gateW, y: -B }, { x: B, y: -B },
              { x: B, y: -gateW }, { x: B + gateD, y: -gateW }, { x: B + gateD, y: gateW }, { x: B, y: gateW }, { x: B, y: B },
              { x: gateW, y: B }, { x: gateW, y: B + gateD }, { x: -gateW, y: B + gateD }, { x: -gateW, y: B }, { x: -B, y: B },
              { x: -B, y: gateW }, { x: -B - gateD, y: gateW }, { x: -B - gateD, y: -gateW }, { x: -B, y: -gateW }
            ];
            for (let i = 0; i < pts.length; i++) {
              const next = pts[(i + 1) % pts.length];
              primary.push({ step: 4, type: 'line', x1: pts[i].x, y1: pts[i].y, x2: next.x, y2: next.y });
            }
          }
          for (let i = 0; i < 8; i++) {
            const p = polar(0, 0, rCore * 1.2, i * 45 * DEG);
            dualLines.push({ x1: 0, y1: 0, x2: p.x, y2: p.y });
          }
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE X
      {
        id: 'golden-spiral',
        plate: 'X',
        category: 'sacred',
        name: 'Golden Ratio Spiral & φ Lattice',
        subtitle: 'Harmonic Division & Logarithmic Growth',
        defaultFold: 5,
        supportsFoldMorph: false,
        ratioText: 'φ = (1 + √5) / 2 ≈ 1.618',
        angleText: '137.5° Golden Angle',
        variations: ['Golden Rectangle & Quarter-Arcs', 'Counter-Rotating Phyllotaxis', 'Pentagonal φ Star Cascade'],
        steps: [
          { title: '1. Unit Square & Midpoint Bisection', desc: 'Draft the Golden Rectangle frame (105.6 mm × 65.3 mm) and bisect its square base.', compass: { cx: -0.35, cy: 0.4, r: 0.8 } },
          { title: '2. Swing the √5 Diagonal Arc', desc: 'Place needle at midpoint of base and swing the diagonal to generate the 1 : 1.618 Golden Proportion.', compass: { cx: -0.25, cy: 0.65, r: 1.45 } },
          { title: '3. Recursive Golden Square Subdivision', desc: 'Partition the Golden Rectangle into descending squares (1, 1, 2, 3, 5, 8, 13...).', compass: { cx: 0.35, cy: -0.1, r: 0.65 } },
          { title: '4. Quarter-Circle Fibonacci Spiral', desc: 'Place compass at each square corner in turn and swing 90° tangent arcs inward toward the eye of φ.', compass: { cx: 0.35, cy: 0.15, r: 0.45 } },
          { title: '5. Harmonic φ Circles & Eye Convergence', desc: 'Inscribe tangent harmonic circles and asymptotic cross-diagonals locating the Golden Eye.', compass: { cx: 0.44, cy: 0.18, r: 0.25 } }
        ],
        build(R, varIdx) {
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          const H = R * 1.45, W = H * PHI, x0 = -W / 2, y0 = -H / 2;
          primary.push({ step: 0, type: 'line', x1: x0, y1: y0, x2: x0 + W, y2: y0 });
          primary.push({ step: 0, type: 'line', x1: x0 + W, y1: y0, x2: x0 + W, y2: y0 + H });
          primary.push({ step: 0, type: 'line', x1: x0 + W, y1: y0 + H, x2: x0, y2: y0 + H });
          primary.push({ step: 0, type: 'line', x1: x0, y1: y0 + H, x2: x0, y2: y0 });

          const midBase = { x: x0 + H / 2, y: y0 + H }, topRightSq = { x: x0 + H, y: y0 };
          const diagR = dist(midBase, topRightSq);
          vertices.push(midBase, topRightSq);
          guides.push({ step: 1, type: 'line', x1: midBase.x, y1: midBase.y, x2: topRightSq.x, y2: topRightSq.y });
          guides.push({ step: 1, type: 'arc', cx: midBase.x, cy: midBase.y, r: diagR, start: -Math.atan2(H, H / 2), end: 0 });

          let rx = x0, ry = y0, rw = W, rh = H;
          const dirs = ['left', 'top', 'right', 'bottom'];
          for (let i = 0; i < 8; i++) {
            const dir = dirs[i % 4];
            let s, cx, cy, startA, endA, sqPts;
            if (dir === 'left') {
              s = rh; cx = rx + s; cy = ry + s; startA = Math.PI; endA = Math.PI * 1.5;
              sqPts = [{ x: rx, y: ry }, { x: rx + s, y: ry }, { x: rx + s, y: ry + s }, { x: rx, y: ry + s }];
              primary.push({ step: 2, type: 'line', x1: rx + s, y1: ry, x2: rx + s, y2: ry + s });
              rx += s; rw -= s;
            } else if (dir === 'top') {
              s = rw; cx = rx; cy = ry + s; startA = Math.PI * 1.5; endA = TAU;
              sqPts = [{ x: rx, y: ry }, { x: rx + s, y: ry }, { x: rx + s, y: ry + s }, { x: rx, y: ry + s }];
              primary.push({ step: 2, type: 'line', x1: rx, y1: ry + s, x2: rx + s, y2: ry + s });
              ry += s; rh -= s;
            } else if (dir === 'right') {
              s = rh; cx = rx + rw - s; cy = ry; startA = 0; endA = Math.PI * 0.5;
              sqPts = [{ x: cx, y: ry }, { x: cx + s, y: ry }, { x: cx + s, y: ry + s }, { x: cx, y: ry + s }];
              primary.push({ step: 2, type: 'line', x1: cx, y1: ry, x2: cx, y2: ry + s });
              rw -= s;
            } else {
              s = rw; cx = rx + s; cy = ry + rh - s; startA = Math.PI * 0.5; endA = Math.PI;
              sqPts = [{ x: rx, y: cy }, { x: rx + s, y: cy }, { x: rx + s, y: cy + s }, { x: rx, y: cy + s }];
              primary.push({ step: 2, type: 'line', x1: rx, y1: cy, x2: rx + s, y2: cy });
              rh -= s;
            }
            vertices.push({ x: cx, y: cy });
            primary.push({ step: 3, type: 'arc', cx, cy, r: s, start: startA, end: endA, thick: true });
            if (i < 5) polygons.push({ role: i % 2 === 0 ? 'primary' : 'secondary', points: sqPts });
          }
          guides.push({ step: 4, type: 'line', x1: x0, y1: y0, x2: x0 + W, y2: y0 + H });
          guides.push({ step: 4, type: 'line', x1: x0 + H, y1: y0, x2: x0, y2: y0 + H });
          if (varIdx === 1) {
            const goldenAngle = 137.507764 * DEG;
            for (let n = 1; n <= 55; n++) {
              const rad = Math.sqrt(n / 55) * H * 0.46;
              const pt = polar(0, 0, rad, n * goldenAngle);
              primary.push({ step: 4, type: 'circle', cx: pt.x, cy: pt.y, r: 2.2 });
            }
          } else if (varIdx === 2) {
            let cr = H * 0.48;
            for (let k = 0; k < 5; k++) {
              primary.push({ step: 4, type: 'circle', cx: 0, cy: 0, r: cr });
              cr /= PHI;
            }
          }
          dualLines.push({ x1: x0, y1: y0, x2: x0 + W, y2: y0 + H });
          dualLines.push({ x1: x0 + W, y1: y0, x2: x0, y2: y0 + H });
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE XI
      {
        id: 'silver-ratio-sacred-cut',
        plate: 'XI',
        category: 'sacred',
        name: 'Silver Ratio (√2) & Sacred Cut',
        subtitle: 'Roman Ad Quadratum & Octagonal Canon',
        defaultFold: 8,
        supportsFoldMorph: false,
        ratioText: 'δₛ = 1 + √2 ≈ 2.414',
        angleText: '45.0° / 90.0° Ad Quadratum',
        variations: ['Sacred Cut Corner Arcs', 'Ad Quadratum Nested Squares', 'Octagonal Cloister Plan'],
        steps: [
          { title: '1. Outer Square Sanctuary (100 × 100 mm)', desc: 'Construct a master square of side 100.0 mm with cardinal and diagonal axes.', compass: { cx: 0, cy: 0, r: 1.1 } },
          { title: '2. Swing Half-Diagonal Corner Arcs', desc: 'Place compass at each of the 4 square corners with radius equal to the half-diagonal (70.7 mm) and swing arcs across the square.', compass: { cx: -1.1, cy: -1.1, r: 1.56 } },
          { title: '3. Sacred Cut Orthogonal Grid', desc: 'Draw horizontal and vertical lines through the 8 arc intersections on the perimeter to divide the square in 1 : √2 : 1.', compass: { cx: 0, cy: 0, r: 0.46 } },
          { title: '4. Central Regular Octagon', desc: 'Connect the 8 perimeter arc intersections to reveal a mathematically exact regular octagon.', compass: { cx: 0, cy: 0, r: 1.1 } },
          { title: '5. Inscribed √2 Star & Cloister Ring', desc: 'Scribe the central fountain circle and 8-pointed Silver Ratio star.', compass: { cx: 0, cy: 0, r: 0.46 } }
        ],
        build(R, varIdx) {
          const S = R * 1.1;
          const diagHalf = S * SQRT2;
          const cut = diagHalf - S; // S * (sqrt(2) - 1)
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];

          const corners = [{ x: -S, y: -S }, { x: S, y: -S }, { x: S, y: S }, { x: -S, y: S }];
          vertices.push(...corners);
          for (let i = 0; i < 4; i++) {
            primary.push({ step: 0, type: 'line', x1: corners[i].x, y1: corners[i].y, x2: corners[(i + 1) % 4].x, y2: corners[(i + 1) % 4].y });
          }
          guides.push({ step: 0, type: 'line', x1: -S, y1: -S, x2: S, y2: S });
          guides.push({ step: 0, type: 'line', x1: S, y1: -S, x2: -S, y2: S });

          // Step 1: 4 corner arcs of radius half-diagonal
          guides.push({ step: 1, type: 'arc', cx: -S, cy: -S, r: diagHalf, start: 0, end: Math.PI / 2 });
          guides.push({ step: 1, type: 'arc', cx: S, cy: -S, r: diagHalf, start: Math.PI / 2, end: Math.PI });
          guides.push({ step: 1, type: 'arc', cx: S, cy: S, r: diagHalf, start: Math.PI, end: Math.PI * 1.5 });
          guides.push({ step: 1, type: 'arc', cx: -S, cy: S, r: diagHalf, start: Math.PI * 1.5, end: TAU });

          // Step 2: Sacred Cut grid lines at ±cut
          [-cut, cut].forEach(v => {
            primary.push({ step: 2, type: 'line', x1: v, y1: -S, x2: v, y2: S });
            primary.push({ step: 2, type: 'line', x1: -S, y1: v, x2: S, y2: v });
          });

          // Step 3: Exact Regular Octagon
          const octPts = [
            { x: -cut, y: -S }, { x: cut, y: -S },
            { x: S, y: -cut }, { x: S, y: cut },
            { x: cut, y: S }, { x: -cut, y: S },
            { x: -S, y: cut }, { x: -S, y: -cut }
          ];
          vertices.push(...octPts);
          for (let i = 0; i < 8; i++) {
            primary.push({ step: 3, type: 'line', x1: octPts[i].x, y1: octPts[i].y, x2: octPts[(i + 1) % 8].x, y2: octPts[(i + 1) % 8].y });
          }
          polygons.push({ role: 'primary', points: octPts });

          // Step 4: Central Cloister Ring & Ad Quadratum square
          primary.push({ step: 4, type: 'circle', cx: 0, cy: 0, r: cut });
          if (varIdx >= 1) {
            primary.push({ step: 4, type: 'line', x1: 0, y1: -S, x2: S, y2: 0 });
            primary.push({ step: 4, type: 'line', x1: S, y1: 0, x2: 0, y2: S });
            primary.push({ step: 4, type: 'line', x1: 0, y1: S, x2: -S, y2: 0 });
            primary.push({ step: 4, type: 'line', x1: -S, y1: 0, x2: 0, y2: -S });
          }
          dualLines.push({ x1: -cut, y1: -cut, x2: cut, y2: cut });
          dualLines.push({ x1: cut, y1: -cut, x2: -cut, y2: cut });
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE XII
      {
        id: 'torus-vortex',
        plate: 'XII',
        category: 'sacred',
        name: 'Torus Vortex Tube Lattice',
        subtitle: 'Rotational Circle Harmonics (24-Fold)',
        defaultFold: 12,
        supportsFoldMorph: true,
        ratioText: '1 : 2 Eccentricity',
        angleText: '15.0° / 30.0° Phase Shift',
        variations: ['24-Circle Standard Torus', '36-Circle High-Density Vortex', '12-Circle Star Torus'],
        steps: [
          { title: '1. Inner Eye & Outer Equator', desc: 'Scribe inner vortex throat circle (r = 10.8 mm) and outer boundary (R = 54.0 mm).', compass: { cx: 0, cy: 0, r: 1.2 } },
          { title: '2. Orbital Center Track', desc: 'Scribe dashed orbital track at radius 32.4 mm where rotating compass centers sit.', compass: { cx: 0, cy: 0, r: 0.72 } },
          { title: '3. Cardinal Quartet of Circles', desc: 'Place compass at N, E, S, W on orbital track and scribe 4 tangent circles.', compass: { cx: 0, cy: -0.72, r: 0.48 } },
          { title: '4. 12-Fold Harmonic Phase', desc: 'Step compass every 30° around the orbital track to weave the primary toroidal flow.', compass: { cx: 0.62, cy: -0.36, r: 0.48 } },
          { title: '5. Full 24-Fold Torus Field', desc: 'Bisect each 30° interval (15° steps) to lock the braided diamond interference cells.', compass: { cx: 0.36, cy: -0.62, r: 0.48 } }
        ],
        build(R, varIdx, customFold) {
          const N = varIdx === 1 ? 36 : (varIdx === 2 ? 12 : (customFold ? customFold * 2 : 24));
          const rOrbit = R * 0.72, rSub = R * 0.48;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          primary.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: rOrbit - rSub });
          primary.push({ step: 0, type: 'circle', cx: 0, cy: 0, r: rOrbit + rSub });
          guides.push({ step: 1, type: 'circle', cx: 0, cy: 0, r: rOrbit });
          for (let i = 0; i < N; i++) {
            const a = (i * TAU) / N - Math.PI / 2;
            const c = polar(0, 0, rOrbit, a);
            vertices.push(c);
            let stepAssign = 4;
            if (i % Math.max(1, Math.floor(N / 4)) === 0) stepAssign = 2;
            else if (i % 2 === 0) stepAssign = 3;
            primary.push({ step: stepAssign, type: 'circle', cx: c.x, cy: c.y, r: rSub });
            if (i % 2 === 0) {
              const p1 = polar(0, 0, rOrbit - rSub, a);
              const p2 = polar(0, 0, rOrbit + rSub, a + TAU / N);
              const p3 = polar(0, 0, rOrbit - rSub, a + (2 * TAU) / N);
              polygons.push({ role: (i / 2) % 2 === 0 ? 'primary' : 'secondary', points: [p1, p2, p3] });
              dualLines.push({ x1: c.x, y1: c.y, x2: polar(0, 0, rOrbit, a + (2 * TAU) / N).x, y2: polar(0, 0, rOrbit, a + (2 * TAU) / N).y });
            }
          }
          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE XIII
      {
        id: 'tree-of-life',
        plate: 'XIII',
        category: 'sacred',
        name: 'Tree of Life (Sephirothic Matrix)',
        subtitle: '10 Nodes, 22 Paths & Vesica Pillars',
        defaultFold: 6,
        supportsFoldMorph: false,
        ratioText: '1 : √3 Three Pillars',
        angleText: '30.0° / 60.0° Triadic',
        variations: ['Classical 10-Sephiroth & 22 Paths', 'With Da’at Hidden Node', 'Four-Circle Overlapping World'],
        steps: [
          { title: '1. Four Overlapping World Circles', desc: 'Scribe 4 vertically overlapping Vesica circles along the central Pillar of Equilibrium.', compass: { cx: 0, cy: -0.75, r: 0.45 } },
          { title: '2. Left & Right Pillars (Severity & Mercy)', desc: 'Erect vertical axes at ±r√3/2 to establish the three-pillar architectural frame.', compass: { cx: 0, cy: 0, r: 0.45 } },
          { title: '3. Place the 10 Sephiroth Nodes', desc: 'Scribe the 10 node circles at the sacred Vesica intersections.', compass: { cx: 0, cy: -1.1, r: 0.14 } },
          { title: '4. Horizontal & Vertical Pillar Paths', desc: 'Connect the vertical columns and horizontal triads with straightedge channels.', compass: { cx: 0, cy: 0, r: 0.45 } },
          { title: '5. Diagonal Harmonic Paths (22 Total)', desc: 'Draw all diagonal 60° pathways uniting the 10 nodes into the complete lattice.', compass: { cx: 0, cy: 0.5, r: 0.45 } }
        ],
        build(R, varIdx) {
          const r = R * 0.36;
          const dx = r * SQRT3 / 2;
          const dy = r * 0.5;
          const guides = [], primary = [], polygons = [], dualLines = [];

          // 4 vertical Vesica circles
          [-1.5 * r, -0.5 * r, 0.5 * r, 1.5 * r].forEach(cy => {
            guides.push({ step: 0, type: 'circle', cx: 0, cy, r });
          });

          // 3 Pillars
          [-dx, 0, dx].forEach(px => {
            guides.push({ step: 1, type: 'line', x1: px, y1: -2.2 * r, x2: px, y2: 2.2 * r });
          });

          const nodes = [
            { x: 0, y: -2 * r },      // 0 Keter
            { x: dx, y: -1.5 * r },   // 1 Chokmah
            { x: -dx, y: -1.5 * r },  // 2 Binah
            { x: dx, y: -0.5 * r },   // 3 Chesed
            { x: -dx, y: -0.5 * r },  // 4 Geburah
            { x: 0, y: 0 },           // 5 Tiferet
            { x: dx, y: 0.5 * r },    // 6 Netzach
            { x: -dx, y: 0.5 * r },   // 7 Hod
            { x: 0, y: 1.0 * r },     // 8 Yesod
            { x: 0, y: 2.0 * r }      // 9 Malkuth
          ];
          if (varIdx === 1) nodes.push({ x: 0, y: -1.0 * r }); // Da'at

          const nodeR = r * 0.22;
          nodes.forEach(n => {
            primary.push({ step: 2, type: 'circle', cx: n.x, cy: n.y, r: nodeR });
          });

          const straightPaths = [
            [0, 5], [5, 8], [8, 9],
            [1, 3], [3, 6],
            [2, 4], [4, 7],
            [1, 2], [3, 4], [6, 7]
          ];
          straightPaths.forEach(([a, b]) => {
            primary.push({ step: 3, type: 'line', x1: nodes[a].x, y1: nodes[a].y, x2: nodes[b].x, y2: nodes[b].y });
          });

          const diagPaths = [
            [0, 1], [0, 2],
            [1, 5], [2, 5],
            [3, 5], [4, 5],
            [5, 6], [5, 7],
            [6, 8], [7, 8],
            [6, 9], [7, 9]
          ];
          diagPaths.forEach(([a, b]) => {
            primary.push({ step: 4, type: 'line', x1: nodes[a].x, y1: nodes[a].y, x2: nodes[b].x, y2: nodes[b].y });
          });

          polygons.push({ role: 'primary', points: [nodes[0], nodes[1], nodes[5], nodes[2]] });
          polygons.push({ role: 'secondary', points: [nodes[5], nodes[3], nodes[8], nodes[4]] });
          polygons.push({ role: 'accent', points: [nodes[5], nodes[6], nodes[9], nodes[7]] });
          dualLines.push({ x1: nodes[2].x, y1: nodes[2].y, x2: nodes[6].x, y2: nodes[6].y });
          dualLines.push({ x1: nodes[1].x, y1: nodes[1].y, x2: nodes[7].x, y2: nodes[7].y });

          return { guides, primary, polygons, dualLines, vertices: nodes };
        }
      },

      // PLATE XIV
      {
        id: 'squaring-the-circle',
        plate: 'XIV',
        category: 'sacred',
        name: 'Squaring the Circle (Harmonic Quadrature)',
        subtitle: 'Earth Square & Heaven Circle Equal Perimeter',
        defaultFold: 4,
        supportsFoldMorph: false,
        ratioText: 'π / 4 ≈ 0.7854 (2πR = 4S)',
        angleText: '90.0° / 51.8° Pyramid Slope',
        variations: ['Equal Perimeter (2πR = 4S)', 'Equal Area (πR² = S²)', 'Great Pyramid & Lunar Triangle'],
        steps: [
          { title: '1. Earth Base Square (Side = 78.5 mm)', desc: 'Construct the horizontal baseline and erect the Earth Square of side S.', compass: { cx: 0, cy: 0, r: 0.87 } },
          { title: '2. Cardinal Cross & Diagonal Axes', desc: 'Bisect the square horizontally and vertically to locate the cosmic center.', compass: { cx: 0, cy: 0, r: 1.23 } },
          { title: '3. Heaven Circle (Radius R = 50.0 mm)', desc: 'Open compass to R = 2S/π (50.0 mm) so the circle circumference equals the square perimeter.', compass: { cx: 0, cy: 0, r: 1.11 } },
          { title: '4. Sacred Pyramid Triangle (51.84°)', desc: 'Connect the bottom corners of the square to the top zenith of the Heaven Circle.', compass: { cx: 0, cy: -1.11, r: 1.11 } },
          { title: '5. Kepler Triangle & Lunar Tangents', desc: 'Inscribe the √φ Kepler right triangle uniting Earth, Moon, and Heaven proportions.', compass: { cx: 0, cy: 0, r: 0.87 } }
        ],
        build(R, varIdx) {
          const rCircle = R * 1.1;
          const halfS = varIdx === 1 ? rCircle * Math.sqrt(Math.PI) / 2 : (rCircle * Math.PI) / 4;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];

          const sq = [{ x: -halfS, y: -halfS }, { x: halfS, y: -halfS }, { x: halfS, y: halfS }, { x: -halfS, y: halfS }];
          vertices.push(...sq);
          for (let i = 0; i < 4; i++) {
            primary.push({ step: 0, type: 'line', x1: sq[i].x, y1: sq[i].y, x2: sq[(i + 1) % 4].x, y2: sq[(i + 1) % 4].y });
          }
          guides.push({ step: 1, type: 'line', x1: -rCircle * 1.2, y1: 0, x2: rCircle * 1.2, y2: 0 });
          guides.push({ step: 1, type: 'line', x1: 0, y1: -rCircle * 1.2, x2: 0, y2: rCircle * 1.2 });
          guides.push({ step: 1, type: 'line', x1: -halfS, y1: -halfS, x2: halfS, y2: halfS });
          guides.push({ step: 1, type: 'line', x1: halfS, y1: -halfS, x2: -halfS, y2: halfS });

          primary.push({ step: 2, type: 'circle', cx: 0, cy: 0, r: rCircle });

          const apex = { x: 0, y: -rCircle };
          vertices.push(apex);
          primary.push({ step: 3, type: 'line', x1: sq[3].x, y1: sq[3].y, x2: apex.x, y2: apex.y });
          primary.push({ step: 3, type: 'line', x1: sq[2].x, y1: sq[2].y, x2: apex.x, y2: apex.y });
          polygons.push({ role: 'primary', points: [sq[3], apex, sq[2]] });

          if (varIdx === 2) {
            primary.push({ step: 4, type: 'circle', cx: 0, cy: -rCircle - halfS * 0.272, r: halfS * 0.272 });
          }
          primary.push({ step: 4, type: 'circle', cx: 0, cy: 0, r: halfS });
          dualLines.push({ x1: -halfS, y1: 0, x2: 0, y2: -rCircle });
          dualLines.push({ x1: halfS, y1: 0, x2: 0, y2: -rCircle });

          return { guides, primary, polygons, dualLines, vertices };
        }
      },

      // PLATE XV
      {
        id: 'sacred-enneagram',
        plate: 'XV',
        category: 'sacred',
        name: 'Sacred Enneagram & Nonagonal Harmony',
        subtitle: '9-Fold Law of Three & Law of Seven',
        defaultFold: 9,
        supportsFoldMorph: false,
        ratioText: '1 / 7 = 0.142857... Cyclic',
        angleText: '40.0° / 120.0° Nonagonal',
        variations: ['Classical Triangle + 1-4-2-8-5-7 Hexad', 'Regular 9/2 & 9/4 Enneagrams', '9-Petal Sufi Mandala'],
        steps: [
          { title: '1. Unity Circle & 9-Fold Division', desc: 'Scribe unity circle R = 52.0 mm and divide circumference into 9 equal 40° arcs.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '2. Radial 40° Harmonic Rays', desc: 'Draw faint guide rays from center to each of the 9 circumference nodes (9 at top zenith).', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '3. Central Equilateral Triangle (9-3-6)', desc: 'Connect nodes 9, 3, and 6 (120° apart) to establish the Law of Three.', compass: { cx: 0, cy: -1.15, r: 1.99 } },
          { title: '4. Periodic Hexad Path (1-4-2-8-5-7)', desc: 'Trace the repeating decimal sequence 1 → 4 → 2 → 8 → 5 → 7 → 1 across the circle.', compass: { cx: 0, cy: 0, r: 1.15 } },
          { title: '5. Outer Nonagonal Framing Ring', desc: 'Connect all 9 outer perimeter nodes into a regular nonagon.', compass: { cx: 0, cy: 0, r: 1.15 } }
        ],
        build(R, varIdx) {
          const r = R * 1.15;
          const guides = [], primary = [], polygons = [], dualLines = [], vertices = [{ x: 0, y: 0 }];
          primary.push({ step: 0, type: 'circle', cx: 0, cy: 0, r });
          // Node 0 at top = position 9, node 1 = pos 1 ... node 8 = pos 8
          const pts = [];
          for (let i = 0; i < 9; i++) {
            const p = polar(0, 0, r, i * 40 * DEG - Math.PI / 2);
            pts.push(p);
            vertices.push(p);
            guides.push({ step: 1, type: 'line', x1: 0, y1: 0, x2: p.x, y2: p.y });
          }
          // Step 2: Triangle 0-3-6
          primary.push({ step: 2, type: 'line', x1: pts[0].x, y1: pts[0].y, x2: pts[3].x, y2: pts[3].y });
          primary.push({ step: 2, type: 'line', x1: pts[3].x, y1: pts[3].y, x2: pts[6].x, y2: pts[6].y });
          primary.push({ step: 2, type: 'line', x1: pts[6].x, y1: pts[6].y, x2: pts[0].x, y2: pts[0].y });
          polygons.push({ role: 'primary', points: [pts[0], pts[3], pts[6]] });

          if (varIdx === 1) {
            for (let i = 0; i < 9; i++) {
              primary.push({ step: 3, type: 'line', x1: pts[i].x, y1: pts[i].y, x2: pts[(i + 4) % 9].x, y2: pts[(i + 4) % 9].y });
            }
          } else {
            const seq = [1, 4, 2, 8, 5, 7];
            for (let i = 0; i < seq.length; i++) {
              const a = pts[seq[i]], b = pts[seq[(i + 1) % seq.length]];
              primary.push({ step: 3, type: 'line', x1: a.x, y1: a.y, x2: b.x, y2: b.y });
            }
            polygons.push({ role: 'secondary', points: seq.map(idx => pts[idx]) });
          }

          for (let i = 0; i < 9; i++) {
            primary.push({ step: 4, type: 'line', x1: pts[i].x, y1: pts[i].y, x2: pts[(i + 1) % 9].x, y2: pts[(i + 1) % 9].y });
            dualLines.push({ x1: pts[i].x, y1: pts[i].y, x2: pts[(i + 2) % 9].x, y2: pts[(i + 2) % 9].y });
          }
          return { guides, primary, polygons, dualLines, vertices };
        }
      },
