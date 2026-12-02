"""Render shared navigation and footer into static pages (links work without JS)."""
from html import escape
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
BOOK = 'https://book.squareup.com/appointments/akl2v1sa6lvvyg/location/LPYHQ6EDHX53D/services'
NAV = [('About', 'about.html'), ('Products', 'products.html'), ('Packages', 'Packages.html'),
       ('Consultations', 'consultation.html'), ('Newsletter', 'newsletter.html'), ('Intake Form', 'intake-consent.html')]
LOGO = '<img src="images/techniq-of.png" width="44" height="44" alt="Techniq Skin &amp; Beauty home">'
SOCIAL = '''<a class="studio-social" href="https://www.instagram.com/techniqskinandbeauty" target="_blank" rel="noopener noreferrer" aria-label="Techniq Skin &amp; Beauty on Instagram"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.5"/><circle cx="18" cy="6" r="1" fill="currentColor" stroke="none"/></svg></a>'''
GUIDES = [('Skincare in Manchester, CT', 'skincare-manchester-ct.html'),
          ('Facials in Manchester & Vernon', 'facials-manchester-vernon-ct.html'),
          ('Acne facials in Vernon, CT', 'acne-facial-vernon-ct.html'),
          ('Acne & corrective skincare in Vernon', 'acne-corrective-vernon-ct.html'),
          ('Brazilian waxing near Manchester, CT', 'brazilian-wax-manchester-ct.html'),
          ('Barrier Balancing Moisturizer for dry-feeling skin', 'barrier-balancing-moisturizer-dry-skin.html'),
          ('Mandelic Brightening Serum for uneven skin tone', 'mandelic-brightening-serum-uneven-skin-tone.html'),
          ('Online skincare consultation guide', 'online-skincare-consultation-guide.html')]
LEGAL = [('Booking & shop policies', 'policies.html'), ('Privacy policy', 'privacy.html'),
         ('Terms', 'terms.html'), ('Cookie policy', 'cookie-policy.html'), ('Accessibility', 'accessibility.html'),
         ('Cookie settings', 'cookie-policy.html#settings')]
SPECIAL = {'cookie-policy.html': [('Privacy', 'privacy.html')], 'policies.html': [('About Shaniqua', 'about.html')],
           **dict.fromkeys(['terms.html', 'privacy.html', 'accessibility.html'], [('Customer Policies', 'policies.html')])}


def links(entries, page=''):
    rows = []
    for label, url in entries:
        attr = ' aria-current="page"' if url == page else ''
        rows.append(f'<a href="{url}"{attr}>{escape(label)}</a>')
    return '\n'.join(rows)


def header(page):
    return f'''<header class="studio-header"><div class="studio-bar">
<a class="studio-brand" href="index.html">{LOGO}<span>Techniq Skin &amp; Beauty</span></a>
<nav class="studio-nav" aria-label="Main navigation">{links(SPECIAL.get(page, NAV), page)}</nav>
<div class="studio-controls">{SOCIAL}<a class="studio-book" href="{BOOK}">Book Now</a>
<button class="studio-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="studio-menu"><i></i><i></i><i></i></button></div>
</div></header>'''


def footer():
    studio = f'''<p>49 Tolland Turnpike Suite 202<br>Manchester, CT 06042</p>
<a href="tel:8602304411">860-230-4411</a><a href="mailto:techniqskinandbeautyllc@gmail.com">techniqskinandbeautyllc@gmail.com</a>
<p>Hours vary weekly.</p><a href="{BOOK}">View availability</a>'''
    sections = [('Visit the studio', studio), ('Explore', links(NAV + [('Studio quick links', 'landing-page.html')])),
                ('Service guides', links(GUIDES)), ('Legal & privacy', links(LEGAL))]
    groups = '\n'.join(f'<details open><summary>{escape(title)}</summary><div>{content}</div></details>'
                       for title, content in sections)
    return f'''<footer class="studio-footer"><div class="studio-footer-inner">
<div class="studio-groups">{groups}</div>
<div class="studio-closing"><div class="studio-owner"><a href="index.html">{LOGO}</a><span>© <span data-year>2026</span> Techniq Skin &amp; Beauty LLC</span></div>
<span class="studio-credit">Powered by <a href="https://reimagebs.com/">REIMAGE BUSINESS SOLUTIONS</a></span></div>
</div></footer>'''


for path in ROOT.glob('*.html'):
    source = path.read_text()
    for name, markup in [('header', header(path.name)), ('footer', footer())]:
        start, end = f'<!-- shared {name} -->', f'<!-- end shared {name} -->'
        source = re.sub(f'{start}.*?{end}', lambda _: f'{start}\n{markup}\n{end}', source, flags=re.S)
    if source != path.read_text():
        path.write_text(source)
