    // V10.1, reference sheet 3 of 50: the main food allergens and their other names on labels. Every page here was opened on 2026-12-22: canada.ca (Health Canada, Food allergies and intolerances, and its pages on each priority allergen: soy, fish, milk, eggs, peanuts, mustard, sulphites, tree nuts, sesame seeds, wheat and triticale, crustaceans and molluscs; Food allergen labelling), inspection.canada.ca (CFIA, Before you shop: food allergies and allergen labelling), fda.gov (Food allergies, the nine major food allergens and the FASTER Act), foodallergycanada.ca (Treating reactions), en.wikipedia.org/wiki/Food_allergy.
    REF11.make(1111, 'ref-allergens', 'Allergies: the main food allergens and their other names on labels',
      'The priority food allergens, the other names they hide behind on ingredient lists, how to read a label, the signs of a reaction and what to do, and a card for a child’s allergies.',
      { web: 'drawn', group: 'health', tags: 'class', grades: 'K3 46 79 1012' },
      [['list', 'The main allergens'], ['names', 'Other names on labels'], ['label', 'Reading a label'], ['reaction', 'Signs of a reaction and what to do'], ['friends', 'Being a good friend (for children)'], ['card', 'Allergy card for a child', false]],
      [pSel('country', 'Labelling rules of', 'canada', [['canada', 'Canada'], ['states', 'United States']])],
      (K, get) => {
        const canada = get('country') === 'canada', { box, line, say, flow, INK } = K;
        const label = (x, y, wide, tall) => {
          const left = x + 6, room = wide - 34, size = 3.6;
          const first = 'Ingredients: Apples, pie crust [flour (wheat), shortening, liquid albumen (egg), salt], sugar, flour (wheat), lemon juice, whole milk, cinnamon.';
          const body = flow(first, left, y + 13, room, size, 400, 1.35);
          const below = y + 13 + body.rows * size * 1.35;
          const mark = (n, yy) => `<circle cx="${x + wide - 14}" cy="${yy}" r="3.2" fill="#fff" stroke="${INK}" stroke-width=".4"/>` + say(String(n), x + wide - 14, yy + 1.3, 3.6, 700, 'middle') + line(x + wide - 17.4, yy, left + room + 1, yy, 0.25, INK, '1 1');
          return box(x + 2, y + 2, wide - 26, tall - 4, '#fff', 2) + say('Apple pie', left, y + 8.5, 4.4, 700) + body.body
            + say('Contains: Wheat, Egg, Milk.', left, below + 4, size, 700) + say('May contain pecans.', left, below + 11.5, size, 400)
            + mark(1, y + 12) + mark(2, below + 2.8) + mark(3, below + 10.3);
        };
        return {
          list: [canada ? 'The priority food allergens in Canada' : 'The nine major food allergens in the United States',
            ['p', 'Any food can cause an allergy, but a few foods cause most of them. A food allergy is the body’s defence system reacting to a protein in a food. Even a very small amount can cause a serious reaction.'],
            ['table', ['Allergen', 'Examples'], [4, 8], canada ? [
              ['Peanuts', 'Peanut butter, some Asian dishes, baked goods, snack mixes. A peanut is a legume, not a tree nut.'],
              ['Tree nuts', 'Almonds, Brazil nuts, cashews, hazelnuts, macadamia nuts, pecans, pine nuts, pistachios and walnuts.'],
              ['Sesame seeds', 'Bread and buns, crackers, hummus, tahini, sesame oil, granola bars.'],
              ['Milk', 'Butter, cheese, cream, yogurt, ice cream, ghee, many baked goods.'],
              ['Eggs', 'Baked goods, mayonnaise, custards, meringues, fresh pasta, some sauces.'],
              ['Fish (any kind)', 'Cod, salmon, tuna, sardines, anchovies; also caviar, roe and surimi (imitation crab).'],
              ['Crustaceans and molluscs', 'Crab, lobster, shrimp, crayfish; clams, mussels, oysters, scallops, octopus, squid, snails.'],
              ['Soy', 'Tofu, edamame, soy sauce, many breaded foods and imitation dairy foods.'],
              ['Wheat and triticale', 'Bread, pasta, flour, couscous, many sauces and broths.'],
              ['Mustard', 'Condiments, salad dressings, sauces, pickles, sausages and other processed meats.'],
              ['Sulphites', 'Not a food but an additive that keeps colour and freshness: dried fruit, beer and cider, bottled lemon juice, pickles.'],
            ] : [
              ['Milk', 'Butter, cheese, cream, yogurt, ice cream, many baked goods.'],
              ['Eggs', 'Baked goods, mayonnaise, custards, meringues, fresh pasta, some sauces.'],
              ['Fish (any kind)', 'Cod, salmon, tuna, sardines, anchovies; also caviar, roe and surimi (imitation crab).'],
              ['Crustacean shellfish', 'Crab, lobster, shrimp, crayfish.'],
              ['Tree nuts', 'Almonds, cashews, hazelnuts, pecans, pistachios, walnuts and others.'],
              ['Peanuts', 'Peanut butter, some Asian dishes, baked goods, snack mixes. A peanut is a legume, not a tree nut.'],
              ['Wheat', 'Bread, pasta, flour, couscous, many sauces and broths.'],
              ['Soybeans', 'Tofu, edamame, soy sauce, many breaded foods and imitation dairy foods.'],
              ['Sesame', 'Bread and buns, crackers, hummus, tahini, sesame oil. Sesame was added to the list on January 1, 2023.'],
            ], { shade: true }],
            canada ? ['h', 'Gluten sources'] : ['h', 'Not on the list'],
            canada ? ['p', 'Labels must also name the grains that are sources of gluten, for people with celiac disease: barley, oats, rye, triticale and wheat.'] : ['p', 'Mustard, sulphites and molluscs (clams, mussels, oysters, scallops, squid) are on Canada’s list but not on the US list of major allergens. Barley, rye and oats are not on the list either. If you react to one of them, read the whole ingredient list and ask the company.'],
            ['small', canada ? 'Sources: Health Canada and the Canadian Food Inspection Agency (CFIA).' : 'Source: US Food and Drug Administration (FDA), which lists the nine major food allergens named by law.'],
          ],
          names: ['Other names on labels',
            ['p', canada ? 'Since the newer labelling rules, these names may not be used alone: the allergen’s plain name must also appear on the label. But older packages, imported food and recipes may still use them. If you see one of these words and have that allergy, do not eat the food.' : 'In the United States the label must say the allergen’s plain name, in the ingredient list or in a “Contains” line. Imported food, older packages and recipes may still use the names below.'],
            ['table', ['Allergen', 'Other names', 'Often found in'], [3, 5, 5], [
              ['Milk', 'Casein, caseinate, whey, lactalbumin, lactoglobulin, lactoferrin', 'Butter flavour, caramel colouring, chocolate, baked goods, broth'],
              ['Eggs', 'Albumin (albumen), globulin, livetin, lysozyme, vitellin, words starting with “ovo”', 'Marzipan, nougat, surimi, foam on coffee drinks, icing and glazes'],
              ['Peanuts', 'Arachis oil, beer nuts, goober nuts, ground nuts, mandelonas, nut meats', 'Satay, curries, chili, trail mix, vegetarian meat substitutes'],
              ['Tree nuts', 'Marzipan (almond paste), praline, gianduja (chocolate with hazelnuts), nougat', 'Granola bars, chocolate spreads, pad thai, dairy-free cheese'],
              ['Sesame', 'Benne, gingelly, sesamol, sesamum indicum, sim sim, til, tahini', 'Hummus, bread crumbs, vegetarian burgers, spice mixes'],
              ['Soy', 'Bean curd (tofu), edamame, kinako, natto, okara, yuba, soya, soja', 'Bread crumbs, cereals, hydrolyzed plant protein, imitation dairy'],
              ['Wheat', 'Atta, bulgur, couscous, durum, einkorn, emmer, farina, kamut, seitan, semolina, spelt (farro)', 'Soy sauce, broth cubes, falafel, deli meats, modified starch'],
              ['Fish (any kind)', 'Anchovy, cod, salmon, tuna and other fish names; caviar, roe, surimi', 'Imitation crab and lobster (kamaboko, surimi)'],
              ...(canada ? [['Sulphites', 'E 220 to E 228 (European names)', 'Dried fruit, beer and cider, bottled lemon juice, frozen French fries, molasses']] : []),
            ], { shade: true, size: 0.92 }],
            ['note', 'Non-food sources matter too: peanuts can be in bird feed, pet food, craft materials and stuffing in toys; sesame in adhesive bandages and cosmetics.'],
            ['small', 'These lists are not complete and can change. A doctor or an allergist knows your own allergy best.'],
          ],
          label: ['Reading a label',
            ['p', 'Read the label every time you shop: companies change recipes, and two sizes of the same product may be made in different places.'],
            ['draw', 46, label],
            ['steps', ['The ingredient list. The allergen’s plain name is written in brackets after the ingredient that contains it: “flour (wheat)”.', 'The “Contains” line, right after the ingredients. Some labels name the allergens here instead of in the list, some do both.', 'A “May contain” line warns that the allergen may have got into the food by accident in the factory. If you are allergic to that food, do not eat it.']],
            ['h', 'Shop and eat safely'],
            ['dots', ['Do not eat food that has no ingredient list, or an ingredient you do not know.', 'Read both the outer and the inner package.', 'Avoid bulk bins: the scoops move food from one bin to another.', 'When others cook for you, tell them about the allergy: clean pans, boards and spoons matter.', 'When in doubt, ask the company, or do not eat it.'], 1],
            ['small', canada ? 'Sign up for the CFIA’s food recall warnings to hear when a product is recalled because an allergen was not on its label.' : 'The FDA announces recalls of foods with an allergen missing from the label.'],
          ],
          reaction: ['Signs of a reaction and what to do',
            ['warn', 'A reaction can start within minutes and turn from mild to severe very fast. A mild reaction one time does not mean the next one will be mild.'],
            ['h', 'Signs to watch for'],
            ['table', ['Where', 'Signs'], [3, 9], [
              ['Skin', 'Hives, itching, redness, warmth, swelling of the face, lips or tongue, pale or blue skin'],
              ['Breathing', 'Coughing, wheezing, a hoarse voice, a tight throat, trouble swallowing, shortness of breath, sneezing, a runny nose'],
              ['Stomach', 'Nausea, vomiting, stomach pain or cramps, diarrhea'],
              ['Heart and blood', 'Weak pulse, dizziness, fainting, chest pain, a drop in blood pressure'],
              ['Other', 'Anxiety, headache, a metallic taste, a feeling that something terrible is happening'],
            ], { shade: true }],
            ['h', 'In a severe reaction (anaphylaxis)'],
            ['steps', ['Give epinephrine (adrenaline) at the first signs, with the person’s own device. Do not wait.', 'Call 911. Go to the hospital, by ambulance if possible, even if the signs get better or stop: the reaction can come back.', 'A second dose can be given 5 minutes after the first if the person is not getting better.', 'Call the person’s family or emergency contact.']],
            ['note', canada ? 'Epinephrine is the only medicine that can stop a severe reaction. Antihistamines, if given at all, come after it. Epinephrine comes in auto-injectors such as EpiPen, and since 2026 also as a nasal spray in Canada.' : 'Epinephrine is the only medicine that can stop a severe reaction. Antihistamines, if given at all, come after it.'],
            ['small', 'General information only: follow the plan from the person’s doctor or allergist, and learn to use the device before you need it.'],
          ],
          friends: ['Being a good friend',
            ['p', 'Some of your classmates can get very sick from a food that is fine for you. Here is how you can help keep them safe.'],
            ['ticks', ['I do not share my food, even if it looks safe.', 'I wash my hands after I eat.', 'I know which friends have an allergy.', 'I tell an adult right away if a friend looks sick after eating.', 'I never tease anybody about an allergy.', 'I know where the epinephrine is kept.'], 1],
            ['h', 'Draw your favourite safe snack'],
            ['draw', 110, (x, y, wide, tall) => box(x, y, wide, tall, '#fff', 3)],
          ],
          card: ['My allergies',
            ['p', 'Fill this in with the child’s doctor’s plan. Make copies for the school, the babysitter and the car.'],
            ['fields', 1, ['Name:', 'Allergic to:', 'Signs this child usually shows:']],
            ['fields', 2, ['Epinephrine kept in:', 'Dose:', 'Parent or guardian:', 'Phone:', 'Second contact:', 'Phone:', 'Doctor or clinic:', 'Phone:']],
            ['warn', 'Severe reaction: give epinephrine, call 911, go to the hospital.'],
            ['lines', 4, 'Other instructions:'],
          ],
        };
      });
