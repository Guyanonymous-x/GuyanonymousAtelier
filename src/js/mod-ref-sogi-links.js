    // V11.4: SOGI 123, a short list of links (sheet 1164). Asked for by Dave on 2026-12-26: not a copy of its site, but an easy way to its guides and resources.
    // Nothing of SOGI 123 is in the app: it gives no leave to pass its material on. Every link was opened on 2026-12-26. Titles are names, so they are never translated.
    // sogieducation.org/?p=NUMBER is the site's own short address of a page; for a document it is the page the document stands on.
    // i18n-skip-start
    const SOGI_WHO = 'SOGI 123', SOGI_SITE = 'https://www.sogieducation.org/', sogiShort = at => (typeof at === 'number' ? 'sogieducation.org/?p=' + at : at);
    // what: [English: [title, address after sogieducation.org/, short address or number], French: the same]
    const SOGI_TITLES = {
      home: [['SOGI 123', '', 'sogieducation.org'], ['SOGI 123', 'fr-home/', 'sogieducation.org/fr-home']],
      all: [['Teaching Resources', 'resources/', 'sogieducation.org/resources'], ['Ressources', 'ressources/', 'sogieducation.org/ressources']],
      guide: [['SOGI-Inclusive Education Resource Guide', 'wp-content/uploads/2026/12/ResourceGuide-2-2.pdf', 367], ['L’éducation OSIG-inclusive : guide de ressources', 'wp-content/uploads/2026/12/SOGI123_ResourceGuide_FR-3.pdf', 367]],
      list: [['SOGI-Inclusive Classroom Checklist', 'wp-content/uploads/2025/09/SOGI-Inclusive-Classroom-Checklist.pdf', 369], ['Liste de contrôle pour une classe inclusive en OSIG', 'wp-content/uploads/2025/09/FR_SOGI-Inclusive-Classroom-Checklist.pdf', 655]],
      tells: [['When a Student Comes Out to You', 'wp-content/uploads/2024/08/When-a-Student-Comes-Out-Guide.pdf', 365], ['Quand un jeune partage sa sortie du placard avec vous', 'resource/quand-un-jeune-partage-sa-sortie-du-placard-avec-vous/', 623]],
      scripts: [['Common Questions About SOGI in Schools: Sample Scripts for Educators', 'wp-content/uploads/2025/04/English_Common-Questions-about-SOGI-in-Schools_Educators.pdf', 1214], ['Questions fréquentes sur l’OSIG à l’école : exemples de discussions pour le personnel scolaire', 'wp-content/uploads/2025/04/FR-Questions-frequentes-sur-lOSIG-a-lecole-personnel-scolaire.pdf', 1228]],
      hard: [['Navigating Complex Conversations', 'wp-content/uploads/2026/04/EN_Navigating-Complex-Conversations.pdf', 1375], ['Gérer les conversations difficiles', 'wp-content/uploads/2026/04/FR_Gerer-les-conversations-difficiles.pdf', 1381]],
      small: [['Elementary Lesson Plans', 'resource/elementary-lesson-plans/', 376], ['Plans de cours pour le primaire', 'resource/plans-de-cours-pour-le-primaire/', 668]],
      family: [['K/1 Social Studies & PHE – Family Diversity', 'resource/k-1-social-studies-phe-family-diversity/', 419], ['Maternelle et 1re année – la diversité familiale', 'resource/maternelle-et-1re-annee-sciences-humaines-et-sociales-et-education-physique-et-sante-la-diversite-familiale/', 1087]],
      rights: [['5/6/7 Social Studies – LGBTQ+ Human Rights', 'resource/5-6-7-social-studies-lgbtq-human-rights/', 430], ['5e à la 7e année, Sciences humaines – Droits des personnes LGBTQ+', 'resource/sciences-humaines-5e-a-la-7e-annee-droits-des-personnes-lgbtq/', 1103]],
      words: [['8-12 – Why “That’s So Gay” is not Okay', 'resource/8-12-why-thats-so-gay-is-not-okay/', 418], ['8e à la 12e année : pourquoi « C’est tellement gai » n’est pas OK', 'resource/8e-a-la-12e-annee-pourquoi-cest-tellement-gai-est-inapproprie/', 716]],
      policy: [['SOGI Policy Guide', 'wp-content/uploads/2026/12/moe-sogi-policy-guide.pdf', 367], ['10 éléments clés pour les politiques et les procédures', 'wp-content/uploads/2026/12/FR_10-key-elements-policy-procedures.pdf', 367]],
      alberta: [['Alberta’s Education Amendment Act, 2024', 'resource/albertas-education-amendment-act-2024/', 1255], ['Education Amendment Act, 2024 de L’Alberta', 'resource/education-amendment-act-2024-de-lalberta/', 1388]],
      leaflet: [['Common Questions About SOGI in Schools', 'wp-content/uploads/2025/03/Common-Questions-About-SOGI-in-Schools-1-PAGER.pdf', 1220], ['Questions fréquentes sur l’OSIG à l’école', 'wp-content/uploads/2025/04/Questions-frequentes-sur-lOSIG-a-lecole-pour-parents.pdf', 1225]],
      tongues: [['Common Questions About SOGI in Schools: For Parents & Caregivers', 'resource/common-questions-about-sogi-in-schools-for-parents-caregivers/', 1220], ['Questions fréquentes sur l’OSIG à l’école : pour les parents et les adultes de confiance', 'resource/questions-frequentes-sur-losig-a-lecole-pour-les-parents-et-les-adultes-de-confiance/', 1225]],
      evening: [['Parent Presentation About SOGI in Schools', 'resource/parent-presentation-about-sogi-in-schools/', 409], ['Présentation pour les parents sur l’OSIG à l’école', 'resource/presentation-pour-les-parents-sur-losig-a-lecole/', 710]]
    };
    // i18n-skip-end
    const SOGI_LIST = [
      ['The website', [['home', 'The website itself.'], ['all', 'All its guides and lesson plans. Choose the grade, the language and the kind there.']]],
      ['Guides for teachers', [['guide', 'The main guide for teachers.'], ['list', 'Look at your classroom, point by point.'], ['tells', 'What to do when a student confides in you.'], ['scripts', 'Answers to questions from students and families.'], ['hard', 'For tough questions and false claims.']]],
      ['Lesson plans', [['small', 'How to begin in the younger grades.'], ['family', 'Kindergarten and grade 1: what a family is.'], ['rights', 'Grades 5 to 7: human rights.'], ['words', 'Grades 8 to 12: words that hurt.']]],
      ['For principals', [['policy', 'What a good school policy has in it.'], ['alberta', 'What changed in Alberta, and what did not.']]],
      ['For parents', [['leaflet', 'A short handout with answers.'], ['tongues', 'The same questions, also in 11 other languages. None of them is Spanish.'], ['evening', 'Slides and a guide for an evening with parents.']]]
    ];
    const sogiTongue = choice => (choice === 'app' ? (I18N.cur === 'fr' ? 'fr' : 'en') : choice), sogiPage = (key, tongue) => SOGI_TITLES[key][tongue === 'fr' ? 1 : 0];
    REF11.make(1164, 'ref-sogi-links', 'SOGI 123: links to its guides and teacher resources',
      'The quick way to the SOGI 123 website, its guides, lesson plans and pages for parents. Click a link: it opens in a new browser tab.',
      { group: 'identity', grades: 'K3 46 79 1012', web: true },
      [['links', 'Links']],
      [pSel('sogiIn', 'Pages of SOGI 123 in', 'app', [['app', 'As the app’s language'], ['en', 'English'], ['fr', 'French']])],
      (K, get) => {
        const tongue = sogiTongue(get('sogiIn')); I18N.keep(Object.values(SOGI_TITLES).flat().flatMap(([title, , at]) => [title, sogiShort(at)]).concat(SOGI_WHO));
        const sorry = I18N.cur === 'es' ? [['note', ['**We are sorry: these resources are not in Spanish.**', 'SOGI 123 publishes its pages in English and French, and we could not turn them into Spanish for you. The links below lead to its own website. Many browsers can translate a page. Such a translation can have mistakes.', 'Sheet 1163 has links to pages that were written in Spanish: choose “In Spanish” there.']]] : [];
        return {
          links: ['SOGI 123: links to its guides and teacher resources', ...sorry,
            ['p', 'SOGI stands for sexual orientation and gender identity. SOGI 123 is a Canadian program for schools, from British Columbia. Click a title: it opens in a new browser tab. On paper, type the address.'],
            ...SOGI_LIST.flatMap(([label, list]) => [['h', label], ['table', null, [5.2, 4.5, 4.5], list.map(([key, good]) => { const [title, , at] = sogiPage(key, tongue); return [title, good, sogiShort(at)]; }), { size: 0.92, links: list.map(([key]) => SOGI_SITE + sogiPage(key, tongue)[1]), linkAt: [0, 2] }]]),
            ['small', 'A short address leads to the page where the document stands. Every link was opened on 26 December 2026. If one has moved, search for SOGI 123 and the title together.'],
            ['warn', 'The organization behind SOGI 123 said in September 2026 that it is closing. These pages may move or go. Some schools and districts do not allow them: look up your rule first (sheet 1161).']],
        };
      });
