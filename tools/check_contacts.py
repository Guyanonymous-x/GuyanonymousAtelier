# Checks the web addresses in the app and its opening pages, and lists the phone and text numbers.
# Usage: python tools/check_contacts.py        (needs the internet; run it before each release)
# Each address is opened. A phone or text number counts as checked when it stands on one of the pages named in NUMBER_PAGES.
import glob, os, re, subprocess, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOT_PAGES = ('P.net', 'w3.org', 'purl.org', 'daisy.org/ns', 'inkscape.org/namespaces', 'one.net', 'sport.net')     # names of file formats, not pages to visit
NUMBER_PAGES = ['https://translifeline.org/hotline/', 'https://www.youthline.ca/helpline/peer-support-helpline/', 'https://interligne.co/services-aide/', 'https://www.teljeunes.com/en', 'https://suicide.ca/', 'https://988lifeline.org/get-help/what-to-expect/', 'https://www.thetrevorproject.org/get-help/', 'https://www.thetrevorproject.mx/', 'https://childhelphotline.org/', 'https://www.crisistextline.org/', 'https://strongheartshelpline.org/get-help', 'https://www.childline.org.uk/get-support/contacting-childline/', 'https://giveusashout.org/get-help/how-shout-works/', 'https://switchboard.lgbt/contact-us', 'https://mermaidsuk.org.uk/support-line/',
                'https://poisoncenters.org/', 'https://infopoison.ca/', 'https://www2.gov.bc.ca/gov/content/safety/public-safety/protecting-children/reporting-child-abuse', 'https://www.hopeforwellness.ca/', 'https://nedic.ca/', 'https://anad.org/get-support/eating-disorders-helpline/', 'https://kidshelpphone.ca/need-help-now-text-us/', 'https://jeunessejecoute.ca/', 'https://www.childhelphotline.org/', 'https://www.loveisrespect.org/', 'https://www.crisistextline.org/', 'https://www.crisistextline.org/es/', 'https://www.childline.org.uk/', 'https://rapecrisis.org.uk/',
                'https://988.ca/', 'https://www.poison.org/battery', 'https://www.ourcommons.ca/en/contact-us', 'https://www.house.gov/', 'https://www.equifax.ca/personal/contact-us/',
                'https://www.missingkids.org/gethelpnow/cybertipline', 'https://www.aarp.org/money/scams-fraud/helpline/', 'https://www.caa.ca/',
                'https://www.elections.ca/content.aspx?section=cont&document=index&lang=e', 'https://antifraudcentre-centreantifraude.ca/report-signalez-eng.htm']
# These refuse a script, so they are opened by hand in a browser before each release: lgbthotline.org/youth-talkline (1-800-246-7743), egale.ca/awareness/educator-response-guides, the Fyrefly page at ualberta.ca,
# dol.gov/agencies/whd/contact (1-866-487-9243), fsis.usda.gov/contact-us (1-888-674-6854),
# nhtsa.gov/recalls (1-888-327-4236), canada.ca/en/contact/contact-1-800-o-canada.html (1-800-622-6232). The AAA number 1-800-222-4357 is CAA's too (caa.ca, above).
# a full address is taken with whatever ending it has (.nl, .org.za, .museum); a bare name only with a common ending
SITE = re.compile(r'https?://(?:[\w-]+\.)+[a-z]{2,}(?::\d+)?(?:/[^\s"\'`<>\\|*{}$,;]*)?|(?<![\w@.])(?:https?://)?(?:[A-Za-z0-9-]+\.)+(?:com|org|ca|net|edu|gov|io|uk)(?:/[\w./#%?=&-]*)?(?!\w|\.[a-z])')
PHONE = re.compile(r'(?<![\d.])(?:(?:1[- ])?\d{3}[- ]\d{3}[- ]\d{4}|0\d{3} (?:\d{3} )?\d{4})(?!\d)')
TEXT_NO = re.compile(r'\b([A-Z]{4,}) (?:to|au|al) (\d{5,6})\b')

def page(address):
    ask = urllib.request.Request(address, headers={'User-Agent': 'Mozilla/5.0 (link check)', 'Accept-Language': 'en,fr'})
    try:
        with urllib.request.urlopen(ask, timeout=40) as reply: return reply.geturl(), reply.read(3000000).decode('utf-8', 'replace')
    except urllib.error.URLError as fault:
        if 'CERTIFICATE' not in str(fault): raise
        # Python on this computer lacks some certificates that Windows has: let curl look
        got = subprocess.run(['curl', '-sSL', '-f', '-m', '40', '-w', '\n%{url_effective}', address], capture_output=True)
        if got.returncode: raise
        body, end = got.stdout.decode('utf-8', 'replace').rsplit('\n', 1); return end, body

def look(address):
    try: return page(address if address.startswith('http') else 'https://' + address)
    except Exception as fault: return fault

def main():
    sites, numbers = {}, {}
    files = [name for kind in ('src/js/*.js', 'src/i18n/**/*.json', 'src/*.html', 'README.md', 'index.html') for name in glob.glob(os.path.join(ROOT, kind), recursive=True)]
    for name in files:
        text, short = open(name, encoding='utf-8').read(), os.path.relpath(name, ROOT)
        for found in SITE.finditer(text):
            address = found.group(0).rstrip('.')
            if address.endswith(')') and '(' not in address: address = address.rstrip(').')
            if not any(part in address for part in NOT_PAGES) and re.match(r'(https?://)?[\w.-]*[a-z]{3,}', address, re.I): sites.setdefault(address, set()).add(short)
        for found in PHONE.finditer('' if short.endswith('library.js') else text): numbers.setdefault(re.sub(r'\D', '', found.group(0)), set()).add(short)
        for found in TEXT_NO.finditer(text): numbers.setdefault(found.group(1) + ' ' + found.group(2), set()).add(short)
    bad, names = 0, sorted(sites, key=str.lower)
    with ThreadPoolExecutor(8) as crew: seen_sites, pages = list(crew.map(look, names)), list(crew.map(look, NUMBER_PAGES))
    for address, got in zip(names + NUMBER_PAGES, seen_sites + pages):
        if isinstance(got, Exception): bad += 1; print('FAIL %s (%s) in %s' % (address, got, ', '.join(sorted(sites.get(address, ['the list of number pages'])))))
        else: print('OK   %s -> %s' % (address, got[0]))
    pages = [got[1] for got in pages if not isinstance(got, Exception)]
    for number in sorted(numbers):
        if ' ' in number: word, code = number.split(' '); seen = any(word in body and code in body for body in pages)
        else: seen = any(re.sub('^1', '', number) in re.sub(r'[^\d]', '', body.replace('POISON-X', '7647669')) for body in pages)     # some print their number as letters
        bad += not seen; print('OK  ' if seen else 'FAIL', number, '' if seen else 'is not on the organization’s page; in ' + ', '.join(sorted(numbers[number])))
    print('\n%d addresses and %d numbers, %s' % (len(sites), len(numbers), 'ALL VALID' if not bad else str(bad) + ' TO LOOK AT')); return 1 if bad else 0

sys.exit(main())
