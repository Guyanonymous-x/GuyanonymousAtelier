// V11: the effects used together. Every pair of effects on a few kinds of drawing, then all of them, one after another, on every generator.
// An effect that fails is caught by fxRender and only writes to the console: here that counts as a fault.
module.exports = ({ run, need, print }) => {
  run(`globalThis.__faults = []; globalThis.__say = console.error; console.error = (...args) => { __faults.push(args.map(part => (part && part.stack ? String(part.stack).split('\\n').slice(0, 2).join(' ') : String(part))).join(' ')); };
    state.viewW = 900; state.viewH = 600; state.tileCount = 1;
    globalThis.__set = ids => { FX.stages.forEach(stage => { state.fx[stage.id] = Object.assign({}, state.fx[stage.id], { on: ids.includes(stage.id) }); }); FX.cache.length = 0; };
    globalThis.__draw = () => { __faults.length = 0; const began = Date.now(), rec = new VectorRecorder(); drawScene(rec, 900, 600, { forExport: true });
      const inked = rec.ops.filter(op => op.t === 'stroke' || op.t === 'fill'), odd = inked.filter(op => (op.d || []).some(seg => seg.slice(1).some(num => typeof num === 'number' && !Number.isFinite(num)))).length;
      return { marks: inked.length, odd, ms: Date.now() - began, faults: __faults.slice(0, 2) }; };`);
  const effects = run('FX.stages.filter(stage => stage.id[0] !== "_").map(stage => stage.id)');
  need('the effects are there', effects.length >= 9, effects.join());
  const look = (name, set, ids) => {
    run(set); run(`__set(${JSON.stringify(ids)})`);
    let seen;
    try { seen = run('__draw()'); } catch (err) { need(`${name} with ${ids.join(' + ')}`, false, String(err).slice(0, 200)); return 0; }
    need(`${name} with ${ids.join(' + ')}`, seen.marks > 0 && !seen.odd && !seen.faults.length, `${seen.marks} marks, ${seen.odd} broken, ${seen.faults.join(' | ').slice(0, 300)}`);
    return seen.ms;
  };
  // the check itself: an effect that breaks is noticed
  run(`state.mode = 'guided'; selectPattern(0); fxStage({ id: '_broken', name: 'Broken', order: 99, params: [], run: () => { throw new Error('on purpose'); } }); state.fx._broken = { on: true }; FX.cache.length = 0;`);
  need('a broken effect is noticed', run('__draw()').faults.length === 1); run('FX.stages.splice(FX.stages.findIndex(stage => stage.id === "_broken"), 1); delete state.fx._broken;');
  const kinds = [
    ['star pattern', `state.mode = 'guided'; selectPattern(PATTERNS.findIndex(pat => pat.id === 'islamic-periodic-4.8.8')); state.currentStep = currentPattern().steps.length - 1; rebuildGeometry();`],
    ['wallpaper', `state.mode = 'generators'; state.generators.activeId = 'wallpaper'; state.generators.stepIndex = 4;`],
    ['curve', `state.mode = 'lissajous'; state.lissajous.stepIndex = 4;`]
  ];
  const slow = [];
  for (const [name, set] of kinds) {
    effects.forEach((first, num) => effects.slice(num + 1).forEach(second => { const ms = look(name, set, [first, second]); if (ms > 2500) slow.push(`${name} ${first}+${second} ${ms} ms`); }));
    const ms = look(name, set, effects); if (ms > 4000) slow.push(`${name}, all ${ms} ms`);
  }
  // each generator with two effects, another two each time, so that all of them meet many drawings
  run('GENERATORS_LIST.map(gen => gen.id)').forEach((id, num) => {
    const ids = [effects[num % effects.length], effects[(num * 3 + 4) % effects.length]].filter((one, at, all) => all.indexOf(one) === at);
    const ms = look(id, `state.mode = 'generators'; state.generators.activeId = ${JSON.stringify(id)}; state.generators.stepIndex = 4;`, ids); if (ms > 2500) slow.push(`${id} ${ids.join('+')} ${ms} ms`);
  });
  if (slow.length) print('together, slow: ' + slow.join('; '));
  // switched off again, nothing of them is left
  run(kinds[0][1]); run('__set([])'); const bare = run('__draw()').marks; run('__set(["bands"])'); run('__draw()'); run('__set([])'); need('off again: the same drawing', run('__draw()').marks === bare);
  // a file from a newer version that names a generator this one lacks
  run(`state.mode = 'generators'; state.generators.activeId = 'hankin'; __faults.length = 0;`);
  need('an unknown generator is left out', run(`(() => { const saved = { state: { mode: 'generators', generators: { activeId: 'not-made-yet', ext: { 'not-made-yet': { a: 1 } } } } }; upgradeSettings(saved); return saved.state.generators.activeId === undefined; })()`));
  run('console.error = __say;');
};
