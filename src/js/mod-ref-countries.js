    // V10.1, reference sheet 46 of 50: countries, capitals, currencies and time zones. Pages opened on 2026-12-23: un.org (Member States, Non-Member States), unstats.un.org (M49 regions), Unicode CLDR country and currency names (English, Canadian French, Latin American Spanish), travel.gc.ca and voyage.gc.ca (country names), six-group.com (ISO 4217 currency codes, list of 2026-09-17), Wikidata and Wikipedia (lists of capitals in English, French and Spanish, Time in Canada), IANA time zone data 2026f with its news, gov.mb.ca (time change), alberta.ca (Alberta Time), european-union.europa.eu (countries using the euro). Maps: the Natural Earth layer the Atelier already has.
    (() => {
      // i18n-skip-start
      // region ~ country (English ~ French ~ Spanish, empty when it is the same as the English) ~ capital (the same three) ~ currency codes ~ hours from UTC in standard time, first and last, * when clocks change
      const DATA = `N~Antigua and Barbuda~Antigua-et-Barbuda~Antigua y Barbuda~St. John’s~Saint John’s~Saint John~XCD~-4
N~Bahamas~~~Nassau~~Nasáu~BSD~-5*
N~Barbados~Barbade~~Bridgetown~~~BBD~-4
N~Belize~~Belice~Belmopan~~Belmopán~BZD~-6
N~Canada~~Canadá~Ottawa~~~CAD~-7,-3.5*
N~Costa Rica~~~San José~~~CRC~-6
N~Cuba~~~Havana~La Havane~La Habana~CUP~-4
N~Dominica~Dominique~~Roseau~~~XCD~-4
N~Dominican Republic~République dominicaine~República Dominicana~Santo Domingo~Saint-Domingue~~DOP~-4
N~El Salvador~Salvador~~San Salvador~~~USD~-6
N~Grenada~Grenade~Granada~St. George’s~Saint-Georges~Saint George~XCD~-4
N~Guatemala~~~Guatemala City~Guatemala~Ciudad de Guatemala~GTQ~-6
N~Haiti~Haïti~Haití~Port-au-Prince~~Puerto Príncipe~HTG~-5*
N~Honduras~~~Tegucigalpa~~~HNL~-6
N~Jamaica~Jamaïque~~Kingston~~~JMD~-5
N~Mexico~Mexique~México~Mexico City~Mexico~Ciudad de México~MXN~-8,-5*
N~Nicaragua~~~Managua~~~NIO~-6
N~Panama~~Panamá~Panama City~Panama~Ciudad de Panamá~PAB+USD~-5
N~Saint Kitts and Nevis~Saint-Kitts-et-Nevis~San Cristóbal y Nieves~Basseterre~~~XCD~-4
N~Saint Lucia~Sainte-Lucie~Santa Lucía~Castries~~~XCD~-4
N~Saint Vincent and the Grenadines~Saint-Vincent-et-les Grenadines~San Vicente y las Granadinas~Kingstown~~~XCD~-4
N~Trinidad and Tobago~Trinité-et-Tobago~Trinidad y Tobago~Port of Spain~Port-d’Espagne~Puerto España~TTD~-4
N~United States~États-Unis~Estados Unidos~Washington, D.C.~Washington~Washington, D. C.~USD~-10,-5*
S~Argentina~Argentine~~Buenos Aires~~~ARS~-3
S~Bolivia~Bolivie~~Sucre, La Paz~~~BOB~-4
S~Brazil~Brésil~Brasil~Brasília~Brasilia~Brasilia~BRL~-5,-2
S~Chile~Chili~~Santiago~~~CLP~-6,-3*
S~Colombia~Colombie~~Bogotá~Bogota~~COP~-5
S~Ecuador~Équateur~~Quito~~~USD~-6,-5
S~Guyana~~~Georgetown~~~GYD~-4
S~Paraguay~~~Asunción~Asuncion~~PYG~-3
S~Peru~Pérou~Perú~Lima~~~PEN~-5
S~Suriname~~Surinam~Paramaribo~~~SRD~-3
S~Uruguay~~~Montevideo~~~UYU~-3
S~Venezuela~~~Caracas~~~VES~-4
E~Albania~Albanie~~Tirana~~~ALL~1*
E~Andorra~Andorre~~Andorra la Vella~Andorre-la-Vieille~Andorra la Vieja~EUR~1*
E~Austria~Autriche~~Vienna~Vienne~Viena~EUR~1*
E~Belarus~Bélarus~Bielorrusia~Minsk~~~BYN~3
E~Belgium~Belgique~Bélgica~Brussels~Bruxelles~Bruselas~EUR~1*
E~Bosnia and Herzegovina~Bosnie-Herzégovine~Bosnia y Herzegovina~Sarajevo~~~BAM~1*
E~Bulgaria~Bulgarie~~Sofia~~Sofía~EUR~2*
E~Croatia~Croatie~Croacia~Zagreb~~~EUR~1*
E~Czechia~Tchéquie~Chequia~Prague~~Praga~CZK~1*
E~Denmark~Danemark~Dinamarca~Copenhagen~Copenhague~Copenhague~DKK~1*
E~Estonia~Estonie~~Tallinn~~Tallin~EUR~2*
E~Finland~Finlande~Finlandia~Helsinki~~~EUR~2*
E~France~~Francia~Paris~~París~EUR~1*
E~Germany~Allemagne~Alemania~Berlin~~Berlín~EUR~1*
E~Greece~Grèce~Grecia~Athens~Athènes~Atenas~EUR~2*
E~Hungary~Hongrie~Hungría~Budapest~~~HUF~1*
E~Iceland~Islande~Islandia~Reykjavík~Reykjavik~Reikiavik~ISK~0
E~Ireland~Irlande~Irlanda~Dublin~~Dublín~EUR~0*
E~Italy~Italie~Italia~Rome~~Roma~EUR~1*
E~Latvia~Lettonie~Letonia~Riga~~~EUR~2*
E~Liechtenstein~~~Vaduz~~~CHF~1*
E~Lithuania~Lituanie~Lituania~Vilnius~~Vilna~EUR~2*
E~Luxembourg~~Luxemburgo~Luxembourg~~Luxemburgo~EUR~1*
E~Malta~Malte~~Valletta~La Valette~La Valeta~EUR~1*
E~Moldova~~Moldavia~Chișinău~Chisinau~Chisináu~MDL~2*
E~Monaco~~Mónaco~Monaco~~Mónaco~EUR~1*
E~Montenegro~Monténégro~~Podgorica~~~EUR~1*
E~Netherlands~Pays-Bas~Países Bajos~Amsterdam~~Ámsterdam~EUR~1*
E~North Macedonia~Macédoine du Nord~Macedonia del Norte~Skopje~~Skopie~MKD~1*
E~Norway~Norvège~Noruega~Oslo~~~NOK~1*
E~Poland~Pologne~Polonia~Warsaw~Varsovie~Varsovia~PLN~1*
E~Portugal~~~Lisbon~Lisbonne~Lisboa~EUR~-1,0*
E~Romania~Roumanie~Rumania~Bucharest~Bucarest~Bucarest~RON~2*
E~Russia~Russie~Rusia~Moscow~Moscou~Moscú~RUB~2,12
E~San Marino~Saint-Marin~~San Marino~Saint-Marin~~EUR~1*
E~Serbia~Serbie~~Belgrade~~Belgrado~RSD~1*
E~Slovakia~Slovaquie~Eslovaquia~Bratislava~~~EUR~1*
E~Slovenia~Slovénie~Eslovenia~Ljubljana~~Liubliana~EUR~1*
E~Spain~Espagne~España~Madrid~~~EUR~0,1*
E~Sweden~Suède~Suecia~Stockholm~~Estocolmo~SEK~1*
E~Switzerland~Suisse~Suiza~Bern~Berne~Berna~CHF~1*
E~Ukraine~~Ucrania~Kyiv~~Kiev~UAH~2*
E~United Kingdom~Royaume-Uni~Reino Unido~London~Londres~Londres~GBP~0*
E~Vatican City~Cité du Vatican~Ciudad del Vaticano~Vatican City~Cité du Vatican~Ciudad del Vaticano~EUR~1*
A~Algeria~Algérie~Argelia~Algiers~Alger~Argel~DZD~1
A~Angola~~~Luanda~~~AOA~1
A~Benin~Bénin~Benín~Porto-Novo~~Porto Novo~XOF~1
A~Botswana~~Botsuana~Gaborone~~~BWP~2
A~Burkina Faso~~~Ouagadougou~~Uagadugú~XOF~0
A~Burundi~~~Gitega~~~BIF~2
A~Cabo Verde~~~Praia~~~CVE~-1
A~Cameroon~Cameroun~Camerún~Yaoundé~~Yaundé~XAF~1
A~Central African Republic~République centrafricaine~República Centroafricana~Bangui~~~XAF~1
A~Chad~Tchad~~N’Djamena~~Yamena~XAF~1
A~Comoros~Comores~Comoras~Moroni~~~KMF~3
A~Congo, Democratic Republic~Congo, Rép. démocratique~Congo, Rep. Democrática~Kinshasa~~Kinsasa~CDF~1,2
A~Congo, Republic~Congo, République~Congo, República~Brazzaville~~~XAF~1
A~Côte d’Ivoire~~Costa de Marfil~Yamoussoukro~~Yamusukro~XOF~0
A~Djibouti~~Yibuti~Djibouti~~Ciudad de Yibuti~DJF~3
A~Egypt~Égypte~Egipto~Cairo~Le Caire~El Cairo~EGP~2*
A~Equatorial Guinea~Guinée équatoriale~Guinea Ecuatorial~Ciudad de la Paz~~~XAF~1
A~Eritrea~Érythrée~~Asmara~~~ERN~3
A~Eswatini~~Esuatini~Mbabane, Lobamba~~~SZL~2
A~Ethiopia~Éthiopie~Etiopía~Addis Ababa~Addis-Abeba~Adís Abeba~ETB~3
A~Gabon~~Gabón~Libreville~~~XAF~1
A~Gambia~Gambie~~Banjul~~~GMD~0
A~Ghana~~~Accra~~Acra~GHS~0
A~Guinea~Guinée~~Conakry~~Conakri~GNF~0
A~Guinea-Bissau~Guinée-Bissau~Guinea-Bisáu~Bissau~~Bisáu~XOF~0
A~Kenya~~Kenia~Nairobi~~~KES~3
A~Lesotho~~Lesoto~Maseru~~~LSL~2
A~Liberia~Libéria~~Monrovia~~~LRD~0
A~Libya~Libye~Libia~Tripoli~~Trípoli~LYD~2
A~Madagascar~~~Antananarivo~~~MGA~3
A~Malawi~~Malaui~Lilongwe~~Lilongüe~MWK~2
A~Mali~~~Bamako~~~XOF~0
A~Mauritania~Mauritanie~~Nouakchott~~Nuakchot~MRU~0
A~Mauritius~Maurice~Mauricio~Port Louis~Port-Louis~~MUR~4
A~Morocco~Maroc~Marruecos~Rabat~~~MAD~0
A~Mozambique~~~Maputo~~~MZN~2
A~Namibia~Namibie~~Windhoek~~~NAD~2
A~Niger~~Níger~Niamey~~~XOF~1
A~Nigeria~Nigéria~~Abuja~~Abuya~NGN~1
A~Rwanda~~Ruanda~Kigali~~~RWF~2
A~São Tomé and Príncipe~Sao Tomé-et-Principe~Santo Tomé y Príncipe~São Tomé~~Santo Tomé~STN~0
A~Senegal~Sénégal~~Dakar~~~XOF~0
A~Seychelles~~~Victoria~~~SCR~4
A~Sierra Leone~~Sierra Leona~Freetown~~~SLE~0
A~Somalia~Somalie~~Mogadishu~Mogadiscio~Mogadiscio~SOS~3
A~South Africa~Afrique du Sud~Sudáfrica~Pretoria, Cape Town, Bloemfontein~Pretoria, Le Cap, Bloemfontein~Pretoria, Ciudad del Cabo, Bloemfontein~ZAR~2
A~South Sudan~Soudan du Sud~Sudán del Sur~Juba~Djouba~~SSP~2
A~Sudan~Soudan~Sudán~Khartoum~~Jartum~SDG~2
A~Tanzania~Tanzanie~~Dodoma~~~TZS~3
A~Togo~~~Lomé~~~XOF~0
A~Tunisia~Tunisie~Túnez~Tunis~~Túnez~TND~1
A~Uganda~Ouganda~~Kampala~~~UGX~3
A~Zambia~Zambie~~Lusaka~~~ZMW~2
A~Zimbabwe~~Zimbabue~Harare~~~ZWG+USD~2
I~Afghanistan~~Afganistán~Kabul~Kaboul~~AFN~4.5
I~Armenia~Arménie~~Yerevan~Erevan~Ereván~AMD~4
I~Azerbaijan~Azerbaïdjan~Azerbaiyán~Baku~Bakou~Bakú~AZN~4
I~Bahrain~Bahreïn~Baréin~Manama~~~BHD~3
I~Bangladesh~~Bangladés~Dhaka~Dacca~Daca~BDT~6
I~Bhutan~Bhoutan~Bután~Thimphu~Thimphou~Timbu~BTN~6
I~Brunei~Brunéi~Brunéi~Bandar Seri Begawan~~~BND~8
I~Cambodia~Cambodge~Camboya~Phnom Penh~~Nom Pen~KHR~7
I~China~Chine~~Beijing~Pékin~Pekín~CNY~8
I~Cyprus~Chypre~Chipre~Nicosia~Nicosie~~EUR~2*
I~Georgia~Géorgie~~Tbilisi~Tbilissi~Tiflis~GEL~4
I~India~Inde~~New Delhi~~Nueva Delhi~INR~5.5
I~Indonesia~Indonésie~~Jakarta~~Yakarta~IDR~7,9
I~Iran~~Irán~Tehran~Téhéran~Teherán~IRR~3.5
I~Iraq~~Irak~Baghdad~Bagdad~Bagdad~IQD~3
I~Israel~Israël~~Jerusalem 1~Jérusalem 1~Jerusalén 1~ILS~2*
I~Japan~Japon~Japón~Tokyo~~Tokio~JPY~9
I~Jordan~Jordanie~Jordania~Amman~~Amán~JOD~3
I~Kazakhstan~~Kazajistán~Astana~~Astaná~KZT~5
I~Kuwait~Koweït~~Kuwait City~Koweït~Ciudad de Kuwait~KWD~3
I~Kyrgyzstan~Kirghizistan~Kirguistán~Bishkek~Bichkek~Biskek~KGS~6
I~Laos~~~Vientiane~~Vientián~LAK~7
I~Lebanon~Liban~Líbano~Beirut~Beyrouth~~LBP~2*
I~Malaysia~Malaisie~Malasia~Kuala Lumpur~~~MYR~8
I~Maldives~~Maldivas~Malé~~~MVR~5
I~Mongolia~Mongolie~~Ulaanbaatar~Oulan-Bator~Ulán Bator~MNT~7,8
I~Myanmar~~~Naypyidaw~~Naipyidó~MMK~6.5
I~Nepal~Népal~~Kathmandu~Katmandou~Katmandú~NPR~5.75
I~North Korea~Corée du Nord~Corea del Norte~Pyongyang~~Pionyang~KPW~9
I~Oman~~Omán~Muscat~Mascate~Mascate~OMR~4
I~Pakistan~~Pakistán~Islamabad~~~PKR~5
I~Palestine~~Palestina~Ramallah 1~~Ramala 1~ILS~2*
I~Philippines~~Filipinas~Manila~Manille~~PHP~8
I~Qatar~~Catar~Doha~~~QAR~3
I~Saudi Arabia~Arabie saoudite~Arabia Saudita~Riyadh~Riyad~Riad~SAR~3
I~Singapore~Singapour~Singapur~Singapore~Singapour~Singapur~SGD~8
I~South Korea~Corée du Sud~Corea del Sur~Seoul~Séoul~Seúl~KRW~9
I~Sri Lanka~~~Colombo, Kotte~~~LKR~5.5
I~Syria~Syrie~Siria~Damascus~Damas~Damasco~SYP~3
I~Tajikistan~Tadjikistan~Tayikistán~Dushanbe~Douchanbé~Dusambé~TJS~5
I~Thailand~Thaïlande~Tailandia~Bangkok~~~THB~7
I~Timor-Leste~~Timor Oriental~Dili~~~USD~9
I~Türkiye~~Turquía~Ankara~~~TRY~3
I~Turkmenistan~Turkménistan~Turkmenistán~Ashgabat~Achgabat~Asjabad~TMT~5
I~United Arab Emirates~Émirats arabes unis~Emiratos Árabes Unidos~Abu Dhabi~Abou Dabi~Abu Dabi~AED~4
I~Uzbekistan~Ouzbékistan~Uzbekistán~Tashkent~Tachkent~Taskent~UZS~5
I~Vietnam~~~Hanoi~Hanoï~Hanói~VND~7
I~Yemen~Yémen~~Sana’a~Sanaa~Saná~YER~3
O~Australia~Australie~~Canberra~~~AUD~8,10.5*
O~Fiji~Fidji~Fiyi~Suva~~~FJD~12
O~Kiribati~~~Tarawa~~~AUD~12,14
O~Marshall Islands~Îles Marshall~Islas Marshall~Majuro~~~USD~12
O~Micronesia~Micronésie~~Palikir~~~USD~10,11
O~Nauru~~~Yaren~~~AUD~12
O~New Zealand~Nouvelle-Zélande~Nueva Zelanda~Wellington~~~NZD~12,12.75*
O~Palau~Palaos~Palaos~Ngerulmud~~~USD~9
O~Papua New Guinea~Papouasie-Nouvelle-Guinée~Papúa Nueva Guinea~Port Moresby~~Puerto Moresby~PGK~10,11
O~Samoa~~~Apia~~~WST~13
O~Solomon Islands~Îles Salomon~Islas Salomón~Honiara~~~SBD~11
O~Tonga~~~Nuku’alofa~~Nukualofa~TOP~13
O~Tuvalu~~~Funafuti~~~AUD~12
O~Vanuatu~~~Port Vila~Port-Vila~~VUV~11`;
      const UNITS = Object.fromEntries(`AED:dirham~~dírham;AFN:afghani~~afgani;ALL:lek~~;AMD:dram~~;AOA:kwanza~~kuanza;ARS:peso~~;AUD:Australian dollar~dollar australien~dólar australiano;AZN:manat~~;BAM:convertible mark~mark convertible~marco convertible;BBD:dollar~~dólar;BDT:taka~~;BHD:dinar~~;BIF:franc~~franco;BND:dollar~~dólar;BOB:boliviano~~;BRL:real~réal~;BSD:dollar~~dólar;BTN:ngultrum~~gultrum;BWP:pula~~;BYN:ruble~rouble~rublo;BZD:dollar~~dólar;CAD:dollar~~dólar;CDF:franc~~franco;CHF:Swiss franc~franc suisse~franco suizo;CLP:peso~~;CNY:yuan~~;COP:peso~~;CRC:colón~~;CUP:peso~~;CVE:escudo~~;CZK:koruna~couronne~corona;DJF:franc~~franco;DKK:krone~couronne~corona;DOP:peso~~;DZD:dinar~~;EGP:pound~livre~libra;ERN:nakfa~~;ETB:birr~~bir;EUR:euro~~;FJD:dollar~~dólar;GBP:pound sterling~livre sterling~libra esterlina;GEL:lari~~;GHS:cedi~cédi~;GMD:dalasi~~;GNF:franc~~franco;GTQ:quetzal~~;GYD:dollar~~dólar;HNL:lempira~~;HTG:gourde~~;HUF:forint~~forinto;IDR:rupiah~roupie~rupia;ILS:shekel~~séquel;INR:rupee~roupie~rupia;IQD:dinar~~;IRR:rial~~;ISK:krona~couronne~corona;JMD:dollar~~dólar;JOD:dinar~~;JPY:yen~~;KES:shilling~~chelín;KGS:som~~;KHR:riel~~;KMF:franc~~franco;KPW:won~~;KRW:won~~;KWD:dinar~~;KZT:tenge~~;LAK:kip~~;LBP:pound~livre~libra;LKR:rupee~roupie~rupia;LRD:dollar~~dólar;LSL:loti~~;LYD:dinar~~;MAD:dirham~~dírham;MDL:leu~~;MGA:ariary~~ariari;MKD:denar~~dinar;MMK:kyat~~kiat;MNT:tugrik~~;MRU:ouguiya~~uguiya;MUR:rupee~roupie~rupia;MVR:rufiyaa~~rufiya;MWK:kwacha~~kuacha;MXN:peso~~;MYR:ringgit~~ringit;MZN:metical~~;NAD:dollar~~dólar;NGN:naira~~;NIO:córdoba~~;NOK:krone~couronne~corona;NPR:rupee~roupie~rupia;NZD:dollar~~dólar;OMR:rial~~;PAB:balboa~~;PEN:sol~~;PGK:kina~~;PHP:peso~~;PKR:rupee~roupie~rupia;PLN:zloty~~esloti;PYG:guaraní~~;QAR:riyal~~rial;RON:leu~~;RSD:dinar~~;RUB:ruble~rouble~rublo;RWF:franc~~franco;SAR:riyal~rial~rial;SBD:dollar~~dólar;SCR:rupee~roupie~rupia;SDG:pound~livre~libra;SEK:krona~couronne~corona;SGD:dollar~~dólar;SLE:leone~~;SOS:shilling~~chelín;SRD:dollar~~dólar;SSP:pound~livre~libra;STN:dobra~~;SYP:pound~livre~libra;SZL:lilangeni~~;THB:baht~~;TJS:somoni~~;TMT:manat~~;TND:dinar~~;TOP:pa’anga~~paanga;TRY:lira~livre~;TTD:dollar~~dólar;TZS:shilling~~chelín;UAH:hryvnia~~grivna;UGX:shilling~~chelín;USD:US dollar~dollar américain~dólar estadounidense;UYU:peso~~;UZS:sum~~som;VES:bolívar~bolivar~;VND:dong~dông~;VUV:vatu~~;WST:tala~~;XAF:CFA franc~franc CFA~franco CFA;XCD:East Caribbean dollar~dollar des Caraïbes orientales~dólar del Caribe Oriental;XOF:CFA franc~franc CFA~franco CFA;YER:rial~~;ZAR:rand~~;ZMW:kwacha~~kuacha;ZWG:ZiG~~`.split(';').map(item => item.split(':')).map(([code, words]) => [code, words.split('~')]));
      const AT = { en: 0, fr: 1, es: 2 }, lang = () => AT[I18N.cur] || 0, pick = (three, at) => three[at] || three[0];
      // a word of these lists is in the page's language already: the mark that is never drawn keeps it from being looked up again (Ottawa is also a river)
      const own = words => String(words).replace(/\p{L}+/gu, word => word[0] + '\u2060' + word.slice(1));
      const LANDS = DATA.split('\n').map(row => { const cell = row.split('~'); return { region: cell[0], name: cell.slice(1, 4), capital: cell.slice(4, 7), money: cell[7].split('+'), hours: cell[8] }; });
      const hour = value => { const size = Math.abs(value), whole = Math.floor(size), rest = Math.round((size - whole) * 60); return (value < 0 ? '−' : value > 0 ? '+' : '') + whole + (rest ? ':' + String(rest).padStart(2, '0') : ''); };
      const hours = (text, at) => text.replace('*', '').split(',').map(value => hour(+value)).join([' to ', ' à ', ' a '][at]) + (/\*/.test(text) ? ' *' : '');
      const rowsOf = region => { const at = lang(), sorter = new Intl.Collator(['en', 'fr', 'es'][at]);
        return LANDS.filter(land => land.region === region).sort((one, two) => sorter.compare(pick(one.name, at), pick(two.name, at)))
          .map(land => [own(pick(land.name, at)), own(pick(land.capital, at)).replace(/ 1$/, '\u00a0¹'), land.money.map(code => own(`${pick(UNITS[code], at)} (${code})`)).join(', '), own(hours(land.hours, at))]); };
      const count = region => LANDS.filter(land => land.region === region).length, using = code => LANDS.filter(land => land.money.includes(code)).length;
      // cities: names, hours from UTC in January and in July, place on the map
      const CITY = { vancouver: ['Vancouver', '', '', -7, -7, -123.1, 49.3], calgary: ['Calgary', '', '', -6, -6, -114.1, 51], winnipeg: ['Winnipeg', '', '', -5, -5, -97.1, 49.9], ottawa: ['Ottawa', '', '', -5, -4, -75.7, 45.4], halifax: ['Halifax', '', '', -4, -3, -63.6, 44.6], johns: ['St. John’s', 'St. John’s', 'San Juan de Terranova', -3.5, -2.5, -52.7, 47.6],
        mexico: ['Mexico City', 'Mexico', 'Ciudad de México', -6, -6, -99.1, 19.4], paulo: ['São Paulo', '', '', -3, -3, -46.6, -23.6], london: ['London', 'Londres', 'Londres', 0, 1, -0.1, 51.5], lagos: ['Lagos', '', '', 1, 1, 3.4, 6.5],
        cairo: ['Cairo', 'Le Caire', 'El Cairo', 2, 3, 31.2, 30], dubai: ['Dubai', 'Dubaï', 'Dubái', 4, 4, 55.3, 25.2], delhi: ['New Delhi', '', 'Nueva Delhi', 5.5, 5.5, 77.2, 28.6], beijing: ['Beijing', 'Pékin', 'Pekín', 8, 8, 116.4, 39.9], tokyo: ['Tokyo', '', 'Tokio', 9, 9, 139.7, 35.7], sydney: ['Sydney', '', 'Sídney', 11, 10, 151.2, -33.9], auckland: ['Auckland', '', '', 13, 12, 174.8, -36.9] };
      const cityName = key => own(pick(CITY[key].slice(0, 3), lang()));
      const clock = value => { const day = Math.floor(value / 24), left = value - day * 24, whole = Math.floor(left + 1e-6), rest = Math.round((left - whole) * 60), two = String(rest).padStart(2, '0'), mark = day ? ` (${day > 0 ? '+' : '−'}1)` : '';
        const half = `${whole % 12 || 12}:${two} `; return own([half + (whole < 12 ? 'a.m.' : 'p.m.'), `${whole} h${rest ? ' ' + two : ''}`, half + (whole < 12 ? 'a. m.' : 'p. m.')][lang()]) + mark; };
      const noon = (from, key) => [3, 4].map(at => clock(12 + CITY[key][at] - CITY[from][at]));
      // the outlines of the countries, decoded once from the small world layer
      let world = null;
      const shapes = () => world || (world = MAPDATA.w110.f.filter(item => item.p.c !== 'Antarctica').map(item => {
        const rings = item.g.map(list => { const ring = []; let lon = 0, lat = 0; for (let i = 0; i < list.length; i += 2) { lon += list[i]; lat += list[i + 1]; ring.push([lon / MAPDATA.w110.s, lat / MAPDATA.w110.s]); } return ring; });
        const area = ring => ring.reduce((sum, point, i) => { const next = ring[(i + 1) % ring.length]; return sum + point[0] * next[1] - next[0] * point[1]; }, 0), polygons = []; rings.filter(ring => ring.length > 3).forEach(ring => { if (area(ring) < 0 || !polygons.length) polygons.push([ring]); else polygons[polygons.length - 1].push(ring); });
        return { land: item.p.c, code: item.p.a3, rings, geo: { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: polygons } } };
      }));
      const FILL = { 'North America': '#dde5ef', 'South America': '#b4c2d6', Europe: '#94a7c0', Africa: '#cbd6e4', Asia: '#eef2f7', Oceania: '#b4c2d6' };
      let globe = null, flat = '';
      const outline = (wide, tall) => { if (globe && globe.wide === wide) return globe; const all = shapes(), proj = window.d3.geoEqualEarth().rotate([-11, 0]).fitSize([wide, tall], { type: 'FeatureCollection', features: all.map(item => item.geo) }), path = window.d3.geoPath(proj);
        return (globe = { wide, proj, body: all.map(item => `<path d="${String(path(item.geo) || '').replace(/-?\d+\.\d+/g, value => (+value).toFixed(1))}" fill="${FILL[item.land] || '#fff'}" stroke="#1b2a41" stroke-width=".12" stroke-linejoin="round"/>`).join('') }); };
      const MARKS = { vancouver: 'l', ottawa: 't', johns: 'low', mexico: 'l', paulo: 'r', london: 'l', lagos: 'l', cairo: 'r', dubai: 'b', delhi: 'r', beijing: 't', tokyo: 'r', sydney: 'l', auckland: 't' };
      // i18n-skip-end
      const NAMES = { N: 'North America', S: 'South America', E: 'Europe', A: 'Africa', I: 'Asia', O: 'Oceania' };
      REF11.make(1154, 'ref-countries', 'Countries, capitals, money and time zones',
        'The 195 countries by continent, each with its capital, its currency and its time; a map of time zones, the clocks of Canada, and what time it is in other cities.',
        { web: 'drawn', group: 'world', tags: 'class', grades: '46 79 1012' },
        [['start', 'The world and how to read the tables'], ['lands', 'The tables of countries'], ['zones', 'Time zones'], ['practice', 'Practice', false]],
        [pSel('region', 'Countries of', 'all', [['all', 'The whole world'], ['N', 'North America'], ['S', 'South America'], ['E', 'Europe'], ['A', 'Africa'], ['I', 'Asia'], ['O', 'Oceania']]),
          pSel('from', 'Compare with the time in', 'ottawa', [['vancouver', 'Vancouver'], ['calgary', 'Calgary'], ['winnipeg', 'Winnipeg'], ['ottawa', 'Ottawa, Toronto and Montréal'], ['halifax', 'Halifax'], ['johns', 'St. John’s']])],
        (K, get) => {
          const { say, line, num, wideOf, inLang, TX } = K, from = get('from'), only = get('region');
          const fixed = svg => svg.replace(/^<text/, '<text paint-order="stroke"'); // the box is made to fit these words: marked this way, a coast or a band under them does not make them smaller
          const tag = (x, y, words, more) => { const wide = Math.max(wideOf(inLang(words), 3.7, 700), wideOf(more, 3.4)) + 3; return `<rect x="${num(x - wide / 2)}" y="${num(y - 4.4)}" width="${num(wide)}" height="9.4" rx="1.6" fill="#fff" stroke="#1b2a41" stroke-width=".3"/>` + fixed(say(words, x, y - 0.6, 3.7, 700, 'middle')) + fixed(say(more, x, y + 3.6, 3.4, 400, 'middle')); };
          const worldMap = (x, y, wide, tall) => { const map = outline(wide, tall), spots = { N: [-101, 46], S: [-59, -12], E: [22, 52], A: [20, 9], I: [92, 42], O: [134, -25] };
            return K.place(x, y, map.body) + Object.keys(spots).map(key => { const at = map.proj(spots[key]); return tag(x + at[0], y + at[1], NAMES[key], String(count(key))); }).join(''); };
          const zoneMap = (x, y, wide, tall) => { const k = wide / 360, top = 76, high = tall - 5, atX = lon => (lon + 180) * k, atY = lat => (top - lat) * k;
            const bands = Array.from({ length: 25 }, (none, i) => { const left = Math.max(0, atX((i - 12) * 15 - 7.5)), right = Math.min(wide, atX((i - 12) * 15 + 7.5)); return (i % 2 ? '' : `<rect x="${num(left)}" y="0" width="${num(right - left)}" height="${num(high)}" fill="#dfe7f1"/>`) + (i % 24 ? say(hour(i - 12), (left + right) / 2, high + 3.6, 2.9, i === 12 ? 700 : 400, 'middle') : ''); }).join('');
            if (!flat) flat = `<path d="${shapes().map(item => item.rings.map(ring => 'M' + ring.map(([lon, lat]) => `${atX(lon).toFixed(1)} ${Math.max(0, Math.min(high, atY(lat))).toFixed(1)}`).join('L') + 'Z').join('')).join('')}" fill="#fff" fill-opacity=".55" stroke="#5d6f88" stroke-width=".15" stroke-linejoin="round"/>`;
            const dots = Object.keys(MARKS).map(key => { const city = CITY[key], cx = atX(city[5]), cy = atY(city[6]), words = cityName(key), more = hour(Math.min(city[3], city[4])), broad = Math.max(wideOf(words, 2.7, 700), wideOf(more, 2.7)) + 1.2, side = MARKS[key];
              const lx = side === 'l' ? cx - broad - 1.2 : side === 'r' ? cx + 1.2 : side === 'low' ? cx - 2 : Math.min(cx - broad / 2, wide - broad - 0.4), ly = side === 't' ? cy - 7.6 : side === 'b' ? cy + 1.3 : side === 'low' ? cy + 3 : cy - 3.1;
              return `<rect x="${num(lx)}" y="${num(ly)}" width="${num(broad)}" height="6.3" rx=".8" fill="#fff" stroke="#8a96a8" stroke-width=".15"/>` + fixed(say(words, lx + broad / 2, ly + 2.7, 2.7, 700, 'middle')) + fixed(say(more, lx + broad / 2, ly + 5.6, 2.7, 400, 'middle')) + `<circle cx="${num(cx)}" cy="${num(cy)}" r=".95" fill="#1b2a41"/>`; }).join('');
            return K.place(x, y, bands + flat + line(atX(0), 0, atX(0), high, 0.35, '#1b2a41') + `<rect x="0" y="0" width="${num(wide)}" height="${num(high)}" fill="none" stroke="#1b2a41" stroke-width=".4"/>` + dots); };
          const blank = tall => ({ pic: () => '', tall });
          const head = ['Country', 'Capital city', 'Currency and code', 'Hours from UTC'], shares = [53, 45, 57, 26], look = { shade: true, size: 0.71 };
          const chosen = Object.keys(NAMES).filter(key => only === 'all' || only === key);
          const pairs = [['vancouver', 'cairo'], ['winnipeg', 'dubai'], ['halifax', 'delhi'], ['mexico', 'beijing'], ['paulo', 'tokyo'], ['london', 'sydney']];
          return {
            start: ['The countries of the world',
              ['p', TX('These pages list {1} countries: the 193 members of the United Nations (UN) and its two observers, Vatican City and Palestine. The map shows how many each continent has.', LANDS.length)],
              ['draw', 73, worldMap],
              ['h', 'How to read the tables'],
              ['dots', ['**Money.** Banks write each currency with a code of three letters. Most often the first two stand for the country and the last one for the money: CAD is the Canadian dollar.',
                '**Time.** UTC is the time that the whole world counts from. A place at −5 is 5 hours behind it, and a place at +9 is 9 hours ahead. “−5 to −2” means that the country has more than one time zone.',
                '**The star (*).** In all or part of this country, clocks go one hour ahead for the summer. The table gives the time in winter.']],
              ['h', 'Good to know'],
              ['dots', [TX('The euro is used in {1} of these countries. Fourteen African countries share the CFA franc, and six Caribbean ones share a dollar. Some countries use the money of another one.', using('EUR')),
                'Some countries have more than one capital. In South Africa, the government sits in Pretoria, the parliament in Cape Town and the highest appeal court in Bloemfontein.',
                '¹ Israel names Jerusalem as its capital, and Palestine wants East Jerusalem as its own. Nearly all embassies to Israel are in or near Tel Aviv. The Palestinian government works in Ramallah.',
                'Taiwan and Kosovo govern themselves, but they are not members of the UN, and countries do not agree on their status.']],
              ['small', 'Checked in December 2026. Capitals, money and clocks can change: Equatorial Guinea got a new capital in 2026.']],
            lands: ['Countries, capitals and money'].concat(chosen.flatMap(key => [['h', TX('{1}: {2} countries', inLang(NAMES[key]), count(key))], ['table', head, shares, rowsOf(key), look]])),
            zones: ['What time is it over there?',
              ['p', 'The Earth turns 15 degrees each hour, so the map has a band for each hour. Real time zones follow borders, so some cities do not match their band. The map gives winter time.'],
              ['draw', 65, zoneMap],
              ['h', 'The clocks of Canada'],
              ['table', ['Where', 'In winter', 'In summer'], [11, 3, 3], [
                ['British Columbia and Yukon', '−7', '−7'], ['Alberta, Saskatchewan and Northwest Territories', '−6', '−6'], ['Manitoba and northwestern Ontario', '−5', '−5'], ['Nunavut', own(hours('-7,-5', lang())), own(hours('-6,-4', lang()))],
                ['Ontario and Quebec', '−5', '−4'], ['New Brunswick, Nova Scotia, Prince Edward Island and Labrador', '−4', '−3'], ['Newfoundland', '−3:30', '−2:30']], { shade: true, size: 0.76 }],
              ['small', 'British Columbia, Alberta, the Northwest Territories and Manitoba stopped changing their clocks in 2026. A few towns and regions keep the time of the next province.'],
              ['h', TX('When it is noon in {1}', cityName(from))],
              ['table', ['City', 'In January', 'In July', 'City', 'In January', 'In July'], [34, 28, 28, 34, 28, 28], pairs.map(pair => pair.flatMap(key => [`**${cityName(key)}**`].concat(noon(from, key)))), { shade: true, bold: false, size: 0.76 }],
              ['small', '(+1) means the next day. To find the difference yourself, take the hours of the other city and subtract yours: from −5 to +9 is 14 hours.']],
            practice: ['Practice: around the world',
              ['p', 'Use the tables and the map.'],
              ['cards', 2, [
                ['1. Which is the capital?', ['Sydney or Canberra?', 'Toronto or Ottawa?', 'Istanbul or Ankara?', 'Zurich or Bern?', blank(5)]],
                ['2. Read the code', ['Which country’s money is it?', 'JPY, BRL, KES, INR', blank(15)]],
                ['3. A call from Ottawa', ['It is January, and it is 3:00 in the afternoon in Ottawa. What time is it in London? In Tokyo?', blank(12)]],
                ['4. The same name', ['Find three countries whose capital has the same name as the country.', blank(12)]],
                ['5. First to wake up', ['Which country is the first to begin a new day?', blank(12)]],
                ['6. Shared money', ['Name three countries that use the United States dollar, besides the United States.', blank(12)]]]],
              ['h', 'Countries I want to know better'],
              ['table', ['Country', 'Capital city', 'Something I learned'], [5, 5, 11], Array.from({ length: 4 }, () => [blank(6), '', '']), { bold: false }],
              ['small', '**Answers.** 1: Canberra, Ottawa, Ankara, Bern. 2: Japan, Brazil, Kenya, India. 3: 8:00 in the evening; 5:00 in the morning, the next day. 4: for example Luxembourg, Monaco and Singapore. 5: Kiribati, at +14. 6: for example Ecuador, El Salvador and Timor-Leste.']],
          };
        });
    })();
