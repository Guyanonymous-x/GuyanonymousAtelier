# Guy's Atelier v4.0

Sacred geometry, Islamic patterns, perspective and harmonics, plus printable templates for drawing, handwriting, maths, music, crafts and braille.

**Use it online:** https://guyanonymous-x.github.io/GuyanonymousAtelier/

**Download:** get `Guyanonymous_Atelier_v4.html` from the [v4.0 release](../../releases/latest) (or `Releases/V4/`) and open it in a web browser. It is one file and works offline.

## What's inside

- **Plates & Drafting:** 68 compass-and-straightedge plates with step-by-step constructions.
- **Perspective Lessons.**
- **Pattern Generators:** 38 generators and harmonic labs, including the Lissajous Lab, harmonograph, guilloché, mazes, wallpaper groups, fractals and aperiodic tilings.
- **Paper & Templates:** 279 printable templates: graph and writing papers, handwriting, maths, music, crafts, weaving, braille, maps, planning, games, and paper models and nets.

Everything exports as SVG, PDF, Adobe Illustrator (.ai, PDF-compatible), DXF or PNG.

What changed in this version: [`Releases/V4/CHANGELOG.md`](Releases/V4/CHANGELOG.md).

## Building from source

```
python tools/build.py          # release build: Releases/V4/Guyanonymous_Atelier_v4.html (offline)
python tools/build.py --dev    # development build (loads Tailwind from its CDN)
```

The build joins `src/` into one HTML file and runs the self-test in `tools/test.js` (needs Node.js).
