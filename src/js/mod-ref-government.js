    // V10.1, reference sheet 42 of 50: how government works and who to contact. Pages opened on 2026-12-22. Canada: canada.ca (Discover Canada: How Canadians Govern Themselves, Federal Elections; contact list; 1 800 O-Canada; access to information; complaints about banks), elections.ca (ID, registration, questions, contact), ourcommons.ca and noscommunes.ca (contact, e-petition guide), lop.parl.ca (distribution of powers), thecanadianencyclopedia.ca (Government), elections.on.ca, ontario.ca (health card, renting), gov.bc.ca (employment standards), retraitequebec.gouv.qc.ca, revenuquebec.ca, ombudsman.ab.ca (ombuds offices of other provinces), priv.gc.ca, ccts-cprst.ca, obsi.ca, otc-cta.gc.ca, 211.ca, toronto.ca (311). United States: usa.gov (elected officials, branches, how laws are made, who can vote, voter ID, registering, midterms, complaints, landlords, wages, unemployment, SNAP, Medicaid, birth certificates, passports, Social Security card, motor vehicles, phone, bank, travel, tribes), house.gov, senate.gov, foia.gov, 211.org, portal.311.nyc.gov.
    (() => {
      // i18n-skip-start
      const at = value => (Math.round(value * 100) / 100), ink = 'stroke="#111" stroke-width=".45" stroke-linejoin="round"';
      const rect = (x, y, wide, tall, fill) => `<rect x="${at(x)}" y="${at(y)}" width="${at(wide)}" height="${at(tall)}" fill="${fill || '#fff'}" ${ink}/>`;
      const path = (d, fill) => `<path d="${d}" fill="${fill || '#fff'}" ${ink}/>`;
      // each building is drawn 60 wide and 34 high and then set in the middle of its place
      const placed = inner => (x, y, wide, tall) => { const k = Math.min(wide / 60, tall / 34); return `<g transform="translate(${at(x + (wide - 60 * k) / 2)} ${at(y + tall - 34 * k)}) scale(${at(k)})">${inner}</g>`; };
      const windows = (from, count, step, y, wide, tall) => Array.from({ length: count }, (none, i) => rect(from + i * step, y, wide, tall, '#dfe4ec')).join('');
      const ground = path('M0 33.5 H60', 'none');
      const flag = (x, y) => path(`M${x} ${y} V${y - 5}`, 'none') + path(`M${x} ${y - 5} h4 v2.4 h-4 z`, '#cfd5df');
      // a long stone building with a clock tower in the middle
      const tower = placed(rect(4, 20, 52, 13.5) + path('M3 20 L8 14.5 H52 L57 20 Z', '#cfd5df') + windows(7, 5, 4, 23, 2, 6) + windows(35.5, 5, 4, 23, 2, 6) + rect(26, 9, 8, 24.5) + path('M25 9 L30 1.5 L35 9 Z', '#cfd5df') + `<circle cx="30" cy="13" r="2.4" fill="#fff" ${ink}/>` + path('M30 13 V11.3 M30 13 H31.2', 'none') + path('M27.8 33.5 V28 Q30 25 32.2 28 V33.5 Z', '#dfe4ec') + ground);
      // a building with a large dome and columns
      const dome = placed(rect(3, 21, 54, 12.5) + windows(5.5, 4, 4, 24, 2, 5.5) + windows(40.5, 4, 4, 24, 2, 5.5) + rect(21, 18, 18, 15.5) + path('M20 18 L30 13.6 L40 18 Z') + rect(24.5, 10.6, 11, 3.6) + path('M24.5 10.6 Q25 4 30 3.4 Q35 4 35.5 10.6 Z', '#cfd5df') + rect(29, 1.2, 2, 2.3) + windows(23, 5, 3.1, 19.5, 1.4, 11) + rect(20, 31, 20, 2.5) + ground);
      // a smaller building with a pointed roof and columns
      const columns = placed(rect(11, 17, 38, 14) + path('M9 17 L30 8 L51 17 Z', '#cfd5df') + windows(14, 7, 5.05, 18.5, 1.8, 12.5) + rect(9, 31, 42, 2.5) + flag(30, 8) + ground);
      // a town hall: a plain house with a door, a clock and a flag
      const hall = placed(rect(14, 18, 32, 15.5) + path('M12 18 L30 9.5 L48 18 Z', '#cfd5df') + `<circle cx="30" cy="15" r="1.9" fill="#fff" ${ink}/>` + path('M30 15 V13.7 M30 15 H30.9', 'none') + windows(17, 2, 4.6, 22, 3, 5) + windows(35.4, 2, 4.6, 22, 3, 5) + rect(27.4, 24, 5.2, 9.5, '#dfe4ec') + flag(30, 9.5) + path('M6 33.5 V27', 'none') + `<circle cx="6" cy="24.5" r="3.4" fill="#fff" ${ink}/>` + path('M54 33.5 V27', 'none') + `<circle cx="54" cy="24.5" r="3.4" fill="#fff" ${ink}/>` + ground);
      // i18n-skip-end
      REF11.make(1150, 'ref-government', 'How government works: who to contact for what',
        'Which government looks after what, where to start with a problem, the people who represent you, how a law is made, voting, and a letter that gets an answer.',
        { web: 'drawn', group: 'world', tags: 'class', grades: '46 79 1012' },
        [['levels', 'Which government does what'], ['contact', 'Who to contact for what'], ['people', 'The people who speak for you'], ['law', 'How a bill becomes a law'], ['vote', 'Voting, step by step', false], ['write', 'Writing to an elected person'], ['stuck', 'When the answer does not help']],
        [pSel('country', 'Government of', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
        (K, get) => {
          const canada = get('country') === 'canada', tall = 24;
          const head = ['What you need or what is wrong', 'Whose job it is', 'Where to start'], wide = [9, 5, 12], look = { shade: true, bold: false, size: 0.94 };
          return {
            levels: ['Which government does what',
              ['p', canada ? 'Canada shares the work of governing among several governments. Each one has its own elected people, its own jobs and its own offices. When you know whose job it is, you call the right place the first time.' : 'The United States shares the work of governing among several governments. Each one has its own elected people, its own jobs and its own offices. When you know whose job it is, you call the right place the first time.'],
              ['cards', 3, canada ? [
                ['Federal', 'For the whole country, from Ottawa. The Prime Minister leads it. Parliament makes its laws.', { pic: tower, tall }],
                ['Provincial or territorial', 'For one province or territory, from its capital city. A premier leads it. The legislature makes its laws.', { pic: dome, tall }],
                ['Municipal', 'For one city, town or rural area, from the town hall. A mayor or reeve leads the council. Its laws are called bylaws.', { pic: hall, tall }],
              ] : [
                ['Federal', 'For the whole country, from Washington, D.C. The president leads it. Congress makes its laws.', { pic: dome, tall }],
                ['State', 'For one state, from its capital city. A governor leads it. The state legislature makes its laws.', { pic: columns, tall }],
                ['Local', 'For one county, city or town. A mayor, a county executive or a council leads it. Its laws are often called ordinances.', { pic: hall, tall }],
              ]],
              ['table', canada ? ['Federal jobs', 'Provincial and territorial jobs', 'Municipal jobs'] : ['Federal jobs', 'State jobs', 'Local jobs'], [1, 1, 1], [canada ? [
                ['Army, navy and air force', 'Passports and citizenship', 'Money, banks and the mail', 'Criminal law', 'Employment Insurance', 'Trade and other countries', 'Phone, radio and airline rules'],
                ['Hospitals and health cards', 'Schools, colleges and universities', 'Driver’s licences and highways', 'Birth and marriage records', 'Rules for renting a home', 'Rules for most jobs, such as the minimum wage', 'Forests, mines and other natural resources'],
                ['Garbage and recycling', 'Local streets and snow', 'Drinking water and sewers', 'Fire department', 'Parks, pools and libraries', 'City buses', 'Building permits, parking, noise and pets'],
              ] : [
                ['Army, navy and air force', 'Passports and citizenship', 'Money and the mail', 'Social Security', 'Federal taxes and federal courts', 'Trade and other countries', 'Phone and airline rules'],
                ['Driver’s licenses and highways', 'Birth and marriage records', 'Unemployment benefits', 'Medicaid and SNAP offices', 'Rules for renting a home', 'State universities', 'How elections are run'],
                ['Public schools (a school district)', 'Police and fire department', 'Local streets and snow', 'Garbage and recycling', 'Drinking water and sewers', 'Parks and libraries', 'Building permits, parking, noise and pets'],
              ]], { bold: false }],
              ['p', canada ? '**Shared jobs.** Immigration, farming, the environment and policing belong to more than one government. The exact line is different in each province, and some towns share services with their neighbours.' : '**Shared jobs.** Roads, health, policing, taxes and the minimum wage belong to more than one government. The exact line is different in each state.'],
              ['p', canada ? '**Indigenous governments.** First Nations, Inuit and Métis have governments of their own. On many reserves the chief and council look after housing, schools and other services. Some nations have self-government agreements and make their own laws in many areas. If you live there, start with the band or nation office.' : '**Tribal governments.** The United States recognizes 575 American Indian tribes and Alaska Native entities. They have governments of their own. If you live on tribal land, start with the tribal office.'],
            ],
            contact: ['Who to contact for what',
              ['warn', 'Danger to life, a fire or a crime happening now: call 911. These pages are for everything that can wait until the office opens.'],
              ...(canada ? [['p', 'Where it says “the province”, read “the territory” if you live in Yukon, the Northwest Territories or Nunavut.']] : []),
              ['h', 'Papers and identity'],
              ['table', head, wide, canada ? [
                ['Get or renew a passport', 'Federal', 'The passport pages of canada.ca, or a passport office'],
                ['Social Insurance Number (SIN)', 'Federal', 'Service Canada'],
                ['Become a citizen, study or work permit, permanent residence', 'Federal', 'Immigration, Refugees and Citizenship Canada'],
                ['Birth, marriage or death certificate', 'The province', 'The vital statistics office where it happened, not where you live now'],
                ['Health card', 'The province', 'The health plan of your province. Apply soon after a move.'],
                ['Driver’s licence or licence plate', 'The province', 'The licence office or registry of your province'],
              ] : [
                ['Get or renew a passport', 'Federal', 'The State Department. Report a lost passport right away.'],
                ['Social Security number or card', 'Federal', 'The Social Security Administration. The card is free.'],
                ['Citizenship, green card, work permit', 'Federal', 'U.S. Citizenship and Immigration Services'],
                ['Birth certificate', 'The state', 'The vital records office of the state where you were born'],
                ['Driver’s license or license plate', 'The state', 'Your state’s motor vehicle office'],
              ], look],
              ['h', 'Money and work'],
              ['table', null, wide, canada ? [
                ['Income tax, GST credit, Canada child benefit', 'Federal', 'The Canada Revenue Agency. In Quebec, also Revenu Québec.'],
                ['You lost your job', 'Federal', 'Employment Insurance, through Service Canada. Apply as soon as you stop working.'],
                ['Old Age Security, Canada Pension Plan', 'Federal', 'Service Canada. For a work pension in Quebec: Retraite Québec.'],
                ['Unpaid wages, pay below the minimum, no breaks', 'The province', 'The employment standards office. Banks, airlines and phone companies follow federal rules: the Labour Program.'],
                ['Not enough money for food or rent', 'A shared service', 'Call 211. They look for help close to you.'],
              ] : [
                ['Federal income tax', 'Federal', 'The Internal Revenue Service (IRS). State income tax: the tax office of your state.'],
                ['You lost your job', 'The state', 'The unemployment office of the state where you worked'],
                ['Social Security benefits', 'Federal', 'The Social Security Administration'],
                ['Pay below the minimum wage', 'Federal or state', 'The Wage and Hour Division of the Department of Labor, or the labor office of your state'],
                ['A workplace that is not safe', 'Federal or state', 'The Occupational Safety and Health Administration (OSHA)'],
                ['Help to buy food (SNAP) or to see a doctor (Medicaid)', 'The state', 'The SNAP or Medicaid office of your state. Not sure? Call 211.'],
              ], look],
              ['h', 'Home and street'],
              ['table', null, wide, canada ? [
                ['Missed garbage, a hole in the street, snow, a broken swing in the park', 'City or town', 'City hall. In some cities one number, 311, takes every request.'],
                ['Noise at night, a loose dog, a car that blocks your driveway', 'City or town', 'The bylaw office'],
                ['You want to build a deck, a garage or a basement apartment', 'City or town', 'The building permit office, before you start'],
                ['Repairs, rent, an eviction letter', 'The province', 'The landlord and tenant office or tribunal. Look up the last day to answer the letter.'],
                ['Damage or ice on a highway', 'The province', 'The transportation ministry'],
              ] : [
                ['Missed garbage, a hole in the street, snow, a broken swing in the park', 'City, town or county', 'City hall. In some cities one number, 311, takes every request.'],
                ['Noise at night, a loose dog, a car that blocks your driveway', 'City, town or county', 'The code enforcement or animal control office'],
                ['You want to build a deck, a garage or a basement apartment', 'City, town or county', 'The building permit office, before you start'],
                ['Repairs, rent, an eviction letter', 'The state', 'The state office for tenants, or free legal aid. Look up the last day to answer the letter.'],
              ], look],
              ['h', 'School, health and fair treatment'],
              ['table', null, wide, canada ? [
                ['Something at your child’s school', 'School board', 'The teacher first, then the principal, then the school board'],
                ['What all students must learn', 'The province', 'The education ministry'],
                ['Care at a hospital', 'The province', 'The patient relations office of the hospital, then the health ministry'],
                ['Unfair treatment because of who you are', 'The province', 'The human rights office of your province. For the federal government, banks and airlines: the Canadian Human Rights Commission.'],
              ] : [
                ['Something at your child’s school', 'School district', 'The teacher first, then the principal, then the school board'],
                ['Unfair treatment at work because of who you are', 'Federal or state', 'The Equal Employment Opportunity Commission (EEOC), or the civil rights office of your state'],
              ], look],
              ['note', canada ? '**Still not sure?** Federal services: 1 800 O-Canada (1-800-622-6232), Monday to Friday, 8 to 5 your time, or canada.ca. Community and social services: 211. An office that is not the right one can usually tell you which one is.' : '**Still not sure?** The website usa.gov lists federal, state and local offices. Community and social services: 211. An office that is not the right one can usually tell you which one is.'],
            ],
            people: ['The people who speak for you',
              ['p', 'You live in several voting districts at once, so several elected people work for you. It does not matter who you voted for, or whether you can vote yet: you may ask them for help. Fill in the names.'],
              ['table', ['Elected person', 'Where they work', 'Ask them about', 'Name and phone of mine'], [5, 6.5, 6.5, 4.5], canada ? [
                ['Member of Parliament (MP)', 'House of Commons in Ottawa, and an office near you', 'Passports, immigration, pensions, taxes, federal laws', ['{30}', '{30}']],
                ['Provincial or territorial member', 'The legislature in the capital city, and an office near you', 'Health care, schools, highways, renting, provincial laws', ['{30}', '{30}']],
                ['Mayor or reeve', 'City or town hall', 'The plans and the budget of the whole town', ['{30}', '{30}']],
                ['City or town councillor', 'City or town hall', 'Your street, parks, buses, bylaws, new buildings', ['{30}', '{30}']],
                ['School trustee, in most provinces', 'The school board', 'School rules, buses, boundaries, closings', ['{30}', '{30}']],
                ['Chief and council', 'The band or nation office', 'Housing, schools and services of the community', ['{30}', '{30}']],
              ] : [
                ['Two U.S. senators', 'The Senate in Washington, and offices in your state', 'Federal laws, and problems with a federal office', ['{30}', '{30}']],
                ['U.S. representative', 'The House of Representatives in Washington, and an office near you', 'Federal laws, passports, Social Security, veterans', ['{30}', '{30}']],
                ['Governor', 'The state capital', 'The work of the whole state', ['{30}', '{30}']],
                ['State legislators', 'The state capital, and often an office near you', 'State laws, highways, state benefits', ['{30}', '{30}']],
                ['Mayor or county executive', 'City hall or the county building', 'The plans and the budget of the whole area', ['{30}', '{30}']],
                ['Council or board member', 'City hall or the county building', 'Your street, parks, police, new buildings', ['{30}', '{30}']],
                ['School board member', 'The school district', 'School rules, buses, boundaries, closings', ['{30}', '{30}']],
              ], { size: 0.96 }],
              ['h', 'Finding out who they are'],
              ['dots', canada ? ['Member of Parliament: go to ourcommons.ca, open the list of members and type your postal code. By phone: 1-866-599-4999.', 'Provincial member: look for “find my member” on the website of your legislature.', 'Mayor, councillors and trustees: the website of your town or school board, or the front desk.'] : ['U.S. representative: go to house.gov and type your ZIP code. Senators: senate.gov lists them by state.', 'By phone, the Capitol switchboard connects you: 202-224-3121.', 'State and local people: usa.gov has a page called “Find and contact elected officials”.']],
              ['h', canada ? 'One job, several names' : 'What they can and cannot do'],
              ...(canada ? [
                ['p', 'A provincial member is an **MPP** in Ontario, an **MNA** in Quebec, an **MHA** in Newfoundland and Labrador, and an **MLA** in the other provinces and in the territories. A senator in Ottawa is appointed, not elected.'],
                ['p', '**They can** explain a rule, find the right office, ask what happened to your file, and raise a problem in public. **They cannot** change what a judge decides, or push your file ahead of everybody else’s.'],
              ] : [
                ['p', '**They can** explain a rule, find the right office, ask what happened to your file, and raise a problem in public. **They cannot** change what a judge decides, or push your file ahead of everybody else’s.'],
              ]),
            ],
            law: ['How a bill becomes a law',
              ['p', canada ? 'A bill is a law that is only an idea on paper so far. In Ottawa it has to pass in two places, the House of Commons and the Senate. A bill may begin in either one. This is the road when it begins in the House of Commons.' : 'A bill is a law that is only an idea on paper so far. In Washington it has to pass in two places, the House of Representatives and the Senate. The idea can come from a member, from an election campaign, or from people like you.'],
              ['table', ['Step', 'What happens at this step', 'What you can do'], [5, 9, 8], canada ? [
                ['1. First reading', 'The bill is presented and printed. Nobody debates it yet.', 'Read it. All bills are online.'],
                ['2. Second reading', 'Members debate the main idea and vote on it.', 'Write to your MP before the vote.'],
                ['3. Committee', 'A small group studies every line, listens to experts and suggests changes.', 'Groups and people can ask to be heard.'],
                ['4. Report', 'The whole House looks at the changes and can add more.', 'Follow the news about the changes.'],
                ['5. Third reading', 'A last debate and a last vote.', 'See how your MP voted.'],
                ['6. Senate', 'The other house goes through similar steps.', 'You can write to senators, too.'],
                ['7. Royal assent', 'The Governor General approves the bill for the King. It is now a law.', 'Find out on which day it starts.'],
              ] : [
                ['1. A bill is introduced', 'A member of the House or the Senate presents it. Tax bills must begin in the House.', 'Read it. All bills are online.'],
                ['2. Committee', 'A small group studies it, talks about it and makes changes. Many bills stop here.', 'Write to the members of the committee.'],
                ['3. The first vote', 'All the members debate and vote. More than half must say yes.', 'Call your representative before the vote.'],
                ['4. The other house', 'The bill goes through the same steps again.', 'Call your senators, too.'],
                ['5. One text', 'House and Senate work out the differences and vote on the same words.', 'Follow the news about the changes.'],
                ['6. The president', 'The president signs the bill, and it is a law. Or the president says no: a veto.', 'Find out on which day it starts.'],
                ['7. After a veto', 'Congress can vote again. With enough votes the bill becomes a law anyway.', 'See how your members voted.'],
              ], { shade: true }],
              ['p', canada ? 'A provincial law follows a similar road, but there is no Senate, and the Lieutenant Governor gives royal assent. A town council votes on its bylaws at meetings that people may attend.' : 'State laws follow a similar road, and the governor signs them. A city or county council votes on its ordinances at meetings that people may attend.'],
              ['h', 'Three branches that keep an eye on each other'],
              ['table', ['Branch', 'Its work', 'Who is in it'], [4, 8, 10], canada ? [
                ['Legislative', 'Makes the laws and watches how money is spent', 'The King, the Senate and the House of Commons'],
                ['Executive', 'Carries out the laws and runs the services', 'The King, represented by the Governor General; the Prime Minister and the cabinet; the public service'],
                ['Judicial', 'Decides what the law means in each case', 'The courts and their judges, up to the Supreme Court of Canada'],
              ] : [
                ['Legislative', 'Makes the laws and looks after the budget', 'Congress: the Senate and the House of Representatives'],
                ['Executive', 'Carries out the laws and runs the services', 'The president, the vice president, the cabinet, and the federal departments'],
                ['Judicial', 'Decides what the law means in each case', 'The Supreme Court and the other federal courts'],
              ]],
            ],
            vote: ['Voting, step by step',
              ['p', canada ? 'This page is about federal elections. Provincial, territorial and municipal elections have their own rules and their own voters’ lists: ask the election office of your province or the town hall.' : 'Every state runs its own elections, so the rules for signing up, for ID and for voting by mail are not the same everywhere. Check with the election office of your state, or start at vote.gov.'],
              ['h', 'Am I allowed to vote?'],
              ['ticks', canada ? ['I am a Canadian citizen.', 'I am at least 18 years old on election day.', 'I am on the voters’ list. You can also sign up when you go to vote.'] : ['I am a U.S. citizen.', 'I am 18 or older on Election Day.', 'I live in the state where I want to vote.', 'I signed up in time. Every state except North Dakota asks for this.']],
              ['h', 'What to bring'],
              ['dots', canada ? ['**One card** from a government with your photo, your name and your address, such as a driver’s licence.', '**Or two papers** with your name, one of them with your address, such as a health card and a bank statement.', '**No papers?** Say in writing who you are and where you live, and bring somebody from your polling station who knows you, has ID and speaks for you.'] : ['Many states ask for ID with a photo, such as a driver’s license, a state ID or a passport.', 'Some states let you sign a paper that says who you are.', 'If there is a question about your name or your ID, ask for a provisional ballot. It is counted after the office has checked.']],
              ['h', 'On the day'],
              ['steps', canada ? ['Look at your voter information card. It says where and when. No card? Call Elections Canada, 1-800-463-6868.', 'Show your ID at the table. You get a folded paper, the ballot.', 'Go behind the screen alone. Mark one circle, next to the name you choose.', 'Fold the ballot, hand it back so that the number can be torn off, and drop it into the box.'] : ['Find your polling place, or fill in your mail ballot at home and send it early.', 'Say your name at the table, and show ID if your state asks for it.', 'Vote alone in the booth. You may leave a line empty if you do not know it.', 'Follow the instructions for handing in your ballot. If you make a mistake, ask for a new one first.']],
              ['p', canada ? 'Your vote is secret. Nobody may watch you vote or make you tell. You must have three hours in a row to vote on election day: if your work leaves you less, most employers have to give you the time.' : 'Your vote is secret. You do not have to tell anybody how you voted.'],
              ['h', 'Words you will hear'],
              ['table', null, [4, 13], canada ? [
                ['Candidate', 'A person who asks for your vote'],
                ['Riding', 'The area that elects one member. Its other name is electoral district.'],
                ['Advance poll', 'Days before election day when you can already vote'],
                ['Majority government', 'The party in power has more than half of the seats. If not, it is a minority government and needs votes from other parties.'],
                ['Opposition', 'The parties that are not in power. They ask questions and suggest other ways.'],
              ] : [
                ['Candidate', 'A person who asks for your vote'],
                ['Primary', 'An earlier election in which a party chooses its candidate'],
                ['Absentee ballot', 'A ballot for people who cannot come on Election Day'],
                ['Midterm election', 'The election for Congress halfway between two elections for president'],
                ['Terms', 'A representative is elected for 2 years, a president for 4 and a senator for 6.'],
              ]],
            ],
            write: ['Writing to an elected person',
              ['p', 'A short, polite message about one thing, from somebody who lives in the area, is read. You do not need fancy words. Children may write, too.'],
              ['h', 'Five parts of a good message'],
              ['steps', [canada ? '**Who you are.** Your name, and your address or postal code. It shows that you live in their area.' : '**Who you are.** Your name, and your address or ZIP code. It shows that you live in their area.', '**What it is about.** One subject, in the first sentence.', '**What happened.** Two or three facts: where, when, how often. A true story from your own life helps.', '**What you want them to do.** Be exact: vote for something, visit, look into it, answer a question.', '**Thanks, and how to reach you.** Ask for an answer.']],
              ['h', 'An example'],
              ['note', ['Dear Councillor Lee,', 'My name is Sam Roy and I live at 12 Maple Street, near Riverton School. I am writing about the corner of Maple and Third.', 'About 60 children cross there every morning, and there is no crosswalk. Last week a car had to brake hard for my little brother.', 'Would you ask the city to count the cars at that corner and to paint a crosswalk before September? Could you let me know what is decided?', 'Thank you for your time.', 'Sam Roy, 555-0142']],
              ['h', 'If you would rather call'],
              ['p', '“Hello, my name is {30} and I live in {30}. I am calling about {40}. I would like {30} to {40}. Could you please tell me what they think about it? My number is {30}. Thank you.”'],
              ['h', 'Good to know'],
              ['dots', canada ? ['A letter to an MP needs no stamp. Write: the name of the MP, House of Commons, Ottawa, Ontario K1A 0A6.', 'If you hear nothing after a month, write again and send a copy of the first letter.', 'A petition on the House of Commons website needs five supporters to begin and 500 signatures to be presented.', 'You can speak at many council and school board meetings. Ask the clerk how to get on the list.', 'Never threaten or insult. Do not send your SIN, health number or bank details in a first message.'] : ['Members of Congress answer mostly to people from their own area, so always give your address.', 'If you hear nothing after a month, write again and send a copy of the first letter.', 'You can speak at many council and school board meetings. Ask the clerk how to get on the list.', 'Never threaten or insult. Do not send your Social Security number or bank details in a first message.']],
            ],
            stuck: ['When the answer does not help',
              ['p', 'An office can make a mistake. You may ask for reasons, ask for a second look, and complain. It does not cost anything to ask, and it must not make your service worse. Go one step at a time and keep every paper.'],
              ['table', ['Step', 'What to do', 'What to say'], [5, 9, 8], [
                ['1. Ask again', 'Go back to the person or the office. Ask for the reason in writing.', '“Which rule is this decision based on?”'],
                ['2. Go one higher', 'Ask for the supervisor or for the complaints office.', '“How do I make a complaint, and when will I hear back?”'],
                ['3. Appeal', 'Many decisions about benefits, taxes, rent or permits can be looked at again. There is a last day for it, often printed in the letter.', '“How do I appeal, and by which date?”'],
                ['4. Call your elected person', 'Their staff can ask the office about your file. You may have to sign a paper that allows it.', '“I have tried these steps. Can you help me find out what is wrong?”'],
                canada ? ['5. Ask an independent office', 'An ombuds office looks into complaints about public services. It is free, and it comes after the steps above.', '“I was not treated fairly. Can you look into it?”'] : ['5. Get outside help', 'Some states and cities have an ombuds office that looks into complaints about public services. Legal aid can help people with a low income.', '“I was not treated fairly. Can you look into it?”'],
              ], { shade: true }],
              ['h', 'Who checks the offices'],
              ['dots', canada ? ['**Provincial services:** the ombuds office of your province, Yukon or the Northwest Territories. In Quebec it is the Protecteur du citoyen, in Newfoundland and Labrador the Citizens’ Representative. Nunavut has none.', '**Federal taxes:** the Taxpayers’ Ombudsperson.', '**Your personal information:** the Privacy Commissioner.', '**Papers the government keeps:** you have a right to ask for them. For federal papers, search canada.ca for “access to information request”.'] : ['**A federal or state office:** usa.gov has a page called “Complaints against the government”.', '**The mail:** the U.S. Postal Service takes complaints about lost or stolen mail.', '**Papers the government keeps:** you have a right to ask for them in writing. See foia.gov for federal papers. States have laws of their own.']],
              ['page'],
              ['h', 'A company that does not fix the problem'],
              ['p', 'Always start with the company itself. Write down the date, the name of the person and what was said. Then try:'],
              ['table', ['The complaint is about', 'Who can step in after that'], [2, 3], canada ? [
                ['A bank', 'The Ombudsman for Banking Services and Investments (OBSI)'],
                ['Cell phone, internet or television', 'The telecom complaints service (CCTS), at no cost'],
                ['A late flight or a lost suitcase', 'The Canadian Transportation Agency'],
                ['Your personal information', 'The Privacy Commissioner of Canada, or of your province'],
              ] : [
                ['A bank or a credit card', 'The Consumer Financial Protection Bureau (CFPB)'],
                ['Cell phone or home phone', 'The Federal Communications Commission (FCC)'],
                ['A late flight or a lost suitcase', 'The U.S. Department of Transportation'],
                ['A store, a repair, a car rental', 'The consumer protection office of your state'],
              ], look],
              ['h', 'My complaint, step by step'],
              ['table', ['Date', 'Who I spoke or wrote to', 'What they said', 'File number', 'Answer by'], [3, 6, 8, 4, 3], Array.from({ length: 7 }, () => [{ tall: 9, pic: () => '' }, '', '', '', '']), { bold: false }],
              ['small', 'General information, not legal advice. Rules and offices change: check the date on the website. For a serious matter, ask a legal aid office or a community legal clinic.'],
            ],
          };
        });
    })();
