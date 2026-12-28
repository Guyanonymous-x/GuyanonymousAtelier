    // V10.1, reference sheet 6 of 50: vitamins and minerals, what they do and where to find them. Every page here was opened on 2026-12-22: nhs.uk (Vitamins and minerals: vitamin A, B vitamins and folic acid, vitamin C, vitamin D, vitamin E, vitamin K, calcium, iodine, iron, and Others: magnesium, phosphorus, potassium, selenium, zinc, beta-carotene), en.wikipedia.org/wiki/Vitamin (13 vitamins, 4 fat-soluble and 9 water-soluble) and en.wikipedia.org/wiki/Vitamin_D (400 IU a day for breastfed babies), dietitians.ca and unlockfood.ca (Dietitians of Canada). Not confirmed today, so left out: iron and vitamin C eaten together, iron pill poisoning.
    REF11.make(1114, 'ref-vitamins', 'Vitamins and minerals: what they do and where to find them',
      'The vitamins and the main minerals, what each one does in the body, the foods that have the most of it, and a matching game for children.',
      { web: 'drawn', group: 'health', tags: 'class', grades: 'K3 46 79 1012' },
      [['vitamins', 'Vitamins'], ['minerals', 'Minerals'], ['foods', 'Good foods at a glance'], ['game', 'Matching game for children'], ['care', 'Supplements: be careful']],
      [],
      (K, get) => {
        const { INK, num } = K;
        const pen = path => `<path d="${path}" fill="none" stroke="${INK}" stroke-width=".5" stroke-linejoin="round" stroke-linecap="round"/>`;
        const at = (x, y, wide, tall) => { const size = Math.min(wide, tall) * 0.42; return { cx: x + wide / 2, cy: y + tall / 2, size }; };
        const pt = (a, b) => `${num(a)} ${num(b)}`;
        const orange = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall); let out = `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(size)}" fill="none" stroke="${INK}" stroke-width=".5"/><circle cx="${num(cx)}" cy="${num(cy)}" r="${num(size * 0.82)}" fill="none" stroke="${INK}" stroke-width=".35"/>`; for (let i = 0; i < 8; i++) { const angle = i * Math.PI / 4; out += pen(`M${pt(cx, cy)}L${pt(cx + Math.cos(angle) * size * 0.82, cy + Math.sin(angle) * size * 0.82)}`); } return out; };
        const carrot = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall); return pen(`M${pt(cx - size * 0.35, cy - size * 0.5)}Q${pt(cx, cy - size * 0.75)} ${pt(cx + size * 0.35, cy - size * 0.5)}L${pt(cx, cy + size)}Z`) + pen(`M${pt(cx, cy - size * 0.62)}L${pt(cx - size * 0.3, cy - size * 1.05)}M${pt(cx, cy - size * 0.62)}L${pt(cx, cy - size * 1.1)}M${pt(cx, cy - size * 0.62)}L${pt(cx + size * 0.3, cy - size * 1.05)}`) + pen(`M${pt(cx - size * 0.2, cy - size * 0.1)}L${pt(cx - size * 0.05, cy - size * 0.1)}M${pt(cx + size * 0.12, cy + size * 0.3)}L${pt(cx - size * 0.02, cy + size * 0.3)}`); };
        const milk = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall), half = size * 0.45; return pen(`M${pt(cx - half, cy - size * 0.4)}L${pt(cx - half, cy + size)}L${pt(cx + half, cy + size)}L${pt(cx + half, cy - size * 0.4)}L${pt(cx, cy - size)}L${pt(cx - half, cy - size * 0.4)}Z`) + pen(`M${pt(cx - half, cy - size * 0.4)}L${pt(cx + half, cy - size * 0.4)}M${pt(cx - size * 0.12, cy - size)}L${pt(cx + size * 0.12, cy - size)}`) + pen(`M${pt(cx - half * 0.6, cy + size * 0.1)}L${pt(cx + half * 0.6, cy + size * 0.1)}L${pt(cx + half * 0.6, cy + size * 0.55)}L${pt(cx - half * 0.6, cy + size * 0.55)}Z`); };
        const fish = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall); return pen(`M${pt(cx - size, cy)}Q${pt(cx - size * 0.2, cy - size * 0.65)} ${pt(cx + size * 0.55, cy)}Q${pt(cx - size * 0.2, cy + size * 0.65)} ${pt(cx - size, cy)}Z`) + pen(`M${pt(cx + size * 0.5, cy)}L${pt(cx + size, cy - size * 0.4)}L${pt(cx + size, cy + size * 0.4)}Z`) + `<circle cx="${num(cx - size * 0.62)}" cy="${num(cy - size * 0.08)}" r="${num(size * 0.07)}" fill="${INK}"/>` + pen(`M${pt(cx - size * 0.38, cy - size * 0.3)}Q${pt(cx - size * 0.28, cy)} ${pt(cx - size * 0.38, cy + size * 0.3)}`); };
        const leaf = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall); let out = pen(`M${pt(cx, cy + size)}C${pt(cx - size * 0.95, cy + size * 0.5)} ${pt(cx - size * 0.75, cy - size * 0.4)} ${pt(cx, cy - size)}C${pt(cx + size * 0.75, cy - size * 0.4)} ${pt(cx + size * 0.95, cy + size * 0.5)} ${pt(cx, cy + size)}Z`) + pen(`M${pt(cx, cy + size * 1.25)}L${pt(cx, cy - size * 0.75)}`); [[0.6, 0.42], [0.22, 0.42], [-0.16, 0.3]].forEach(([low, reach]) => { out += pen(`M${pt(cx, cy + size * low)}L${pt(cx - size * reach, cy + size * (low - reach * 0.6))}M${pt(cx, cy + size * low)}L${pt(cx + size * reach, cy + size * (low - reach * 0.6))}`); }); return out; };
        const banana = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall); return pen(`M${pt(cx - size * 0.98, cy - size * 0.38)}C${pt(cx - size * 0.75, cy + size * 0.75)} ${pt(cx + size * 0.55, cy + size * 0.95)} ${pt(cx + size * 0.92, cy - size * 0.5)}L${pt(cx + size * 0.98, cy - size * 0.82)}L${pt(cx + size * 0.8, cy - size * 0.86)}L${pt(cx + size * 0.72, cy - size * 0.55)}C${pt(cx + size * 0.4, cy + size * 0.12)} ${pt(cx - size * 0.35, cy + size * 0.12)} ${pt(cx - size * 0.86, cy - size * 0.46)}Z`) + pen(`M${pt(cx - size * 0.84, cy - size * 0.28)}C${pt(cx - size * 0.45, cy + size * 0.42)} ${pt(cx + size * 0.45, cy + size * 0.5)} ${pt(cx + size * 0.8, cy - size * 0.42)}`); };
        const egg = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall); return pen(`M${pt(cx, cy - size * 0.95)}C${pt(cx + size * 0.5, cy - size * 0.95)} ${pt(cx + size * 0.76, cy - size * 0.1)} ${pt(cx + size * 0.76, cy + size * 0.25)}C${pt(cx + size * 0.76, cy + size * 0.68)} ${pt(cx + size * 0.42, cy + size * 0.95)} ${pt(cx, cy + size * 0.95)}C${pt(cx - size * 0.42, cy + size * 0.95)} ${pt(cx - size * 0.76, cy + size * 0.68)} ${pt(cx - size * 0.76, cy + size * 0.25)}C${pt(cx - size * 0.76, cy - size * 0.1)} ${pt(cx - size * 0.5, cy - size * 0.95)} ${pt(cx, cy - size * 0.95)}Z`); };
        const beans = (x, y, wide, tall) => { const { cx, cy, size } = at(x, y, wide, tall); const bean = (bx, by, turn) => `<ellipse cx="${num(bx)}" cy="${num(by)}" rx="${num(size * 0.42)}" ry="${num(size * 0.26)}" transform="rotate(${turn} ${num(bx)} ${num(by)})" fill="none" stroke="${INK}" stroke-width=".5"/>`; return bean(cx - size * 0.4, cy - size * 0.35, -20) + bean(cx + size * 0.4, cy - size * 0.3, 25) + bean(cx, cy + size * 0.25, 5) + bean(cx - size * 0.55, cy + size * 0.55, 40) + bean(cx + size * 0.55, cy + size * 0.6, -35); };
        return {
          vitamins: ['Vitamins',
            ['p', 'There are 13 vitamins. Four of them (A, D, E and K) dissolve in fat and the body stores them. The other nine (the eight B vitamins and vitamin C) dissolve in water, and the body keeps little of them, so we need them more often. Most people get all they need from a varied diet.'],
            ['table', ['Vitamin', 'Its job in the body', 'Good sources'], [3, 5, 5], [
              ['A', 'Helps fight illness, helps you see in dim light, keeps skin healthy.', 'Cheese, eggs, oily fish, milk and yogurt; carrots, spinach, red peppers, mango (as beta-carotene).'],
              ['B1 (thiamin)', 'Helps the body get energy from food; keeps nerves healthy.', 'Peas, bananas, oranges, nuts, whole grain bread.'],
              ['B2 (riboflavin)', 'Keeps skin, eyes and nerves healthy; releases energy from food.', 'Milk, eggs, mushrooms, plain yogurt, some fortified breakfast cereals.'],
              ['B3 (niacin)', 'Releases energy from food; keeps nerves and skin healthy.', 'Meat, fish, wheat flour, eggs.'],
              ['B6', 'Helps the body use energy from food and make the part of red blood cells that carries oxygen.', 'Chicken, turkey, pork, some fish, peanuts, oats, bananas, milk.'],
              ['B9 (folate, folic acid)', 'Helps make healthy red blood cells; lowers the risk of some birth defects.', 'Broccoli, Brussels sprouts, kale, spinach, peas, chickpeas, kidney beans.'],
              ['B12', 'Helps make red blood cells and keeps nerves healthy.', 'Meat, fish, milk, cheese, eggs. Vegans need fortified foods or a supplement.'],
              ['C', 'Protects cells; keeps skin, blood vessels, bones and cartilage healthy; helps wounds heal.', 'Oranges and orange juice, peppers, strawberries, broccoli, potatoes.'],
              ['D', 'Helps the body use calcium and phosphate for strong bones, teeth and muscles.', 'Sunlight on the skin; oily fish, red meat, egg yolks, fortified foods such as some milks and cereals.'],
              ['E', 'Keeps skin and eyes healthy and helps fight illness.', 'Plant oils (canola, sunflower, olive), nuts and seeds, wheat germ.'],
              ['K', 'Helps blood clot so that wounds heal.', 'Green leafy vegetables such as broccoli and spinach, vegetable oils, grains.'],
            ], { shade: true, size: 0.94 }],
            ['small', 'Other B vitamins: pantothenic acid (B5) and biotin (B7) are in many foods and are rarely missing.'],
          ],
          minerals: ['Minerals',
            ['p', 'Minerals come from the earth and the water, through plants and animals. The body needs some in large amounts and others only in tiny amounts.'],
            ['table', ['Mineral', 'Its job in the body', 'Good sources'], [3, 5, 5], [
              ['Calcium', 'Builds bones and teeth, helps muscles work and blood clot.', 'Milk, cheese, yogurt; kale, okra; soy drinks with added calcium; fish eaten with the bones, such as canned sardines.'],
              ['Iron', 'Makes red blood cells, which carry oxygen around the body.', 'Red meat, beans, chickpeas, nuts, dried apricots, fortified breakfast cereals.'],
              ['Iodine', 'Makes thyroid hormones, which control how fast the body works.', 'Milk and dairy foods, eggs, sea fish, shellfish.'],
              ['Magnesium', 'Turns food into energy and helps keep bones healthy.', 'Spinach, nuts, whole wheat bread.'],
              ['Potassium', 'Keeps the balance of fluids in the body and helps the heart work.', 'Bananas, broccoli, parsnips, beans, nuts and seeds, fish, chicken.'],
              ['Phosphorus', 'Builds strong bones and teeth, releases energy from food.', 'Red meat, dairy foods, fish, chicken, bread, brown rice, oats.'],
              ['Zinc', 'Makes new cells, helps heal wounds, helps use the food we eat.', 'Meat, shellfish, cheese, bread, wheat germ.'],
              ['Selenium', 'Helps fight illness and protects cells.', 'Brazil nuts, fish, meat, eggs.'],
            ], { shade: true, size: 0.94 }],
            ['note', 'Spinach has a lot of calcium, but the body cannot take up all of it. Milk, kale and canned sardines are better sources.'],
          ],
          foods: ['Good foods at a glance',
            ['pics', 4, 30, [
              [orange, 'Oranges', 'Vitamin C'], [carrot, 'Carrots', 'Vitamin A (beta-carotene)'], [milk, 'Milk', 'Calcium, B2, iodine; vitamin D when fortified'], [fish, 'Oily fish', 'Vitamins A, D, B3'],
              [leaf, 'Leafy greens', 'Vitamin K, folate, calcium'], [banana, 'Bananas', 'Potassium, B6'], [egg, 'Eggs', 'Vitamins A, B2, B12, D'], [beans, 'Beans', 'Iron, folate, potassium'],
            ]],
            ['h', 'Easy habits'],
            ['dots', ['Fill half the plate with vegetables and fruit, in many colours.', 'Choose whole grain bread, pasta and rice.', 'Eat beans, lentils, nuts, fish, eggs or meat for protein, iron and zinc.', 'Drink milk or a fortified soy drink for calcium and vitamin D.'], 1],
          ],
          game: ['Match the food to what it gives',
            ['p', 'Draw a line from each food to the vitamin or mineral it has a lot of.'],
            ['table', null, [5, 2, 5], [
              ['Orange (the fruit)', '', 'Calcium for strong bones'],
              ['Milk', '', 'Vitamin A for seeing in the dark'],
              ['Carrot', '', 'Vitamin C for healing cuts'],
              ['Spinach', '', 'Potassium for a strong heart'],
              ['Banana', '', 'Vitamin K for scabs to form'],
            ], { bold: false, size: 1.15 }],
            ['h', 'My rainbow day'],
            ['p', 'Write one food of each colour that you ate today.'],
            ['fields', 2, ['Red:', 'Orange:', 'Yellow:', 'Green:', 'Blue or purple:', 'White or brown:']],
          ],
          care: ['Supplements: be careful',
            ['p', 'Most people get all the vitamins and minerals they need from a varied diet. Some people may need a supplement: ask a doctor, a pharmacist or a dietitian first.'],
            ['dots', ['Breastfed babies are usually advised to take a vitamin D supplement of 400 IU a day. Ask the baby’s health care provider.', 'Sunlight makes vitamin D in the skin, but in winter and in the north the sun is weak. Ask whether you need a supplement.', 'People who are planning a pregnancy should ask about folic acid, which lowers the risk of some birth defects.', 'Vegans need vitamin B12 from fortified foods or a supplement.'], 1],
            ['warn', 'More is not better. Too much vitamin A over many years can weaken bones; liver is so rich in it that it is best eaten no more than once a week, and not at all during pregnancy. Keep vitamin and mineral pills locked up, out of children’s reach, like every medicine.'],
            ['small', 'General information only. Dietitians of Canada (dietitians.ca and unlockfood.ca) can help you find a dietitian.'],
            ...(get('game') ? [['rule'], ['small', 'Answers to the matching game: orange → vitamin C, milk → calcium, carrot → vitamin A, spinach → vitamin K, banana → potassium.']] : []),
          ],
        };
      });
