    // V10: Common medicines and what they are usually for. Made by tools/models/convert.js from its working model: change the model or tools/models/models.js, then convert again.
    MODEL10.make(1039, 'ref-medicines', 'Common medicines and what they are usually for', 'Teaching',
      'A list to keep at hand, sorted by use: the medicine, its brand names, what it is usually for, and what is good to know at school. It has no doses and gives no advice.',
      [pSel('country', 'Brand names', 'both', [['both', 'Canada and the United States'], ['canada', 'Canada only'], ['states', 'United States only']]),
        Object.assign(pSel('printSize', 'Print size', 'normal', [['small', 'Small (fewer pages)'], ['normal', 'Normal'], ['large', 'Large']]), { at: 'print-size' }),
        pBool('first', 'Read this first, with poison centre numbers', true),
        pBool('lists', 'The lists', true),
        pBool('index', 'A to Z index', true),
        Object.assign(pBool('gEmergency', 'Emergency medicines', true), { at: 'g-emergency' }),
        Object.assign(pBool('gPain', 'Pain, fever and migraine', true), { at: 'g-pain' }),
        Object.assign(pBool('gAllergy', 'Allergies', true), { at: 'g-allergy' }),
        Object.assign(pBool('gAsthma', 'Asthma and breathing', true), { at: 'g-asthma' }),
        Object.assign(pBool('gInfection', 'Infections, lice and worms', true), { at: 'g-infection' }),
        Object.assign(pBool('gHeart', 'Heart, blood pressure and blood clots', true), { at: 'g-heart' }),
        Object.assign(pBool('gDiabetes', 'Diabetes', true), { at: 'g-diabetes' }),
        Object.assign(pBool('gStomach', 'Stomach and bowel', true), { at: 'g-stomach' }),
        Object.assign(pBool('gMood', 'Mood, anxiety and thinking', true), { at: 'g-mood' }),
        Object.assign(pBool('gAttention', 'ADHD', true), { at: 'g-attention' }),
        Object.assign(pBool('gSeizures', 'Epilepsy (seizures)', true), { at: 'g-seizures' }),
        Object.assign(pBool('gSleep', 'Sleep', true), { at: 'g-sleep' }),
        Object.assign(pBool('gSkin', 'Skin, eyes and ears', true), { at: 'g-skin' }),
        Object.assign(pBool('gOlder', 'Common in older people', true), { at: 'g-older' }),
        Object.assign(pBool('gOther', 'Other long-term medicines', true), { at: 'g-other' })],
      {  },
      /* i18n-words: [] */
      // i18n-model-code
      '<div><div><label><select id="country"><option value="both" selected></option><option value="canada"></option><option value="states"></option></select></label><label><select id="print-size"><option value="small"></option><option value="normal" selected></option><option value="large"></option></select></label><fieldset><label class="tick"><input type="checkbox" id="first" checked></label><label class="tick"><input type="checkbox" id="lists" checked></label><label class="tick"><input type="checkbox" id="index" checked></label></fieldset></div><fieldset><label class="tick"><input type="checkbox" id="g-emergency" checked></label><label class="tick"><input type="checkbox" id="g-pain" checked></label><label class="tick"><input type="checkbox" id="g-allergy" checked></label><label class="tick"><input type="checkbox" id="g-asthma" checked></label><label class="tick"><input type="checkbox" id="g-infection" checked></label><label class="tick"><input type="checkbox" id="g-heart" checked></label><label class="tick"><input type="checkbox" id="g-diabetes" checked></label><label class="tick"><input type="checkbox" id="g-stomach" checked></label></fieldset><fieldset><label class="tick"><input type="checkbox" id="g-mood" checked></label><label class="tick"><input type="checkbox" id="g-attention" checked></label><label class="tick"><input type="checkbox" id="g-seizures" checked></label><label class="tick"><input type="checkbox" id="g-sleep" checked></label><label class="tick"><input type="checkbox" id="g-skin" checked></label><label class="tick"><input type="checkbox" id="g-older" checked></label><label class="tick"><input type="checkbox" id="g-other" checked></label></fieldset></div><div></div></div>',
      function (K) {
'use strict'; const { PW, PH, LEFT, RIGHT, WIDE, MID, INK, GREY, PALE, find, num, pen, FACE, safe, wideOf, say, draw1, line, box, round, place, fitSize, lines, flow, Page, table, clock, chance, document, window, print, setTimeout, clearTimeout, addEventListener, held10, inLang, TX, locale10, short10, dots10 } = K;
// Shared drawing kit. All sizes are millimetres on a letter page.

// Text with **bold** words and {20} for a blank line 20 mm wide. A word such as ~10~ keeps its spaces.

// A table: widths are shares, rows are lists of words.

// A clock face with hands.

// group | name in Canada | name in the US when it differs | brands in Canada | brands in the US | usual use | good to know at school
const MED=(group,name,states,canada,america,use,note='')=>({group,name,states,canada,america,use,note});
const LIST=[
MED('emergency',TX('Epinephrine'),'',TX('EpiPen, Neffy'),TX('EpiPen, Auvi-Q, Neffy'),TX('A severe allergic reaction (anaphylaxis).'),TX('Must be close by at all times. Give it at the first sign of a severe reaction, then call 911, even if the person feels better.')),
MED('emergency',TX('Salbutamol'),TX('Albuterol'),TX('Ventolin'),TX('Ventolin HFA, ProAir'),TX('Opens the airways fast when asthma makes breathing hard. It is called a reliever or rescue inhaler.'),TX('Must be close by at all times, also in gym class and on trips. Some people use it before they exercise.')),
MED('emergency',TX('Glucagon'),'',TX('Baqsimi'),TX('Baqsimi, Gvoke'),TX('Very low blood sugar in a person with diabetes who cannot safely swallow.'),TX('Call 911 when it is used. Turn the person on their side, because vomiting is common afterwards.')),
MED('emergency',TX('Naloxone'),'',TX('Narcan'),TX('Narcan, RiVive'),TX('An opioid overdose. It can bring back breathing for a short time.'),TX('Call 911 every time, and stay with the person until help comes.')),
MED('emergency',TX('Midazolam or diazepam'),'','',TX('Nayzilam, Valtoco, Diastat'),TX('Rescue medicine for a seizure that does not stop. It goes in the nose, the cheek or the bottom.'),TX('Follow the person’s own seizure plan. It causes deep sleepiness, so somebody stays and watches the breathing.')),
MED('emergency',TX('Nitroglycerin'),'',TX('Nitrolingual, Nitrostat'),TX('Nitrolingual, Nitrostat'),TX('Sudden chest pain (angina) in a person with heart disease.'),TX('The person sits down to take it. If the pain does not get better quickly, call 911.')),
MED('pain',TX('Acetaminophen'),'',TX('Tylenol, Tempra*'),TX('Tylenol'),TX('Mild to moderate pain, and fever.'),TX('It is also in many cold and flu products, so it is easy to take too much by mistake.')),
MED('pain',TX('Ibuprofen'),'',TX('Advil, Motrin'),TX('Advil, Motrin'),TX('Pain, fever, swelling and period cramps.'),TX('It can upset the stomach. Many people take it with food.')),
MED('pain',TX('Naproxen'),'',TX('Aleve, Naprosyn'),TX('Aleve, Naprosyn'),TX('Pain, swelling, arthritis and period cramps.'),TX('It can upset the stomach.')),
MED('pain',TX('ASA'),TX('Aspirin'),TX('Aspirin'),TX('Bayer, Ecotrin'),TX('Pain and fever in adults. In a low dose, it helps to prevent heart attacks and strokes.'),TX('Children and teenagers do not take it unless a doctor says so. It is linked to a rare, serious illness called Reye syndrome.')),
MED('pain',TX('Codeine'),'',TX('Tylenol No. 3*'),TX('Tylenol with codeine*'),TX('Pain (an opioid).'),TX('May cause sleepiness.')),
MED('pain',TX('Hydromorphone'),'',TX('Dilaudid'),TX('Dilaudid'),TX('Strong pain (an opioid).'),TX('May cause sleepiness.')),
MED('pain',TX('Morphine'),'',TX('Kadian, M-Eslon'),TX('MS Contin'),TX('Strong pain, such as after surgery or in cancer (an opioid).'),TX('May cause sleepiness.')),
MED('pain',TX('Oxycodone'),'',TX('OxyNeo, Percocet*'),TX('OxyContin, Percocet'),TX('Strong pain (an opioid).'),TX('May cause sleepiness.')),
MED('pain',TX('Gabapentin'),'',TX('Neurontin'),TX('Neurontin'),TX('Nerve pain, and some kinds of seizures.'),TX('May cause sleepiness and dizziness.')),
MED('pain',TX('Pregabalin'),'',TX('Lyrica'),TX('Lyrica'),TX('Nerve pain and fibromyalgia. In the US, also some seizures.'),TX('May cause sleepiness and dizziness.')),
MED('pain',TX('Sumatriptan'),'',TX('Imitrex'),TX('Imitrex'),TX('Stops a migraine attack that has started.'),TX('It works best at the first sign of a migraine, so do not make the person wait.')),
MED('pain',TX('Rizatriptan'),'',TX('Maxalt'),TX('Maxalt'),TX('Stops a migraine attack that has started.'),TX('It works best at the first sign of a migraine, so do not make the person wait.')),
MED('allergy',TX('Cetirizine'),'',TX('Reactine'),TX('Zyrtec'),TX('Hay fever, other allergies and hives.'),TX('Makes some people sleepy.')),
MED('allergy',TX('Loratadine'),'',TX('Claritin'),TX('Claritin'),TX('Hay fever and other allergies.')),
MED('allergy',TX('Desloratadine'),'',TX('Aerius'),TX('Clarinex'),TX('Hay fever, other allergies and hives.')),
MED('allergy',TX('Fexofenadine'),'',TX('Allegra'),TX('Allegra'),TX('Hay fever and other allergies.')),
MED('allergy',TX('Bilastine'),'',TX('Blexten'),'',TX('Hay fever, other allergies and hives.')),
MED('allergy',TX('Diphenhydramine'),'',TX('Benadryl'),TX('Benadryl'),TX('Allergies and itching. In some products, help with sleep.'),TX('Causes sleepiness, and some children get restless instead. It does not replace epinephrine in a severe reaction.')),
MED('allergy',TX('Fluticasone nose spray'),'',TX('Flonase'),TX('Flonase'),TX('A stuffy, runny or itchy nose from allergies.')),
MED('allergy',TX('Mometasone nose spray'),'',TX('Nasonex'),TX('Nasonex'),TX('A stuffy, runny or itchy nose from allergies.')),
MED('asthma',TX('Budesonide'),'',TX('Pulmicort'),TX('Pulmicort'),TX('Taken every day to prevent asthma symptoms. It does not stop an attack that has started.'),TX('People rinse their mouth after they use it.')),
MED('asthma',TX('Fluticasone inhaler'),'',TX('Flovent, Arnuity'),TX('Arnuity'),TX('Taken every day to prevent asthma symptoms. It does not stop an attack that has started.'),TX('People rinse their mouth after they use it.')),
MED('asthma',TX('Ciclesonide'),'',TX('Alvesco'),TX('Alvesco'),TX('Taken every day to prevent asthma symptoms. It does not stop an attack that has started.')),
MED('asthma',TX('Budesonide with formoterol'),'',TX('Symbicort'),TX('Symbicort'),TX('Asthma, and lung disease in adults (COPD). Some people use it as both controller and reliever.'),TX('Read the person’s own plan to see if this is their reliever.')),
MED('asthma',TX('Fluticasone with salmeterol'),'',TX('Advair'),TX('Advair'),TX('Prevents asthma symptoms, and treats lung disease in adults (COPD). It does not stop an attack that has started.')),
MED('asthma',TX('Montelukast'),'',TX('Singulair'),TX('Singulair'),TX('Prevents asthma symptoms. Also used for hay fever.'),TX('It can change mood, behaviour or sleep. Tell the family about any change you see.')),
MED('asthma',TX('Prednisone or prednisolone'),'',TX('Pediapred*'),TX('Orapred'),TX('Calms strong swelling, as in a bad asthma attack, arthritis, bowel disease and many other illnesses.'),TX('It can change mood, sleep and weight, and make the face look puffy. Never remark on it. Infections can be more serious.')),
MED('asthma',TX('Tiotropium'),'',TX('Spiriva'),TX('Spiriva'),TX('Lung disease in adults (COPD), and asthma that is hard to control.')),
MED('infection',TX('Amoxicillin'),'',TX('Amoxil*'),TX('Amoxil'),TX('Infections from bacteria, such as ear infection and strep throat.'),TX('Tell the family about a rash at once. Some liquid antibiotics are kept in the refrigerator.')),
MED('infection',TX('Amoxicillin with clavulanate'),'',TX('Clavulin'),TX('Augmentin'),TX('Infections from bacteria, such as ear, sinus and skin infections and bites.'),TX('Loose stools are common, so the bathroom may be needed quickly.')),
MED('infection',TX('Azithromycin'),'',TX('Zithromax*'),TX('Zithromax'),TX('Infections from bacteria, such as some lung and throat infections.')),
MED('infection',TX('Cephalexin'),'',TX('Keflex*'),TX('Keflex*'),TX('Infections from bacteria, such as skin and bladder infections.')),
MED('infection',TX('Nitrofurantoin'),'',TX('Macrobid*'),TX('Macrobid'),TX('Bladder infections.'),TX('A bladder infection can make a person need the bathroom often and at once.')),
MED('infection',TX('Sulfamethoxazole with trimethoprim'),'',TX('Septra'),TX('Bactrim'),TX('Infections from bacteria, such as bladder infections.'),TX('Skin can burn more easily in the sun.')),
MED('infection',TX('Oseltamivir'),'',TX('Tamiflu'),TX('Tamiflu'),TX('The flu (influenza).')),
MED('infection',TX('Valacyclovir'),'',TX('Valtrex'),TX('Valtrex'),TX('Cold sores, shingles and other herpes infections.')),
MED('infection',TX('Nirmatrelvir with ritonavir'),'',TX('Paxlovid'),TX('Paxlovid'),TX('COVID-19 in people who could become very ill.')),
MED('infection',TX('Fluconazole'),'',TX('Diflucan'),TX('Diflucan'),TX('Infections from yeast or fungus, such as thrush.')),
MED('infection',TX('Mebendazole'),'',TX('Vermox'),TX('Emverm'),TX('Pinworms and some other worms.'),TX('Pinworms are common in children and spread easily. They do not mean that a home is dirty.')),
MED('infection',TX('Permethrin'),'',TX('Nix, Kwellada-P'),TX('Nix'),TX('Head lice (a rinse) and scabies (a cream).'),TX('Head lice do not spread illness, and anyone can get them. Keep it private.')),
MED('heart',TX('Amlodipine'),'',TX('Norvasc'),TX('Norvasc'),TX('High blood pressure and chest pain (angina).')),
MED('heart',TX('Ramipril'),'',TX('Altace'),TX('Altace*'),TX('High blood pressure and heart problems.'),TX('A dry cough is common.')),
MED('heart',TX('Lisinopril'),'',TX('Zestril'),TX('Zestril'),TX('High blood pressure and heart failure.'),TX('A dry cough is common.')),
MED('heart',TX('Candesartan'),'',TX('Atacand'),TX('Atacand'),TX('High blood pressure and heart failure.')),
MED('heart',TX('Metoprolol'),'',TX('Lopresor*'),TX('Lopressor, Toprol-XL'),TX('High blood pressure, chest pain (angina) and heart problems.'),TX('May cause tiredness and dizziness.')),
MED('heart',TX('Propranolol'),'',TX('Inderal*'),TX('Inderal LA'),TX('High blood pressure and uneven heartbeat. Also prevents migraine and calms tremor.'),TX('May cause tiredness and dizziness.')),
MED('heart',TX('Hydrochlorothiazide'),'','','',TX('High blood pressure and extra fluid in the body.'),TX('The person may need the bathroom more often. Skin can burn more easily in the sun.')),
MED('heart',TX('Furosemide'),'',TX('Lasix'),TX('Lasix'),TX('Extra fluid in the body from heart, kidney or liver disease.'),TX('The person will need the bathroom often.')),
MED('heart',TX('Atorvastatin'),'',TX('Lipitor'),TX('Lipitor'),TX('High cholesterol. Helps to prevent heart attacks and strokes.')),
MED('heart',TX('Rosuvastatin'),'',TX('Crestor'),TX('Crestor'),TX('High cholesterol. Helps to prevent heart attacks and strokes.')),
MED('heart',TX('Apixaban'),'',TX('Eliquis'),TX('Eliquis'),TX('Prevents and treats blood clots (a blood thinner).'),TX('Cuts and bumps bleed more. Get medical help after a blow to the head.')),
MED('heart',TX('Rivaroxaban'),'',TX('Xarelto'),TX('Xarelto'),TX('Prevents and treats blood clots (a blood thinner).'),TX('Cuts and bumps bleed more. Get medical help after a blow to the head.')),
MED('heart',TX('Warfarin'),'',TX('Coumadin*'),TX('Coumadin*, Jantoven'),TX('Prevents and treats blood clots (a blood thinner).'),TX('Cuts and bumps bleed more. Get medical help after a blow to the head.')),
MED('heart',TX('Clopidogrel'),'',TX('Plavix'),TX('Plavix'),TX('Helps to prevent heart attacks and strokes.'),TX('Cuts and bumps bleed more.')),
MED('diabetes',TX('Insulin, fast acting'),'',TX('NovoRapid, Humalog, Fiasp'),TX('NovoLog, Humalog, Fiasp'),TX('Type 1 diabetes, and some type 2 diabetes. Taken with meals, or by a pump all day.'),TX('Food must come on time. Low blood sugar can follow exercise or a late meal, so fast sugar such as juice stays close by.')),
MED('diabetes',TX('Insulin, long acting'),'',TX('Lantus, Tresiba, Levemir*'),TX('Lantus, Tresiba'),TX('Type 1 diabetes, and some type 2 diabetes. Works all day in the background.'),TX('Low blood sugar can still happen.')),
MED('diabetes',TX('Metformin'),'',TX('Glucophage'),TX('Glucophage*'),TX('Type 2 diabetes. Also used for a hormone condition called PCOS.'),TX('May cause an upset stomach.')),
MED('diabetes',TX('Empagliflozin'),'',TX('Jardiance'),TX('Jardiance'),TX('Type 2 diabetes, heart failure and kidney disease.'),TX('The person may need the bathroom and water more often.')),
MED('diabetes',TX('Semaglutide'),'',TX('Ozempic, Wegovy'),TX('Ozempic, Wegovy'),TX('Type 2 diabetes (as Ozempic) and weight loss (as Wegovy).'),TX('Nausea is common.')),
MED('diabetes',TX('Gliclazide'),'',TX('Diamicron'),'',TX('Type 2 diabetes.'),TX('Can cause low blood sugar, so meals must come on time.')),
MED('diabetes',TX('Glipizide'),'','',TX('Glucotrol'),TX('Type 2 diabetes.'),TX('Can cause low blood sugar, so meals must come on time.')),
MED('stomach',TX('Omeprazole'),'',TX('Losec'),TX('Prilosec'),TX('Heartburn, acid reflux and stomach ulcers.')),
MED('stomach',TX('Pantoprazole'),'',TX('Pantoloc'),TX('Protonix'),TX('Heartburn, acid reflux and stomach ulcers.')),
MED('stomach',TX('Famotidine'),'',TX('Pepcid'),TX('Pepcid'),TX('Heartburn, acid reflux and stomach ulcers.')),
MED('stomach',TX('Polyethylene glycol 3350'),'',TX('RestoraLAX, Lax-A-Day'),TX('MiraLAX'),TX('Constipation.'),TX('The person may need the bathroom more often. Say yes the first time they ask.')),
MED('stomach',TX('Senna'),'',TX('Senokot'),TX('Senokot'),TX('Constipation.'),TX('It can cause stomach cramps. The person may need the bathroom more often.')),
MED('stomach',TX('Loperamide'),'',TX('Imodium'),TX('Imodium'),TX('Diarrhea.')),
MED('stomach',TX('Dimenhydrinate'),'',TX('Gravol'),TX('Dramamine'),TX('Nausea, vomiting and motion sickness.'),TX('Causes sleepiness.')),
MED('stomach',TX('Ondansetron'),'',TX('Zofran*'),TX('Zofran*'),TX('Nausea and vomiting, often from cancer treatment.')),
MED('stomach',TX('Mesalamine'),'',TX('Pentasa, Mezavant, Salofalk'),TX('Pentasa, Lialda'),TX('Ulcerative colitis, and sometimes Crohn’s disease.'),TX('The person may need the bathroom at once.')),
MED('mood',TX('Sertraline'),'',TX('Zoloft'),TX('Zoloft'),TX('Depression, anxiety, OCD and PTSD.'),TX('In the first weeks, tell the family at once about new restlessness, big mood changes or talk of suicide.')),
MED('mood',TX('Fluoxetine'),'',TX('Prozac*'),TX('Prozac'),TX('Depression, OCD, panic and bulimia.'),TX('In the first weeks, tell the family at once about new restlessness, big mood changes or talk of suicide.')),
MED('mood',TX('Escitalopram'),'',TX('Cipralex'),TX('Lexapro'),TX('Depression and anxiety.'),TX('In the first weeks, tell the family at once about new restlessness, big mood changes or talk of suicide.')),
MED('mood',TX('Venlafaxine'),'',TX('Effexor XR'),TX('Effexor XR'),TX('Depression, anxiety and panic.'),TX('Missed doses can make a person dizzy and ill.')),
MED('mood',TX('Duloxetine'),'',TX('Cymbalta*'),TX('Cymbalta'),TX('Depression and anxiety. Also some long-lasting pain.')),
MED('mood',TX('Bupropion'),'',TX('Wellbutrin, Zyban'),TX('Wellbutrin'),TX('Depression. Also helps people to stop smoking.')),
MED('mood',TX('Mirtazapine'),'',TX('Remeron'),TX('Remeron'),TX('Depression.'),TX('May cause sleepiness and more hunger.')),
MED('mood',TX('Clomipramine'),'',TX('Anafranil'),TX('Anafranil'),TX('OCD. In Canada, also depression.'),TX('May cause sleepiness and a dry mouth. Allow a water bottle.')),
MED('mood',TX('Lithium'),'',TX('Carbolith, Lithane'),TX('Lithobid'),TX('Bipolar disorder.'),TX('The person must drink enough water, most of all in heat and in gym class. Shaking hands are common.')),
MED('mood',TX('Quetiapine'),'',TX('Seroquel'),TX('Seroquel'),TX('Bipolar disorder and schizophrenia. Sometimes added for depression.'),TX('May cause sleepiness and dizziness.')),
MED('mood',TX('Risperidone'),'',TX('Risperdal'),TX('Risperdal'),TX('Schizophrenia and bipolar disorder. Also strong irritability in some autistic children.'),TX('May cause sleepiness and more hunger.')),
MED('mood',TX('Aripiprazole'),'',TX('Abilify'),TX('Abilify'),TX('Schizophrenia and bipolar disorder. In the US, also tics in Tourette syndrome.'),TX('May cause restlessness.')),
MED('mood',TX('Lorazepam'),'',TX('Ativan*'),TX('Ativan'),TX('Strong anxiety, for a short time. Also given in hospital to stop seizures.'),TX('Causes sleepiness.')),
MED('mood',TX('Clonazepam'),'',TX('Rivotril'),TX('Klonopin'),TX('Seizures and panic.'),TX('Causes sleepiness.')),
MED('mood',TX('Hydroxyzine'),'',TX('Atarax'),TX('Vistaril*'),TX('Anxiety and itching.'),TX('Causes sleepiness.')),
MED('attention',TX('Methylphenidate'),'',TX('Concerta, Biphentin, Foquest, Ritalin*'),TX('Ritalin, Concerta, Quillivant XR'),TX('ADHD.'),TX('Often makes people less hungry at lunch. Allow a snack later in the day.')),
MED('attention',TX('Dexmethylphenidate'),'','',TX('Focalin'),TX('ADHD.'),TX('Often makes people less hungry at lunch. Allow a snack later in the day.')),
MED('attention',TX('Lisdexamfetamine'),'',TX('Vyvanse'),TX('Vyvanse'),TX('ADHD. Also binge eating disorder in adults.'),TX('Often makes people less hungry at lunch. Allow a snack later in the day.')),
MED('attention',TX('Mixed amphetamine salts'),'',TX('Adderall XR'),TX('Adderall, Adderall XR'),TX('ADHD.'),TX('Often makes people less hungry at lunch. Allow a snack later in the day.')),
MED('attention',TX('Atomoxetine'),'',TX('Strattera*'),TX('Strattera'),TX('ADHD (not a stimulant).'),TX('May cause an upset stomach. Tell the family about big mood changes or talk of suicide.')),
MED('attention',TX('Guanfacine'),'',TX('Intuniv XR'),TX('Intuniv'),TX('ADHD (not a stimulant).'),TX('May cause sleepiness and dizziness, most of all in the first weeks.')),
MED('attention',TX('Clonidine'),'',TX('Catapres*'),TX('Kapvay*'),TX('ADHD and high blood pressure.'),TX('May cause sleepiness and dizziness.')),
MED('seizures',TX('Levetiracetam'),'',TX('Keppra'),TX('Keppra'),TX('Epilepsy (prevents seizures).'),TX('It can change mood and make a person irritable. A missed dose can bring on a seizure.')),
MED('seizures',TX('Valproic acid or divalproex'),'',TX('Epival, Depakene'),TX('Depakote'),TX('Epilepsy (prevents seizures), bipolar disorder and migraine.'),TX('May cause sleepiness, an upset stomach and shaking hands.')),
MED('seizures',TX('Carbamazepine'),'',TX('Tegretol'),TX('Tegretol'),TX('Epilepsy (prevents seizures), face pain from a nerve, and bipolar disorder.'),TX('May cause sleepiness and dizziness.')),
MED('seizures',TX('Lamotrigine'),'',TX('Lamictal'),TX('Lamictal'),TX('Epilepsy (prevents seizures) and bipolar disorder.'),TX('Tell the family about a rash at once.')),
MED('seizures',TX('Topiramate'),'',TX('Topamax'),TX('Topamax'),TX('Epilepsy (prevents seizures) and migraine.'),TX('May slow thinking and speech. The person may sweat less, so watch for overheating and allow plenty of water.')),
MED('seizures',TX('Ethosuximide'),'',TX('Zarontin'),TX('Zarontin'),TX('Absence seizures (short blank spells).'),TX('May cause an upset stomach and sleepiness.')),
MED('seizures',TX('Clobazam'),'',TX('Frisium*'),TX('Onfi'),TX('Epilepsy (prevents seizures).'),TX('May cause sleepiness.')),
MED('seizures',TX('Oxcarbazepine'),'',TX('Trileptal'),TX('Trileptal'),TX('Epilepsy (prevents seizures).'),TX('May cause sleepiness and dizziness.')),
MED('sleep',TX('Melatonin'),'','','',TX('Trouble falling asleep. It is sold without a prescription.')),
MED('sleep',TX('Trazodone'),'',TX('Desyrel*'),TX('Desyrel*'),TX('Depression. Sometimes given for sleep.'),TX('May still cause sleepiness in the morning.')),
MED('sleep',TX('Zopiclone'),TX('Eszopiclone'),TX('Imovane'),TX('Lunesta'),TX('Trouble sleeping, for adults and for a short time.'),TX('May still cause sleepiness in the morning.')),
MED('sleep',TX('Zolpidem'),'',TX('Sublinox'),TX('Ambien'),TX('Trouble sleeping, for adults and for a short time.'),TX('May still cause sleepiness in the morning.')),
MED('skin',TX('Hydrocortisone cream'),'',TX('Cortate*'),TX('Cortizone-10'),TX('Itching, eczema and other rashes.')),
MED('skin',TX('Betamethasone cream'),'',TX('Betaderm'),'',TX('Eczema, psoriasis and other rashes.')),
MED('skin',TX('Tacrolimus ointment'),'',TX('Protopic'),TX('Protopic'),TX('Eczema.'),TX('Keep the treated skin out of strong sun.')),
MED('skin',TX('Dupilumab'),'',TX('Dupixent'),TX('Dupixent'),TX('Strong eczema and some kinds of asthma (an injection).')),
MED('skin',TX('Mupirocin'),'',TX('Bactroban*'),TX('Bactroban*'),TX('Skin infections such as impetigo.')),
MED('skin',TX('Clotrimazole'),'',TX('Canesten'),TX('Lotrimin'),TX('Athlete’s foot, ringworm, and yeast infections.')),
MED('skin',TX('Benzoyl peroxide'),'','',TX('PanOxyl'),TX('Acne.'),TX('It bleaches cloth and can make skin dry and red.')),
MED('skin',TX('Isotretinoin'),'',TX('Accutane, Epuris'),TX('Absorica'),TX('Severe acne.'),TX('Causes dry lips and skin, and skin that burns easily in the sun. Tell the family about big mood changes.')),
MED('skin',TX('Ciprofloxacin with dexamethasone ear drops'),'',TX('Ciprodex'),TX('Ciprodex'),TX('Ear infections.')),
MED('skin',TX('Polymyxin B with trimethoprim eye drops'),'',TX('Polytrim*'),TX('Polytrim*'),TX('Pink eye from bacteria.'),TX('Pink eye spreads by touch. Wash hands often.')),
MED('older',TX('Levothyroxine'),'',TX('Synthroid, Eltroxin'),TX('Synthroid, Levoxyl'),TX('A thyroid gland that makes too little hormone.')),
MED('older',TX('Donepezil'),'',TX('Aricept'),TX('Aricept'),TX('Memory loss in Alzheimer’s disease.')),
MED('older',TX('Memantine'),'',TX('Ebixa*'),TX('Namenda*'),TX('Memory loss in Alzheimer’s disease.')),
MED('older',TX('Levodopa with carbidopa'),'',TX('Sinemet*'),TX('Sinemet'),TX('Parkinson’s disease (stiffness, shaking and slow movement).'),TX('It must be taken on time. It can cause sudden sleepiness.')),
MED('older',TX('Alendronate'),'',TX('Fosamax'),TX('Fosamax'),TX('Weak bones (osteoporosis).'),TX('The person stays upright for half an hour after taking it.')),
MED('older',TX('Latanoprost eye drops'),'',TX('Xalatan'),TX('Xalatan'),TX('High pressure in the eye (glaucoma).')),
MED('older',TX('Tamsulosin'),'',TX('Flomax*'),TX('Flomax*'),TX('Trouble passing urine because of a large prostate.'),TX('May cause dizziness when the person stands up.')),
MED('older',TX('Oxybutynin'),'',TX('Ditropan*'),TX('Ditropan*'),TX('A bladder that is too active.'),TX('The body cools down less well, so watch for overheating. A dry mouth is common.')),
MED('older',TX('Allopurinol'),'',TX('Zyloprim*'),TX('Zyloprim'),TX('Prevents gout.')),
MED('other',TX('Desmopressin'),'',TX('DDAVP'),TX('DDAVP'),TX('Bedwetting, and a rare condition that causes great thirst.'),TX('Keep it private.')),
MED('other',TX('Birth control pill'),'',TX('Alesse, Yaz'),TX('Yaz'),TX('Prevents pregnancy. Also used for painful or heavy periods and for acne.'),TX('Never guess why somebody takes it.')),
MED('other',TX('Iron'),'','','',TX('Too little iron in the blood (anemia).'),TX('Dangerous to a small child in a large amount. Keep it locked away.')),
MED('other',TX('Hydroxyurea'),'',TX('Hydrea'),TX('Hydrea, Droxia, Siklos'),TX('Sickle cell disease (fewer pain attacks), and some blood cancers.'),TX('Infections can be more serious. Tell the family about a fever at once.')),
MED('other',TX('Methotrexate'),'','',TX('Trexall'),TX('Arthritis, psoriasis and some cancers.'),TX('Infections can be more serious. Tell the family about chickenpox or measles in the class.')),
MED('other',TX('Adalimumab'),'',TX('Humira'),TX('Humira'),TX('Arthritis, Crohn’s disease, colitis and psoriasis (an injection).'),TX('Infections can be more serious. Tell the family about illness in the class.')),
MED('other',TX('Pancreatic enzymes'),'',TX('Creon'),TX('Creon'),TX('Help to digest food, as in cystic fibrosis.'),TX('Taken with every meal and snack, so the person needs them at lunch.')),
MED('other',TX('Elexacaftor, tezacaftor and ivacaftor'),'',TX('Trikafta'),TX('Trikafta'),TX('Cystic fibrosis.')),
MED('other',TX('Baclofen'),'','','',TX('Tight, stiff muscles, as in cerebral palsy, spinal cord injury and multiple sclerosis.'),TX('May cause sleepiness.')),
MED('other',TX('Buprenorphine with naloxone'),'',TX('Suboxone'),TX('Suboxone, Zubsolv'),TX('Helps people to stop using opioids and to stay well.')),
MED('other',TX('Methadone'),'',TX('Metadol, Methadose'),TX('Methadose'),TX('Helps people to stop using opioids and to stay well. Also strong pain.'),TX('May cause sleepiness.')),
MED('other',TX('Nicotine patch, gum or lozenge'),'',TX('Nicoderm, Nicorette'),TX('NicoDerm CQ, Nicorette'),TX('Helps people to stop smoking.'))
];
const GROUPS={emergency:TX('Emergency medicines'),pain:TX('Pain, fever and migraine'),allergy:TX('Allergies'),asthma:TX('Asthma and breathing'),infection:TX('Infections, lice and worms'),heart:TX('Heart, blood pressure and blood clots'),diabetes:TX('Diabetes'),stomach:TX('Stomach and bowel'),mood:TX('Mood, anxiety and thinking'),attention:TX('ADHD'),seizures:TX('Epilepsy (seizures)'),sleep:TX('Sleep'),skin:TX('Skin, eyes and ears'),older:TX('Common in older people'),other:TX('Other long-term medicines')};
const NOTES={emergency:TX('These must be quick to reach. Never lock them in a room that may be empty. Follow the person’s own emergency plan.'),attention:TX('Medicine is one kind of support. Many people with ADHD take none.'),mood:TX('Many people take these for a time and do well. Nobody should stop one suddenly without their doctor.'),older:TX('Older people often take several medicines at once.')};
const SIZES={small:3.4,normal:3.9,large:4.9};
let size=3.9;
const on=id=>find(id).checked,country=()=>find('country').value;
const COLS=[[LEFT,53],[LEFT+53,58],[LEFT+111,70]];
const FOOT='#55627a';
// The medicine cell: its name, then its brand names for the country chosen.
const nameOf=item=>country()==='states'&&item.states?item.states:item.name;
function nameLines(item){const list=[['**'+nameOf(item).replaceAll(' ',' ')+'**',0]],where=country();if(item.states&&where==='both')list.push([TX('In the US: {1}', item.states),0]);
if(where==='both'){if(item.canada&&item.canada===item.america)list.push([item.canada,0]);else{if(item.canada)list.push([TX('Canada: {1}', item.canada),0]);if(item.america)list.push([TX('US: {1}', item.america),0])}}else{const own=where==='canada'?item.canada:item.america;if(own)list.push([own,0])}if(list.length===1)list.push([TX('Sold under this name'),0]);return list}
const bolded=words=>words.startsWith('**')?words.slice(2,-2).split(' ').map(word=>'**'+word+'**').join(' '):words;
function cell(parts,atX,atY,wide){let here=atY,body='';parts.forEach(words=>{const part=flow(bolded(words),atX,here,wide,size,400,1.32);body+=part.body;here=part.end});return{body,end:here}}
function rowOf(item,top){const start=top+size*1.12,made=[cell(nameLines(item).map(line=>line[0]),COLS[0][0]+2,start,COLS[0][1]-4),cell([item.use],COLS[1][0]+2,start,COLS[1][1]-4),item.note?cell([item.note],COLS[2][0]+2,start,COLS[2][1]-4):{body:'',end:start}];return{body:made.map(part=>part.body).join(''),tall:Math.max(...made.map(part=>part.end))-start+size*.62}}
const heads=(page,top)=>{const tall=size*1.9;page.add(`<rect x="${LEFT}" y="${num(top)}" width="${WIDE}" height="${num(tall)}" fill="${PALE}"/>`+[TX('Medicine and brand names'),TX('Usually for'),TX('Good to know at school')].map((words,col)=>say(words,COLS[col][0]+2,top+size*1.28,fitSize(words,size,COLS[col][1]-4),700)).join('')+line(LEFT,top,RIGHT,top,.4)+line(LEFT,top+tall,RIGHT,top+tall,.4));return top+tall};
const LOW=264;
function listPages(groups){const pages=[],where={};let page=null,top=0;const begin=()=>{page=new Page('',{name:false});pages.push(page);top=20};
groups.forEach(key=>{const items=LIST.filter(item=>item.group===key),note=NOTES[key],first=rowOf(items[0],0).tall,noteTall=note?flow(note,LEFT,0,WIDE,size).rows*size*1.42+1.5:0;if(!page||top+15+noteTall+size*2+first+20>LOW)begin();
page.add(say(GROUPS[key],LEFT,top+6,6.4,700));top+=10;if(note){page.add(flow(note,LEFT,top+3,WIDE,size).body);top+=noteTall+1}top=heads(page,top);let from=top;const close=()=>{[LEFT,COLS[1][0],COLS[2][0],RIGHT].forEach(atX=>page.add(line(atX,from-size*1.9,atX,top,.3)))};
items.forEach(item=>{let row=rowOf(item,top);if(top+row.tall>LOW){close();begin();page.add(say(TX('{1}, continued', GROUPS[key]),LEFT,top+5,5.2,700));top=heads(page,top+8);from=top;row=rowOf(item,top)}page.add(row.body);top+=row.tall;page.add(line(LEFT,top,RIGHT,top,.25));where[item.name]=pages.length});close();top+=9});
return{pages,where}}
const PHONES={canada:[[TX('Canada, every province and territory except Quebec'),'1-844-764-7669',TX('It also spells 1-844-POISON-X.')],[TX('Quebec'),'1-800-463-5060',TX('Centre antipoison du Québec.')]],states:[[TX('United States, every state and territory'),'1-800-222-1222',TX('Poison Help line.')]]};
function firstPage(){const page=new Page(TX('Read this first'),{name:false});page.size=4.3;page.y=37;
page.text(TX('This list tells you what common medicines are usually for. Teachers, helpers and parents can use it to understand a word on a form, a label or a care plan.'));
page.head(TX('What this list cannot tell you'));page.dot(TX('**It cannot tell you what somebody has.** One medicine can have several uses. The same tablet may be for epilepsy, migraine or bipolar disorder.'));page.dot(TX('It does not show every medicine, every use or every side effect.'));page.dot(TX('It has no doses. It does not tell anybody to start, stop or change a medicine. For that, ask a pharmacist, a doctor or a nurse.'));
page.head(TX('Health details are private'));page.dot(TX('Share them only with the people who need them to keep the person safe, and only as the family or the person agreed.'));page.dot(TX('Never name a medicine or a condition in front of other students. Do not ask “Did you take your pill today?” about somebody’s behaviour.'));page.dot(TX('Give medicine only if it is your job, with written permission and the family’s directions, and by your school’s rules.'));
page.head(TX('Get help at once'));page.dot(TX('**Call 911** if a person cannot be woken, has a seizure that does not stop, or has trouble breathing.'));page.dot(TX('**Call a poison centre** if somebody may have taken the wrong medicine or too much, even when they look well. The call is free, at any hour. Keep the package beside you.'));
const list=country()==='both'?[...PHONES.canada,...PHONES.states]:PHONES[country()],tall=15;page.gap(1);let top=page.y-3;list.forEach(([place1,phone,more],index)=>{const atY=top+index*tall;page.add(box(LEFT,atY,WIDE,tall,index%2?'none':PALE,0)+say(place1,LEFT+4,atY+6,fitSize(place1,4.3,112,600),600)+say(more,LEFT+4,atY+11.6,3.8)+say(phone,RIGHT-4,atY+10,7.4,700,'end'))});page.y=top+list.length*tall+7;
page.text(TX('**A star (*)** after a brand name means that the name is no longer sold there, but people still use it. The medicine itself is still sold under other names.'),{size:3.9});page.text(TX('Brand names were checked in December 2026 with Health Canada’s drug database and the US Food and Drug Administration. Uses and notes were checked with MedlinePlus, from the US National Library of Medicine. Names change, so ask a pharmacist when you are not sure.'),{size:3.9});return page}
function indexPages(groups,where,shift){const entries=[],kind=country(),seen=new Set();LIST.filter(item=>groups.includes(item.group)).forEach(item=>{const add=(words,plain)=>{const key=words+'|'+item.name;if(!words||seen.has(key))return;seen.add(key);entries.push({words,plain,at:where[item.name]+shift,item})};if(kind!=='states'||!item.states)add(item.name,true);if(item.states&&kind!=='canada')add(item.states,true);const brands=[...(kind!=='states'?item.canada.split(','):[]),...(kind!=='canada'?item.america.split(','):[])].map(words=>words.trim().replace('*','')).filter(Boolean);brands.forEach(words=>add(words,false))});
entries.sort((one,two)=>one.words.localeCompare(two.words));const pages=[],own=size*.93,step=own*1.34,columns=3,wide=(WIDE-12)/columns,intro=flow(TX('The dark names are medicines. The light names are brands. The number is the page.'),LEFT,36,WIDE,size),high=36+intro.rows*size*1.42+4;let page=null,col=0,here=0,letter1='';const begin=()=>{page=new Page(TX('A to Z index'),{name:false});page.add(intro.body);pages.push(page);col=0;here=high};begin();
entries.forEach(entry=>{const initial=entry.words[0].toUpperCase(),fresh=initial!==letter1,rows=flow(entry.words,0,0,wide-9,own,entry.plain?600:400,1.3).rows;if(here+(fresh?step*1.6:0)+(rows-1)*own*1.3>LOW){col++;here=high;if(col===columns)begin()}const atX=LEFT+col*(wide+6);if(fresh){here+=here>high?step*.35:0;page.add(say(initial,atX,here,own*1.25,700));here+=step*1.1;letter1=initial}page.add(flow(entry.words,atX,here,wide-9,own,entry.plain?600:400,1.3).body+say(entry.at,atX+wide,here+(rows-1)*own*1.3,own,400,'end'));here+=step+(rows-1)*own*1.3});return pages}
function draw(){if(held10())return;size=SIZES[find('print-size').value];const groups=Object.keys(GROUPS).filter(key=>on('g-'+key)),pages=[];if(on('first'))pages.push(firstPage());const shift=pages.length,made=groups.length?listPages(groups):{pages:[],where:{}};if(on('lists'))pages.push(...made.pages);if(on('index')&&on('lists')&&groups.length)pages.push(...indexPages(groups,made.where,shift));
find('pages').innerHTML=pages.map((page,index)=>page.html(index+1)).join('');const count=LIST.filter(item=>groups.includes(item.group)).length;find('state').textContent=pages.length?TX('{1} medicines, {2} pages to print.', count, pages.length):TX('Choose at least one page and one group.')}
document.querySelectorAll('.controls input,.controls select').forEach(node=>node.addEventListener('input',draw));find('all').onclick=()=>{Object.keys(GROUPS).forEach(key=>find('g-'+key).checked=true);draw()};find('none').onclick=()=>{Object.keys(GROUPS).forEach(key=>find('g-'+key).checked=false);draw()};draw();document.fonts?.ready.then(draw);
return { draw: draw };
});
