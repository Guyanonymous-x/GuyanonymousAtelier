    /**
     * V10: the library. One table gives every item in the atelier its one home (shelf, section, group) and its tags.
     * An item is written as: a sheet by its number (26), a plate as P.id, a perspective lesson as L.id, a generator as G.id.
     * A NEW ITEM MUST BE ADDED HERE: its number in one group, and in KIND_OF if it is not the group's usual kind.
     * A + before an item (+315) shows it in a second place too; its home stays where it is written without the +.
     * The self-test (--only=library) fails when an item has no home, has two homes, or is named here and does not exist.
     * The French and Spanish copies of a sheet follow their English one and are not written here.
     */
    // shelf: [id, name, its sections: [id, name, its groups: [name, usual kind, items]]]
    // Dave, 28 December 2026: "collect the weird word lists and collections and look at ways to make them as easy to find". The odd, old and funny words have a section of their own under Words, and a
    // group of their own under School: the list and the poster of each subject side by side. They are second places (+): each sheet keeps its home
    // i18n-skip-start
    const WEIRD_IDS = {
      insults: 'old-exclamations-and-polite-insults polite-insults canadian-insults',
      funny: 'nonsense-and-fun-to-say noisy-fuss sound-words blended-words very-long-words',
      lost: 'lost-words words-that-changed-meaning old-jobs verbs-worth-saving describing-words',
      names: 'things-you-didnt-know-had-names tiny-amounts-and-hullabaloo collective-nouns-animals animal-adjectives nym-and-phile fans-and-philes eponyms words-from-places people-and-pastimes',
      fears: 'phobias manias-and-cravings telling-the-future ology-vore-animal-adjectives words-for-killing mythical-creatures'
    };
    const weirdOf = (ids, ...kinds) => { const numbers = new Map(REF11.made.map(one => [one.id, one.n])); return ids.split(' ').flatMap(id => kinds.map(kind => numbers.get(kind + id))).filter(Boolean).map(number => '+' + number).join(' '); };
    // the words by which people look for them, in the three languages of the app
    const WEIRD_ALSO = 'weird strange odd rare unusual funny silly bizarre curious obscure étrange bizarre insolite rare drôle curieux raro extraño curioso insólito divertido gracioso';
    const isWeird = grp => grp.section.id === 'weird' || /^Weird /.test(grp.name);
    // i18n-skip-end
    const WEIRD = [
      ['Old exclamations and polite insults', WEIRD_IDS.insults],
      ['Funny words and words that are fun to say', WEIRD_IDS.funny],
      ['Lost, old and changed words', WEIRD_IDS.lost],
      ['Odd names for things, animals and people', WEIRD_IDS.names],
      ['Fears, crazes, fortune-telling and strange creatures', WEIRD_IDS.fears]
    ];
    const LIBRARY = [
      ['school', 'School', [
        ['maths', 'Maths & science', [
          ['Number and calculation', 'work', '36 163 195 196 197 269 325 328 380 381 382 383 384 433 434 490 491 492 493 968 1010 1033'],
          ['Fractions, algebra and graphs', 'work', '198 199 201 202 203 204 427 432 435 438 460'],
          ['Geometry and angles', 'work', '38 386 426 429 431 436 437 411 464 948 972 1004'],
          ['Measuring, time and money', 'work', '200 385 397 407 408 409 410 412 417 418 430 480 481 482 918 969 1011 1019'],
          ['Cut-out counters, blocks and spinners', 'make', '413 425 428'],
          ['Science and technology', 'work', '34 35 37 39 40 205 206 207 208 209 210 352 356 375 461 462 463 468 469 470 471 938 952 963 1006 1008 1030'],
          ['Coding and computers', 'work', '921 925 960 965 980 999'],
          ['Science experiments, step by step', 'work', REF11.items('science')],
          ['Posters: science and math', 'chart', REF11.items('sciPosters')],
          ['A classroom escape room', 'game', REF11.items('escape')],
        ].filter(([, , items]) => items)],
        ['reading', 'Reading, writing & languages', [
          ['Handwriting and tracing', 'work', '51 156 157 158 159 161 268 270 271 272 327 920'],
          ['Alphabet and desk strips', 'chart', '324 326 904 308'],
          ['Spelling and word work', 'work', '+1670 +1671 160 162 313 314 315 316 317 318 319 320 321 322 323 335 336 337 338 339 406 498 919'],
          ['Writing: planning and editing', 'work', '182 211 342 343 344 348 349 350 351 353 376 441 442 445 1018 1028 1029'],
          ['Punctuation, step by step', 'work', REF11.items('punct')],
          ['Reading', 'work', '136 334 345 374 443 444 497 946 979 991 992 994 1005'],
          ['Novels, scripts, comics and poetry', 'form', '66 67 68 69 70 71 72 73 74 75 76 220 221 222 223'],
          ['Plays and acting', 'make', '924 957 966 989 990'],
          ['Other languages', 'work', '454 494 495 496 1015 1020'],
          ['Pictures, boards and new learners', 'make', '933 947 967 976 984'],
        ]],
        // Dave, 27 December 2026: lessons on prefixes and suffixes "by grade level"
        ['wordparts', 'Word parts, step by step: prefixes, suffixes and roots', [
          ['Lessons, Kindergarten to grade 12', 'work', REF11.items('wordParts')],
          ['Posters of the word parts', 'chart', REF11.items('partPosters')],
          ['All the common parts on one sheet', 'chart', '+1131'],
        ]],
        ['words', 'Words, K to 12: collections and dictionary', [
          ['A dictionary, A to Z (K to 12)', 'guide', REF11.items('wordsDictionary')],
          ['Weird and wonderful words (K to 12)', 'guide', weirdOf(WEIRD.map(one => one[1]).join(' ').replace('canadian-insults ', ''), 'words-', 'poster-')],
          ['Lost and old words (K to 12)', 'guide', REF11.items('wordsE')],
          ['Word play and wonder (K to 12)', 'guide', REF11.items('wordsD')],
          ['Places (K to 12)', 'guide', REF11.items('wordsA')],
          ['Things and kinds (K to 12)', 'guide', REF11.items('wordsB')],
          ['A writer’s toolbox (K to 12)', 'guide', REF11.items('wordsC')],
          ['Building words from Greek and Latin (K to 12)', 'guide', REF11.items('wordsF')],
          ['Subjects and ideas (K to 12)', 'guide', REF11.items('wordsG')],
          ['Canada and winter (K to 12)', 'guide', REF11.items('wordsH')],
          ['Patterns and drawing (K to 12)', 'guide', REF11.items('wordsI')],
        ].filter(([, , items]) => items)],
        // Dave, 27 December 2026: posters and lessons that help students say what they really mean
        ['saywell', 'Posters: say what you mean, and English idioms', [
          ['Many ways to say one word', 'chart', REF11.items('ways')],
          ['Many overused words on one poster', 'chart', REF11.items('quilts')],
          ['Everyday phrases', 'chart', REF11.items('phrases')],
          ['Word lists from A to Z', 'chart', REF11.items('letters')],
          ['A story for each letter', 'work', REF11.items('letterStories')],
          ['The word collections', 'chart', [...'ABCDEFGHI'].map(shelf => REF11.items('posters' + shelf)).filter(Boolean).join(' ')],
          ['English idioms: what they mean and where they come from', 'chart', REF11.items('idioms')],
          ['Describing words', 'chart', REF11.items('sayD')],
          ['Feelings', 'chart', REF11.items('sayF')],
          ['Doing words', 'chart', REF11.items('sayV')],
          ['Talking and joining', 'chart', REF11.items('sayP')],
        ]],
        ['maps', 'Maps, history & the world', [
          ['Maps to print and label', 'chart', '388 389 390 391 392 393 395 396 404 405'],
          ['Map making and projections', 'blank', '123 255 256 257 299 394 934 975'],
          ['History and families', 'work', '125 126 254 354 355 473 1014'],
          ['Government and news', 'work', '931 977 1021'],
        ]],
        ['classroom', 'Classroom', [
          ['Attendance, lists and records', 'form', '300 301 302 303 304 305 306 307 309 310 311 312 329'],
          ['Labels, jobs, charts and rewards', 'form', '330 331 332 333 371 372 449 450 451 440 401 912 913 926 930 940 941'],
          ['Lesson plans and timetables', 'form', '261 365 366 400 1025 +1764'],
          ['Letters and forms for home', 'form', '1669 368 369 370 377 903'],
          ['Health and getting along', 'work', '906 907 908 909 910 911 914 927 944 954 961 974 987 988 1007 1024 1032'],
          ['Organizers and study skills', 'work', '340 341 346 347 357 358 367 447 448 452 453 455 905'],
          ['Marking and feedback', 'form', '359 360 361 362 363 364 373 446'],
        ]],
        ['reference', 'Reference: good to have at hand', [
          ['Health conditions and support', 'guide', '1034 1035 1036 1037 1038 1039'],
          ['LGBTQ+ students: support and safety', 'guide', REF11.items('identity') + ' ' + REF11.items('prideFlags')],
          ['Units, formulas and methods', 'chart', '1040 1041 1042 1043'],
          ['Games and team building', 'guide', '1044 1045 1046'],
          ['Behaviour and life skills', 'guide', '1047 1048'],
          ['First aid, health and safety', 'guide', REF11.items('health')],
          ['Children, teaching and meetings', 'guide', REF11.items('children')],
          ['Language and letters', 'chart', REF11.items('language')],
          ['Home and repairs', 'guide', REF11.items('home')],
          ['Rights, money and the world', 'guide', REF11.items('world')],
          ['Flags to print and colour', 'chart', REF11.items('worldFlags')],
          ['Nature and sky', 'chart', REF11.items('nature')],
        ]],
      ]],
      ['art', 'Art & craft', [
        ['drawing', 'Drawing, perspective & lettering', [
          ['Figure Studio: heads, bodies, hands and feet', 'guide', '282 283 284 285 286 287 288 289 290 291 292 293 294 295 296 297 17 21'],
          ['Perspective: lessons and grids', 'blank', 'L.one-point L.two-point L.three-point L.inclined-planes L.perspective-ellipses L.sightline-grid 11 187 188'],
          ['Colour, composition and sketch sheets', 'blank', '13 14 15 16 20 22 23 24 186 190 191 193 932 1003'],
          ['Art lessons and projects', 'work', '922 923 937 939 943 964 998 1000 1009 1012 1013'],
          ['Design and layout', 'blank', '18 19 194 419 915 942'],
          ['Calligraphy and scripts', 'blank', '56 57 58 59 60 61 62 63 214 215 216 217 218 219 970'],
        ]],
        ['colouring', 'Colouring, illusions & optical toys', [
          ['Colouring for children', 'picture', '730 731 732 733 734 735 736 737 738 739 740 741 742 743 744'],
          ['Colouring for teens and adults', 'picture', '745 746 747 748 749 750 751 752 753 754 755 756 757'],
          ['Illusions to look at', 'picture', 'G.opart 760 761 762 763 764 765 766 767 768 769 770 771 772 773 774 775 776 777 778 779 780 781 782 783 784 785 786 787 788 789 790 791 792 793 794 795 796 797 798 799 800 801 802 803 813 956'],
          ['Illusions and moving toys to build', 'make', '804 805 806 807 808 809 810 811 812 814 815 816 817'],
        ]],
        ['crafts', 'Crafts', [
          ['Learn a craft', 'guide', '878 879 880 881 882 883 884 885 886 887 888 889 890 891 892 893 894 895 896 897 898 899 900 901 902'],
          ['Knitting, crochet and stitching charts', 'blank', '88 89 91 96 97 230 232 233 234 609 610 611 707 962'],
          ['Sewing and quilting', 'blank', 'G.quilt 92 93 231 1001 1002'],
          ['Weaving', 'blank', '95 153 154 155 238 239 240 241 607'],
          ['Beading and bracelets', 'blank', '90 145 146 147 148 149 150 151 152 236 237'],
          ['Mosaic and stained glass', 'blank', '98 100 101 102 103 104 105 106 107 108 243'],
          ['Paper craft, boxes and envelopes', 'make', '1760 1761 99 280 281 420 708 709 711 950 951 981'],
        ]],
      ]],
      ['patterns', 'Patterns', [
        ['patlib', 'Pattern library', [
          ['Cloth', 'maker', '600 601 602 603 604 605 606 608 612 613 614'],
          ['Animals and nature', 'maker', '615 616 617 618 619 620 621 622 623 624 625 626 627 628 629 630'],
          ['Around the world', 'maker', 'G.kolam 631 632 633 634 635 636 637 638 639 640 641 642 643 644 645 646 647 648 649 650'],
          ['Buildings, floors and design styles', 'maker', '651 652 653 654 655 656 657 658 659 660 661 662 663 664 665 666 667'],
          ['Maths and fractals', 'maker', 'G.lsystems G.apollonian 680 681 682 683 684 685 686 687 689 690 691 692 693 694 695 696 698 699 700 701 702 704 705'],
          ['Borders and frames', 'maker', 'G.borders 109 242'],
        ]],
        ['islamic', 'Islamic patterns & tilings', [
          ['Rosettes, by number of points', 'maker', 'P.islamic-rosette-12 P.islamic-rosette-18 P.islamic-rosette-24 P.islamic-rosette-8 P.islamic-rosette-16 P.islamic-rosette-7 P.islamic-rosette-9 P.islamic-rosette-10 P.islamic-rosette-11 P.islamic-rosette-14 P.islamic-rosette-20 P.islamic-rosette-36'],
          ['Star patterns on tilings', 'maker', 'P.islamic-periodic-6.6.6 P.islamic-periodic-3.3.3.3.3.3 P.islamic-periodic-3.6.3.6 P.islamic-periodic-3.6.3.6-dual P.islamic-periodic-3.4.6.4 P.islamic-periodic-3.4.6.4-dual P.islamic-periodic-3.12.12 P.islamic-periodic-3.12.12-dual P.islamic-periodic-4.6.12 P.islamic-periodic-4.6.12-dual P.islamic-periodic-3.3.3.3.6 P.islamic-periodic-3.3.3.3.6-dual P.islamic-periodic-4.4.4.4 P.islamic-periodic-4.8.8 P.islamic-periodic-4.8.8-dual P.islamic-periodic-3.3.4.3.4 P.islamic-periodic-3.3.4.3.4-dual P.islamic-periodic-3.3.3.4.4 P.islamic-periodic-3.3.3.4.4-dual P.khatam P.sixteen-divisions G.hankin 65 244'],
          ['Girih, Penrose and other tilings that never repeat', 'maker', 'P.islamic-penrose-P3 P.islamic-penrose-P2 P.islamic-ammann-beenker P.islamic-twelvefold P.islamic-sevenfold P.islamic-girih-tiles P.islamic-spectre P.islamic-hat G.penrose-girih G.aperiodic 185 712 713 714 715 716 717 718 719 720 721'],
          ['Tilings and symmetry', 'maker', 'G.truchet-tiles G.wallpaper G.escher G.kaleido-studio 184 688 697'],
        ]],
        ['sacred', 'Sacred & classical geometry', [
          ['Circles, seeds and yantras', 'blank', 'P.vesica-seed P.egg-of-life P.flower-of-life P.metatrons-cube P.sri-yantra P.torus-vortex P.tree-of-life P.sacred-enneagram P.taiji-bagua 114 115 116 118'],
          ['Proportion and polygons', 'blank', 'P.golden-spiral P.silver-ratio-sacred-cut P.squaring-the-circle P.star-polygons P.polygon-constructions P.root-rectangles P.compass-rose P.vitruvian-modulor'],
          ['Solids: plates, nets and domes', 'make', 'P.platonic-tetrahedron P.platonic-cube-octa P.platonic-dodecahedron P.platonic-icosahedron P.archimedean-solids P.kepler-solids 276 277 278 398 298'],
          ['Mandalas', 'blank', '110 111 112 113 119 245 246'],
          ['Knots, Gothic and labyrinths', 'blank', 'P.gothic-arches P.classical-labyrinth P.knots-trinities G.celtic-knots G.torus-knots 64 247'],
        ]],
        ['harmonics', 'Harmonics & curves', [
          ['Lissajous and drawing machines', 'maker', 'G.lissajous G.lissajous-table G.lissajous-3d G.harmonograph G.pintograph G.guilloche G.planet-dance 249'],
          ['Sound and waves', 'maker', 'P.monochord G.chladni-lab G.ripple-tank G.harmonic-series'],
          ['Roses, spirals and curves', 'maker', 'G.rose-trochoid G.maurer-star G.superformula G.farris-wheels G.spirals G.phyllo-lab G.times-table G.string-art G.attractors 117 703 706'],
        ]],
      ]],
      ['words', 'Words', [
        // Dave, 27 December 2026: "v1430 to v1445 look great and should be in the Words area too": the posters are the first group there
        ['wordposters', 'Word posters', [
          ['Posters: many ways to say one word', 'chart', REF11.items('ways').replace(/\d+/g, '+$&')],
          ['Posters: many overused words together', 'chart', REF11.items('quilts').replace(/\d+/g, '+$&')],
          ['Posters: everyday phrases', 'chart', REF11.items('phrases').replace(/\d+/g, '+$&')],
          ['Posters: word lists from A to Z', 'chart', REF11.items('letters').replace(/\d+/g, '+$&')],
          ['Posters: describing words', 'chart', REF11.items('sayD').replace(/\d+/g, '+$&')],
          ['Posters: feelings', 'chart', REF11.items('sayF').replace(/\d+/g, '+$&')],
          ['Posters: doing words', 'chart', REF11.items('sayV').replace(/\d+/g, '+$&')],
          ['Posters: talking and joining', 'chart', REF11.items('sayP').replace(/\d+/g, '+$&')],
          ['Posters: English idioms', 'chart', REF11.items('idioms').replace(/\d+/g, '+$&')],
        ]],
        ['weird', 'Weird and wonderful words', WEIRD.map(([name, ids]) => [name, 'guide', weirdOf(ids, 'words-full-', 'poster-')])],
        ['collected', 'Posters of the word collections', [
          ['Posters: places', 'chart', (REF11.items('postersA') || '').replace(/\d+/g, '+$&')],
          ['Posters: things and kinds', 'chart', (REF11.items('postersB') || '').replace(/\d+/g, '+$&')],
          ['Posters: a writer’s toolbox', 'chart', (REF11.items('postersC') || '').replace(/\d+/g, '+$&')],
          ['Posters: word play and wonder', 'chart', (REF11.items('postersD') || '').replace(/\d+/g, '+$&')],
          ['Posters: lost and old words', 'chart', (REF11.items('postersE') || '').replace(/\d+/g, '+$&')],
          ['Posters: words from Greek and Latin', 'chart', (REF11.items('postersF') || '').replace(/\d+/g, '+$&')],
          ['Posters: subjects and ideas', 'chart', (REF11.items('postersG') || '').replace(/\d+/g, '+$&')],
          ['Posters: Canada and winter', 'chart', (REF11.items('postersH') || '').replace(/\d+/g, '+$&')],
          ['Posters: patterns and drawing', 'chart', (REF11.items('postersI') || '').replace(/\d+/g, '+$&')],
          ['Posters for home, not for the classroom', 'chart', REF11.items('postersHome')],
        ].filter(([, , items]) => items)],
        ['partsofwords', 'Word parts: prefixes, suffixes and roots', [
          ['Word part lessons, by grade', 'work', REF11.items('wordParts').replace(/\d+/g, '+$&')],
          ['Posters: word parts', 'chart', REF11.items('partPosters').replace(/\d+/g, '+$&')],
        ]],
        ['allwords', 'Dictionary and word collections', [
          ['A dictionary, A to Z', 'guide', REF11.items('fullDictionary')],
          ['Lost and old words', 'guide', REF11.items('fullE')],
          ['Word play and wonder', 'guide', REF11.items('fullD')],
          ['Places', 'guide', REF11.items('fullA')],
          ['Things and kinds', 'guide', REF11.items('fullB')],
          ['A writer’s toolbox', 'guide', REF11.items('fullC')],
          ['Building words from Greek and Latin', 'guide', REF11.items('fullF')],
          ['Subjects and ideas', 'guide', REF11.items('fullG')],
          ['Canada and winter', 'guide', REF11.items('fullH')],
          ['Patterns and drawing', 'guide', REF11.items('fullI')],
        ].filter(([, , items]) => items)],
        // Dave, 27 December 2026: "add the word related puzzles and games and makers to that section too"
        ['wordplay', 'Word puzzles, games and makers', [
          ['Word puzzles', 'game', '+315 +335 +316 +318 +317 +1027 +999 +142'],
          ['Word games to play', 'game', '1671 +1762 +320 +339 +263 +267 +916'],
          ['Word cards and word makers', 'make', '1670 +337 +336 +984 +319 +322 +160 +498 +940'],
          ['Stories, rhymes and poems to make', 'work', '+406 +994 +70'],
        ]],
      ]],
      ['paper', 'Paper & everyday', [
        ['graph', 'Graph, grid & lined paper', [
          ['Square, dot and coordinate', 'blank', '1 2 3 4 5 6 7 183'],
          ['Isometric, hexagon, triangle and circle', 'blank', '8 9 10 12 189 710'],
          ['Lined and note paper', 'blank', '46 47 48 49 50 52 53 54 55 181 212 213'],
          ['Technical and scientific graph paper', 'blank', '25 26 27 28 29 30 31 32 33 41 42 43 44 45'],
        ]],
        ['music', 'Music', [
          ['Staff, tab and chord paper', 'blank', '77 78 79 80 81 82 83 84 85 86 87 224 225 226 228'],
          ['Charts, rhythm and practice', 'chart', '227 229 472 945 958 973 978 983 995 997'],
          ['A debate in class', 'work', REF11.items('debate')],
          ['Songs to play', 'work', TEMPLATES.filter(one => one.id === 'songs').map(one => one.n).join(' ')],
        ].filter(([, , items]) => items)],
        ['home', 'Home & planning', [
          ['Calendars, goals and lists', 'form', '1764 127 128 129 130 131 132 133 134 135 260 262 917'],
          ['Food and fitness', 'form', '137 259 465 466 467 929 935 953 986 996 1026'],
          ['Work and careers', 'work', '928 936 959 971 982 993 1022 1023'],
          ['House and garden', 'form', '120 121 122 250 251 252 253 955'],
        ]],
        ...[
          ['cooking', 'Cooking', [['Cooking, step by step', 'guide', 'cooking']]],
          ['trips', 'Trips and camping', [['Planning a trip', 'form', 'trips'], ['Games and hunts for the way', 'game', 'tripGames']]],
          ['parties', 'Parties', [['Planning a party', 'form', 'parties'], ['Party games and things to make', 'make', 'partyMake']]],
          ['pets', 'Pets', [['Looking after a pet', 'guide', 'pets'], ['Pet records and notes', 'form', 'petForms']]],
          ['living', 'On your own', [['A first home of your own', 'guide', 'own'], ['Moving, bills and records', 'form', 'ownForms']]],
          ['arriving', 'New to Canada', [['How everyday things work', 'guide', 'canada'], ['Forms and words to practise', 'work', 'canadaWork']]],
          ['manners', 'Politeness and unspoken rules', [['Being polite, and why', 'guide', 'manners'], ['Practice and thinking about others', 'work', 'mannersWork']]],
          ['older', 'For older adults', [['Large-print puzzles and pastimes', 'game', 'olderPlay'], ['About me, memories and daily life', 'form', 'older']]],
        ].map(([id, name, groups]) => [id, name, groups.map(([group, kind, items]) => [group, kind, REF11.items(items)]).filter(([, , items]) => items)]).filter(([, , groups]) => groups.length),
        ['games', 'Games & puzzles', [
          ['Board, dice and pencil games', 'game', '1762 138 139 140 141 263 264 265 267 279 258 124 1017 1031'],
          ['Puzzles', 'game', '142 143 403 510 511 916 985 1027'],
          ['Mazes', 'game', 'G.mazes 144 387'],
        ]],
        ['braille', 'Braille', [
          ['Reading and writing braille', 'work', '164 165 166 167 168 169 170 171 172 179 180 273 275 949'],
          ['Tactile sheets', 'work', '173 174 175 176 177 178 274 1016'],
        ]],
      ]],
    ];
    // the kinds: every item has exactly one. Plates and lessons are 'step', generators are 'maker', a sheet is its group's usual kind unless it is named below
    const KIND_OF = {
      chart: '37 157 159 164 165 170 196 204 257 273 299 327 394 401 407 438 440 441 442 461 462 463 480 493 494 495 496 497 914 933 960 1018',
      make: '193 207 208 209 231 244 256 265 279 328 333 336 337 373 374 409 410 411 412 417 418 426 427 430 431 437 451 482 772 778 912 917 938 940 947 948 966 974 975 976 983 984 985 989 992 999 1009 1013 1014 1027 1030',
      work: '391 392 393 472 715 718 932 934 958 973 978 995 997 1002 1003',
      blank: '34 35 39 51 65 68 69 70 72 73 74 75 76 109 117 121 122 140 142 143 144 182 184 185 201 202 211 242 250 274 275 429 447 455 939',
      form: '40 108 136 149 210 229 239 334 367 375 453 924 936 953 959 961 971 990 991 1017 1022',
      maker: '230 607 609 610 611 707 708 709 710',
      picture: '717 719 720',
      guide: '490 816 962 970 1001',
      game: '315 320 335 339 406 906 957 1016 1031',
    };
    // the other tags: none, one or several for an item (the grades come from TEMPLATE_GRADES in grades.js)
    const TAGGED = {
      colour: '15 20 88 90 91 145 146 147 148 152 221 236 237 260 641 645 716 717 719 720 730 731 732 733 734 735 736 737 738 739 740 741 742 743 744 745 746 747 748 749 750 751 752 753 754 755 756 757 807 809 810 932 938 939 940 941 943 946 947 948 951 956 958 960 963 966 967 975 976 981 984 989 992 994 996 998 1009 1013',
      cut: '71 99 135 137 193 198 199 207 208 209 213 231 243 244 256 265 267 276 277 278 279 280 281 298 308 320 324 325 326 328 333 336 337 359 364 371 373 374 398 409 410 411 412 413 417 418 419 420 425 426 427 428 430 431 436 437 449 451 482 708 709 711 772 778 804 805 806 807 808 809 810 811 812 814 815 816 817 878 879 880 881 882 883 884 885 886 887 888 889 890 891 892 893 894 895 896 897 898 899 900 901 902 904 912 917 916 925 928 929 931 933 936 937 938 939 940 941 943 944 945 946 947 948 950 951 957 958 963 966 967 975 976 978 979 980 981 983 984 985 987 988 989 992 994 995 996 998 999 1000 1003 1006 1007 1009 1011 1012 1013 1014 1015 1021 1026 1028 1029 1030 1031 1032 1040 1041 1042 1043',
      trace: '51 57 63 156 158 161 268 269 270 271 272 325 920 927',
      answers: '163 166 167 168 173 176 177 314 315 316 317 318 328 335 380 381 382 384 385 386 387 391 392 393 397 403 408 431 432 433 434 435 461 464 465 468 469 470 472 481 490 491 492 493 494 495 510 511 607 686 698 715 718 760 761 762 763 764 765 766 767 768 769 770 771 772 773 774 775 776 777 778 779 780 781 782 783 784 785 786 787 788 789 790 791 792 793 794 795 796 797 798 799 800 801 802 803 804 805 806 807 808 809 810 811 812 813 814 815 816 817 905 907 908 909 910 911 918 916 921 925 931 932 934 938 942 944 945 948 949 952 958 963 964 965 967 968 969 971 972 975 977 978 982 983 984 987 994 995 997 998 999 1002 1004 1005 1006 1008 1010 1011 1014 1015 1019 1020 1021 1023 1027 1029 1030 1032 1033',
      class: '1 2 3 4 6 8 11 15 16 17 25 26 27 32 34 35 36 37 38 39 40 46 47 48 51 52 55 67 70 75 76 77 78 83 86 118 125 126 128 130 131 132 136 137 142 143 156 157 158 159 160 161 162 163 181 182 183 189 190 191 194 195 196 197 198 199 200 201 202 203 204 205 206 207 209 210 211 212 213 220 225 229 252 255 256 257 259 261 262 263 264 265 267 268 269 270 271 272 276 279 280 288 299 300 301 302 303 304 305 306 307 308 309 310 311 312 313 314 315 316 317 318 319 320 321 322 323 324 325 326 327 328 329 330 331 332 333 334 335 336 337 338 339 340 341 342 343 344 345 346 347 348 349 350 351 352 353 354 355 356 357 358 359 360 361 362 363 364 365 366 367 368 369 370 371 372 373 374 375 376 377 380 381 382 383 384 385 386 387 388 389 390 391 392 393 394 395 396 397 398 400 401 403 404 405 406 407 408 409 410 411 412 413 417 418 419 420 425 426 427 428 429 430 431 432 433 434 435 436 437 438 440 441 442 443 444 445 446 447 448 449 450 451 452 453 454 455 460 461 462 463 464 465 466 467 468 469 470 471 472 473 480 481 482 490 491 492 493 494 495 496 497 498 510 511 730 731 732 733 734 735 736 737 738 739 740 741 742 743 744 745 746 747 748 749 750 751 752 753 754 755 756 757 760 761 762 763 764 765 766 767 768 769 770 771 772 773 774 775 776 777 778 779 780 781 782 783 784 785 786 787 788 789 790 791 792 793 794 795 796 797 798 799 800 801 802 803 804 805 806 807 808 809 810 811 812 813 814 815 816 817 878 879 880 881 882 883 884 885 886 887 888 889 890 891 892 893 894 895 896 897 898 899 900 901 902 903 904 905 906 907 908 909 910 911 912 913 914 917 918 915 916 919 920 921 922 923 924 925 926 927 928 929 930 931 932 933 934 935 937 938 939 940 941 942 943 944 945 946 947 948 949 952 954 957 958 960 961 963 964 965 966 967 968 969 971 972 973 974 975 976 977 978 979 980 982 983 984 985 986 987 988 989 990 991 992 993 994 995 996 997 998 999 1000 1002 1003 1004 1005 1006 1007 1008 1009 1010 1011 1012 1013 1014 1015 1016 1017 1018 1019 1020 1021 1023 1024 1025 1026 1027 1028 1029 1030 1031 1032 1033 1034 1035 1036 1037 1038 1040 1041 1042 1043 1044 1045 1046 1047 1048',
      touch: '164 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 273 274 275',
      animals: '471 615 616 617 618 619 620 630 720 730 734 737 738 744 747 752 757 768 815',
      plants: '24 121 251 621 622 627 637 642 657 732 733 748 750 756',
      seasons: '40 625 626 636 709 750',
      space: '39 207 208 209 210 404 735',
      food: '137 259 349 350 465 466',
      people: '17 21 23 67 125 254 282 283 284 285 286 287 288 289 290 291 292 293 294 295 296 297 355 370 377 767 769 773 816',
    };
    // groups that suit each other: each is named under the other as "See also"
    const SEE_ALSO = [
      ['Mazes', 'Knots, Gothic and labyrinths'],
      ['Solids: plates, nets and domes', 'Geometry and angles'],
      ['Solids: plates, nets and domes', 'Paper craft, boxes and envelopes'],
      ['Calligraphy and scripts', 'Handwriting and tracing'],
      ['Cloth', 'Weaving'],
      ['Cloth', 'Knitting, crochet and stitching charts'],
      ['Learn a craft', 'Knitting, crochet and stitching charts'],
      ['Learn a craft', 'Beading and bracelets'],
      ['Learn a craft', 'Weaving'],
      ['Learn a craft', 'Paper craft, boxes and envelopes'],
      ['Learn a craft', 'Sewing and quilting'],
      ['Mosaic and stained glass', 'Buildings, floors and design styles'],
      ['Mosaic and stained glass', 'Borders and frames'],
      ['Mandalas', 'Circles, seeds and yantras'],
      ['Mandalas', 'Colouring for teens and adults'],
      ['Maths and fractals', 'Roses, spirals and curves'],
      ['Maths and fractals', 'Tilings and symmetry'],
      ['Sound and waves', 'Charts, rhythm and practice'],
      ['Rosettes, by number of points', 'Star patterns on tilings'],
      ['Girih, Penrose and other tilings that never repeat', 'Tilings and symmetry'],
      ['Map making and projections', 'Maps to print and label'],
      ['Fractions, algebra and graphs', 'Square, dot and coordinate'],
      ['Geometry and angles', 'Isometric, hexagon, triangle and circle'],
      ['Science and technology', 'Technical and scientific graph paper'],
      ['Handwriting and tracing', 'Lined and note paper'],
      ['Writing: planning and editing', 'Novels, scripts, comics and poetry'],
      ['Organizers and study skills', 'Calendars, goals and lists'],
      ['Spelling and word work', 'Puzzles'],
      ['Cut-out counters, blocks and spinners', 'Board, dice and pencil games'],
      ['Colouring for children', 'Animals and nature'],
      ['Figure Studio: heads, bodies, hands and feet', 'Proportion and polygons'],
      ['Perspective: lessons and grids', 'Colour, composition and sketch sheets'],
      ['Design and layout', 'Borders and frames'],
      ['Lissajous and drawing machines', 'Roses, spirals and curves'],
      ['House and garden', 'Square, dot and coordinate'],
      ['Alphabet and desk strips', 'Labels, jobs, charts and rewards'],
      ['Reading and writing braille', 'Tactile sheets'],
      ['Illusions to look at', 'Illusions and moving toys to build'],
      ['Lesson plans and timetables', 'Calendars, goals and lists'],
      ['Health and getting along', 'Board, dice and pencil games'],
    ];
    // sheets and generators that were merged into another: an old number, search, favourite, share link or saved file opens the one named here
    const RETIRED = {}, OLD_NAMES = {};
    Object.values(MERGED_SHEETS).forEach(m => { const t = TEMPLATES.find(x => x.id === m.to); RETIRED[m.n] = String(t.n); (OLD_NAMES[t.n] = OLD_NAMES[t.n] || []).push(m.name); });
    Object.values(MERGED_GENS).forEach(m => { (OLD_NAMES['G.' + m.to] = OLD_NAMES['G.' + m.to] || []).push(m.name, m.code); });

    // the kinds and the other tags, in the order the Tags panel shows them
    const KINDS = [['step', 'Step-by-step drawing'], ['maker', 'Pattern maker'], ['blank', 'Blank paper'], ['work', 'Worksheet'], ['chart', 'Chart or poster'],
      ['form', 'Planner or form'], ['picture', 'Picture'], ['make', 'Something to make'], ['guide', 'How-to guide'], ['game', 'Game or puzzle']];
    const TAG_GROUPS = [
      ['kind', 'Kind', KINDS],
      ['grade', 'Grade', [['K3', 'K–3'], ['46', '4–6'], ['79', '7–9'], ['1012', '10–12'], ['any', 'Any age']]],
      ['use', 'Use', [['colour', 'To colour in'], ['cut', 'To cut out'], ['trace', 'To trace'], ['answers', 'Has answers'], ['class', 'For the classroom'], ['touch', 'To read by touch']]],
      ['theme', 'Season or theme', [['animals', 'Animals'], ['plants', 'Plants'], ['seasons', 'Seasons and weather'], ['space', 'Space'], ['food', 'Food'], ['people', 'People and families']]]
    ];

    /**
     * The library's items, made once from the table: { key, type, src, n, group, section, shelf, kind, tags }.
     * key is the name used in the table ('26', 'P.vesica-seed', 'L.one-point', 'G.quilt'); a French or Spanish copy of a
     * sheet has its own number and sits straight after its English one.
     */
    const LISS_ITEM = ['Lissajous Lab', 'Two frequencies, a phase and the figures they draw'];
    // (the fault messages in here are for the self-test, not the screen)
    // i18n-skip-start
    const LIB = (() => {
      const items = [], byKey = new Map(), byTpl = new Map(), sections = [], groups = [], problems = [];
      const sheetN = new Map(TEMPLATES.map(t => [t.n, t]));
      const kindOf = new Map(), tagsOf = new Map(), used = new Set(), guests = [];
      Object.keys(KIND_OF).forEach(kd => KIND_OF[kd].split(' ').forEach(key => { if (kindOf.has(key)) problems.push(`${key} has two kinds in KIND_OF`); kindOf.set(key, kd); used.add(key); }));
      Object.keys(TAGGED).forEach(tag => `${TAGGED[tag]} ${REF11.tagged(tag)}`.split(' ').filter(Boolean).forEach(key => { if (!tagsOf.has(key)) tagsOf.set(key, new Set()); tagsOf.get(key).add(tag); used.add(key); }));
      const useTags = TAG_GROUPS[2][2].map(x => x[0]);
      const source = key => {
        const id = key.slice(2);
        if (key[1] !== '.') { const t = sheetN.get(+key); return t && { type: 'sheet', src: t }; }
        if (key[0] === 'P') { const i = PATTERNS.findIndex(p => p.id === id); return i < 0 ? null : { type: 'plate', src: PATTERNS[i], i }; }
        if (key[0] === 'L') { const i = PERSPECTIVE_LESSONS.findIndex(p => p.id === id); return i < 0 ? null : { type: 'lesson', src: PERSPECTIVE_LESSONS[i], i }; }
        if (id === 'lissajous') return { type: 'lissajous', src: { id, name: LISS_ITEM[0], subtitle: LISS_ITEM[1] } };
        const g = GENERATORS_LIST.find(x => x.id === id); return g && { type: 'gen', src: g };
      };
      const add = (key, grp, usual) => {
        if (key[0] === '+') { guests.push([key.slice(1), grp]); return; }
        const o = source(key);
        if (!o) { problems.push(`${key} is in the library table but does not exist`); return; }
        if (byKey.has(key)) { problems.push(`${key} has two homes`); return; }
        const kind = kindOf.get(key) || (o.type === 'plate' || o.type === 'lesson' ? 'step' : o.type === 'sheet' ? usual : 'maker');
        const it = Object.assign(o, { key, group: grp, section: grp.section, shelf: grp.section.shelf, places: [grp], kind, tags: new Set(['kind:' + kind]) });
        (tagsOf.get(key) || []).forEach(tag => it.tags.add((useTags.includes(tag) ? 'use:' : 'theme:') + tag));
        if (o.type === 'sheet') { ((typeof TEMPLATE_GRADES !== 'undefined' && TEMPLATE_GRADES[o.src.id]) || ['any']).forEach(b => it.tags.add('grade:' + b)); it.n = o.src.n; }
        const put = x => { items.push(x); byKey.set(x.key, x); grp.items.push(x); if (x.type === 'sheet') byTpl.set(x.src.id, x); };
        put(it);
        if (o.type === 'sheet') ['fr', 'es'].forEach(l => {
          const c = TEMPLATES.find(t => t.id === `${o.src.id}-${l}` && t.lang === l);
          if (c) put(Object.assign({}, it, { key: String(c.n), src: c, n: c.n, copyOf: it }));
        });
      };
      const shelves = LIBRARY.map(([id, name, secs]) => {
        const shelf = { id, name, sections: [] };
        secs.forEach(([sid, sname, grps]) => {
          const section = { id: sid, name: sname, shelf, groups: [], items: [] };
          grps.forEach(([gname, usual, keys]) => {
            const grp = { name: gname, section, items: [], also: [] };
            if (!KINDS.some(x => x[0] === usual)) problems.push(`the group ${gname} has no usual kind`);
            keys.split(' ').filter(Boolean).concat(GENERATORS_LIST.filter(g => GX[g.id] && GX[g.id].lib === gname).map(g => 'G.' + g.id)).forEach(key => add(key, grp, usual));
            section.groups.push(grp); section.items.push(...grp.items); groups.push(grp);
          });
          shelf.sections.push(section); sections.push(section);
        });
        return shelf;
      });
      // the second places: a sheet's French and Spanish copies go along
      guests.forEach(([key, grp]) => {
        const it = byKey.get(key); if (!it) { problems.push(`${key} has a second place but no home`); return; }
        if (it.places.includes(grp)) { problems.push(`${key} is twice in ${grp.name}`); return; }
        it.places.push(grp); items.filter(one => one === it || one.copyOf === it).forEach(one => { grp.items.push(one); if (!grp.section.items.includes(one)) grp.section.items.push(one); });
      });
      SEE_ALSO.forEach(([a, b]) => {
        const x = groups.find(g => g.name === a), y = groups.find(g => g.name === b);
        if (!x || !y) { problems.push(`See also names a group that does not exist: ${x ? b : a}`); return; }
        x.also.push(y); y.also.push(x);
      });
      const pairs = new Set(); TWINS.forEach(([a, b]) => { [a, b].forEach(n => { if (!sheetN.has(n)) problems.push(`See also (twins.js) names sheet ${n}, which does not exist`); }); const k = [a, b].sort().join(); if (a === b || pairs.has(k)) problems.push(`See also (twins.js) has ${a} and ${b} twice`); pairs.add(k); });
      used.forEach(key => { if (!byKey.has(key)) problems.push(`${key} has a kind or a tag but no home`); });
      // everything the atelier can open must have a home
      TEMPLATES.forEach(t => { if (!byTpl.has(t.id)) problems.push(`sheet ${t.n} (${t.id}) has no home`); });
      PATTERNS.forEach(p => { if (!byKey.has('P.' + p.id)) problems.push(`plate ${p.id} has no home`); });
      PERSPECTIVE_LESSONS.forEach(p => { if (!byKey.has('L.' + p.id)) problems.push(`lesson ${p.id} has no home`); });
      GENERATORS_LIST.forEach(g => { if (!byKey.has('G.' + g.id)) problems.push(`generator ${g.id} has no home`); });
      if (new Set(groups.map(g => g.name)).size !== groups.length) problems.push('two groups have the same name');
      return { shelves, sections, groups, items, byKey, byTpl, problems };
    })();
    // i18n-skip-end

    // an item's name and short description, in English (the page translates what it shows)
    const libName = it => it.src.name || it.src.title;
    const libDesc = it => (it.type === 'sheet' ? it.src.desc : it.src.subtitle) || '';
    // one style of number for everything: No. 26, Plate 12, Lesson 3, Generator 14
    function libNumber(it) {
      if (it.type === 'sheet') return TX('No. {1}', it.n);
      if (it.type === 'plate') return TX('Plate {1}', it.i + 1);
      if (it.type === 'lesson') return TX('Lesson {1}', it.i + 1);
      return it.type === 'gen' ? TX('Generator {1}', String(it.src.code).replace(/^G/, '')) : TX('Lab');
    }
    const kindName = kd => (KINDS.find(x => x[0] === kd) || ['', ''])[1];

    // the item on screen now
    function libCurrentKey() {
      const m = state.mode;
      if (m === 'paper') return (LIB.byTpl.get(state.paper.id) || {}).key;
      if (m === 'perspective') return 'L.' + (PERSPECTIVE_LESSONS[state.perspective.lessonIndex] || {}).id;
      if (m === 'lissajous') return 'G.lissajous';
      if (m === 'generators') return 'G.' + state.generators.activeId;
      return 'P.' + (PATTERNS[state.patternIndex] || {}).id;
    }
    function libCurrent() { return LIB.byKey.get(libCurrentKey()); }

    /* ---------- what the list shows ---------- */
    // shelf, section, group: the place chosen ('' for none); q: the search; tags: the tags on, such as 'kind:work'
    state.lib = { shelf: '', section: '', group: '', q: '', tags: [] };

    // two tags of the same group mean either; tags of different groups mean both. skip leaves out one group (for the counts)
    function tagsOk(it, skip) {
      const by = {};
      state.lib.tags.forEach(tag => { const g = tag.split(':')[0]; if (g !== skip) (by[g] = by[g] || []).push(tag); });
      return Object.keys(by).every(g => by[g].some(tag => it.tags.has(tag)));
    }
    const libLangOk = it => it.type !== 'sheet' || langOk(it.src);
    const libPlaceOk = it => { const L = state.lib; return ARRANGE.shown(it) && (!(L.group || L.section || L.shelf) || !!libPlace(it)); };
    // the group an item is shown under in the place chosen: its home, or its second place
    function libPlace(it) { const L = state.lib; return it.places.find(g => ARRANGE.placeOn(g) && (L.group ? g.name === L.group : L.section ? g.section.id === L.section : !L.shelf || g.section.shelf.id === L.shelf)); }

    // the text a search looks in: the English and, in French or Spanish, the translation as well; made when first needed
    const libHays = new Map();
    // (letters without their accents, so "echiquier" finds "échiquier")
    const libFold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    function libHay(it) {
      const k = it.key + '|' + I18N.menu; let h = libHays.get(k);
      if (!h) {
        const parts = [libName(it), libDesc(it), it.group.name, it.section.name, kindName(it.kind)];
        if (it.type === 'sheet') parts.push(it.src.cat, it.src.id);
        parts.push(...(OLD_NAMES[it.key] || []));
        const weird = it.places.some(isWeird); if (weird) parts.push(WEIRD_ALSO, 'Weird and wonderful words', ...it.places.map(grp => grp.name));
        if (it.type === 'plate') parts.push(`plate ${it.src.plate} ${it.src.defaultFold}-fold`);
        TAG_GROUPS.slice(2).forEach(([g, , list]) => list.forEach(([id, name]) => { if (it.tags.has(g + ':' + id)) parts.push(name); }));
        h = { name: libFold(libName(it) + ' ' + TX(libName(it))), all: libFold(parts.concat(parts.map(p => TX(p)), [libNumber(it)]).join(' ')) };
        libHays.set(k, h);
      }
      return h;
    }
    // the word lists a sheet offers (Dinosaurs, Horn-Ashbaugh speller...), one for each topic: [the list's id, its topic, the
    // text to look in]; the list with every level of a topic stands for it, else the topic's first list
    const listTopics = new Map();
    function libTopics(it) {
      const p = it.type === 'sheet' && it.src.params.find(x => x.k === 'list' && x.type === 'sel' && x.dyn === 'words');
      if (!p) return [];
      const key = p.options.map(o => o[0]).join(); let list = listTopics.get(key);
      if (!list) {
        const by = new Map();
        p.options.forEach(([id, label]) => {
          if (id === 'custom' || id === 'mix' || /^my:/.test(id)) return;
          const topic = label.replace(/^(Word collection|Spelling patterns): /, '').replace(/, \d+ (words|mots|palabras)$/, '').replace(/, (set \d|all tiers|Starter|Stretch|Expert|Treasure).*$/, '');
          if (!by.has(topic) || /-all$/.test(id)) by.set(topic, id);
        });
        list = [...by].map(([topic, id]) => [id, topic, libFold(topic + ' ' + id.replace(/^wc-|-all$/g, '').replace(/-/g, ' '))]); listTopics.set(key, list);
      }
      return list;
    }
    const libTopic = (it, Q) => (Q.words.length && Q.words.every(w => w.length > 2) && libTopics(it).find(t => Q.words.every(w => t[2].includes(w)))) || null;
    // the word list an item was found by, when its own name and description do not match the search
    function libFoundList(it) { const Q = libQuery(); return Q.q && libScore(it, Q) === 0.5 ? libTopic(it, Q) : null; }
    // a word of a word collection, typed whole, finds the collections that hold it: kerfuffle finds Noise, Fuss and Hullabaloo
    let bookWords = null;
    function libWord(it, Q) {
      if (it.type !== 'sheet' || Q.q.length < 3 || !it.src.id.startsWith('words-')) return false;
      if (!bookWords) { bookWords = new Map(); WORDBOOK.forEach(book => book[5].forEach(row => { const word = libFold(row[0]).replace(/\u2019/g, "'"); if (!bookWords.has(word)) bookWords.set(word, new Map()); const at = bookWords.get(word); at.set('words-full-' + book[1], true); if (!row[7]) at.set('words-' + book[1], true); })); }
      return !!bookWords.get(Q.q.replace(/\u2019/g, "'"))?.has(it.src.id);
    }
    // how well an item matches the search, 0 for not at all; a number typed alone finds that number first
    function libScore(it, Q) {
      if (Q.num != null) {
        if (it.n === Q.num || it.key === String(RETIRED[Q.num] || '')) return 9;
        if ((it.type === 'plate' && it.i + 1 === Q.num) || it.src.code === 'G' + Q.num) return 5;
      }
      const h = libHay(it);
      if (!Q.words.every(w => h.all.includes(w))) return libTopic(it, Q) ? 0.5 : libWord(it, Q) ? 0.4 : 0;
      if (Q.words.every(w => h.name.includes(w))) return h.name.startsWith(Q.words[0]) ? 4 : 3;
      return Q.words.some(w => h.name.includes(w)) ? 2 : 1;
    }
    function libQuery() {
      const q = libFold(state.lib.q.trim()), m = /^(?:no\.?|n[o°º]\.?|#)?\s*(\d+)$/.exec(q);
      return { q, words: q.split(/\s+/).filter(Boolean), num: m ? +m[1] : null };
    }
    /**
     * The items the list shows, in order. A search looks through everything, the items behind the door in force first;
     * without one, the list is the place chosen, behind the door. Nothing chosen: null (the list shows the shelves).
     */
    function libList(anyLang) {
      const Q = libQuery(), L = state.lib;
      if (Q.q) {
        const hit = [];
        LIB.items.forEach((it, i) => { if (!ARRANGE.seen(it) || !tagsOk(it) || !(anyLang || libLangOk(it))) return; const s = libScore(it, Q); if (s) hit.push([it, s + (inDoor(it) ? 10 : 0), i]); });
        return hit.sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
      }
      if (!L.section && !L.group && !L.tags.length) return null;
      return ARRANGE.sort(LIB.items.filter(it => libPlaceOk(it) && inDoor(it) && tagsOk(it) && (anyLang || libLangOk(it))), libPlace);
    }
    // how many items each tag would show, with the other groups' tags, the place and the search as they are
    function libTagCounts() {
      const Q = libQuery(), counts = {};
      const pool = LIB.items.filter(it => libLangOk(it) && (Q.q ? ARRANGE.seen(it) && libScore(it, Q) : libPlaceOk(it) && inDoor(it)));
      TAG_GROUPS.forEach(([g, , list]) => {
        const ok = pool.filter(it => tagsOk(it, g));
        list.forEach(([id]) => { counts[g + ':' + id] = ok.reduce((n, it) => n + (it.tags.has(g + ':' + id) ? 1 : 0), 0); });
      });
      return counts;
    }
    // how many of these items the list would show: behind the door, in the languages chosen
    const libCount = items => items.reduce((n, it) => n + (ARRANGE.shown(it) && inDoor(it) && libLangOk(it) ? 1 : 0), 0);
