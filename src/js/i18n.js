    /**
     * ============================================================================
     * LANGUAGES (v5.0): English, Quebec French, Latin American Spanish
     * Every piece of text the app shows goes through T(). The tables (I18N_DATA,
     * written by tools/build.py from src/i18n/fr.json and es.json) map the
     * English text to its translation. T() looks a string up whole; failing that
     * it tries the same string with its numbers taken out ("Row {1}"), then the
     * patterns made from template strings ("Lay the ruler on {1} and {2}"), then
     * the string split at a few separators (": ", " • ", sentences). Numbers,
     * times and dates are written the local way (3,5 and 1 000; 15 h 30).
     * Text is translated where it is drawn (the pen, the canvas, the vector
     * recorder) and where it is shown (the page's text and tooltips), so the
     * drawing code keeps its English strings.
     * ============================================================================
     */
    const I18N = (() => {
      const DATA = (typeof I18N_DATA !== 'undefined' && I18N_DATA) || {};
      // the menu: English in three spellings (one language for the code: cur is 'en'), Quebec French, Latin American Spanish
      const LANGS = [['en', 'English (Canada)'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['fr', 'Français (Québec)'], ['es', 'Español (Latinoamérica)']];
      const SPELLING = { en: 'ca', 'en-US': 'us', 'en-GB': 'uk' };
      const NAMES = { en: { en: 'English', fr: 'French', es: 'Spanish' }, fr: { en: 'anglais', fr: 'français', es: 'espagnol' }, es: { en: 'inglés', fr: 'francés', es: 'español' } };
      const NBSP = ' ';
      let ui = 'en';     // the language chosen in the menu (its English base: en, fr or es)
      let menu = 'en';   // the menu's own value (en, en-US, en-GB, fr, es)
      let cur = 'en';    // the language in force now (a language-specific template sets its own while it draws)
      let track = null; const overs = new Set();  // the self-test collects the strings it could not translate here
      const memo = { fr: new Map(), es: new Map() };
      const outs = { en: new Set(), fr: new Set(), es: new Set() };  // text already in the language (T's results, wrapped lines): left as it is
      let ownNumbers = null; const memoOwn = { fr: new Map(), es: new Map() };  // a sheet that writes its own numbers says here how the rest are written
      let raw = 0;       // while above 0, T leaves text alone (code measuring text that is already translated)
      const rev = {};    // translation -> English, per language
      const pats = {};   // compiled patterns, per language
      function table(l) { return DATA[l] || {}; }
      function reverse(l) {
        if (!rev[l]) { const m = new Map(), t = table(l); for (const k in t) if (!m.has(t[k])) m.set(t[k], k); rev[l] = m; }
        return rev[l];
      }
      // English text that a translation came from, in any language (for text already translated once)
      function english(s) {
        for (const l of ['fr', 'es']) { const k = reverse(l).get(s); if (k != null) return k; }
        return null;
      }
      const NUM = /(^|[^\w., ])(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?![\w]|\.\d)/g;
      function localNum(s, l) {
        if (l === 'en' || !/\d/.test(s)) return s;
        // 3:30 PM -> 15 h 30 (Quebec) or 3:30 p. m. (Latin America)
        s = s.replace(/\b(\d{1,2}):(\d{2})\s?(AM|PM|a\.m\.|p\.m\.)/gi, (m, h, mi, ap) => {
          let H = +h % 12; const pm = /^p/i.test(ap); if (pm) H += 12;
          return l === 'fr' ? `${H}${NBSP}h${NBSP}${mi}` : `${h}:${mi}${NBSP}${pm ? 'p.' : 'a.'}${NBSP}m.`;
        });
        if (ownNumbers) return ownNumbers(s, l);
        if (l === 'es') return s; // V11.5: Latin American Spanish writes 3.5 and 1,234 on every sheet, as in Mexico
        return s.replace(NUM, (m, pre, int, dec) => {
          const i2 = int.includes(',') ? int.replace(/,/g, NBSP) : (int.length > 4 && !dec ? int : int);
          return pre + i2 + (dec ? ',' + dec.slice(1) : '');
        });
      }
      // A translation keeps the numbers its translator wrote (1,618 for 1.618, never 1 618). Only a number left as the English has it is turned.
      const TOKEN = /\d+(?:[.,]\d+)+/g;
      function fromTable(s, l) {
        const v = table(l)[s]; if (!/\d[.,]\d/.test(v) || l === 'es') return v; const there = new Set(s.match(TOKEN) || []);
        return v.replace(TOKEN, (m, at) => (!/\barticle $/.test(v.slice(0, at)) && there.has(m) && (/^\d+\.\d+$/.test(m) || /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(m)) ? localNum(m, l) : m));
      }
      function fill(tr, args, l) {
        return tr.replace(/\{(\d+)\}/g, (m, i) => { const a = args[+i - 1]; return a == null ? '' : (typeof a === 'number' ? localNum(String(a), l) : look(String(a), l, 1).s); });
      }
      function compile(l) {
        if (pats[l]) return pats[l];
        const list = [], t = table(l);
        for (const k in t) {
          if (!/\{\d+\}/.test(k)) continue;
          const lits = k.split(/\{\d+\}/);
          const litLen = lits.join('').replace(/[^A-Za-z]/g, '').length;
          if (litLen < 3) continue;
          const order = (k.match(/\{\d+\}/g) || []).map(x => +x.slice(1, -1));
          // a placeholder straight after a letter (turn{5}, cop{3}) carries an English plural ending
          const suffix = new Set(); k.replace(/([A-Za-z])\{(\d+)\}/g, (m, a, n) => { suffix.add(+n); return m; });
          const src = lits.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)');
          list.push({ re: new RegExp('^' + src + '$', 's'), key: k, order, suffix, lit: lits.reduce((a, b) => (b.length > a.length ? b : a), ''), score: litLen });
        }
        list.sort((a, b) => b.score - a.score);
        return (pats[l] = list);
      }
      const UNITS = /\b(mm|cm|km|in|ft|yd|pt|px|kg|ml|cl|mi)\b/g;
      const ups = {};
      // the table's keys by their capitals, the first one kept
      function upper(l) { if (!ups[l]) { const m = new Map(), t = table(l); for (const k in t) { const u = k.toUpperCase(); if (!m.has(u)) m.set(u, k); } ups[l] = m; } return ups[l]; }
      // look up one string; returns {s, hit}
      function look(s, l, depth) {
        const t = table(l);
        if (t[s] != null) return { s: fromTable(s, l), hit: true };
        const core = s.trim();
        if (!core || !/[A-Za-z]{2}/.test(core)) return { s: localNum(s, l), hit: true };
        if (core !== s) { const r = look(core, l, depth); return { s: s.slice(0, s.indexOf(core)) + r.s + s.slice(s.indexOf(core) + core.length), hit: r.hit }; }
        if (reverse(l).has(s) || !ownNumbers && outs[l].has(s) || kept.has(s) || keptEn.has(s)) return { s, hit: true };
        if (/^([A-Z])([a-z])$/.test(s) && s[0].toLowerCase() === s[1]) return { s, hit: true }; // a letter pair on an alphabet strip ("Aa")
        const bm = /^(•\s+)(.+)$/s.exec(s); // a bullet in front
        if (bm) { const r = look(bm[2], l, depth + 1); return { s: bm[1] + r.s, hit: r.hit }; }
        // only numbers and units ("25 mm", "1/4 in = 1 ft"): Quebec French writes po and pi for inches and feet
        if (!/[A-Za-z]{2}/.test(s.replace(UNITS, ''))) return { s: localNum(l === 'fr' ? s.replace(/\bin\b/g, 'po').replace(/\bft\b/g, 'pi') : s, l), hit: true };
        // capitals made by the code ("NAME" from "Name"): look up the source and put the translation in capitals
        if (/[A-Z]{2}/.test(s) && s === s.toUpperCase()) {
          const nums = []; const k = s.replace(/\d+(?:[.,]\d+)*/g, m => { nums.push(m); return '{' + nums.length + '}'; });
          const src = upper(l).get(k);
          if (src != null && src !== k) { const r = look(src.replace(/\{(\d+)\}/g, (m, i) => nums[+i - 1] || ''), l, depth + 1); if (r.hit) return { s: r.s.toLocaleUpperCase(l), hit: true }; }
        }
        // numbers taken out
        if (/\d/.test(s)) {
          const nums = [];
          const k = s.replace(/\d+(?:[.,]\d+)*/g, m => { nums.push(m); return '{' + nums.length + '}'; });
          if (t[k] != null) return { s: t[k].replace(/\{(\d+)\}/g, (m, i) => localNum(nums[+i - 1] || '', l)), hit: true };
        }
        // a label with a colon after it ("Teacher:"); French puts a space before the colon
        const tc = /^(.*[A-Za-zÀ-ÿ].*?)\s*:$/s.exec(s);
        if (tc && depth <= 3) { const r = look(tc[1], l, depth + 1); if (r.hit) return { s: r.s + (l === 'fr' ? NBSP + ':' : ':'), hit: true }; }
        // a label with a number after it ("January 2027", "Scale 1 : 50", "Event 3"), or a size ("Letter 8.5 × 11 in")
        const tn = /^(.*[A-Za-z].*?)(\s+[\d.,:/ ×]*\d)(\s*(?:mm|cm|in|ft|pt))?$/.exec(s);
        if (tn && depth <= 3) { const r = look(tn[1], l, depth + 1); if (r.hit) return { s: r.s + (tn[3] ? ' ' + look((tn[2] + tn[3]).trim(), l, depth + 1).s : localNum(tn[2], l)), hit: true }; }
        if (depth > 3) return { s: localNum(s, l), hit: false };
        // patterns from template strings
        for (const p of compile(l)) {
          if (!s.includes(p.lit)) continue;
          const m = p.re.exec(s);
          if (!m) continue;
          const args = []; p.order.forEach((n, i) => { args[n - 1] = m[i + 1]; });
          return { s: t[p.key].replace(/\{(\d+)\}/g, (x, i) => { const a = args[+i - 1]; if (a == null) return ''; if (p.suffix.has(+i) && /^(|s|es|y|ies)$/.test(a)) return a === '' || a === 'y' ? '' : 's'; return look(a, l, depth + 1).s; }), hit: true };
        }
        // split at separators
        for (const sep of ['\n', '  •  ', ' • ', ' — ', ' – ', ' · ', ': ', '. ', '; ', ' (', ', ']) {
          if (!s.includes(sep)) continue;
          let parts = s.split(sep);
          if (sep === '. ') parts = parts.map((x, i) => (i < parts.length - 1 ? x + '.' : x));
          if (sep === ' (') { if (!/\)$/.test(s) || parts.length !== 2) continue; parts = [parts[0], '(' + parts[1]]; }
          let ok = 0, n = 0;
          const out = parts.map(x => { if (!/[A-Za-z]{2}/.test(x)) return localNum(x, l); n++; let y = x, wrap = ''; if (sep === ' (' && /^\(.*\)$/.test(x)) { y = x.slice(1, -1); wrap = '()'; } const r = look(y, l, depth + 1); if (r.hit) ok++; return wrap ? '(' + r.s + ')' : r.s; });
          if (ok && ok === n) {
            if (sep === '. ') return { s: out.map(x => x.replace(/\.$/, '')).join('. ').replace(/([^.])$/, '$1') + (s.endsWith('.') && !out[out.length - 1].endsWith('.') ? '.' : ''), hit: true };
            const j = sep === ': ' && l === 'fr' ? NBSP + ': ' : (sep === ' (' ? ' ' : sep);
            return { s: out.join(j), hit: true };
          }
        }
        return { s: localNum(s, l), hit: false };
      }
      /* ---------- English spelling: Canada (the default), the US and the UK ----------
       * The app's English is written once. Each spelling turns its words into that country's forms, word by word:
       * Canada and the US write -ize, the UK -ise; the US drops the u of colour and writes center, gray, practice, check(er),
       * labeled; Canada and the US say math and counterclockwise, the UK maths and anticlockwise. Text typed by the user,
       * names, map names, the historical word lists and the words of licence notices are never respelled. */
      let sp = 'ca';
      const SP_KEEP = /^(spectre|spectres)$/;                          // the Spectre tile is a name
      const SP_PHRASES = ['Open Government Licence', 'Parent Training and Information Center'];                   // printed word for word
      const OUR = /(col|neighb|harb|behavi|fav|flav|hon|lab|hum|rum|vap|od|arm|parl|sav|vig|endeav|splend|clam|rig|ard|ferv)our/;
      const RE_ER = /(cent|met|lit|mit|theat|fib|calib|somb|lust|sab|meag)re(s|d|ing|line|lines)?$/;
      const LL = /^(travel|label|model|cancel|level|fuel|signal|total|channel|tunnel|petal|spiral|panel|pencil|jewel|dial|funnel|quarrel|counsel|marshal|shovel|tassel|bevel|chisel|enamel|equal|marvel|parcel|pedal|rival|stencil|swivel|towel|tinsel|duel|barrel|grovel|initial|kernel|refuel|remodel|relabel)l(ed|ing|er|ers|or|ors)$/;
      const IZE = /^(organ|ideal|normal|styl|summar|real|recogn|custom|minim|maxim|optim|symmetr|categor|emphas|special|standard|visual|memor|apolog|author|critic|final|general|harmon|initial|personal|priorit|random|util|equal|central|modern|polar|motor|digit|capital|character|stabil|synchron|vocal|fertil|civil|mobil|neutral|natural|global|local|serial|patron|sympath)i[sz](e|es|ed|ing|er|ers|ation|ations|able)$/;
      const SP_US = {
        centring: 'centering', practise: 'practice', practises: 'practices', practised: 'practiced', practising: 'practicing', grey: 'gray', greys: 'grays', greyed: 'grayed',
        greying: 'graying', greyish: 'grayish', greyscale: 'grayscale', greyness: 'grayness', catalogue: 'catalog', catalogues: 'catalogs', analogue: 'analog',
        cheque: 'check', cheques: 'checks', chequer: 'checker', chequers: 'checkers', chequered: 'checkered', chequerboard: 'checkerboard',
        chequerboards: 'checkerboards', licence: 'license', licences: 'licenses', defence: 'defense', offence: 'offense', pretence: 'pretense',
        jewellery: 'jewelry', woollen: 'woolen', woollens: 'woolens', skilful: 'skillful', wilful: 'willful', fulfil: 'fulfill', fulfilment: 'fulfillment',
        enrol: 'enroll', enrolment: 'enrollment', instalment: 'installment', mould: 'mold', moulds: 'molds', moulded: 'molded', moulding: 'molding',
        mouldings: 'moldings', smoulder: 'smolder', plough: 'plow', ploughs: 'plows', ploughed: 'plowed', aluminium: 'aluminum', tyre: 'tire', tyres: 'tires',
        kerb: 'curb', kerbs: 'curbs', draught: 'draft', draughtsman: 'draftsman', ageing: 'aging', sceptic: 'skeptic', sceptical: 'skeptical',
        pyjamas: 'pajamas', moustache: 'mustache', cosy: 'cozy', manoeuvre: 'maneuver', manoeuvres: 'maneuvers', axe: 'ax',
        maths: 'math', anticlockwise: 'counterclockwise', analyse: 'analyze', analysed: 'analyzed', analyses: 'analyzes', analysing: 'analyzing',
        paralyse: 'paralyze', catalyse: 'catalyze',
      };
      const SP_CA = {
        maths: 'math', anticlockwise: 'counterclockwise', analyse: 'analyze', analysed: 'analyzed', analysing: 'analyzing', paralyse: 'paralyze',
        catalyse: 'catalyze', center: 'centre', centers: 'centres', centered: 'centred', centering: 'centring', centerline: 'centreline',
        catalog: 'catalogue', catalogs: 'catalogues', gray: 'grey', grays: 'greys', grayscale: 'greyscale', favorite: 'favourite', favorites: 'favourites',
        behavior: 'behaviour', behaviors: 'behaviours', color: 'colour', colors: 'colours', colored: 'coloured', coloring: 'colouring', neighbor: 'neighbour',
        neighbors: 'neighbours', neighboring: 'neighbouring', labeled: 'labelled', labeling: 'labelling', aluminium: 'aluminum',
      };
      const SP_UK = {
        math: 'maths', counterclockwise: 'anticlockwise', analyze: 'analyse', analyzed: 'analysed', analyzing: 'analysing', paralyze: 'paralyse',
        catalyze: 'catalyse', center: 'centre', centers: 'centres', centered: 'centred', centering: 'centring', centerline: 'centreline',
        catalog: 'catalogue', catalogs: 'catalogues', gray: 'grey', grays: 'greys', grayscale: 'greyscale', favorite: 'favourite', favorites: 'favourites',
        behavior: 'behaviour', behaviors: 'behaviours', color: 'colour', colors: 'colours', colored: 'coloured', coloring: 'colouring', neighbor: 'neighbour',
        neighbors: 'neighbours', neighboring: 'neighbouring', labeled: 'labelled', labeling: 'labelling', aluminum: 'aluminium', tire: 'tyre', tires: 'tyres',
      };
      function spWord(w, v) {
        const lo = w.toLowerCase();
        if (SP_KEEP.test(lo)) return w;
        let r = (v === 'us' ? SP_US : v === 'uk' ? SP_UK : SP_CA)[lo];
        if (r == null) {
          r = lo;
          // -ise / -ize (organise, organiser, organisation)
          const z = IZE.exec(lo); if (z) r = z[1] + 'i' + (v === 'uk' ? 's' : 'z') + z[2];
          if (v === 'us') {
            r = r.replace(OUR, '$1or');
            const e = RE_ER.exec(r); if (e) r = r.slice(0, e.index) + e[1] + 'er' + (e[2] === 'd' ? 'ed' : e[2] === 'ing' ? 'ing' : e[2] || '');
            const l = LL.exec(r); if (l) r = l[1] + l[2];
          }
          if (r === lo) return w;
        }
        if (w.length > 1 && w === w.toUpperCase()) return r.toUpperCase();
        if (w[0] !== lo[0]) return r[0].toUpperCase() + r.slice(1);
        return r;
      }
      const spMemo = { ca: new Map(), us: new Map(), uk: new Map() };
      let spTyped = null;   // while a page draws: the words the user typed there, left as they are
      function spell(s) {
        if (raw || !s || !/[A-Za-z]{3}/.test(s) || outs.en.has(s) || kept.has(s) || isKnown(s)) return s;
        const mm = spMemo[sp]; let r = spTyped ? undefined : mm.get(s);
        if (r === undefined) {
          let t = s; const held = [];
          SP_PHRASES.forEach(p => { if (t.includes(p)) t = t.split(p).join('\u0001' + (held.push(p) - 1) + '\u0002'); });
          t = t.replace(/(?<![#.\/\w\u0001])[A-Za-z]+(?![\w\/\u0002])/g, w => (spTyped && spTyped.has(w) ? w : spWord(w, sp)));
          r = held.length ? t.replace(/\u0001(\d+)\u0002/g, (m, i) => held[+i]) : t;
          if (!spTyped) { if (mm.size > 30000) { mm.clear(); outs.en.clear(); } mm.set(s, r); }
        }
        if (r !== s) outs.en.add(r);
        return r;
      }
      // the words of text the user typed (a page's own text settings): not respelled while that page draws
      function typedWords(list, fn) {
        if (cur !== 'en' || !list.length) return fn();
        const keepW = spTyped; spTyped = new Set(keepW || []);
        list.forEach(x => String(x).replace(/[A-Za-z]+/g, w => { spTyped.add(w); return w; }));
        try { return fn(); } finally { spTyped = keepW; }
      }
      // T('text') translates; T('Row {1} of {2}', a, b) translates the pattern and fills it in
      function T(s, ...args) {
        if (s == null) return s;
        s = String(s);
        const l = cur;
        if (l === 'en') { const p = args.length ? spell(s) : englishName(s) || spell(s); return args.length ? p.replace(/\{(\d+)\}/g, (m, i) => (args[+i - 1] == null ? '' : String(args[+i - 1]))) : p; }
        if (raw) return args.length ? s.replace(/\{(\d+)\}/g, (m, i) => (args[+i - 1] == null ? '' : String(args[+i - 1]))) : s;
        if (args.length) { const t = table(l); const r = fill(t[s] != null ? t[s] : s, args, l); if (!ownNumbers) outs[l].add(r); return r; }
        if (ownNumbers ? table(l)[s] == null && (kept.has(s) || keptEn.has(s)) : outs[l].has(s) || kept.has(s) || keptEn.has(s)) return s; // a sheet with its own numbers keeps its own list of what it has translated
        const mm = (ownNumbers ? memoOwn : memo)[l];
        let r = mm.get(s);
        if (r === undefined) {
          const o = look(s, l, 0);
          if (!o.hit && track && /[A-Za-z]{2}/.test(s) && !isKnown(s)) track.add(s);
          r = o.s;
          if (mm.size > 120000) { mm.clear(); outs[l].clear(); } // more than one run through the whole library
          mm.set(s, r);
          if (!ownNumbers) outs[l].add(r);
        }
        return r;
      }
      // text that is never translated: the word lists and other contents of the French and Spanish templates
      const kept = new Set();
      // keep(x): never translate x; keep(x, true): never translate it, but respell it in the English spelling chosen (an English name)
      const keptEn = new Set();
      function keep(x, en) { if (typeof x === 'string') (en ? keptEn : kept).add(x); else if (Array.isArray(x)) x.forEach(y => keep(y, en)); return x; }
      // ordinal words for text built in the language in force ("every fifth point": chaque cinquième point, cada quinto punto)
      const ORD = {
        fr: k => (k === 1 ? 'premier' : ({ 2: 'deuxième', 3: 'troisième', 4: 'quatrième', 5: 'cinquième', 6: 'sixième', 7: 'septième', 8: 'huitième', 9: 'neuvième', 10: 'dixième' })[k] || `${k}e`),
        es: k => ({ 1: 'primer', 2: 'segundo', 3: 'tercer', 4: 'cuarto', 5: 'quinto', 6: 'sexto', 7: 'séptimo', 8: 'octavo', 9: 'noveno', 10: 'décimo' })[k] || `${k}.º`,
      };
      function ordinal(k, en) { return cur === 'en' || !ORD[cur] ? en(k) : mark(ORD[cur](k)); }
      // runs fn with T switched off (for measuring and splitting text that is already translated)
      // the first text of a box the user types in: a sheet reads its numbers (Lesson: *1.6), so they stay as they are typed
      function asTyped(s) { const v = cur !== 'en' && !raw ? table(cur)[s] : null; return v == null ? T(s) : mark(v); }
      function withNumbers(how, fn) { const was = ownNumbers; ownNumbers = how; try { return fn(); } finally { ownNumbers = was; } }
      function rawRun(fn) { raw++; try { return fn(); } finally { raw--; } }
      // marks text (a string, or an array of strings) as already in the language in force
      function mark(x) {
        if (x == null) return x;
        if (typeof x === 'string') outs[cur].add(x);
        else if (Array.isArray(x)) x.forEach(mark);
        return x;
      }
      // A text-wrapping helper that splits English into lines: translate the text first, then wrap the translation
      // (argument number idx is the text)
      function wrapper(fn, idx) {
        return function (...a) {
          if (raw || a[idx] == null) return fn.apply(this, a);
          a[idx] = T(String(a[idx]));
          return mark(rawRun(() => fn.apply(this, a)));
        };
      }
      // Names from map data (MAP_NAMES, by tools/mapdata/make_mapnames.py): added where the tables have none; a map name
      // with no translation of its own is left as it is without counting as missing (known() lists them all)
      let knownFn = null, knownSet = null, enFn = null, enNames = null;
      // the English name of a place whose name in the map data is French or another language ("Lac Saint-Jean": Lake Saint-Jean); text the user typed stays as typed
      function englishName(s) {
        if (enFn) { enNames = enFn(); enFn = null; }
        const n = enNames && !raw ? enNames.get(s) : null;
        return n && !kept.has(s) && !(spTyped && (s.match(/[A-Za-z]+/g) || []).every(w => spTyped.has(w))) ? n : null;
      }
      function addNames(m, known) {
        if (m && m.en) { enFn = m.en; enNames = null; }
        for (const l of ['fr', 'es']) { const t = DATA[l] || (DATA[l] = {}), a = (m && m[l]) || {}; for (const k in a) if (t[k] == null) t[k] = a[k]; delete rev[l]; delete pats[l]; delete ups[l]; memo[l].clear(); outs[l].clear(); }
        if (known) { knownFn = known; knownSet = null; }
      }
      function isKnown(s) { if (!knownFn) return false; if (!knownSet) knownSet = knownFn(); return knownSet.has(s); }
      function has(s, l) { return table(l || cur)[s] != null; }
      function withLang(l, fn) { const keep = cur; cur = l || cur; try { return fn(); } finally { cur = keep; } }
      // "(English)" / "(français)" / "(español)" in the language shown
      function langName(of) { return NAMES[cur][of] || of; }
      function num(x, digits) { const s = digits != null ? (+x).toFixed(digits) : String(+(+x).toFixed(6)); return localNum(s, cur); }
      function time(h, m) { // 24-hour input
        if (cur === 'fr') return `${h}${NBSP}h${NBSP}${String(m).padStart(2, '0')}`;
        const ap = h < 12 ? 'AM' : 'PM', h12 = h % 12 || 12;
        if (cur === 'es') return `${h12}:${String(m).padStart(2, '0')}${NBSP}${ap === 'AM' ? 'a.' : 'p.'}${NBSP}m.`;
        return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
      }
      function date(d) { // 16 December 2026 / 16 décembre 2026 / 16 de diciembre de 2026
        const months = { en: MONTHS_EN, fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] };
        const M = months[cur][d.getMonth()];
        if (cur === 'es') return `${d.getDate()} de ${M} de ${d.getFullYear()}`;
        return `${d.getDate()} ${M} ${d.getFullYear()}`;
      }
      const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      function isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }

      /* ---------- the page: text nodes and tooltips ---------- */
      const ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'label']; // label: the Teaching group in the category menu (V6.1)
      const textRec = new WeakMap(), attrRec = new WeakMap();
      const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT']);
      function skipEl(el) {
        for (let e = el; e && e.nodeType === 1; e = e.parentNode) {
          if (SKIP.has(e.tagName) || e.isContentEditable || (e.dataset && e.dataset.notr != null)) return true;
        }
        return false;
      }
      // An English text can also be the French or Spanish of another one ("Red" is Spanish for "Lattice"): it stays itself,
      // unless T has given it out as a translation
      const isEnglish = s => { const k = s.trim(); return (table('fr')[k] != null || table('es')[k] != null) && !outs.fr.has(k) && !outs.es.has(k); };
      function srcOf(s) { return isEnglish(s) || !/\p{L}/u.test(s) ? s : english(s) || s; } // V11.5: a number is never taken for a translation (911 is the Spanish of "Operator" on one sheet)
      function trText(node) {
        const now = node.nodeValue;
        let r = textRec.get(node);
        if (!r || now !== r.out) { r = { en: srcOf(now) }; textRec.set(node, r); }
        const core = r.en.trim();
        let out = r.en;
        if (core && /[A-Za-z]/.test(core)) {
          const a = r.en.indexOf(core);
          out = r.en.slice(0, a) + T(core) + r.en.slice(a + core.length);
        }
        r.out = out;
        if (out !== now) node.nodeValue = out;
      }
      function trAttrs(el) {
        let recs = attrRec.get(el);
        for (const a of ATTRS) {
          if (!el.hasAttribute || !el.hasAttribute(a)) continue;
          const now = el.getAttribute(a);
          if (!recs) attrRec.set(el, (recs = {}));
          let r = recs[a];
          if (!r || now !== r.out) r = recs[a] = { en: srcOf(now) };
          const out = T(r.en);
          r.out = out;
          if (out !== now) el.setAttribute(a, out);
        }
      }
      function walk(root) {
        if (!root) return;
        if (root.nodeType === 3) { if (!skipEl(root.parentNode)) trText(root); return; }
        if (root.nodeType !== 1 || skipEl(root)) return;
        if (root.tagName === 'OPTION' && !root.hasAttribute('value')) root.setAttribute('value', srcOf(root.textContent)); // keep the value English
        trAttrs(root);
        for (let c = root.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 1) walk(c);
          else if (c.nodeType === 3) trText(c);
        }
      }
      let observer = null, busy = false;
      function watch() {
        if (typeof MutationObserver === 'undefined' || !document.body || observer) return;
        observer = new MutationObserver(list => {
          if (busy) return;
          busy = true;
          try {
            for (const m of list) {
              if (m.type === 'childList') m.addedNodes.forEach(walk);
              else if (m.type === 'characterData') { if (!skipEl(m.target.parentNode)) trText(m.target); }
              else if (m.type === 'attributes' && !skipEl(m.target)) trAttrs(m.target);
            }
          } finally { busy = false; }
        });
        observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      }
      const listeners = [];
      function setLang(l, quiet) {
        if (!LANGS.some(x => x[0] === l)) l = 'en';
        menu = l; ui = cur = SPELLING[l] ? 'en' : l; sp = SPELLING[l] || 'ca';
        try { localStorage.setItem('atelier-lang', l); } catch (e) { /* ignore */ }
        if (typeof document !== 'undefined' && document.documentElement && document.documentElement.setAttribute) document.documentElement.setAttribute('lang', l === 'fr' ? 'fr-CA' : (l === 'es' ? 'es-419' : l === 'en' ? 'en-CA' : l));
        if (typeof document !== 'undefined' && document.body && document.body.nodeType === 1) { busy = true; try { walk(document.body); } finally { busy = false; } }
        if (!quiet) listeners.forEach(f => { try { f(l); } catch (e) { console.error(e); } });
      }
      function onChange(f) { listeners.push(f); }
      function start() {
        let l = 'en';
        try { l = localStorage.getItem('atelier-lang') || 'en'; } catch (e) { /* ignore */ }
        try { const q = /[?&]lang=(en-US|en-GB|en|fr|es)\b/.exec(location.search || ''); if (q) l = q[1]; } catch (e) { /* ignore */ }
        setLang(l, true);
        watch();
      }
      return {
        T, has, withLang, withNumbers, asTyped, rawRun, mark, keep, wrapper, addNames, ordinal, setLang, onChange, start, langName, num, time, date, isoDate, LANGS, typedWords,
        get lang() { return ui; }, get cur() { return cur; }, get menu() { return menu; }, get spelling() { return sp; },
        // the self-test draws in each English spelling
        setSpelling(v) { sp = v; },
        track(on) { track = on ? new Set() : null; overs.clear(); Object.keys(memo).forEach(k => { memo[k].clear(); outs[k].clear(); }); outs.en.clear(); Object.values(spMemo).forEach(m => m.clear()); },
        get misses() { return track ? [...track] : []; },
        // text whose translation is too long to fit where the English went, even shrunk to the smallest size allowed
        overflow(en, s) { if (track) overs.add(en + '  =>  ' + s); },
        get overflows() { return track ? [...overs] : []; },
        table, english
      };
    })();
    const TX = I18N.T;
    // The canvas draws and measures translated text
    if (typeof CanvasRenderingContext2D !== 'undefined' && CanvasRenderingContext2D.prototype && !CanvasRenderingContext2D.prototype.__i18n) {
      const P = CanvasRenderingContext2D.prototype, f = P.fillText, s = P.strokeText, m = P.measureText;
      P.fillText = function (str, ...a) { return f.call(this, I18N.T(String(str)), ...a); };
      P.strokeText = function (str, ...a) { return s.call(this, I18N.T(String(str)), ...a); };
      P.measureText = function (str) { return m.call(this, I18N.T(String(str))); };
      P.__i18n = true;
    }
