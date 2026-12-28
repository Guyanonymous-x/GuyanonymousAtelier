    // V11.8: trips and camping, sheets 1700 to 1707. Facts looked up on 2026-12-27: parks.canada.ca (campfires, the "bare" campsite, camping in bear country, ten rules for a responsible visit), alberta.ca (campfire safety, fire bans), gov.bc.ca (open fire rules), ontario.ca, gnb.ca/firewatch, gov.mb.ca/wildfire, saskatchewan.ca, sopfeu.qc.ca and novascotia.ca/burnsafe (fire bans), inspection.canada.ca (firewood), canada.ca (carbon monoxide in tents, food in summer, insect repellents, 1-844 POISON-X), healthlinkbc.ca (boiling water), leavenotrace.ca (distances), travel.gc.ca (consent letter, emergency help abroad), nps.gov and columbia.com (choosing a site, pegs), 811.novascotia.ca (motion sickness)
    // i18n-skip-start
    const TRIPS = (() => {
      const INK = 'stroke="#1b2333" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" fill="#fff"';
      // a picture drawn in a field of its own size and set in the middle of its place
      const put = (w, h, inside) => (x, y, wide, tall) => { const k = Math.min(wide / w, tall / h); return `<g transform="translate(${(x + (wide - w * k) / 2).toFixed(2)} ${(y + (tall - h * k) / 2).toFixed(2)}) scale(${k.toFixed(4)})" ${INK}>${typeof inside === 'function' ? inside() : inside}</g>`; };
      const DARK = 'fill="#1b2333"', NONE = 'fill="none"', GREY = 'fill="#cfd5df"', GREEN = 'fill="#a9cf9a"', BROWN = 'fill="#c79a6b"', YELLOW = 'fill="#f6d466"', RED = 'fill="#e0705f"', BLUE = 'fill="#9cc4e4"', ORANGE = 'fill="#f0a24e"', PINK = 'fill="#f2b8b5"', THIN = 'stroke-width=".6"';
      const P = inside => put(40, 40, inside), S = inside => put(60, 40, inside);
      const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" ${GREY}/><circle cx="${x}" cy="${y}" r="${(r * 0.35).toFixed(1)}" ${DARK}/>`;
      const ground = y => `<path ${NONE} d="M2 ${y}h36"/>`;
      const fir = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path ${BROWN} d="M-2 0h4v-5h-4z"/><path ${GREEN} d="M0-32l7 10h-3l6 8h-4l6 9h-24l6-9h-4l6-8h-3z"/></g>`;
      const flame = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path ${ORANGE} d="M0 0c-8 0-10-7-6-12 1 3 3 3 3 1 0-5 2-8 5-11 0 5 7 8 6 15-1 5-4 7-8 7z"/><path ${YELLOW} d="M0 0c-4 0-5-4-2-7 1-1 2-3 2-5 2 3 4 5 4 8 0 2-2 4-4 4z"/></g>`;
      const stones = (x, y, wide) => [0, 1, 2, 3, 4].map(i => `<ellipse cx="${x - wide / 2 + wide * i / 4}" cy="${y + (i === 0 || i === 4 ? 0 : 2)}" rx="${wide / 8}" ry="${wide / 13}" ${GREY}/>`).join('');
      const tent = (x, y, k, more) => `<g transform="translate(${x} ${y}) scale(${k})"><path ${more || YELLOW} d="M-21 0Q-14-25 0-25T21 0z"/><path ${NONE} ${THIN} d="M-21 0Q-6-24 8-24M21 0Q6-24-8-24"/><path fill="#fff" d="M-7 0Q-6-15 0-16Q6-15 7 0z"/><path ${NONE} ${THIN} d="M0-16V0"/></g>`;
      // the pictures of the bingo cards, each in a field of 40 by 40
      const bingo = {
        cow: P(`<path d="M8 15q2-3 7-3h13q6 0 6 6v8h-2v8h-4v-7H17v7h-4v-8q-3-1-4-6z"/><path ${DARK} d="M18 12.500h7q1 5-3 6t-4-6zM29 20q5-1 5 3v3h-4q-3-3-1-6z"/><path d="M4 12q0-3 4-3h3q4 0 4 4 0 5-4 7H7q-3-3-3-8z"/><path ${PINK} d="M4.500 16q3-2 7 0 1 4-2 5H7q-3-1-2.500-5z"/><path d="M4 11l-3-1 1-2 4 1M14 11l3-2-1-2-3 2" /><circle cx="7" cy="13" r=".7" ${DARK}/><circle cx="11.500" cy="13" r=".7" ${DARK}/><path ${NONE} d="M34 16q3 2 2 9"/><path ${PINK} d="M22 27q3 3 5 0z"/>`),
        horse: P(`<path ${BROWN} d="M12 18q3 1 8 .5t9 0q5 1 5 6l-1 10h-3l-1-8q-4 2-10 1l-1 7h-3l-1-9q-3-3-3-7l-1-4-4 3q-3 1-4-1l5-8q2-4 6-4 5 1 5 8"/><path ${BROWN} stroke="none" d="M9.500 13l6-3 3 7 1 3-7 2z"/><path ${DARK} d="M9 6l1-3 2 3q5 2 6 11l-3 .5q0-7-4-9z"/><path ${DARK} d="M33 21q5 2 3 11-3-3-3-8z"/><circle cx="8" cy="10.500" r=".8" ${DARK}/>`),
        sheep: P(`<path ${DARK} d="M14 28h2.500v7H14zM25 28h2.500v7H25z"/><path d="M10 24q-4-2-2-6 0-5 5-5 3-4 7-1 4-3 7 1 5 0 5 5 3 4-1 7-2 4-6 2-4 3-7 0-6 2-8-3z"/><path ${DARK} d="M5 14q3-2 6 0 2 3 0 7-2 3-4 2-3-3-3-6z"/><ellipse cx="12.500" cy="16.500" rx="2.200" ry="1.200" ${DARK}/><circle cx="7.500" cy="17" r=".8" fill="#fff" stroke="none"/><path ${NONE} ${THIN} d="M17 19q2 2 4 0M24 21q2 2 4 0M19 25q2 2 4 0"/>`),
        dog: P(`<path ${BROWN} d="M13 19l12 1q5 0 5 5v9h-3v-7l-10-1v8h-3v-8q-3-2-3-7z"/><path ${NONE} stroke-width="1.800" d="M29 22q5-1 5-7"/><path ${BROWN} d="M8 9q4-3 9 0 2 5-1 9-3 3-6 1l-6-2q-2-2 0-4l3-1z"/><path ${DARK} d="M13 8q5-1 6 3 1 5-2 6-3-2-4-9z"/><circle cx="9.500" cy="12" r=".9" ${DARK}/><circle cx="3.800" cy="14" r="1.300" ${DARK}/><path ${NONE} stroke="#c0392b" stroke-width="1.600" d="M11 20l5-2"/>`),
        bird: P(`<path ${BLUE} d="M7 14q1-5 6-5t6 5q8 1 14 9l3 5-9-2q-5 5-12 2-7-3-7-10z"/><path ${GREY} d="M16 18q8-1 12 6-8 4-12-6z"/><path ${ORANGE} d="M7 13l-5 2 5 2z"/><circle cx="12" cy="13" r="1" ${DARK}/><path ${NONE} d="M17 29v5M21 29v5M4 34h32"/>`),
        fir: P(`${fir(20, 37, 1.05)}${ground(37)}`),
        flowers: P(`<path ${NONE} stroke="#4c8a45" stroke-width="1.400" d="M12 36V19M27 36V15M12 30q-5 0-6-5M27 29q5 0 7-5M20 36v-7"/>${[[12, 15, RED], [27, 11, YELLOW], [20, 27, PINK]].map(([x, y, fill]) => [0, 72, 144, 216, 288].map(turn => `<ellipse cx="${x}" cy="${y - 3.600}" rx="2.200" ry="3" ${fill} transform="rotate(${turn} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="1.800" ${ORANGE}/>`).join('')}${ground(36)}`),
        cloud: P(`<path d="M9 28q-6 0-6-6 0-5 5-6 1-7 8-7 5 0 7 4 7-1 8 5 6 1 6 6 0 4-5 4z"/>`),
        hill: P(`<path ${GREY} d="M2 34L15 9l6 11 5-7 12 21z"/><path d="M15 9l-5 9.500 3-1.500 2 2.500 2.500-2 1.700.500zM26 13l-3 4.200 3-.800 3 1.600z"/><circle cx="32" cy="8" r="3.500" ${YELLOW}/>${ground(34)}`),
        water: P(`<path ${GREEN} d="M2 17q8-7 16-3t20-2v6H2z"/><path ${BLUE} d="M2 18h36v16H2z"/><path ${NONE} d="M6 23q2-2 4 0t4 0M20 26q2-2 4 0t4 0M9 30q2-2 4 0t4 0M27 21q2-2 4 0"/>`),
        bridge: P(`<path ${BLUE} d="M2 28h36v7H2z"/><path ${GREY} d="M9 7h3v21H9zM28 7h3v21h-3z"/><path ${NONE} d="M2 18q6-1 8-10 9 18 20 0 2 9 8 10M14 13v8M17 16v5M20 17v4M23 16v5M26 13v8"/><path ${GREY} d="M2 21h36v3H2z"/>`),
        lights: P(`<path ${DARK} d="M19 28h2v9h-2z"/><rect x="13" y="3" width="14" height="26" rx="3" ${YELLOW}/><circle cx="20" cy="8.500" r="3" ${RED}/><circle cx="20" cy="16" r="3" fill="#fff"/><circle cx="20" cy="23.500" r="3" fill="#8fd08f"/>${ground(37)}`),
        truck: P(`<path ${BLUE} d="M2 10h23v18H2z"/><path ${RED} d="M25 15h7l5 7v6H25z"/><path d="M28 17.500h3l3.500 4.500H28z"/>${wheel(9, 30, 3.500)}${wheel(17, 30, 3.500)}${wheel(31, 30, 3.500)}`),
        bus: P(`<rect x="2" y="9" width="36" height="20" rx="3" ${YELLOW}/><path d="M5 13h6v7H5zM13 13h6v7h-6zM21 13h6v7h-6zM29 13h6.500v12H29z"/><path ${NONE} d="M2 24h27M32 13v12"/>${wheel(10, 30, 3.500)}${wheel(25, 30, 3.500)}`),
        motorbike: P(`<path ${NONE} stroke-width="1.600" d="M9 27l8-7 4 7h-12M31 27l-6-13h-4"/><path ${RED} d="M14 18q5-4 11-1l2 4-8 1z"/><path ${DARK} d="M6 17q5 0 9 1l-1 2q-5-1-8-3z"/><path ${NONE} stroke-width="1.600" d="M26 14.500l-3-4h-4"/><circle cx="27" cy="16" r="2.200" ${YELLOW}/><path ${GREY} d="M16 22h7l-1 5h-5z"/>${wheel(8.500, 28, 5.500)}${wheel(31.500, 28, 5.500)}`),
        bicycle: P(`<circle cx="9.500" cy="26" r="7" ${NONE}/><circle cx="30.500" cy="26" r="7" ${NONE}/><path ${NONE} stroke="#c0392b" stroke-width="1.800" d="M9.500 26l6-11h12l-9 11h-9M15.500 15l3 11M30.500 26l-4-15"/><path ${NONE} stroke-width="1.600" d="M26.500 11h-3M14.500 12l1 3M11.500 12h6"/><circle cx="18.500" cy="26" r="1.800" ${DARK}/>`),
        tractor: P(`<path ${NONE} stroke-width="1.600" d="M29 18v-7"/><path ${GREEN} d="M18 18h17v9H18z"/><path fill="#fff" d="M10 7h12l1 11H11z"/><path ${GREEN} d="M8 5h15v2.500H8zM8 18h12v7H8z"/>${wheel(13, 26, 8.500)}${wheel(32, 30, 4.500)}`),
        barn: P(`<path ${RED} d="M5 36V18l5-9 10-5 10 5 5 9v18z"/><path d="M13 36V22h14v14z"/><path ${NONE} d="M13 22l14 14M27 22L13 36M20 22v14M5 18h30"/><rect x="17" y="10" width="6" height="5"/>${ground(36)}`),
        tower: P(`<path ${NONE} d="M12 19L8 37M28 19l4 18M20 21v16M10.500 26h19M9 33h22M10.500 26L31 33M29.500 26L9 33"/><path ${BLUE} d="M9 9h22v8q-11 6-22 0z"/><path ${GREY} d="M8 9l12-6 12 6z"/>${ground(37)}`),
        train: P(`<path ${BLUE} d="M4 12q0-4 4-4h18q8 1 11 13v7H4z"/><path d="M28 12h2q3 2 4 7h-6zM8 12h6v6H8zM17 12h6v6h-6z"/><path ${YELLOW} d="M4 21h33v3H4z"/>${wheel(10, 29.500, 2.500)}${wheel(17, 29.500, 2.500)}${wheel(25, 29.500, 2.500)}${wheel(32, 29.500, 2.500)}<path ${NONE} d="M2 32.500h36M5 32.500v3M12 32.500v3M19 32.500v3M26 32.500v3M33 32.500v3"/>`),
        plane: P(`<g transform="rotate(-14 20 20)"><path ${GREY} d="M5 17l-3-9h4l6 8z"/><path d="M4 20q0-4 5-4h20q6 0 8 4-2 4-8 4H10q-6 0-6-4z"/><path ${BLUE} d="M17 20h9l-9 13h-4zM18 16l-4-9h3l8 9z"/><path ${NONE} stroke-width="1.500" stroke-dasharray=".2 2.600" d="M12 18.500h16"/><path ${GREY} d="M31 17q4 0 5 2.500h-4z"/></g>`),
        boat: P(`<path ${NONE} stroke-width="1.400" d="M19 5v21"/><path ${RED} d="M21 7q10 7 11 17H21z"/><path ${YELLOW} d="M17 10v14H8q3-9 9-14z"/><path ${BROWN} d="M5 26h30l-4 7H10z"/><path ${NONE} stroke="#3a7ab0" stroke-width="1.400" d="M2 35q3-3 6 0t6 0 6 0 6 0 6 0 6 0"/>`),
        pump: P(`<path ${RED} d="M8 35V8q0-3 3-3h12q3 0 3 3v27z"/><rect x="11" y="9" width="12" height="8"/><path ${GREY} d="M6 35h22v2H6z"/><path ${NONE} stroke-width="1.600" d="M26 20h2q3 0 3 3v5q0 3 2.500 3t2.500-3V15l-5-6"/><path ${NONE} d="M13 12h8M13 14.500h5"/>`),
        camper: P(`<path d="M4 13q0-4 5-4h17q6 0 7 6v12H4z"/><path ${BLUE} d="M4 20h29v3H4z"/><path ${YELLOW} d="M8 13h7v5H8z"/><path d="M20 13h7v14h-7z"/><path ${NONE} d="M33 26h5M37 26v5"/><circle cx="25.500" cy="21" r=".6" ${DARK}/>${wheel(14, 29, 4)}`),
        flag: P(`<path ${DARK} d="M9 4h1.600v33H9z"/><circle cx="9.800" cy="3.500" r="1.500" ${YELLOW}/><path ${ORANGE} d="M10.600 7q7-3 12 0t12 0v14q-7 3-12 0t-12 0z"/><path ${NONE} d="M5 37h10"/>`),
        turbine: P(`<path ${GREY} d="M19 16h2.500l1.500 21h-5.500z"/><path d="M20 14q-3-4-1-12 3 6 2.500 12zM21 15.500q5-1 11 4.500-7 1-11.500-3zM19.500 16q-2 5-9 7 2-6 8-9z"/><circle cx="20.200" cy="15" r="1.800" ${DARK}/>${ground(37)}`),
        ambulance: P(`<path d="M2 11h23v18H2zM25 15h7l5 7v7H25z"/><path ${BLUE} d="M28 17.500h3l3.500 4.500H28z"/><path ${RED} d="M12 14h3.500v3.500H19V21h-3.500v3.500H12V21H8.500v-3.500H12zM16 8h5v3h-5z"/><path ${RED} d="M2 25.500h35v1.800H2z"/>${wheel(9, 30, 3.500)}${wheel(30, 30, 3.500)}`),
        cone: P(`<path ${ORANGE} d="M18 5h4l8 27H10z"/><path d="M15.700 13h8.600l1.800 6H13.900zM12.700 23h14.600l1.500 5H11.200z"/><path ${ORANGE} d="M5 32h30v4H5z"/>`),
        crane: P(`<path ${YELLOW} d="M12 10h4v27h-4z"/><path ${NONE} ${THIN} d="M12 14l4 4-4 4 4 4-4 4 4 4"/><path ${YELLOW} d="M4 7h33v3H4z"/><path ${NONE} d="M14 2L5 7M14 2l18 5M14 2v5M32 10v11"/><path ${GREY} d="M4 10h5v5H4z"/><path ${NONE} d="M32 21l-4 4M32 21l4 4"/><path ${BROWN} d="M27 25h10v4H27z"/>${ground(37)}`),
        slide: P(`<path ${NONE} stroke-width="1.500" d="M9 37V9M15 37V9M9 16h6M9 22h6M9 28h6M9 34h6"/><path ${BLUE} d="M15 11h4q8 21 19 22v3Q23 37 15 16z"/><path ${NONE} stroke-width="1.500" d="M9 9q3-5 6 0"/><path ${NONE} d="M2 37h36"/>`),
        crossing: P(`<path ${DARK} d="M19 14h2v23h-2z"/><path d="M5 7l3-3 27 18-3 3zM35 7l-3-3L5 22l3 3z"/><circle cx="14" cy="29" r="3" ${RED}/><circle cx="26" cy="29" r="3" ${RED}/><path ${NONE} d="M16 29h8"/>${ground(37)}`),
        hay: P(`<circle cx="13" cy="25" r="10" ${YELLOW}/><path ${NONE} d="M13 25q2-3 4 0t-4 4-7-4 7-7 10 6"/><circle cx="30" cy="28.500" r="7" ${YELLOW}/><path ${NONE} d="M30 28.500q1-2 3 0t-3 3-5-3 5-5"/>${ground(35.500)}`),
      };
      const scenes = {
        clear: S(`<path ${GREEN} d="M2 30h56v8H2z"/><path ${BLUE} d="M12 30l6-5h28l-5 5z"/><circle cx="5" cy="28" r="2.200" ${GREY}/><circle cx="54" cy="27.600" r="2.500" ${GREY}/><path ${BROWN} d="M47 29l4-3 .6 1.200-3.600 2.600z"/><path ${NONE} d="M13 21q-4-4-9 0M4 21l.5-3.500M4 21l3.500.5M46 21q4-4 9 0M55 21l-.5-3.500M55 21l-3.500.5M24 12v9M24 21l-3-3M24 21l3-3M36 12v9M36 21l-3-3M36 21l3-3"/>`),
        lay: S(`<path ${GREEN} d="M2 30h56v8H2z"/><path ${BLUE} d="M7 32l7-8h34l6 8z"/><path ${YELLOW} d="M12 31q3-6 8-6 4-3 9-1 6-3 10 1 7 0 9 6z"/><path ${NONE} ${THIN} d="M20 28q4-2 8 0M34 27q4-1 6 1M16 30q8-2 14 0"/><path ${NONE} stroke-width="1.300" d="M10 14l14-4 12 2 14-3"/><path ${NONE} d="M10 18l12-3 14 1 12-3"/>`),
        poles: S(`<path ${GREEN} d="M2 32h56v6H2z"/><path ${YELLOW} d="M12 34l8-10h22l7 10z"/><path ${NONE} stroke-width="1.300" d="M12 34Q22-8 42 24M49 34Q40-8 20 24"/><path ${NONE} d="M4 20q2-4 6-5M8 14l3 1-1 3"/>`),
        up: S(`<path ${GREEN} d="M2 32h56v6H2z"/>${tent(30, 34, 1.15)}`),
        pegs: S(`<path ${BROWN} d="M2 22h56v16H2z"/><path ${NONE} stroke="#4c8a45" d="M2 22h56"/><path ${YELLOW} d="M2 22V4q14 4 20 18z"/><path ${NONE} stroke-width="1.200" d="M22 22l17-5.500"/><path stroke-width="1" ${GREY} d="M41 15l2.400 1.500L31.500 34l-1.300 1.600.300-2.300z"/><path ${NONE} stroke-width="1.600" d="M41 15q-2-2-3.500 0"/><path ${NONE} stroke-width="1.300" d="M53 6l-7 6M46 12l1-4M46 12l4-.500"/>`),
        fly: S(`<path ${GREEN} d="M2 32h56v6H2z"/>${tent(30, 34, 1)}<path ${ORANGE} d="M8 32Q14 5 30 5t22 27l-5 1Q42 13 34 11q-4 5-8 0-8 2-13 22z"/><path ${NONE} d="M14 18L3 33M46 18l11 15"/><path ${NONE} stroke="#3a7ab0" d="M8 4l-2 5M18 1l-1 3M44 2l-2 4M54 5l-2 5"/>`),
        ring: S(`<ellipse cx="26" cy="28" rx="25" ry="10" fill="#efe3d0"/>${Array.from({ length: 12 }, (_, i) => [26 + 10 * Math.cos(i * Math.PI / 6), 27.500 + 5 * Math.sin(i * Math.PI / 6)]).sort((one, two) => one[1] - two[1]).map(([x, y]) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.700" ry="1.700" ${GREY}/>`).join('')}<path ${BLUE} d="M46 18h11l-1.500 13h-8z"/><path ${NONE} d="M46 18q5.500-8 11 0"/><ellipse cx="51.500" cy="18" rx="5.500" ry="1.500"/><path ${NONE} stroke-width="1.400" d="M5 33L15 6"/><path ${GREY} d="M3 32l4 1.500-1 4q-3 1-4.500-1z"/><path ${NONE} d="M13.500 5l3 1.200"/>`),
        lay3: S(`<path ${NONE} d="M4 34h52"/><path fill="#f3ead8" d="M22 34q1-5 5-4 3-3 6 0 5-1 6 4z"/><path ${BROWN} d="M14 34l15-25 1.500 1-13 24zM46 34L31 9l-1.500 1 13 24zM24 34l5-27h2l5 27h-2.500L30 14l-3.500 20z"/>`),
        burn: S(`<path ${NONE} d="M3 35h54"/>${flame(30, 31, 1.2)}<path ${BROWN} d="M12 31l34-5 1 4-34 5zM13 26l34 5-1 4-34-5z"/>${stones(30, 33, 40)}`),
        down: S(`<path ${NONE} d="M3 35h54"/><path ${GREY} d="M12 33q18-10 36 0z"/><path ${ORANGE} d="M20 31l3-2 3 2-3 1.500zM31 29.500l3-2 3 2-3 1.500zM39 32l2-1.500 2 1.500-2 1z"/><path ${NONE} stroke-dasharray="1.500 2" d="M24 24q-3-4 0-7t0-7M34 23q-3-4 0-7t0-7"/>${stones(30, 34, 44)}`),
        pour: S(`<path ${GREY} d="M8 35q18-9 36 0z"/>${stones(26, 35, 42)}<g transform="rotate(-52 46 12)"><path ${RED} d="M39 6h14l-2 14H41z"/><ellipse cx="46" cy="6" rx="7" ry="1.800" ${BLUE}/></g><path ${BLUE} d="M37 9q-9 2-10 20 3 2 6-1 0-10 7-14z"/><path ${NONE} d="M12 25q-3-4 0-7t0-7M19 23q-2-3 0-6t0-6"/>`),
        stir: S(`<path ${GREY} d="M11 34q19-12 38 0z"/><path ${NONE} stroke-width="1.200" d="M16 31q5-3 9 0M38 31q4-2 7 0"/><path ${BROWN} d="M48 3l2.500 1.500L37 24l-2.500-1.500z"/><path ${BLUE} d="M38 23l-5-3q-6 4-7 11 6 1 9-1 3-3 3-7z"/>${stones(30, 35, 44)}<path ${NONE} d="M14 20q4-6 11-5M22 12l3 3-4 2"/>`),
        feel: S(`<path ${GREY} d="M12 35q18-9 36 0z"/>${stones(30, 36, 44)}<path fill="#e8c4a0" d="M2 11l13-3 12 2q8 2 13 5 2 2-1 3l-9-2 8 5q1 2-2 2.500l-9-4 6 5q0 2-2.500 2l-9-5q-6 0-8-3L2 21z"/><path ${BLUE} d="M1 9l7-2 2 13-9 3z"/>`),
      };
      return { put, fir, tent, flame, stones, bingo, scenes, wheel, DARK, NONE, GREY, GREEN, BROWN, YELLOW, RED, BLUE, ORANGE, THIN };
    })();
    // i18n-skip-end

    // ---- 1700: what to pack; a setting chooses the trip ----
    REF11.make(1700, 'trips-packing', 'Packing lists',
      'What to pack for a day out, a weekend, a week away, a winter trip or a trip with a baby, what to do before you leave, and a list of your own.',
      { web: true, group: 'trips', tags: 'home seasons' },
      [['list', 'Packing list'], ['leave', 'Before you leave home'], ['own', 'A list of your own']],
      [pSel('trip', 'The trip', 'weekend', [['day', 'A day trip'], ['weekend', 'A weekend'], ['week', 'A week away'], ['winter', 'A winter trip'], ['baby', 'With a baby']])],
      (K, get) => {
        const trip = get('trip'), day = trip === 'day';
        const PAPERS = ['Wallet, bank card and some cash', 'ID, and health cards for everybody', 'Tickets and bookings, on paper or saved on the phone', 'Phone, charger and power bank', 'Keys'];
        const WASH = ['Toothbrushes and toothpaste', 'Soap and shampoo', 'Hairbrush or comb', 'Deodorant', 'Razor', 'Menstrual supplies', 'A small towel', 'Tissues'];
        const HEALTH = ['Medicines in their own labelled packages, with a day or two to spare', 'Small first aid kit', 'Glasses, contact lenses, hearing aid batteries'];
        const lists = {
          day: ['Packing list: a day trip',
            ['p', 'One bag for each person who can carry one, or one bag for everybody. Put the heavy things at the bottom and what you need often on top.'],
            ['h', 'Papers and phone'], ['ticks', PAPERS, 2],
            ['h', 'Food and water'],
            ['ticks', ['A full water bottle for each person', 'Lunch in a cooler bag with an ice pack', 'Snacks: fruit, crackers, nuts if nobody is allergic', 'Napkins or a damp cloth', 'A bag for the garbage'], 2],
            ['h', 'For the weather'],
            ['ticks', ['Rain jacket', 'A sweater or fleece, even in summer', 'Sun hat and sunglasses', 'Sunscreen, SPF 30 or more', 'Insect repellent', 'Shoes that are good for walking'], 2],
            ['h', 'Just in case'],
            ['ticks', ['Medicines for the day, with an auto-injector or inhaler if somebody needs one', 'Bandages, antiseptic wipes, tweezers', 'Hand sanitizer and tissues', 'A map on paper or saved on the phone', 'Spare socks, and spare clothes for small children', 'A small flashlight'], 2],
            ['h', 'To enjoy the day'],
            ['ticks', ['Blanket to sit on', 'Ball, cards or a book', 'Binoculars or a camera', 'Notebook and pencil'], 2],
            ['note', 'Tell somebody at home where you are going and when you expect to be back, above all when you go for a hike.'],
          ],
          weekend: ['Packing list: a weekend',
            ['p', 'Two nights fit in a small bag. Choose clothes that go together, so that each top can be worn with each pair of pants.'],
            ['h', 'Clothes'],
            ['ticks', ['Underwear and socks: one for each day and one to spare', 'Two or three tops', 'One pair of pants to wear and one to pack', 'A warm sweater', 'Rain jacket', 'Pyjamas', 'Comfortable shoes', 'Sandals or slippers', 'Swimsuit', 'Hat or toque for the season'], 2],
            ['h', 'To wash'], ['ticks', WASH, 2],
            ['h', 'Health'], ['ticks', HEALTH, 2],
            ['h', 'Papers and phone'], ['ticks', PAPERS, 2],
            ['h', 'For the way'], ['ticks', ['A water bottle for each person', 'Snacks', 'A book, cards or headphones', 'Pillow or neck pillow', 'A bag for dirty laundry', 'A small gift for the people you stay with'], 2],
          ],
          week: ['Packing list: a week away',
            ['p', 'Pack for four or five days and wash some clothes on the way: the bag stays light. Lay everything on the bed first, then put back what you may not need.'],
            ['h', 'Clothes'],
            ['ticks', ['Underwear and socks for five days', 'Four or five tops', 'Two pairs of pants, one pair of shorts or a skirt', 'A warm sweater or fleece', 'Rain jacket', 'Pyjamas', 'Walking shoes, already worn in', 'Sandals or light shoes', 'Swimsuit and a light towel', 'Hat and sunglasses', 'One outfit for a dinner or a visit', 'A little laundry soap and a cord to dry clothes on'], 2],
            ['h', 'To wash'], ['ticks', [...WASH, 'Sunscreen', 'Insect repellent'], 2],
            ['h', 'Health'], ['ticks', [...HEALTH, 'A copy of each prescription', 'Health insurance papers', 'Something against motion sickness, if you need it'], 2],
            ['h', 'Papers and phone'], ['ticks', [...PAPERS, 'Passports, and a visa if the country asks for one', 'Copies of the papers, kept in another bag', 'Plug adapter for the country'], 2],
            ['note', 'On a plane or a bus, keep medicines, papers, chargers, power banks and one set of clothes in the bag that stays with you. A suitcase can arrive late, and power banks and spare batteries are not allowed in it on a plane.'],
          ],
          winter: ['Packing list: a winter trip',
            ['p', 'Dress in layers that you can add or take off. Next to the skin wear wool or a sports fabric. Cotton stays wet and makes you cold.'],
            ['h', 'To wear'],
            ['ticks', ['Long underwear, top and bottom: two sets', 'Fleece or wool sweater', 'Wind and waterproof jacket', 'Snow pants', 'Warm socks, wool or synthetic: one pair for each day and two to spare', 'Waterproof winter boots', 'Mitts, and a second pair for when the first is wet', 'Toque that covers the ears', 'Neck warmer', 'Sunglasses or goggles: snow is bright', 'Dry clothes and shoes for indoors', 'Pyjamas'], 2],
            ['h', 'To wash and for the skin'], ['ticks', ['Toothbrushes and toothpaste', 'Soap and shampoo', 'Cream for dry skin', 'Lip balm', 'Sunscreen: you can burn in winter too', 'Tissues'], 2],
            ['h', 'To carry'], ['ticks', ['Vacuum bottle with a warm drink', 'Snacks for each day outside', 'Hand warmers', 'Headlamp: it gets dark early', 'Phone, kept warm in an inside pocket', 'Power bank'], 2],
            ['h', 'Papers and health'], ['ticks', [...PAPERS.slice(0, 3), ...HEALTH], 2],
            ['h', 'For the car'], ['ticks', ['Winter tires on, washer fluid full', 'Snow brush and ice scraper', 'Small shovel, sand or cat litter', 'Blankets, warm clothes, food and water', 'Jumper cables', 'Tank at least half full, or battery well charged'], 2],
            ['small', 'Look at the road and weather reports before you leave, and wait if they are bad. A full list for the car is on sheet 1118.'],
          ],
          baby: ['Packing list: with a baby',
            ['p', 'Keep one small bag within reach, with all that you need for the next few hours. The rest can go in the trunk.'],
            ['h', 'The bag within reach'],
            ['ticks', ['Diapers: one for every two or three hours, and a few to spare', 'Wipes, cream and a changing mat', 'Small bags for used diapers', 'Two full changes of clothes for the baby', 'A clean top for you', 'Burp cloths and bibs', 'Pacifier, if the baby uses one', 'A favourite toy and a book'], 2],
            ['h', 'To eat and drink'],
            ['ticks', ['Clean bottles, and formula if you use it', 'Nursing pads or a breast pump, if you use them', 'Baby food, spoon and bowl', 'Water and snacks for you', 'Cooler bag and ice pack', 'Soap and a brush for the bottles'], 2],
            ['h', 'To sleep'],
            ['ticks', ['Portable crib or playpen with its own firm mattress', 'Fitted sheets', 'Sleep sack or warm pyjamas', 'Baby monitor or night light'], 2],
            ['small', 'A baby sleeps safest on the back, on a firm, flat bed with nothing else in it: no pillow, no loose blanket, no soft toys. A car seat is for the car, not for the night.'],
            ['h', 'To get around'],
            ['ticks', ['Car seat, fastened as its booklet says', 'Stroller with a rain cover', 'Baby carrier', 'Sun hat and light clothes with long sleeves', 'Mosquito net for the stroller', 'Warm blanket for outdoors'], 2],
            ['small', 'Keep a baby under six months in the shade and under a net. Use no insect repellent at that age, and ask a doctor or pharmacist before you use sunscreen.'],
            ['h', 'Health'],
            ['ticks', ['Health card and vaccination record', 'Thermometer', 'Medicines that your doctor or pharmacist advised', 'Phone number of a clinic near the place where you stay'], 2],
            ['warn', 'Never leave a baby or a child alone in a car, not even for a minute. It gets too hot very fast.'],
          ],
        };
        return {
          list: lists[trip],
          leave: ['Before you leave home',
            ...(day ? [['h', 'The evening before'], ['ticks', ['Look at the weather and the opening hours', 'Charge the phone and the power bank', 'Pack the bag, all but the cold food', 'Fill the tank or charge the car', 'Freeze the ice packs', 'Tell somebody where you are going'], 2]]
              : [['h', 'A week before'], ['ticks', ['Ask somebody to look after pets and plants', 'Ask somebody to take in the mail', 'Look at the dates on ID and passports', 'Refill medicines', 'Do the laundry', 'Tell the people you will visit when you arrive'], 2],
                ['h', 'The day before'], ['ticks', ['Eat or freeze food that will not keep', 'Charge phones, power bank and camera', 'Save maps and tickets on the phone', 'Fill the tank or charge the car', 'Check tires, lights and washer fluid', 'Weigh the suitcases if you fly'], 2]]),
            ['h', 'The last ten minutes'],
            ['ticks', ['Stove and oven are off', 'Iron, heater and hair straightener are unplugged', 'Taps are closed', 'Windows are closed and locked', 'Garbage and compost are out', ...(day ? [] : ['Heating is turned down, not off, in winter']), 'Lights are off', 'Medicines, phone, wallet and keys are with you', 'Everybody has been to the toilet', 'The door is locked'], 2],
            ['h', 'Who has the key while we are away'],
            ['fields', 2, ['Name of the person with the key:', 'Phone of the person with the key:']],
            ['h', 'Before you go home again'],
            ['ticks', ['Look under the beds and behind the doors', 'Look in the shower, the fridge and all the outlets', 'Count the bags', 'Leave the place tidy and give back the key'], 2],
          ],
          own: ['A list of your own',
            ['fields', 2, ['The trip:', 'Dates:', 'Who is coming:', 'The weather there:']],
            ['p', 'Keep this list after the trip. Cross out what you did not use and add what you missed: next time you pack in half the time.'],
            ['table', ['', 'What to pack', 'How many', 'Who packs it', 'Packed'], [1, 7, 2, 4, 2], Array.from({ length: 18 }, (_, i) => [String(i + 1), '', '', '', '']), { high: 8.5 }],
          ],
        };
      });

    // ---- 1701: the trip planner ----
    REF11.make(1701, 'trips-planner', 'Trip planner',
      'Plan a trip on paper or on screen: what to arrange first, day by day, bookings, costs, and the numbers to have at hand.',
      { web: true, group: 'trips', tags: 'home' },
      [['trip', 'The trip and what to arrange'], ['days', 'Day by day'], ['bookings', 'Bookings'], ['costs', 'Costs'], ['numbers', 'Important numbers']],
      [pNum('length', 'Number of days', 7, 1, 21)],
      (K, get) => {
        const tell = K.TX || TX, many = Math.max(1, Math.min(21, Math.round(+get('length')) || 7));
        return {
          trip: ['Our trip',
            ['fields', 2, ['Where to:', 'From and to (dates):', 'Who is going:', 'How we travel:']],
            ['h', 'What each of us would like most'],
            ['p', 'Ask everybody for one wish, the children too. Plan these first and leave free time between them. One big thing a day is enough.'],
            ['table', ['', 'Name', 'My wish for this trip'], [2, 4, 9], [1, 2, 3, 4, 5].map(n => [tell('Wish {1}', n), '', '']), { high: 7.600 }],
            ['h', 'As soon as you know the dates'],
            ['ticks', ['Ask for the days off', 'Look at the dates on the passports. Some countries want them to be valid for months after the trip', 'Look up whether you need a visa', 'Compare prices, then book the way there and the place to sleep', 'Read the rules for cancelling before you pay', 'Buy travel health insurance if you leave your province or country'], 2],
            ['h', 'A month before'],
            ['ticks', ['Ask a doctor or travel clinic about vaccines and medicines', 'Book tickets that can sell out, campsites and ferries', 'Arrange care for pets, plants and mail', 'Have the car checked', 'Write a consent letter for a child who leaves the country without both parents (travel.gc.ca/letter)', 'Tell your bank if you will pay in another country'], 2],
            ['h', 'A week before'],
            ['ticks', ['Look at the weather and the road reports', 'Print or save tickets, bookings and maps', 'Write down the important numbers', 'Pack with a list (sheet 1700)'], 2],
          ],
          days: ['Day by day',
            ['p', 'Write in pencil. Plans change. On long drives, stop at least every two hours and change drivers.'],
            ['table', ['Day', 'Date and place', 'Morning', 'Afternoon', 'Evening', 'Where we sleep'], [2, 3, 5, 5, 4, 4], Array.from({ length: many }, (_, i) => [tell('Day {1}', i + 1), '', '', '', '', '']), { high: many > 7 ? 21 : 26, size: 0.92 }],
          ],
          bookings: ['Bookings',
            ['p', 'Write each booking here as soon as you have it, and keep this page with the tickets.'],
            ['table', ['What', 'Company or place, and phone', 'Date and time', 'Booking number', 'Paid?'], [4, 6, 4, 4, 2], ['The way there', 'The way back', 'Another flight, train or ferry', 'Car, bike or boat to rent', 'Place to sleep, first', 'Place to sleep, second', 'Place to sleep, third', 'Tickets, first', 'Tickets, second', 'Tickets, third', 'A table at a restaurant', 'Something else'].map(name => [name, '', '', '', '']), { high: 15 }],
            ['small', 'Check in: when can you arrive, and until what time? Check out: when must you leave? Write the times beside the dates.'],
          ],
          costs: ['What will it cost?',
            ['fields', 2, ['We can spend in all:', 'Money we saved so far:']],
            ['table', ['What', 'We think', 'It was'], [7, 3, 3], ['Plane, train, bus or ferry', 'Fuel or charging', 'Parking and tolls', 'Renting a car, bike or boat', 'Rooms or campsites', 'Groceries', 'Restaurants and snacks', 'Tickets and activities', 'Travel insurance', 'Phone and internet', 'Passports, visas, vaccines', 'Care for pets and home', 'Gifts and postcards', 'For surprises: about a tenth of the rest', '**Together**'].map(name => [name, '', '']), { high: 9, bold: false }],
            ['h', 'Ways to spend less'],
            ['dots', ['Travel in the weeks before or after the school holidays.', 'Cook some meals yourself, and carry water and snacks.', 'Look for museum days and parks that are free.', 'Take a pass for several days if you will really use it.'], 2],
          ],
          numbers: ['Important numbers',
            ['p', 'Give one copy to somebody at home. Put one in each bag: a phone can be lost or empty.'],
            ['table', ['When', 'Number to call'], [7, 7], [
              ['Danger to life, fire or crime, in Canada and the United States (Nunavut has local numbers: look them up)', '**911**'],
              ['Danger to life, fire or crime, in the European Union', '**112**'],
              ['Poison, in Canada', '**1-844-764-7669**. In Quebec: **1-800-463-5060**'],
              ['A Canadian in serious trouble abroad: the emergency centre in Ottawa, day and night', '**+1 613-996-8885**, sos@international.gc.ca, travel.gc.ca'],
            ], { shade: true, bold: false }],
            ['h', 'Look these up before you go'],
            ['fields', 2, ['Emergency number there:', 'Hospital or clinic close by:', 'Embassy or consulate:', 'Travel insurance, phone:', 'Insurance policy number:', 'Help for a broken-down car:', 'To block a bank card:', 'Place to sleep, phone:']],
            ['h', 'Our people'],
            ['fields', 2, ['Contact at home, name:', 'Contact at home, phone:', 'Neighbour, phone:', 'Doctor, phone:', 'Veterinarian, phone:', 'School or work, phone:']],
            ['h', 'Health'],
            ['table', ['Name', 'Allergies and illnesses', 'Medicines and how much'], [4, 5, 5], [1, 2, 3, 4].map(n => [tell('Person {1}:', n), '', '']), { high: 12 }],
          ],
        };
      });

    // ---- 1702: camping, with pictures ----
    REF11.make(1702, 'trips-camping', 'Camping: what to bring and how to set up',
      'A packing list for a tent trip, choosing the spot, putting up the tent step by step, a camp kitchen, and keeping food away from animals.',
      { web: 'drawn', group: 'trips', tags: 'animals seasons' },
      [['bring', 'What to bring'], ['site', 'Choosing the spot'], ['tent', 'Putting up the tent'], ['kitchen', 'The kitchen and water'], ['food', 'Food away from animals']],
      [],
      K => {
        const { say, num, line } = K, WORDS = ['Good: flat and a little higher', 'Not here: dead branches', 'Not here: a hollow fills with rain', 'Water', '60 m, about 70 big steps', 'Where you sleep', 'Where you cook, eat and wash up', 'Where the food hangs', 'Wind', 'At least 100 m', '1 m from each trunk', '4 m up or more', 'Closed car or metal locker'];
        // i18n-skip-start
        const { fir, tent, wheel, flame, BLUE, GREEN, BROWN, GREY, NONE, RED, DARK } = TRIPS, ink = 'stroke="#1b2333" stroke-width=".5" stroke-linejoin="round" stroke-linecap="round" fill="#fff"';
        const label = (text, x, y, wide, anchor) => say(text, x, y, K.fitSize(text, 4, wide, 600), 600, anchor || 'middle');
        const arrow = (x1, y1, x2, y2) => { const far = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / far, uy = (y2 - y1) / far; return line(x1, y1, x2, y2, 0.5) + [[x1, y1, 1], [x2, y2, -1]].map(([x, y, way]) => line(x, y, x + way * (ux * 3 - uy * 1.6), y + way * (uy * 3 + ux * 1.6), 0.5) + line(x, y, x + way * (ux * 3 + uy * 1.6), y + way * (uy * 3 - ux * 1.6), 0.5)).join(''); };
        const spot = (x, y, wide, tall) => {
          const base = y + tall - 12, at = share => x + wide * share;
          return `<g ${ink}><path ${BLUE} d="M${num(at(0.13))} ${num(base + 6.200)}H${num(at(0.236))}V${num(base + 11)}H${num(at(0.13))}z"/><path ${GREEN} d="M${num(x)} ${num(base + 3)}Q${num(at(0.08))} ${num(base + 2)} ${num(at(0.14))} ${num(base + 7)}T${num(at(0.3))} ${num(base)}Q${num(at(0.42))} ${num(base - 4)} ${num(at(0.52))} ${num(base - 3)}T${num(at(0.84))} ${num(base + 5)}V${num(y + tall)}H${num(x)}z"/><path ${BLUE} d="M${num(at(0.84))} ${num(base + 5)}H${num(x + wide)}V${num(y + tall)}H${num(at(0.84))}z"/></g>`
            + K.place(at(0.43), base - 3, `<g stroke="#1b2333" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round" fill="#fff">${tent(0, 0, 1)}</g>`, 0.72)
            + K.place(at(0.68), base + 0.5, `<g stroke="#1b2333" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" fill="#fff"><path ${BROWN} d="M-3 0q1-16 0-30l-10-9 1-2 10 6v-9h3l1 12 11-8 1.500 1.500-11 11q0 14 1 27.500z"/><path ${BROWN} d="M-12 -14l-7 5 1 1.500 7-5z"/><path ${NONE} d="M-15-22v5M-15-17l-2-2M-15-17l2-2"/></g>`, 0.8)
            + label(WORDS[0], at(0.43), base - 27, 54) + label(WORDS[1], at(0.7), base - 38, 50) + label(WORDS[2], x + 1, base - 9, 52, 'start') + label(WORDS[3], at(0.92), base + 10, 26)
            + arrow(at(0.52), y + tall - 3.500, at(0.84), y + tall - 3.500) + label(WORDS[4], at(0.68), y + tall - 5, 54);
        };
        const plan = (x, y, wide, tall) => {
          const low = y + tall - 12, a = [x + 32, low - 4], b = [x + wide - 34, y + 16], c = [x + wide - 34, low - 2];
          return `<g ${ink}><rect x="${num(x)}" y="${num(y)}" width="${num(wide)}" height="${num(tall)}" rx="2" fill="#eef5ea"/></g>`
            + K.place(a[0], a[1], `<g stroke="#1b2333" stroke-width=".8" stroke-linejoin="round" fill="#fff">${tent(0, 0, 1)}</g>`, 0.6)
            + K.place(b[0], b[1], `<g stroke="#1b2333" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" fill="#fff"><path ${GREY} d="M-9 0h18v-6H-9z"/><path ${DARK} d="M-5-6h10v-1.500H-5z"/><path ${RED} d="M-6-8h12v-8H-6z"/><path ${NONE} d="M6-14h7M-2-19q-2-2 0-4M2-19q-2-2 0-4"/></g>`, 0.5)
            + K.place(c[0], c[1], `<g stroke="#1b2333" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" fill="#fff">${fir(-13, 0, 0.8)}${fir(13, 0, 0.8)}<path ${NONE} d="M-12-15h24M0-15v4"/><path ${BROWN} d="M-3-11h6l1.500 6q-4.500 3-9 0z"/></g>`, 0.6)
            + label(WORDS[5], a[0], a[1] + 7, 50) + label(WORDS[6], b[0], b[1] + 5.500, 62) + label(WORDS[7], c[0], c[1] + 6, 50)
            + arrow(a[0] + 17, a[1] - 10, b[0] - 11, b[1] - 2) + label(WORDS[9], x + wide * 0.4, y + 18, 40) + arrow(a[0] + 17, a[1] - 3, c[0] - 20, c[1] - 5) + label(WORDS[9], x + wide * 0.5, c[1] - 6.500, 40)
            + `<g ${ink}><path ${BLUE} d="M${num(x + 10)} ${num(y + 9)}h22v-3l8 5-8 5v-3h-22z"/></g>` + label(WORDS[8], x + 23, y + 22, 26);
        };
        const hang = (x, y, wide, tall) => {
          const low = y + tall - 5, k = (tall - 8) / 60;
          return line(x + 4, low, x + 84, low, 0.5)
            + [16, 72].map(at => K.place(x + at, low, `<g stroke="#1b2333" stroke-width=".9" stroke-linejoin="round" fill="#fff"><path ${BROWN} d="M-2 0h4v-30h-4z"/><path ${GREEN} d="M0-62l8 12h-4l8 12h-4l8 13h-32l8-13h-4l8-12h-4z"/></g>`, k)).join('')
            + line(x + 17, low - tall * 0.66, x + 71, low - tall * 0.66, 0.6) + line(x + 44, low - tall * 0.66, x + 44, low - tall * 0.58, 0.6)
            + `<g ${ink}><path ${BROWN} d="M${num(x + 40)} ${num(low - tall * 0.58)}h8l2 8q-6 4-12 0z"/></g>`
            + arrow(x + 44, low - tall * 0.58 + 11, x + 44, low - 0.5) + label(WORDS[11], x + 46, low - tall * 0.2, 23, 'start') + label(WORDS[10], x + 44, low - tall * 0.66 - 3, 34)
            + line(x + 92, low, x + wide - 4, low, 0.5)
            + K.place(x + 118, low - 0.5, `<g stroke="#1b2333" stroke-width=".9" stroke-linejoin="round" fill="#fff"><path ${RED} d="M-20-4v-7q0-2 3-3l8-1 6-7q1-1 3-1h11q2 0 3 1l5 7q3 1 3 3v8z"/><path fill="#fff" d="M-6-15l4.500-5.500h4V-15zM5-15v-5.500h5l4 5.500z"/>${wheel(-11, -4, 4)}${wheel(12, -4, 4)}</g>`, 1)
            + K.place(x + 158, low - 0.5, `<g stroke="#1b2333" stroke-width=".9" stroke-linejoin="round" fill="#fff"><path ${GREY} d="M-12 0v-24h24V0zM0-24V0"/><path ${DARK} d="M-3-13h1.500v4H-3zM1.500-13H3v4H1.500z"/><path ${NONE} d="M-9-21h6M3-21h6"/></g>`, 1)
            + label(WORDS[12], x + 138, low - 28, 78);
        };
        // i18n-skip-end
        return {
          bring: ['What to bring',
            ['p', 'Borrow or rent what you do not have: a tent for one weekend a year need not be your own. Put up a new tent once at home before you leave.'],
            ['h', 'To sleep'],
            ['ticks', ['Tent, poles, pegs, rain fly and guy lines', 'Groundsheet, a little smaller than the floor of the tent', 'A sleeping bag for each person, warm enough for the nights', 'A sleeping mat for each person: the cold comes from the ground', 'Pillows, or a bag to fill with clothes', 'Small mallet', 'Headlamp or flashlight for each person', 'Spare batteries'], 2],
            ['h', 'To cook and eat'],
            ['ticks', ['Camp stove and enough fuel', 'Lighter or matches in a dry bag', 'Pot, pan and a lid', 'Knife, cutting board, wooden spoon, can opener', 'Plates, cups and cutlery', 'Cooler with ice packs', 'Water jug, and a filter or tablets if there is no tap', 'Basin, dish soap, cloth and towel', 'Garbage and recycling bags', 'Food for each day and one meal to spare'], 2],
            ['h', 'To wear'],
            ['ticks', ['Clothes in layers, and one set that stays dry', 'Rain jacket and rain pants', 'Fleece and toque, also in summer', 'Closed shoes, and sandals for the camp', 'Long sleeves and long pants against mosquitoes and ticks', 'Socks: more than you think', 'Sun hat', 'Swimsuit and towel'], 2],
            ['h', 'For health and safety'],
            ['ticks', ['First aid kit and your medicines', 'Sunscreen and insect repellent', 'Tweezers for splinters and ticks', 'Whistle, map and compass', 'Pocket knife', 'Duct tape and cord', 'Toilet paper, small shovel, hand sanitizer', 'Toothbrush, soap'], 2],
            ['h', 'For good evenings'],
            ['ticks', ['Folding chairs', 'Tarp for shade and rain', 'Cards, a ball, a book', 'Permit or booking papers'], 2],
          ],
          site: ['Choosing the spot',
            ['p', 'In a campground, use the place that is marked for the tent. Elsewhere, first find out whether camping is allowed. Arrive at least two hours before dark.'],
            ['draw', 66, spot],
            ['h', 'Look down, look up, look around'],
            ['steps', ['**Look down.** Choose flat ground that is a little higher than what is around it. Lie down on it for a moment: you will feel each root and stone.', '**Look up.** No dead trees and no dead branches over the tent. They can fall, even without wind.', '**Look around.** Stay out of hollows and dry stream beds. Leave about 60 metres, or 70 big steps, to a lake or a river, so that animals can drink.', '**Look for tracks.** An animal path, droppings or berry bushes mean that somebody else uses this place. Move on.', '**Think of the wind and the sun.** Bushes keep the wind off. Morning sun dries the tent.']],
            ['h', 'Not too close to'],
            ['dots', ['the fire: a spark burns a hole in a tent', 'the place where you cook and keep food', 'the toilets, if you like to sleep in quiet', 'your neighbours'], 2],
            ['warn', 'When you hear thunder, a tent does not protect you. Go to a building or a closed car with a metal roof, and wait 30 minutes after the last thunder.'],
          ],
          tent: ['Putting up the tent',
            ['p', 'Two people can do this in fifteen minutes. Every tent is a little different: keep its own instructions in the bag with the pegs.'],
            ['pics', 3, 37, [
              [TRIPS.scenes.clear, '1. Clear the ground', 'Take away stones, cones and sticks. Lay the groundsheet down and fold its edges under, so that it does not stick out and catch rain.'],
              [TRIPS.scenes.lay, '2. Lay out the tent', 'Put the tent on the groundsheet, with the door away from the wind. Join the poles and lay them across.'],
              [TRIPS.scenes.poles, '3. Put in the poles', 'Push the poles through their sleeves; do not pull, or they come apart. Bend each one and set its ends in the corners.'],
              [TRIPS.scenes.up, '4. Raise it', 'Lift the tent together. Fasten the clips to the poles. Close the doors, or the pegs will pull it out of shape.'],
              [TRIPS.scenes.pegs, '5. Peg the corners', 'Pull the floor smooth. Push each peg in at a slant, with its head pointing away from the tent. Peg one corner, then the one across from it.'],
              [TRIPS.scenes.fly, '6. Put on the rain fly', 'Peg it down tight so that it does not touch the tent under it. Stretch the guy lines and tie something bright to them, so that nobody trips.'],
            ]],
            ['h', 'And after that'],
            ['dots', ['Shoes stay outside the inner tent, under the fly.', 'Leave a vent open at night, even when it is cool. Breath makes the walls wet.', 'The guy lines loosen when it rains: tighten them again. The taut-line hitch on sheet 1142 is made for this.', 'Dry the tent at home before you store it, or it will grow mould.'], 2],
          ],
          kitchen: ['The kitchen and water',
            ['h', 'A good camp kitchen'],
            ['dots', ['The stove stands level, out of the wind, on bare ground, sand or a metal table.', 'Children and dogs stay at least three big steps away. Turn the pot handles inward.', 'Let the stove cool before you change the fuel, and change it far from any flame.', 'Raw meat has its own bag in the cooler and its own knife. Wash your hands before you touch anything else.'], 1],
            ['warn', 'Never use a stove, a barbecue, a heater or a lantern that burns fuel inside a tent, a camper or a car. It makes carbon monoxide, a gas that you cannot see or smell and that kills. This is also true of a barbecue that seems to be out.'],
            ['h', 'A cooler that stays cold'],
            ['steps', ['Freeze meat, juice and bottles of water at home. They keep the rest cold.', 'Pack the first day’s food on top.', 'Keep the cooler in the shade and closed. Use a second one for drinks: it is opened all the time.', 'It must stay at 4 °C (40 °F) or colder. Put a small thermometer inside.', 'Throw out meat, milk, eggs and cooked food after two hours in warm air, or one hour on a hot day.']],
            ['h', 'Water to drink'],
            ['p', 'Water from a lake or a stream can make you ill, even when it is clear. Bring water, use the tap of the campground, or treat it:'],
            ['table', ['Way', 'How', 'Good to know'], [3, 6, 6], [
              ['Boil', 'Bring it to a full boil for one minute. Above 2,000 m (6,500 feet): three minutes.', 'The surest way. Costs fuel. Let it cool with a lid on.'],
              ['Filter', 'Pump or squeeze it through, as the maker says.', 'Fast. Many filters do not stop viruses. Do not let the filter freeze.'],
              ['Tablets or drops', 'Read the label for how much and how long to wait.', 'Light to carry. Cloudy water must be filtered first. Cold water needs more time. Some parasites survive: filter the water too, or boil it.'],
            ], { shade: true }],
          ],
          food: ['Food away from animals',
            ['p', 'Bears, raccoons, squirrels and mice smell much better than we do. An animal that has found food at a campsite once comes back, loses its fear, and often has to be killed. A clean camp protects you and them.'],
            ['h', 'In a campground'],
            ['p', 'After each meal, everything that smells goes into a hard-sided car with the windows closed, or into the metal locker of the campground. Not on the table, not in the tent, and not only in the cooler.'],
            ['h', 'Away from campgrounds'],
            ['draw', 58, hang],
            ['steps', ['Use the locker, the pole or the cable that is there. Some parks ask you to carry a bear-proof container: read the rules before you go.', 'If there is none, hang the food between two trees, at least 4 metres up and 1 metre from each trunk. Do this while it is still light.', 'Cook, eat and hang the food at least 100 metres from the tent, on the side where the wind blows to.']],
            ['draw', 56, plan],
            ['h', 'Washing up'],
            ['steps', ['Scrape the plates into the garbage bag.', 'Wash in a basin with a few drops of soap, never in the lake or under the drinking tap.', 'Pour the water into the campground drain. Where there is none, strain it and scatter it at least 60 metres from any lake or stream and from the tents.']],
            ['h', 'What a bear can smell'],
            ['ticks', ['Food and drinks, also closed cans', 'Garbage and empty bottles', 'The cooler, even when it is empty', 'Stove, pots and dishcloths', 'Pet food and bowls', 'Toothpaste, soap, sunscreen, lip balm, gum', 'Clothes that you wore while you cooked'], 2],
            ['small', 'If you meet a bear: stop, stay calm, do not run. Speak in a low voice, pick up small children, and back away slowly. Before you leave, read the advice of the park for its animals. Where bears live, carry bear spray within reach and learn how to use it, if the park allows it.'],
          ],
        };
      });

    // ---- 1703: campfires ----
    REF11.make(1703, 'trips-campfire', 'Campfires and leaving a clean site',
      'May you light a fire today? How to build a small one, watch it and put it out completely, and how to leave a site as if nobody had been there.',
      { web: 'drawn', group: 'trips', tags: 'seasons' },
      [['before', 'Before you light it'], ['build', 'A small, safe fire'], ['out', 'Putting it out completely'], ['clean', 'Leaving a clean site']],
      [],
      () => ({
        before: ['Before you light it',
          ['p', 'Many wildfires are started by people. Four questions come first. If the answer to one of them is no, cook on the stove and enjoy the stars: you see more of them without a fire.'],
          ['ticks', ['Is there no fire ban today, from the province or territory, the town or the park?', 'Is there a fire pit or a metal ring, and am I allowed to use it?', 'Is it calm? Wind carries sparks a long way.', 'Do I have a bucket of water and a shovel right here?'], 1],
          ['h', 'Where to look for a fire ban'],
          ['p', 'Look on the same day. A ban can begin at any hour, and it can be in force even after a little rain. A national park has its own rules, and so may a town: ask at the gate or call the town office.'],
          ['table', ['Where', 'Official page'], [5, 8], [
            ['Alberta', 'alberta.ca/fire-bans'], ['British Columbia', 'blog.gov.bc.ca/bcwildfire'], ['Manitoba', 'gov.mb.ca/wildfire'], ['New Brunswick', 'gnb.ca/firewatch'], ['Nova Scotia', 'novascotia.ca/burnsafe'], ['Ontario', 'ontario.ca/page/forest-fires'], ['Quebec', 'sopfeu.qc.ca'], ['Saskatchewan', 'saskpublicsafety.ca'], ['National parks', 'parks.canada.ca'],
            ['Anywhere else', 'Search for the words “fire ban” and the name of the place, and choose the page of the government.'],
          ], { shade: true }],
          ['small', 'During a ban, other things that burn may be forbidden too: charcoal, tiki torches, fireworks, sometimes also gas stoves. The page of the ban says which.'],
          ['h', 'What to burn'],
          ['dots', ['Buy dry firewood close to the place where you will burn it, and leave what is left over there. Insects that kill trees travel in firewood.', 'Do not cut or gather wood in a park. Dead wood is home and food for many animals.', 'Never burn plastic, cans, painted or treated wood, or garbage. The smoke is poisonous.', 'Never pour gasoline or other fuel on a fire.'], 1],
        ],
        build: ['A small, safe fire',
          ['p', 'An adult lights the fire and stays with it. Small is best: no more than half a metre high and half a metre wide. It gives enough heat to cook on, and you can put it out fast.'],
          ['pics', 3, 38, [
            [TRIPS.scenes.ring, '1. Make room', 'Use the fire pit. Clear away all that can burn for at least 1 metre around it. Set water and a shovel beside it.'],
            [TRIPS.scenes.lay3, '2. Lay it', 'Put crumpled paper or dry twigs in the middle. Lean thin sticks around it like a tent, with gaps for the air.'],
            [TRIPS.scenes.burn, '3. Let it grow', 'Light the paper low down, on the side the wind comes from. When the sticks burn, add thicker wood, one piece at a time.'],
          ]],
          ['h', 'While it burns'],
          ['ticks', ['Somebody who is awake and sober watches it all the time', 'Children stay at least one big step behind the chairs', 'Nobody runs or plays ball close to it', 'Long hair is tied back and scarves are tucked in', 'Chairs, tents and bags are well away from it', 'Burning sticks stay in the fire'], 2],
          ['h', 'If somebody gets burned'],
          ['steps', ['Take off rings and clothes near the burn, but nothing that sticks to it.', 'Cool it under cool running water for at least 10 minutes. No ice, no butter.', 'Cover it loosely with a clean cloth.', 'Get medical help for a burn that is larger than the palm of the hand, deep, or on the face, hands, feet or joints, and for any burn of a baby.']],
          ['h', 'If clothes catch fire'],
          ['p', '**Stop, drop and roll.** Stand still, drop to the ground, cover your face with your hands, and roll until the flames are out.'],
          ['h', 'If the fire gets away'],
          ['p', 'If you cannot put it out at once with your bucket, leave. Take everybody along and call 911 from a safe place. Say where you are: the number of the site, the road, the lake.'],
        ],
        out: ['Putting it out completely',
          ['p', 'Begin at least half an hour before you go to bed or leave. A fire that looks dead can stay hot under the ashes for many hours, and wind brings it back.'],
          ['pics', 2, 50, [
            [TRIPS.scenes.down, '1. Let it burn down', 'Add no more wood. When only embers are left, spread them out inside the pit.'],
            [TRIPS.scenes.pour, '2. Pour water', 'Pour slowly from the side, over all of it, also the edges. Keep your face away: the steam is hot.'],
            [TRIPS.scenes.stir, '3. Stir', 'Turn the ashes over with the shovel. Scrape the embers off the logs and the stones. Pour water again and stir again, until there is no smoke, no steam and no hissing.'],
            [TRIPS.scenes.feel, '4. Feel', 'Hold the back of your hand close to the ashes. If you feel no warmth, touch them. If anything is still warm, start again with the water.'],
          ]],
          ['warn', 'If it is too hot to touch, it is too hot to leave.'],
          ['dots', ['Do not only cover the fire with sand or earth. It goes on burning below, and somebody can step in it.', 'Do not count on rain or snow.', 'No water left? Stir in wet earth without roots or leaves, bit by bit, until all of it is cold.', 'Did you see smoke in the forest later? Call 911, or the wildfire number of the province.'], 1],
          ['h', 'The last look'],
          ['ticks', ['No smoke and no steam', 'No sound', 'No warmth in the ashes, the logs or the stones', 'The ground around the pit is cool too'], 2],
        ],
        clean: ['Leaving a clean site',
          ['p', 'The next people should find the place as you would like to find it. Give yourselves twenty minutes, and let everybody take a job.'],
          ['ticks', ['Fire is out and cold', 'Garbage and recycling are in the right bins, or in the car', 'Small things are picked up: bottle caps, twist ties, bits of plastic, bread crusts', 'Tent pegs are counted', 'Cords and washing lines are taken down from the trees', 'Food locker is empty and clean', 'Table and benches are wiped', 'Stones and logs are back where they were', 'Leftover firewood is stacked beside the pit', 'Everybody walks once more across the site, side by side, looking down'], 2],
          ['h', 'Six good habits outdoors'],
          ['table', ['Habit', 'What it means'], [4, 9], [
            ['Plan ahead', 'Know the rules, the weather and the way. Take only as much food as you will eat.'],
            ['Stay on hard ground', 'Walk on the path, also when it is muddy. Put the tent where nothing grows.'],
            ['Carry everything out', 'Apple cores and orange peels too. They take months to rot and draw animals.'],
            ['Leave what you find', 'Flowers, shells, stones and antlers stay. In a national park it is against the law to take them.'],
            ['Give animals room', 'Watch from far away. Never feed them.'],
            ['Think of the others', 'Quiet voices in the evening, dogs on a leash, room on the path.'],
          ], { shade: true }],
          ['h', 'When there is no toilet'],
          ['steps', ['Walk at least 60 metres, or 70 big steps, from water, paths and tents.', 'Dig a hole 15 to 20 cm deep, about as deep as your hand is long.', 'Fill it in again and cover it with leaves.', 'Take the toilet paper and all menstrual supplies back with you in a closed bag. Clean your hands.']],
        ],
      }));

    // ---- 1704: games for the way ----
    REF11.make(1704, 'trips-car-games', 'Games for the car and the bus',
      'Fifteen games that need nothing, or only a pencil: for small children, for older ones, and quiet ones for the bus. The driver does not play.',
      { web: true, group: 'tripGames', tags: 'class', grades: 'K3 46 79' },
      [['small', 'For everybody, from about 4 years'], ['older', 'From about 7 years'], ['quiet', 'Quiet games for the bus'], ['score', 'Paper to play on']],
      [],
      () => ({
        small: ['Games for everybody',
          ['warn', 'The driver does not play, does not count points and does not look for things. If it gets too loud, everybody is quiet until the driver says go on.'],
          ['cards', 2, [
            ['Colour hunt', ['**From 4 years. Two or more players.**', 'One player names a colour. All the others look for something of that colour outside. Whoever finds it first and says what it is names the next colour. Things inside the car do not count.']],
            ['Animal voices', ['**From 4 years. Two or more players.**', 'One player makes the sound of an animal. The others guess which it is. Make it harder with a cat that is angry, or a cow that is sleepy.']],
            ['I pack my bag', ['**From 5 years. Two or more players.**', 'The first player says: “I pack my bag and take a hat.” The next one repeats it and adds one thing, and so on. When somebody forgets, everybody helps. How long can the list get before it breaks?']],
            ['Count together', ['**From 4 years. Any number of players.**', 'Choose one thing: red trucks, cows, bridges. The whole car counts together. Guess first how many you will see before the next stop. Who was closest?']],
            ['Odd one out', ['**From 5 years. Two or more players.**', 'Say four words, such as apple, pear, chair, plum. Which one does not belong? Any answer counts if the player can say why.']],
            ['The slow song', ['**From 4 years. Two or more players.**', 'Hum the first notes of a song that everybody knows. Go on, note by note, until somebody guesses it. Then all sing it, very slowly or in whispers.']],
          ]],
          ['note', 'Does somebody feel sick? Stop the game, open a window and look far ahead at the horizon. Looking at a page or a screen makes it worse.'],
        ],
        older: ['Games from about 7 years',
          ['cards', 2, [
            ['Alphabet road', ['**From 7 years. Two or more players.**', 'Find the letters of the alphabet in order on signs and trucks: first an A, then a B. Say the word you found it in. Each sign can be used by one player only. For a shorter game, all look together.']],
            ['Twenty questions', ['**From 7 years. Two or more players.**', 'Think of an animal, a thing or a place. The others may ask 20 questions that you answer with yes or no. Good first questions cut the choice in half: “Is it alive?” “Is it bigger than a shoe?”']],
            ['Plate words', ['**From 8 years. Two or more players.**', 'Read the letters on the licence plate of a parked or passing car. Make a word that has them in the same order: from R, T, N make “return”. No word? Make a silly sentence with those first letters.']],
            ['No yes, no no', ['**From 7 years. Two players at a time.**', 'Ask the other player questions for one minute. They must answer, but may not say yes, no, or nod. Then change places.']],
            ['Word chain', ['**From 7 years. Two or more players.**', 'Choose a subject, such as animals or food. Each word begins with the last letter of the one before: tiger, rabbit, turtle. No word may come twice.']],
            ['One sentence each', ['**From 7 years. Two or more players.**', 'Tell a story together. Each player adds one sentence. Every third sentence begins with “But then”. Somebody in the story must pass through the next town you see.']],
          ]],
        ],
        quiet: ['Quiet games for the bus',
          ['p', 'On a bus there are people who sleep, read or work. These games are played in whispers, and you stay in your seat with your belt on, if there is one.'],
          ['cards', 1, [
            ['The minute in your head', ['**From 6 years. Two or more players, and one watch.**', 'Close your eyes. The player with the watch says go. Raise your hand when you think that one minute is over. Who was closest? Try it again: most people get better.']],
            ['Draw it blind', ['**From 6 years. Two players, paper and pencil.**', 'Whisper to your partner how to draw something, but not what it is: “First a big circle, then two triangles on top.” Can they guess what they are drawing?']],
            ['Five short words', ['**From 8 years. Two or more players, paper and pencil.**', 'Write a long word, such as the name of the place you are going to. Who finds five shorter words made of its letters? Each letter may be used only as often as it is there.']],
          ]],
          ['h', 'How to share a game with everybody'],
          ['dots', ['Let the youngest go first, or let two play as a team.', 'Say the answer out loud for somebody who cannot see the window well.', 'Somebody who does not want to play may listen, or keep the score.', 'Stop while it is still good. Six short games are better than one long one.'], 2],
        ],
        score: ['Paper to play on',
          ['h', 'Points'],
          ['table', ['Player', 'Game 1', 'Game 2', 'Game 3', 'Game 4', 'Game 5', 'Total'], [5, 2, 2, 2, 2, 2, 2], [1, 2, 3, 4].map(n => [TX('Player {1}:', n), '', '', '', '', '', '']), { high: 9, bold: false }],
          ['h', 'Alphabet road: write the word you found'],
          // i18n-skip-start
          ['table', null, [1, 6, 1, 6, 1, 6], Array.from({ length: 9 }, (_, i) => [0, 9, 18].flatMap(add => { const at = i + add; return at < 26 ? [String.fromCharCode(65 + at), ''] : ['–', '']; })), { size: 0.86 }],
          // i18n-skip-end
          ['h', 'Count together: make a stroke for each one'],
          ['table', ['What we count', 'Our guess', 'Strokes', 'How many'], [5, 2, 8, 2], ['Cows', 'Bridges', 'Red trucks', 'Motorcycles', 'Our own:'].map(name => [name, '', '', '']), { size: 0.95 }],
        ],
      }));

    // ---- 1705: scavenger hunts; a setting chooses the place ----
    REF11.make(1705, 'trips-hunts', 'Scavenger hunts',
      'Things to look for in the city, in the forest, at the beach, in winter and indoors. Look, listen and tick; everything stays where it is.',
      { web: 'drawn', group: 'tripGames', tags: 'class seasons animals plants', grades: 'K3 46' },
      [['list', 'Things to find'], ['senses', 'With all your senses'], ['draw', 'My best find']],
      [pSel('place', 'The place', 'forest', [['city', 'City'], ['forest', 'Forest or park'], ['beach', 'Beach'], ['winter', 'Winter'], ['indoors', 'Indoors']])],
      (K, get) => {
        const hunts = {
          city: ['Scavenger hunt: in the city', 'Stay with your group. Stop walking before you look around, and cross the street only with your adult.',
            ['A door that is red', 'A number bigger than 100', 'A clock', 'A bicycle that is locked', 'A word in another language', 'A tree with a fence or a grid around it', 'A dog on a leash', 'Something made of glass that is taller than you', 'A picture painted on a wall', 'A place to sit', 'A street with the name of a person', 'Something round on a building', 'A bird on a roof or a wire', 'A fire hydrant', 'A flag', 'A flower growing in a crack', 'Somebody at work outdoors', 'A shop window with something blue'],
            ['Find three sounds that come from machines and one that does not.', 'Find something to read with your fingers, such as raised letters or the dots of braille.', 'Sniff: what is somebody cooking?', 'Find the tallest thing and the smallest thing you can see from one spot.'],
            ['Find a building that is older than your grandparents. How can you tell?', 'Find something that has been repaired.']],
          forest: ['Scavenger hunt: in the forest or park', 'Stay on the path and within sight of your adult. Do not eat anything you find, and do not touch mushrooms.',
            ['A leaf with teeth along its edge', 'A leaf with a smooth edge', 'A cone', 'Bark that is rough', 'Bark that is smooth', 'Moss', 'A feather on the ground', 'A hole that could be somebody’s home', 'A spider’s web', 'Something that an animal has nibbled', 'A tree that has fallen', 'A stone with two colours', 'A seed that can fly', 'An insect with wings', 'A mushroom, only to look at', 'A track in the mud', 'A nest, seen from far away', 'A place where water has been'],
            ['Close your eyes for one minute. How many different sounds do you hear?', 'Touch the bark of two trees. Which one would you know again with your eyes closed?', 'Smell the earth, then a fir or a pine. Which do you like better?', 'Look up: how many greens can you see?'],
            ['Find something that will not be here in winter.', 'Find two living things that help each other.']],
          beach: ['Scavenger hunt: at the beach', 'Stay out of the water unless your adult is in it with you. Do not touch jellyfish, dead animals or sharp things.',
            ['A shell with stripes', 'A shell with a hole in it', 'A stone that is perfectly smooth', 'A stone with a ring around it', 'A piece of wood shaped by the water', 'A feather', 'Footprints of a bird', 'Footprints of a person with big feet', 'Seaweed or water plants', 'Something the wind has moved', 'A boat', 'A bird that is fishing', 'A small hole in the sand', 'Wavy lines in the sand', 'Something white that is not a shell', 'A line that shows how high the water came', 'A plant that grows in sand', 'Something that does not belong here'],
            ['Listen to the waves. Count how many come in one minute.', 'Feel dry sand and wet sand. Which one would you use for a castle?', 'Where does the wind come from? Turn until you feel it on both ears.', 'Look at the edge of the water: how many blues can you see?'],
            ['Find out what the birds are eating.', 'If your adult says yes, put on gloves and pick up five pieces of garbage. This is the only thing that you take away.']],
          winter: ['Scavenger hunt: in winter', 'Dress warmly and go inside when your fingers or toes hurt. Stay off the ice of lakes, ponds and rivers unless an adult knows that it is open for walking.',
            ['An icicle, seen from the side and not from below', 'Tracks of a bird', 'Tracks of an animal with four feet', 'Tracks of a sled or a ski', 'A tree with no leaves', 'A tree that is still green', 'Berries that are left on a bush', 'A snowbank taller than you', 'Snow that sparkles', 'Snow that is not white', 'A bud that waits for spring', 'Smoke or steam', 'A bird', 'A red hat', 'Your own shadow', 'Ice with bubbles or patterns in it', 'A snow figure that somebody made', 'A shovel'],
            ['Stand still. Is it quieter than in summer? What can you hear?', 'Catch a snowflake on your sleeve and look at it closely. How many points does it have?', 'Step on fresh snow, then on old snow. Which one squeaks?', 'Breathe out. When can you see your breath?'],
            ['Follow a track for twenty steps. What was the animal doing?', 'Find the warmest spot outdoors, out of the wind and in the sun.']],
          indoors: ['Scavenger hunt: indoors', 'Look with your eyes. Do not open cupboards or go into rooms that are not yours without asking.',
            ['Something older than you', 'Something that ticks or hums', 'Something with exactly four legs', 'Something that opens and closes', 'Something soft and grey', 'A picture of an animal', 'A word with more than ten letters', 'Something made of wood', 'Something from another country', 'A thing with a button on it', 'Something that gives light', 'Three things that are round', 'Something that smells good', 'Something you can see yourself in', 'Something that belongs to somebody else', 'A pattern with stripes', 'Something that was a gift', 'A thing you have never noticed before'],
            ['Close your eyes and listen: what does the building sound like?', 'Find the coldest thing in the room, then the warmest. Use the back of your hand, and stay away from the stove.', 'Touch five things in the dark or with your eyes closed. Name them.', 'Lie on the floor. What do you see from there that you never see?'],
            ['Find something that you could repair.', 'Find something that is used for a job it was not made for.']],
        };
        const [title, rule, things, senses, hard] = hunts[get('place')] || hunts.forest;
        return {
          list: [title,
            ['fields', 2, ['Hunter:', 'Date and place:']],
            ['note', ['**Look, do not pick.** Tick what you find and leave it where it is, for the animals and for the next hunters.', rule]],
            ['ticks', things, 2],
            ['h', 'For sharp eyes'], ['ticks', hard, 1],
            ['h', 'I also found'], ['lines', 2],
          ],
          senses: ['With all your senses',
            ['p', 'Eyes are quick. The other senses need more time. Take one minute for each of these.'],
            ['ticks', senses, 1],
            ['lines', 3, 'What surprised me most:'],
            ['h', 'Ways to play'],
            ['table', ['Who', 'How'], [4, 9], [
              ['Small children', 'Choose six things from the list. An adult reads them out one at a time, and all look together.'],
              ['Two teams', 'Both teams look for the same things and meet after 20 minutes. Then each team shows the other its best find.'],
              ['Everybody together', 'One list for the whole group. The goal is to find all of it before it is time to go.'],
              ['Somebody who stays seated', 'Sit in one spot with a wide view. Half of the things can be found from there.'],
              ['With a camera', 'Take a photo of each thing from very close. Later, the others guess what it is.'],
            ], { shade: true }],
          ],
          draw: ['My best find',
            ['p', 'Choose one thing from the hunt. Look at it for a whole minute before you draw, then draw it as large as the box.'],
            ['draw', 112, (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 3)],
            ['fields', 1, ['This is:', 'I found it:', 'It feels, smells or sounds like:', 'I would like to know:']],
          ],
        };
      });

    // ---- 1706: a journal, one page for each day ----
    REF11.make(1706, 'trips-journal', 'My trip journal',
      'A page to fill in before the trip, one page for each day with room to write, draw and glue in tickets, and a last page for when you are home again.',
      { web: 'drawn', group: 'trips', tags: 'class', grades: 'K3 46 79' },
      [['start', 'Before we leave'], ['days', 'A page for each day'], ['end', 'Home again']],
      [pNum('length', 'Number of days', 3, 1, 21), pSel('kind', 'Each day', 'both', [['both', 'Writing and drawing'], ['draw', 'More room to draw'], ['write', 'More room to write']])],
      (K, get) => {
        const { say, num, round, line } = K, tell = K.TX, many = Math.max(1, Math.min(21, Math.round(+get('length')) || 3)), kind = get('kind'), SAYS = ['The weather:', 'I felt:', 'Draw, or glue in a ticket, a leaf that fell or a photo'];
        const frame = (x, y, wide, tall) => K.box(x, y, wide, tall, '#fff', 3), room = (x, y, wide, tall) => frame(x, y, wide, tall) + say(SAYS[2], x + 4, y + 6.5, K.fitSize(SAYS[2], 3.6, wide - 8, 400), 400, 'start', '#55627a');
        // i18n-skip-start
        const { YELLOW, BLUE, NONE } = TRIPS, pen = 'stroke="#1b2333" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" fill="#fff"';
        const rays = Array.from({ length: 8 }, (_, i) => { const turn = i * Math.PI / 4; return `<path d="M${num(9 * Math.cos(turn))} ${num(9 * Math.sin(turn))}L${num(12 * Math.cos(turn))} ${num(12 * Math.sin(turn))}"/>`; }).join(''), cloud = '<path d="M-9 5q-5 0-5-4.500 0-4 4-4.500 1-6 7-6 4 0 5.500 3.500 5.500-.500 6 4 4.500 1 4.500 4.500 0 3-4 3z"/>';
        const weather = [`<circle r="6" ${YELLOW}/>${rays}`, `<g transform="translate(4 -5) scale(.8)"><circle r="6" ${YELLOW}/>${rays}</g><g transform="translate(-1 4)">${cloud}</g>`, cloud, `<g transform="translate(0 -4)">${cloud}</g><path stroke="#3a7ab0" d="M-7 5l-2 5M0 5l-2 5M7 5l-2 5"/>`, `<g transform="translate(0 -4)">${cloud}</g><path d="M-7 5v5M-9.200 6.300l4.400 2.400M-9.200 8.700l4.400-2.400M4 5v5M1.800 6.300l4.400 2.400M1.800 8.700l4.400-2.400"/>`, `<path ${NONE} d="M-12-3H5q5 0 5-4t-4-4-3 3M-12 2h20q5 0 5 4t-4 4-3-3M-8 7H0"/>`];
        const faces = ['M-4.500 2q4.500 6 9 0', 'M-4 3.500h8', 'M-4.500 5q4.500-5 9 0'];
        const signs = (x, y, wide, tall) => {
          const mid = y + tall / 2, one = K.wideOf(K.inLang(SAYS[0]), 4) + 3, two = K.wideOf(K.inLang(SAYS[1]), 4) + 3, room = (wide - one - two - 6) / 9;
          return say(SAYS[0], x, mid + 1.4, 4) + weather.map((art, i) => K.place(x + one + room * (i + 0.5), mid, `<g ${pen}>${art}</g>`, 0.46)).join('') + say(SAYS[1], x + one + room * 6 + 6, mid + 1.4, 4)
            + faces.map((mouth, i) => { const at = x + one + room * 6 + 6 + two + room * (i + 0.5); return K.place(at, mid, `<g ${pen}><circle r="9" ${YELLOW}/><circle cx="-3" cy="-2.500" r=".9" fill="#1b2333"/><circle cx="3" cy="-2.500" r=".9" fill="#1b2333"/><path ${NONE} d="${mouth}"/></g>`, 0.6); }).join('');
        };
        // i18n-skip-end
        const page = day => [
          ['h', tell('Day {1}', day)],
          ['fields', 2, [tell('Date of day {1}:', day), tell('Where we were on day {1}:', day)]],
          ['draw', 14, signs],
          ...(kind === 'draw' ? [['draw', 146, room], ['lines', 2, tell('Day {1}, the best thing:', day)]]
            : kind === 'write' ? [['lines', 8, tell('Day {1}, what happened:', day)], ['lines', 3, tell('Day {1}, the best moment:', day)], ['lines', 2, tell('Day {1}, something I learned:', day)], ['lines', 2, tell('Day {1}, tomorrow I hope:', day)]]
              : [['lines', 4, tell('Day {1}, the best moment:', day)], ['draw', 98, room], ['lines', 2, tell('Day {1}, something new that I saw, ate or heard:', day)]]),
        ];
        return {
          start: ['My trip journal',
            ['fields', 2, ['My name:', 'My age:', 'I am going to:', 'From and to (dates):', 'I travel with:', 'We go by:']],
            ['lines', 2, 'I look forward to:'],
            ['lines', 2, 'I am a little nervous about:'],
            ['lines', 2, 'Three words in the language of the place, or three things I want to find out:'],
            ['h', 'I think it will look like this'],
            ['draw', 66, frame],
            ['small', 'Write or draw a little every evening, or on the way home. Two lines are enough. Your journal is yours: you choose who may read it.'],
          ],
          days: ['Day by day', ...Array.from({ length: many }, (_, i) => [...(i ? [['page']] : []), ...page(i + 1)]).flat()],
          end: ['Home again',
            ['h', 'The best of the whole trip'],
            ['table', ['', 'My answer'], [5, 9], ['The best day', 'The best food', 'The funniest moment', 'The most beautiful place', 'Somebody I met', 'The strangest thing', 'What I missed from home', 'What I will tell my friends'].map(name => [name, '']), { high: 11.5 }],
            ['lines', 2, 'Something I can do now that I could not do before:'],
            ['h', 'A postcard to myself'],
            ['draw', 58, (x, y, wide, tall) => frame(x, y, wide, tall) + line(x + wide / 2, y + 6, x + wide / 2, y + tall - 6, 0.4) + K.box(x + wide - 24, y + 6, 18, 22, '#fff', 0) + [34, 42, 50].map(low => line(x + wide / 2 + 8, y + low, x + wide - 8, y + low, 0.3, '#8a96a8')).join('')],
            ['small', 'Write on the left what you want to remember in a year. Draw a stamp on the right.'],
          ],
        };
      });

    // ---- 1707: bingo with pictures ----
    REF11.make(1707, 'trips-bingo', 'Road trip bingo with pictures',
      'Bingo cards with 32 pictures of things to see from the window. Every card is different, and a setting makes new ones. Cross out what you see.',
      { web: 'drawn', group: 'tripGames', tags: 'class', grades: 'K3 46' },
      [['cards', 'Bingo cards'], ['rules', 'How to play'], ['all', 'All the pictures', false]],
      [pNum('many', 'Number of cards', 4, 1, 30), pSel('size', 'Pictures on a card', '5', [['3', '9 pictures'], ['4', '16 pictures'], ['5', '24 pictures and a free star']]), pNum('set', 'Set of cards', 1, 1, 999)],
      (K, get) => {
        const NAMES = { cow: 'Cow', horse: 'Horse', sheep: 'Sheep', dog: 'Dog', bird: 'Bird', fir: 'Fir tree', flowers: 'Flowers', cloud: 'White cloud', hill: 'Mountain', water: 'Lake or river', bridge: 'Bridge', lights: 'Traffic light', truck: 'Truck', bus: 'Bus', motorbike: 'Motorcycle', bicycle: 'Bicycle', tractor: 'Tractor', barn: 'Barn', tower: 'Water tower', train: 'Train', plane: 'Airplane', boat: 'Boat', pump: 'Gas pump', camper: 'Camper', flag: 'Flag', turbine: 'Wind turbine', ambulance: 'Ambulance', cone: 'Traffic cone', crane: 'Crane', slide: 'Playground', crossing: 'Railway crossing', hay: 'Hay bales' };
        const side = +get('size') || 5, many = Math.max(1, Math.min(30, Math.round(+get('many')) || 1)), set = Math.max(1, Math.round(+get('set')) || 1), FREE = 'Free';
        // i18n-skip-start
        const names = Object.keys(NAMES), star = Array.from({ length: 10 }, (_, i) => { const turn = i * Math.PI / 5 - Math.PI / 2, far = i % 2 ? 5 : 12; return `${i ? 'L' : 'M'}${(far * Math.cos(turn)).toFixed(2)} ${(far * Math.sin(turn)).toFixed(2)}`; }).join('') + 'z';
        const card = number => { const list = K.chance(set * 1000 + number).some(names, side * side - (side === 5 ? 1 : 0)); if (side === 5) list.splice(12, 0, ''); return list; };
        const grid = list => (x, y, wide, tall) => {
          const cell = Math.min(wide, tall) / side, left = x + (wide - cell * side) / 2;
          return list.map((name, i) => {
            const at = left + (i % side) * cell, top = y + Math.floor(i / side) * cell, size = K.fitSize(name ? NAMES[name] : FREE, cell * 0.105, cell - 3, 600);
            return K.box(at, top, cell, cell, name ? '#fff' : '#fdf3cf', 0) + (name ? TRIPS.bingo[name](at + cell * 0.12, top + cell * 0.05, cell * 0.76, cell * 0.74) : K.place(at + cell / 2, top + cell * 0.42, `<path d="${star}" fill="#f6d466" stroke="#1b2333" stroke-width=".8" stroke-linejoin="round"/>`, cell / 36)) + K.say(name ? NAMES[name] : FREE, at + cell / 2, top + cell * 0.93, size, 600, 'middle');
          }).join('');
        };
        // i18n-skip-end
        return {
          cards: ['Road trip bingo', ...Array.from({ length: many }, (_, i) => [...(i ? [['page']] : []), ['h', K.TX('Card {1}', i + 1)], ['draw', 180, grid(card(i + 1))], ['small', 'Cross out what you see. A whole row across, down or from corner to corner is a bingo.']]).flat()],
          rules: ['How to play',
            ['p', 'For two or more players, from about 4 years. Each player needs a card and a pencil. The driver does not play.'],
            ['steps', ['Look out of the window. When you see something on your card, say it out loud and cross it out.', 'The others may cross it out too if they have it and can still see it.', 'The first player with a full row calls “bingo”. A row goes across, down or from corner to corner.', 'Go on. Who has two rows? How many pictures can you all find together before you arrive?']],
            ['h', 'Other ways to play'],
            ['dots', ['**All together.** Put one card in the middle. The whole group tries to find every picture.', '**Four corners.** Only the corners count.', '**The full card.** Good for a long trip. Keep the card for the way back.', '**With words.** Say the name in another language that somebody in the car speaks before you cross it out.', '**In the classroom.** One person draws the pictures from a hat and shows them. Use the page with all the pictures and cut it apart.'], 1],
            ['h', 'To use a card again'],
            ['p', 'Slip it into a clear plastic sleeve and write with a dry-erase marker, or cover the pictures with bits of sticky note.'],
          ],
          all: ['All the pictures', ['pics', 6, 26, names.map(name => [TRIPS.bingo[name], NAMES[name]])]],
        };
      });
