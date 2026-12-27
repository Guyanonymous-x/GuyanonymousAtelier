    /**
     * ============================================================================
     * VECTOR EXPORT: SVG, PDF and AI
     * A recording stand-in for the canvas 2D context captures every path, fill,
     * stroke, clip and label the drawing code produces. The same recording is
     * written out as SVG or as a PDF (an .ai file is that PDF, which Illustrator
     * opens with every line editable). Nothing is rasterised.
     * Pages are at true scale: 1 mm of the drawing is 1 mm on paper.
     * ============================================================================
     */
    const MM_TO_PT = 72 / 25.4;

    function parseColour(str) {
      if (!str || str === 'transparent' || str === 'none') return null;
      let m = /^#([0-9a-f]{3,8})$/i.exec(str.trim());
      if (m) {
        let h = m[1];
        if (h.length <= 4) h = h.split('').map(ch => ch + ch).join('');
        return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
      }
      m = /^rgba?\(([^)]+)\)$/i.exec(str.trim());
      if (m) {
        const p = m[1].split(',').map(s => parseFloat(s));
        return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
      }
      m = /^hsla?\(\s*([-\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+([\d.]+)(%?))?\s*\)$/i.exec(str.trim());
      if (m) {
        const hue = ((+m[1] % 360) + 360) % 360 / 30, sat = m[2] / 100, light = m[3] / 100, amp = sat * Math.min(light, 1 - light);
        const part = at => { const spot = (at + hue) % 12; return Math.round(255 * (light - amp * Math.max(-1, Math.min(spot - 3, 9 - spot, 1)))); };
        return { r: part(0), g: part(8), b: part(4), a: m[4] == null ? 1 : +m[4] / (m[5] ? 100 : 1) };
      }
      const named = { black: [0, 0, 0], white: [255, 255, 255], red: [255, 0, 0] };
      if (named[str]) return { r: named[str][0], g: named[str][1], b: named[str][2], a: 1 };
      return { r: 0, g: 0, b: 0, a: 1 };
    }

    class VectorRecorder {
      constructor(opts) {
        this.ops = []; this.links = [];
        this.opts = opts || {};
        this.m = [1, 0, 0, 1, 0, 0];
        this.path = [];
        this.stack = [];
        this.strokeStyle = '#000'; this.fillStyle = '#000';
        this.lineWidth = 1; this.lineCap = 'butt'; this.lineJoin = 'miter';
        this.globalAlpha = 1; this.font = '10px sans-serif';
        this.textAlign = 'start'; this.textBaseline = 'alphabetic';
        this.dash = [];
        this.canvas = { width: 0, height: 0 };
      }
      // V11.4: an area that is a link in the PDF
      linkArea(address, ring) { const at = ring.map(p => this._apply(p[0], p[1])), xs = at.map(p => p[0]), ys = at.map(p => p[1]); this.links.push({ address, x: Math.min(...xs), y: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }); }
      // transforms
      _apply(x, y) { const m = this.m; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
      _scaleFactor() { const m = this.m; return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1; }
      transform(a, b, c, d, e, f) {
        const m = this.m;
        this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]];
      }
      setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; }
      resetTransform() { this.m = [1, 0, 0, 1, 0, 0]; }
      translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
      scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
      rotate(a) { const c = Math.cos(a), s = Math.sin(a); this.transform(c, s, -s, c, 0, 0); }
      save() {
        this.stack.push({ m: this.m.slice(), strokeStyle: this.strokeStyle, fillStyle: this.fillStyle, lineWidth: this.lineWidth, lineCap: this.lineCap, lineJoin: this.lineJoin, globalAlpha: this.globalAlpha, font: this.font, textAlign: this.textAlign, textBaseline: this.textBaseline, dash: this.dash.slice() });
        this.ops.push({ t: 'save' });
      }
      restore() {
        const s = this.stack.pop();
        if (!s) return;
        Object.assign(this, { m: s.m, strokeStyle: s.strokeStyle, fillStyle: s.fillStyle, lineWidth: s.lineWidth, lineCap: s.lineCap, lineJoin: s.lineJoin, globalAlpha: s.globalAlpha, font: s.font, textAlign: s.textAlign, textBaseline: s.textBaseline, dash: s.dash });
        this.ops.push({ t: 'restore' });
      }
      setLineDash(a) { this.dash = (a || []).slice(); }
      getLineDash() { return this.dash.slice(); }
      // paths (points are stored already transformed)
      beginPath() { this.path = []; }
      _cur() { return this.path.length ? this.path[this.path.length - 1] : null; }
      moveTo(x, y) { const p = this._apply(x, y); this.path.push(['M', p[0], p[1]]); this.last = p; this.start = p; }
      lineTo(x, y) {
        const p = this._apply(x, y);
        if (!this.path.length) { this.path.push(['M', p[0], p[1]]); this.start = p; } else this.path.push(['L', p[0], p[1]]);
        this.last = p;
      }
      closePath() { if (this.path.length) { this.path.push(['Z']); this.last = this.start; } }
      bezierCurveTo(x1, y1, x2, y2, x, y) {
        if (!this.path.length) this.moveTo(x1, y1);
        const a = this._apply(x1, y1), b = this._apply(x2, y2), p = this._apply(x, y);
        this.path.push(['C', a[0], a[1], b[0], b[1], p[0], p[1]]); this.last = p;
      }
      quadraticCurveTo(qx, qy, x, y) {
        if (!this.path.length) this.moveTo(qx, qy);
        const inv = this._invLast();
        const x0 = inv[0], y0 = inv[1];
        this.bezierCurveTo(x0 + 2 / 3 * (qx - x0), y0 + 2 / 3 * (qy - y0), x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), x, y);
      }
      _invLast() {
        const m = this.m, det = m[0] * m[3] - m[1] * m[2];
        const dx = this.last[0] - m[4], dy = this.last[1] - m[5];
        return [(m[3] * dx - m[2] * dy) / det, (-m[1] * dx + m[0] * dy) / det];
      }
      arc(cx, cy, r, a0, a1, ccw) {
        let sweep = a1 - a0;
        if (!ccw) { if (sweep < 0) sweep = sweep % TAU + (sweep % TAU < 0 ? TAU : 0); if (a1 - a0 >= TAU) sweep = TAU; }
        else { if (sweep > 0) sweep = sweep % TAU - (sweep % TAU > 0 ? TAU : 0); if (a0 - a1 >= TAU) sweep = -TAU; }
        const sx = cx + r * Math.cos(a0), sy = cy + r * Math.sin(a0);
        if (this.path.length) this.lineTo(sx, sy); else this.moveTo(sx, sy);
        const n = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9));
        const da = sweep / n, k = 4 / 3 * Math.tan(da / 4);
        let a = a0;
        for (let i = 0; i < n; i++) {
          const b = a + da;
          const c0 = Math.cos(a), s0 = Math.sin(a), c1 = Math.cos(b), s1 = Math.sin(b);
          this.bezierCurveTo(cx + r * (c0 - k * s0), cy + r * (s0 + k * c0), cx + r * (c1 + k * s1), cy + r * (s1 - k * c1), cx + r * c1, cy + r * s1);
          a = b;
        }
      }
      ellipse(cx, cy, rx, ry, rot, a0, a1, ccw) {
        this.save(); this.ops.pop();
        const keep = this.stack.pop();
        this.translate(cx, cy); this.rotate(rot); this.scale(1, ry / rx);
        this.arc(0, 0, rx, a0, a1, ccw);
        this.m = keep.m;
      }
      rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
      // painting
      _style(kind) {
        const col = parseColour(kind === 'fill' ? this.fillStyle : this.strokeStyle);
        if (!col) return null;
        let { r, g, b } = col, a = col.a * this.globalAlpha;
        if (this.opts.tint) { const grey = Math.round(0.3 * r + 0.59 * g + 0.11 * b); r = g = b = Math.round(150 + grey * 0.35); }
        const sf = this._scaleFactor();
        return { r, g, b, a, lw: this.lineWidth * sf, cap: this.lineCap, join: this.lineJoin, dash: this.dash.map(d => d * sf) };
      }
      fill() { const s = this._style('fill'); if (s && s.a > 0.001 && this.path.length) this.ops.push({ t: 'fill', d: this.path.slice(), s }); }
      stroke() { const s = this._style('stroke'); if (s && s.a > 0.001 && this.path.length) this.ops.push({ t: 'stroke', d: this.path.slice(), s }); }
      clip() { if (this.path.length) this.ops.push({ t: 'clip', d: this.path.slice() }); }
      fillRect(x, y, w, h) { const keep = this.path; this.path = []; this.rect(x, y, w, h); this.fill(); this.path = keep; }
      strokeRect(x, y, w, h) { const keep = this.path; this.path = []; this.rect(x, y, w, h); this.stroke(); this.path = keep; }
      beginLayer(name) { this.ops.push({ t: 'layer', name: String(name) }); }
      endLayer() { this.ops.push({ t: 'endlayer' }); }
      clearRect() {}
      /** A picture (a canvas): kept as a JPEG with the unit square's place on the page, for SVG <image> and a PDF image. */
      drawImage(img, x, y, w, h) {
        if (!img || typeof img.toDataURL !== 'function' || arguments.length > 5) return;
        if (w == null) { w = img.width; h = img.height; }
        let url = ''; try { url = img.toDataURL('image/jpeg', 0.9); } catch (e) { return; }
        if (!/^data:image\/jpeg;base64,/.test(url) || !(img.width > 0 && img.height > 0)) return;
        const m = this.m, o = this._apply(x, y);
        this.ops.push({ t: 'img', url, pw: img.width, ph: img.height, m: [m[0] * w, m[1] * w, m[2] * h, m[3] * h, o[0], o[1]] });
      }
      _fontSize() { const m = /(\d+(?:\.\d+)?)px/.exec(this.font); return m ? parseFloat(m[1]) : 10; }
      measureText(str) { return { width: pdfTextWidth(TX(String(str))) * this._fontSize() / 1000 }; }
      fillText(str, x, y) {
        const s = this._style('fill');
        str = TX(String(str));
        if (!s) return;
        const p = this._apply(x, y), sf = this._scaleFactor(), m = this.m;
        const rot = [m[0] / sf, m[1] / sf, m[2] / sf, m[3] / sf];
        const family = /sans-serif|Helvetica|Arial/i.test(this.font) ? 'sans' : 'serif';
        this.ops.push({ t: 'text', str: String(str), x: p[0], y: p[1], size: this._fontSize() * sf, font: this.font, family, rot, align: this.textAlign, base: this.textBaseline, s });
      }
      strokeText() {}
    }

    /* ---------------- SVG writer ---------------- */
    function pathToSVG(d) {
      const f = v => (Math.round(v * 100) / 100).toString();
      return d.map(o => o[0] === 'Z' ? 'Z' : o[0] + o.slice(1).map(f).join(' ')).join('');
    }
    function svgPaint(s, kind) {
      const col = `rgb(${Math.round(s.r)},${Math.round(s.g)},${Math.round(s.b)})`;
      const op = s.a < 0.999 ? ` ${kind}-opacity="${s.a.toFixed(3)}"` : '';
      if (kind === 'fill') return `fill="${col}"${op} stroke="none"`;
      return `fill="none" stroke="${col}"${op} stroke-width="${s.lw.toFixed(2)}" stroke-linecap="${s.cap}" stroke-linejoin="${s.join}"${s.dash.length ? ` stroke-dasharray="${s.dash.map(v => v.toFixed(2)).join(' ')}"` : ''}`;
    }
    function opsToSVGBody(ops, idBase) {
      let out = '', clipN = 0;
      const open = [0];
      ops.forEach(op => {
        if (op.t === 'save') open.push(0);
        else if (op.t === 'restore') { const n = open.pop() || 0; out += '</g>'.repeat(n); if (!open.length) open.push(0); }
        else if (op.t === 'layer') out += `<g inkscape:groupmode="layer" inkscape:label="${escapeXML(op.name)}" id="${idBase}L${clipN++}-${escapeXML(op.name).replace(/[^A-Za-z0-9_-]/g, '_')}">\n`;
        else if (op.t === 'endlayer') out += '</g>\n';
        else if (op.t === 'clip') {
          const id = `${idBase}c${clipN++}`;
          out += `<clipPath id="${id}"><path d="${pathToSVG(op.d)}"/></clipPath><g clip-path="url(#${id})">\n`;
          open[open.length - 1]++;
        } else if (op.t === 'fill') out += `<path d="${pathToSVG(op.d)}" ${svgPaint(op.s, 'fill')}/>\n`;
        else if (op.t === 'stroke') out += `<path d="${pathToSVG(op.d)}" ${svgPaint(op.s, 'stroke')}/>\n`;
        else if (op.t === 'img') out += `<image x="0" y="0" width="1" height="1" preserveAspectRatio="none" transform="matrix(${op.m.map(v => (Math.round(v * 10000) / 10000).toString()).join(' ')})" xlink:href="${op.url}"/>\n`;
        else if (op.t === 'text') {
          const anchor = op.align === 'center' ? 'middle' : (op.align === 'right' || op.align === 'end' ? 'end' : 'start');
          const base = op.base === 'middle' ? 'central' : (op.base === 'top' ? 'hanging' : 'alphabetic');
          const italic = /italic/.test(op.font) ? ' font-style="italic"' : '';
          const bold = /\b(600|700|bold)\b/.test(op.font) ? ' font-weight="bold"' : '';
          const fam = op.family === 'sans' ? 'Helvetica, Arial, sans-serif' : "Georgia, 'Times New Roman', serif";
          const r = op.rot || [1, 0, 0, 1];
          const rotated = Math.abs(r[1]) > 1e-6 || Math.abs(r[2]) > 1e-6 || r[0] < 0;
          const pos = rotated ? `x="0" y="0" transform="matrix(${r.map(v => v.toFixed(5)).join(' ')} ${op.x.toFixed(2)} ${op.y.toFixed(2)})"` : `x="${op.x.toFixed(2)}" y="${op.y.toFixed(2)}"`;
          out += `<text ${pos} font-family="${fam}" font-size="${op.size.toFixed(2)}"${italic}${bold} text-anchor="${anchor}" dominant-baseline="${base}" ${svgPaint(op.s, 'fill')}>${escapeXML(op.str)}</text>\n`;
        }
      });
      open.forEach(n => { out += '</g>'.repeat(n); });
      return out;
    }
    function escapeXML(str) {
      return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    /* ---------------- PDF writer ---------------- */
    const HELV_W = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
    // Helvetica's widths for the WinAnsi codes above 127 that the app uses (curly quotes, dashes, accented letters),
    // so that text with them is measured and centred as the PDF draws it; codes not listed take 556
    const HELV_HI = { 0x80: 556, 0x82: 222, 0x84: 333, 0x85: 1000, 0x91: 222, 0x92: 222, 0x93: 333, 0x94: 333, 0x95: 350, 0x96: 556, 0x97: 1000, 0x99: 1000, 0x8A: 667, 0x8C: 1000, 0x8E: 611, 0x9A: 500, 0x9C: 944, 0x9E: 500, 0x9F: 667 };
    [278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611,
      667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611,
      556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500]
      .forEach((w, i) => { HELV_HI[0xA0 + i] = w; });
    const helvW = c => (c >= 32 && c < 127 ? HELV_W[c - 32] : HELV_HI[c] || 556);
    const WIN_ANSI = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '™': 0x99, 'Š': 0x8A, 'Œ': 0x8C, 'Ž': 0x8E, 'š': 0x9A, 'œ': 0x9C, 'ž': 0x9E, 'Ÿ': 0x9F };
    const TRANSLIT = { 'θ': 'theta', 'δ': 'delta', 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'φ': 'phi', 'Φ': 'Phi', 'π': 'pi', 'λ': 'lambda', 'ω': 'omega', 'Δ': 'Delta', '√': 'sqrt', '≈': '~', '→': '->', '←': '<-', '≤': '<=', '≥': '>=', '∞': 'inf', '−': '-', 'ₙ': 'n', '⁶': '^6', '⁴': '^4', '⁸': '^8', '½': '1/2', '★': '*', '✦': '*', '▶': '>', '⋅': '·' };
    '₀₁₂₃₄₅₆₇₈₉'.split('').forEach((ch, i) => { TRANSLIT[ch] = String(i); });
    function toWinAnsi(str) {
      let out = [];
      for (const ch of String(str)) {
        const code = ch.codePointAt(0);
        if (code >= 32 && code < 127) out.push(code);
        else if (WIN_ANSI[ch]) out.push(WIN_ANSI[ch]);
        else if (code >= 0xA0 && code <= 0xFF) out.push(code);
        else if (TRANSLIT[ch]) for (const c2 of TRANSLIT[ch]) out.push(c2.codePointAt(0) < 256 ? c2.codePointAt(0) : 63);
        else out.push(63);
      }
      return out;
    }
    /* V10: signs and letters the PDF's own fonts do not have (− √ π ♭ ♯ ★, Arabic, Hindi, Chinese …). A text is cut into runs: the
     * font writes its own letters, and the rest is drawn as a sharp picture of itself, one bit deep and in the colour of the text.
     * Their widths, in thousandths of the size, are those of the letters on the screen. */
    const HELV_B = '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584'.split(' ').map(Number);
    const helvB = c => { if (c >= 32 && c < 127) return HELV_B[c - 32]; if (c === 0x91 || c === 0x92) return 278; if (c === 0x93 || c === 0x94) return 500; const n = c >= 0xC0 ? String.fromCharCode(c).normalize('NFD').charCodeAt(0) : 0; return n >= 65 && n < 127 ? HELV_B[n - 32] : helvW(c); };
    const SIGN_W = { '−': 584, '≈': 549, '√': 549, 'π': 690, '→': 1000, '←': 1000, '↑': 500, '↓': 500, '≤': 549, '≥': 549, '≠': 549, '∞': 713, '★': 833, '☆': 833, '▶': 861, '◀': 861, '▲': 990, '▼': 990, '□': 604, '■': 604, '○': 604, '●': 604, '✓': 749, '✗': 817, '✂': 1000, '♯': 500, '♭': 451, '♮': 412, 'Δ': 668, 'θ': 556, 'α': 578, 'β': 575, 'γ': 500, 'δ': 557, 'λ': 500, 'μ': 576, 'σ': 617, 'φ': 648, 'ω': 781, '∠': 658, '⊥': 663, '∥': 464, '△': 835, '⋅': 282, '′': 188, '″': 354, '∑': 713, '∆': 612, '⅓': 834, '⅔': 834, '⅛': 834, '⅜': 834, '⅝': 834, '⅞': 834, 'ⁿ': 365, '₊': 338, '₋': 338, '⁻': 338, '⁺': 338, 'ₓ': 328, 'ₙ': 300 };
    '⁰⁴⁵⁶⁷⁸⁹'.split('').forEach(ch => { SIGN_W[ch] = 333; }); '₀₁₂₃₄₅₆₇₈₉'.split('').forEach(ch => { SIGN_W[ch] = 300; });
    const plainText = str => String(str).replace(/[\u200b\u2060\ufe0e\ufe0f]/g, '').replace(/\u2011/g, '-').replace(/\u202f/g, '\u00a0').replace(/[\u2009\u200a]/g, ' ');
    const inFont = ch => { const c = ch.codePointAt(0); return c < 127 || (c >= 0xA0 && c <= 0xFF) || !!WIN_ANSI[ch]; };
    const LEFTWARD = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/;
    // Arabic, Persian, Urdu: a text that starts in one of them is read from the right, so its full stop goes to the left end
    const readLeft = str => (LEFTWARD.test(str) && LEFTWARD.test((/\p{L}/u.exec(str) || [''])[0]) ? '\u202b' + str + '\u202c' : str);
    function textRuns(str) {
      str = plainText(str);
      if (LEFTWARD.test(str)) return [{ s: str, own: true }]; // a text that runs to the left stays in one piece
      const runs = [];
      for (const ch of str) { const own = !inFont(ch), last = runs[runs.length - 1]; if (last && last.own === own) last.s += ch; else runs.push({ s: ch, own }); }
      for (let i = runs.length - 2; i > 0; i--) if (!runs[i].own && /^[ .,!?-]+$/.test(runs[i].s) && runs[i - 1].own && runs[i + 1].own) { runs[i - 1].s += runs[i].s + runs[i + 1].s; runs.splice(i, 2); } // words of one language stay together
      return runs;
    }
    let signPen; const signWide = new Map();
    function ownWidth(s, bold) {
      let sum = 0; for (const ch of s) { const w = SIGN_W[ch] || (ch === ' ' ? 278 : 0); if (!w) { sum = -1; break; } sum += w; }
      if (sum >= 0) return sum;
      const key = (bold ? 'b' : 'n') + s; if (signWide.has(key)) return signWide.get(key);
      let w = 0;
      try { if (!signPen) signPen = document.createElement('canvas').getContext('2d'); signPen.font = `${bold ? 'bold ' : ''}1000px Helvetica, Arial, sans-serif`; I18N.rawRun(() => { w = signPen.measureText(s).width; }); } catch (e) { w = 0; }
      if (!(w > 0 && w < 4000 * s.length)) w = 556 * s.replace(/\p{M}/gu, '').length;
      if (signWide.size > 5000) signWide.clear(); signWide.set(key, w); return w;
    }
    const runWidth = (r, bold) => (r.own ? ownWidth(r.s, bold) : toWinAnsi(r.s).reduce((s, c) => s + (bold ? helvB(c) : helvW(c)), 0));
    function pdfTextWidth(str, bold) {
      if (/^[ -~]*$/.test(str)) { let sum = 0; str = String(str); for (let i = 0; i < str.length; i++) sum += (bold ? HELV_B : HELV_W)[str.charCodeAt(i) - 32]; return sum; }
      return textRuns(str).reduce((s, r) => s + runWidth(r, bold), 0);
    }
    // the picture of a run: { name, w, h, bytes }, with the box it fills in units of the letter size; null where nothing can be drawn (the tests)
    function signPicture(table, s, font, wide) {
      const face = font.replace(/[\d.]+px/, '#px'), key = face + '|' + s, all = table.masks || (table.masks = new Map()); if (all.has(key)) return all.get(key);
      let made = null;
      try {
        const side = 0.3, up = 1.25, down = 0.55, em = Math.min(400, Math.floor(4000 / (wide + 2 * side))), w = Math.ceil((wide + 2 * side) * em), h = Math.ceil((up + down) * em);
        const node = document.createElement('canvas'); node.width = w; node.height = h; const c = node.getContext('2d', { willReadFrequently: true });
        c.font = face.replace('#px', em + 'px'); c.fillStyle = '#000'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; I18N.rawRun(() => c.fillText(s, side * em, up * em));
        const seen = c.getImageData(0, 0, w, h).data, row = Math.ceil(w / 8), bytes = new Uint8Array(row * h); let any = false;
        if (seen && seen.length === w * h * 4) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (seen[(y * w + x) * 4 + 3] > 127) { bytes[y * row + (x >> 3)] |= 128 >> (x & 7); any = true; } if (any) made = { name: `Sg${all.size}`, w, h, bytes, box: [-side, -up, w / em, h / em] }; }
      } catch (e) { made = null; }
      all.set(key, made); return made;
    }
    function pdfString(codes) {
      return '(' + codes.map(c => (c === 40 || c === 41 || c === 92) ? '\\' + String.fromCharCode(c) : (c < 32 || c > 126 ? '\\' + c.toString(8).padStart(3, '0') : String.fromCharCode(c))).join('') + ')';
    }

    // ops are in page px; k converts px to pt; H is the page height in pt
    function opsToPDFContent(ops, k, H, gsTable, layerTable) {
      layerTable = layerTable || new Map();
      const f = v => (Math.round(v * 1000) / 1000).toString();
      const out = [`q ${f(k)} 0 0 ${f(-k)} 0 ${f(H)} cm`];
      const gs = a => {
        const key = a.toFixed(3);
        if (!gsTable.has(key)) gsTable.set(key, `GS${gsTable.size}`);
        return `/${gsTable.get(key)} gs`;
      };
      const pathOps = d => d.map(o => {
        if (o[0] === 'M') return `${f(o[1])} ${f(o[2])} m`;
        if (o[0] === 'L') return `${f(o[1])} ${f(o[2])} l`;
        if (o[0] === 'C') return `${f(o[1])} ${f(o[2])} ${f(o[3])} ${f(o[4])} ${f(o[5])} ${f(o[6])} c`;
        return 'h';
      }).join('\n');
      const rgb = s => `${f(s.r / 255)} ${f(s.g / 255)} ${f(s.b / 255)}`;
      const caps = { butt: 0, round: 1, square: 2 }, joins = { miter: 0, round: 1, bevel: 2 };
      ops.forEach(op => {
        if (op.t === 'layer') {
          if (!layerTable.has(op.name)) layerTable.set(op.name, `OC${layerTable.size}`);
          out.push(`/OC /${layerTable.get(op.name)} BDC`);
        } else if (op.t === 'endlayer') out.push('EMC');
        else if (op.t === 'save') out.push('q');
        else if (op.t === 'restore') out.push('Q');
        else if (op.t === 'clip') out.push(pathOps(op.d) + '\nW n');
        else if (op.t === 'img') { // the image's unit square, its first row at the top
          const im = gsTable.imgs || (gsTable.imgs = []), name = `Im${im.length}`, m = op.m; im.push({ name, url: op.url, w: op.pw, h: op.ph });
          out.push(`q ${f(m[0])} ${f(m[1])} ${f(-m[2])} ${f(-m[3])} ${f(m[4] + m[2])} ${f(m[5] + m[3])} cm /${name} Do Q`);
        }
        else if (op.t === 'fill') out.push(`${gs(op.s.a)} ${rgb(op.s)} rg\n${pathOps(op.d)}\nf`);
        else if (op.t === 'stroke') {
          const s = op.s;
          out.push(`${gs(s.a)} ${rgb(s)} RG ${f(s.lw)} w ${caps[s.cap] || 0} J ${joins[s.join] || 0} j [${s.dash.map(f).join(' ')}] 0 d\n${pathOps(op.d)}\nS`);
        } else if (op.t === 'text') {
          const bold = /\b(600|700|bold)\b/.test(op.font), ital = /italic/.test(op.font), runs = textRuns(op.str);
          const w = runs.reduce((s, q) => s + (q.w = runWidth(q, bold) * op.size / 1000), 0);
          const r = op.rot || [1, 0, 0, 1];
          let dx = 0, dy = 0;
          if (op.align === 'center') dx = -w / 2; else if (op.align === 'right' || op.align === 'end') dx = -w;
          if (op.base === 'middle') dy = op.size * 0.35; else if (op.base === 'top' || op.base === 'hanging') dy = op.size * 0.75;
          const x = op.x + r[0] * dx + r[2] * dy, y = op.y + r[1] * dx + r[3] * dy;
          const font = ital ? '/F2' : (bold ? '/F3' : '/F1'); let along = 0;
          runs.forEach(q => {
            const px = x + r[0] * along, py = y + r[1] * along, pic = q.own && signPicture(gsTable, q.s, op.font, q.w / op.size); along += q.w;
            if (!pic) { out.push(`${gs(op.s.a)} ${rgb(op.s)} rg BT ${font} ${f(op.size)} Tf ${f(r[0])} ${f(r[1])} ${f(-r[2])} ${f(-r[3])} ${f(px)} ${f(py)} Tm ${pdfString(toWinAnsi(q.s))} Tj ET`); return; }
            const [bx, by, bw, bh] = pic.box.map(v => v * op.size), X = px + r[0] * bx + r[2] * by, Y = py + r[1] * bx + r[3] * by, code = [...q.s].map(ch => ch.length > 1 ? [ch.charCodeAt(0), ch.charCodeAt(1)] : [ch.charCodeAt(0)]).flat().map(n => n.toString(16).padStart(4, '0')).join('');
            out.push(`/Span << /ActualText <feff${code}> >> BDC q ${gs(op.s.a)} ${rgb(op.s)} rg ${f(r[0] * bw)} ${f(r[1] * bw)} ${f(-r[2] * bh)} ${f(-r[3] * bh)} ${f(X + r[2] * bh)} ${f(Y + r[3] * bh)} cm /${pic.name} Do Q EMC`);
          });
        }
      });
      out.push('Q');
      return out.join('\n');
    }

    async function deflate(bytes) {
      if (typeof CompressionStream === 'undefined') return null;
      try {
        const cs = new CompressionStream('deflate');
        const buf = await new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer();
        return new Uint8Array(buf);
      } catch (e) { return null; }
    }

    // pages: [{ wPt, hPt, content }] → Blob
    async function buildPDF(pages, gsTable, meta, layerTable) {
      layerTable = layerTable || new Map();
      const enc = new TextEncoder();
      const parts = [];
      const offsets = [];
      let length = 0;
      const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); length += u.length; };
      push((layerTable.size ? '%PDF-1.5' : '%PDF-1.4') + '\n%\xE2\xE3\xCF\xD3\n');
      if (meta && meta.setup) push(`%${SETUP_MARK} ${meta.setup}\n`); // template, settings and lists, so the file can be reopened
      const objs = [];
      const add = body => { objs.push(body); return objs.length; };
      const catalog = add(null), pagesObj = add(null);
      const fonts = ['Helvetica', 'Helvetica-Oblique', 'Helvetica-Bold'].map(n => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`));
      let gsDict = '';
      gsTable.forEach((name, a) => { gsDict += `/${name} << /Type /ExtGState /ca ${a} /CA ${a} >> `; });
      const ocgs = [];
      let props = '';
      layerTable.forEach((tag, name) => { const id = add(`<< /Type /OCG /Name ${pdfString(toWinAnsi(name))} >>`); ocgs.push(id); props += `/${tag} ${id} 0 R `; });
      let xo = ''; // pictures (the night-light maps): JPEG, as they were recorded
      (gsTable.imgs || []).forEach(im => { const b64 = atob(im.url.slice(im.url.indexOf(',') + 1)), data = new Uint8Array(b64.length); for (let i = 0; i < b64.length; i++) data[i] = b64.charCodeAt(i);
        const id = add({ dict: `<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${data.length} >>`, data }); xo += `/${im.name} ${id} 0 R `; });
      for (const pic of (gsTable.masks || new Map()).values()) if (pic) { // V10: signs and letters the fonts do not have
        const z = await deflate(pic.bytes), data = z || pic.bytes, id = add({ dict: `<< /Type /XObject /Subtype /Image /ImageMask true /Width ${pic.w} /Height ${pic.h} /BitsPerComponent 1 /Decode [1 0]${z ? ' /Filter /FlateDecode' : ''} /Length ${data.length} >>`, data }); xo += `/${pic.name} ${id} 0 R `;
      }
      const res = add(`<< /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R >> /ExtGState << ${gsDict}>>${xo ? ` /XObject << ${xo}>>` : ''}${ocgs.length ? ` /Properties << ${props}>>` : ''} >>`);
      const pageIds = [], form = pdfForm(pages, add, fonts[0]); // V10: the blanks to fill in, if any
      for (const p of pages) {
        const raw = enc.encode(p.content);
        const z = await deflate(raw);
        const stream = z ? { dict: `<< /Length ${z.length} /Filter /FlateDecode >>`, data: z } : { dict: `<< /Length ${raw.length} >>`, data: raw };
        const cid = add(stream);
        pageIds.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${p.wPt.toFixed(2)} ${p.hPt.toFixed(2)}] /Resources ${res} 0 R /Contents ${cid} 0 R${(form.onPage[pageIds.length] || []).length ? ` /Annots [${form.onPage[pageIds.length].map(n => `${n} 0 R`).join(' ')}]` : ''} >>`));
      }
      const ocList = ocgs.map(i => `${i} 0 R`).join(' ');
      objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R${ocgs.length ? ` /OCProperties << /OCGs [${ocList}] /D << /Order [${ocList}] /ON [${ocList}] >> >>` : ''}${form.form} >>`;
      objs[pagesObj - 1] = `<< /Type /Pages /Kids [${pageIds.map(i => `${i} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;
      const info = add(`<< /Title ${pdfString(toWinAnsi(meta.title || 'Atelier drawing'))} /Creator ${pdfString(toWinAnsi('Guy\'s Atelier ' + APP_VERSION))} /Producer ${pdfString(toWinAnsi('Atelier vector writer'))} >>`);
      objs.forEach((o, i) => {
        offsets.push(length);
        push(`${i + 1} 0 obj\n`);
        if (typeof o === 'string') push(o);
        else { push(o.dict + '\nstream\n'); push(o.data); push('\nendstream'); }
        push('\nendobj\n');
      });
      const xref = length;
      let x = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
      offsets.forEach(o => { x += `${String(o).padStart(10, '0')} 00000 n \n`; });
      push(x);
      push(`trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
      return new Blob(parts, { type: 'application/pdf' });
    }

    /* ---------------- page composition ---------------- */
    function getActiveExportContext() {
      const slugTime = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const stamp = new Date().toLocaleString();
      if (state.mode === 'perspective') {
        const lesson = PERSPECTIVE_LESSONS[state.perspective.lessonIndex] || PERSPECTIVE_LESSONS[0];
        return {
          title: lesson.title, subtitle: lesson.subtitle, stamp,
          slug: `perspective-${lesson.id}-${slugTime}`,
          params: `D = ${formatMMCM(state.perspective.vpSpreadMM)} • horizon ${state.perspective.horizonMM} mm • tilt ${state.perspective.tiltDeg.toFixed(1)}°`,
          steps: lesson.steps.map(s => ({ title: s.title, desc: s.desc })),
          get stepIndex() { return state.perspective.stepIndex; },
          setStep: i => { state.perspective.stepIndex = i; }
        };
      }
      if (state.mode === 'generators') {
        const gen = GENERATORS_LIST.find(g => g.id === state.generators.activeId) || GENERATORS_LIST[0];
        return {
          title: `${gen.code} ${gen.name}`, subtitle: gen.subtitle, stamp,
          slug: `generator-${gen.id}-${slugTime}`,
          params: getActiveGeneratorSummary(),
          steps: (GENERATOR_STEPS[gen.id] || []).map((s, i) => ({ title: `${i + 1}. ${s[0]}`, desc: s[1] })),
          get stepIndex() { return state.generators.stepIndex; },
          setStep: i => { state.generators.stepIndex = i; }
        };
      }
      if (state.mode === 'lissajous') {
        const L = state.lissajous;
        return {
          title: `Harmonic Curve ${L.a} : ${L.b}, phase ${Math.round(L.phaseDeg)}°`, subtitle: 'Lissajous figure and harmonograph', stamp,
          slug: `lissajous-${L.a}x${L.b}-${Math.round(L.phaseDeg)}-${slugTime}`,
          params: `a:b = ${L.a}:${L.b} • phase ${Math.round(L.phaseDeg)}° • damping ${L.damping.toFixed(3)} • overtone ${Math.round(L.overtone * 100)}% • amplitude ${formatMMCM(state.baseRadiusMM)}`,
          steps: LISSAJOUS_STEPS.map(s => ({ title: s.title, desc: s.desc })),
          get stepIndex() { return L.stepIndex; },
          setStep: i => { L.stepIndex = i; }
        };
      }
      const pat = currentPattern();
      const varName = pat.variations[state.variationIndex] || 'Standard';
      let params = `${varName} • ${activeFoldFor(pat)}-fold • R = ${formatMMCM(state.baseRadiusMM)}`;
      if (pat.islamic && currentGeom && currentGeom.info) params += ` • θ ${(+currentGeom.theta).toFixed(1)}° • edge ${currentGeom.info.edgeMM.toFixed(1)} mm`;
      return {
        title: praTitle() || `Plate ${pat.plate}: ${pat.name}`, subtitle: pat.subtitle, stamp,
        slug: `plate-${String(pat.plate).toLowerCase()}-${pat.id}-${slugTime}`,
        params,
        steps: pat.steps.map(s => ({ title: s.title, desc: s.desc })),
        get stepIndex() { return state.currentStep; },
        setStep: i => { state.currentStep = i; state.stepProgress = 1; }
      };
    }

    // (the text is translated first: see I18N.wrapper)
    const wrapText = I18N.wrapper(function wrapText(str, maxPx, sizePx) {
      const words = String(str).split(/\s+/), lines = [];
      let line = '';
      words.forEach(w => {
        const t = line ? line + ' ' + w : w;
        if (pdfTextWidth(t) * sizePx / 1000 > maxPx && line) { lines.push(line); line = w; } else line = t;
      });
      if (line) lines.push(line);
      return lines;
    }, 0);

    // Records one page: the drawing at true scale plus a title block. Returns {rec, wPx, hPx}.
    function recordPage(meta, stepIdx, opts) {
      opts = opts || {};
      const ppm = state.pxPerMM;
      const viewW = state.viewW, viewH = state.viewH;
      const margin = 10 * ppm, block = 26 * ppm;
      const pageW = Math.max(297 * ppm, viewW + 2 * margin);
      const pageH = Math.max(210 * ppm, viewH + 2 * margin + block);
      const rec = new VectorRecorder({ tint: opts.tint });
      rec.save();
      rec.translate((pageW - viewW) / 2, margin + (pageH - 2 * margin - block - viewH) / 2);
      rec.beginPath(); rec.rect(0, 0, viewW, viewH); rec.clip();
      drawScene(rec, viewW, viewH, { forExport: true });
      rec.restore();
      // title block
      const x0 = margin, y0 = pageH - margin - block, w = pageW - 2 * margin;
      rec.save();
      rec.strokeStyle = '#8b6c42'; rec.lineWidth = 0.8;
      rec.strokeRect(x0, y0, w, block);
      rec.beginPath(); rec.moveTo(x0 + w * 0.68, y0); rec.lineTo(x0 + w * 0.68, y0 + block); rec.stroke();
      rec.fillStyle = '#241f1c';
      rec.textAlign = 'left'; rec.textBaseline = 'alphabetic';
      const fs = 3.4 * ppm, small = 2.5 * ppm;
      rec.font = `bold ${fs}px Georgia`;
      rec.fillText(meta.title, x0 + 3 * ppm, y0 + 5.5 * ppm);
      rec.font = `italic ${small}px Georgia`;
      rec.fillText(meta.subtitle || '', x0 + 3 * ppm, y0 + 9.5 * ppm);
      rec.font = `${small}px Georgia`;
      const st = meta.steps[stepIdx];
      if (st && !opts.noStep) {
        rec.font = `bold ${small}px Georgia`;
        rec.fillText(`Step ${stepIdx + 1} of ${meta.steps.length}: ${st.title}`, x0 + 3 * ppm, y0 + 14 * ppm);
        rec.font = `${small}px Georgia`;
        wrapText(st.desc, w * 0.68 - 6 * ppm, small).slice(0, 3).forEach((ln, i) => rec.fillText(ln, x0 + 3 * ppm, y0 + (17.6 + i * 3.2) * ppm));
      }
      // v4.1: a QR code that opens these settings in the Atelier
      let qrW = 0;
      if (typeof drawQR === 'function' && state.mode !== 'paper') { try { const qs = block - 3 * ppm; if (drawQR(rec, x0 + w - qs - 1.5 * ppm, y0 + 1.5 * ppm, qs, shareLink())) qrW = qs + 2 * ppm; } catch (e) { qrW = 0; } rec.fillStyle = '#241f1c'; }
      const rx = x0 + w * 0.68 + 3 * ppm, rw = w * 0.32 - 6 * ppm - qrW;
      wrapText(meta.params, rw, small).slice(0, 4).forEach((ln, i) => rec.fillText(ln, rx, y0 + (5.5 + i * 3.4) * ppm));
      rec.fillText('Drawn at true scale (1:1, millimetres)', rx, y0 + 19.5 * ppm);
      rec.fillText(`Atelier V${APP_VERSION} • ${meta.stamp}`, rx, y0 + 23 * ppm);
      if (opts.tint) {
        rec.font = `italic ${small}px Georgia`;
        rec.fillText('Practice sheet: trace over the grey lines with compass and straightedge.', x0 + 3 * ppm, y0 - 2 * ppm);
      }
      rec.restore();
      return { rec, wPx: pageW, hPx: pageH };
    }

    function withStep(meta, i, fn) {
      const keep = meta.stepIndex;
      const keepProg = state.stepProgress;
      meta.setStep(i);
      try { return fn(); } finally { meta.setStep(keep); state.stepProgress = keepProg; }
    }

    function pagesForExport(meta, all, opts) {
      if (!all) return [recordPage(meta, meta.stepIndex, opts)];
      return meta.steps.map((s, i) => withStep(meta, i, () => recordPage(meta, i, opts)));
    }

    // V11.5: into the folder the person chose, when that is ticked (folder.js); else as the browser does it
    function triggerBlobDownload(blob, filename) {
      if (FOLDER && FOLDER.takesFiles()) FOLDER.saveFile(blob, filename).then(done => { if (!done) browserDownload(blob, filename); }); else browserDownload(blob, filename);
    }
    function browserDownload(blob, filename) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }

    function exportSVG() {
      if (state.mode === 'paper') return paperExportSVG();
      const meta = getActiveExportContext();
      const { rec, wPx, hPx } = recordPage(meta, meta.stepIndex);
      const ppm = state.pxPerMM;
      const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${(wPx / ppm).toFixed(2)}mm" height="${(hPx / ppm).toFixed(2)}mm" viewBox="0 0 ${wPx.toFixed(2)} ${hPx.toFixed(2)}">\n<title>${escapeXML(meta.title)}</title>\n<desc>${escapeXML(meta.params)}${meta.more ? '\n' + escapeXML(meta.more) : ''}</desc>\n${opsToSVGBody(rec.ops, 'a')}</svg>\n`;
      triggerBlobDownload(new Blob([svg], { type: 'image/svg+xml' }), `${meta.slug}.svg`);
      showToast('Saved vector SVG at true scale.');
    }

    async function exportPDF(all, ext, opts) {
      if (state.mode === 'paper') return (all && !(opts && opts.tint)) ? paperExportBooklet() : paperExportPDF(ext);
      const meta = getActiveExportContext();
      const pages = pagesForExport(meta, all, opts);
      const k = MM_TO_PT / state.pxPerMM;
      const gsTable = new Map(), layerTable = new Map();
      const pdfPages = pages.map(p => ({ wPt: p.wPx * k, hPt: p.hPx * k, content: opsToPDFContent(p.rec.ops, k, p.hPx * k, gsTable, layerTable) }));
      const blob = await buildPDF(pdfPages, gsTable, meta, layerTable);
      const suffix = opts && opts.tint ? '-practice' : (all ? '-lesson' : '');
      triggerBlobDownload(ext === 'ai' ? new Blob([blob], { type: 'application/postscript' }) : blob, `${meta.slug}${suffix}.${ext || 'pdf'}`);
      showToast(ext === 'ai' ? 'Saved .ai (PDF-compatible, every line editable in Illustrator).' : `Saved vector PDF, ${pdfPages.length} page${pdfPages.length > 1 ? 's' : ''}, true scale.`);
    }

    function exportPNG() {
      if (state.mode === 'paper') return paperExportPNG();
      const meta = getActiveExportContext();
      const k = 300 / 25.4 / state.pxPerMM;
      const off = document.createElement('canvas');
      off.width = Math.round(state.viewW * k);
      off.height = Math.round(state.viewH * k);
      const oc = off.getContext('2d');
      oc.setTransform(k, 0, 0, k, 0, 0);
      oc.fillStyle = PARCHMENT;
      oc.fillRect(0, 0, state.viewW, state.viewH);
      drawScene(oc, state.viewW, state.viewH, { forExport: true });
      off.toBlob(b => { if (b) { triggerBlobDownload(b, `${meta.slug}-300dpi.png`); showToast('Saved PNG at 300 dpi.'); } }, 'image/png');
    }

    function wireExportButtons() {
      const on = (id, fn) => document.getElementById(id)?.addEventListener('click', () => {
        try { const r = fn(); if (r && r.catch) r.catch(err => { console.error(err); showToast('Export failed: ' + err.message); }); }
        catch (err) { console.error(err); showToast('Export failed: ' + err.message); }
      });
      on('btn-export-svg', exportSVG);
      on('btn-export-pattern-pdf', () => exportPDF(false, 'pdf'));
      on('btn-export-lesson-pdf', () => exportPDF(true, 'pdf'));
      on('btn-export-ai', () => exportPDF(false, 'ai'));
      on('btn-export-png', exportPNG);
      on('btn-export-dxf', exportDXF);
      on('btn-worksheet', () => exportPDF(state.mode === 'guided' || state.mode === 'practice', 'pdf', { tint: true }));
    }
