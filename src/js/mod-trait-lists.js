    // V10: Character trait lists for young writers. Made by tools/models/convert.js from its working model: change the model or tools/models/models.js, then convert again.
    MODEL10.make(1018, 'trait-lists', 'Character trait lists for young writers', 'Teaching',
      'Word lists with short meanings, sorted by grade, and writing pages that put the words to work.',
      [Object.assign(pSel('list', 'Lists', 'both', [['both', 'Real people and superheroes'], ['real', 'Real people'], ['super', 'Superheroes']]), { rebuild: true }),
        pSel('grade', 'Grades', '2', [['1', 'Grades 1 to 3'], ['2', 'Grades 4 to 6'], ['3', 'Grades 7 to 9'], ['4', 'Grades 10 to 12']]),
        pSel('order', 'Order', 'group', [['group', 'In groups'], ['letter', 'A to Z']]),
        pBool('meanings', 'Show what each word means', true),
        pBool('words', 'Word lists', true),
        pBool('build', 'Build a character', true),
        pBool('show', 'Show the trait', true),
        Object.assign(pBool('hero', 'A hero with a weakness', true), { hides: true }),
        pBool('mix', 'Mix a character (story starters)', true),
        pBool('teacher', 'For the teacher', true),
        Object.assign(pBool('realPeople', 'With other people', true), { at: 'real-people', hides: true }),
        Object.assign(pBool('realWork', 'At work and at school', true), { at: 'real-work', hides: true }),
        Object.assign(pBool('realThink', 'How they think', true), { at: 'real-think', hides: true }),
        Object.assign(pBool('realFeelings', 'Feelings and courage', true), { at: 'real-feelings', hides: true }),
        Object.assign(pBool('realBody', 'Body, looks and senses', true), { at: 'real-body', hides: true }),
        Object.assign(pBool('realSkills', 'Skills and talents', true), { at: 'real-skills', hides: true }),
        Object.assign(pBool('realPlace', 'Place in the world', true), { at: 'real-place', hides: true }),
        Object.assign(pBool('realFlaws', 'Weaknesses', true), { at: 'real-flaws', hides: true }),
        Object.assign(pBool('superMove', 'Ways to move', true), { at: 'super-move', hides: true }),
        Object.assign(pBool('superSense', 'Super senses', true), { at: 'super-sense', hides: true }),
        Object.assign(pBool('superBody', 'Body powers', true), { at: 'super-body', hides: true }),
        Object.assign(pBool('superSurvive', 'Powers of survival', true), { at: 'super-survive', hides: true }),
        Object.assign(pBool('superMind', 'Mind powers', true), { at: 'super-mind', hides: true }),
        Object.assign(pBool('superMagic', 'Magic and energy', true), { at: 'super-magic', hides: true }),
        Object.assign(pBool('superHelp', 'Tools, helpers and secrets', true), { at: 'super-help', hides: true }),
        Object.assign(pBool('superFlaws', 'Hero weaknesses', true), { at: 'super-flaws', hides: true }),
        Object.assign(pNum('seed', 'Version (another number gives a new one)', 1, 1, 9999, 1), { seed: true })],
      { lang: 'en' },
      /* i18n-words: [] */
      // i18n-model-code
      '<div><div><div><label><select id="list"><option value="both"></option><option value="real"></option><option value="super"></option></select></label><label><select id="grade"><option value="1"></option><option value="2" selected></option><option value="3"></option><option value="4"></option></select></label></div><label><select id="order"><option value="group"></option><option value="letter"></option></select></label><label class="tick"><input type="checkbox" id="meanings" checked></label><fieldset><label class="tick"><input type="checkbox" id="words" checked></label><label class="tick"><input type="checkbox" id="build" checked></label><label class="tick"><input type="checkbox" id="show" checked></label><label class="tick" id="heroRow"><input type="checkbox" id="hero" checked></label><label class="tick"><input type="checkbox" id="mix" checked></label><label class="tick"><input type="checkbox" id="teacher" checked></label></fieldset></div><fieldset id="realRow"></fieldset><fieldset id="superRow"></fieldset></div><div></div></div>',
      function (K) {
'use strict'; const { PW, PH, LEFT, RIGHT, WIDE, MID, INK, GREY, PALE, find, num, pen, FACE, safe, wideOf, say, draw1, line, box, round, place, fitSize, lines, flow, Page, table, clock, chance, document, window, print, setTimeout, clearTimeout, addEventListener, held10, inLang, TX, locale10, short10, dots10 } = K;
// Shared drawing kit. All sizes are millimetres on a letter page.

// Text with **bold** words and {20} for a blank line 20 mm wide. A word such as ~10~ keeps its spaces.

// A table: widths are shares, rows are lists of words.

// A clock face with hands.

// Each line: word | meaning | grade levels (1 = Grades 1-3, 2 = 4-6, 3 = 7-9, 4 = 10-12) | words in the teacher's own list
const REAL={
people:['With other people',`kind|helps others and is gentle|12
friendly|likes to meet people|12
helpful|sees what needs doing and helps|12
caring|wants others to be all right|12
fair|treats everyone the right way|123
honest|tells the truth|1234
polite|says please and thank you|12
generous|likes to share|123
funny|makes people laugh|12
quiet|does not talk a lot|12
loyal|stays a good friend, even in hard times|1234
good with animals|animals trust this person|1234|Animal Empathy;Animal Friend
trusted|people tell this person their secrets|12|Honest Face
patient|can wait without getting upset|1234
cooperative|works well with others|23
respectful|shows others that they matter|23
persuasive|can get others to agree|234|Smooth Operator
charming|easy to like|234|Charisma
fits in anywhere|knows how to act in any group|234|Social Chameleon
at home in many cultures|learns the customs of new places|234|Cultural Adaptability;Cultural Familiarity
witty|quick with a clever joke|234|Rapier Wit
empathetic|understands how others feel|234|Empathy;Sensitive
considerate|thinks of others first|23
trustworthy|keeps promises and secrets|234|Honest Face
outgoing|enjoys being with people|23
reserved|keeps thoughts and feelings private|34
tactful|tells hard truths gently|34
diplomatic|helps people settle arguments|34
compassionate|feels others’ pain and wants to help|34
charismatic|draws people in and inspires them|34|Charisma
candid|says what is true, even when it is awkward|34
gracious|kind and polite, even under pressure|4
magnanimous|forgives easily and does not hold a grudge|4
altruistic|helps others and expects nothing back|4`],
work:['At work and at school',`hard-working|keeps trying until the job is done|12
neat|keeps things clean and in order|12
careful|looks twice and makes few mistakes|12
good at building|makes things that work|12
good leader|helps a group work together|12|Rank
responsible|does a job without being asked|123
organized|knows where everything is|234
focused|thinks about one thing at a time|234|Single-Minded
dependable|others can count on this person|23
determined|does not give up|1234|Indomitable
good at business|knows how to buy, sell and save|234|Business Acumen
well trained|learned from an expert|234|Trained By A Master
versatile|good at many different things|34|Versatile
ambitious|wants to do great things|234
practical|finds simple ways that work|23|Common Sense
punctual|always on time|23
diligent|works steadily and with care|34
resourceful|solves problems with whatever is there|234
meticulous|checks every small detail|34
persistent|keeps going when it is hard|34
efficient|wastes no time or effort|34
conscientious|wants to do every job properly|4
pragmatic|cares about what works, not what is perfect|4
indomitable|cannot be beaten or made to quit|4|Indomitable`],
think:['How they think',`smart|learns fast|12
curious|asks many questions|123
clever|finds good ideas quickly|12
creative|makes up new things|123
full of ideas|always thinks of something to try|1
sensible|makes safe, good choices|12|Common Sense
good memory|remembers almost everything|12|Eidetic Memory;Photographic Memory
photographic memory|remembers a page after one look|234|Eidetic Memory;Photographic Memory
quick with numbers|adds and multiplies in a flash|1234|Intuitive Mathematician;Lightning Calculator;Mathematical Ability
good at languages|learns to speak new languages easily|234|Language Talent
observant|notices small things|234
imaginative|pictures things that are not there|23
thoughtful|thinks before speaking|23
logical|works things out step by step|234
intuitive|often knows without being told|34|Intuition
pictures it first|sees each step in the mind before acting|34|Visualization
open-minded|listens to new ideas|234
wise|gives good advice|123
analytical|takes a problem apart to understand it|34
inquisitive|digs until the answer turns up|34
skeptical|wants proof before believing|34
perceptive|sees what others miss|34
shrewd|judges people and chances well|4
introspective|looks closely at own thoughts|4
idealistic|believes that the world can be better|34`],
feelings:['Feelings and courage',`brave|does scary things when it matters|12|Fearlessness
happy|smiles a lot|1
cheerful|in a good mood most of the time|12
calm|stays quiet inside when there is trouble|1234|Unfazeable
lucky|good things just happen|123|Luck;Serendipity
daring|likes a risk|23|Daredevil
fearless|is not afraid of anything|234|Fearlessness
hopeful|thinks that things will get better|123
proud|feels good about hard work|12
confident|believes “I can do this”|234
resilient|bounces back after a bad day|234|Recovery
sensitive|feels things deeply|234|Sensitive
optimistic|expects good things|23
strong faith|trusts deeply in a belief|34|True Faith
enthusiastic|full of energy about new things|23
passionate|cares very strongly about something|34
humble|does not brag|234
stoic|does not show pain or worry|4
unflappable|nothing upsets this person|34|Unfazeable
tenacious|holds on when others let go|4
serene|deeply peaceful|4`],
body:['Body, looks and senses',`strong|can lift heavy things|12|Fit
fast|runs like the wind|12
fit|can run and play for a long time|12|Fit;Very Fit
tall|can reach the top shelf|1
small|fits into tiny places|1
curly-haired|hair full of curls|1
bright-eyed|eyes that shine|12
well dressed|wears clothes that look good together|12|Fashion Sense;Appearance
bendy|can touch toes easily|1|Flexibility;Double-Jointed
flexible|bends and stretches easily|234|Flexibility;Double-Jointed
good balance|walks on a log without falling|1234|Perfect Balance
uses both hands|writes with the left or right hand|123|Ambidexterity
good with hands|nimble fingers that fix small things|1234|Arm DX;High Manual Dexterity
quick reflexes|catches a falling glass|234|Combat Reflexes
long breath|can swim far under water|123|Breath-Holding
deep sleeper|sleeps through a thunderstorm|123|Deep Sleeper
early riser|needs only a few hours of sleep|234|Less Sleep
sharp-eyed|spots things at the edge of sight|234|Peripheral Vision
tough|keeps going when it hurts|23|High Pain Threshold
athletic|good at many sports|234|Very Fit
stylish|has a special look|234|Fashion Sense
striking|you notice this person at once|34|Appearance
graceful|moves smoothly|234
freckled|small brown spots on the skin|12
weathered|skin marked by sun and wind|34
lanky|tall and thin, with long arms and legs|34
ambidextrous|equally skilled with both hands|34|Ambidexterity
dexterous|skilled with the hands|4|High Manual Dexterity
robust|strong and healthy|4
long-lived|still busy at 100 years old|34|Longevity`],
skills:['Skills and talents',`good singer|has a voice people love|12|Voice
musical|plays or sings well|123|Musical Ability
good at drawing|makes lovely pictures|12|Gifted Artist
good at sports|plays hard and plays fair|12
good gardener|makes plants grow|12|Green Thumb;Plant Empathy
good cook|makes food everyone likes|12
loves the outdoors|knows how to camp and find the way|123|Outdoorsman
good with computers|makes machines do what they should|12|High TL
artistic|sees and makes beautiful things|234|Gifted Artist
green thumb|can make any plant grow|234|Green Thumb;Plant Empathy
rich voice|people stop to listen|234|Voice
tech-wise|understands new machines at once|234|High TL
good at healing|cares well for people who are ill|1234|Healer
talented|has a natural gift for something|234|Talent
storyteller|makes people forget the time|1234
good mimic|can copy any voice|234|Mimicry
self-taught|learned without a teacher|34
eloquent|speaks beautifully|34
virtuoso|plays or performs at the highest level|4|Musical Ability`],
place:['Place in the world',`well known|many people know the name|123|Reputation
new in town|has just moved here|123
has good friends|there is always someone to call|12|Contacts;Contact Group
shop owner|runs a busy little shop|1234|Merchant Rank
in charge|other people follow this person’s orders|234|Administrative Rank;Rank
police officer|keeps people safe|123|Police Rank;Legal Enforcement Powers
in the army|a soldier or an officer|234|Military Rank
religious leader|leads people in prayer|234|Religious Rank;Clerical Investment
retired captain|still called “Captain”, long after the job ended|234|Courtesy Rank
knows many people|has someone to ask in every town|234|Contacts;Contact Group
owed a favour|once helped someone who has not forgotten|234|Favor
welcome everywhere|has a bed and a meal in many homes|234|Claim to Hospitality
rich|has plenty of money|12|Wealth
wealthy|owns more than most people|34|Wealth
has money coming in|does not need a job|34|Independent Income
trusted with secrets|is allowed to see secret papers|34|Security Clearance
respected|people listen when this person speaks|234|Social Regard;Status
job for life|cannot easily be fired|4|Tenure
diplomat|has special protection in another country|4|Legal Immunity
high standing|comes from an important family|34|Status
influential|can change what others think|4|Social Regard
infamous|well known for something bad|34|Reputation`],
flaws:['Weaknesses',`shy|finds it hard to talk to new people|12
messy|leaves things everywhere|12
forgetful|loses things and misses dates|123
bossy|tells everyone what to do|12
grumpy|often in a bad mood|12
clumsy|bumps into things|123
nosy|wants to know everyone’s business|12
stubborn|will not change plans|1234
impatient|hates to wait|123
afraid of the dark|sleeps with a light on|12
talks too much|cannot keep a secret|12
careless|works too fast and makes mistakes|23
jealous|wants what others have|234
boastful|brags about everything|23
overconfident|thinks nothing can go wrong|234
gullible|believes anything|23
secretive|hides things, even from friends|234
sore loser|cannot stand to lose|23
reckless|does not think about danger|34
impulsive|acts first and thinks later|34
indecisive|cannot make up their mind|34
arrogant|thinks they are better than others|34
pessimistic|expects the worst|34
perfectionist|is never happy with the work|34
vain|cares too much about looks|34
vindictive|always wants to get even|4
cynical|thinks that everyone is selfish|4
hypocritical|breaks their own rules|4
complacent|too comfortable to see the danger|4
aloof|cold and hard to know|4
naive|trusts too easily and expects no harm|34`]};
const SUPER={
move:['Ways to move',`flying|soars over the city|1234|Flight
super speed|runs faster than a train|1234|Enhanced Move
super jump|leaps over a house|1234|Super Jump
wall walking|walks up walls and across ceilings|1234|Clinging;Super Climbing
tree swinging|swings from branch to branch|12|Brachiator
walking on water|crosses a lake without a boat|1234|Walk on Liquid
walking on air|climbs steps that are not there|1234|Walk on Air
breathing underwater|lives in the sea like a fish|1234|Amphibious
landing safely|always lands on both feet|123|Catfall
digging fast|makes tunnels under the ground|123|Tunneling
moving over any ground|sand, ice and mud are no problem|234|Terrain Adaptation
slipping free|no rope or grip can hold on|234|Slippery
teleporting|disappears here and appears there|1234|Warp
walking through walls|passes through solid things|1234|Permeation
world jumping|steps into other worlds or times|234|Jumper
gravity proof|strong gravity or no gravity feels normal|234|Improved G-Tolerance;G-Experience
speeding up time|one second lasts a minute|234|Altered Time Rate
double action|does two things in the time of one|34|Extra Attack`],
sense:['Super senses',`super hearing|hears a whisper across town|1234|Acute Hearing;Parabolic Hearing
super sight|reads a sign from a mountain top|12|Acute Vision;Telescopic Vision
super smell|follows any trail by nose|1234|Acute Taste and Smell;Discriminatory Smell
super taste|can taste every part of a recipe|123|Acute Taste and Smell;Discriminatory Taste
super touch|reads a page by feeling the ink|234|Acute Touch;Sensitive Touch
eyes all around|sees in front and behind at once|1234|360 Degree Vision
seeing in the dark|night looks as bright as day|12|Dark Vision;Night Vision
night vision|sees with almost no light|34|Dark Vision;Night Vision
X-ray vision|sees through walls|1234|Penetrating Vision
seeing tiny things|sees a germ without a microscope|1234|Microscopic Vision
telescope eyes|zooms in on things far away|234|Acute Vision;Telescopic Vision
seeing heat|warm things glow|234|Infravision
seeing hidden colours|sees light that no one else can see|234|Hyperspectral Vision;Ultravision
seeing invisible things|nothing can hide|1234|See Invisible
danger sense|feels trouble before it comes|1234|Danger Sense
never lost|always knows the way|1234|Absolute Direction;3D Spatial Sense
perfect timing|knows the exact time without a clock|1234|Absolute Timing;Enhanced Time Sense
knowing the year|knows what time or age this is, even after time travel|34|Chronolocation
finding things|feels when gold, water or magic is near|1234|Detect
hearing low rumbles|hears an earthquake before it starts|234|Subsonic Hearing
hearing high squeaks|hears what bats say|1234|Ultrahearing
knowing every voice|can tell people apart by one breath|234|Discriminatory Hearing
feeling shakes|feels footsteps through the floor|234|Vibration Sense
radar sense|finds things in the dark, as a bat does|234|Scanning Sense
following many things|watches ten targets at once|34|Enhanced Tracking
shielded senses|bright light and loud noise do no harm|34|Protected Sense
underwater eyes|a clear eyelid keeps the water out|123|Nictitating Membrane`],
body:['Body powers',`super strength|lifts a bus|1234|Lifting ST;Striking ST
one mighty arm|a single arm as strong as a crane|234|Arm ST
stretching|arms as long as a street|1234|Stretching
growing giant|as tall as a building|1234|Growth;Gigantism
shrinking|as small as an ant|1234|Shrinking
turning invisible|no one can see the hero|1234|Invisibility
changing shape|turns into an animal or a thing|1234|Shapeshifting;Alternate Form
changing faces|can look like anyone|234|Elastic Skin
changing colour|blends in with any wall|1234|Chameleon
turning into a shadow|slides under doors, flat and dark|234|Shadow Form
ghost form|nothing can touch the hero|234|Insubstantiality
making copies|one hero becomes five|1234|Duplication
extra arms|can hold six things at once|1234|Extra Arms
extra legs|runs on four legs or eight|12|Extra Legs
two heads|one sleeps while the other watches|123|Extra Head
two voices|sings a duet alone, with an extra mouth|23|Extra Mouth
sharp claws|climbs and cuts like a cat|1234|Claws
sharp teeth|bites through steel|123|Teeth
spikes|a back like a porcupine’s|1234|Spines
strong tail or horns|one swing knocks down a door|1234|Striker
thick fur|warm in any blizzard|12|Fur
silent steps|makes no sound at all|1234|Silence
armour skin|nothing scratches it|1234|Damage Resistance
hard to hurt|falls off a roof and gets up again|1234|Injury Tolerance;Supernatural Durability
perfect block|stops every blow|234|Enhanced Defenses
super grip|a hug that no villain can escape|234|Constriction Attack
fast healing|a cut is gone in a minute|1234|Rapid Healing;Very Rapid Healing;Regeneration
growing back|a lost finger grows again, as a sea star’s arm does|34|Regrowth
hidden storage|carries things inside the body, like a robot|234|Payload
robot parts|some parts are machines|1234|Cybernetics
built-in tool|a light, a radio or a rope in one arm|234|Accessory`],
survive:['Powers of survival',`never sleepy|does not need to sleep|1234|Doesn't Sleep
never hungry|does not need food or water|123|Doesn't Eat or Drink
needing little|one meal lasts a week|234|Reduced Consumption
needing no air|does not have to breathe|234|Doesn't Breathe
living in space|needs no space suit|1234|Vacuum Support
living in the deep sea|the weight of the water does no harm|234|Pressure Support
waterproof body|nothing gets in|34|Sealed
clean air lungs|smoke and gas do no harm|234|Filter Lungs
safe from radiation|can work where no one else can go|34|Radiation Tolerance
no poison works|stays well, whatever happens|234|Resistant
not hot or cold|happy in fire or ice|1234|Temperature Tolerance
eating anything|even rocks and tin cans|12|Universal Digestion
slowing the heart|can sleep through a whole winter|234|Metabolism Control
never growing old|looks the same after 200 years|1234|Unaging
living for centuries|remembers when the city was a village|34|Extended Lifespan;Longevity
immortal|cannot die|34|Unkillable
extra chance|comes back when all seems lost|1234|Extra Life
never stays down|gets up again, every single time|234|Hard to Kill;Hard to Subdue`],
mind:['Mind powers',`reading minds|hears what others think|1234|Mind Reading
talking without words|sends thoughts to a friend|1234|Mindlink;Telecommunication
moving things by thinking|lifts a car without touching it|1234|Telekinesis
seeing the future|knows what will happen next|1234|Precognition
reading signs|finds clues about the future in small things|34|Oracle
seeing faraway places|watches a room in another city|234|Clairsentience
searching memories|finds what someone has forgotten|34|Mind Probe
controlling minds|makes others do things (is that ever right?)|34|Mind Control
trading bodies|wakes up as someone else|234|Possession
moving a puppet|controls a doll or a robot by thought|234|Puppet
mind shield|no one can read this hero’s thoughts|234|Mind Shield
touching the past|holds an old ring and sees who wore it|234|Psychometry
remembering old lives|knows things from long ago|34|Reawakened
family memory|remembers what great-grandparents saw|34|Racial Memory
two thoughts at once|does homework and fights crime|234|Compartmentalized Mind
computer brain|thinks and remembers like a computer|1234|Digital Mind
deep trance|sits so still that the mind can travel|34|Autotrance
talking with animals|asks a crow for directions|1234|Speak With Animals
talking with plants|trees tell what they saw|1234|Speak With Plants
talking underwater|chats clearly below the waves|12|Speak Underwater
talking with ghosts|hears those who lived before|234|Medium;Spirit Empathy;Channeling
feeling a friend’s trouble|knows at once when a friend is hurt|1234|Special Rapport
scary look|one look and the villain runs|1234|Terror
knowing time has changed|remembers how things were before|34|Temporal Inertia
knowing hidden secrets|sees the pattern that others miss|34|Illuminated`],
magic:['Magic and energy',`magic|casts spells|1234|Magery
magic proof|spells bounce off|234|Magic Resistance
making magic weaker|spells fade when this hero is near|34|Mana Damper
making magic stronger|a friend’s small spell becomes huge|34|Mana Enhancer
protected|something good watches over this hero|234|Blessed
borrowed power|a wise being lends some power|34|Power Investiture
energy blasts|shoots light, ice or lightning|1234|Innate Attack
hot and cold|makes a room freeze or warm up|1234|Temperature Control
healing others|one touch makes a hurt go away|1234|Healing
making fog|hides everyone in mist or darkness|234|Obscure
silly spells|makes villains sneeze, sleep or hiccup|12|Affliction
making traps|catches villains in webs, vines or ice|1234|Binding
power switch|turns off other people’s powers|234|Neutralize
blocking mind powers|no mind power works nearby|34|Psi Static
copying powers|borrows any skill for one hour|1234|Modular Abilities
surprise power|a different power every time|1234|Wild Talent
super luck|coins always land the right way|1234|Super Luck
super shout|a voice that shakes windows|1234|Penetrating Voice
copying sounds|sounds like a siren, a dog or a friend|123|Mimicry
secret sounds|speaks too high or too low for people to hear|234|Subsonic Speech;Ultrasonic Speech
pulling things from the air|needs a rope, finds a rope|234|Snatcher`],
help:['Tools, helpers and secrets',`gadgets|has a tool for every problem|1234|Gizmos
inventor|builds amazing machines|1234|Gadgeteer;Artificer
special tool|a cape, a ring or a hammer that is always there|1234|Signature Gear
secret identity|no one knows who the hero is|1234|Alternate Identity
sidekick or team|does not fight alone|1234|Allies
powerful helper|someone important sends help|234|Patrons
special move|a trick that everyone knows this hero by|1234|Shtick
mission|has one great goal|234|Higher Purpose
destiny|was born to do something great|234|Destiny
mysterious past|no one knows where the hero came from|234|Unusual Background
no records|there is no file, no photo and no name|34|Zeroed
friend of other worlds|feels at home among aliens|234|Xeno-Adaptability
master of the shield|can stop anything with it|234|Weapon Master`],
flaws:['Hero weaknesses',`gets tired fast|needs a nap after using the power|12
only works by day|the power fades at night|12
afraid of water|will not cross a river|12
sneezes at the wrong time|and gives the hiding place away|12
too loud|cannot sneak up on anyone|12
stops working when sad|the power needs a happy thought|123
one weak spot|villains look for it|1234
one-minute power|then it needs an hour to rest|1234
lost without the tool|no gadget, no power|1234
cannot lie|even to a villain|1234
hard to control|the power starts by itself|234
a special metal|weakens the hero when it is near|234
grows with anger|and becomes dangerous|34
everyone must believe|when people doubt, the power fades|234
too proud to ask for help|and that causes trouble|234
each use costs a memory|small ones first|34
cannot save everyone|and must choose|34
friends in danger|villains go after the people the hero loves|234
hears too much|crowds hurt|234
trusts the wrong person|every time|34
wants to be ordinary|and sometimes runs away from the job|34
harms what it protects|every rescue breaks something|4
the ends and the means|will break a rule to do good|4`]};
const parse=set=>Object.entries(set).flatMap(([group,[title,words]])=>words.split('\n').map(row=>{const [word,meaning,levels]=row.split('|');return{group,title,word,meaning,levels}}));
const REALS=parse(REAL),SUPERS=parse(SUPER);
const GRADES={1:{name:'Grades 1 to 3',size:5.5,rows:12},2:{name:'Grades 4 to 6',size:4.3,rows:10},3:{name:'Grades 7 to 9',size:4.05,rows:9},4:{name:'Grades 10 to 12',size:4.05,rows:9}};
const SHOW={1:{guess:[['Omar put his toys in a row and wiped the table.','neat'],['“Can I see? How does it work? What is inside?” asked Bea.','curious'],['Finn saved the last cookie for his sister.','generous, kind']],pairs:[['Sam was brave.','Sam’s knees shook, but he walked onto the stage.'],['Mia was shy.','Mia looked at her shoes when the new teacher said hello.'],['Leo was messy.','A sock hung from the lamp in Leo’s room.'],['Zap was super strong.','Zap held up the bus with one hand and waved with the other.']],tries:['Ravi was kind.','Dana was grumpy.','The hero was super fast.']},
2:{guess:[['Lucy read the note twice, looked over her shoulder, and pushed it deep into her pocket.','secretive'],['“Is it time yet? Is it time NOW?” Jo tapped the glass of the oven door.','impatient'],['Dad handed back the extra ten dollars. “You gave me too much change,” he said.','honest']],pairs:[['Nora was determined.','Nora fell off the skateboard nine times. She picked it up and tried again.'],['Max was boastful.','“I could win this race with my shoes tied together,” said Max.'],['Priya was generous.','Priya broke her granola bar in two and gave away the larger half.'],['Echo had super hearing.','Echo turned her head. Three streets away, someone had dropped a key.']],tries:['Tomas was clumsy.','Aisha was curious.','Uncle Ben was impatient.','The hero could see the future.']},
3:{guess:[['Nico put on the climbing rope, checked the knot, and then checked it again.','careful, meticulous'],['“You could not have known,” said Imani. She sat down beside him and stayed.','compassionate, empathetic'],['Theo had already bought the drum set when he remembered that he had no money for rent.','impulsive']],pairs:[['Jordan was loyal.','When the others laughed at Sam’s speech, Jordan stood up and clapped.'],['Mr. Vale was arrogant.','Mr. Vale answered before she finished her question. “Next,” he said.'],['Kit was skeptical.','Kit turned the “ancient” coin over and scratched it with a thumbnail. Silver paint came off.'],['Hush could read minds.','“I’m fine,” said her brother. Hush put down her fork. He had not been fine for weeks.']],tries:['Rosa was impulsive.','The coach was calm in a crisis.','Dev was jealous of his cousin.','The hero’s power was hard to control.']},
4:{guess:[['He read the waiter’s name tag and used the name all evening.','gracious, considerate'],['“I never said it was your fault,” she told him, for the third time that morning.','passive-aggressive, manipulative'],['When the alarm rang, Ms. Osei finished her sentence, closed the lid of the piano, and led them out.','unflappable, calm']],pairs:[['She was meticulous.','She lined up the pencils, checked the clock against her phone, and only then opened the letter.'],['He was cynical.','“A donation,” he said, reading the plaque. “I wonder what they needed us to forget.”'],['Amara was gracious.','Amara shook the winner’s hand first, and she asked about his family.'],['Each use of the power cost her a memory.','She set the train gently back on the rails. Then she looked at the boy who was calling her Mom.']],tries:['The mayor was hypocritical.','Her grandfather was stoic.','The twins were competitive.','The hero was tired of being needed.']}};
const SHOWWAYS={1:['what they do','what they say','how they look'],2:['what they do','what they say','what they think','how others act near them'],3:['actions','dialogue','thoughts','how others react','choices under pressure'],4:['actions','dialogue','thoughts','how others react','choices under pressure','what they notice first']};
const sorted=list=>[...list].sort((one,two)=>one.word.toLowerCase().localeCompare(two.word.toLowerCase()));
let seed=1;
// Words in two columns. A heading always stays with the word below it, and the last page is balanced.
function listPages(title,list,set){let best=null;for(const shrink of [1,.98,.96,.94,.92,.9]){const pages=listAt(title,list,set,GRADES[set.grade].size*shrink);if(!best||pages.length<best.length)best=pages;if(shrink===1&&(!pages.length||pages.at(-1).y>105))break}return best}
function listAt(title,list,set,size){const lead=1.32,gapX=9,wide=(WIDE-gapX)/2,top=43,most=262-top,blocks=[],groups=set.order==='group'?[...new Set(list.map(item=>item.title))].map(name=>[name,sorted(list.filter(item=>item.title===name))]):[...new Set(sorted(list).map(item=>item.word[0].toUpperCase()))].map(letter=>[letter,sorted(list).filter(item=>item.word[0].toUpperCase()===letter)]);
groups.forEach(([name,words])=>{if(!words.length)return;blocks.push({head:name,tall:size*2.35});words.forEach(item=>{const words2=set.meanings?`**${item.word}:** ${item.meaning}`:item.word,part=flow(words2,0,0,wide-2,size,400,lead);blocks.push({words:words2,tall:part.rows*size*lead+size*(set.meanings?.38:.3)})})});
const fill=(from,limit)=>{let used=0,at=from;while(at<blocks.length){const block=blocks[at],lead2=used===0&&block.head?block.tall*.72:block.tall,need=block.head&&blocks[at+1]?lead2+blocks[at+1].tall:lead2;if(used+need>limit)break;used+=lead2;at++}return at};
const pages=[];let at=0;while(at<blocks.length){let limit=most;const first=fill(at,most),second=fill(first,most);if(second>=blocks.length)for(limit=20;limit<most;limit+=1)if(fill(fill(at,limit),limit)>=blocks.length)break;const page=new Page(title+(pages.length?', continued':''),{name:false});page.add(say(GRADES[set.grade].name,RIGHT,15,4,400,'end','#55627a'));if(!pages.length)page.add(say(set.intro,LEFT,35,4.2,400,'start','#55627a'));
for(let col=0;col<2;col++){const end=fill(at,limit),left=LEFT+col*(wide+gapX);let atY=top;for(;at<end;at++){const block=blocks[at];if(block.head){const start=atY===top;page.add(say(block.head,left,atY+(start?0:block.tall*.28)+size*.62,size*1.22,700));atY+=start?block.tall*.72:block.tall;page.add(line(left,atY-size*.5,left+wide,atY-size*.5,.3,GREY))}else{page.add(flow(block.words,left+1,atY+size*.8,wide-2,size,400,lead).body);atY+=block.tall}}page.y=col?Math.max(page.y,atY):atY}pages.push(page)}return pages}
const field=(page,label,left,wide,hint='')=>{page.add(say(label,left,page.y,page.size,600)+line(left+wideOf(label,page.size,600)+2,page.y+1,left+wide,page.y+1,.35)+(hint?say(hint,left,page.y+5,3.6,400,'start','#55627a'):''))};
const rowsBox=(page,label,tall,step,hint='',after=7)=>{const top=page.y-4;page.add(box(page.left,top,page.right-page.left,tall)+say(label,page.left+3,top+6.4,4.6,700)+(hint?say(hint,page.left+3+wideOf(label,4.6,700)+3,top+6.4,3.7,400,'start','#55627a'):''));for(let atY=top+7.6+step;atY<top+tall-2;atY+=step)page.add(line(page.left+3,atY,page.right-3,atY,.22,GREY));page.y=top+tall+4+after};
function buildPage(set){const young=set.grade===1,old=set.grade>2,step=GRADES[set.grade].rows,page=new Page('Build a character',{size:young?5.5:4.8});page.text(young?'Use good things **and** hard things. Real people have both.':'Choose traits from the list. Give your character strengths **and** at least one weakness. That makes a character feel real.');page.gap(2);const top=page.y;const high=young?78:71;page.add(box(LEFT,top-4,62,high)+say('Draw your character.',LEFT+31,top+high-9,4,400,'middle','#55627a'));page.left=LEFT+68;page.y=top+2;field(page,'Name',page.left,113);page.gap(young?15:12.4);field(page,'Age',page.left,46);field(page,'Lives in',page.left+50,63);page.gap(young?15:12.4);if(young){field(page,'Likes',page.left,113);page.gap(15);field(page,'Is afraid of',page.left,113);page.gap(15);field(page,'Wants',page.left,113)}else{field(page,'Family and friends',page.left,113);page.gap(12.4);field(page,'Wants most of all',page.left,113);page.gap(12.4);field(page,'Fears most of all',page.left,113);page.gap(12.4);field(page,old?'Hides from others':'Has a secret',page.left,113)}
page.left=LEFT;page.y=top+high+3;page.gap(1.5).head(young?'Three good traits':'Strengths');page.gap(1);const cells=young?Array(3).fill(['','']):Array(3).fill(['','','']);table(page,young?['Trait','How will I show it?']:['Trait','What will this character do or say?','Who notices?'],cells,young?[1,2.4]:[1,2.4,1],young?14:10.4,4.6);page.head(young?'One hard thing':'Weaknesses').gap(1);table(page,young?['Trait','What trouble does it make?']:['Trait','What trouble does it cause?','How could it change?'],Array(young?1:2).fill(cells[0]),young?[1,2.4]:[1,1.8,1.6],young?14:10.4,4.6);
const label=young?'Write about your character.':old?'Write a short scene. Show one strength and one weakness, but do not name them.':'Introduce your character. Do not use the trait words. Show them.';page.text(label,{after:1});page.rows(Math.max(1,Math.floor((264-page.y)/step)),step);page.y=Math.min(page.y,266);return page}
function showPages(set){const data=SHOW[set.grade],young=set.grade===1,pages=[];let page=new Page('Show the trait',{size:young?5.5:4.8});page.text(young?'You can **tell** a trait. You can also **show** it. Showing makes a picture in the reader’s head.':'**Telling** names the trait. **Showing** gives the reader clues, so they can work it out. Good writers do both, but the scenes people remember are shown.').gap(1);
for(const [tell,show] of data.pairs){const size=young?5.5:4.7,high=size*1.42,left=flow(tell,0,0,48,size),right=flow(show,0,0,WIDE-68,size),tall=Math.max(left.rows,right.rows)*high+(young?7.4:7),top=page.y-4;page.add(`<rect x="${LEFT}" y="${top}" width="56" height="${tall}" rx="2" fill="${PALE}" stroke="${INK}" stroke-width=".4"/>`+box(LEFT+62,top,WIDE-62,tall)+arrow1(LEFT+57,top+tall/2,LEFT+61,top+tall/2)+flow(tell,LEFT+4,top+7.8,48,size).body+flow(show,LEFT+66,top+7.8,WIDE-68,size).body);page.y=top+tall+7}
page.gap(2).head('Ways to show a trait');const ways=SHOWWAYS[set.grade];ways.forEach((way,index)=>{const col=index%(young?3:2),row=Math.floor(index/(young?3:2)),step=WIDE/(young?3:2);page.add(`<circle cx="${LEFT+col*step+2}" cy="${page.y+row*7.4-1.6}" r=".8" fill="${INK}"/>`+say(way,LEFT+col*step+6,page.y+row*7.4,page.size))});page.y+=Math.ceil(ways.length/(young?3:2))*7.4+2;
page.head('Be a detective').text(young?'Which trait does each one show? Write the word. Underline the clue.':'Name a trait that fits. Underline the words that gave you the clue. More than one answer can be right.').gap(1);data.guess.forEach(([words],index)=>{const part=flow(words,LEFT+8,page.y,WIDE-62,page.size);page.add(say(index+1+'.',LEFT,page.y,page.size,600)+part.body+line(RIGHT-46,part.end-5.9,RIGHT,part.end-5.9,.35));page.y=part.end+(young?11:5)});pages.push(page);
page=new Page('Show the trait: your turn',{size:young?5.5:4.8});page.text(young?'Show it. Do not use the trait word.':'Rewrite each one. Show the trait, and do not use the word itself. Try a different way each time.').gap(1);const step=young?12:10,own=young?'Pick your own trait: {60}':'Choose a trait from the list: {60}  Show it in a short scene.',asks=[...data.tries,own],lastRows=young?3:4,room=(258-page.y-lastRows*step)/data.tries.length-14,fits=Math.max(1,Math.floor(room/step)+1);asks.forEach((words,index)=>{page.ask(index+1,words,{after:.6});const many=index===asks.length-1?Math.max(2,Math.floor((264-page.y)/step)):fits;page.rows(many,step);page.gap(-1)});page.y=Math.min(page.y,266);pages.push(page);return pages}
const arrow1=(fromX,fromY,toX,toY)=>draw1(`M${fromX} ${fromY}L${toX} ${toY}M${toX-1.8} ${toY-1.5}L${toX} ${toY}L${toX-1.8} ${toY+1.5}`,.5);
// A plain figure for drawing a costume on.
function figure(midX,low,tall){const parts=[['M0-93.5V-92',12.5],['M0-86V-80',4.6],['M-9.5-78H9.5',7],['M-6-76L-4-56M6-76L4-56M0-78V-54',11],['M-11-78L-22-65L-10.5-54',5],['M11-78L22-65L10.5-54',5],['M-4.6-54L-9-28L-11-5M4.6-54L9-28L11-5',8],['M-11.5-3H-16M11.5-3H16',5.4]],outline=parts.map(([path,wide])=>`<path d="${path}" fill="none" stroke="#8a96a8" stroke-width="${wide+1.1}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),filling=parts.map(([path,wide])=>`<path d="${path}" fill="none" stroke="#fff" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');return place(midX,low,outline+filling,tall/100)}
function heroPage(set){const young=set.grade===1,step=GRADES[set.grade].rows,page=new Page('A hero with a weakness',{size:young?5.5:4.8});page.text(young?'A hero who can do **everything** has no story. Give your hero one power and one weakness.':'If nothing can stop the hero, the story is over on page one. The best heroes have limits. Plan yours here.').gap(2);const top=page.y;page.add(box(LEFT,top-4,66,112)+figure(LEFT+33,top+97,92)+say('Draw the costume.',LEFT+33,top+104,4,400,'middle','#55627a'));page.left=LEFT+72;page.y=top+2;field(page,'Hero name',page.left,109);page.gap(12.5);field(page,young?'Real name':'Secret identity',page.left,109);page.gap(10);rowsBox(page,'Power',28,8.6,young?'What can your hero do?':'One or two are enough.',2.6);rowsBox(page,young?'Weakness':'Limits',28,8.6,young?'What stops the power?':'When does it not work? What does it cost?',2.6);rowsBox(page,young?'Good trait':'Real traits',28,8.6,young?'What is your hero like?':'Who is this person without the power?',2.6);page.left=LEFT;page.y=top+119;
if(young){page.head('Tell the story');for(const words of ['Who needs help?','What goes wrong because of the weakness?','How does your hero fix it **without** the power?']){page.text(words,{after:0});page.rows(1,step);page.gap(-1)}if(page.y<250)page.rows(Math.max(1,Math.floor((266-page.y)/step)),step)}
else{rowsBox(page,'Weakness',34,step,'What can a villain use against the hero?');const talk=[['How does the villain find out about the weakness?',1],['How does the hero win anyway, using a real trait and not the power?',2]];talk.forEach(([words,many])=>{page.text(words,{after:0});page.rows(many,step);page.gap(-1)});const rest=Math.floor((266-page.y)/step);if(rest>0&&page.y<254){page.text('First line of the story:',{after:0});page.rows(Math.max(1,Math.floor((266-page.y)/step)),step)}}page.y=Math.min(page.y,266);return page}
const PEOPLE={1:['a baker','a bus driver','a twin','a new student','a farmer','a grandpa','a pirate','a dentist','a goalie','a queen','a clown','a zookeeper'],2:['a lighthouse keeper','a school janitor','a goalie','a young inventor','a train driver','a lost explorer','a baker','a vet','a chess champion','a stage magician','a beekeeper','an astronaut'],3:['a night-shift nurse','a retired spy','a street musician','a mapmaker','a rookie reporter','a ferry captain','an apprentice chef','a judge','a lifeguard','a game designer','a clock repairer','an exchange student'],4:['a disgraced surgeon','a translator','a small-town mayor','a piano tuner','a border guard','a retired champion','a ghostwriter','a forest ranger','a debt collector','a museum guard','a wedding planner','a whistle-blower']};
function mixPage(set){const luck=chance(seed*7+set.grade),young=set.grade===1,many=young?6:8,at=list=>list.filter(item=>item.levels.includes(set.grade)),good=luck.some(at(REALS).filter(item=>!['flaws','place'].includes(item.group)),many),bad=luck.some(at(REALS).filter(item=>item.group==='flaws'),many),power=luck.some(at(SUPERS).filter(item=>item.group!=='flaws'),many),limit=luck.some(at(SUPERS).filter(item=>item.group==='flaws'),many),who=luck.some(PEOPLE[set.grade],many),page=new Page('Mix a character',{size:young?5.5:4.8});page.text(young?'Pick a row. Write a story about that person.':'Stuck? Pick a row, or choose a different number in each column. Then write the first paragraph.').gap(1);
const showHero=set.list!=='real',heads=showHero?['','Who?','Strength','Weakness','Power','Limit of the power']:['','Who?','Strength','Weakness'],rowsOf=Array.from({length:many},(_,index)=>[String(index+1),who[index],good[index].word,bad[index].word,...(showHero?[power[index].word,limit[index].word]:[])]),shares=showHero?[.35,1.35,1.3,1.2,1.35,1.6]:[.25,1.6,1.4,1.4],size=young?4.8:4.2,tops=[page.y-4],lefts=[LEFT],total=shares.reduce((sum,share)=>sum+share,0);shares.forEach(share=>lefts.push(lefts.at(-1)+WIDE*share/total));page.add(`<rect x="${LEFT}" y="${tops[0]}" width="${WIDE}" height="9" fill="${PALE}"/>`);heads.forEach((words,col)=>page.add(say(words,lefts[col]+2,tops[0]+6,fitSize(words||'1',size,lefts[col+1]-lefts[col]-3.4),700)));let atY=tops[0]+9;tops.push(atY);rowsOf.forEach(row=>{const parts=row.map((words,col)=>flow(words,lefts[col]+2,0,lefts[col+1]-lefts[col]-3.4,size,col?400:700,1.25)),tall=Math.max(young?16:12.4,Math.max(...parts.map(part=>part.rows))*size*1.25+4.6);row.forEach((words,col)=>{const rows=parts[col].rows,start=atY+tall/2-(rows-1)*size*.625+size*.35;page.add(flow(words,lefts[col]+2,start,lefts[col+1]-lefts[col]-3.4,size,col?400:700,1.25).body)});atY+=tall;tops.push(atY)});tops.forEach(spot=>page.add(line(LEFT,spot,RIGHT,spot,.35)));lefts.forEach(spot=>page.add(line(spot,tops[0],spot,atY,.35)));page.y=atY+9;
page.text(young?'My row: {16}   My story:':'My row, or my own mix: {110}').gap(-1);page.rows(Math.max(1,Math.floor((268-page.y)/GRADES[set.grade].rows)),GRADES[set.grade].rows);page.y=Math.min(page.y,266);return page}
function teacherPage(set){const page=new Page('For the teacher',{name:false}),data=SHOW[set.grade];page.head('Be a detective: possible answers').text(data.guess.map(([,answer],index)=>`**${index+1}.**~${answer}`).join(';  ')+'. Accept any trait that a student can support with a clue from the sentence.');page.head('Ways to use the lists').dot('Post the word list in the writing area, or give each student a copy for a writing folder.').dot('Read a story aloud. Stop and ask: “Which trait did that show? How do you know?”').dot('Have students choose one strength, one weakness and one thing that nobody would expect.').dot('A trait is not the whole person. Remind students that people can change, and that is often the story.').dot('For heroes, ask first: “What can this hero **not** do?”');page.head('About the grade levels').text('Each grade band has its own list. Some words appear in more than one band. Older bands leave out the easiest words and add harder ones, such as “meticulous” or “magnanimous”. The four choices are Grades 1 to 3, 4 to 6, 7 to 9 and 10 to 12, so you can print an easier or a harder list for a student who needs it.');page.head('A note on looks').text('The list has only a few words about looks. When students describe characters, ask for details that tell the reader something, and avoid jokes about bodies.');return page}
function draw(){if(held10())return;const on=id=>find(id).checked,set={list:find('list').value,grade:+find('grade').value,order:find('order').value,meanings:on('meanings')},pages=[],level=String(set.grade);
const chosen=(words,prefix)=>words.filter(item=>item.levels.includes(level)&&find(prefix+item.group).checked);if(on('words')){if(set.list!=='super')pages.push(...listPages('Traits of real people',chosen(REALS,'real-'),{...set,intro:'Words for what a person is like. Most people are a mix of many traits.'}));if(set.list!=='real')pages.push(...listPages('Superhero powers and traits',chosen(SUPERS,'super-'),{...set,intro:'Ideas for heroes, villains and creatures. Pick one or two, not ten.'}))}
if(on('build'))pages.push(buildPage(set));if(on('show'))pages.push(...showPages(set));if(on('hero')&&set.list!=='real')pages.push(heroPage(set));if(on('mix'))pages.push(mixPage(set));find('realRow').hidden=set.list==='super';find('superRow').hidden=set.list==='real';find('heroRow').hidden=set.list==='real';if(on('teacher'))pages.push(teacherPage(set));window.ends=pages.map(page=>Math.round(page.y));find('pages').innerHTML=pages.map((page,index)=>page.html(index+1)).join('');find('state').textContent=`${pages.length} ${pages.length===1?'page':'pages'} to print.`}
const ticks=(holder,set,prefix)=>find(holder).insertAdjacentHTML('beforeend',Object.entries(set).map(([group,[title]])=>`<label class="tick"><input type="checkbox" id="${prefix}${group}" checked>${title}</label>`).join(''));ticks('realRow',REAL,'real-');ticks('superRow',SUPER,'super-');
document.querySelectorAll('.controls input,.controls select').forEach(node=>node.addEventListener('input',draw));draw();
return { draw: draw, seed: v => { seed = v; } };
});
