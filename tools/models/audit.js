/**
 * Looks through the pages of a sheet for things drawn off the page and for words on top of other words.
 * For the browser: load a build, run this file in the page, then `await auditMany(920, 1048)`.
 */
window.audit10 = (number, vals, most) => {
  const tpl = TEMPLATES.find(one => one.n === number); if (!tpl) return [number + ' is missing'];
  const P = Object.assign({}, getPaperParams(tpl), vals || {}), out = []; let pages = 0;
  try { pages = pageCount(tpl, P); } catch (error) { return [number + ' pages ' + error.message]; }
  for (let page = 0; page < Math.min(pages, most || 400); page++) {
    const [W, H] = pageDims(P), node = document.createElement('canvas'); node.width = 40; node.height = 40;
    const ctx = node.getContext('2d'); ctx.scale(40 / W, 40 / H);
    const base = ctx.getTransform().inverse(), at = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(base.multiply(ctx.getTransform())); return [p.x, p.y]; };
    let clip = 0, box = null; const depth = [], words = [], far = [0, 0, 0, 0];
    const see = (x, y) => { const p = at(x, y); if (!box) box = [p[0], p[1], p[0], p[1]]; box[0] = Math.min(box[0], p[0]); box[1] = Math.min(box[1], p[1]); box[2] = Math.max(box[2], p[0]); box[3] = Math.max(box[3], p[1]); };
    const wrap = (name, before) => { const old = ctx[name].bind(ctx); ctx[name] = (...args) => { before(...args); return old(...args); }; };
    wrap('beginPath', () => { box = null; }); wrap('moveTo', see); wrap('lineTo', see); wrap('bezierCurveTo', (a, b, c, d, x, y) => see(x, y));
    wrap('arc', (x, y, r) => { see(x - r, y); see(x + r, y); see(x, y - r); see(x, y + r); }); wrap('rect', (x, y, w, h) => { see(x, y); see(x + w, y + h); });
    wrap('save', () => depth.push(clip)); wrap('restore', () => { clip = depth.pop() || 0; }); wrap('clip', () => { clip = 1; });
    const done = () => { if (clip || !box) return; far[0] = Math.max(far[0], -box[0]); far[1] = Math.max(far[1], -box[1]); far[2] = Math.max(far[2], box[2] - W); far[3] = Math.max(far[3], box[3] - H); };
    wrap('stroke', done); wrap('fill', done);
    ctx.fillText = (text, x, y) => {
      text = String(text); if (!text.trim() || clip) return;
      const size = +(/([\d.]+)px/.exec(ctx.font) || [0, 10])[1], lead = text.length - text.trimStart().length, wide = ctx.measureText(text.trim()).width, off = lead ? ctx.measureText(text.slice(0, lead)).width : 0;
      const left = x + (ctx.textAlign === 'center' ? -wide / 2 : ctx.textAlign === 'right' ? -wide : off), high = /[A-Zbdfhkl0-9]/.test(text) ? 0.7 : 0.5, up = ctx.textBaseline === 'middle' ? size * 0.35 : 0;
      const turned = ctx.getTransform(); if (Math.abs(turned.b) > 1e-6 && Math.abs(turned.a) > 1e-6) return; // slanted words are left to the eye
      const spots = [at(left, y + up), at(left + wide, y + up), at(left, y + up - size * high), at(left + wide, y + up - size * high)], xs = spots.map(p => p[0]), ys = spots.map(p => p[1]);
      words.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), text.trim()]);
    };
    const name = number + ' p' + (page + 1) + ' ';
    try { drawPaperPage(ctx, tpl, P, page, { k: 40 / W, screen: true }); } catch (error) { out.push(name + 'ERROR ' + error.message); continue; }
    if (Math.max(...far) > 0.3) out.push(name + 'shapes off the page ' + far.map(v => v.toFixed(1)).join(' '));
    words.forEach(w => { const off = Math.max(-w[0], -w[1], w[2] - W, w[3] - H); if (off > 0.2) out.push(name + 'words off the page by ' + off.toFixed(1) + ' ' + w[4].slice(0, 50)); });
    let hits = 0;
    for (let one = 0; one < words.length; one++) for (let two = one + 1; two < words.length; two++) {
      const a = words[one], b = words[two], wide = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), tall = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
      if (wide > 0.5 && tall > 0.45 && a[4] !== b[4] && hits++ < 3) out.push(name + '"' + a[4].slice(0, 45) + '" over "' + b[4].slice(0, 45) + '" by ' + wide.toFixed(1) + ' x ' + tall.toFixed(1));
    }
  }
  return out;
};
window.auditMany = async (from, to, vals) => {
  const out = [];
  for (let number = from; number <= to; number++) { out.push(...audit10(number, vals).slice(0, 6)); await new Promise(done => setTimeout(done)); }
  return out.join('\n') || 'clean';
};
