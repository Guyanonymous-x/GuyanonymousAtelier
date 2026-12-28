// node tools/make-thumbs.js <page> [--only=<key>,<key>…] [--missing]
// A small picture of the first page of every template, plate, lesson and maker, for the cards of the library: src/thumbs/<key>.webp (the build puts them into the app).
// Dave, 28 December 2026: "add a thumbnail of each template to the menus", "when I see a graph paper type I see a thumbnail of that graph paper type".
// Run it on a page made with tools/build.py after a template was added or its first page changed. It needs Microsoft Edge.
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const nap = ms => new Promise(done => setTimeout(done, ms)), page = process.argv[2], out = path.join(__dirname, '..', 'src', 'thumbs'), PARTS = 3;
const only = (process.argv.find(word => word.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean), missing = process.argv.includes('--missing');
const DRAW = `window.makeThumb = async key => {
  const it = LIB.byKey.get(key), WIDE = 160, TALL = 208, small = document.createElement('canvas');
  const save = () => small.toDataURL('image/webp', 0.62);
  if (it.type === 'sheet') {
    const tpl = it.src, P = templateDefaults(tpl), [W, H] = pageDims(P), fine = /^(Square, dot|Isometric)/.test(it.group.name) && it.key !== '12';
    // fine paper: a part of the page, so that its lines can be told apart
    const part = fine ? Math.min(1, 95 / W) : 1, k = Math.min(WIDE / (W * part), TALL / (H * part)); small.width = Math.round(W * part * k); small.height = Math.round(H * part * k);
    const big = document.createElement('canvas'), twice = 2; big.width = small.width * twice; big.height = small.height * twice; const pen = big.getContext('2d');
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, big.width, big.height); pen.save(); pen.scale(k * twice, k * twice); if (fine) pen.translate(-W * (1 - part) / 2, -H * (1 - part) / 2); drawPaperPage(pen, tpl, P, 0, { k: k * twice, screen: true }); pen.restore();
    const ink = small.getContext('2d'); ink.imageSmoothingQuality = 'high'; ink.drawImage(big, 0, 0, small.width, small.height);
    // pale lines are laid over themselves until they can be seen at this size
    const pale = () => { const dots = ink.getImageData(0, 0, small.width, small.height).data, dark = []; for (let at = 0; at < dots.length; at += 4) dark.push(255 - (dots[at] + dots[at + 1] + dots[at + 2]) / 3); dark.sort((one, two) => two - one); return dark[Math.floor(dark.length * 0.03)] < 95; };
    for (let turn = 0; turn < 3 && pale(); turn++) { const copy = document.createElement('canvas'); copy.width = small.width; copy.height = small.height; copy.getContext('2d').drawImage(small, 0, 0); ink.globalCompositeOperation = 'multiply'; ink.drawImage(copy, 0, 0); ink.globalCompositeOperation = 'source-over'; }
    return save();
  }
  openLibItem(key); await new Promise(done => setTimeout(done, 60));
  if (it.type === 'plate') { const steps = currentPattern().steps.length; state.currentStep = steps - 1; state.stepProgress = 1; }
  state.zoom = 1; const wide = state.viewW, tall = state.viewH, big = document.createElement('canvas'); big.width = wide; big.height = tall; const pen = big.getContext('2d', { willReadFrequently: true }); pen.fillStyle = '#fff'; pen.fillRect(0, 0, wide, tall);
  drawScene(pen, wide, tall, { forExport: true }); await new Promise(done => setTimeout(done, 40)); drawScene(pen, wide, tall, { forExport: true });
  const dots = pen.getImageData(0, 0, wide, tall).data; let left = wide, right = 0, top = tall, low = 0;
  for (let y = 0; y < tall; y += 2) for (let x = 0; x < wide; x += 2) { const at = (y * wide + x) * 4; if (dots[at] < 235 || dots[at + 1] < 235 || dots[at + 2] < 235) { if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > low) low = y; } }
  if (right <= left || low <= top) return ''; const side = Math.max(right - left, low - top) * 1.06, midX = (left + right) / 2, midY = (top + low) / 2; small.width = small.height = WIDE;
  const ink = small.getContext('2d'); ink.fillStyle = '#fff'; ink.fillRect(0, 0, WIDE, WIDE); ink.imageSmoothingQuality = 'high'; ink.drawImage(big, midX - side / 2, midY - side / 2, side, side, 0, 0, WIDE, WIDE); return save();
};`;
async function part(which) {
  const port = 21000 + (process.pid * 7 + which * 131) % 20000, profile = fs.mkdtempSync(path.join(os.tmpdir(), 'atelier-thumbs-')), faults = [];
  const child = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--window-size=1100,1100', '--remote-debugging-port=' + port, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  let socket, made = 0, bytes = 0, pages = {};
  try {
    let list; for (let turn = 0; turn < 80 && !list; turn++) { await nap(300); try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch (fault) { /* not up yet */ } }
    socket = new WebSocket(list.find(one => one.type === 'page').webSocketDebuggerUrl); await new Promise(done => { socket.onopen = done; });
    let count = 0; const wait = new Map(), send = (method, params) => new Promise(done => { wait.set(++count, done); socket.send(JSON.stringify({ id: count, method, params: params || {} })); });
    socket.onmessage = event => { const got = JSON.parse(event.data); if (got.id) { wait.get(got.id)(got.result || got.error); wait.delete(got.id); } };
    const run = async code => { const got = await send('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true }); if (got.exceptionDetails) throw new Error(got.exceptionDetails.exception.description.slice(0, 200)); return got.result.value; };
    await send('Page.enable'); await send('Page.navigate', { url: 'file:///' + encodeURI(path.resolve(page).replace(/\\/g, '/')) + '?lang=en' });
    for (let turn = 0; turn < 120; turn++) { await nap(300); try { if (await run(`return typeof LIB !== 'undefined' && document.readyState === 'complete' && state.viewW > 100;`)) break; } catch (fault) { /* loading */ } }
    await run(DRAW + `document.querySelectorAll('#notice, #notice-store').forEach(box => box.remove());`);
    const keys = (await run('return LIB.items.map(it => it.key);')).filter(key => (!only.length || only.includes(key)) && !(missing && fs.existsSync(path.join(out, key + '.webp')))).filter((key, at) => at % PARTS === which);
    pages = await run(`const out = {}; for (const it of LIB.items) if (it.type === 'sheet' && ${JSON.stringify(keys)}.includes(it.key)) { try { out[it.key] = pageCount(it.src, templateDefaults(it.src)); } catch (fault) { out[it.key] = 1; } } return out;`);
    for (const key of keys) {
      try { const url = await run(`return makeThumb(${JSON.stringify(key)});`); if (!url) { faults.push(key + ': an empty picture'); continue; } const data = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(out, key + '.webp'), data); made++; bytes += data.length; } catch (fault) { faults.push(key + ': ' + fault.message); }
    }
    await Promise.race([send('Browser.close'), nap(1500)]);
  } finally { child.kill(); await nap(600); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (fault) { /* the browser is still closing */ } }
  return { made, bytes, faults, pages };
}
fs.mkdirSync(out, { recursive: true });
Promise.all(Array.from({ length: PARTS }, (_, which) => part(which))).then(done => {
  const list = path.join(out, 'pages.json'), had = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, 'utf8')) : {}, all = Object.assign(had, ...done.map(one => one.pages)); fs.writeFileSync(list, JSON.stringify(Object.fromEntries(Object.entries(all).sort((one, two) => one[0] - two[0])), null, 0).replace(/,/g, ',\n') + '\n');
  const faults = done.flatMap(one => one.faults); console.log(`${done.reduce((sum, one) => sum + one.made, 0)} pictures, ${Math.round(done.reduce((sum, one) => sum + one.bytes, 0) / 1024)} KB, ${faults.length} faults`); faults.slice(0, 20).forEach(line => console.log(line)); if (faults.length) process.exitCode = 1;
}).catch(fault => { console.error(fault); process.exit(1); });
