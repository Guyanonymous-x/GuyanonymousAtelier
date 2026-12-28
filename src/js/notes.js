    /**
     * V8.1: notes on templates (Dave: "type on a layer above each template (non destructive) or ... basic
     * drawing/erasing with the mouse, that moves/zooms with the template, so that teachers can show students how to
     * fill out and use the templates, art things etc ... And Save a copy of the template with the overlay saved on top
     * ... for their records"; "I'd like users to be able to reload their annotations over a template when they'd like").
     *
     * Notes are kept in page millimetres, one list for each page of each template, apart from the template and its
     * settings: they move and zoom with the page, print at true size and never change the sheet under them.
     * Tools: pen, highlighter, line, arrow, rectangle, ellipse, text and an eraser that rubs out only what it passes over.
     * They are drawn on the page in this window and on the second screen (and can be drawn there too), go into saved
     * PDF, PNG, SVG and DXF copies (unless "Include notes in saved copies" is unticked), are kept in the browser until
     * cleared, and can be saved under a name, saved to a file and loaded back over the template at any time.
     */
    const NOTES_KEY = 'atelier-notes', NOTES_SAVED_KEY = 'atelier-notes-saved';
    const NOTE_COLOURS = [['#111111', 'Black'], ['#d62828', 'Red'], ['#1d5fd1', 'Blue'], ['#1f8a3b', 'Green'], ['#f08c00', 'Orange'], ['#f2c500', 'Yellow']];
    // widths and text sizes in mm: thin, medium, thick
    const NOTE_SIZES = { pen: [0.4, 0.8, 1.6], hl: [3, 6, 10], shape: [0.4, 0.8, 1.6], text: [4, 6, 9], eraser: [2, 4, 8] };
    const NOTE_TOOLS = [
      ['move', '✋', 'Move', 'Move and zoom the page (the notes stay put on it)'],
      ['pen', '✎', 'Pen', 'Draw freehand'],
      ['hl', '▬', 'Highlighter', 'A see-through marker'],
      ['line', '╱', 'Line', 'A straight line (Shift: in steps of 45°)'],
      ['arrow', '➜', 'Arrow', 'An arrow (Shift: in steps of 45°)'],
      ['rect', '▭', 'Rectangle', 'A rectangle (Shift: a square)'],
      ['ell', '◯', 'Ellipse', 'An ellipse (Shift: a circle)'],
      ['text', 'T', 'Text', 'Click to type; click a note to change it, drag it to move it'],
      ['eraser', '⌫', 'Eraser', 'Rub out the parts of the notes you pass over']
    ];
    let NOTES = {};          // { templateId: { pageIndex: [item, ...] } }
    let NOTES_SAVED = [];    // [{ id, tpl, name, saved, pages }]
    function loadNotes() {
      try { const v = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); if (v && typeof v === 'object') NOTES = v; } catch (e) { NOTES = {}; }
      try { const v = JSON.parse(localStorage.getItem(NOTES_SAVED_KEY) || '[]'); if (Array.isArray(v)) NOTES_SAVED = v; } catch (e) { NOTES_SAVED = []; }
      if (upgradeNotes(NOTES, NOTES_SAVED)) { try { localStorage.setItem(NOTES_SAVED_KEY, JSON.stringify(NOTES_SAVED)); localStorage.setItem(NOTES_KEY, JSON.stringify(NOTES)); } catch (e) { /* kept for this visit */ } }
    }
    loadNotes();
    const NOTE_UI = { open: false, tool: 'pen', colour: 0, size: 1, fill: false, show: true, inSaves: true, editing: null, space: false, mini: false, pos: null, spos: null };
    // the toolbar's size and where it was dragged to (Dave: "they should be able to drag the notes tool widget around anywhere on
    // their screens too. and there should be a minimalist small version too ... so as to not block their view")
    const NOTES_UI_KEY = 'atelier-notes-ui';
    try {
      const v = JSON.parse(localStorage.getItem(NOTES_UI_KEY) || 'null');
      if (v && typeof v === 'object') {
        NOTE_UI.mini = !!v.mini;
        const xy = a => (Array.isArray(a) && a.length === 2 && a.every(n => typeof n === 'number' && isFinite(n)) ? a : null);
        NOTE_UI.pos = xy(v.pos); NOTE_UI.spos = xy(v.spos);
      }
    } catch (e) { /* ignore */ }
    function saveNotesUI() { try { localStorage.setItem(NOTES_UI_KEY, JSON.stringify({ mini: NOTE_UI.mini, pos: NOTE_UI.pos, spos: NOTE_UI.spos })); } catch (e) { /* ignore */ } }
    const noteUndo = [], noteRedo = [];

    function saveNotes() {
      try { localStorage.setItem(NOTES_KEY, JSON.stringify(NOTES)); }
      catch (e) { showToast('The browser has no room left to keep these notes. Save them to a file to keep them.'); }
    }
    function saveSavedNotes() {
      try { localStorage.setItem(NOTES_SAVED_KEY, JSON.stringify(NOTES_SAVED)); return true; }
      catch (e) { showToast('The browser has no room left to keep these notes. Save them to a file to keep them.'); return false; }
    }
    function pageNotes(id, page, make) {
      let t = NOTES[id];
      if (!t) { if (!make) return null; t = NOTES[id] = {}; }
      if (!t[page] && make) t[page] = [];
      return t[page] || null;
    }
    function curNoteKey() {
      const t = currentTemplate(), n = pageCount(t, getPaperParams(t));
      return { id: t.id, page: Math.max(0, Math.min(state.paper.pageIdx, n - 1)) };
    }
    function hasNotes(id) { const t = NOTES[id]; return !!t && Object.keys(t).some(p => t[p] && t[p].length); }
    function notesCount(id) { const t = NOTES[id] || {}; return Object.keys(t).reduce((s, p) => s + (t[p] ? t[p].length : 0), 0); }
    function tidyNotes() {
      for (const id in NOTES) {
        for (const p in NOTES[id]) if (!Array.isArray(NOTES[id][p]) || !NOTES[id][p].length) delete NOTES[id][p];
        if (!Object.keys(NOTES[id]).length) delete NOTES[id];
      }
    }
    let NOTES_TURN = 0; // counts the changes, so that the forms on screen know when to draw their notes again
    function notesRedraw() { NOTES_TURN++; requestRedraw(); if (typeof screenDirty === 'function') screenDirty(); }
    function notesChanged() { tidyNotes(); saveNotes(); notesRedraw(); syncNotesBars(); }

    /* ---------------- undo: each change keeps what was there before ---------------- */
    function noteSnap(id, page) { return { id, page, data: JSON.stringify(page == null ? (NOTES[id] || {}) : (pageNotes(id, page) || [])) }; }
    function noteRestore(s) {
      if (s.page == null) NOTES[s.id] = JSON.parse(s.data);
      else { pageNotes(s.id, s.page, true); NOTES[s.id][s.page] = JSON.parse(s.data); }
    }
    function notesBefore(id, page) { noteUndo.push(noteSnap(id, page)); if (noteUndo.length > 300) noteUndo.shift(); noteRedo.length = 0; }
    // drops the last undo step if nothing changed after all
    function notesDropIfSame() { const s = noteUndo[noteUndo.length - 1]; if (s && noteSnap(s.id, s.page).data === s.data) noteUndo.pop(); }
    function notesUndo() {
      const s = noteUndo.pop();
      if (!s) { showToast('Nothing to undo in the notes.'); return; }
      noteRedo.push(noteSnap(s.id, s.page)); noteRestore(s); notesChanged();
    }
    function notesRedo() {
      const s = noteRedo.pop();
      if (!s) { showToast('Nothing to redo in the notes.'); return; }
      noteUndo.push(noteSnap(s.id, s.page)); noteRestore(s); notesChanged();
    }

    /* ---------------- drawing the notes (the screen, the second screen, PNG and the vector recorder) ---------------- */
    function noteFont(s) { return `${s}px Arial, Helvetica, sans-serif`; }
    function drawNoteItems(c, items) {
      if (!items || !items.length) return;
      c.save();
      if (c.beginLayer) c.beginLayer('Notes');
      c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]);
      for (const it of items) {
        if (it === NOTE_UI.editing) continue;
        c.globalAlpha = it.t === 'hl' ? 0.38 : 1;
        c.strokeStyle = it.c; c.fillStyle = it.c; c.lineWidth = it.w || 0.8;
        if (it.t === 'pen' || it.t === 'hl') {
          const p = it.pts; if (!p || !p.length) continue;
          c.beginPath(); c.moveTo(p[0][0], p[0][1]);
          if (p.length === 1) c.lineTo(p[0][0] + 0.01, p[0][1]);
          for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
          c.stroke();
        } else if (it.t === 'line' || it.t === 'arrow') {
          const [x1, y1, x2, y2] = it.p;
          c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
          if (it.t === 'arrow' && Math.hypot(x2 - x1, y2 - y1) > 0.01) {
            const a = Math.atan2(y2 - y1, x2 - x1), L = Math.max(2.5, it.w * 4.5);
            c.beginPath();
            c.moveTo(x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)); c.lineTo(x2, y2); c.lineTo(x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45));
            c.stroke();
          }
        } else if (it.t === 'rect' || it.t === 'ell') {
          const b = noteBox(it);
          c.beginPath();
          if (it.t === 'rect') c.rect(b.x, b.y, b.w, b.h);
          else c.ellipse(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w / 2, 0.01), Math.max(b.h / 2, 0.01), 0, 0, Math.PI * 2);
          if (it.fill) { c.globalAlpha = 0.22; c.fill(); c.globalAlpha = 1; }
          c.stroke();
        } else if (it.t === 'text') {
          c.font = noteFont(it.s); c.textAlign = 'left'; c.textBaseline = 'top';
          String(it.text).split('\n').forEach((ln, i) => { if (ln) { I18N.mark(ln); c.fillText(ln, it.x, it.y + i * it.s * 1.25); } });
        }
      }
      if (c.endLayer) c.endLayer();
      c.restore();
    }
    // the notes of one page of a template, into a page drawn at (0,0) in mm
    function drawPageNotes(c, id, page) { if (NOTE_UI.show) drawNoteItems(c, pageNotes(id, page)); }
    // the same for saved copies (PDF, PNG, SVG, DXF), unless "Include notes in saved copies" is unticked
    function notesIntoSave(c, id, page) { if (NOTE_UI.inSaves) drawNoteItems(c, pageNotes(id, page)); }

    /* ---------------- hit tests, in mm ---------------- */
    function noteBox(it) {
      const [x1, y1, x2, y2] = it.p;
      return { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
    }
    let noteMeasureCtx = null;
    function noteTextBox(it) {
      noteMeasureCtx = noteMeasureCtx || document.createElement('canvas').getContext('2d');
      noteMeasureCtx.font = noteFont(it.s);
      const lines = String(it.text).split('\n');
      const w = Math.max(it.s * 0.6, ...lines.map(l => noteMeasureCtx.measureText(l).width));
      return { x: it.x, y: it.y, w, h: lines.length * it.s * 1.25 };
    }
    function segDist(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy;
      const t = L ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L)) : 0;
      return Math.hypot(px - x1 - t * dx, py - y1 - t * dy);
    }
    function shapeOutline(it) {
      if (it.t === 'line' || it.t === 'arrow') return [[it.p[0], it.p[1]], [it.p[2], it.p[3]]];
      const b = noteBox(it);
      if (it.t === 'rect') return [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h], [b.x, b.y]];
      const out = [];
      for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; out.push([b.x + b.w / 2 + b.w / 2 * Math.cos(a), b.y + b.h / 2 + b.h / 2 * Math.sin(a)]); }
      return out;
    }
    function polyDist(pts, x, y) {
      if (pts.length === 1) return Math.hypot(x - pts[0][0], y - pts[0][1]);
      let d = Infinity;
      for (let i = 1; i < pts.length; i++) d = Math.min(d, segDist(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
      return d;
    }
    function insideShape(it, x, y) {
      const b = noteBox(it);
      if (it.t === 'rect') return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
      const rx = b.w / 2, ry = b.h / 2; if (!(rx > 0 && ry > 0)) return false;
      const u = (x - b.x - rx) / rx, v = (y - b.y - ry) / ry; return u * u + v * v <= 1;
    }
    function textAt(items, x, y) {
      for (let i = (items || []).length - 1; i >= 0; i--) {
        const it = items[i]; if (it.t !== 'text') continue;
        const b = noteTextBox(it), m = 1;
        if (x >= b.x - m && x <= b.x + b.w + m && y >= b.y - m && y <= b.y + b.h + m) return it;
      }
      return null;
    }
    // rubs out what lies within r mm of (x, y): the part of a stroke, a whole shape or a whole text. Returns true if something went.
    function eraseAt(items, x, y, r) {
      let changed = false;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i], hw = (it.w || 0) / 2;
        if (it.t === 'pen' || it.t === 'hl') {
          if (polyDist(it.pts, x, y) > r + hw) continue;
          // the stroke, cut into short steps, keeps the steps outside the eraser
          const step = Math.max(0.15, Math.min(0.5, r / 3)), dense = [];
          it.pts.forEach((p, j) => {
            if (j) { const q = it.pts[j - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / step); for (let k = 1; k < n; k++) dense.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]); }
            dense.push(p);
          });
          const runs = []; let run = [];
          dense.forEach(p => { if (Math.hypot(p[0] - x, p[1] - y) <= r + hw) { if (run.length) runs.push(run); run = []; } else run.push(p); });
          if (run.length) runs.push(run);
          const pieces = runs.filter(rn => rn.length > 1 || it.pts.length === 1).map(rn => Object.assign({}, it, { pts: thinStroke(simplifyStroke(rn), 0.04) }));
          items.splice(i, 1, ...pieces); changed = true;
        } else if (it.t === 'text') {
          const b = noteTextBox(it);
          if (x >= b.x - r && x <= b.x + b.w + r && y >= b.y - r && y <= b.y + b.h + r) { items.splice(i, 1); changed = true; }
        } else if (polyDist(shapeOutline(it), x, y) <= r + hw || ((it.fill) && insideShape(it, x, y))) { items.splice(i, 1); changed = true; }
      }
      return changed;
    }
    // drops the points of a stroke that lie within tol mm of the line through their neighbours (Douglas-Peucker)
    function thinStroke(pts, tol) {
      if (pts.length < 3) return pts;
      const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
      const stack = [[0, pts.length - 1]];
      while (stack.length) {
        const [i0, i1] = stack.pop(); let best = -1, dmax = tol;
        for (let i = i0 + 1; i < i1; i++) { const d = segDist(pts[i][0], pts[i][1], pts[i0][0], pts[i0][1], pts[i1][0], pts[i1][1]); if (d > dmax) { dmax = d; best = i; } }
        if (best >= 0) { keep[best] = 1; stack.push([i0, best], [best, i1]); }
      }
      return pts.filter((p, i) => keep[i]);
    }
    // keeps a stroke light: drops points closer than 0.12 mm to the one before, rounds to 0.01 mm
    function simplifyStroke(pts) {
      const out = [];
      pts.forEach(p => { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) >= 0.12) out.push([Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]); });
      if (out.length < 2 && pts.length > 1) out.push([Math.round(pts[pts.length - 1][0] * 100) / 100, Math.round(pts[pts.length - 1][1] * 100) / 100]);
      return out;
    }

    /* ---------------- notes from a file or a favourite: only what a note can be ---------------- */
    function cleanNoteItem(it) {
      if (!it || typeof it !== 'object') return null;
      const num = v => (typeof v === 'number' && isFinite(v) ? Math.max(-5000, Math.min(5000, v)) : null);
      const c = /^#[0-9a-f]{6}$/i.test(it.c) ? it.c : '#111111';
      const w = Math.max(0.05, Math.min(30, num(it.w) || 0.8));
      if (it.t === 'pen' || it.t === 'hl') {
        const pts = (Array.isArray(it.pts) ? it.pts : []).slice(0, 20000).map(p => (Array.isArray(p) ? [num(p[0]), num(p[1])] : null)).filter(p => p && p[0] != null && p[1] != null);
        return pts.length ? { t: it.t, c, w, pts } : null;
      }
      if (['line', 'arrow', 'rect', 'ell'].includes(it.t)) {
        const p = (Array.isArray(it.p) ? it.p : []).slice(0, 4).map(num);
        return p.length === 4 && p.every(v => v != null) ? { t: it.t, c, w, p, fill: !!it.fill } : null;
      }
      if (it.t === 'text') {
        const x = num(it.x), y = num(it.y), s = Math.max(1, Math.min(60, num(it.s) || 6));
        const text = typeof it.text === 'string' ? it.text.slice(0, 4000) : '';
        return x != null && y != null && text.trim() ? { t: 'text', c, x, y, s, text } : null;
      }
      return null;
    }
    function cleanNotePages(pages) {
      const out = {};
      if (!pages || typeof pages !== 'object') return out;
      Object.keys(pages).forEach(p => {
        if (!/^\d{1,4}$/.test(p) || !Array.isArray(pages[p])) return;
        const items = pages[p].slice(0, 5000).map(cleanNoteItem).filter(Boolean);
        if (items.length) out[p] = items;
      });
      return out;
    }
    // puts notes on a template (what was there can be brought back with Undo)
    function putNotes(id, pages) {
      notesBefore(id, null);
      NOTES[id] = cleanNotePages(pages);
      notesChanged();
    }

    /* ---------------- the pointer: drawing on a canvas that shows the page ---------------- */
    // view() gives { k, ox, oy } of the page on that canvas, in CSS pixels from its top-left corner
    // form (V11.8): the canvas lies on one page of a form in the web view; { id, page } of that page. There a second finger moves the page, so the stroke of the first is taken back.
    function attachNotes(cv, view, doc, form) {
      let act = null;
      const pagePt = e => { const r = cv.getBoundingClientRect(), v = view(); return v ? [(e.clientX - r.left - v.ox) / v.k, (e.clientY - r.top - v.oy) / v.k] : null; };
      const takeBack = () => { if (!act) return; act = null; const was = noteUndo.pop(); if (was) noteRestore(was); notesChanged(); };
      const drawing = () => state.mode === 'paper' && NOTE_UI.open && NOTE_UI.tool !== 'move' && !NOTE_UI.space;
      cv.addEventListener('pointerdown', e => {
        if (!drawing() || e.button !== 0) return;
        if (form && !e.isPrimary) { takeBack(); return; }
        const pt = pagePt(e); if (!pt) return;
        e.stopImmediatePropagation(); e.preventDefault();
        if (NOTE_UI.editing) { commitNoteText(); return; }
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* not a live pointer */ }
        const k = form || curNoteKey(), tool = NOTE_UI.tool, col = NOTE_COLOURS[NOTE_UI.colour][0], sz = NOTE_UI.size;
        if (tool === 'text') {
          const hit = textAt(pageNotes(k.id, k.page), pt[0], pt[1]);
          act = { tool, k, start: pt, hit, sx: e.clientX, sy: e.clientY, moved: false };
          if (!hit) { act = null; openNoteText(cv, view, doc, k, null, pt); }
          return;
        }
        notesBefore(k.id, k.page);
        const items = pageNotes(k.id, k.page, true);
        if (tool === 'eraser') {
          act = { tool, k, last: pt, r: NOTE_SIZES.eraser[sz] };
          eraseAt(items, pt[0], pt[1], act.r); notesRedraw();
          return;
        }
        let it;
        if (tool === 'pen' || tool === 'hl') it = { t: tool, c: col, w: NOTE_SIZES[tool][sz], pts: [[pt[0], pt[1]]] };
        else it = { t: tool, c: col, w: NOTE_SIZES.shape[sz], p: [pt[0], pt[1], pt[0], pt[1]], fill: NOTE_UI.fill && (tool === 'rect' || tool === 'ell') };
        items.push(it); act = { tool, k, it, start: pt }; notesRedraw();
      }, true);
      cv.addEventListener('pointermove', e => {
        if (!act) return;
        e.stopImmediatePropagation();
        const pt = pagePt(e); if (!pt) return;
        const v = view(), k = v ? v.k : 1;
        if (act.tool === 'text') {
          if (!act.hit) return;
          if (!act.moved && Math.hypot(e.clientX - act.sx, e.clientY - act.sy) < 4) return;
          if (!act.moved) { notesBefore(act.k.id, act.k.page); act.moved = true; act.ox = act.hit.x; act.oy = act.hit.y; }
          act.hit.x = act.ox + pt[0] - act.start[0]; act.hit.y = act.oy + pt[1] - act.start[1]; notesRedraw();
        } else if (act.tool === 'eraser') {
          const items = pageNotes(act.k.id, act.k.page, true), [x0, y0] = act.last;
          const n = Math.max(1, Math.ceil(Math.hypot(pt[0] - x0, pt[1] - y0) / (act.r / 2)));
          for (let i = 1; i <= n; i++) eraseAt(items, x0 + (pt[0] - x0) * i / n, y0 + (pt[1] - y0) * i / n, act.r);
          act.last = pt; notesRedraw();
        } else if (act.tool === 'pen' || act.tool === 'hl') {
          const p = act.it.pts, q = p[p.length - 1];
          if (Math.hypot(pt[0] - q[0], pt[1] - q[1]) * k >= 1.5) { p.push([pt[0], pt[1]]); notesRedraw(); }
        } else {
          let [x, y] = pt; const [sx, sy] = act.start;
          if (e.shiftKey) {
            if (act.tool === 'line' || act.tool === 'arrow') {
              const a = Math.round(Math.atan2(y - sy, x - sx) / (Math.PI / 4)) * (Math.PI / 4), L = Math.hypot(x - sx, y - sy);
              x = sx + L * Math.cos(a); y = sy + L * Math.sin(a);
            } else { const d = Math.max(Math.abs(x - sx), Math.abs(y - sy)); x = sx + Math.sign(x - sx || 1) * d; y = sy + Math.sign(y - sy || 1) * d; }
          }
          act.it.p[2] = x; act.it.p[3] = y; notesRedraw();
        }
      }, true);
      const end = e => {
        if (!act) return;
        if (form && e.type === 'pointercancel') { takeBack(); return; }
        e.stopImmediatePropagation();
        const a = act; act = null;
        if (a.tool === 'text') {
          if (a.hit && !a.moved) openNoteText(cv, view, doc, a.k, a.hit, null);
          else if (a.moved) notesChanged();
          return;
        }
        if (a.tool === 'pen' || a.tool === 'hl') a.it.pts = simplifyStroke(a.it.pts);
        else if (a.it && a.tool !== 'eraser') {
          a.it.p = a.it.p.map(v => Math.round(v * 100) / 100);
          // a click without a drag makes no shape
          const items = pageNotes(a.k.id, a.k.page, true);
          if (Math.hypot(a.it.p[2] - a.it.p[0], a.it.p[3] - a.it.p[1]) < 0.5) items.splice(items.indexOf(a.it), 1);
        }
        notesDropIfSame(); notesChanged();
      };
      cv.addEventListener('pointerup', end, true);
      cv.addEventListener('pointercancel', end, true);
      // the wheel still zooms; a note being typed is kept first
      cv.addEventListener('wheel', () => { if (NOTE_UI.editing) commitNoteText(); }, { capture: true, passive: true });
    }

    /* ---------------- typing a text note: a box over the page where the text goes ---------------- */
    let noteEditor = null;   // { ta, item, isNew, k, before }
    function openNoteText(cv, view, doc, k, item, pt) {
      commitNoteText();
      const v = view(); if (!v) return;
      const isNew = !item;
      if (isNew) item = { t: 'text', c: NOTE_COLOURS[NOTE_UI.colour][0], x: Math.round(pt[0] * 100) / 100, y: Math.round(pt[1] * 100) / 100, s: NOTE_SIZES.text[NOTE_UI.size], text: '' };
      const before = noteSnap(k.id, k.page);
      if (isNew) pageNotes(k.id, k.page, true).push(item);
      NOTE_UI.editing = item; notesRedraw();
      const r = cv.getBoundingClientRect(), ta = doc.createElement('textarea');
      ta.className = 'note-editor'; ta.value = item.text; ta.setAttribute('data-notr', '');
      ta.setAttribute('aria-label', TX('Note text'));
      const px = item.s * v.k;
      Object.assign(ta.style, {
        left: `${r.left + v.ox + item.x * v.k - 3}px`, top: `${r.top + v.oy + item.y * v.k - 3}px`,
        fontSize: `${px}px`, lineHeight: '1.25', color: item.c, minWidth: `${Math.max(60, px * 4)}px`
      });
      const grow = () => {
        const lines = ta.value.split('\n');
        ta.rows = Math.max(1, lines.length);
        ta.style.width = `${Math.max(Math.max(60, px * 4), Math.max(...lines.map(l => l.length + 2)) * px * 0.6)}px`;
      };
      ta.addEventListener('input', grow);
      ta.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Escape') { e.preventDefault(); if (isNew) ta.value = ''; else ta.value = item.text; commitNoteText(); }
        else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); commitNoteText(); }
      });
      ta.addEventListener('blur', () => setTimeout(() => { if (noteEditor && noteEditor.ta === ta) commitNoteText(); }, 0));
      doc.body.appendChild(ta); grow();
      noteEditor = { ta, item, isNew, k, before };
      setTimeout(() => ta.focus(), 0);
    }
    function commitNoteText() {
      const ed = noteEditor; if (!ed) return;
      noteEditor = null; NOTE_UI.editing = null;
      const text = ed.ta.value.replace(/\s+$/, '');
      ed.ta.remove();
      const items = pageNotes(ed.k.id, ed.k.page, true);
      if (!text.trim()) { const i = items.indexOf(ed.item); if (i >= 0) items.splice(i, 1); }
      else ed.item.text = text;
      if (noteSnap(ed.k.id, ed.k.page).data !== ed.before.data) { noteUndo.push(ed.before); noteRedo.length = 0; }
      notesChanged();
    }

    /* ---------------- the notes toolbar (in this window and on the second screen) ---------------- */
    function notesClearPage() {
      const k = curNoteKey();
      if (!(pageNotes(k.id, k.page) || []).length) { showToast('There are no notes on this page.'); return; }
      notesBefore(k.id, k.page); NOTES[k.id][k.page] = []; notesChanged();
      showToast('Notes cleared from this page. Undo brings them back.');
    }
    function notesSetTool(t) { commitNoteText(); NOTE_UI.tool = t; syncNotesBars(); }
    function notesCursor(cv) {
      if (!cv) return;
      if (state.mode !== 'paper') return;
      cv.style.cursor = !NOTE_UI.open || NOTE_UI.tool === 'move' || NOTE_UI.space ? 'grab' : (NOTE_UI.tool === 'text' ? 'text' : (NOTE_UI.tool === 'eraser' ? 'cell' : 'crosshair'));
    }
    // builds the toolbar into a box (main: the full one, with Saved notes; screen: the second screen's)
    function buildNotesBar(doc, box, where) {
      box.innerHTML = '';
      const mk = (tag, cls, text, title) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (title) e.title = TX(title); return e; };
      const btn = (text, title, fn, cls) => { const b = mk('button', 'brass-btn notes-btn' + (cls ? ' ' + cls : ''), text, title); b.type = 'button'; b.addEventListener('click', fn); return b; };
      const toggle = btn('✎ ' + TX('Notes'), 'Write and draw on the page: notes on a layer of their own, which never change the template', () => { NOTE_UI.open = !NOTE_UI.open; if (!NOTE_UI.open) { commitNoteText(); closeNotesMenu(); } syncNotesBars(); }, 'notes-toggle');
      toggle.dataset.notr = '';
      // the handle: drag the toolbar anywhere on the screen; a double-click puts it back in its corner
      const handle = mk('span', 'notes-handle', '⠿', 'Drag to move the toolbar anywhere on the screen; double-click to put it back');
      handle.setAttribute('aria-hidden', 'true');
      box.append(handle, toggle);
      dragNotesBar(handle, () => (where === 'main' ? box.parentElement : box), doc, where);
      const body = mk('div', 'notes-body'); box.appendChild(body);
      const tools = mk('div', 'notes-group'); body.appendChild(tools);
      NOTE_TOOLS.forEach(([id, icon, name, title]) => {
        const b = btn(icon, `${TX(name)}: ${TX(title)}`, () => notesSetTool(id), 'notes-tool' + (['move', 'pen', 'hl', 'text', 'eraser'].includes(id) ? ' nm' : '')); b.dataset.tool = id; b.setAttribute('aria-label', TX(name)); b.dataset.notr = ''; tools.appendChild(b);
      });
      const cols = mk('div', 'notes-group'); body.appendChild(cols);
      // in the small toolbar: one dot that steps through the colours
      const cyc = btn('', 'Colour: click for the next one', () => { NOTE_UI.colour = (NOTE_UI.colour + 1) % NOTE_COLOURS.length; if (NOTE_UI.tool === 'move' || NOTE_UI.tool === 'eraser') NOTE_UI.tool = 'pen'; syncNotesBars(); }, 'notes-colour notes-cycle nm');
      cols.appendChild(cyc);
      NOTE_COLOURS.forEach(([hex, name], i) => {
        const b = btn('', name, () => { NOTE_UI.colour = i; if (NOTE_UI.tool === 'move' || NOTE_UI.tool === 'eraser') NOTE_UI.tool = 'pen'; syncNotesBars(); }, 'notes-colour');
        b.dataset.colour = i; b.style.background = hex; b.setAttribute('aria-label', TX(name)); cols.appendChild(b);
      });
      const sizes = mk('div', 'notes-group'); body.appendChild(sizes);
      [['S', 'Thin'], ['M', 'Medium'], ['L', 'Thick']].forEach(([lab, name], i) => {
        const b = btn(lab, `${TX(name)}: ${TX('lines, text and the eraser')}`, () => { NOTE_UI.size = i; syncNotesBars(); }, 'notes-size'); b.dataset.size = i; b.dataset.notr = ''; b.setAttribute('aria-label', TX(name)); sizes.appendChild(b);
      });
      const fill = btn('◩', 'Fill rectangles and ellipses with a see-through colour', () => { NOTE_UI.fill = !NOTE_UI.fill; syncNotesBars(); }, 'notes-fill'); fill.dataset.notr = ''; sizes.appendChild(fill);
      const acts = mk('div', 'notes-group'); body.appendChild(acts);
      const und = btn('↶', 'Undo the last change to the notes (Ctrl+Z while a notes tool is on)', notesUndo, 'nm'); und.dataset.notr = ''; acts.appendChild(und);
      acts.appendChild(btn('↷', 'Redo (Ctrl+Y)', notesRedo)).dataset.notr = '';
      acts.appendChild(btn('🗑', 'Clear the notes on this page', notesClearPage)).dataset.notr = '';
      const eye = btn('👁', 'Show or hide the notes', () => { commitNoteText(); NOTE_UI.show = !NOTE_UI.show; syncNotesBars(); notesRedraw(); }, 'notes-eye'); eye.dataset.notr = ''; acts.appendChild(eye);
      const sm = btn('⇲', 'A small toolbar, or the full one', () => { NOTE_UI.mini = !NOTE_UI.mini; saveNotesUI(); syncNotesBars(); }, 'notes-mini-btn nm'); sm.dataset.notr = ''; acts.appendChild(sm);
      if (where === 'main') {
        const sv = btn('💾 ' + TX('Saved notes') + ' ▾', 'Save these notes under a name or to a file, and load notes back over the template', e => { e.stopPropagation(); toggleNotesMenu(); }, 'notes-saved-btn');
        sv.dataset.notr = ''; sv.setAttribute('aria-haspopup', 'true'); acts.appendChild(sv);
      }
    }
    function syncNotesBars() {
      const bars = [document.getElementById('notes-bar')];
      if (typeof screenOpen === 'function' && screenOpen()) bars.push(SCREEN.win.document.getElementById('scr-notes'));
      const k = state.mode === 'paper' ? curNoteKey() : null, n = k ? notesCount(k.id) : 0;
      bars.forEach(bar => {
        if (!bar) return;
        bar.classList.toggle('open', NOTE_UI.open);
        bar.classList.toggle('mini', NOTE_UI.mini);
        const cy = bar.querySelector('.notes-cycle'); if (cy) { cy.style.background = NOTE_COLOURS[NOTE_UI.colour][0]; cy.setAttribute('aria-label', TX(NOTE_COLOURS[NOTE_UI.colour][1])); }
        const sm = bar.querySelector('.notes-mini-btn'); if (sm) { sm.textContent = NOTE_UI.mini ? '⇱' : '⇲'; sm.title = TX(NOTE_UI.mini ? 'Show the full toolbar' : 'A small toolbar'); }
        bar.classList.toggle('hidden', state.mode !== 'paper');
        bar.querySelectorAll('[data-tool]').forEach(b => { const y = b.dataset.tool === NOTE_UI.tool; b.classList.toggle('active', y); b.setAttribute('aria-pressed', y ? 'true' : 'false'); });
        bar.querySelectorAll('[data-colour]').forEach(b => b.classList.toggle('active', +b.dataset.colour === NOTE_UI.colour));
        bar.querySelectorAll('[data-size]').forEach(b => { const y = +b.dataset.size === NOTE_UI.size; b.classList.toggle('active', y); b.setAttribute('aria-pressed', y ? 'true' : 'false'); });
        const f = bar.querySelector('.notes-fill'); if (f) { f.classList.toggle('active', NOTE_UI.fill); f.setAttribute('aria-pressed', NOTE_UI.fill ? 'true' : 'false'); }
        const e = bar.querySelector('.notes-eye'); if (e) { e.classList.toggle('active', !NOTE_UI.show); e.setAttribute('aria-pressed', NOTE_UI.show ? 'false' : 'true'); }
        const t = bar.querySelector('.notes-toggle');
        if (t) { t.classList.toggle('active', NOTE_UI.open); t.setAttribute('aria-pressed', NOTE_UI.open ? 'true' : 'false'); t.textContent = NOTE_UI.mini && NOTE_UI.open ? '✕' : '✎ ' + TX('Notes') + (n ? ` (${n})` : ''); t.setAttribute('aria-label', TX('Notes')); t.title = TX(NOTE_UI.open ? 'Put the notes tools away (the notes stay on the page)' : 'Write and draw on the page: notes on a layer of their own, which never change the template'); }
      });
      notesCursor(typeof canvas !== 'undefined' ? canvas : null);
      if (typeof screenOpen === 'function' && screenOpen()) {
        const d = SCREEN.win.document; d.body.classList.toggle('notes-draw', NOTE_UI.open && NOTE_UI.tool !== 'move' && state.mode === 'paper');
        notesCursor(SCREEN.cv);
      }
    }

    /* ---------------- moving the toolbar ---------------- */
    function dragNotesBar(handle, getMover, doc, which) {
      handle.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        e.preventDefault(); e.stopPropagation();
        const mover = getMover(), r = mover.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        floatNotesBar(mover, doc, which, r.left, r.top);
        try { handle.setPointerCapture(e.pointerId); } catch (err) { /* not a live pointer */ }
        const mv = ev => placeNotesBar(mover, (doc.defaultView || window), ev.clientX - dx, ev.clientY - dy, which);
        const up = () => { handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); saveNotesUI(); };
        handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
      });
      handle.addEventListener('dblclick', () => { dockNotesBar(getMover(), doc, which); saveNotesUI(); });
    }
    // the toolbar leaves its corner of the page and floats over the whole window, where it was put
    function floatNotesBar(mover, doc, which, x, y) {
      if (which === 'main' && mover.parentElement !== doc.body) doc.body.appendChild(mover);
      mover.classList.add('floating');
      placeNotesBar(mover, (doc.defaultView || window), x, y, which);
    }
    function placeNotesBar(mover, win, x, y, which) {
      const w = Math.min(mover.offsetWidth || 60, win.innerWidth), h = Math.min(mover.offsetHeight || 34, win.innerHeight);
      x = Math.max(0, Math.min(win.innerWidth - w, x)); y = Math.max(0, Math.min(win.innerHeight - h, y));
      mover.style.left = `${Math.round(x)}px`; mover.style.top = `${Math.round(y)}px`;
      NOTE_UI[which === 'main' ? 'pos' : 'spos'] = [Math.round(x), Math.round(y)];
    }
    function dockNotesBar(mover, doc, which) {
      mover.classList.remove('floating'); mover.style.left = ''; mover.style.top = '';
      if (which === 'main') { const wr = doc.getElementById('canvas-wrapper'); if (wr && mover.parentElement !== wr) wr.appendChild(mover); }
      NOTE_UI[which === 'main' ? 'pos' : 'spos'] = null;
    }
    // where it was left last time (kept inside the window when the window is smaller)
    function restoreNotesBar(mover, doc, which) {
      const p = NOTE_UI[which === 'main' ? 'pos' : 'spos'];
      if (p) floatNotesBar(mover, doc, which, p[0], p[1]);
      (doc.defaultView || window).addEventListener('resize', () => { if (mover.classList.contains('floating')) placeNotesBar(mover, (doc.defaultView || window), parseFloat(mover.style.left) || 0, parseFloat(mover.style.top) || 0, which); });
    }

    /* ---------------- Saved notes: under a name in the browser, or in a file ---------------- */
    function closeNotesMenu() { const m = document.getElementById('notes-menu'); if (m) m.classList.add('hidden'); }
    function toggleNotesMenu() {
      const m = document.getElementById('notes-menu'); if (!m) return;
      if (!m.classList.contains('hidden')) { closeNotesMenu(); return; }
      renderNotesMenu(); m.classList.remove('hidden');
    }
    function renderNotesMenu() {
      const m = document.getElementById('notes-menu'); if (!m) return;
      const t = currentTemplate(), mine = NOTES_SAVED.filter(s => s.tpl === t.id);
      m.innerHTML = '';
      const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
      const item = (text, title, fn) => { const b = mk('button', 'notes-menu-item', text); b.type = 'button'; if (title) b.title = TX(title); b.addEventListener('click', e => { e.stopPropagation(); fn(); }); m.appendChild(b); return b; };
      item('＋ ' + TX('Save these notes…'), 'Keep the notes on every page of this template under a name, to load them back later', saveNotesAs).dataset.notr = '';
      m.appendChild(mk('div', 'notes-menu-head', TX('Saved for this template')));
      if (!mine.length) m.appendChild(mk('p', 'notes-menu-note', TX('None yet.')));
      mine.forEach(s => {
        const row = mk('div', 'notes-menu-row');
        const open = mk('button', 'notes-menu-open', s.name); open.type = 'button'; open.dataset.notr = '';
        open.title = TX('Load these notes over the template (Undo brings back the notes that were there)');
        open.addEventListener('click', e => { e.stopPropagation(); putNotes(s.tpl, s.pages); closeNotesMenu(); showToast(TX('Loaded the notes “{1}”. Undo brings back the notes that were there.', s.name)); });
        const date = mk('span', 'notes-menu-date', s.saved ? I18N.date(new Date(s.saved)) : ''); date.dataset.notr = '';
        const del = mk('button', 'notes-menu-del', '✕'); del.type = 'button'; del.title = TX('Remove these saved notes'); del.dataset.notr = '';
        del.addEventListener('click', e => {
          e.stopPropagation();
          if (!window.confirm(TX('Remove the saved notes “{1}”? This cannot be undone.', s.name))) return;
          NOTES_SAVED = NOTES_SAVED.filter(x => x.id !== s.id); saveSavedNotes(); renderNotesMenu();
        });
        row.append(open, date, del); m.appendChild(row);
      });
      m.appendChild(mk('div', 'notes-menu-head', TX('Files')));
      item('⤓ ' + TX('Save notes to a file'), 'Save the notes on every page of this template to a file, for your records or another computer', exportNotesFile).dataset.notr = '';
      item('⤒ ' + TX('Open a notes file…'), 'Load notes saved to a file back over their template', () => document.getElementById('notes-file')?.click()).dataset.notr = '';
      m.appendChild(mk('div', 'notes-menu-head', TX('Saved copies')));
      const lab = mk('label', 'notes-menu-check'), cb = mk('input'); cb.type = 'checkbox'; cb.checked = NOTE_UI.inSaves;
      cb.addEventListener('change', () => { NOTE_UI.inSaves = cb.checked; });
      lab.append(cb, mk('span', null, TX('Include notes in saved copies (PDF, PNG, SVG, DXF)')));
      m.appendChild(lab);
      if (hasNotes(t.id)) {
        m.appendChild(mk('div', 'notes-menu-head', ''));
        item('🗑 ' + TX('Clear the notes on every page of this template'), '', () => { putNotes(t.id, {}); closeNotesMenu(); showToast('Notes cleared from every page. Undo brings them back.'); }).dataset.notr = '';
      }
    }
    function saveNotesAs() {
      commitNoteText();
      const t = currentTemplate();
      if (!hasNotes(t.id)) { showToast('There are no notes on this template to save.'); return; }
      const name = window.prompt(TX('A name for these notes:'), TX('Notes, {1}', I18N.date(new Date())));
      if (name == null) return;
      const s = { id: 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tpl: t.id, name: name.trim().slice(0, 120) || TX('Notes'), saved: Date.now(), pages: JSON.parse(JSON.stringify(NOTES[t.id])) };
      NOTES_SAVED.unshift(s);
      if (!saveSavedNotes()) { NOTES_SAVED.shift(); return; }
      renderNotesMenu();
      showToast(TX('Saved the notes as “{1}”.', s.name));
    }
    function exportNotesFile() {
      commitNoteText();
      const t = currentTemplate();
      if (!hasNotes(t.id)) { showToast('There are no notes on this template to save.'); return; }
      const data = { app: "Guy's Atelier", notes: 1, tpl: t.id, n: t.n, name: t.name, saved: new Date().toISOString(), pages: NOTES[t.id] };
      triggerBlobDownload(new Blob([JSON.stringify(data)], { type: 'application/json' }), `notes-${String(t.n).padStart(3, '0')}-${t.id}.atelier-notes.json`);
      showToast('Saved the notes to a file. Open it here with Saved notes, Open a notes file.');
    }
    function importNotesFile(text) {
      let data; try { data = JSON.parse(text); } catch (e) { data = null; }
      if (!data || data.notes !== 1 || typeof data.tpl !== 'string' || !data.pages) { showToast('This file has no Atelier notes in it.'); return; }
      const t = TEMPLATES.find(x => x.id === mergedInto(data.tpl));
      if (!t) { showToast('The template of these notes is not in this version of the atelier.'); return; }
      // notes of a sheet that was merged into this one: show the page they were drawn on
      const merged = t.id !== data.tpl;
      if (merged) state.paper.vals[t.id] = Object.assign({}, state.paper.vals[t.id], upgradeSheet(data.tpl, {}).vals);
      if (merged || state.mode !== 'paper' || state.paper.id !== t.id) openLibItem(LIB.byTpl.get(t.id).key);
      libReveal();
      putNotes(t.id, data.pages);
      NOTE_UI.open = true; NOTE_UI.show = true; syncNotesBars();
      showToast('Loaded the notes from the file. Undo brings back the notes that were there.');
    }

    /* ---------------- start ---------------- */
    function startNotes() {
      const bar = document.getElementById('notes-bar');
      if (!bar || !canvas) return;
      buildNotesBar(document, bar, 'main');
      restoreNotesBar(bar.parentElement, document, 'main');
      attachNotes(canvas, () => { const v = paperView(); return { k: v.k, ox: v.ox, oy: v.oy }; }, document);
      document.getElementById('notes-file')?.addEventListener('change', e => {
        const f = e.target.files && e.target.files[0]; e.target.value = '';
        if (!f) return;
        const rd = new FileReader(); rd.onload = () => { importNotesFile(String(rd.result || '')); closeNotesMenu(); }; rd.readAsText(f);
      });
      document.addEventListener('click', e => { const m = document.getElementById('notes-menu'); if (m && !m.classList.contains('hidden') && !m.contains(e.target)) closeNotesMenu(); });
      // Space held: move the page with the mouse while a notes tool is on. Ctrl+Z / Ctrl+Y: the notes' own undo and redo.
      const keys = doc => {
        doc.addEventListener('keydown', e => {
          if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
          if (state.mode !== 'paper' || !NOTE_UI.open) return;
          if (e.key === ' ' && NOTE_UI.tool !== 'move') { if (!NOTE_UI.space) { NOTE_UI.space = true; syncNotesBars(); } e.preventDefault(); e.stopImmediatePropagation(); return; }
          if (NOTE_UI.tool === 'move') return;
          const z = (e.ctrlKey || e.metaKey) && !e.altKey;
          if (z && (e.key === 'z' || e.key === 'Z') && !e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); notesUndo(); }
          else if (z && (e.key === 'y' || e.key === 'Y' || ((e.key === 'z' || e.key === 'Z') && e.shiftKey))) { e.preventDefault(); e.stopImmediatePropagation(); notesRedo(); }
          else if (e.key === 'Escape') { notesSetTool('move'); }
        }, true);
        doc.addEventListener('keyup', e => { if (e.key === ' ' && NOTE_UI.space) { NOTE_UI.space = false; syncNotesBars(); } }, true);
      };
      keys(document);
      NOTES_KEYS_FOR = keys;
      I18N.onChange(() => { buildNotesBar(document, bar, 'main'); if (typeof screenOpen === 'function' && screenOpen()) { const sb = SCREEN.win.document.getElementById('scr-notes'); if (sb) buildNotesBar(SCREEN.win.document, sb, 'screen'); } syncNotesBars(); });
      syncNotesBars();
    }
    let NOTES_KEYS_FOR = null;
    // the second screen gets the toolbar and the pen too (screen.js calls this when it opens)
    function notesOnSecondScreen(d, cv) {
      const box = d.createElement('div'); box.id = 'scr-notes'; box.className = 'notes-bar'; d.body.appendChild(box);
      buildNotesBar(d, box, 'screen');
      restoreNotesBar(box, d, 'screen');
      attachNotes(cv, () => SCREEN.view, d);
      if (NOTES_KEYS_FOR) NOTES_KEYS_FOR(d);
      syncNotesBars();
    }
