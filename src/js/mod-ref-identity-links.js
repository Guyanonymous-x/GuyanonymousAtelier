    // V11.3, student identity 5 of 5: links. Only links: nothing of these organizations is in the app, because none of them (gov.uk apart) gives leave to pass its material on. Every page was opened on 2026-12-26. SOGI 123: its maker, ARC Foundation, announced on 2026-09-29 that it is closing, no successor named; B.C. removed it from government websites on 2026-11-25. Open every page again before each release.
    // [for whom, where, organization, title of the page, address, what it is good for, language]
    const IDENTITY_LINKS = [
      ['teachers', 'canada', 'pflag Canada', 'What to Say When a Student Comes Out to You', 'https://pflagcanada.ca/resources/when-a-student-comes-out-to-you/', 'Short and practical: words to use, words to avoid, privacy.', 'English'],
      ['teachers', 'canada', 'pflag Canada', 'Quand un ou une élève fait son coming out auprès de vous', 'https://pflagcanada.ca/resources/quand-un-ou-une-eleve-fait-son-coming-out-aupres-de-vous/?lang=fr', 'The same guide in French.', 'French'],
      ['teachers', 'canada', 'Egale Canada', 'Educator Response Guides', 'https://egale.ca/awareness/educator-response-guides/', 'Answers for hard moments: hurtful remarks, faith, worries of parents.', 'English'],
      ['teachers', 'canada', 'Tel-jeunes', 'La Trousse Tel-jeunes : Outils pour le personnel scolaire', 'https://troussetj.teljeunes.com/', 'Ready workshops on relationships and mental health, for all students.', 'French'],
      ['teachers', 'canada', 'SOGI 123 (ARC Foundation)', 'Teaching Resources', 'https://www.sogieducation.org/resources/', 'Lesson plans from British Columbia. Its guides: sheet 1164. The organization is closing, so the page may move or go. Look up whether your district allows it.', 'English, French'],
      ['teachers', 'states', 'Welcoming Schools (HRC Foundation)', 'When a Student Comes Out: Responding with Trust, Care, and Affirmation', 'https://welcomingschools.org/resources/when-a-student-comes-out-responding-with-trust-care-and-affirmation', 'A fuller guide to that moment. Compare it with the law of your state.', 'English'],
      ['teachers', 'states', 'The Trevor Project', 'Creating Safer Spaces in Schools for LGBTQ+ Young People', 'https://www.thetrevorproject.org/resources/guide/creating-safer-spaces-in-schools-for-lgbtq-young-people/', 'What makes a school safer, and why it matters.', 'English'],
      ['teachers', 'states', 'Glisten (once called GLSEN)', 'For Educators', 'https://glisten.org/educators/', 'Lesson plans, courses for staff, help with a student club.', 'English'],
      ['teachers', 'kingdom', 'Just Like Us', 'Resource Library', 'https://justlikeus.org/resource-library/', 'Lessons, assemblies and posters by age. School staff have to sign up.', 'English'],
      ['teachers', 'kingdom', 'Mermaids', 'Mermaids Support Line', 'https://mermaidsuk.org.uk/support-line/', 'Teachers may call too, with questions about a trans pupil.', 'English'],
      ['teachers', 'spanish', 'The Trevor Project México', 'Escuela para todxs: guía para crear espacios escolares seguros para juventudes LGBTQ+', 'https://www.thetrevorproject.mx/recursos/escuela-para-todxs-guia-para-crear-espacios-escolares-seguros-para-juventudes-lgbtq/', 'How to make a school safe, for students and for those beside them.', 'Spanish'],

      ['heads', 'canada', 'Government of Alberta', 'Gay-straight alliances', 'https://www.alberta.ca/gay-straight-alliances', 'What the law asks of a principal when students want a group.', 'English'],
      ['heads', 'canada', 'Fyrefly Institute, University of Alberta', 'Educational Resources', 'https://www.ualberta.ca/en/fyrefly-institute/educational-resources/educational-resources-page.html', 'Mostly about the new laws in Alberta and what they mean for schools.', 'English'],
      ['heads', 'canada', 'Gouvernement du Québec', 'Ressources pour le personnel scolaire sur l’entraide et le bien-être à l’école', 'https://www.quebec.ca/gouvernement/politiques-orientations/strategie-entraide-et-bien-etre-a-lecole/personnel-scolaire', 'Leads to the ministry’s guide on sexual and gender diversity.', 'French'],
      ['heads', 'states', 'Southern Poverty Law Center', 'Best Practices for Serving LGBTQ Students', 'https://www.splcenter.org/resources/reports/best-practices-for-serving-lgbtq-students/', 'A guide for the whole school: rules, lessons, families.', 'English'],
      ['heads', 'states', 'Glisten (once called GLSEN)', 'Inclusive Policy Recommendations', 'https://glisten.org/resources/inclusive-policy/', 'Model rules against bullying.', 'English'],
      ['heads', 'states', 'Movement Advancement Project', 'Equality Maps', 'https://mapresearch.org/equality-map/safe-school-laws/', 'Which state has which law. A way to find the law, not the law itself.', 'English'],
      ['heads', 'kingdom', 'Department for Education', 'Keeping children safe in education', 'https://www.gov.uk/government/publications/keeping-children-safe-in-education--2', 'The rules schools in England must follow, pupils who question their gender included.', 'English'],
      ['heads', 'kingdom', 'LGBT Youth Scotland', 'Supporting Transgender Young People in School', 'https://lgbtyouth.org.uk/supporting-transgender-young-people-in-schools/', 'Presents the guidance of the Scottish Government.', 'English'],

      ['families', 'canada', 'pflag Canada', 'My Teen Just Came Out: The First 48 Hours', 'https://pflagcanada.ca/resources/your-teen-just-came-out-the-first-48-hours/', 'Calm first steps for a parent.', 'English'],
      ['families', 'canada', 'pflag Canada', 'Mon ado a fait son coming out : les 48 premières heures', 'https://pflagcanada.ca/resources/votre-ado-vient-de-faire-son-coming-out-les-48-premieres-heures/?lang=fr', 'The same page in French.', 'French'],
      ['families', 'states', 'PFLAG', 'Our Children', 'https://pflag.org/resource/our-children/', 'A booklet with the questions most families have.', 'English'],
      ['families', 'states', 'Family Acceptance Project', 'Evidence-Based Resources', 'https://lgbtqfamilyacceptance.org/evidence-based-resources/', 'Posters on what families do that helps, and what harms.', 'English, Spanish and more'],
      ['families', 'kingdom', 'Just Like Us', 'LGBT+ Guide for Parents and Carers', 'https://justlikeus.org/lgbt-guide-for-parents-and-carers/', 'The questions parents ask most.', 'English'],
      ['families', 'kingdom', 'Mermaids', 'Families', 'https://mermaidsuk.org.uk/families/', 'For families of trans children.', 'English'],
      ['families', 'spanish', 'PFLAG', 'Nuestros hijos', 'https://pflag.org/resource/nuestros-hijos/', 'A booklet with the questions most families have.', 'Spanish'],
      ['families', 'spanish', 'The Trevor Project México', 'Aquí eres bienvenidx: crea espacios seguros en familia', 'https://www.thetrevorproject.mx/recursos/guia-aqui-eres-bienvenidx-como-crear-espacios-seguros/', 'Short stories, and sentences to use when the family is together.', 'Spanish'],
      ['families', 'spanish', 'Child Mind Institute', 'Cómo apoyar a niños LGBTQ+', 'https://childmind.org/es/articulo/como-apoyar-a-los-ninos-lgbtq/', 'A plain article on what children need from their parents.', 'Spanish'],

      ['students', 'canada', 'Kids Help Phone', 'Kids Help Phone', 'https://kidshelpphone.ca/', 'Somebody to talk to, and things to read, about anything.', 'English'],
      ['students', 'canada', 'Jeunesse, J’écoute', 'Jeunesse, J’écoute', 'https://jeunessejecoute.ca/', 'Somebody to talk to, and things to read, about anything.', 'French'],
      ['students', 'canada', 'pflag Canada', 'When Home Isn’t Affirming', 'https://pflagcanada.ca/resources/when-home-isnt-affirming/', 'Staying safe when the family does not accept you. Nobody is pushed to come out.', 'English'],
      ['students', 'canada', 'pflag Canada', 'Quand votre famille n’est pas accueillante', 'https://pflagcanada.ca/resources/quand-votre-famille-nest-pas-accueillante/?lang=fr', 'The same page in French.', 'French'],
      ['students', 'canada', 'Interligne', 'Jeunesse', 'https://interligne.co/jeunesse/', 'Help for young people, and for a group at school.', 'French'],
      ['students', 'canada', '2 Spirits in Motion Society', '2 Spirits in Motion', 'https://www.2spiritsinmotion.com/', 'A Two-Spirit organization for all of Canada.', 'English'],
      ['students', 'states', 'The Trevor Project', 'The Coming Out Handbook', 'https://www.thetrevorproject.org/resources/guide/the-coming-out-handbook/', 'Whether to tell, when, and whom.', 'English'],
      ['students', 'states', 'Glisten (once called GLSEN)', 'For Students', 'https://glisten.org/students/', 'Clubs, rights and events.', 'English'],
      ['students', 'kingdom', 'Childline', 'Childline', 'https://www.childline.org.uk/', 'Somebody to talk to, for everybody under 19.', 'English'],
      ['students', 'kingdom', 'The Proud Trust', 'Information and Advice', 'https://www.theproudtrust.org/for-young-people/information-and-advice/', 'Advice, groups on the internet and a chat.', 'English'],
      ['students', 'spanish', 'The Trevor Project México', 'Salir del Clóset', 'https://www.thetrevorproject.mx/recursos/manual-salir-del-closet/', 'Whether to tell, when, and whom.', 'Spanish']
    ];
    REF11.make(1163, 'ref-identity-links', 'Links: supporting LGBTQ+ students',
      'Good pages by other organizations, sorted for teachers, principals, families and students, for Canada, the United States, the United Kingdom and in Spanish. Click a link: it opens in a new browser tab.',
      { group: 'identity', grades: 'K3 46 79 1012', web: true },
      [['use', 'How to use the list'], ['teachers', 'For teachers'], ['heads', 'For principals and heads'], ['families', 'For families'], ['students', 'For students']],
      [pSel('country', 'Links for', 'canada', [['canada', 'Canada'], ['states', 'United States'], ['kingdom', 'United Kingdom'], ['spanish', 'In Spanish'], ['all', 'All the links']])],
      (K, get) => {
        const country = get('country');
        const list = who => { const rows = IDENTITY_LINKS.filter(link => link[0] === who && (country === 'all' || link[1] === country)); return rows.length ? [['table', ['Organization', 'Title of the page', 'Good for'], [3.4, 5.6, 5.4], rows.map(([, , group, title, address, good, language]) => [group, [title, `**${/^https?:\/\/(?:www\.)?([^/]+)/.exec(address)[1]}**`], [good, language]]), { shade: true, bold: false, links: rows.map(link => link[4]), linkAt: [1] }]] : [['p', 'None was found for this choice. Look at the lists for the other countries.']]; };
        const checked = ['small', 'Every page was opened on 26 December 2026. If one has moved, search for the organization and the title together.'];
        return {
          use: ['How to use this list',
            ['p', 'These pages belong to other organizations. Nothing of theirs is copied here. Each line has the name of the organization, the exact title of the page and the site it is on. Pages move; with the name and the title you can find them again.'],
            ['h', 'On screen'],
            ['p', 'Click the title of a page: it opens in a new browser tab. This works in the saved PDF too.'],
            ['h', 'Before you use one'],
            ['ticks', ['Look at the date. Rules change faster than pages. A guide that was right last year may be wrong today.', 'Look at the country. A page from another country may give advice that is against the rules where you teach.', 'Read it to the end before you give it to anybody.', 'Look up whether material for students needs approval. Sheet 1161 shows what to look up.', 'Do not send a link to a student’s school account, or home on paper, without asking the student. Others may see it.', 'Many of these pages may be read and printed for yourself, but not copied into a book or put on another website.']],
            ['h', 'If a student should be able to look alone'],
            ['dots', ['A school computer keeps a record of the pages, and so may a phone that belongs to the family.', 'Many of these sites have a button to leave quickly.', 'A help line may be the better first step: sheet 1162.']],
            ['h', 'Our own links'],
            ['lines', 5, 'Good pages from our city, our district and our union:'],
          ],
          teachers: ['Links for teachers', ...list('teachers'), checked],
          heads: ['Links for principals and heads', ...list('heads'), checked],
          families: ['Links for families', ['p', 'Give these to a family only if the student has told them already, or has asked you to.'], ...list('families'), checked],
          students: ['Links for students', ['p', 'Read these yourself first. For danger or thoughts of suicide use a help line, not a web page: sheet 1162.'], ...list('students'), checked],
        };
      });
