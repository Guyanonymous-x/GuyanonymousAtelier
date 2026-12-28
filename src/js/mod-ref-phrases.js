    // V10.1, reference sheet 24 of 50 (1132): polite phrases in 12 languages, one block for each language. Pages opened on 2026-12-22: Omniglot "Useful phrases" in French, Spanish, Portuguese, German, Ukrainian, Arabic, Persian, Punjabi, Mandarin, Tagalog, Vietnamese and Korean; the Wikivoyage phrasebooks of the same languages, with those for Brazilian Portuguese and Dari; firstvoices.com and fpcc.ca. Not word for word in either phrasebook, but built from their patterns or taken from the newcomer cards of this program (mod-new-school-cards.js): "I need help" in most languages, "Please speak more slowly" in several, po added to some Tagalog sentences, the Vietnamese "What is your name?", the Korean "You’re welcome" and "I do not understand", the Punjabi "I do not understand" and polite "no", and the Spanish, Portuguese and Vietnamese welcome. No speaker of these languages has read the sheet; the sheet says so.
    REF11.make(1132, 'ref-phrases', 'Everyday phrases in 12 languages',
      'Polite phrases to greet, thank and help somebody in French, Spanish, Portuguese, German, Ukrainian, Arabic, Persian, Punjabi, Chinese, Tagalog, Vietnamese and Korean, with English letters where the script is different, a welcome poster and a page for one more language.',
      { web: 'drawn', group: 'language', tags: 'class', grades: '46 79 1012' },
      [['which', 'Which language is it?'], ['phrases', 'Phrases, language by language'], ['poster', 'Welcome poster'], ['own', 'One more language']],
      [['fr', 'French'], ['es', 'Spanish'], ['pt', 'Portuguese'], ['de', 'German'], ['uk', 'Ukrainian'], ['ar', 'Arabic'], ['fa', 'Persian'], ['pa', 'Punjabi'], ['zh', 'Chinese'], ['tl', 'Tagalog'], ['vi', 'Vietnamese'], ['ko', 'Korean'], ['en', 'The English language']]
        .map(([code, name]) => Object.assign(pBool(code, name, true), { on: () => I18N.cur !== code })),
      (K, get) => {
        const { box, say, line, draw1, INK, wideOf, fitSize } = K;
        // The words of the languages themselves, never translated. A row: hello, goodbye, please, thank you, you’re welcome, yes / no, excuse me, how are you, your name, my name, I do not understand, more slowly, I need help, washroom, welcome.
        // i18n-skip-start
        const ORDER = ['fr', 'uk', 'es', 'ar', 'pt', 'fa', 'de', 'pa', 'tl', 'zh', 'vi', 'ko', 'en']; // a language with its own script takes more room: it shares a page with one in Latin letters
        const LISTED = ['fr', 'es', 'pt', 'de', 'tl', 'vi', 'uk', 'ar', 'fa', 'pa', 'zh', 'ko', 'en'];
        const OWN = { fr: 'français', es: 'español', pt: 'português', de: 'Deutsch', uk: 'українська', ar: 'العربية', fa: 'فارسی', pa: 'ਪੰਜਾਬੀ', zh: '中文', tl: 'Tagalog', vi: 'Tiếng Việt', ko: '한국어', en: 'English' };
        const WORDS = {
          fr: ['Bonjour.', 'Au revoir.', 'S’il vous plaît.', 'Merci.', 'De rien.', 'Oui. / Non.', 'Excusez-moi. / Pardon.', 'Comment allez-vous?', 'Comment vous appelez-vous?', 'Je m’appelle …', 'Je ne comprends pas.', 'Parlez plus lentement, s’il vous plaît.', 'J’ai besoin d’aide.', 'Où sont les toilettes?', 'Bienvenue!'],
          es: ['Hola.', 'Adiós.', 'Por favor.', 'Gracias.', 'De nada.', 'Sí. / No.', 'Disculpe. / Perdón.', '¿Cómo está?', '¿Cómo se llama?', 'Me llamo …', 'No entiendo.', 'Hable más despacio, por favor.', 'Necesito ayuda.', '¿Dónde está el baño?', '¡Te damos la bienvenida!'],
          pt: ['Olá.', 'Tchau.', 'Por favor.', 'Obrigado. / Obrigada.', 'De nada.', 'Sim. / Não.', 'Com licença. / Desculpe.', 'Como está?', 'Como se chama?', 'Meu nome é …', 'Não entendo.', 'Fale mais devagar, por favor.', 'Preciso de ajuda.', 'Onde é a casa de banho? / Onde é o banheiro?', 'Boas-vindas!'],
          de: ['Guten Tag.', 'Auf Wiedersehen.', 'Bitte.', 'Danke.', 'Bitte schön.', 'Ja. / Nein.', 'Entschuldigung.', 'Wie geht es Ihnen?', 'Wie heißen Sie?', 'Ich heiße …', 'Ich verstehe nicht.', 'Bitte sprechen Sie langsamer.', 'Ich brauche Hilfe.', 'Wo ist die Toilette?', 'Willkommen!'],
          uk: ['Добрий день.', 'До побачення.', 'Будь ласка.', 'Дякую.', 'Прошу.', 'Так. / Ні.', 'Вибачте.', 'Як справи?', 'Як вас звати?', 'Мене звати …', 'Я не розумію.', 'Говоріть повільніше, будь ласка.', 'Мені потрібна допомога.', 'Де туалет?', 'Ласкаво просимо!'],
          ar: ['مرحبا.', 'مع السلامة.', 'من فضلك.', 'شكرًا.', 'عفوًا.', 'نعم. / لا.', 'عذرًا.', 'كيف حالك؟', 'ما اسمك؟', 'اسمي …', 'لا أفهم.', 'ببطء من فضلك.', 'أحتاج إلى مساعدة.', 'أين الحمّام؟', 'أهلًا وسهلًا!'],
          fa: ['سلام.', 'خداحافظ.', 'لطفاً.', 'متشکرم.', 'خواهش می‌کنم.', 'بله. / نه.', 'ببخشید.', 'حال شما چطور است؟', 'اسم شما چیست؟', 'اسم من … است.', 'نمی‌فهمم.', 'لطفاً آهسته‌تر صحبت کنید.', 'به کمک نیاز دارم.', 'دستشویی کجاست؟', 'خوش آمدید!'],
          pa: ['ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ।', 'ਫਿਰ ਮਿਲਾਂਗੇ।', 'ਕਿਰਪਾ ਕਰਕੇ।', 'ਧੰਨਵਾਦ।', 'ਕੋਈ ਗੱਲ ਨਹੀਂ।', 'ਹਾਂ ਜੀ। / ਨਹੀਂ ਜੀ।', 'ਮਾਫ਼ ਕਰਨਾ।', 'ਤੁਹਾਡਾ ਕੀ ਹਾਲ ਹੈ?', 'ਤੁਹਾਡਾ ਨਾਂ ਕੀ ਹੈ?', 'ਮੇਰਾ ਨਾਂ … ਹੈ।', 'ਮੈਨੂੰ ਸਮਝ ਨਹੀਂ ਆਈ।', 'ਕਿਰਪਾ ਕਰਕੇ ਹੌਲੀ ਬੋਲੋ।', 'ਮੈਨੂੰ ਮਦਦ ਚਾਹੀਦੀ ਹੈ।', 'ਬਾਥਰੂਮ ਕਿੱਥੇ ਹੈ?', 'ਜੀ ਆਇਆਂ ਨੂੰ!'],
          zh: ['你好。', '再见。', '请。', '谢谢。', '不客气。', '是。 / 不是。', '不好意思。', '你好吗？', '你叫什么名字？', '我叫……', '我不明白。', '请说慢一点。', '我需要帮助。', '洗手间在哪里？', '欢迎！'],
          tl: ['Kumusta po.', 'Paalam po.', 'Pakiusap po.', 'Salamat po.', 'Walang anuman.', 'Opo. / Hindi po.', 'Paumanhin po.', 'Kumusta po kayo?', 'Ano po ang pangalan ninyo?', 'Ang pangalan ko po ay …', 'Hindi ko po naiintindihan.', 'Pakibagalan po ang pagsasalita.', 'Kailangan ko po ng tulong.', 'Nasaan po ang banyo?', 'Maligayang pagdating!'],
          vi: ['Xin chào.', 'Tạm biệt.', 'Làm ơn.', 'Cảm ơn.', 'Không có gì.', 'Vâng. / Không.', 'Xin lỗi.', 'Bạn khỏe không?', 'Bạn tên là gì?', 'Tôi tên là …', 'Tôi không hiểu.', 'Làm ơn nói chậm hơn.', 'Tôi cần giúp đỡ.', 'Nhà vệ sinh ở đâu?', 'Chào mừng!'],
          ko: ['안녕하세요.', '안녕히 가세요. / 안녕히 계세요.', '부탁합니다.', '감사합니다.', '천만에요.', '네. / 아니요.', '실례합니다. / 죄송합니다.', '어떻게 지내세요?', '성함이 어떻게 되세요?', '제 이름은 …입니다.', '이해가 안 돼요.', '천천히 말씀해 주세요.', '도움이 필요해요.', '화장실이 어디예요?', '환영합니다!'],
          en: ['Hello.', 'Goodbye.', 'Please.', 'Thank you.', 'You’re welcome.', 'Yes. / No.', 'Excuse me. / Sorry.', 'How are you?', 'What is your name?', 'My name is …', 'I do not understand.', 'Please speak more slowly.', 'I need help.', 'Where is the washroom?', 'Welcome!'],
        };
        // the same phrases in Latin letters
        const SOUNDS = {
          uk: ['Dobryy den.', 'Do pobachennya.', 'Bud laska.', 'Dyakuyu.', 'Proshu.', 'Tak. / Ni.', 'Vybachte.', 'Yak spravy?', 'Yak vas zvaty?', 'Mene zvaty …', 'Ya ne rozumiyu.', 'Hovorit povilnishe, bud laska.', 'Meni potribna dopomoha.', 'De tualet?', 'Laskavo prosymo!'],
          ar: ['Marhaban.', 'Ma’a as-salama.', 'Min fadlak. / Min fadlik.', 'Shukran.', '’Afwan.', 'Na’am. / La.', '’Udhran.', 'Kayfa halak? / Kayfa halik?', 'Ma ismuka? / Ma ismuki?', 'Ismi …', 'La afham.', 'Bibut’ min fadlak. / Bibut’ min fadlik.', 'Ahtaju ila musa’ada.', 'Ayna al-hammam?', 'Ahlan wa sahlan!'],
          fa: ['Salam.', 'Khoda hafez.', 'Lotfan.', 'Motashakkeram.', 'Khahesh mikonam.', 'Baleh. / Na.', 'Bebakhshid.', 'Hal-e shoma chetor ast?', 'Esm-e shoma chist?', 'Esm-e man … ast.', 'Nemifahmam.', 'Lotfan ahesteh-tar sohbat konid.', 'Be komak niaz daram.', 'Dastshuyi kojast?', 'Khosh amadid!'],
          pa: ['Sat sri akal.', 'Phir milange.', 'Kirpa karke.', 'Dhannvaad.', 'Koi gall nahin.', 'Haan ji. / Nahin ji.', 'Maaf karna.', 'Tuhada ki haal hai?', 'Tuhada naan ki hai?', 'Mera naan … hai.', 'Mainu samajh nahin aayi.', 'Kirpa karke hauli bolo.', 'Mainu madad chahidi hai.', 'Bathroom kitthe hai?', 'Ji aayan nu!'],
          zh: ['Nǐ hǎo.', 'Zàijiàn.', 'Qǐng.', 'Xièxie.', 'Bú kèqi.', 'Shì. / Bú shì.', 'Bù hǎoyìsi.', 'Nǐ hǎo ma?', 'Nǐ jiào shénme míngzi?', 'Wǒ jiào …', 'Wǒ bù míngbai.', 'Qǐng shuō màn yìdiǎn.', 'Wǒ xūyào bāngzhù.', 'Xǐshǒujiān zài nǎlǐ?', 'Huānyíng!'],
          ko: ['Annyeonghaseyo.', 'Annyeonghi gaseyo. / Annyeonghi gyeseyo.', 'Butakhamnida.', 'Gamsahamnida.', 'Cheonmaneyo.', 'Ne. / Aniyo.', 'Sillyehamnida. / Joesonghamnida.', 'Eotteoke jinaeseyo?', 'Seonghami eotteoke doeseyo?', 'Je ireumeun … imnida.', 'Ihaega an dwaeyo.', 'Cheoncheonhi malsseumhae juseyo.', 'Doumi piryohaeyo.', 'Hwajangsiri eodiyeyo?', 'Hwanyeonghamnida!'],
        };
        const LEFTWARD = { ar: 1, fa: 1 };
        // \u2060, never drawn, in front of each word: so that the "No" of Spanish is not turned into French. The words of a phrase in Arabic letters
        // stay one piece (~ is a space that does not break), or the first word would stand on the left.
        const kept = (words, code) => String(words).split(' / ').map(part => (LEFTWARD[code] ? part.replace(/ /g, '~') : part).replace(/\S+/g, word => '\u2060' + word)).join(' / ');
        const SHARE = get('printSize') === 'small' ? 0.82 : 0.87; const tableSize = { small: 3.7, normal: 4.2, large: 5.3 }[get('printSize')] * SHARE;
        // Arabic letters are small for their size: drawn a third larger
        const big = (words, code) => ({ tall: tableSize * 1.6, pic: (x, y) => { let here = x; return kept(words, code).split(' ').map(part => { const piece = part.replace(/~/g, '\u00a0'), size = tableSize * 1.33, body = say(piece, here, y + tableSize * 1.2, size, 700); here += wideOf(piece, size, 700) + size * 0.3; return body; }).join(''); } });
        const both = (code, index) => { const list = [LEFTWARD[code] ? big(WORDS[code][index], code) : '**' + kept(WORDS[code][index], code) + '**']; if (SOUNDS[code]) list.push(kept(SOUNDS[code][index])); return list; };
        const PAIRS = [[0, 7], [1, 8], [2, 9], [3, 10], [4, 11], [5, 12], [6, 13]];
        // i18n-skip-end
        const NAMES = { fr: 'French', es: 'Spanish', pt: 'Portuguese', de: 'German', uk: 'Ukrainian', ar: 'Arabic', fa: 'Persian', pa: 'Punjabi', zh: 'Chinese', tl: 'Tagalog', vi: 'Vietnamese', ko: 'Korean', en: 'The English language' };
        const LABELS = ['Hello.', 'Goodbye.', 'Please.', 'Thank you.', 'You’re welcome.', 'Yes. / No.', 'Excuse me, sorry.', 'How are you? (polite)', 'What is your name?', 'My name is …', 'I don’t understand.', 'Please speak more slowly.', 'I need some help.', 'Where is the washroom?'];
        const HINTS = {
          fr: 'Vous is the polite “you”. To a child or a friend, say tu: Comment vas-tu? Many letters at the end of a word are silent, and a vowel before n or m is often said through the nose. In Quebec, the answer to merci is often bienvenue.',
          es: 'These are the polite forms. To a child or a friend: ¿Cómo estás? ¿Cómo te llamas? The h is silent, j is a strong h, ñ is like ny in canyon, and in most places ll is like y in yes.',
          pt: 'A man or a boy says obrigado, a woman or a girl says obrigada. For the washroom, Portugal says casa de banho and Brazil says banheiro. Vowels with a wave (ã, õ) are said through the nose; nh is like ny in canyon, lh is like lli in million.',
          de: 'Sie is the polite “you”. To a child or a friend, say du: Wie heißt du? The w is said like v in very, z like ts in bits, ei like eye, and ß like ss.',
          uk: 'Ukrainian is written in Cyrillic letters. In the Latin letters here, zh is like s in pleasure, kh is like ch in the Scottish word loch, and y between two consonants is like i in bit. The r is rolled.',
          ar: 'Read Arabic from right to left. Where two forms are given in Latin letters, the first is said to a man or a boy, the second to a woman or a girl. This is standard Arabic, understood in many countries; at home people speak the Arabic of their own country.',
          fa: 'Persian is called Farsi in Iran and Dari in Afghanistan. Read it from right to left. The kh is like ch in the Scottish word loch. In Dari, thank you is tashakor.',
          pa: 'Sat sri akal is above all a Sikh greeting. Many Hindus say namaste, and many Muslims say assalam alaikum. Adding ji is polite. These are Gurmukhi letters, used in India; in Pakistan, Punjabi is written in Shahmukhi, from right to left.',
          zh: 'This is Mandarin, in simplified characters. Taiwan and Hong Kong use traditional ones, and Cantonese is spoken differently. The marks show the tune: ā stays high, á rises, ǎ dips and rises, à falls. The x is close to sh, and q is close to ch.',
          tl: 'Po and opo show respect to an adult. With children and friends, leave out po and say oo for yes. The ng is said as in singing. Many people from the Philippines call the washroom the CR, for comfort room.',
          vi: 'The word for “you” changes with age: bạn is for somebody of your own age, anh for a man and chị for a woman who is a little older. The marks also show the six tones. The letter đ is like d in dog, x is like s, and nh is like ny in canyon.',
          ko: 'For goodbye, say the first form to a person who is leaving, and the second to a person who is staying. In Latin letters, eo is like u in lust, and eu is said with the lips spread. The ending -yo or -nida is polite.',
          en: 'You is used for everybody, children and adults. For th, put the tip of the tongue between the teeth. How are you? is mostly a greeting: Fine, thank you is a good answer. In the United States, a washroom is called a restroom or a bathroom.',
        };
        const SIGNS = {
          fr: ['Accents: é, è, ê, ç. Short words with an apostrophe: l’, d’, j’', 'France, Quebec and other parts of Canada, Belgium, Switzerland, Haiti, many countries in Africa'],
          es: ['The letter ñ. Questions begin with ¿ and calls with ¡', 'Spain, Mexico, most of Central and South America'],
          pt: ['The letters ã, õ and ç; nh and lh inside words', 'Portugal, Brazil, Angola, Mozambique'],
          de: ['The letters ä, ö, ü and ß. Every noun has a capital letter', 'Germany, Austria, Switzerland'],
          uk: ['Cyrillic letters, with і, ї and є, which Russian does not have', 'Ukraine'],
          ar: ['Joined letters with dots, read from right to left', 'The Middle East and North Africa'],
          fa: ['Looks like Arabic, with four more letters: پ چ ژ گ', 'Iran, Afghanistan; also Tajikistan, in Cyrillic letters'],
          pa: ['Most letters hang from a line along the top', 'The Punjab, in India and Pakistan'],
          zh: ['Square characters, with no spaces between the words', 'China, Taiwan, Singapore'],
          tl: ['Latin letters. Many short words: ang, ng, mga, po', 'The Philippines'],
          vi: ['Latin letters with many marks, often two on one vowel', 'Vietnam'],
          ko: ['Blocks made of circles and straight lines, with spaces between the words', 'South Korea and North Korea'],
          en: ['Latin letters without accents. Many words with th, w and k', 'Canada, the United States, the United Kingdom, Australia and many more'],
        };
        const shownIn = I18N.cur === 'fr' || I18N.cur === 'es' ? I18N.cur : 'en', chosen = ORDER.filter(code => code !== shownIn && get(code));
        const named = code => { const name = I18N.T(NAMES[code]); return name.charAt(0).toUpperCase() + name.slice(1); };
        // small print: three languages in Latin letters on a page, or two with their own script
        const small = get('printSize') === 'small', most = get('printSize') === 'large' ? 2 : 3, blocks = []; let used = 0;
        (small ? LISTED.filter(code => chosen.includes(code)) : chosen).forEach(code => {
          const room = SOUNDS[code] ? (small ? 1.5 : 2) : 1; if (used && used + room > most) { blocks.push(['page']); used = 0; } used += room;
          blocks.push(['h', '\u2060' + named(code) + (named(code) === OWN[code] ? '' : ' · \u2060' + OWN[code])], ['small', HINTS[code]],
            ['table', null, [15, 20, 26, 26], PAIRS.map(([one, two]) => [LABELS[one], both(code, one), LABELS[two], both(code, two)]), { bold: false, size: SHARE }]);
        });
        const greeted = [shownIn].concat(chosen);
        const poster = (x, y, wide, tall) => {
          const list = greeted.slice(1), columns = 2, gap = 5, rows = Math.max(1, Math.ceil(list.length / columns)), first = Math.min(46, tall * 0.22), room = (tall - first - gap) / rows, cell = (wide - gap) / columns;
          const bubble = (left, top, broad, high, code, most) => {
            const words = '\u2060' + WORDS[code][14].replace(/ /g, '\u00a0'), label = '\u2060' + OWN[code], body = high - 6, size = fitSize(words, most, broad - 10, 700), foot = left + broad * 0.16;
            return box(left, top, broad, body, '#fff', 5) + `<path d="M${foot} ${top + body - 0.4}h9v.8h-9z" fill="#fff"/>` + draw1(`M${foot} ${top + body}L${foot - 1} ${top + body + 5}L${foot + 9} ${top + body}`, 0.4)
              + say(words, left + broad / 2, top + body * 0.45 + size * 0.24, size, 700, 'middle') + say(label, left + broad / 2, top + body - 3, 3.8, 400, 'middle', '#55627a');
          };
          return bubble(x, y, wide, first, shownIn, 21) + list.map((code, index) => bubble(x + (index % columns) * (cell + gap), y + first + gap + Math.floor(index / columns) * room, cell, room - 1, code, 10)).join('');
        };
        return {
          which: ['Which language is it?',
            ['p', 'You have a note, a sign or a name in front of you. Look at the letters first.'],
            ['table', ['Language', 'Its own name', 'How it looks', 'Where many people speak it'], [5, 5, 10, 10], LISTED.filter(code => chosen.includes(code)).map(code => ['\u2060' + named(code), LEFTWARD[code] ? big(OWN[code], code) : kept(OWN[code], code), SIGNS[code][0], SIGNS[code][1]]), { shade: true, size: 0.88 }],
            ['h', 'Talking with somebody who is learning your language'],
            ['dots', ['Speak a little more slowly, not louder.', 'Use short sentences and everyday words.', 'Point, draw, or show a picture.', 'Wait. An answer in a new language takes time.', 'Ask how to say the person’s name, and practise it.', 'Say one phrase in their language. A small mistake does no harm.'], 2],
            ['small', 'The phrases on this sheet were compared with two phrasebooks. Speakers of these languages have not checked them. Ask somebody who speaks the language before you print a sign or send a letter.'],
          ],
          phrases: chosen.length ? ['Phrases, language by language', ...blocks] : null,
          poster: ['Welcome in many languages', ['draw', 222, poster]],
          own: ['One more language',
            ['p', 'Is there a language in your class or your family that is not on this sheet? Ask a person who speaks it to say the phrases and to write them with you. Then ask them to check the page.'],
            ['fields', 2, ['Name of the language:', 'Who taught us:']],
            ['table', ['Phrase', 'How it is written', 'How it sounds to us'], [5, 8, 8], LABELS.map(words => [[words], '', '']), { bold: false }],
            ['note', 'Which language was spoken first where you live? Ask the First Nation, Inuit or Métis community there which words it would like you to use and how to say them. On FirstVoices (firstvoices.com), communities share words and recordings of many Indigenous languages.'],
          ],
        };
      });
