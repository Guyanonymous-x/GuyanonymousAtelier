// The places where the V11 tools plug in (src/js/v11-base.js): effects, pointer, settings that are not a number, links
module.exports = ({ run, need, near, print }) => {
  const draw = () => run(`(() => { const rec = new VectorRecorder(); drawScene(rec, 900, 600, { forExport: true }); return rec.ops; })()`);
  const paths = ops => ops.filter(op => op.t === 'stroke' || op.t === 'fill');
  run(`state.viewW = 900; state.viewH = 600; FX.stages.filter(s => s.id !== '_test').forEach(s => { state.fx[s.id].on = false; });
    fxStage({ id: '_test', name: 'Test', order: 1, params: [gR('move', 'Move', 0, 0, 50, 1, { tip: 'x' }), gD('list', [])], run: (ops, P) => ops.map(op => mkMoveOp(op, 1, P.move, 0)) });`);
  const first = pts => pts[0].d[0];
  for (const [name, set] of [['plate', `state.mode = 'guided'; selectPattern(0); state.currentStep = 999; state.currentStep = PATTERNS[0].steps.length - 1;`], ['islamic plate', `state.mode = 'guided'; selectPattern(PATTERNS.findIndex(p => p.islamic && !p.single)); state.currentStep = 4;`], ['generator', `state.mode = 'generators'; state.generators.activeId = 'spirals'; state.generators.stepIndex = 4;`], ['lissajous', `state.mode = 'lissajous'; state.lissajous.stepIndex = 4; state.lissajous.drift = false;`]]) {
    run(set);
    run(`state.fx._test.on = false`); const plain = paths(draw());
    run(`state.fx._test.on = true; state.fx._test.move = 0`); const same = paths(draw());
    need(`${name}: an effect that does nothing keeps every line`, plain.length === same.length, `${plain.length} and ${same.length}`);
    let worst = 0; plain.forEach((op, i) => op.d.forEach((o, j) => o.forEach((v, n) => { if (n) worst = Math.max(worst, Math.abs(v - same[i].d[j][n])); })));
    near(`${name}: and its place`, worst, 0, 1e-6);
    run(`state.fx._test.move = 10`); const moved = paths(draw());
    const scale = run(`state.mode === 'guided' ? plateView(true).scale : state.pxPerMM`);
    near(`${name}: a move of 10 mm`, first(moved)[1] - first(plain)[1], 10 * scale, 1e-6);
    const cap = run(`(() => { const c = makeCapture(); return c.box.x0 + c.box.x1; })()`), off = run(`(() => { state.fx._test.on = false; const c = makeCapture(); state.fx._test.on = true; return c.box.x0 + c.box.x1; })()`);
    near(`${name}: seen by the Make window as well`, cap - off, 20, 0.2);
  }
  // links and old files
  run(`state.mode = 'generators'; state.fx._test = { on: true, move: 7, list: [1, [2, 3]] };`);
  need('a link carries the effect', run(`(() => { const link = '#a=' + shareLink().split('#a=')[1]; state.fx._test = { on: false, move: 0, list: [] }; openLinkSettings(link); return JSON.stringify(state.fx._test); })()`) === '{"on":true,"move":7,"list":[1,[2,3]]}');
  for (const mode of ['generators', 'lissajous']) need(`a link to ${mode} carries ink, colouring and copies`, run(`(() => { const keep = [state.inkColor, state.illumination, state.tileCount]; state.mode = '${mode}'; Object.assign(state, { inkColor: '#1f4e8c', illumination: Object.keys(PALETTES)[1], tileCount: 3 }); const want = [state.inkColor, state.illumination, state.tileCount].join(), link = '#a=' + shareLink().split('#a=')[1]; Object.assign(state, { inkColor: '#241f1c', illumination: 'none', tileCount: 1 }); openLinkSettings(link); const got = [state.inkColor, state.illumination, state.tileCount].join(); [state.inkColor, state.illumination, state.tileCount] = keep; return got === want; })()`));
  need('settings from before V11 have no effects', run(`(() => { const old = settingsSnapshot(); delete old.state.fx; state.fx._test.on = true; applySettings(old); return state.fx._test.on; })()`) === false);
  need('practice mode has no effects', run(`(() => { state.fx._test.on = true; state.mode = 'practice'; const want = fxWanted(); state.mode = 'guided'; return want; })()`) === false);
  run(`FX.stages.splice(FX.stages.findIndex(s => s.id === '_test'), 1); delete state.fx._test;`);
  // the pointer: a point on the screen and back, with size and turn
  near('pointer: a turned and larger drawing', run(`(() => { state.mode = 'generators'; state.tileCount = 1; state.generators.activeId = 'spirals'; Object.assign(state.generators.ext.spirals, { _s: 120, _t: 30 }); const v = drawingView(), q = [12, -7], co = Math.cos(v.turn), si = Math.sin(v.turn), x = v.cx + v.scale * (q[0] * co - q[1] * si), y = v.cy + v.scale * (q[0] * si + q[1] * co), p = drawingPoint({ clientX: x, clientY: y }, v); Object.assign(state.generators.ext.spirals, { _s: 100, _t: 0 }); state.mode = 'guided'; return Math.hypot(p[0] - q[0], p[1] - q[1]); })()`), 0, 1e-9);
  print('v11base: effects, links and the pointer checked on a plate, a tiling, a generator and a Lissajous figure');
};
