    /**
     * V8: the second screen (Dave: "Teachers and artists often have a second screen connected to a projector that they
     * and others can see without distraction of app window itself"). The Second screen button opens the sheet, plate,
     * lesson or generator on screen in a window of its own, with nothing else in it, to drag to a projector, minimize or
     * make full screen. It follows this window live: every setting, page and answer shown here is shown there.
     * Puzzles with an on-screen player can be played in it. It works from a downloaded file too: the window is a blank
     * one that this page writes into, so it needs no server and no other file.
     */
    const SCREEN = { view: null, win: null, cv: null, dirty: true, playHere: false, light: false, size: '', hideTimer: 0 };
    function screenOpen() { return !!(SCREEN.win && !SCREEN.win.closed); }
    // the document the puzzle players draw in (tpl-puzplay.js, tpl-logic.js)
    function playDoc() { return SCREEN.playHere && screenOpen() ? SCREEN.win.document : document; }
    // called by the main loop each time it redraws
    function screenDirty() { SCREEN.dirty = true; }

    function openSecondScreen() {
      if (screenOpen()) { SCREEN.win.focus(); return; }
      const w = window.open('', 'atelier-second-screen', 'popup=yes,width=1280,height=800');
      if (!w) { showToast('The browser blocked the new window. Allow pop-ups for this page, then click Second screen again.'); return; }
      SCREEN.win = w; SCREEN.dirty = true; SCREEN.size = '';
      const d = w.document;
      d.open();
      d.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title></title></head><body></body></html>');
      d.close();
      d.title = TX("Guy's Atelier: second screen");
      d.documentElement.lang = I18N.lang || 'en';
      // the app's own styles, so the puzzle players look the same there
      document.querySelectorAll('style, link[rel="stylesheet"]').forEach(n => d.head.appendChild(d.importNode(n, true)));
      const css = d.createElement('style');
      css.textContent = `html, body { margin: 0; height: 100%; overflow: hidden; background: #120c08; }
        body.light { background: #ffffff; }
        #scr-cv { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
        #scr-bar { position: fixed; top: 10px; right: 10px; display: flex; gap: 6px; z-index: 50; transition: opacity 0.4s; }
        body.idle #scr-bar, body.idle #scr-notes { opacity: 0; pointer-events: none; }
        #scr-notes { position: fixed; top: 10px; left: 10px; z-index: 50; transition: opacity 0.4s; max-width: calc(100% - 20px); }
        body.idle { cursor: none; }
        #scr-bar button { font: 12px 'JetBrains Mono', Consolas, monospace; padding: 5px 10px; border-radius: 6px; }`;
      d.head.appendChild(css);
      const cv = d.createElement('canvas'); cv.id = 'scr-cv'; d.body.appendChild(cv); SCREEN.cv = cv;
      const bar = d.createElement('div'); bar.id = 'scr-bar'; d.body.appendChild(bar);
      const btn = (label, title, fn, id) => {
        const b = d.createElement('button'); b.type = 'button'; b.className = 'brass-btn'; b.textContent = TX(label); b.title = TX(title);
        if (id) b.id = id; b.addEventListener('click', fn); bar.appendChild(b); return b;
      };
      const fullscreen = () => { if (d.fullscreenElement) d.exitFullscreen?.(); else d.documentElement.requestFullscreen?.().catch(() => { /* refused */ }); };
      btn('Play', 'Play this puzzle here, on the second screen', () => playOnScreen(), 'scr-play');
      btn('Full screen', 'Fill the screen (F); Escape to leave', fullscreen);
      btn('Light / dark', 'A white or a dark background around the page', () => { SCREEN.light = !SCREEN.light; d.body.classList.toggle('light', SCREEN.light); SCREEN.dirty = true; });
      btn('Close', 'Close the second screen', () => w.close());
      notesOnSecondScreen(d, cv);   // V8.1: the notes toolbar, to write on the projected page
      // the buttons and the pointer fade away when the mouse is still
      const wake = () => { d.body.classList.remove('idle'); clearTimeout(SCREEN.hideTimer); SCREEN.hideTimer = w.setTimeout(() => d.body.classList.add('idle'), 2500); };
      d.addEventListener('mousemove', wake); wake();
      d.addEventListener('keydown', e => {
        if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
        if (d.getElementById('logic-play') || d.querySelector('[role="dialog"][aria-modal="true"]')) return;   // a puzzle is being played
        if (e.key === 'f' || e.key === 'F') { e.preventDefault(); fullscreen(); }
        // the arrow keys and Page Up / Down turn the pages of a template with several (here and in the main window)
        const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
        if (step && state.mode === 'paper') {
          const tpl = currentTemplate(), n = pageCount(tpl, getPaperParams(tpl));
          const i = Math.max(0, Math.min(n - 1, state.paper.pageIdx + step));
          if (i !== state.paper.pageIdx) { state.paper.pageIdx = i; updateHUD(); requestRedraw(); }
          e.preventDefault();
        }
      });
      w.addEventListener('resize', () => { SCREEN.dirty = true; });
      w.addEventListener('pagehide', () => { SCREEN.win = null; SCREEN.cv = null; syncScreenButton(); });
      syncScreenButton();
      const tick = () => { if (!screenOpen() || SCREEN.win !== w) return; drawSecondScreen(); w.requestAnimationFrame(tick); };
      w.requestAnimationFrame(tick);
    }

    function syncScreenButton() {
      const b = document.getElementById('screen-btn'); if (!b) return;
      b.classList.toggle('active', screenOpen());
      b.setAttribute('aria-pressed', screenOpen() ? 'true' : 'false');
    }

    function playOnScreen() {
      if (state.mode !== 'paper') return;
      const tpl = currentTemplate();
      if (typeof tpl.play !== 'function') return;
      SCREEN.playHere = true;
      try { tpl.play(getPaperParams(tpl)); } catch (e) { console.error(e); } finally { SCREEN.playHere = false; }
    }

    // draws what the main window shows, at the second screen's own size and sharpness
    function drawSecondScreen() {
      const w = SCREEN.win, cv = SCREEN.cv;
      if (!w || !cv) return;
      const dpr = w.devicePixelRatio || 1, W = w.innerWidth, H = w.innerHeight;
      const size = `${W}x${H}x${dpr}`;
      if (size !== SCREEN.size) { cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr)); SCREEN.size = size; SCREEN.dirty = true; }
      const pb = w.document.getElementById('scr-play');
      if (pb) pb.style.display = state.mode === 'paper' && typeof currentTemplate().play === 'function' ? '' : 'none';
      if (!SCREEN.dirty && !(state.isPlaying || (state.mode === 'lissajous' && state.lissajous.drift))) return;
      SCREEN.dirty = false;
      const c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = SCREEN.light ? '#ffffff' : '#120c08';
      c.fillRect(0, 0, W, H);
      try {
        if (state.mode === 'paper') {
          // the page as large as it fits, zoomed and moved as in the main window
          const tpl = currentTemplate(), P = getPaperParams(tpl), [PW, PH] = pageDims(P), pad = 16;
          const fit = Math.max(0.05, Math.min((W - pad * 2) / PW, (H - pad * 2) / PH));
          const main = paperView(), r = fit / main.fit, k = fit * state.paper.zoom;
          const ox = (W - PW * k) / 2 + state.paper.panX * r, oy = (H - PH * k) / 2 + state.paper.panY * r;
          c.save();
          if (!SCREEN.light) { c.fillStyle = 'rgba(0, 0, 0, 0.45)'; c.fillRect(ox + 5, oy + 6, PW * k, PH * k); }
          c.translate(ox, oy); c.scale(k, k);
          c.beginPath(); c.rect(0, 0, PW, PH); c.clip();
          c.fillStyle = '#ffffff'; c.fillRect(0, 0, PW, PH);
          const n = pageCount(tpl, P);
          drawPaperPage(c, tpl, P, Math.min(state.paper.pageIdx, n - 1), { screen: true, k });
          drawPageNotes(c, tpl.id, Math.min(state.paper.pageIdx, n - 1));
          SCREEN.view = { k, ox, oy };   // where the page is, for drawing notes here
          c.restore();
          if (SCREEN.light) { c.strokeStyle = 'rgba(0, 0, 0, 0.25)'; c.lineWidth = 1; c.strokeRect(ox, oy, PW * k, PH * k); }
        } else {
          // the plate, lesson or generator, drawn again at the second screen's size (the main window's view is put back after)
          const keep = { viewW: state.viewW, viewH: state.viewH, pxPerMM: state.pxPerMM, plateZoom: state.plateZoom, platePanX: state.platePanX, platePanY: state.platePanY };
          try {
            state.viewW = W; state.viewH = H; state.pxPerMM = Math.max(1.8, Math.min(W, H - 60) / 150);
            const plate = state.mode === 'guided' || state.mode === 'practice';
            if (plate) {
              // the whole plate, as large as it fits
              state.plateZoom = 1; state.platePanX = 0; state.platePanY = 0;
              const e = plateExtent();
              if (e) {
                const base = plateView().scale, c0x = W / 2, c0y = Math.max(70, (H - 54) / 2), pad = 1.16, m = 24;
                const z = Math.max(0.1, Math.min(10, Math.min((W - 2 * m) / ((e.x1 - e.x0) * pad * base), (H - 2 * m) / ((e.y1 - e.y0) * pad * base))));
                state.plateZoom = z;
                state.platePanX = W / 2 - c0x - (e.x0 + e.x1) / 2 * base * z;
                state.platePanY = H / 2 - c0y - (e.y0 + e.y1) / 2 * base * z;
              }
            }
            c.fillStyle = SCREEN.light ? '#ffffff' : PARCHMENT; c.fillRect(0, 0, W, H);
            drawScene(c, W, H, { screen2: true });
          } finally { Object.assign(state, keep); }
        }
      } catch (e) { console.error('Second screen', e); }
    }
    window.addEventListener('pagehide', () => { if (screenOpen()) SCREEN.win.close(); });
