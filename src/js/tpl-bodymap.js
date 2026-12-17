    /**
     * V5.0: body map for incident, injury and safeguarding reports. Plain, neutral outlines of a person (front and back,
     * optionally both sides), with no face, hair, clothing or anatomical detail, and proportions set by age only. A marking
     * key, a numbered table for each mark, and write-in boxes for the record. Print only: the template has no setting for a
     * child's name or details, so nothing personal is stored in the app, autosave or share links.
     */
    (() => {
      const CAT = 'Organizers, planning & forms';
      const LINE = { c: '#6b6b6b', w: 0.35 };
      const AGES = {
        young: { hH: 0.200, hx: 0.080, nx: 0.033, nl: 0.024, sh: 0.135, chest: 0.106, waist: 0.099, hip: 0.106, crotch: 0.58, L: 0.37, w0: 0.036 },
        child: { hH: 0.167, hx: 0.066, nx: 0.029, nl: 0.029, sh: 0.130, chest: 0.100, waist: 0.089, hip: 0.100, crotch: 0.55, L: 0.39, w0: 0.033 },
        preteen: { hH: 0.143, hx: 0.057, nx: 0.026, nl: 0.032, sh: 0.128, chest: 0.098, waist: 0.085, hip: 0.098, crotch: 0.53, L: 0.41, w0: 0.031 },
        adult: { hH: 0.133, hx: 0.052, nx: 0.025, nl: 0.035, sh: 0.128, chest: 0.100, waist: 0.086, hip: 0.100, crotch: 0.52, L: 0.43, w0: 0.030 },
      };
      const TXT = {
        en: {
          title: 'Body Map – Record of Observed Marks / Injuries', front: 'FRONT', back: 'BACK', rside: 'RIGHT SIDE', lside: 'LEFT SIDE', R: 'R', L: 'L',
          school: 'School', name: 'Child or student name', dob: 'Date of birth or grade', when: 'Date and time observed', where: 'Location', by: 'Observed by', present: 'Others present',
          key: 'Key', hint: 'Write the letter and a number on the figure (B1, C2 …) and describe each mark in the table.',
          cols: ['No.', 'Code', 'Where (region)', 'Size (cm)', 'Shape', 'Colour', 'Description'],
          expl: 'Explanation given by the child (in the child’s own words)', others: 'Explanation from others (who, and what they said)', action: 'Action taken', told: 'Who was told (name and time)',
          toldList: ['Designated safeguarding lead', 'Principal or head teacher', 'School nurse', 'Parent or guardian', 'Other:'],
          done: 'Completed by', counter: 'Counter-signed by', sig: 'Signature', printed: 'Printed name', role: 'Role', dt: 'Date and time',
          close: 'Close-up views', hf: 'Head – front', hb: 'Head – back', hr: 'Head – right side', hl: 'Head – left side', rp: 'Right hand – palm', rb: 'Right hand – back', lp: 'Left hand – palm', lb: 'Left hand – back',
          record: 'Record (continued)', regions: 'Region numbers', page: 'Page', of: 'of',
          reminder: 'Record only what you see or are told. Do not examine under clothing or photograph a child; follow your school’s child-protection procedure.',
          keyList: 'B = Bruise\nC = Cut or graze\nBu = Burn\nS = Swelling\nSc = Scratch\nBi = Bite\nM = Other mark\nP = Pain reported\nD = Disclosed contact (shade the area)',
          reg: ['Head / face', 'Neck (front)', 'Right shoulder', 'Left shoulder', 'Chest', 'Abdomen', 'Right upper arm', 'Left upper arm', 'Right forearm', 'Left forearm', 'Right hand', 'Left hand', 'Hips / groin area', 'Right thigh', 'Left thigh', 'Right knee', 'Left knee', 'Right shin', 'Left shin', 'Right foot', 'Left foot',
            'Back of head', 'Back of neck', 'Upper back', 'Lower back', 'Buttocks', 'Back of right upper arm', 'Back of left upper arm', 'Back of right forearm', 'Back of left forearm', 'Back of right hand', 'Back of left hand', 'Back of right thigh', 'Back of left thigh', 'Back of right knee', 'Back of left knee', 'Right calf', 'Left calf', 'Right heel', 'Left heel'],
        },
        fr: {
          title: 'Schéma corporel – Relevé des marques / blessures observées', front: 'DEVANT', back: 'DOS', rside: 'CÔTÉ DROIT', lside: 'CÔTÉ GAUCHE', R: 'D', L: 'G',
          school: 'École', name: 'Nom de l’enfant ou de l’élève', dob: 'Date de naissance ou année', when: 'Date et heure de l’observation', where: 'Lieu', by: 'Observé par', present: 'Autres personnes présentes',
          key: 'Légende', hint: 'Inscrivez la lettre et un numéro sur la figure (B1, C2 …) et décrivez chaque marque dans le tableau.',
          cols: ['N°', 'Code', 'Où (région)', 'Taille (cm)', 'Forme', 'Couleur', 'Description'],
          expl: 'Explication donnée par l’enfant (dans ses propres mots)', others: 'Explication d’autres personnes (qui, et ce qu’elles ont dit)', action: 'Mesures prises', told: 'Personnes informées (nom et heure)',
          toldList: ['Responsable désigné de la protection', 'Direction', 'Infirmière scolaire', 'Parent ou tuteur', 'Autre :'],
          done: 'Rempli par', counter: 'Contresigné par', sig: 'Signature', printed: 'Nom en lettres moulées', role: 'Fonction', dt: 'Date et heure',
          close: 'Vues rapprochées', hf: 'Tête – devant', hb: 'Tête – arrière', hr: 'Tête – côté droit', hl: 'Tête – côté gauche', rp: 'Main droite – paume', rb: 'Main droite – dos', lp: 'Main gauche – paume', lb: 'Main gauche – dos',
          record: 'Relevé (suite)', regions: 'Numéros des régions', page: 'Page', of: 'sur',
          reminder: 'Notez seulement ce que vous voyez ou ce qu’on vous dit. N’examinez pas sous les vêtements et ne photographiez pas l’enfant; suivez la procédure de protection de l’enfance de votre école.',
          keyList: 'B = Bleu (ecchymose)\nC = Coupure ou éraflure\nBu = Brûlure\nS = Enflure\nSc = Égratignure\nBi = Morsure\nM = Autre marque\nP = Douleur signalée\nD = Contact révélé (ombrer la zone)',
          reg: ['Tête / visage', 'Cou (avant)', 'Épaule droite', 'Épaule gauche', 'Poitrine', 'Abdomen', 'Haut du bras droit', 'Haut du bras gauche', 'Avant-bras droit', 'Avant-bras gauche', 'Main droite', 'Main gauche', 'Hanches / aine', 'Cuisse droite', 'Cuisse gauche', 'Genou droit', 'Genou gauche', 'Tibia droit', 'Tibia gauche', 'Pied droit', 'Pied gauche',
            'Arrière de la tête', 'Nuque', 'Haut du dos', 'Bas du dos', 'Fesses', 'Arrière du bras droit', 'Arrière du bras gauche', 'Arrière de l’avant-bras droit', 'Arrière de l’avant-bras gauche', 'Dos de la main droite', 'Dos de la main gauche', 'Arrière de la cuisse droite', 'Arrière de la cuisse gauche', 'Arrière du genou droit', 'Arrière du genou gauche', 'Mollet droit', 'Mollet gauche', 'Talon droit', 'Talon gauche'],
        },
      };
      // the form's language: the app's, or the one chosen (Spanish is the English form translated)
      const bmLang = P => (P.bmLang && P.bmLang !== 'auto' ? P.bmLang : I18N.lang);
      // the French form is written here already, so its text is drawn as it is
      let frMarked = false;
      const markAll = o => { for (const k in o) { const v = o[k]; if (typeof v === 'string') { I18N.mark(v); v.split(/\n| = /).forEach(x => I18N.mark(x.trim())); } else if (v && typeof v === 'object') markAll(v); } };
      const T_ = P => { if (bmLang(P) !== 'fr') return TXT.en; if (!frMarked) { frMarked = true; markAll(TXT.fr); } return TXT.fr; };
      const orDef = (v, en, fr, P) => (!v || v === en || v === fr) ? (bmLang(P) === 'fr' ? fr : en) : v;

      function smooth(pts, closed, n = 4) {
        const N = pts.length, out = [], get = i => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))];
        for (let i = 0; i < (closed ? N : N - 1); i++) {
          const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
          for (let k = 0; k < n; k++) {
            const t = k / n, t2 = t * t, t3 = t2 * t, f = j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
            out.push([f(0), f(1)]);
          }
        }
        if (!closed) out.push(pts[N - 1]);
        return out;
      }
      const WID = [[0, 1], [0.12, 0.97], [0.45, 0.72], [0.74, 0.5], [0.79, 0.53], [0.87, 0.66], [0.95, 0.52], [1, 0.4]];
      const wAt = (a, u) => { for (let i = 1; i < WID.length; i++) if (u <= WID[i][0]) { const [u0, a0] = WID[i - 1], [u1, a1] = WID[i]; return a.w0 * (a0 + (a1 - a0) * (u - u0) / (u1 - u0)); } return a.w0 * 0.4; };
      function armEdges(a, A0, al, list) {
        const d = [Math.sin(al), Math.cos(al)], n = [Math.cos(al), -Math.sin(al)], ax = u => [A0[0] + d[0] * u * a.L, A0[1] + d[1] * u * a.L];
        const outer = list.map(u => { const p = ax(u), w = wAt(a, u); return [p[0] + n[0] * w, p[1] + n[1] * w]; });
        const tc = ax(0.96), wt = wAt(a, 0.96), tip = []; for (let k = 1; k <= 5; k++) { const t = k / 6 * Math.PI; tip.push([tc[0] + n[0] * wt * Math.cos(t) + d[0] * wt * Math.sin(t), tc[1] + n[1] * wt * Math.cos(t) + d[1] * wt * Math.sin(t)]); }
        const inner = u => { const p = ax(u), w = wAt(a, u); return [p[0] - n[0] * w, p[1] - n[1] * w]; };
        return { outer, tip, inner, ax };
      }
      /** Front (and back) outline, T = 1 tall, x from the centre line, y from the top of the head. */
      function bodyFront(a) {
        const shY = a.hH + a.nl, pts = [], t0 = Math.acos(Math.min(0.99, a.nx / a.hx));
        for (let k = 0; k <= 16; k++) { const t = -Math.PI / 2 + (t0 + Math.PI / 2) * k / 16; pts.push([a.hx * Math.cos(t), a.hH / 2 + a.hH / 2 * Math.sin(t)]); }
        pts.push([a.nx, a.hH + a.nl * 0.55], [a.nx + 0.014, shY - 0.004], [(a.nx + a.sh) / 2 + 0.01, shY + 0.006]);
        const al = 13 * Math.PI / 180, A0 = [a.sh - a.w0 * 0.75, shY + a.w0 * 0.85], E = armEdges(a, A0, al, [0, 0.1, 0.25, 0.45, 0.6, 0.74, 0.79, 0.87, 0.94]);
        pts.push(...E.outer, ...E.tip);
        [0.94, 0.87, 0.79, 0.74, 0.6, 0.45, 0.32].forEach(u => pts.push(E.inner(u)));
        const ap = E.inner(0.2); pts.push(ap);
        const waistY = shY + (a.crotch - shY) * 0.55, k = a.hip / 0.1, xL = a.hip * 0.52, kneeY = a.crotch + (1 - a.crotch) * 0.48, ankY = 0.955, kn = (kneeY - a.crotch);
        pts.push([Math.min(a.chest, ap[0] - 0.004), ap[1] + 0.035], [a.waist, waistY], [a.hip, a.crotch - 0.035], [a.hip * 0.99, a.crotch + 0.03],
          [xL + 0.044 * k, a.crotch + kn * 0.55], [xL + 0.033 * k, kneeY], [xL + 0.036 * k, kneeY + (ankY - kneeY) * 0.3], [xL + 0.019 * k, ankY],
          [xL + 0.03 * k, 0.986], [xL + 0.025 * k, 0.999], [xL - 0.018 * k, 0.999], [xL - 0.024 * k, 0.986], [xL - 0.019 * k, ankY],
          [xL - 0.03 * k, kneeY + (ankY - kneeY) * 0.3], [xL - 0.028 * k, kneeY], [xL - 0.04 * k, a.crotch + kn * 0.45], [0.007, a.crotch + 0.012], [0, a.crotch]);
        const full = pts.concat(pts.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
        return { pts: smooth(full, true), shY, waistY, kneeY, xL, ax: E.ax };
      }
      /** Side outline facing +x (a right-side view), plus the arm drawn over it. */
      function bodySide(a) {
        const shY = a.hH + a.nl, kx = a.chest / 0.1, waistY = shY + (a.crotch - shY) * 0.55, kneeY = a.crotch + (1 - a.crotch) * 0.48, ankY = 0.955, rx = a.hH * 0.45, cx = 0.008, cy = a.hH / 2, el = t => [cx + rx * Math.cos(t), cy + a.hH / 2 * Math.sin(t)];
        const pts = [];
        for (let k = 0; k <= 10; k++) pts.push(el(-Math.PI / 2 + (Math.PI * 0.42) * k / 10));
        pts.push([cx + rx * 0.62, a.hH * 0.97], [0.026 * kx, a.hH + a.nl * 0.6], [0.042 * kx, shY + 0.012], [0.056 * kx, shY + 0.08], [0.046 * kx, waistY], [0.052 * kx, a.crotch - 0.05],
          [0.05 * kx, a.crotch + 0.06], [0.034 * kx, kneeY], [0.03 * kx, kneeY + 0.12], [0.02 * kx, ankY], [0.06 * kx, 0.982], [0.085 * kx, 0.992], [0.088 * kx, 0.999],
          [-0.03 * kx, 0.999], [-0.036 * kx, 0.982], [-0.022 * kx, ankY - 0.012], [-0.044 * kx, kneeY + 0.08], [-0.034 * kx, kneeY], [-0.046 * kx, a.crotch + 0.05],
          [-0.062 * kx, a.crotch - 0.025], [-0.044 * kx, waistY], [-0.056 * kx, shY + 0.08], [-0.03 * kx, shY + 0.004], [-0.022 * kx, a.hH + a.nl * 0.4], [cx - rx * 0.62, a.hH * 0.95]);
        for (let k = 1; k <= 8; k++) pts.push(el(Math.PI * 0.62 + (Math.PI * 0.88) * k / 8));
        const E = armEdges(a, [-0.004, shY + a.w0 * 0.4], -3 * Math.PI / 180, [0.04, 0.12, 0.25, 0.45, 0.6, 0.74, 0.79, 0.87, 0.94]);
        const arm = E.outer.concat(E.tip, [0.94, 0.87, 0.79, 0.74, 0.6, 0.45, 0.25, 0.12, 0.04].map(E.inner));
        return { pts: smooth(pts, true), arm: smooth(arm, false, 3) };
      }
      const bbox = pts => pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.max(b[1], x), Math.min(b[2], y), Math.max(b[3], y)], [1e9, -1e9, 1e9, -1e9]);
      const place = (pts, ox, oy, T, flip) => pts.map(([x, y]) => [ox + (flip ? -x : x) * T, oy + y * T]);

      /* Region numbers: [index, view, side (+1 child's left, -1 child's right, 0 middle), where]. */
      function regionSpots(a, F) {
        const shY = F.shY, m = [], arm = u => F.ax(u), mid = (v, s, p) => m.push([m.length + 1, v, s, p]);
        mid('f', 0, [0, a.hH * 0.5]); mid('f', 0, [0, a.hH + a.nl * 0.5]); mid('f', -1, [a.sh * 0.68, shY + 0.022]); mid('f', 1, [a.sh * 0.68, shY + 0.022]);
        mid('f', 0, [0, shY + 0.075]); mid('f', 0, [0, F.waistY]);
        [0.3, 0.6, 0.88].forEach(u => { mid('f', -1, arm(u)); mid('f', 1, arm(u)); });
        mid('f', 0, [0, a.crotch - 0.04]);
        [[a.crotch + 0.09], [F.kneeY], [F.kneeY + 0.13], [0.975]].forEach(([y]) => { mid('f', -1, [F.xL, y]); mid('f', 1, [F.xL, y]); });
        mid('b', 0, [0, a.hH * 0.5]); mid('b', 0, [0, a.hH + a.nl * 0.5]); mid('b', 0, [0, shY + 0.075]); mid('b', 0, [0, F.waistY]); mid('b', 0, [0, a.crotch - 0.04]);
        [0.3, 0.6, 0.88].forEach(u => { mid('b', -1, arm(u)); mid('b', 1, arm(u)); });
        [[a.crotch + 0.09], [F.kneeY], [F.kneeY + 0.13], [0.975]].forEach(([y]) => { mid('b', -1, [F.xL, y]); mid('b', 1, [F.xL, y]); });
        return m;
      }

      /* ---------- close-up shapes (unit: head height 1, or palm width 1) ---------- */
      function headFront() {
        const head = []; for (let k = 0; k < 40; k++) { const t = k / 40 * 2 * Math.PI; head.push([0.4 * Math.cos(t), 0.5 + 0.5 * Math.sin(t)]); }
        const ear = s => { const o = []; for (let k = 0; k <= 10; k++) { const t = -Math.PI * 0.45 + Math.PI * 0.9 * k / 10; o.push([s * (0.385 + 0.085 * Math.cos(t)), 0.53 + 0.15 * Math.sin(t)]); } return o; };
        const neck = s => smooth([[s * 0.17, 0.93], [s * 0.19, 1.13], [s * 0.3, 1.22], [s * 0.62, 1.3]], false, 4);
        return { closed: [head], open: [ear(1), ear(-1), neck(1), neck(-1)] };
      }
      function headSide() {
        const rx = 0.44, cy = 0.5, el = t => [rx * Math.cos(t), cy + 0.5 * Math.sin(t)], pts = [[-0.25, 1.28], [-0.24, 0.96]];
        for (let k = 0; k <= 12; k++) pts.push(el(Math.PI * 0.62 + (Math.PI * 1.22) * k / 12));
        pts.push([rx * 1.02, 0.4], [rx * 1.08, 0.56], [rx * 0.99, 0.64], [rx * 1.0, 0.73], [rx * 0.9, 0.87], [rx * 0.5, 0.97], [rx * 0.42, 1.28]);
        const ear = []; for (let k = 0; k <= 20; k++) { const t = k / 20 * 2 * Math.PI; ear.push([-0.05 + 0.06 * Math.cos(t), 0.54 + 0.1 * Math.sin(t)]); }
        return { closed: [ear], open: [smooth(pts, false, 4)] };
      }
      function hand(thumbRight) {
        const s = thumbRight ? 1 : -1, pts = [[-0.4, 1.35], [-0.5, 0.62], [-0.5, 0.08]], lens = [0.66, 0.86, 0.95, 0.84], fw = 0.235;
        for (let i = 0; i < 4; i++) {
          const x0 = -0.5 + i * 0.25 + 0.008, Lf = lens[i], r = fw / 2, cx = x0 + r;
          pts.push([x0, 0.04], [x0, -Lf + r]);
          for (let k = 1; k < 8; k++) { const t = Math.PI + Math.PI * k / 8; pts.push([cx + r * Math.cos(t), -Lf + r + r * Math.sin(t)]); }
          pts.push([x0 + fw, -Lf + r], [x0 + fw, 0.04]);
        }
        const al = 35 * Math.PI / 180, d = [Math.sin(al), -Math.cos(al)], nU = [-Math.cos(al), -Math.sin(al)], B = [0.44, 0.58], Lt = 0.78, w = 0.13;
        pts.push([0.5, 0.12]);
        [0.3, 0.6, 0.85].forEach(u => pts.push([B[0] + d[0] * u * Lt + nU[0] * w, B[1] + d[1] * u * Lt + nU[1] * w]));
        const tc = [B[0] + d[0] * 0.85 * Lt, B[1] + d[1] * 0.85 * Lt]; for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8; pts.push([tc[0] + nU[0] * w * Math.cos(t) + d[0] * w * Math.sin(t), tc[1] + nU[1] * w * Math.cos(t) + d[1] * w * Math.sin(t)]); }
        [0.85, 0.5, 0.1].forEach(u => pts.push([B[0] + d[0] * u * Lt - nU[0] * w, B[1] + d[1] * u * Lt - nU[1] * w]));
        pts.push([0.47, 0.98], [0.4, 1.35]);
        return pts.map(([x, y]) => [x * s, y]);
      }

      /* ---------- page parts ---------- */
      function field(g, P, x, y, w, label) {
        g.text(label + ':', x, y, { size: 2.9, c: P.textCol }); const lw = g.textWidth(label + ':', 2.9) + 1.5;
        g.line(x + lw, y + 0.6, x + w - 2, y + 0.6, { c: P.ink, w: 0.2 });
      }
      const wrapT = I18N.wrapper(function (g, str, maxW, size) { const out = []; let cur = ''; String(str || '').split(/\s+/).filter(Boolean).forEach(t => { const s = cur ? cur + ' ' + t : t; if (g.textWidth(s, size) > maxW && cur) { out.push(cur); cur = t; } else cur = s; }); if (cur) out.push(cur); return out; }, 1);
      function footer(g, P, A) {
        const rem = orDef(P.bmReminder, TXT.en.reminder, TXT.fr.reminder, P); if (!rem.trim()) return 0;
        const L = wrapT(g, rem, A.w, 2.7), h = L.length * 3.4 + 2;
        L.forEach((l, i) => g.text(l, A.x + A.w / 2, A.y + A.h - h + 3 + i * 3.4, { size: 2.7, italic: true, align: 'center', c: '#555555' }));
        return h + 2;
      }
      function smallHead(g, P, A, L, idx, n) {
        field(g, P, A.x, A.y + 4, A.w * 0.7, L.name);
        const pg = `${L.page} ${idx + 1} ${L.of} ${n}`;
        g.text(L === TXT.fr ? I18N.mark(pg) : pg, A.x + A.w, A.y + 4, { size: 2.9, align: 'right', c: P.textCol });
        return A.y + 9;
      }
      function hatch(g, x, y, w, h, c) { g.clip(x, y, w, h, () => { const segs = []; for (let t = -h; t < w; t += 1.4) segs.push([x + t, y + h, x + t + h, y]); g.lines(segs, { c, w: 0.25 }); }); g.rect(x, y, w, h, { c, w: 0.3 }); }

      const pageKinds = P => ['fig'].concat(P.bmClose ? ['close'] : [], (P.bmExpl || P.bmAction || P.bmSign || P.bmRegions) ? ['rec'] : []);
      defTemplate(377, 'body-map', 'Body map (injury and safeguarding record)', CAT,
        'Plain front and back outlines of a person, with no face, hair, clothing or anatomical detail, for recording where a mark or injury was seen or where a child says contact happened. Proportions follow the age chosen. A lettered key, a numbered table for each mark and write-in boxes for the record; optional side views, head and hand close-ups, region numbers and French wording. Print only: nothing about a child is entered or kept in the app.',
        [pText('bmTitle', 'Title', TXT.en.title), pBool('bmSchool', 'School name line', true), pText('bmSchoolName', 'School name (blank for a line to write it)', ''),
          pSel('bmAge', 'Body proportions', 'child', [['young', 'Young child (K–2)'], ['child', 'Child (grades 3–5)'], ['preteen', 'Pre-teen (grades 6–8)'], ['adult', 'Teen or adult']]),
          pSel('bmViews', 'Views', 'fb', [['fb', 'Front and back'], ['fbs', 'Front, back and both sides']]),
          pBool('bmClose', 'Add a page of head and hand close-ups', false), pBool('bmRegions', 'Region numbers on the figures', false),
          Object.assign(pText('bmKey', 'Marking key (one per line: code = meaning)', TXT.en.keyList), { multi: true }),
          pInt('bmRows', 'Numbered rows for describing marks', 6, 0, 14),
          pBool('bmChild', 'Child details boxes', true), pBool('bmObs', 'Observation boxes (when, where, who)', true), pBool('bmExpl', 'Explanation boxes', true), pBool('bmAction', 'Action taken and who was told', true), pBool('bmSign', 'Signature and counter-signature', true),
          Object.assign(pText('bmReminder', 'Reminder at the foot of each page', TXT.en.reminder), { multi: true }),
          pSel('bmLang', 'Language', 'auto', [['auto', 'Same as the app'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español']])],
        (g, P, A, local, { pageIdx }) => {
          const L = T_(P), a = AGES[P.bmAge] || AGES.child, kinds = pageKinds(P), kind = kinds[pageIdx] || 'fig', foot = footer(g, P, A), bottom = A.y + A.h - foot;
          const F = bodyFront(a), regs = regionSpots(a, F);

          if (kind === 'fig') {
            let y = A.y;
            g.text(orDef(P.bmTitle, TXT.en.title, TXT.fr.title, P), A.x + A.w / 2, y + 5.5, { size: 5, bold: true, align: 'center', c: P.textCol }); y += 10;
            if (P.bmSchool) { if (P.bmSchoolName) g.text(`${L.school}: ${P.bmSchoolName}`, A.x, y, { size: 3.1, c: P.textCol }); else field(g, P, A.x, y, A.w * 0.6, L.school); y += 7; }
            if (P.bmChild) { field(g, P, A.x, y, A.w * 0.62, L.name); field(g, P, A.x + A.w * 0.62, y, A.w * 0.38, L.dob); y += 7; }
            if (P.bmObs) { field(g, P, A.x, y, A.w * 0.5, L.when); field(g, P, A.x + A.w * 0.5, y, A.w * 0.5, L.where); y += 7; field(g, P, A.x, y, A.w * 0.5, L.by); field(g, P, A.x + A.w * 0.5, y, A.w * 0.5, L.present); y += 7; }
            y += 1;
            const rowH = 7, tabH = P.bmRows ? (P.bmRows + 1) * rowH + 4 : 0, figBottom = bottom - tabH, kw = Math.min(58, A.w * 0.26), fw = A.w - kw - 4, labH = 9;
            const S = bodySide(a), fb = bbox(F.pts), sb = bbox(S.pts), views = [['f', fb[1] - fb[0]], ['b', fb[1] - fb[0]]].concat(P.bmViews === 'fbs' ? [['r', sb[1] - sb[0]], ['l', sb[1] - sb[0]]] : []);
            const units = views.reduce((s, v) => s + v[1], 0) + 0.14 * (views.length - 1), T = Math.max(20, Math.min(figBottom - y - labH - 4, fw / units)), x0 = A.x + (fw - units * T) / 2, top = y + 3;
            let cx = x0;
            views.forEach(([v, wv]) => {
              if (v === 'f' || v === 'b') {
                const ox = cx - fb[0] * T; g.poly(place(F.pts, ox, top, T), LINE, true);
                const lbl = v === 'f' ? L.front : L.back, left = v === 'f' ? L.R : L.L, right = v === 'f' ? L.L : L.R;
                g.text(lbl, ox, top + T + 6, { size: 4, bold: true, align: 'center', c: P.textCol });
                g.text(left, ox + fb[0] * T + 1, top + 4, { size: 4.2, bold: true, align: 'center', c: '#444444' }); g.text(right, ox + fb[1] * T - 1, top + 4, { size: 4.2, bold: true, align: 'center', c: '#444444' });
                if (P.bmRegions) regs.filter(r => r[1] === v).forEach(([num, , s, [px, py]]) => {
                  const X = ox + (s === 0 ? 0 : (v === 'f' ? s : -s) * px) * T, Y = top + py * T, rr = Math.max(1.6, T * 0.011);
                  g.circle(X, Y, rr, { c: '#9a9a9a', w: 0.2 }, '#ffffff'); g.text(String(num), X, Y, { size: rr * 1.05, align: 'center', base: 'middle', c: '#777777' });
                });
              } else {
                const flip = v === 'l', ox = flip ? cx + sb[1] * T : cx - sb[0] * T;
                g.poly(place(S.pts, ox, top, T, flip), LINE, true); g.poly(place(S.arm, ox, top, T, flip), LINE, false);
                g.text(v === 'r' ? L.rside : L.lside, ox, top + T + 6, { size: 3.4, bold: true, align: 'center', c: P.textCol });
              }
              cx += (wv + 0.14) * T;
            });
            // key
            const kx = A.x + A.w - kw, kh = figBottom - y - 2; g.rect(kx, y, kw, kh, { c: P.ink, w: 0.3 });
            g.text(L.key, kx + 3, y + 5.5, { size: 3.8, bold: true, c: P.textCol });
            const items = String(orDef(P.bmKey, TXT.en.keyList, TXT.fr.keyList, P)).split(/\n+/).map(s => s.trim()).filter(Boolean);
            let ky = y + 11; const ks = Math.min(3.1, kw / 17), step = Math.min(7, (kh - 30) / Math.max(1, items.length));
            items.forEach(it => {
              const [code, ...rest] = it.split('='), desc = rest.join('=').trim(), shade = /shade|ombr/i.test(desc);
              if (shade) hatch(g, kx + 3, ky - 3, 6, 4, '#555555'); else g.text(code.trim(), kx + 3, ky, { size: ks + 0.3, bold: true, c: P.textCol });
              const lines = wrapT(g, desc || '', kw - 15, ks); lines.forEach((l, i) => g.text(l, kx + 12, ky + i * ks * 1.2, { size: ks, c: P.textCol }));
              if (shade) g.text(code.trim(), kx + 3, ky + 4, { size: ks - 0.4, bold: true, c: P.textCol });
              ky += Math.max(step, lines.length * ks * 1.2 + 2);
            });
            const hl = wrapT(g, L.hint, kw - 6, 2.6); hl.forEach((l, i) => g.text(l, kx + 3, Math.max(ky + 2, y + kh - 3 - (hl.length - 1 - i) * 3.2) , { size: 2.6, italic: true, c: '#555555' }));
            // table of marks
            if (P.bmRows) {
              const ty = figBottom + 2, fr = [0.06, 0.07, 0.2, 0.1, 0.11, 0.11, 0.35], xs = [A.x]; fr.forEach(f => xs.push(xs[xs.length - 1] + f * A.w));
              g.fillRect(A.x, ty, A.w, rowH, '#eef2f6', 1);
              for (let r = 0; r <= P.bmRows + 1; r++) g.line(A.x, ty + r * rowH, A.x + A.w, ty + r * rowH, { c: P.ink, w: r === 0 || r === P.bmRows + 1 ? 0.35 : 0.2 });
              xs.forEach((x, i) => g.line(x, ty, x, ty + (P.bmRows + 1) * rowH, { c: P.ink, w: i === 0 || i === xs.length - 1 ? 0.35 : 0.2 }));
              L.cols.forEach((c, i) => g.text(c, (xs[i] + xs[i + 1]) / 2, ty + rowH / 2, { size: 2.8, bold: true, align: 'center', base: 'middle', c: P.textCol }));
              for (let r = 1; r <= P.bmRows; r++) g.text(String(r), (xs[0] + xs[1]) / 2, ty + r * rowH + rowH / 2, { size: 3, align: 'center', base: 'middle', c: '#888888' });
            }
            return `${views.length} views, ${P.bmRows} mark rows.`;
          }

          if (kind === 'close') {
            let y = smallHead(g, P, A, L, pageIdx, kinds.length);
            g.text(L.close, A.x + A.w / 2, y + 5, { size: 4.6, bold: true, align: 'center', c: P.textCol }); y += 10;
            const rowsH = (bottom - y) / 2, cw = A.w / 4, labs = [[L.hf, L.hb, L.hr, L.hl], [L.rp, L.rb, L.lp, L.lb]];
            for (let c = 0; c < 4; c++) {
              const cx = A.x + cw * (c + 0.5), sc = Math.min((rowsH - 16) / 1.32, cw * 0.96 / 1.25), oy = y + (rowsH - 10 - sc * 1.32) / 2;
              const sh = c < 2 ? headFront() : headSide(), flip = c === 3;
              sh.closed.forEach(p => g.poly(place(p, cx, oy, sc, flip), LINE, true)); sh.open.forEach(p => g.poly(place(p, cx, oy, sc, flip), LINE, false));
              g.text(labs[0][c], cx, oy + sc * 1.32 + 6, { size: 3.1, bold: true, align: 'center', c: P.textCol });
              const hs = Math.min((rowsH - 16) / 2.35, cw * 0.8 / 1.45), hy = y + rowsH + (rowsH - 10 - hs * 2.35) / 2, thumbRight = c === 0 || c === 3;
              g.poly(place(hand(thumbRight), cx - 0.1 * hs * (thumbRight ? 1 : -1), hy + 0.98 * hs, hs), LINE, true);
              g.text(labs[1][c], cx, hy + 2.35 * hs + 6, { size: 3.1, bold: true, align: 'center', c: P.textCol });
            }
            return 'Head and hand close-ups.';
          }

          // record page
          let y = smallHead(g, P, A, L, pageIdx, kinds.length);
          g.text(L.record, A.x + A.w / 2, y + 5, { size: 4.6, bold: true, align: 'center', c: P.textCol }); y += 10;
          const lg = 7.5, regH = P.bmRegions ? Math.ceil(L.reg.length / 4) * 3.6 + 9 : 0, toldH = P.bmAction ? Math.ceil(L.toldList.length / 2) * 6.5 + 8 : 0, signH = P.bmSign ? 2 * 19 + 2 : 0;
          const heads = (P.bmExpl ? 2 : 0) + (P.bmAction ? 1 : 0), free = bottom - y - regH - toldH - signH - heads * 8, nLines = Math.max(heads ? heads * 2 : 0, Math.floor(free / lg));
          const share = P.bmExpl ? (P.bmAction ? [0.45, 0.3, 0.25] : [0.6, 0.4, 0]) : [0, 0, 1];
          const block = (label, n) => { g.text(label, A.x, y + 4, { size: 3.3, bold: true, c: P.textCol }); y += 6; for (let i = 0; i < n; i++) { y += lg; g.line(A.x, y, A.x + A.w, y, { c: P.ink, w: 0.2 }); } y += 3; };
          if (P.bmExpl) { block(L.expl, Math.max(2, Math.floor(nLines * share[0]))); block(L.others, Math.max(2, Math.floor(nLines * share[1]))); }
          if (P.bmAction) {
            block(L.action, Math.max(2, Math.floor(nLines * share[2])));
            g.text(L.told, A.x, y + 4, { size: 3.3, bold: true, c: P.textCol }); y += 10;
            L.toldList.forEach((t, i) => { const x = A.x + (i % 2) * A.w / 2, yy = y + Math.floor(i / 2) * 6.5; g.rect(x, yy - 3, 3.2, 3.2, { c: P.textCol, w: 0.3 }); g.text(t, x + 5, yy, { size: 3, c: P.textCol }); const tw = g.textWidth(t, 3); g.line(x + 7 + tw, yy + 0.6, x + A.w / 2 - 4, yy + 0.6, { c: P.ink, w: 0.2 }); });
            y += Math.ceil(L.toldList.length / 2) * 6.5 + 1;
          }
          if (P.bmSign) [L.done, L.counter].forEach(lab => {
            g.rect(A.x, y, A.w, 17, { c: P.ink, w: 0.3 }); g.text(lab, A.x + 2, y + 4.5, { size: 3.2, bold: true, c: P.textCol });
            field(g, P, A.x + 2, y + 9.5, A.w * 0.5, L.sig); field(g, P, A.x + A.w * 0.5, y + 9.5, A.w * 0.5, L.printed);
            field(g, P, A.x + 2, y + 15, A.w * 0.5, L.role); field(g, P, A.x + A.w * 0.5, y + 15, A.w * 0.5, L.dt); y += 19;
          });
          if (P.bmRegions) {
            y += 3; g.text(L.regions, A.x, y + 3, { size: 3.2, bold: true, c: P.textCol }); y += 6;
            const per = Math.ceil(L.reg.length / 4); L.reg.forEach((r, i) => g.text(`${i + 1}  ${r}`, A.x + Math.floor(i / per) * A.w / 4, y + (i % per) * 3.6 + 2.5, { size: 2.55, c: P.textCol }));
          }
          return 'Write-in record.';
        }, { page: { orient: 'portrait' }, pages: P => pageKinds(P).length });
    })();

    // the body map draws in the language chosen in its own Language setting (or the app's)
    TEMPLATES.find(t => t.id === 'body-map').langOf = P => (P.bmLang && P.bmLang !== 'auto' ? P.bmLang : null);
