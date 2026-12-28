    // V10.1, reference sheet 43 of 50: reading a pay stub, a bill, a card statement, a lease and a contract. Pages opened on 2026-12-22. Pay: ontario.ca (payment of wages), cnesst.gouv.qc.ca (bulletin de paye), saskatchewan.ca (what must appear on a pay stub), canada.ca (contributions to the CPP), retraitequebec.gouv.qc.ca (QPP), quebec.ca (parental insurance rates), consumer.gov (Your Paycheck Explained), irs.gov (topic 751, W-2, W-4), dol.gov (fact sheet 21). Bills: hydro.mb.ca (how to understand your bill), oeb.ca (electricity bill), ucahelps.alberta.ca (utility bills). Cards: canada.ca (paying off your credit card; model application form), consumerfinance.gov (grace period, APR). Leases: cmhc-schl.gc.ca (signing the lease, deposits, inspections, responsibilities), ontario.ca (standard lease), canada.ca (renting a home), gov.bc.ca (deposits), selfhelp.courts.ca.gov and ag.ny.gov (deposits), usa.gov (tenant rights). Contracts: canada.ca (before you sign), ontario.ca (signing or cancelling a contract), opc.gouv.qc.ca (door-to-door sales), consumer.ftc.gov (Cooling-Off Rule; rental listing scams; scammers pretend to be your utility company; cosigning a loan), datcp.wi.gov (contracts). The people, companies, clauses and amounts are made up.
    REF11.make(1151, 'ref-paperwork', 'Reading a pay stub, bill, lease and contract',
      'Numbered examples of a pay stub, an electricity bill and a credit card statement, what a lease and a contract should say, practice with answers, and pages to fill in with your own.',
      { web: 'drawn', group: 'world', tags: 'home money', grades: '79 1012' },
      [['pay', 'Pay stub'], ['bill', 'Electricity bill'], ['checks', 'Checklists for the pay and the bill'], ['card', 'Credit card statement'], ['lease', 'Lease'], ['contract', 'Contract'], ['practice', 'Practice questions', false], ['answers', 'Answers to the practice questions', false], ['mine', 'Pages to fill in with your own papers', false]],
      [pSel('country', 'Rules and deductions for', 'canada', [['canada', 'Canada, outside Quebec'], ['quebec', 'Quebec'], ['states', 'United States']])],
      (K, get) => {
        const { INK, PALE, GREY, num, say, line, box, fitSize, TX } = K, country = get('country'), states = country === 'states', quebec = country === 'quebec';
        // i18n-skip-start
        const money = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+\.)/g, ',');
        const tenth = v => (Math.round(v * 10) / 10).toFixed(1), total = list => list.reduce((sum, row) => sum + row, 0);
        const mark = (x, y, n) => `<circle cx="${num(x)}" cy="${num(y)}" r="2.4" fill="${INK}"/>` + say(String(n), x, y + 1.2, 3.4, 700, 'middle', '#fff');
        const band = (x, y, wide, tall) => `<rect x="${num(x)}" y="${num(y)}" width="${num(wide)}" height="${num(tall)}" fill="${PALE}"/>`;
        const put = (s, x, y, wide, weight, anchor, size) => say(s, x, y, fitSize(s, size || 3.8, wide, weight || 400), weight || 400, anchor);
        const bold = 700, end = 'end';
        // i18n-skip-end

        // the pay stub: 80 hours and 4 hours of overtime in two weeks, the sixth pay of the year
        const gross = 1720, grossYear = 10080;
        const off = states ? [['Federal income tax', 122, 708], ['State income tax', 55, 318], ['Social Security', 106.64, 624.96], ['Medicare', 24.94, 146.16], ['Health insurance', 60, 360]]
          : quebec ? [['Federal income tax', 95, 550], ['Quebec income tax', 120, 695], ['Quebec Pension Plan (QPP)', 99.88, 584.15], ['Employment Insurance (EI)', 22.36, 131.04], ['Parental insurance (QPIP)', 7.4, 43.34], ['Union dues', 18, 108]]
            : [['Income tax', 215, 1245], ['Canada Pension Plan (CPP)', 94.33, 551.7], ['Employment Insurance (EI)', 28.04, 164.3], ['Union dues', 18, 108]];
        const taken = total(off.map(row => row[1])), takenYear = total(off.map(row => row[2])), net = gross - taken, netYear = grossYear - takenYear;
        const stubTall = 73.6 + off.length * 5.2;
        const stub = (x, y, wide, tall) => {
          const left = x + 5, right = x + wide - 5, now = right - 38, hours = x + 88, rate = x + 112; let at = y + 7, art = box(x, y, wide, tall, '#fff', 1);
          art += put('Maple Street Bakery', left, at, 80, bold, 'start', 4.8) + put('Pay statement', right, at, 70, bold, end, 4.8); at += 7;
          art += put('Employee: Sam Lee', left, at, 78) + put('Pay period: March 2 to 15', x + 100, at, 66) + mark(right - 2, at - 1.2, 1); at += 5.6;
          art += put('Job: baker', left, at, 78) + put('Pay day: March 20', x + 100, at, 66); at += 4;
          const heads = (first, more) => { const base = at + 4.3; art += band(x + 0.2, at, wide - 0.4, 6) + put(first, left, base, 60, bold) + (more ? put('Hours', hours, base, 20, bold, end) + put('Rate', rate, base, 20, bold, end) : '') + put('This pay', now, base, 28, bold, end) + put('Year to date', right, base, 33, bold, end); at += 11; };
          const row = (label, one, year, badge, heavy, extra) => { const w = heavy ? bold : 400; art += put(label, left + (heavy ? 0 : 3), at, 58, w) + (extra || '') + say(money(one), now, at, 3.8, w, end) + say(money(year), right, at, 3.8, w, end) + (badge ? mark(x + 72, at - 1.3, badge) : ''); at += 5.2; };
          const worked = (time, each) => say(time, hours, at, 3.8, 400, end) + say(money(each), rate, at, 3.8, 400, end);
          heads('Earnings', true);
          row('Regular pay', 1600, 9600, 2, false, worked('80', 20)); row('Overtime pay', 120, 480, 3, false, worked('4', 30)); row('Gross pay', gross, grossYear, 4, true); at -= 2;
          heads('Deductions'); art += mark(x + 72, at - 7.9, 5);
          off.forEach(([name, one, year]) => row(name, one, year)); row('Total deductions', taken, takenYear, 0, true);
          at -= 2.4; art += band(x + 0.2, at, wide - 0.4, y + tall - at - 0.2) + line(x, at, x + wide, at, 0.4); at += (y + tall - at) / 2 + 1.6;
          return art + put('Net pay', left, at, 50, bold, 'start', 4.8) + mark(x + 72, at - 1.5, 6) + say(money(net), now, at, 4.8, bold, end) + say(money(netYear), right, at, 4.2, bold, end) + mark(right - 31, at - 1.4, 7);
        };

        // the electricity bill
        const used = 550, energy = used * 0.12, before = energy + 15 + 22, tax = before * 0.05, due = before + tax;
        const bill = (x, y, wide, tall) => {
          const left = x + 5, right = x + wide - 5, middle = x + 96; let at = y + 7.5, art = box(x, y, wide, tall, '#fff', 1);
          art += put('Riverton Power', left, at, 80, bold, 'start', 4.8) + put('Electricity bill', right, at, 70, bold, end, 4.8); at += 7;
          art += put('Account number: 4417 0265', left, at, 72) + mark(left + 77, at - 1.3, 1) + put('Service from March 1 to 30 (30 days)', middle, at, 70) + mark(right - 2, at - 1.3, 2); at += 4.5;
          art += band(x + 0.2, at, wide - 0.4, 14) + put('Amount due', left, at + 9, 48, bold, 'start', 5) + say(money(due), left + 84, at + 9.2, 6.4, bold, end) + put('Due date: April 20', middle, at + 9, 60, bold, 'start', 5) + mark(right - 2, at + 7.4, 3); at += 20;
          const row = (label, amount, badge, heavy) => { art += put(label, left, at, 112, heavy ? bold : 400) + say(money(amount), right, at, 3.8, heavy ? bold : 400, end) + (badge ? mark(right - 30, at - 1.3, badge) : ''); at += 5.4; };
          row('Last bill', 96.4); row('Payment received, thank you', -96.4, 4); at -= 3; art += line(left, at, right, at, 0.3, GREY); at += 5.4;
          art += put('Meter reading on March 30 (actual)', left, at, 100) + say('41,810', right, at, 3.8, 400, end) + mark(right - 30, at - 1.3, 5); at += 5.4;
          art += put('Meter reading on March 1 (actual)', left, at, 100) + say('41,260', right, at, 3.8, 400, end); at += 5.4;
          art += put('Electricity used', left, at, 100, bold) + say('550 kWh', right, at, 3.8, bold, end); at += 3; art += line(left, at, right, at, 0.3, GREY); at += 5.4;
          row('Energy: 550 kWh at 12¢ each', energy, 6); row('Basic charge', 15, 7); row('Delivery', 22); row('Tax, 5%', tax); row('New charges', due, 0, true);
          return art;
        };

        // the credit card statement
        const bought = 612.5, least = quebec ? bought * 0.05 : bought * 0.03;
        const statement = (x, y, wide, tall) => {
          const left = x + 5, right = x + wide - 5, middle = x + 98; let at = y + 7.5, art = box(x, y, wide, tall, '#fff', 1);
          art += put('Northside Credit Card', left, at, 80, bold, 'start', 4.8) + put('Statement date: March 25', right, at, 70, 400, end); at += 4.5;
          art += band(x + 0.2, at, wide - 0.4, 17) + put('New balance', left, at + 7, 40, bold) + say(money(bought), left + 74, at + 7, 4.6, bold, end) + mark(left + 80, at + 5.5, 1) + put('Minimum payment', left, at + 13.4, 40, bold) + say(money(least), left + 74, at + 13.4, 4.6, bold, end) + mark(left + 80, at + 11.9, 2) + put('Payment due: April 15', middle, at + 10, 62, bold, 'start', 4.8) + mark(right - 2, at + 8.4, 3); at += 22.6;
          const row = (label, amount, badge) => { art += put(label, left, at, 105) + say(money(amount), right, at, 3.8, 400, end) + (badge ? mark(right - 30, at - 1.3, badge) : ''); at += 6; };
          row('Balance on the last statement', 480); row('Payment, March 12', -480); row('Purchases', bought, 4); row('Interest', 0, 5); at -= 3; art += line(left, at, right, at, 0.3, GREY); at += 5.4;
          art += put('Yearly interest rate: purchases 19.99%, cash advances 22.99%', left, at, 138) + mark(right - 30, at - 1.3, 6);
          return art;
        };

        const rules = states ? {
          who: 'Ask the payroll office first. Then ask the labor department of your state, or the U.S. Department of Labor: **1-866-487-9243**.',
          keep: 'Keep every pay stub for a year. Compare the last one with your W-2, the yearly form for your tax return. Shred the stubs before you throw them away.',
          form: 'The income tax taken off depends on the W-4 form you filled in for your employer. Look at it again when your life changes, such as a new baby or a second job.',
          stub: 'What a pay stub must show depends on your state. Your employer must keep records of your hours and your pay.',
        } : {
          who: quebec ? 'Ask the person who does the payroll first. Then ask the CNESST, the office for labour standards in Quebec.' : 'Ask the person who does the payroll first. Then ask the employment standards office of your province or territory.',
          keep: quebec ? 'Keep every pay stub. Compare the last one with your RL-1 and T4 slips, the yearly papers for your tax returns.' : 'Keep every pay stub. Compare the last one with your T4 slip, the yearly paper for your tax return.',
          form: 'Your employer pays a share for your pension plan too, as large as yours. It does not come off your pay.',
          stub: quebec ? 'In Quebec, the employer must give you a pay stub with every pay, and must pay you at least every 16 days, except for the first pay.' : 'Your employer must give you a written or electronic pay statement. What it has to show depends on the province, but the gross pay, each deduction and the net pay are always worth a look.',
        };

        return {
          pay: ['Reading a pay stub',
            ['p', 'A pay stub, or pay statement, shows what you earned, what was taken off and what you take home. This one is made up.'],
            ['draw', stubTall, stub],
            ['table', ['No.', 'What it is', 'What to look for'], [1, 3.4, 10.2], [
              ['1', '**Pay period**', 'The days you are paid for. The pay day often comes a few days later.'],
              ['2', '**Regular pay**', 'Hours times the rate for one hour. Compare the hours with your own notes.'],
              ['3', '**Overtime pay**', 'Extra hours at a higher rate, here one and a half times. The rules depend on where you work.'],
              ['4', '**Gross pay**', 'Everything you earned, before anything is taken off.'],
              ['5', '**Deductions**', states ? 'Taxes, Social Security and Medicare are taken off by law. Others, such as health insurance, come with your job.' : 'Taxes, the pension plan and Employment Insurance are taken off by law. Others, such as union dues, depend on your job.'],
              ['6', '**Net pay**', 'Gross pay minus deductions: the money that reaches your bank account.'],
              ['7', '**Year to date**', 'All the pays since January added together.'],
            ], { bold: false, shade: true }],
          ],
          bill: ['Reading an electricity bill',
            ['p', 'Bills for gas, water, phone and internet have the same parts: who you are, what you used, what it costs, and when to pay.'],
            ['draw', 97.5, bill],
            ['table', ['No.', 'What it is', 'What to look for'], [1, 3.4, 10.2], [
              ['1', '**Account number**', 'You need it when you call or pay online. Do not show it to strangers.'],
              ['2', '**Service period**', 'The days that this bill covers.'],
              ['3', '**Amount and due date**', 'Pay by this day, or a late charge may be added. A bank payment can take a few days.'],
              ['4', '**Payments**', 'Your last payment should be here. If not, there is an old balance in the amount due.'],
              ['5', '**Meter readings**', 'The new number minus the old one is what you used. “Actual” means that the meter was read, “estimated” that the number is a guess.'],
              ['6', '**Energy**', 'What you used times the price of one kilowatt-hour (kWh). A 100-watt bulb uses 1 kWh in 10 hours.'],
              ['7', '**Basic charge and delivery**', 'Poles, wires, meters and billing. Part of it stays the same even if you use nothing.'],
            ], { bold: false, shade: true }],
          ],
          checks: ['Checking your pay and your bills',
            ['h', 'Check your pay every time'],
            ['ticks', ['My name and the dates are right', 'All my hours are there, overtime too', 'The hourly rate is the one I agreed to', 'I know what each deduction is for', 'Holiday pay, vacation pay and tips are there, if I earned them', 'The net pay arrived in my account'], 2],
            ['dots', [rules.stub, rules.form, rules.keep, rules.who]],
            ['h', 'If the bill looks wrong'],
            ['steps', ['Compare it with the last bill and with the same month last year. A cold month or a longer period can explain a lot.', 'Read the meter. Is the number close to the one on the bill?', 'Call the company before the due date, with the bill in your hand. Write down the date, the name of the person and what was said.', 'If you cannot pay, call before the due date too. Many companies can spread the amount over several months.']],
            ['warn', 'A message says that your power will be cut off today unless you pay with gift cards or cryptocurrency? It is a scam. Call the number on your last paper bill.'],
          ],
          card: ['Reading a credit card statement',
            ['p', 'A credit card is a loan. The statement comes once a month and shows what you owe.'],
            ['draw', 66, statement],
            ['table', ['No.', 'What it is', 'What to look for'], [1, 3.4, 10.2], [
              ['1', '**New balance**', 'Everything you owe on the statement date. Pay all of it by the due date and you normally pay no interest on purchases.'],
              ['2', '**Minimum payment**', quebec ? 'The least you must pay to stay out of trouble. In Quebec it is 5% of the balance. The rest goes on costing interest.' : 'The least you must pay to stay out of trouble, often a small percent of the balance. The rest goes on costing interest.'],
              ['3', '**Payment due**', states ? 'The bill must be sent at least 21 days before this day. Pay a few days early.' : 'You usually have at least 21 days after the statement date. Pay a few days early.'],
              ['4', '**Purchases**', 'Read every line. If you do not know one, call the number on the back of the card at once.'],
              ['5', '**Interest**', 'The price of the loan. It is zero here because the last balance was paid in full.'],
              ['6', '**Interest rates**', 'The rate for a year. Cash from a machine costs more, and its interest starts the same day.'],
            ], { bold: false, shade: true }],
            ['h', 'Why the minimum is expensive'],
            ['p', 'You owe $2,000 at 18% a year and buy nothing more.'],
            ['table', ['Each month you pay', 'Time until it is paid', 'Interest', 'You pay in all'], [4, 5, 3, 3], [
              ['$60', '3 years and 11 months', '$793', '$2,793'], ['$160', '1 year and 2 months', '$231', '$2,231'],
            ]],
          ],
          lease: ['Reading a lease',
            ['p', 'A lease, or rental agreement, is a contract between the tenant, who rents the home, and the landlord, who owns or manages it. Read all of it before you sign.'],
            ['table', ['Part of the lease', 'It should say', 'Questions to ask'], [3, 5, 5], [
              ['Names and address', 'Every tenant, the landlord, and the exact home', 'Who do I call when something breaks at night?'],
              ['Length of the lease', 'The first and the last day, or month to month', 'What happens after the last day?'],
              ['Rent', 'How much, on what day, and how to pay', 'What is the charge for a late payment? Do I get a receipt?'],
              ['Included', 'Heat, water, electricity, internet, parking, appliances', 'What do I pay on top of the rent, and about how much is it?'],
              ['Deposit', 'How much, what it is for, when it comes back', 'What can be taken out of it?'],
              ['Repairs', 'What the landlord fixes and what you look after', 'How do I report a problem?'],
              ['Coming in', 'When the landlord may enter and how much notice you get', 'Will the notice be in writing?'],
              ['House rules', 'Pets, smoking, guests, noise, painting the walls', 'Are there building rules? May I see them?'],
              ['Subletting', 'Whether somebody else may take over your home', 'Whose permission do I need?'],
              ['Moving out', 'How long before the end you must give notice, and how', 'What does it cost to leave early?'],
            ], { shade: true }],
            ['page'],
            ['h', 'Deposits and notice'],
            ['dots', states ? [
              'The rules come from your state, and sometimes from your city. In New York, for example, a deposit is at most one month’s rent. In California, the landlord has 21 days after you leave to return it or to list what was kept.',
              'Normal wear, such as faded paint, is not damage.',
              'For help, read your lease first. Then look up the tenant rights office of your state at **usa.gov/tenant-rights**.',
            ] : quebec ? [
              'In Quebec, the law does not make you pay a deposit.',
              'In most of Canada, the landlord must tell you in writing at least 24 hours before coming in, except in an emergency. Look up the rule for your home.',
              'For help, ask the Tribunal administratif du logement (TAL), the housing tribunal of Quebec.',
            ] : [
              'Each province and territory has its own rules. In British Columbia, for example, a security deposit is at most half a month’s rent. In Ontario, a rent deposit may not be used to pay for damage.',
              'In most provinces and territories, the landlord must tell you in writing at least 24 hours before coming in, except in an emergency.',
              'For help, ask the office for landlords and tenants of your province or territory. Its name is different in each one.',
            ]],
            ['h', 'On moving day'],
            ['ticks', ['Walk through every room with the landlord', 'Write down each scratch, stain and broken thing', 'Take photos and keep a copy somewhere else', 'Both of you sign and date the list', 'Do the same again on the day you leave', quebec ? 'Get a receipt for the first rent' : 'Get a receipt for the deposit and the first rent'], 2],
            ['note', ['**Sharing a home?** If two people sign the same lease, each of them can be asked to pay the whole rent when the other does not.', '**Before you send money,** see the home and meet the landlord or the manager. A very low rent and a landlord who is always away are signs of a scam.']],
          ],
          contract: ['Reading a contract',
            ['p', 'A contract is a promise that the law can enforce: a phone plan, a gym, a loan, a repair, a job. Your signature, or a click on “I agree”, means that you accept every line, the small print too.'],
            ['h', 'Find these seven things'],
            ['table', null, [3, 10], [
              ['Who', 'The full name, address and phone number of the company and of you'],
              ['What', 'Exactly what you get: model, size, amount, dates'],
              ['Price', 'The total with taxes and fees, not only the price for a month'],
              ['How long', 'When it begins and ends, and whether it goes on by itself'],
              ['Changes', 'Whether the company may change the price or the service, and how it tells you'],
              ['Cancelling', 'How to cancel, by when, and what it costs'],
              ['Problems', 'The guarantee, and what happens if somebody does not keep the promise'],
            ], { shade: true }],
            ['h', 'Hard words in plain words'],
            ['table', ['The contract says', 'It means'], [6, 6], [
              ['“This agreement renews automatically for further terms of 12 months unless cancelled in writing 30 days before the end.”', 'It goes on for another year if you forget to cancel. Put the last day for cancelling in your calendar.'],
              ['“An early termination fee applies.”', 'You pay extra if you stop before the end. Ask for the amount in dollars.'],
              ['“The promotional rate applies to the first three months.”', 'It is cheap at first. Find the price after that.'],
              ['“The customer is liable for loss or damage.”', 'If it breaks or is stolen, you pay.'],
              ['“Sold as is.”', 'You take it with its faults, and the seller promises nothing.'],
              ['“The co-signer is jointly responsible.”', 'Whoever signs with you must pay if you do not.'],
              ['“In the event of default”', 'If you miss a payment or break another promise'],
            ], { bold: false, size: 0.93 }],
            ['page'],
            ['h', 'Before you sign'],
            ['ticks', ['I read every page, at home, without hurry', 'Somebody I trust read it too', 'What the seller told me is written in it', 'No space is empty. I filled it in or crossed it out', 'Changes are signed by both of us', 'I have a complete copy with both signatures'], 2],
            ['warn', '“Sign today or the offer is gone” is a reason to wait. You may always say: “I will read it at home.”'],
            ['h', 'If you change your mind'],
            ['dots', states ? [
              'For most contracts there is no way back. Some have a cooling-off period, a few days in which you can cancel without a reason.',
              'Federal rule: you have until midnight of the third business day for a sale of $25 or more at your home, or $130 or more at a seller’s temporary place, such as a hotel room or a fair. Saturday counts as a business day. Sundays and federal holidays do not.',
              'It does not cover sales made entirely online, by mail or by phone, or real estate and insurance. Your state may give you more rights.',
              'Cancel in writing, keep a copy, and keep the proof that you sent it. If the seller refuses, tell **ReportFraud.ftc.gov** and the attorney general of your state.',
            ] : [
              'For most contracts there is no way back. Some have a cooling-off period, a few days in which you can cancel without a reason.',
              quebec ? 'In Quebec, you have 10 days after you receive your copy to cancel a contract with a door-to-door seller. You need no reason and pay no fee.' : 'In Ontario, for example, you have 10 days after you receive your copy to cancel a contract of more than $50 that you signed at home. Other provinces have their own rules.',
              'Cancel in writing, keep a copy, and keep the proof that you sent it, such as the receipt for registered mail.',
              quebec ? 'For help, ask the Office de la protection du consommateur (OPC).' : 'For help, ask the consumer protection office of your province or territory.',
            ]],
            ['small', 'This sheet gives general information, not legal advice. Rules change and differ from place to place. For a big contract or a dispute, ask a lawyer, a legal aid office or a community legal clinic.'],
          ],
          practice: ['Practice with the examples',
            ['p', 'Use the pay stub, the bill and the statement on the pages before. A calculator is fine.'],
            ['h', 'Pay stub'],
            ['steps', ['How much did Sam earn before anything was taken off? {50}', 'How much was taken off? Which deduction is the largest? {50}', 'What percent of the gross pay was taken off? Round to one decimal place. {40}', 'Sam worked 5 hours of overtime, not 4. What should the gross pay be? {40}']],
            ['h', 'Electricity bill'],
            ['steps', ['How many kilowatt-hours were used on an average day? {40}', 'Which charges would still be there if nobody were home all month? {60}', 'The family uses 450 kWh next month. How much is the new bill, with the tax? {40}']],
            ['h', 'Credit card'],
            ['steps', ['How much must be paid, and by when, so that no interest is added? {60}', 'Only the minimum is paid. How much is still owed? {40}']],
            ['h', 'Lease and contract'],
            ['steps', ['A lease ends on August 31. Notice must be given 60 days before. What is the last day to give it? {40}', 'A phone plan costs $45 a month for 24 months, and $60 to start. What does it cost in all? {40}', states ? 'On a Friday, a seller at your door sells you a $400 vacuum cleaner. Monday and Tuesday are not holidays. Until when can you cancel? {50}' : 'A seller at your door sells you a $400 vacuum cleaner. You get your copy of the contract on May 4 and have 10 days to cancel. What is the last day? {40}', 'Rent is $1,200 a month. Heat is not included and costs about $95 a month. What does the home cost in a year? {40}']],
          ],
          answers: ['Answers',
            ['h', 'Pay stub'],
            ['steps', [
              TX('{1}, the gross pay.', money(gross)),
              TX('{1}. The largest is: {2}, {3}.', money(taken), TX(off.reduce((most, row) => (row[1] > most[1] ? row : most))[0]), money(Math.max(...off.map(row => row[1])))),
              TX('Divide: {1} ÷ {2} = {3}%.', money(taken), money(gross), tenth(taken / gross * 100)),
              TX('One more hour at {1}: {2}.', money(30), money(gross + 30)),
            ]],
            ['h', 'Electricity bill'],
            ['steps', [
              TX('550 ÷ 30 = {1}, about 18 kWh a day.', tenth(550 / 30)),
              'The basic charge, at least part of the delivery, and the tax on them.',
              TX('Energy {1}, basic charge {2} and delivery {3} make {4}. With 5% tax: {5}. In real life the delivery may change a little too.', money(54), money(15), money(22), money(91), money(95.55)),
            ]],
            ['h', 'Credit card'],
            ['steps', [TX('{1}, the whole new balance, by April 15.', money(bought)), TX('{1} − {2} = {3}, and interest is added to it.', money(bought), money(least), money(bought - +least.toFixed(2)))]],
            ['h', 'Lease and contract'],
            ['steps', [
              'July 2. It is safer to give it in June, in writing.',
              TX('24 × {1} + {2} = {3}, before taxes.', money(45), money(60), money(1140)),
              states ? 'Until midnight on Tuesday. Saturday and Monday are business days, Sunday is not.' : 'May 14. The day after you get the copy is day 1.',
              TX('12 × {1} = {2}.', money(1295), money(15540)),
            ]],
          ],
          mine: ['My own papers',
            ['p', 'Fill this in with the real paper beside you. An empty line shows you what to ask. Keep the page at home: it holds private facts.'],
            ['h', 'My pay'], ['fields', 2, ['Employer:', 'Paid every:', 'Rate for one hour:', 'Usual hours:', 'Gross pay:', 'Net pay:', 'Who answers pay questions:', 'Phone or email:']],
            ['h', 'My lease'], ['fields', 2, ['Landlord:', 'Phone, day and night:', 'First day:', 'Last day:', 'Rent:', 'Paid on day:', 'Deposit:', 'Deposit receipt is kept:', 'Included in the rent:', 'Not included:', 'Give notice before:', 'Next rent increase:']],
            ['page'],
            ['h', 'My contracts and bills'],
            ['table', ['Company', 'Kind of service', 'Cost each month', 'Ends or renews on', 'Cancel before'], [4, 4, 3, 3, 3], Array.from({ length: 9 }, () => [{ pic: () => '', tall: 7 }, '', '', '', ''])],
            ['h', 'Notes from a phone call about a bill'], ['fields', 2, ['Company:', 'Date and time:', 'I spoke with:', 'Reference number:']],
            ['lines', 6, 'What we agreed:'],
          ],
        };
      });
