    // V10: Who does what in government?. Made by tools/models/convert.js from its working model: change the model or tools/models/models.js, then convert again.
    MODEL10.make(1021, 'who-does-what', 'Who does what in government?', 'Teaching',
      'Canada has three levels of government. Sort jobs into municipal, provincial and federal, decide who to call, or read how each level works. The answers give the reason.',
      [Object.assign(pSel('kind', 'Make', 'mats', [['mats', 'Cut out and sort'], ['letters', 'Write M, P or F'], ['calls', 'Who would you call?'], ['read', 'Read and answer']]), { rebuild: true }),
        pSel('level', 'Level', '2', [['1', 'Grades 5 and 6: everyday jobs'], ['2', 'Grades 7 and 8: more jobs'], ['3', 'Grades 9 and 10: harder and shared jobs']]),
        pSel('many', 'Different sets', '1', ['1', '2', '3']),
        Object.assign(pBool('help', 'A short guide to the three levels', false), { hides: true }),
        pBool('answers', 'Answers with reasons', true),
        Object.assign(pNum('seed', 'Version (another number gives a new one)', 1, 1, 9999, 1), { seed: true })],
      {  },
      /* i18n-words: ["The mayor does not decide this. Education belongs to the province."] */
      // i18n-model-code
      '<div><div><label><select id="kind"><option value="mats"></option><option value="letters"></option><option value="calls"></option><option value="read"></option></select></label><label><select id="level"><option value="1"></option><option value="2" selected></option><option value="3"></option></select></label></div><div><label><select id="many"><option value="1"></option><option value="2"></option><option value="3"></option></select></label></div><div><fieldset><label class="tick"><input type="checkbox" id="help"></label><label class="tick"><input type="checkbox" id="answers" checked></label></fieldset></div></div><div></div></div>',
      function (K) {
'use strict'; const { PW, PH, LEFT, RIGHT, WIDE, MID, INK, GREY, PALE, find, num, pen, FACE, safe, wideOf, say, draw1, line, box, round, place, fitSize, lines, flow, Page, table, clock, chance, document, window, print, setTimeout, clearTimeout, addEventListener, held10, inLang, TX, locale10 } = K;
// Shared drawing kit. All sizes are millimetres on a letter page.

// Text with **bold** words and {20} for a blank line 20 mm wide. A word such as ~10~ keeps its spaces.

// A table: widths are shares, rows are lists of words.

// A clock face with hands.

// Each job: words, level (M, P, F or S for shared), how hard, the head of power or law it comes from, and the reason.
const JOBS=[
[TX('Garbage and recycling pickup'),'M',1,'council',TX('It is a service for one town or city.')],
[TX('Firefighters'),'M',1,'council',TX('Each community runs or shares its own fire service.')],
[TX('The public library'),'M',1,'council',TX('Libraries are a local service.')],
[TX('City buses'),'M',1,'council',TX('Buses inside a city are a local service.')],
[TX('Clearing snow from local streets'),'M',1,'council',TX('Local streets belong to the town or city.')],
[TX('Playgrounds and town parks'),'M',1,'council',TX('They are local places.')],
[TX('Clean water piped to homes'),'M',1,'council',TX('Water pipes are a local service.')],
[TX('Swimming pools and arenas'),'M',1,'council',TX('Recreation centres are a local service.')],
[TX('Sewers and storm drains'),'M',2,'council',TX('Drains and pipes are a local service.')],
[TX('Rules about noise at night'),'M',2,'council',TX('A rule made by a town or city council is called a bylaw.')],
[TX('Dog licences'),'M',2,'council',TX('Councils make bylaws about pets.')],
[TX('Parking tickets on city streets'),'M',2,'council',TX('Parking is controlled by bylaws.')],
[TX('Permits to build a garage'),'M',2,'council',TX('The town or city checks local building plans.')],
[TX('Sidewalks'),'M',2,'council',TX('Sidewalks are part of local streets.')],
[TX('Deciding where shops and houses may be built'),'M',3,'council',TX('This is called zoning. The council makes the local plan.')],
[TX('Lost pets and animal control'),'M',3,'council',TX('Animal control is a local service.')],
[TX('Schools and what students learn'),'P',1,'93',TX('The constitution gives education to the provinces.')],
[TX('Hospitals'),'P',1,'92(7)',TX('The constitution gives hospitals to the provinces.')],
[TX('Drivers’ licences'),'P',1,'92(13)',TX('Each province tests and licenses its own drivers.')],
[TX('Highways between towns'),'P',1,'92(10)',TX('Roads inside one province are the job of that province.')],
[TX('Birth certificates'),'P',1,'92(16)',TX('Each province keeps a record of births.')],
[TX('Health cards'),'P',1,'92(7)',TX('Each province runs its own health plan.')],
[TX('Licence plates'),'P',2,'92(13)',TX('Each province registers its own vehicles.')],
[TX('The lowest wage a store may pay'),'P',2,'92(13)',TX('Work rules for most jobs, such as the minimum wage, are made by the province.')],
[TX('Colleges and universities'),'P',2,'93',TX('Education after high school is also a provincial matter.')],
[TX('Rules for renting an apartment'),'P',2,'92(13)',TX('Property is a provincial matter.')],
[TX('Cutting trees on public land'),'P',2,'92(5)',TX('Most public forest belongs to the province.')],
[TX('The age for buying alcohol'),'P',2,'92(13)',TX('Each province sets its own age. That is why it is not the same everywhere.')],
[TX('Jails for sentences under two years'),'P',3,'92(6)',TX('Shorter sentences are served in provincial jails.')],
[TX('Marriage licences'),'P',3,'92(12)',TX('The province sets the rules for weddings, although city hall may hand out the licence.')],
[TX('Laws that say what a city council may do'),'P',3,'92(8)',TX('Municipal governments get their powers from the province.')],
[TX('Power stations inside one province'),'P',3,'92A',TX('The provinces look after making electricity.')],
[TX('The army, navy and air force'),'F',1,'91(7)',TX('Defence is for the whole country.')],
[TX('The mail'),'F',1,'91(5)',TX('The postal service is for the whole country.')],
[TX('Passports'),'F',1,'91(25)',TX('A passport proves that you are a citizen of Canada.')],
[TX('Coins and bills'),'F',1,'91(14)',TX('The whole country uses the same money.')],
[TX('National parks'),'F',1,'91(1A)',TX('They belong to the whole country.')],
[TX('Becoming a citizen'),'F',1,'91(25)',TX('A person becomes a citizen of Canada, not of a province.')],
[TX('Counting everyone in Canada'),'F',2,'91(6)',TX('This count is called the census.')],
[TX('Payments for people who lose their jobs'),'F',2,'91(2A)',TX('This is called Employment Insurance.')],
[TX('Safety rules for airplanes'),'F',2,'aeronautics',TX('Airplanes cross borders, so one set of rules is needed.')],
[TX('Trade with other countries'),'F',2,'91(2)',TX('The country makes trade deals as one.')],
[TX('Rules for fishing in the ocean'),'F',2,'91(12)',TX('The constitution gives sea fisheries to the federal government.')],
[TX('The Coast Guard'),'F',2,'91(10)',TX('Ships and navigation are federal.')],
[TX('Weather warnings'),'F',2,'national',TX('The national weather service covers the whole country.')],
[TX('Deciding what is a crime'),'F',3,'91(27)',TX('Criminal law is the same everywhere in Canada.')],
[TX('Prisons for sentences of two years or more'),'F',3,'91(28)',TX('Longer sentences are served in federal prisons.')],
[TX('Rules for banks'),'F',3,'91(15)',TX('The constitution gives banks to the federal government.')],
[TX('Patents for inventions'),'F',3,'91(22)',TX('A patent protects an invention in the whole country.')],
[TX('Copyright for songs and books'),'F',3,'91(23)',TX('Copyright is the same in the whole country.')],
[TX('Checking that a store scale is correct'),'F',3,'91(17)',TX('Weights and measures are federal.')],
[TX('Embassies in other countries'),'F',3,'foreign',TX('The federal government speaks for Canada in the world.')],
[TX('Immigration'),'S',3,'95',TX('The constitution gives it to both the federal and the provincial governments.')],
[TX('Farming'),'S',3,'95',TX('The constitution gives it to both the federal and the provincial governments.')],
[TX('Protecting the environment'),'S',3,'shared',TX('No single level has all of it. Federal and provincial laws both apply, and councils act locally.')],
[TX('Income tax'),'S',3,'91(3)+92(2)',TX('Both the federal and the provincial governments collect it.')],
[TX('Homes that people can afford'),'S',3,'shared',TX('All three levels have programs or rules that affect housing.')]];
const CALLS=[
[TX('There is a deep hole in the road in front of your house.'),'M',1,TX('Local streets belong to the town or city.')],
[TX('Nobody picked up the recycling this week.'),'M',1,TX('Pickup is a local service.')],
[TX('You would like the library to open on Sundays.'),'M',1,TX('Libraries are a local service.')],
[TX('A swing in the town playground is broken.'),'M',1,TX('Town parks are local.')],
[TX('The bus to the arena never comes on time.'),'M',1,TX('City buses are a local service.')],
[TX('Your neighbour’s dog keeps running loose in the park.'),'M',2,TX('Councils make bylaws about pets.')],
[TX('Your uncle wants to build a garage behind his house.'),'M',2,TX('He needs a building permit from the town or city.')],
[TX('A water pipe has burst under the street.'),'M',2,TX('Water pipes are a local service.')],
[TX('A company wants to put a factory beside your school.'),'M',3,TX('The council decides on local zoning. The province may also have rules.')],
[TX('Your sister is ready to take her driving test.'),'P',1,TX('The province licenses drivers.')],
[TX('You think that students should learn more about money at school.'),'P',1,TX('The province decides what is taught.')],
[TX('The hospital in your area needs more nurses.'),'P',1,TX('Health care is run by the province.')],
[TX('Your family has moved to another province and needs new health cards.'),'P',1,TX('Each province runs its own health plan.')],
[TX('A baby has been born and needs a birth certificate.'),'P',2,TX('The province keeps the record of births.')],
[TX('The owner of your building wants to raise the rent by a lot.'),'P',2,TX('The province makes the rules for renting.')],
[TX('You work in a store, and you think that your pay is below the legal minimum.'),'P',2,TX('The province sets the minimum wage for most jobs.')],
[TX('The highway between two towns needs a guard rail.'),'P',2,TX('The province looks after its highways.')],
[TX('A city council wants a new power that the law does not give it.'),'P',3,TX('City councils get their powers from the province.')],
[TX('Your grandmother needs a passport to visit her brother.'),'F',1,TX('Only the federal government gives out passports.')],
[TX('A parcel from your cousin has been lost in the mail.'),'F',1,TX('The postal service is federal.')],
[TX('Your neighbour wants to become a Canadian citizen.'),'F',1,TX('Citizenship is for the whole country.')],
[TX('Your mother has lost her job and wants to apply for Employment Insurance.'),'F',2,TX('Employment Insurance is a federal program.')],
[TX('A fishing crew asks how much cod it may catch in the ocean.'),'F',2,TX('Sea fisheries are federal.')],
[TX('An airline has lost your bag and will not answer you.'),'F',2,TX('Air travel has federal rules.')],
[TX('Your friend has invented a new kind of bicycle brake.'),'F',3,TX('A patent comes from the federal government.')],
[TX('You believe that something harmful ought to be a crime.'),'F',3,TX('Only the federal Parliament can change criminal law.')],
[TX('A gas pump seems to give less than a full litre.'),'F',3,TX('Weights and measures are federal.')]];
const NAMES={M:TX('Municipal'),P:TX('Provincial'),F:TX('Federal'),S:TX('Shared')},WHO={M:TX('city, town or county'),P:TX('province or territory'),F:TX('all of Canada'),S:TX('more than one level')};
const SIZES={1:[12,16,8],2:[15,22,8],3:[20,26,9]};
let seed=1,shown=[];
const byDifficulty=(list,level)=>list.filter(row=>row[2]<=level&&(level<3||row[2]>1)&&(level<2||row[2]>=level-1));
// Picks a mixed set in which no level has the same number of jobs for certain.
function pickSet(luck,list,many,level){const pool=byDifficulty(list,level),kinds=level===3&&list===JOBS?['M','P','F','S']:['M','P','F'],base=Math.floor(many/kinds.length),wanted=Object.fromEntries(kinds.map(kind=>[kind,base]));let spare=many-base*kinds.length;while(spare-->0)wanted[luck.pick(kinds)]++;const [more,less]=luck.some(kinds,2);if(wanted[less]>2){wanted[more]++;wanted[less]--}
const chosen=[];let lack=0;kinds.forEach(kind=>{const own=pool.filter(row=>row[1]===kind),take=luck.some(own,wanted[kind]);lack+=wanted[kind]-take.length;chosen.push(...take)});if(lack)chosen.push(...luck.some(pool.filter(row=>!chosen.includes(row)),lack));return luck.some(chosen,chosen.length)}
function guidePage(){const page=new Page(TX('Three levels of government'),{name:false,size:4.7});page.text(TX('In Canada, three levels of government share the work. Each one has its own leaders, its own elections and its own ways to pay for things.'));page.gap(2);[['F',TX('Federal government: all of Canada'),TX('Parliament meets in Ottawa. Voters elect members of Parliament (MPs). The prime minister leads the government. It looks after things that must be the same in the whole country, or that deal with other countries. It gets money from income tax, sales tax and other taxes.')],['P',TX('Provincial or territorial government: one province or territory'),TX('Voters elect members of the legislature. They are called MLAs in most provinces. The premier leads the government. It looks after big services, such as schools and hospitals. It gets money from taxes and from the federal government. The territories do much of the same work, but their powers come from federal law.')],['M',TX('Municipal government: one city, town or county'),TX('Voters elect a mayor and councillors. In some places the mayor is called a reeve or a warden. The council looks after local services and makes local rules, called bylaws. It gets most of its money from property tax and fees. Its powers come from the province.')]].forEach(([letter,head,words])=>{const top=page.y-4,part=flow(words,LEFT+24,page.y+11.5,WIDE-30,4.7),tall=part.end-top+0;page.add(box(LEFT,top,WIDE,tall,'#fff',3)+round(LEFT+12,top+13,7,PALE)+say(letter,LEFT+12,top+16,8,700,'middle')+say(head,LEFT+24,top+7.5,5.1,700)+part.body);page.y=top+tall+9});page.gap(2);page.text(TX('**Three questions that help**'));[TX('Is it local, such as a street or a park? Think **municipal**.'),TX('Is it a large service or a rule for one province? Think **provincial**.'),TX('Must it be the same everywhere in Canada, or does it cross a border? Think **federal**.')].forEach(words=>page.dot(words));page.gap(1);page.text(TX('Some jobs are shared, and some are done in different ways in different provinces.'));return page}
function matsPages(set,level,label){const kinds=level===3?['M','P','F','S']:['M','P','F'],each=WIDE/kinds.length,page=new Page(TX('Who does what?{1}', label),{size:4.8});page.text(TX('Cut out the cards. Put each one under the government that does the job. Then glue them down.'));const top=page.y,tall=258-top;kinds.forEach((kind,col)=>{const atX=LEFT+col*each;page.add(`<rect x="${num(atX)}" y="${num(top)}" width="${num(each)}" height="${num(tall)}" fill="none" stroke="${INK}" stroke-width=".4"/><rect x="${num(atX)}" y="${num(top)}" width="${num(each)}" height="17" fill="${PALE}" stroke="${INK}" stroke-width=".4"/>`+say(NAMES[kind],atX+each/2,top+7.5,5.6,700,'middle')+say(WHO[kind],atX+each/2,top+13.5,fitSize(WHO[kind],4,each-5,400),400,'middle'))});
const cards=new Page(TX('Cards: who does what?{1}', label),{name:false,size:4.6}),across=level===3?4:3,wide=WIDE/across-(level===3?1.5:2.5),high=level===3?27:25;set.forEach((row,at)=>{const col=at%across,line2=Math.floor(at/across),atX=LEFT+col*(WIDE/across),atY=36+line2*(high+3);let size=4.9,part;do{part=flow(row[0],0,0,wide-6,size,600,1.3);size-=.1}while((part.rows*size*1.3>high-5||row[0].split(' ').some(word=>wideOf(word,size+.1,600)>wide-6))&&size>3.6);const from=atY+high/2-(part.rows-1)*(size+.1)*.65+size*.33;const rowsOf=[];cards.add(`<rect x="${num(atX)}" y="${num(atY)}" width="${num(wide)}" height="${high}" rx="2" fill="#fff" stroke="${GREY}" stroke-width=".4" stroke-dasharray="2 1.4"/>`+flow(row[0],atX+3,from,wide-6,size+.1,600,1.3).body)});return[page,cards]}
function lettersPage(set,level,label){const page=new Page(TX('Who does what?{1}', label),{size:4.8});page.text(level===3?TX('Write **M** for municipal, **P** for provincial, **F** for federal or **S** for shared by more than one level.'):TX('Write **M** for municipal, **P** for provincial or **F** for federal.'));page.gap(2);const half=Math.ceil(set.length/2),step=Math.min(17,(240-page.y)/half),top=page.y;set.forEach((row,at)=>{const atX=LEFT+Math.floor(at/half)*(WIDE/2+2),atY=top+(at%half)*step;page.add(box(atX,atY-5.4,8,8,'#fff',1)+flow(row[0],atX+11,atY,WIDE/2-15,4.6,400,1.22).body)});page.y=top+half*step+2;if(page.y<236){page.text(level===1?TX('Choose one job. Why does that level do it?'):TX('Choose one job that surprised you. Why might that level do it?'));page.rows(2,9)}return page}
function callsPages(set,label){const page=new Page(TX('Who would you call?{1}', label),{size:4.7});page.text(TX('Which government can help? Write **M**, **P** or **F** in the box. Then write the reason.'));page.gap(1);set.forEach((row,at)=>{page.add(box(LEFT+9,page.y-5.4,8,8,'#fff',1)+say(at+1+'.',LEFT,page.y,4.7,600));const part=flow(row[0],LEFT+21,page.y,WIDE-21,4.7);page.add(part.body);page.y=part.end+3.4;page.add(line(LEFT+21,page.y,RIGHT,page.y,.25,GREY));page.y+=page.y<0?0:8.2});return[page]}
const ASKS=[
[TX('Who leads the federal government?'),TX('The prime minister.'),1],[TX('Who leads the government of a province?'),TX('The premier.'),1],[TX('Who leads a city council?'),TX('The mayor.'),1],[TX('What is a local rule called?'),TX('A bylaw.'),1],[TX('Where does Parliament meet?'),TX('In Ottawa.'),1],[TX('Who do voters elect to Parliament?'),TX('Members of Parliament (MPs).'),1],
[TX('Which level looks after things that must be the same in the whole country?'),TX('The federal government.'),2],[TX('Where do municipal governments get their powers?'),TX('From the province.'),2],[TX('Name two ways that a municipal government gets money.'),TX('Property tax and fees.'),2],[TX('How are the powers of a territory different from the powers of a province?'),TX('The powers of a territory come from federal law. (The powers of a province are in the constitution.)'),3],
[TX('Why does it make sense for a town, and not Ottawa, to clear local streets?'),TX('Sample answer: people nearby know which streets need it first, and they can act fast.'),2],[TX('Why does it make sense for all of Canada to have one kind of money?'),TX('Sample answer: people and goods move between provinces every day. Different money would make trade slow and confusing.'),2],[TX('A person says, “The mayor should make school shorter.” What would you answer?'),'The mayor does not decide this. Education belongs to the province.',1],[TX('Give one reason why some jobs are shared by two or three levels.'),TX('Sample answer: pollution, housing and immigration do not stop at one border, so every level feels the effects.'),3],[TX('Which level do you notice most in your daily life? Give two examples.'),TX('Any level, with two correct examples.'),3]];
function readPages(luck,level,label){const list=ASKS.filter(row=>row[2]<=level&&(level<3||row[2]>1)),asks=luck.some(list,8).sort((one,two)=>ASKS.indexOf(one)-ASKS.indexOf(two)),page=new Page(TX('Three levels: questions{1}', label),{size:4.8});page.y=41;asks.forEach((row,at)=>{page.ask(at+1,row[0]);const many=/Sample|Any|different|does not decide/.test(row[1]+row[0])?2:1;page.y+=3;page.add(lines(LEFT+8,page.y,WIDE-8,many,9));page.y+=(many-1)*9+9});return{page,asks}}
function answersPage(kind,sets,level){const pages=[];let page=new Page(TX('Answers with reasons'),{name:false,size:4.2});const need=tall=>{if(page.y+tall>264){pages.push(page);page=new Page(TX('Answers with reasons'),{name:false,size:4.2})}};if(kind!=='read')page.text(TX('These answers fit most places in Canada. Some services are run in another way in some provinces, so check your own.'));sets.forEach((set,at)=>{if(sets.length>1){need(20);page.head(TX('Set {1}', at+1),5)}if(kind==='read')set.forEach((row,spot)=>{need(14);page.ask(spot+1,row[1],{after:1.4})});else if(kind==='mats')['M','P','F','S'].filter(letter=>set.some(row=>row[1]===letter)).forEach(letter=>{need(22);page.gap(1.5);page.text(`**${NAMES[letter]}**`,{after:.6});set.filter(row=>row[1]===letter).forEach(row=>{const words=`${row[0]}: ${row[4]}`;need(8);page.dot(words,{after:.3})})});else if(kind==='letters'){page.text(TX('Numbers go down the first column, then down the second.'),{after:1.5});set.forEach((row,spot)=>{need(8);page.ask(spot+1,`**${row[1]}** ${row[0]}: ${row[4]}`,{after:.3})})}else set.forEach((row,spot)=>{need(8);page.ask(spot+1,`**${row[1]}** ${NAMES[row[1]]}. ${row[3]}`,{after:1.2})})});pages.push(page);return pages}
function draw(){if(held10())return;const kind=find('kind').value,level=+find('level').value,many=+find('many').value,pages=[],sets=[];if(find('help').checked||kind==='read')pages.push(guidePage());for(let set=0;set<many;set++){const luck=chance(seed*10+set),label=many>1?` (${set+1})`:'';if(kind==='read'){const made=readPages(luck,level,label);pages.push(made.page);sets.push(made.asks)}else{const list=kind==='calls'?CALLS:JOBS,count=SIZES[level][{mats:0,letters:1,calls:2}[kind]],rows=pickSet(luck,list,count,level);sets.push(rows);if(kind==='mats')pages.push(...matsPages(rows,level,label));if(kind==='letters')pages.push(lettersPage(rows,level,label));if(kind==='calls')pages.push(...callsPages(rows,label))}}if(find('answers').checked)pages.push(...answersPage(kind,sets,level));shown=sets;find('help').closest('label').hidden=kind==='read';find('pages').innerHTML=pages.map(page=>page.html()).join('');find('state').textContent=TX('{1} {2} to print.', pages.length, pages.length===1?'page':'pages')}
['kind','level','many','help','answers'].forEach(id=>find(id).addEventListener('input',draw));draw();
// Independent check: the level is worked out again from the section of the Constitution Act, 1867, and from key words.
return { draw: draw, seed: v => { seed = v; } };
});
