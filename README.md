# Guy's Atelier v4.1

Sacred geometry, Islamic patterns, perspective and harmonics, plus printable templates for drawing, handwriting, maths, music, crafts and braille.

**Use it online:** https://guyanonymous-x.github.io/GuyanonymousAtelier/

**Download:** get `Guyanonymous_Atelier_v4.html` from the [v4.1 release](../../releases/latest) (or `Releases/V4/`) and open it in a web browser. It is one file and works offline.

## What's inside

- **Plates & Drafting:** 68 compass-and-straightedge plates with step-by-step constructions.
- **Perspective Lessons.**
- **Pattern Generators:** 38 generators and harmonic labs, including the Lissajous Lab, harmonograph, guilloché, mazes, wallpaper groups, fractals and aperiodic tilings.
- **Paper & Templates:** 279 printable templates: graph and writing papers, handwriting, maths, music, crafts, weaving, braille, maps, planning, games, and paper models and nets.

Everything exports as SVG, PDF, Adobe Illustrator (.ai, PDF-compatible), DXF or PNG.

What changed in this version: [`Releases/V4/CHANGELOG.md`](Releases/V4/CHANGELOG.md).

## Credits and third-party licences

- **Tailwind CSS v3.4.17** (MIT License, © Tailwind Labs, Inc.). Its generated stylesheet is built into the app file, and the full MIT notice is kept at the top of that file.
- **No third-party 3D models, fonts or images are included.** The fonts named in the styles are used only if already installed on your computer.
- **Future optional model pack.** If one is added, each model will be listed here with its author, source and licence. CC0 models will be credited as a courtesy, and the credit does not mean the authors endorse this app. A licence file will travel inside the pack.
- **Models you open yourself** stay on your computer and are never bundled or shared.

## Building from source

```
python tools/build.py          # release build: Releases/V4/Guyanonymous_Atelier_v4.html (offline)
python tools/build.py --dev    # development build (loads Tailwind from its CDN)
```

The build joins `src/` into one HTML file and runs the self-test in `tools/test.js` (needs Node.js).
