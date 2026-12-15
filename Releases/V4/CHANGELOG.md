# Guy's Atelier v4.1: changes

Release file: `Guyanonymous_Atelier_v4.html` (same name as v4.0). It is one file and works offline. Built 15 December 2026. Self-test: ALL PASS.

- **Full lessons for the Classical plates (XLIX–LX).** Every Classical plate now has a complete compass-and-ruler lesson, like the Sacred and Islamic plates. It shows where to put the needle, how wide to open the compass, which points to rule through and what each step adds. There are 6 to 25 steps per variation.
  - Gothic arches: the equilateral arch, the arch family and the rose window.
  - The labyrinth: drawn wall by wall from the seed.
  - Knots and trinities.
  - Root rectangles: the √2 to √5 rectangles and the armature.
  - The monochord.
  - The Archimedean and Kepler solids.
  - The 8-, 16- and 32-point compass roses.
  - Yin-yang and the bagua.
  - The Vitruvian figure and the Modulor.
- **Colouring book** (button "Colouring"). Saves the pattern lines only, in black on white, scaled to fill an A4 or US Letter page. You can save this plate, every variation of it, or every plate in its section, with a cover page listing the plates. Each page can carry a QR code that opens the plate in the Atelier.
- **Step sheets** (button "Step sheets"). Saves the lesson as a workbook: every step as a small numbered diagram with its title and instructions, six to a page, on A4 or US Letter. What each step adds is shown in red.
- **Share link and QR code** (button "Share link"). Makes a link that carries the current settings in the address itself (plate, variation, fold, θ, δ, step, size, colours, or the lab's settings). Nothing is uploaded, and the app stays offline. Opening the link opens the same view. The QR code of the link is also printed in the title block of Pattern, Lesson and Print Sheet PDFs.
- **Compare side by side** (button "Compare", beside Final). Shows two plates, or the same plate at two θ values, next to each other at the same scale. Choose the plate, variation and θ for the right-hand side in the bar above the drawing.
- **Credits and licences.** The app file now carries Tailwind CSS's full MIT licence notice, and the README has a "Credits and third-party licences" section. No third-party models, fonts or images are included.

# Guy's Atelier v4.0: changes

Release file: `Guyanonymous_Atelier_v4.html`. It is one file and works offline.
Built 14 December 2026. It has 68 plates, 29 new generators and labs, and 279 paper templates (numbered 1–281; 248 and 266 are not used). Self-test: ALL PASS.

V4 builds every idea in `Releases/V3/IDEAS-REPORT.md`, apart from the Islamic plates listed under "Deferred" below. The work plan is in `V4-PLAN.md`.

## Plates and drafting
- **Step-by-step lessons rewritten for every Sacred and Islamic plate.** The Guided Steps no longer stop at five. Each lesson now shows, one step at a time, where to put the compass needle and how wide to open it, which two points to lay the ruler on, and which new points to mark. Points carry letters or numbers, and what each step adds is drawn in a highlight colour.
  - **Sacred (I–XV):** 10 to 30 steps each. Circles are divided with real constructions: stepping the radius (6, 12), perpendiculars and halving (4, 8, 16), and the pentagon from the radius (5, 10). The golden cut, the Sri Yantra's triangles and lotus, and the true views of the Platonic solids are built from them. Where no exact construction exists (7, 9, π), the lesson says so and shows the best method.
  - **Islamic (XVI–XLVIII, LXIII–LXVIII):** 13 to 27 steps each. Build the first tile with compass and ruler, then each other tile on a shared edge, and repeat the field. Halve an edge, construct the contact angle θ on an arc (60° from an equilateral triangle, 90° from a perpendicular, then halving for 75°, 67.5°, 45°, 22.5° and others), then draw the rays one edge, one tile and one tile type at a time. Rosettes, dual tilings and Penrose tilings each have their own opening.
  - **Khatam and Sixteen Divisions:** full constructions of the eight and sixteen divisions, the squares, the inner corners, and (in the field variation) the square grid.
- **Zoom and move the plates.** Each plate now opens scaled so the whole figure shows (it was cut off on smaller screens, e.g. Vesica Piscis & Seed of Life). Zoom with the mouse wheel, the − / + / Fit buttons at the top right of the drawing, or the + / − / 0 keys. Drag to move the plate (in Compass & Sandbox, drag with the right or middle button). Exports stay at true scale.
- **Compass Constructions of Polygons (L):** the construction lines TN (pentagon) and BM (heptagon) are now dashed guides, not solid lines in the finished figure.
- **Plates open on the final step.** A plate now opens showing the finished pattern. You can still step back through the construction.
- **20 new plates (68 in all), plus a new "Classical" filter button:**
  - **Classical (XLIX–LX):**
    - star polygons; polygon constructions; Gothic arches;
    - the classical labyrinth (3, 7 and 11 circuits); triquetra, triskele and Borromean rings;
    - root rectangles; the monochord; Archimedean solids; Kepler solids;
    - a compass rose; yin-yang and the bagua; the Vitruvian figure and the Modulor.
  - **Islamic (LXI–LXVIII):** Khatam; sixteen divisions (Hasba net); Ammann–Beenker; 12-fold; 7-fold; girih tiles; Spectre; Hat.
- **Deferred to a later version:**
  - zellij 16-fold periodic, and zellij piece shapes as a plate (they are a template, 244);
  - 5-fold periodic 10-point stars; Socolar 12-fold; 12-and-6; 9-and-12;
  - muqarnas plans; the Chartres labyrinth.

## Harmonic and parametric labs (Generators tab)
- **The Lissajous Lab is now part of Pattern Generators.** It no longer has its own button on the top bar. It is listed first under "Harmonic & parametric labs", and its ratio presets show under it while it is open. Keyboard shortcuts are now 1–4: Plates, Perspective, Generators, Paper.
Every one of them has its own controls, a summary, steps, and SVG, PDF and DXF export.
- **Pendulum and gear curves:**
  - Harmonograph (2 to 4 pendulums, lateral and rotary, with damping, detune and interval presets);
  - Guilloché and spirograph studio;
  - Pintograph.
- **Curves and spirals:**
  - Superformula (Gielis);
  - Planetary dance and epicycles;
  - Times-table circle;
  - String art and envelope curves;
  - Farris wheels (mystery curves);
  - Spiral family (Archimedean, logarithmic, Fermat, hyperbolic, lituus, Euler).
- **Knots, waves and sound:**
  - Torus knots and Turk's head;
  - Wave interference (ripple tank);
  - Harmonic series and monochord.
- **Strange attractors.**
- **Upgrades to existing labs:**
  - Chladni: a rectangular plate, and mixing modes with + or −.
  - Phyllotaxis: angle presets, and cone and sphere views.
  - Lissajous Lab: interval presets, an a:b table, 3D Lissajous with rotation, and Lissajous knots.

## Pattern generators
- **Symmetry and tiling:**
  - Wallpaper-group explorer (all 17 groups);
  - Aperiodic tilings (Ammann–Beenker, Penrose, multigrid, Hat, Spectre, Turtle). This is a new generator; the existing Penrose generator, G5, is unchanged.
  - Hankin playground;
  - Escher-style tessellation;
  - Kaleidoscope Studio (cyclic mode, free motif). This is a new generator; G8 is unchanged.
- **Fractals:** Fractals and L-systems (with a rule editor); Apollonian gasket.
- **Mazes:** Maze and labyrinth generator (square, circular, hex, triangle; classical labyrinths).
- **Traditional patterns:** Kolam and Sona; Greek key and borders; Quilt blocks.
- **Op-art and moiré.**

## Paper templates: 100 new (152 and 181–281)
- **General grids:** split page; primary story paper; lettered and numbered coordinate grid.
- **Geometric and drawing:**
  - Archimedean tiling paper (all 11 tilings, plus Cairo);
  - Penrose and other aperiodic papers;
  - composition grids;
  - curvilinear (fisheye) perspective; equirectangular 360° grid;
  - isometric and hexagon dot paper.
- **Art and design:**
  - value scale and notan; colour-mixing chart;
  - Loomis heads;
  - artist trading cards and card sheets;
  - phone, tablet and browser wireframes.
- **Maths, science and technical:**
  - ten frames; place value; times-table grid;
  - fraction strips and circles; clock faces and protractors;
  - four-quadrant grids; percent circle; tally and bar charts;
  - unit circle;
  - Punnett squares; microscope fields;
  - a sundial and an astrolabe plate for your latitude;
  - a planisphere; a moon-phase log.
- **Lined writing:** primary journal; bordered letter paper; index cards and postcards.
- **Calligraphy:** square Kufic; Arabic proportion lines; Devanagari; wongoji; pointed pen; illuminated initials.
- **Writing and stories:** story wheel; word-count tracker; worldbuilding sheet; submission tracker.
- **Music:** fretboards; piano keys; staff with tab; circle of fifths; chant staff; practice log.
- **Crafts and textiles:** sashiko; English paper piecing; crochet charts; plastic canvas; Fair Isle; paper snowflakes.
- **Bracelets and beading:** brick-stitch earrings (152); bead crochet rope; peyote ring and tube.
- **Weaving:** rigid-heddle pick-up draft; warp planning card (with the sums done); WPI gauge; profile draft.
- **Mosaic:** classical borders; opus sectile; zellij piece shapes.
- **Mandala:** dot mandala; Tibetan mandala layout; labyrinth seed pattern; spirograph guide rings.
- **Building and home:** facade and elevation sheet; square-foot garden and planting calendar; room measurement; home maintenance log.
- **Maps and worldbuilding:**
  - fan family tree;
  - world graticules (equirectangular, Mercator, icosahedral net); globe gores;
  - compass roses;
  - a one-inch battle map.
- **Planning:** weekly meal planner with shopping list; year in pixels; school timetable; goal tracker.
- **Games and puzzles:**
  - pencil-and-paper games pack;
  - traditional boards (Nine Men's Morris, Alquerque, Mancala, Hnefatafl, Hex, Fox and Geese);
  - tangram and pentominoes;
  - bingo cards (different numbers on every card).
- **Handwriting:**
  - pre-writing patterns; shape tracing;
  - number tracing 0–20 with counting dots;
  - name tracing (printing or cursive);
  - copywork from your own passage.
  - Number tracing and copywork run over as many pages as they need.
- **Braille:** Nemeth maths chart; tactile drawing grid for swell paper; braille label sheets.
- **New category, Paper models and nets:**
  - Platonic and Archimedean solid nets with glue tabs. They are unfolded automatically so no faces overlap.
  - Kepler–Poinsot star solids (core and spikes);
  - dice d4 to d20 (opposite faces add up as on real dice);
  - tuck-end boxes and trays;
  - envelopes and gift tags.
