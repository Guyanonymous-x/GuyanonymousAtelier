"""French and Spanish names for the map templates (v5.0 languages).

Usage: python -I make_mapnames.py <unpacked folder> <src/js folder>
Writes src/js/mapdata-names.js: MAP_NAMES = {fr: {English name: French}, es: {English name: Spanish}}, for the names that
mapdata.js and mapdata-water.js label. The app adds these to its translation tables, so a map label is translated
wherever it is drawn.
  Countries: Natural Earth 10m admin-0 name_fr and name_es (the folder make_hires.py uses has it).
  Canadian rivers and lakes: the official French names of the Atlas of Canada 1:1,000,000 (the nom field beside name).
  Provinces, states, capitals, large cities and the best-known lakes and rivers of the world: the table below (the usual
  French and Spanish exonyms; a name with none is left as it is).
  Other lakes and rivers: "Lake X" / "X Lake" / "X Reservoir" become "Lac X" / "Lago X", "Réservoir X" / "Embalse X".
"""
import sys, os, struct, json, re

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'make_hires.py'), encoding='utf-8').read()
exec(src[src.index('def read_dbf(path, only=None)'):src.index('ROOT, MAPJS')])
ROOT, JS = sys.argv[1], sys.argv[2]

def find(name):
    for d, _, fs in os.walk(ROOT):
        if name + '.dbf' in fs: return os.path.join(d, name + '.dbf')
    return None

def load_js(path):
    s = open(path, encoding='utf-8').read()
    i = s.index('{', s.index(' = '))
    return json.JSONDecoder().raw_decode(s[i:])[0]

# ---- the names the maps label ----
def load_layers(path):
    """The layers mapdata-water.js adds to MAPDATA (MAPDATA.cwr = {...}; ...)."""
    s, out = open(path, encoding='utf-8').read(), {}
    for m in re.finditer(r'MAPDATA\.(\w+) = ', s):
        out[m.group(1)] = json.JSONDecoder().raw_decode(s[m.end():])[0]
    return out
M = load_js(os.path.join(JS, 'mapdata.js'))
W = load_layers(os.path.join(JS, 'mapdata-water.js'))
countries, places, waters = set(), set(), set()
for k in ('w110', 'w50'):
    for f in M[k]['f']:
        countries.update(x for x in (f['p'].get('n'), f['p'].get('nl')) if x)
places.update(f['p']['n'] for f in M['a1']['f'])
places.update(c['n'] for c in M['caps'] + M['cities'])
for D in (M, W):
    for k in ('lakes', 'rivers', 'cwr', 'cwl'):
        if k in D: waters.update(f['p']['n'] for f in D[k]['f'] if f['p'].get('n'))

fr, es = {}, {}
def put(en, f, s):
    if f and f != en: fr.setdefault(en, f)
    if s and s != en: es.setdefault(en, s)

# ---- by hand: provinces, states, places, lakes and rivers with a French or Spanish name of their own ----
HAND = {
    # provinces and territories (official French names)
    'Nova Scotia': ('Nouvelle-Écosse', 'Nueva Escocia'), 'New Brunswick': ('Nouveau-Brunswick', 'Nuevo Brunswick'),
    'Québec': ('Québec', 'Quebec'), 'Prince Edward Island': ('Île-du-Prince-Édouard', 'Isla del Príncipe Eduardo'),
    'British Columbia': ('Colombie-Britannique', 'Columbia Británica'), 'Newfoundland and Labrador': ('Terre-Neuve-et-Labrador', 'Terranova y Labrador'),
    'Northwest Territories': ('Territoires du Nord-Ouest', 'Territorios del Noroeste'), 'Yukon': ('Yukon', 'Yukón'),
    # states
    'California': ('Californie', None), 'Georgia': ('Géorgie', None), 'Louisiana': ('Louisiane', 'Luisiana'),
    'New Mexico': ('Nouveau-Mexique', 'Nuevo México'), 'North Carolina': ('Caroline du Nord', 'Carolina del Norte'),
    'South Carolina': ('Caroline du Sud', 'Carolina del Sur'), 'North Dakota': ('Dakota du Nord', 'Dakota del Norte'),
    'South Dakota': ('Dakota du Sud', 'Dakota del Sur'), 'Pennsylvania': ('Pennsylvanie', 'Pensilvania'), 'Virginia': ('Virginie', None),
    'West Virginia': ('Virginie-Occidentale', 'Virginia Occidental'), 'Florida': ('Floride', None), 'Hawaii': ('Hawaï', 'Hawái'),
    'New York': (None, 'Nueva York'), 'New Jersey': (None, 'Nueva Jersey'), 'New Hampshire': (None, 'Nuevo Hampshire'),
    'District of Columbia': ('District de Columbia', 'Distrito de Columbia'), 'Missouri': (None, 'Misuri'), 'Mississippi': (None, 'Misisipi'),
    'Oregon': (None, 'Oregón'), 'Michigan': (None, 'Míchigan'),
    # capitals and cities
    'Vatican City': ('Cité du Vatican', 'Ciudad del Vaticano'), 'Luxembourg': (None, 'Luxemburgo'), 'Monaco': (None, 'Mónaco'),
    'Andorra': ('Andorre-la-Vieille', 'Andorra la Vieja'), 'Port-of-Spain': ("Port-d'Espagne", 'Puerto España'), 'Juba': ('Djouba', 'Yuba'),
    'Bern': ('Berne', 'Berna'), 'Djibouti': (None, 'Yibuti'), 'Skopje': (None, 'Skopie'), 'Port Louis': ('Port-Louis', None),
    'Saint George\'s': ('Saint-Georges', None), 'Tunis': (None, 'Túnez'), 'Abu Dhabi': ('Abou Dabi', 'Abu Dabi'), 'Ashgabat': ('Achgabat', 'Asjabad'),
    'Port-au-Prince': (None, 'Puerto Príncipe'), 'Dushanbe': ('Douchanbé', 'Dusambé'), 'Kathmandu': ('Katmandou', 'Katmandú'),
    'Panama City': ('Panama', 'Ciudad de Panamá'), 'Chișinău': ('Chisinau', 'Chisináu'), 'Mogadishu': ('Mogadiscio', 'Mogadiscio'),
    'Muscat': ('Mascate', 'Mascate'), 'Ulaanbaatar': ('Oulan-Bator', 'Ulán Bator'), 'Amman': (None, 'Amán'), 'Bishkek': ('Bichkek', 'Biskek'),
    "N'Djamena": ("N'Djaména", 'Yamena'), 'Guatemala City': ('Guatemala', 'Ciudad de Guatemala'), 'Beirut': ('Beyrouth', None),
    'Tbilisi': ('Tbilissi', 'Tiflis'), 'Nur-Sultan': ('Nour-Soultan', 'Nur-Sultán'), 'Belgrade': (None, 'Belgrado'), 'Yerevan': ('Erevan', 'Ereván'),
    'Baku': ('Bakou', 'Bakú'), 'Phnom Penh': (None, 'Nom Pen'), 'Sofia': (None, 'Sofía'), 'Thimphu': ('Thimphou', 'Timbu'),
    'Ouagadougou': (None, 'Uagadugú'), 'São Tomé': (None, 'Santo Tomé'), 'Valletta': ('La Valette', 'La Valeta'), 'Jerusalem': ('Jérusalem', 'Jerusalén'),
    'Nicosia': ('Nicosie', None), 'Hanoi': ('Hanoï', 'Hanói'), 'Sanaa': (None, 'Saná'), 'Bucharest': ('Bucarest', 'Bucarest'),
    'Damascus': ('Damas', 'Damasco'), 'Lisbon': ('Lisbonne', 'Lisboa'), 'Khartoum': (None, 'Jartum'), 'Warsaw': ('Varsovie', 'Varsovia'),
    'Pyongyang': (None, 'Pionyang'), 'Dublin': (None, 'Dublín'), 'Havana': ('La Havane', 'La Habana'), 'Prague': (None, 'Praga'),
    'Kuwait City': ('Koweït', 'Ciudad de Kuwait'), 'Santo Domingo': ('Saint-Domingue', None), 'Tripoli': (None, 'Trípoli'),
    'København': ('Copenhague', 'Copenhague'), 'Abidjan': (None, 'Abiyán'), 'Brasília': (None, 'Brasilia'), 'Brussels': ('Bruxelles', 'Bruselas'),
    'Dhaka': ('Dacca', 'Daca'), 'Algiers': ('Alger', 'Argel'), 'Yangon': ('Rangoun', 'Rangún'), 'Kyiv': (None, 'Kiev'), 'Tashkent': ('Tachkent', 'Taskent'),
    'Stockholm': (None, 'Estocolmo'), 'Johannesburg': (None, 'Johannesburgo'), 'Amsterdam': (None, 'Ámsterdam'), 'Seoul': ('Séoul', 'Seúl'),
    'Manila': ('Manille', None), 'Berlin': (None, 'Berlín'), 'New Delhi': (None, 'Nueva Delhi'), 'Athens': ('Athènes', 'Atenas'),
    'Baghdad': ('Bagdad', 'Bagdad'), 'Addis Ababa': ('Addis-Abeba', 'Adís Abeba'), 'Tehran': ('Téhéran', 'Teherán'), 'Kabul': ('Kaboul', None),
    'Vienna': ('Vienne', 'Viena'), 'Taipei': (None, 'Taipéi'), 'Washington,  D.C.': ('Washington', 'Washington D. C.'), 'London': ('Londres', 'Londres'),
    'Riyadh': ('Riyad', 'Riad'), 'Cape Town': ('Le Cap', 'Ciudad del Cabo'), 'Moscow': ('Moscou', 'Moscú'), 'Mexico City': ('Mexico', 'Ciudad de México'),
    'eSwatini': ('Eswatini', 'Esuatini'), 'Rome': (None, 'Roma'), 'Beijing': ('Pékin', 'Pekín'), 'Jakarta': (None, 'Yakarta'), 'Bogota': (None, 'Bogotá'), 'Cairo': ('Le Caire', 'El Cairo'),
    'Tokyo': (None, 'Tokio'), 'Paris': (None, 'París'), 'Singapore': ('Singapour', 'Singapur'), 'Philadelphia': ('Philadelphie', 'Filadelfia'),
    'New Orleans': ('La Nouvelle-Orléans', 'Nueva Orleans'), 'Montréal': (None, 'Montreal'), 'St. Louis': ('Saint-Louis', 'San Luis'),
    'St.-Jerome': ('Saint-Jérôme', 'Saint-Jérôme'), 'Saint-Georges': (None, None), 'Antananarivo': (None, None), 'Reykjavík': (None, None),
    # lakes and seas
    'Lake Superior': ('Lac Supérieur', 'Lago Superior'), 'Lake Erie': ('Lac Érié', None), 'Great Slave Lake': ('Grand lac des Esclaves', 'Gran Lago del Esclavo'),
    'Great Bear Lake': ("Grand lac de l'Ours", 'Gran Lago del Oso'), 'Lake Saint Clair': ('Lac Sainte-Claire', None), 'Lake of the Woods': ('Lac des Bois', 'Lago de los Bosques'),
    'Great Salt Lake': ('Grand Lac Salé', 'Gran Lago Salado'), 'Dead Sea': ('Mer Morte', 'Mar Muerto'), 'Lake Geneva': ('Lac Léman', 'Lago Lemán'),
    'Bodensee': ('Lac de Constance', 'Lago de Constanza'), 'Sea of Galilee': ('Lac de Tibériade', 'Mar de Galilea'), 'Lago Titicaca': ('Lac Titicaca', None),
    'Lago de Nicaragua': ('Lac Nicaragua', None), 'South Aral Sea': ("Mer d'Aral Sud", 'Mar de Aral Sur'), 'North Aral Sea': ("Mer d'Aral Nord", 'Mar de Aral Norte'),
    'Lago de Chapala': ('Lac de Chapala', None), 'Lago de Managua': ('Lac de Managua', None), 'Lago de Izabal': ("Lac d'Izabal", None),
    'Lake Ladoga': ('Lac Ladoga', 'Lago Ladoga'), 'Lake Onega': ('Lac Onega', 'Lago Onega'), 'Lake Baikal': ('Lac Baïkal', 'Lago Baikal'),
    'Lake Balkhash': ('Lac Balkhach', 'Lago Baljash'), 'Lake Tanganyika': ('Lac Tanganyika', 'Lago Tanganica'), 'Lake Peipus': ('Lac Peïpous', 'Lago Peipus'),
    # rivers
    'Amazonas': ('Amazone', None), 'Danube': (None, 'Danubio'), 'Donau': ('Danube', 'Danubio'), 'Dnipro': ('Dniepr', 'Dniéper'), 'Dnepre': ('Dniepr', 'Dniéper'),
    'Dniester': ('Dniestr', 'Dniéster'), 'Euphrates': ('Euphrate', 'Éufrates'), 'Al Furat': ('Euphrate', 'Éufrates'), 'Firat': ('Euphrate', 'Éufrates'),
    'Tigris': ('Tigre', None), 'Dicle': ('Tigre', 'Tigris'), 'Nile': ('Nil', 'Nilo'), 'Albert Nile': ('Nil Albert', 'Nilo Alberto'),
    'Victoria Nile': ('Nil Victoria', 'Nilo Victoria'), 'El Bahr el Abyad': ('Nil Blanc', 'Nilo Blanco'), 'El Bahr el Azraq': ('Nil Bleu', 'Nilo Azul'),
    'Abay': ('Nil Bleu', 'Nilo Azul'), 'Rhine': ('Rhin', 'Rin'), 'Rhein': ('Rhin', 'Rin'), 'Rhin': (None, 'Rin'), 'Rhône': (None, 'Ródano'),
    'Thames': ('Tamise', 'Támesis'), 'Seine': (None, 'Sena'), 'Loire': (None, 'Loira'), 'Garonne': (None, 'Garona'), 'Elbe': (None, 'Elba'),
    'Oder': (None, 'Óder'), 'Vistula': ('Vistule', 'Vístula'), 'Ural': ('Oural', None), 'Ganges': ('Gange', None), 'Indus': (None, 'Indo'),
    'Brahmaputra': ('Brahmapoutre', None), 'Yangtze': ('Yangzi Jiang', 'Yangtsé'), 'Chang Jiang': ('Yangzi Jiang', 'Yangtsé'),
    'Huang': ('Fleuve Jaune', 'Río Amarillo'), 'Mekong': ('Mékong', None), 'Irtysh': ('Irtych', 'Irtish'), 'Ertis': ('Irtych', 'Irtish'),
    'Yenisey': ('Ienisseï', 'Yeniséi'), 'Ob': (None, 'Obi'), 'Amur': ('Amour', None), 'Heilong Jiang': ('Amour', 'Amur'),
    'Syr Darya': ('Syr-Daria', 'Sir Daria'), 'Amu Darya': ('Amou-Daria', 'Amu Daria'), 'Saint Lawrence': ('Saint-Laurent', 'San Lorenzo'),
    'Rio Grande': (None, 'Río Bravo'), 'Ottawa': ('Outaouais', None), 'Zambezi': ('Zambèze', 'Zambeze'), 'Sénégal': (None, 'Senegal'),
    'Jordan': ('Jourdain', 'Jordán'), 'Tajo': ('Tage', None), 'Tejo': ('Tage', 'Tajo'), 'Duero': ('Douro', None), 'Ebro': ('Èbre', None),
    'Po': ('Pô', None), 'Orinoco': ('Orénoque', None), 'Severnaya Dvina': ('Dvina septentrionale', 'Dvina Septentrional'),
    'Suez Canal': ('Canal de Suez', 'Canal de Suez'), 'Panama Canal': ('Canal de Panama', 'Canal de Panamá'), 'Volga-Don Canal': ('Canal Volga-Don', 'Canal Volga-Don'),
    'Shatt al-Arab': ('Chatt-el-Arab', None), 'Salween': ('Salouen', 'Saluén'), 'Irrawaddy Delta': ("Delta de l'Irrawaddy", 'Delta del Irawadi'),
    'Ayeyarwady': ('Irrawaddy', 'Irawadi'), 'Damietta Branch': ('Branche de Damiette', 'Brazo de Damieta'), 'Rosetta Branch': ('Branche de Rosette', 'Brazo de Rosetta'),
    'North Saskatchewan': ('Saskatchewan Nord', 'Saskatchewan Norte'), 'South Saskatchewan': ('Saskatchewan Sud', 'Saskatchewan Sur'),
    'Ismailiya Canal': ("Canal d'Ismaïlia", 'Canal de Ismailia'), 'Saint John': ('Saint-Jean', 'San Juan'), 'St. Clair': ('Sainte-Claire', None),
    'Rainy': ('Rivière à la Pluie', None), 'Peace': ('Rivière de la Paix', None), 'Slave': ('Rivière des Esclaves', None),
}
for en, (f, s) in HAND.items():
    put(en, f, s)

# ---- countries: Natural Earth ----
p = find('ne_10m_admin_0_countries')
if p:
    for r in read_dbf(p, ('name', 'name_long', 'admin', 'name_en', 'brk_name', 'name_fr', 'name_es')):
        for k in ('name', 'name_long', 'admin', 'name_en', 'brk_name'):
            if r.get(k) in countries: put(r[k], r.get('name_fr'), r.get('name_es'))
else:
    print('ne_10m_admin_0_countries not found: country names left in English')

# ---- Canadian rivers and lakes: the Atlas of Canada's French names ----
for b in ('AC_1M_Rivers_dense', 'AC_1M_Rivers_sparse', 'AC_1M_Waterbodies'):
    p = find(b)
    if not p: print(b, 'not found'); continue
    for r in read_dbf(p, ('name', 'nom')):
        if r.get('name') and r.get('nom') and r['name'] in waters: put(r['name'], r['nom'], None)

# ---- the rest of the lakes: a rule ----
RULES = [
    (re.compile(r'^Lake (.+)$'), 'Lac {}', 'Lago {}'), (re.compile(r'^(.+) Lake$'), 'Lac {}', 'Lago {}'),
    (re.compile(r'^(.+) Lakes$'), 'Lacs {}', 'Lagos {}'), (re.compile(r'^(.+) Reservoir$'), 'Réservoir {}', 'Embalse {}'),
    (re.compile(r'^(.+) Res\.$'), 'Rés. {}', 'Emb. {}'), (re.compile(r'^(.+) River$'), 'Rivière {}', 'Río {}'),
]
for en in sorted(waters):
    for rx, f, s in RULES:
        m = rx.match(en)
        if m:
            put(en, f.format(m.group(1)), s.format(m.group(1)))
            break
# a French name from the Atlas stands for the Spanish too when the rule gave none (a name such as "Lac Saint-Jean")

out = os.path.join(JS, 'mapdata-names.js')
with open(out, 'w', encoding='utf-8', newline='\n') as fh:
    fh.write('    /* French and Spanish names for the map labels, made by tools/mapdata/make_mapnames.py. Countries: Natural Earth\n'
             '       (public domain). Canadian rivers and lakes: Atlas of Canada 1:1,000,000 (Natural Resources Canada, Open Government\n'
             '       Licence - Canada). Others: the usual exonyms, or "Lac X" / "Lago X". */\n')
    fh.write('    const MAP_NAMES = ' + json.dumps({'fr': dict(sorted(fr.items())), 'es': dict(sorted(es.items()))}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    fh.write('    I18N.addNames(MAP_NAMES, () => { const s = new Set(); const add = n => { if (n) s.add(n); };\n'
             '      Object.values(MAPDATA).forEach(L => { if (L && L.f) L.f.forEach(f => { add(f.p && f.p.n); add(f.p && f.p.nl); }); });\n'
             '      (MAPDATA.caps || []).concat(MAPDATA.cities || []).forEach(c => add(c.n)); return s; });\n')
print('wrote', out, len(fr), 'French and', len(es), 'Spanish names;', len(countries), 'countries,', len(places), 'places,', len(waters), 'waters')
