"""French and Spanish for the sheets of the big word posters (the words on the posters stay English): python tools/make-poster-strings.py
Run it after tools/make-posters.py: the titles hold the number of words. Writes src/i18n/parts/mod-wordposters.fr.json and .es.json."""
import io
import json
import os
import re

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
made = io.open(os.path.join(HERE, 'src', 'js', 'bigwords.js'), encoding='utf-8').read()
titles = list(json.loads(re.search(r'const BIGTITLES = (\{.*?\});\n', made).group(1)).values())
WORDS = {
    'Two posters for one overused word: many other ways to say it, from A to Z, and fifteen of them with a sentence. With pages that say what every word means. In colour, or black and white to colour in.':
        ('Deux affiches pour un mot anglais trop utilisé : beaucoup d’autres façons de le dire, de A à Z, et quinze d’entre elles avec une phrase. Avec des pages qui donnent le sens de chaque mot. En couleur, ou en noir et blanc à colorier. Les mots sont en anglais.',
         'Dos carteles para una palabra inglesa demasiado usada: muchas otras maneras de decirla, de la A a la Z, y quince de ellas con una frase. Con páginas que explican qué significa cada palabra. En color, o en blanco y negro para colorear. Las palabras están en inglés.'),
    'A poster with many overused words, each with ten better ones beside it, and pages that say what those words mean. In colour, or black and white to colour in.':
        ('Une affiche avec beaucoup de mots anglais trop utilisés, chacun avec dix mots plus précis, et des pages qui donnent le sens de ces mots. En couleur, ou en noir et blanc à colorier. Les mots sont en anglais.',
         'Un cartel con muchas palabras inglesas demasiado usadas, cada una con diez palabras mejores, y páginas que explican qué significan. En color, o en blanco y negro para colorear. Las palabras están en inglés.'),
    'A poster of everyday phrases. Each is said in eight other ways: four for friends and four that are more formal. In colour, or black and white to colour in.':
        ('Une affiche de phrases anglaises de tous les jours. Chacune est dite de huit autres façons : quatre entre amis et quatre plus polies. En couleur, ou en noir et blanc à colorier. Les phrases sont en anglais.',
         'Un cartel de frases inglesas de todos los días. Cada una se dice de otras ocho maneras: cuatro entre amigos y cuatro más formales. En color, o en blanco y negro para colorear. Las frases están en inglés.'),
    'A poster with a word for every letter from A to Z, each with a short meaning. In colour, or black and white to colour in.':
        ('Une affiche avec un mot anglais pour chaque lettre, de A à Z, et son sens en quelques mots. En couleur, ou en noir et blanc à colorier. Les mots sont en anglais.',
         'Un cartel con una palabra inglesa para cada letra, de la A a la Z, y su significado en pocas palabras. En color, o en blanco y negro para colorear. Las palabras están en inglés.'),
    'All the words, A to Z': ('Tous les mots, de A à Z', 'Todas las palabras, de la A a la Z'),
    'Fifteen words with a sentence': ('Quinze mots avec une phrase', 'Quince palabras con una frase'),
    'What the words mean': ('Ce que veulent dire les mots', 'Qué significan las palabras'),
    'Look': ('Apparence', 'Aspecto'),
    'In colour': ('En couleur', 'En color'),
    'Black and white, to colour in': ('En noir et blanc, à colorier', 'En blanco y negro, para colorear'),
    'Many ways to say one word': ('Beaucoup de façons de dire un mot', 'Muchas maneras de decir una palabra'),
    'Many overused words on one poster': ('Beaucoup de mots trop utilisés sur une affiche', 'Muchas palabras demasiado usadas en un cartel'),
    'Everyday phrases': ('Phrases de tous les jours', 'Frases de todos los días'),
    'Word lists from A to Z': ('Listes de mots de A à Z', 'Listas de palabras de la A a la Z'),
    'Posters: many ways to say one word': ('Affiches : beaucoup de façons de dire un mot', 'Carteles: muchas maneras de decir una palabra'),
    'Posters: many overused words together': ('Affiches : beaucoup de mots trop utilisés ensemble', 'Carteles: muchas palabras demasiado usadas juntas'),
    'Posters: everyday phrases': ('Affiches : phrases de tous les jours', 'Carteles: frases de todos los días'),
    'Posters: word lists from A to Z': ('Affiches : listes de mots de A à Z', 'Carteles: listas de palabras de la A a la Z'),
    'Tired Words, Fresh Words': ('Mots fatigués, mots frais (en anglais)', 'Palabras cansadas, palabras frescas (en inglés)'),
    'More Tired Words, More Fresh Words': ('D’autres mots fatigués, d’autres mots frais (en anglais)', 'Más palabras cansadas, más palabras frescas (en inglés)'),
    'Little Words That Work Too Hard': ('Les petits mots qui travaillent trop (en anglais)', 'Palabras pequeñas que trabajan demasiado (en inglés)'),
    'Say It Another Way: Meeting and Praise': ('Le dire autrement en anglais : se rencontrer et féliciter', 'Dilo de otra manera en inglés: conocerse y felicitar'),
    'Say It Another Way: Hello and Goodbye': ('Le dire autrement en anglais : bonjour et au revoir', 'Dilo de otra manera en inglés: hola y adiós'),
    'Say It Another Way: Thanks and Sorry': ('Le dire autrement en anglais : merci et pardon', 'Dilo de otra manera en inglés: gracias y perdón'),
    'Say It Another Way: Asking for Help': ('Le dire autrement en anglais : demander de l’aide', 'Dilo de otra manera en inglés: pedir ayuda'),
    'Say It Another Way: Agreeing and Disagreeing': ('Le dire autrement en anglais : être d’accord ou non', 'Dilo de otra manera en inglés: estar de acuerdo o no'),
    'Say It Another Way: Hard Moments': ('Le dire autrement en anglais : les moments difficiles', 'Dilo de otra manera en inglés: momentos difíciles'),
    'Kind Words to Tell Someone, A to Z': ('Mots gentils à dire à quelqu’un, de A à Z', 'Palabras amables para decirle a alguien, de la A a la Z'),
    'Feelings, A to Z': ('Les émotions, de A à Z', 'Los sentimientos, de la A a la Z'),
    'Action Words, A to Z': ('Mots d’action, de A à Z', 'Palabras de acción, de la A a la Z'),
    'People in a Story, A to Z': ('Personnages d’une histoire, de A à Z', 'Personajes de un cuento, de la A a la Z'),
    'Sound Words, A to Z': ('Mots de sons, de A à Z', 'Palabras de sonidos, de la A a la Z'),
    'Food Words, A to Z': ('Mots de la nourriture, de A à Z', 'Palabras de la comida, de la A a la Z'),
    'Weather Words, A to Z': ('Mots de la météo, de A à Z', 'Palabras del tiempo, de la A a la Z'),
    'Thinking Words, A to Z': ('Mots pour réfléchir, de A à Z', 'Palabras para pensar, de la A a la Z'),
    'Teamwork Words, A to Z': ('Mots du travail d’équipe, de A à Z', 'Palabras de equipo, de la A a la Z'),
}
WORDS.update({
    'A poster with words of this collection, large and colourful, and pages that say what they mean. Choose how many words, for which grades, and other words with another number. In colour, or black and white to colour in.':
        ('Une affiche avec des mots anglais de cette collection, en grand et en couleurs, et des pages qui donnent leur sens. Choisissez combien de mots, pour quelles années, et d’autres mots avec un autre numéro. En couleur, ou en noir et blanc à colorier.',
         'Un cartel con palabras inglesas de esta colección, grandes y de colores, y páginas que explican qué significan. Elija cuántas palabras, para qué grados, y otras palabras con otro número. En color, o en blanco y negro para colorear.'),
    'A poster with words of this collection, large and colourful, and pages that say what they mean. It is meant for home, not for the classroom. In colour, or black and white to colour in.':
        ('Une affiche avec des mots anglais de cette collection, en grand et en couleurs, et des pages qui donnent leur sens. Elle est faite pour la maison, pas pour la classe. En couleur, ou en noir et blanc à colorier.',
         'Un cartel con palabras inglesas de esta colección, grandes y de colores, y páginas que explican qué significan. Es para la casa, no para el salón de clases. En color, o en blanco y negro para colorear.'),
    'How many words': ('Nombre de mots', 'Cuántas palabras'),
    '20, very large': ('20, très grands', '20, muy grandes'),
    '40, large': ('40, grands', '40, grandes'),
    'All of them, small': ('Tous, en petit', 'Todas, pequeñas'),
    'Other words (another number)': ('D’autres mots (un autre numéro)', 'Otras palabras (otro número)'),
    'Posters of the word collections': ('Affiches des collections de mots', 'Carteles de las colecciones de palabras'),
    'The word collections': ('Les collections de mots', 'Las colecciones de palabras'),
    'Posters for home, not for the classroom': ('Affiches pour la maison, pas pour la classe', 'Carteles para la casa, no para el salón de clases'),
    '{1} (Poster)': ('{1} (affiche)', '{1} (cartel)'),
    'Posters: places': ('Affiches : lieux', 'Carteles: lugares'),
    'Posters: things and kinds': ('Affiches : choses et espèces', 'Carteles: cosas y clases'),
    'Posters: a writer’s toolbox': ('Affiches : la boîte à outils de l’écriture', 'Carteles: la caja de herramientas de quien escribe'),
    'Posters: word play and wonder': ('Affiches : jeux de mots et merveilles', 'Carteles: juegos de palabras y maravillas'),
    'Posters: lost and old words': ('Affiches : mots perdus et anciens', 'Carteles: palabras perdidas y antiguas'),
    'Posters: words from Greek and Latin': ('Affiches : mots venus du grec et du latin', 'Carteles: palabras del griego y del latín'),
    'Posters: subjects and ideas': ('Affiches : sujets et idées', 'Carteles: temas e ideas'),
    'Posters: Canada and winter': ('Affiches : le Canada et l’hiver', 'Carteles: Canadá y el invierno'),
    'Posters: patterns and drawing': ('Affiches : motifs et dessin', 'Carteles: patrones y dibujo'),
})
known = {'fr': {}, 'es': {}}
looks = re.search(r"const LOOKS = \{\n        '(.*?)\n      \};", io.open(os.path.join(HERE, 'src', 'js', 'mod-wordposters.js'), encoding='utf-8').read().split('for each word collection', 1)[1], re.S).group(0)
main = {lang: json.load(io.open(os.path.join(HERE, 'src', 'i18n', lang + '.json'), encoding='utf-8')) for lang in ('fr', 'es')}
collections = [title for name, title in re.findall(r'^\[\d+,"([^"]+)",("(?:[^"\\\\]|\\\\.)*")', io.open(os.path.join(HERE, 'src', 'js', 'wordbook.js'), encoding='utf-8').read(), re.M) if "'%s': [" % name in looks]
for spot, lang in enumerate(('fr', 'es')):
    for name in os.listdir(os.path.join(HERE, 'src', 'i18n', 'parts')):
        if name.endswith('.%s.json' % lang) and not name.startswith('mod-wordposters.'):
            known[lang].update(json.load(io.open(os.path.join(HERE, 'src', 'i18n', 'parts', name), encoding='utf-8')))
    rows = {key: both[spot] for key, both in WORDS.items() if key not in known[lang]}   # what is translated already stays as it is
    for title in titles:
        many, names = re.match(r'(\d+) Ways to Say (.*)$', title).groups()
        names = re.findall('“(.*?)”', names)
        rows[title] = ('%s façons de dire %s' % (many, ' ou '.join('« %s »' % one for one in names)) if lang == 'fr' else '%s maneras de decir %s' % (many, ' o '.join('“%s”' % one for one in names)))
    for title in [json.loads(one) for one in collections]:
        rows[title + ' (Poster)'] = known[lang].get(title, main[lang].get(title)) + (' (affiche)' if lang == 'fr' else ' (cartel)')
    text = '{\n' + ',\n'.join(' %s: %s' % (json.dumps(key, ensure_ascii=False), json.dumps(value, ensure_ascii=False)) for key, value in rows.items()) + '\n}\n'
    io.open(os.path.join(HERE, 'src', 'i18n', 'parts', 'mod-wordposters.%s.json' % lang), 'w', encoding='utf-8', newline='\n').write(text)
    print(lang, len(rows), 'strings;', 'already there:', [key[:30] for key in WORDS if key in known[lang]])
