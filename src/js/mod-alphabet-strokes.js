    // V10: Printing the alphabet. Made by tools/models/convert.js from its working model: change the model or tools/models/models.js, then convert again.
    MODEL10.make(920, 'alphabet-strokes', 'Printing the alphabet', 'Teaching',
      'Every letter shows where each stroke starts, its number, and an arrow for its direction. Use the charts on the wall or on desks. The practice page is for one letter at a time: look, trace, then write.',
      [pBool('pairs', 'Capital and small letters together', true),
        pBool('capitals', 'Capital letters, larger', false),
        pBool('small', 'Small letters, larger', false),
        pBool('digits', 'Numbers 0 to 9', true),
        pBool('practice', 'Practice page', true),
        pSel('letter', 'Letter or number', 'A', [['A', 'Aa'], ['B', 'Bb'], ['C', 'Cc'], ['D', 'Dd'], ['E', 'Ee'], ['F', 'Ff'], ['G', 'Gg'], ['H', 'Hh'], ['I', 'Ii'], ['J', 'Jj'], ['K', 'Kk'], ['L', 'Ll'], ['M', 'Mm'], ['N', 'Nn'], ['O', 'Oo'], ['P', 'Pp'], ['Q', 'Qq'], ['R', 'Rr'], ['S', 'Ss'], ['T', 'Tt'], ['U', 'Uu'], ['V', 'Vv'], ['W', 'Ww'], ['X', 'Xx'], ['Y', 'Yy'], ['Z', 'Zz'], '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', ['all', 'All 26 letters'], ['allDigits', 'All 10 numbers']]),
        pSel('size', 'Line size', '8.5', [['11', 'Kindergarten: 22 mm'], ['8.5', 'Grade 1: 17 mm'], ['6.5', 'Grade 2: 13 mm'], ['5', 'Grade 3: 10 mm']]),
        pBool('dots', 'Dot where each stroke starts', true),
        pBool('traceArrows', 'Arrows on the first letter to trace (not on the Grade 3 lines, which are too small)', true),
        Object.assign(pSel('inkSet', 'Arrows and numbers', '#1f5fa8', [['#1b2a41', 'Black'], ['#1f5fa8', 'Blue'], ['#b5371f', 'Red']]), { at: 'ink' })],
      {  },
      /* i18n-words: [] */
      // i18n-model-code
      '<div><div><fieldset><label class="tick"><input type="checkbox" id="pairs" checked></label><label class="tick"><input type="checkbox" id="capitals"></label><label class="tick"><input type="checkbox" id="small"></label><label class="tick"><input type="checkbox" id="digits" checked></label></fieldset></div><div><fieldset><label class="tick"><input type="checkbox" id="practice" checked></label></fieldset><div><label><select id="letter"></select></label><label><select id="size"><option value="11"></option><option value="8.5" selected></option><option value="6.5"></option><option value="5"></option></select></label></div></div><div><fieldset><label class="tick"><input type="checkbox" id="dots" checked></label><label class="tick"><input type="checkbox" id="traceArrows" checked></label></fieldset><label><select id="ink"><option value="#1b2a41"></option><option value="#1f5fa8" selected></option><option value="#b5371f"></option></select></label></div></div><div></div></div>',
      function (K) {
'use strict'; const { PW, PH, LEFT, RIGHT, WIDE, MID, INK, GREY, PALE, find, num, pen, FACE, safe, wideOf, say, draw1, line, box, round, place, fitSize, lines, flow, Page, table, clock, chance, document, window, print, setTimeout, clearTimeout, addEventListener, held10, inLang, TX, locale10, short10, dots10 } = K;
// Shared drawing kit. All sizes are millimetres on a letter page.

// Text with **bold** words and {20} for a blank line 20 mm wide. A word such as ~10~ keeps its spaces.

// A table: widths are shares, rows are lists of words.

// A clock face with hands.

// Letter units: baseline 0, middle line 1, top line 2, tails to -1. M move, L line, C curve, A circle arc (centre, radius, from, to), E ellipse arc.
// A stroke: path, words to say, then its arrow: side (1 = left of the pen's direction, -1 = right), start and end as shares of the stroke, and the number's place if it is not at the tail of the arrow.
const LETTERS={
A:[1.4,['M .7 2L 0 0',TX('Slant down left.'),-1,.17,.8,.39,1.97],['M .7 2L 1.4 0',TX('Slant down right.'),1,.17,.8,1.01,1.97],['M .25 .7L 1.15 .7',TX('Slide across.'),-1,.38,.84,.42,.41]],
B:[1.25,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 2L .6 2A .6 1.5 .5 90 -90L 0 1',TX('Curve out and in.'),1,.18,.56,.2,2.24],['M 0 1L .7 1A .7 .5 .5 90 -90L 0 0',TX('Curve out and in again.'),1,.49,.8,1.34,.98]],
C:[1.7,['E .95 1 .95 1 45 315',TX('Curve back and around.'),-1,.165,.42,1.14,2.24]],
D:[1.35,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 2L .4 2E .4 1 .95 1 90 -90L 0 0',TX('Curve around to the bottom.'),1,.1,.45,.16,2.24]],
E:[1,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 2L 1 2',TX('Slide across.'),1,.36,.94,.16,2.24],['M 0 1L .8 1',TX('Slide across.'),1,.44,1.02,.2,1.24],['M 0 0L 1 0',TX('Slide across.'),1,.36,.94,.2,.24]],
F:[1,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 2L 1 2',TX('Slide across.'),1,.36,.94,.16,2.24],['M 0 1L .8 1',TX('Slide across.'),1,.44,1.02,.2,1.24]],
G:[1.9,['E .95 1 .95 1 40 360',TX('Curve back and around, up to the middle.'),-1,.16,.4,1.14,2.24],['M 1.1 1L 1.9 1',TX('Slide in to meet it.'),1,.12,.72,.92,1.18]],
H:[1.2,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 1.2 2L 1.2 0',TX('Pull down.'),1,.13,.88],['M 0 1L 1.2 1',TX('Slide across.'),1,.32,.84,.22,1.24]],
I:[.9,['M .45 2L .45 0',TX('Pull down.'),-1,.28,.84,.22,1.68],['M 0 2L .9 2',TX('Slide across.'),1,.3,1,.1,2.24],['M 0 0L .9 0',TX('Slide across.'),-1,.3,1,.1,-.24]],
J:[1,['M 1 2L 1 .5A .5 .5 .5 0 -180',TX('Pull down. Curve left.'),1,.08,.52]],
K:[1.2,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 1.15 2L 0 .9',TX('Slant in.'),-1,.22,.7,.98,2.18],['M 0 .9L 1.2 0',TX('Slant out.'),1,.38,.94,.48,.95]],
L:[1,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 0L 1 0',TX('Slide across.'),1,.4,1,.22,.24]],
M:[1.6,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 1.6 2L 1.6 0',TX('Pull down.'),1,.13,.88],['M 0 2L .8 .5',TX('Slant down to the middle.'),1,.3,.66,.37,1.88],['M 1.6 2L .8 .5',TX('Slant down to meet it.'),-1,.3,.66,1.23,1.88]],
N:[1.3,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 1.3 2L 1.3 0',TX('Pull down.'),1,.13,.88],['M 0 2L 1.3 0',TX('Slant down.'),1,.22,.74,.39,1.88]],
O:[1.9,['E .95 1 .95 1 90 450',TX('Curve back and all the way around.'),-1,.03,.26,1.12,2.24]],
P:[1.1,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 2L .5 2E .5 1.5 .58 .5 90 -90L 0 1',TX('Curve out and in.'),1,.14,.55,.18,2.24]],
Q:[1.9,['E .95 1 .95 1 90 450',TX('Curve back and all the way around.'),-1,.03,.26,1.12,2.24],['M 1.1 .55L 1.8 -.1',TX('Slant down.'),-1,.02,.33,.82,.68]],
R:[1.2,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 2L .5 2E .5 1.5 .58 .5 90 -90L 0 1',TX('Curve out and in.'),1,.14,.55,.18,2.24],['M .45 1L 1.15 0',TX('Slant down.'),1,.48,.94,.9,.85]],
S:[1.2,['M 1.12 1.68C .98 1.9 .8 2 .58 2C .3 2 .1 1.8 .1 1.52C .1 1.22 .36 1.11 .62 1.02C .92 .92 1.16 .8 1.16 .5C 1.16 .2 .92 0 .6 0C .34 0 .14 .12 .04 .36',TX('Curve back. Curve forward.'),-1,.15,.34,.8,2.26]],
T:[1.2,['M .6 2L .6 0',TX('Pull down.'),-1,.26,.86,.36,1.68],['M 0 2L 1.2 2',TX('Slide across.'),1,.24,.86,.06,2.24]],
U:[1.25,['M 0 2L 0 .625E .625 .625 .625 .625 180 360L 1.25 2',TX('Pull down. Curve up.'),-1,.06,.42]],
V:[1.4,['M 0 2L .7 0',TX('Slant down right.'),-1,.16,.84,-.18,1.92],['M 1.4 2L .7 0',TX('Slant down to meet it.'),1,.16,.84,1.58,1.92]],
W:[2.1,['M 0 2L .52 0',TX('Slant down.'),-1,.14,.84],['M 1.05 2L .52 0',TX('Slant down to meet it.'),-1,.16,.62,.72,1.93],['M 1.05 2L 1.58 0',TX('Slant down.'),1,.16,.62,1.38,1.93],['M 2.1 2L 1.58 0',TX('Slant down to meet it.'),1,.14,.84]],
X:[1.3,['M 0 2L 1.3 0',TX('Slant down right.'),-1,.08,.4],['M 1.3 2L 0 0',TX('Slant down left.'),1,.08,.4]],
Y:[1.3,['M 0 2L .65 1',TX('Slant down to the middle.'),-1,.12,.74],['M 1.3 2L .65 1',TX('Slant down to meet it.'),1,.12,.9],['M .65 1L .65 0',TX('Pull down.'),-1,.34,.88,.42,.83]],
Z:[1.2,['M 0 2L 1.2 2L 0 0L 1.2 0',TX('Slide across. Slant down. Slide across.'),1,.05,.24,-.17,2.2,[[1,.31,.64],[-1,.76,.96]]]],
a:[1,['A .5 .5 .5 40 390',TX('Curve back and all the way around.'),-1,.15,.42,.76,1.2],['M 1 1L 1 0',TX('Pull down.'),1,.16,.86,1.26,1.1]],
b:[1,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['A .5 .5 .5 180 -180',TX('Curve forward, all the way around.'),1,.26,.5,.22,1.24]],
c:[.95,['A .5 .5 .5 40 320',TX('Curve back and around.'),-1,.16,.48,.76,1.2]],
d:[1,['A .5 .5 .5 40 390',TX('Curve back and all the way around.'),-1,.15,.42,.7,1.22],['M 1 2L 1 0',TX('Pull down.'),1,.13,.88]],
e:[1,['M 0 .5L 1 .5',TX('Slide across.'),1,.52,.8,.36,.73],['A .5 .5 .5 0 320',TX('Curve back and around.'),-1,.26,.52,.76,1.2]],
f:[.9,['A .62 1.6 .32 30 180L .3 0',TX('Curve back. Pull down.'),-1,.12,.42,.94,2.12],['M 0 1L .8 1',TX('Slide across.'),-1,.56,1.06,-.18,1]],
g:[1,['A .5 .5 .5 40 390',TX('Curve back and all the way around.'),-1,.15,.42,.76,1.2],['M 1 1L 1 -.5A .55 -.5 .45 0 -160',TX('Pull down. Curve left.'),1,.06,.56,1.26,1.12]],
h:[1,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M 0 .5A .5 .5 .5 180 0L 1 0',TX('Curve up and over. Pull down.'),1,.37,.8,.22,1.24]],
i:[.2,['M .1 1L .1 0',TX('Pull down.'),-1,.16,.88],['D .1 1.5',TX('Dot.'),0]],
j:[.7,['M .7 1L .7 -.6A .25 -.6 .45 0 -160',TX('Pull down. Curve left.'),1,.06,.56],['D .7 1.5',TX('Dot.'),0]],
k:[.95,['M 0 2L 0 0',TX('Pull down.'),-1,.13,.88],['M .85 1L 0 .42',TX('Slant in.'),-1,.24,.68,.82,1.25],['M 0 .42L .95 0',TX('Slant out.'),1,.76,1.14,.6,.49]],
l:[.2,['M .1 2L .1 0',TX('Pull down.'),-1,.13,.88]],
m:[1.7,['M 0 1L 0 0',TX('Pull down.'),-1,.16,.86],['M 0 .575A .425 .575 .425 180 0L .85 0',TX('Curve up and over. Pull down.'),1,.31,.52,.16,1.24],['M .85 .575A 1.275 .575 .425 180 0L 1.7 0',TX('Curve up and over. Pull down.'),1,.32,.8,1.03,1.26]],
n:[1,['M 0 1L 0 0',TX('Pull down.'),-1,.16,.86],['M 0 .5A .5 .5 .5 180 0L 1 0',TX('Curve up and over. Pull down.'),1,.37,.8,.22,1.24]],
o:[1,['A .5 .5 .5 90 450',TX('Curve back and all the way around.'),-1,.03,.28,.7,1.22]],
p:[1,['M 0 1L 0 -1',TX('Pull down.'),-1,.08,.88],['A .5 .5 .5 180 -180',TX('Curve forward, all the way around.'),1,.26,.5,.22,1.24]],
q:[1,['A .5 .5 .5 40 390',TX('Curve back and all the way around.'),-1,.15,.42,.76,1.2],['M 1 1L 1 -1',TX('Pull down.'),1,.08,.88,1.26,1.12]],
r:[.8,['M 0 1L 0 0',TX('Pull down.'),-1,.16,.86],['M 0 .55A .45 .55 .45 180 50',TX('Curve up and over.'),1,.64,1.04,.22,1.24]],
s:[.8,['M .72 .82C .64 .94 .52 1 .39 1C .21 1 .08 .9 .08 .76C .08 .6 .24 .56 .41 .51C .6 .46 .76 .4 .76 .25C .76 .1 .6 0 .41 0C .25 0 .12 .06 .05 .18',TX('Curve back. Curve forward.'),-1,.18,.35,.56,1.25]],
t:[.8,['M .4 1.7L .4 0',TX('Pull down.'),-1,.06,.3],['M 0 1L .8 1',TX('Slide across.'),-1,.68,1.12,-.18,1]],
u:[1,['M 0 1L 0 .5A .5 .5 .5 180 360L 1 1',TX('Pull down. Curve up.'),-1,.06,.42],['M 1 1L 1 0',TX('Pull down.'),1,.16,.86]],
v:[1,['M 0 1L .5 0',TX('Slant down right.'),-1,.14,.8],['M 1 1L .5 0',TX('Slant down to meet it.'),1,.14,.8]],
w:[1.7,['M 0 1L .425 0',TX('Slant down.'),-1,.14,.8],['M .85 1L .425 0',TX('Slant down to meet it.'),-1,.3,.66,.62,1.12],['M .85 1L 1.275 0',TX('Slant down.'),1,.3,.66,1.08,1.12],['M 1.7 1L 1.275 0',TX('Slant down to meet it.'),1,.14,.8]],
x:[.95,['M 0 1L .95 0',TX('Slant down right.'),-1,.06,.4],['M .95 1L 0 0',TX('Slant down left.'),1,.06,.4]],
y:[1,['M 0 1L .6 0',TX('Slant down right.'),-1,.14,.8],['M 1 1L .2 -1',TX('Slant down left.'),1,.08,.82]],
z:[.85,['M 0 1L .85 1L 0 0L .85 0',TX('Slide across. Slant down. Slide across.'),1,.05,.28,-.17,1.2,[[1,.36,.57],[-1,.76,.99]]]],
1:[.3,['M .15 2L .15 0',TX('Pull down.'),-1,.13,.88]],
2:[1.1,['M .06 1.5C .1 1.82 .3 2 .56 2C .86 2 1.06 1.8 1.06 1.5C 1.06 1.2 .86 1 .62 .72L 0 0',TX('Curve around. Slant down.'),1,.12,.42,-.06,1.86],['M 0 0L 1.1 0',TX('Slide across.'),1,.68,1.06,.57,.25]],
3:[1.1,['M .1 1.72C .2 1.9 .36 2 .56 2C .84 2 1.02 1.82 1.02 1.55C 1.02 1.26 .8 1.06 .46 1.06',TX('Curve around to the middle.'),1,.19,.55,.1,2.13],['M .46 1.06C .84 1.06 1.1 .86 1.1 .54C 1.1 .2 .86 0 .54 0C .3 0 .12 .1 .02 .3',TX('Curve around again.'),1,.26,.6,1.2,1.1]],
4:[1.15,['M 0 2L 0 .75',TX('Pull down.'),-1,.2,.94],['M 0 .75L 1.15 .75',TX('Slide across.'),-1,.32,.58,.16,.5],['M .85 2L .85 0',TX('Pull down.'),1,.13,.5]],
5:[1.1,['M .14 2L .1 1.12',TX('Pull down.'),-1,.24,.94],['M .1 1.12C .22 1.24 .38 1.3 .54 1.3C .88 1.3 1.1 1.04 1.1 .66C 1.1 .26 .86 0 .52 0C .3 0 .12 .1 .02 .28',TX('Curve around.'),1,.2,.46,.32,1.56],['M .14 2L 1 2',TX('Slide across.'),1,.38,.98,.3,2.24]],
6:[1.1,['M .92 1.98C .4 1.86 0 1.3 0 .6E .55 .6 .55 .6 180 540',TX('Curve down and all the way around.'),-1,.06,.26,1.02,2.2]],
7:[1.1,['M 0 2L 1.1 2',TX('Slide across.'),1,.16,.9,-.17,2.2],['M 1.1 2L .35 0',TX('Slant down.'),1,.2,.84,1.28,1.86]],
8:[1.1,['M .92 1.76C .84 1.92 .7 2 .54 2C .3 2 .13 1.84 .13 1.58C .13 1.3 .34 1.16 .56 1.06C .84 .94 1.06 .8 1.06 .5C 1.06 .2 .84 0 .55 0C .26 0 .04 .2 .04 .5C .04 .8 .26 .94 .54 1.06C .76 1.16 .95 1.3 .95 1.58C .95 1.65 .94 1.71 .92 1.76',TX('Curve back, then forward. Climb up to the start.'),-1,.07,.19,.78,2.25]],
9:[1.05,['E .54 1.45 .51 .55 35 395',TX('Curve back and all the way around.'),-1,.13,.4,.8,2.2],['M 1.05 1.75L 1.05 0',TX('Pull down.'),1,.16,.86,1.3,1.72]],
0:[1.2,['E .6 1 .6 1 90 450',TX('Curve back and all the way around.'),-1,.03,.26,.8,2.21]]};
const DEG=Math.PI/180,trail=path=>{const parts=path.match(/[MLCAED]|-?[\d.]+/g),out=[];let at=0,here=[0,0];const next=()=>+parts[at++];while(at<parts.length){const kind=parts[at++];if(kind==='D')return{dot:[next(),next()]};if(kind==='M'){here=[next(),next()];out.push(here)}else if(kind==='L'){const to=[next(),next()];for(let step=1;step<=24;step++)out.push([0,1].map(axis=>here[axis]+(to[axis]-here[axis])*step/24));here=to}else if(kind==='C'){const [one,two,to]=[[next(),next()],[next(),next()],[next(),next()]];for(let step=1;step<=20;step++){const go=step/20,rest=1-go;out.push([0,1].map(axis=>rest**3*here[axis]+3*rest*rest*go*one[axis]+3*rest*go*go*two[axis]+go**3*to[axis]))}here=to}else{const midX=next(),midY=next(),wide=next(),tall=kind==='E'?next():wide,from=next(),to=next(),many=Math.ceil(Math.abs(to-from)/5);for(let step=0;step<=many;step++){const turn=(from+(to-from)*step/many)*DEG;out.push([midX+wide*Math.cos(turn),midY+tall*Math.sin(turn)])}here=out.at(-1)}}return{points:out}};
const APART=.2;
// Points on a stroke between two shares of its length, moved to one side.
function beside(points,side,from,to){const long=[0];for(let index=1;index<points.length;index++)long.push(long[index-1]+Math.hypot(points[index][0]-points[index-1][0],points[index][1]-points[index-1][1]));const total=long.at(-1),at=share=>{const want=share*total;let index=1;while(index<points.length-1&&long[index]<want)index++;while(index<points.length-1&&long[index]===long[index-1])index++;const back=points[index-1],front=points[index],size=long[index]-long[index-1]||1,go=(want-long[index-1])/size,wayX=(front[0]-back[0])/size,wayY=(front[1]-back[1])/size;return[back[0]+(front[0]-back[0])*go-wayY*APART*side,back[1]+(front[1]-back[1])*go+wayX*APART*side]};return Array.from({length:25},(_,step)=>at(from+(to-from)*step/24))}
const cache={};
function glyph(sign){if(cache[sign])return cache[sign];const [wide,...rows]=LETTERS[sign],strokes=[],arrows=[],numbers=[],starts=[];let count=0;rows.forEach(([path,say,side,from,to,atX,atY,more])=>{const made=trail(path);if(made.dot){strokes.push({dot:made.dot,say});return}count++;strokes.push({points:made.points,say});starts.push(made.points[0]);[[side,from,to],...(more||[])].forEach((set,index)=>{const path=beside(made.points,...set);arrows.push(path);if(!index){const wayX=path[1][0]-path[0][0],wayY=path[1][1]-path[0][1],size=Math.hypot(wayX,wayY)||1;numbers.push({count,at:atX===undefined?[path[0][0]-wayX/size*.21,path[0][1]-wayY/size*.21]:[atX,atY]})}})});return cache[sign]={wide,strokes,arrows,numbers,starts}}
// mode: solid, trace, dots. The letter's left edge is at atX, its baseline at base; unit is the height of a small letter.
function letter(sign,atX,base,unit,options={}){const own=glyph(sign),put=point=>num(atX+point[0]*unit)+' '+num(base-point[1]*unit),wide=options.wide||.1*unit,colour=options.mode==='trace'?'#7c8796':INK;let body='';
own.strokes.forEach(stroke=>{if(stroke.dot){const [cx,cy]=put(stroke.dot).split(' ');body+=options.mode==='trace'?`<circle cx="${cx}" cy="${cy}" r="${num(wide*.8)}" fill="none" stroke="${colour}" stroke-width="${num(wide*.45)}"/>`:`<circle cx="${cx}" cy="${cy}" r="${num(wide*.85)}" fill="${colour}"/>`}else body+=`<path d="M${stroke.points.map(put).join('L')}" fill="none" stroke="${colour}" stroke-width="${num(options.mode==='trace'?wide*.62:wide)}" stroke-linecap="round" stroke-linejoin="round"${options.mode==='trace'?` stroke-dasharray="${num(unit*.09)} ${num(unit*.13)}"`:''}/>`});
if(options.arrows){const thin=Math.max(.26,unit*.026),head=Math.max(.95,unit*.105);own.arrows.forEach(path=>{const tip=path.at(-1),back=path.at(-3),wayX=tip[0]-back[0],wayY=tip[1]-back[1],size=Math.hypot(wayX,wayY)||1,upX=wayX/size,upY=-wayY/size,endX=atX+tip[0]*unit,endY=base-tip[1]*unit;body+=`<path d="M${path.slice(0,-1).map(put).join('L')}" fill="none" stroke="${options.ink}" stroke-width="${num(thin)}" stroke-linecap="round"/><path d="M${num(endX+upX*head*.6)} ${num(endY+upY*head*.6)}L${num(endX-upX*head*.6-upY*head*.42)} ${num(endY-upY*head*.6+upX*head*.42)}L${num(endX-upX*head*.6+upY*head*.42)} ${num(endY-upY*head*.6-upX*head*.42)}Z" fill="${options.ink}"/>`});
own.numbers.forEach(({count,at})=>{const tall=Math.max(3.1,unit*.38),[cx,cy]=[atX+at[0]*unit,base-at[1]*unit];body+=`<text x="${num(cx)}" y="${num(cy+tall*.35)}" font-size="${num(tall)}" font-weight="600" text-anchor="middle" fill="${options.ink}" stroke="#fff" stroke-width="${num(tall*.28)}" stroke-linejoin="round" paint-order="stroke">${count}</text>`})}
if(options.dots)own.starts.forEach(point=>{const [cx,cy]=put(point).split(' ');body+=`<circle cx="${cx}" cy="${cy}" r="${num(Math.max(.55,wide*.82))}" fill="${options.dotInk||'#2f8f4e'}" stroke="#fff" stroke-width="${num(wide*.18)}"/>`});return body}
const ruled=(atX,base,wide,unit)=>line(atX,base-2*unit,atX+wide,base-2*unit,.28,'#7d93b5')+line(atX,base-unit,atX+wide,base-unit,.25,'#9db0cc','2 1.6')+line(atX,base,atX+wide,base,.4,'#4e6a96')+line(atX,base+unit,atX+wide,base+unit,.2,'#ccd6e4');
const CAPS=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],SMALL=CAPS.map(sign=>sign.toLowerCase()),DIGITS=[...'1234567890'];
const settings=()=>({ink:find('ink').value,dots:find('dots').checked});
// Rows of letters, spread evenly over ruled lines.
function chart(title,words,rows,unit,step,first){const page=new Page(title,{name:false}),look={arrows:true,...settings()};page.add(flow(words,LEFT,37,WIDE,4.6).body);rows.forEach((row,index)=>{const base=first+index*step,left=14,wide=PW-28,groups=row.map(signs=>signs.map(sign=>LETTERS[sign][0]).reduce((sum,size)=>sum+size,0)+(signs.length-1)*.85),room=(wide/unit-groups.reduce((sum,size)=>sum+size,0))/row.length;page.add(ruled(left,base,wide,unit));let at=left/unit+room/2;row.forEach((signs,spot)=>{let here=at;signs.forEach(sign=>{page.add(letter(sign,here*unit,base,unit,look));here+=LETTERS[sign][0]+.85});at+=groups[spot]+room})});return page}
const cut=(list,sizes)=>{let from=0;return sizes.map(size=>list.slice(from,from+=size))};
const HOW=TX('Start at the dot by number 1. Follow the arrow. Then find number 2.');
function charts(){const list=[];if(find('pairs').checked)list.push(chart(TX('How to print the alphabet'),HOW,cut(CAPS.map((sign,index)=>[sign,SMALL[index]]),[4,4,5,4,4,5]),8,38.5,62));
if(find('capitals').checked)list.push(chart(TX('How to print capital letters'),HOW,cut(CAPS.map(sign=>[sign]),[5,6,5,5,5]),10.4,46,68));if(find('small').checked)list.push(chart(TX('How to print small letters'),HOW,cut(SMALL.map(sign=>[sign]),[7,7,6,6]),11.4,56,74));if(find('digits').checked)list.push(chart(TX('How to print numbers'),HOW,cut(DIGITS.map(sign=>[sign]),[4,3,3]),16,71,88));return list}
// One letter: a large model with words to say, then rows to trace and to write.
function practice(value){const digit=/\d/.test(value),signs=digit?[value]:[value,value.toLowerCase()],unit=+find('size').value,look=settings(),page=new Page(digit?TX('Print the number {1}', value):TX('Print the letter {1}', signs.join(''))),big=signs.length===2?15:16,base=70,half=WIDE/signs.length;
page.add(ruled(LEFT,base,digit?66:WIDE,big));signs.forEach((sign,index)=>{const own=LETTERS[sign],left=LEFT+half*index,at=digit?LEFT+22:left+half/2-own[0]*big/2;page.add(letter(sign,at,base,big,{arrows:true,...look}));const steps=glyph(sign).strokes,wordsAt=digit?LEFT+76:left+4,top=digit?52:base+big+7.5;page.add(say(digit?TX('Say it as you print:'):TX('{1} {2}. Say it as you print:', index?TX('Small'):TX('Capital'), sign),wordsAt,top,4.4,600));let count=0,low=top+7;steps.forEach(stroke=>{if(!stroke.say)return;const mark=stroke.dot?'':++count+'.';page.add(say(mark,wordsAt,low,4.8,700,'start',look.ink));const part=flow(stroke.say,wordsAt+8,low,(digit?WIDE-76:half-6)-8,4.8);page.add(part.body);low=part.end-.4})});
const top=digit?base+big+9:base+big+7.5+7+Math.max(...signs.map(sign=>glyph(sign).strokes.length))*6.5+1,foot=264,tall=unit*3;let many=6;const plans=count=>digit?[...Array(count).keys()].map(index=>[index<Math.ceil(count/2)?'trace':'write',[value]]):count>=4?[...Array(count).keys()].map(index=>{const part=index<Math.ceil(count/2)?index:index-Math.ceil(count/2);return[index<Math.ceil(count/2)?'trace':'write',[signs[part%2]]]}):count===3?[['mix',[signs[0]]],['mix',[signs[1]]],['write',signs]]:[['mix',[signs[0]]],['mix',[signs[1]]]];
const need=count=>{const plan=plans(count);return count*tall+plan.reduce((sum,[kind],index)=>sum+(!index||plan[index-1][0]!==kind?8.5:3.5),0)};while(many>2&&top+need(many)>foot)many--;const plan=plans(many),spare=Math.min(5,(foot-top-need(many))/many);let low=top;
plan.forEach(([kind,these],index)=>{const named=!index||plan[index-1][0]!==kind;low+=(named?8.5:3.5)+spare;if(named)page.add(say({trace:TX('Trace.'),write:TX('Write.'),mix:TX('Trace, then write.')}[kind],LEFT,low-4.7,4.4,600));low+=unit*2;page.add(ruled(LEFT,low,WIDE,unit));const shares=WIDE/these.length;these.forEach((sign,part)=>{const from=LEFT+shares*part,wide=LETTERS[sign][0],fits=Math.max(2,Math.floor((shares/unit-.6+1)/(wide+1))),step=(shares/unit-(these.length>1?1.4:.6)-wide)/(fits-1);for(let spot=0;spot<fits;spot++){const at=from+(.3+spot*step)*unit;if(kind==='trace'||kind==='mix'&&spot<Math.ceil(fits/2))page.add(letter(sign,at,low,unit,{mode:'trace',arrows:!spot&&unit>6&&find('traceArrows').checked,...look}));else if(kind==='write'&&!spot)page.add(letter(sign,at,low,unit,{}));else if(look.dots){const point=glyph(sign).starts[0];page.add(`<circle cx="${num(at+point[0]*unit)}" cy="${num(low-point[1]*unit)}" r="${num(Math.max(.55,unit*.082))}" fill="#2f8f4e"/>`)}}});low+=unit});
page.add(say(TX('Put a star above your best one.'),LEFT,271,4.4));return page}
// Every arrow and number is measured against every line of its letter, the other arrows and the other numbers.

find('letter').innerHTML='<optgroup label="Letters">'+CAPS.map((sign,index)=>`<option value="${sign}">${sign}${SMALL[index]}</option>`).join('')+'</optgroup><optgroup label="Numbers">'+DIGITS.map(sign=>`<option>${sign}</option>`).join('')+'</optgroup><option value="all">All 26 letters</option><option value="allDigits">All 10 numbers</option>';find('letter').value='A';
function show(){if(held10())return;const list=charts(),which=find('letter').value;if(find('practice').checked)(which==='all'?CAPS:which==='allDigits'?DIGITS:[which]).forEach(sign=>list.push(practice(sign)));find('pages').innerHTML=list.map(page=>page.html()).join('');find('state').textContent=list.length?TX('{1} {2} to print', list.length, list.length===1?'page':'pages'):TX('Choose a chart or the practice page.')}
document.querySelectorAll('.controls input,.controls select').forEach(item=>item.addEventListener('change',show));show();document.fonts?.ready.then(show);
return { draw: show };
});
