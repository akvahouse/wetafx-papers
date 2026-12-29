"""Збирає автономний index.html. Запуск з кореня проєкту: python3 tools/build.py."""

from collections import Counter
from html import escape
import json
from pathlib import Path
import re
from urllib.parse import quote

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
SOURCE = 'https://www.wetafx.co.nz/research-and-tech/key-publications'
PAPERS = json.loads((TOOLS / 'source.json').read_text(encoding='utf-8'))
DESCRIPTIONS = json.loads((TOOLS / 'descriptions.json').read_text(encoding='utf-8'))

# Порядок напрямків і послідовність робіт одного року задаємо тут.
TOPICS = [
    ('water', 'Вода та рідини', [1, 4, 7, 16, 23, 25, 33, 69, 77, 89]),
    ('fire', 'Вогонь, дим і вибухи', [9, 34, 93]),
    ('cloth', 'Тканина, волосся, рослини й зіткнення', [2, 8, 10, 18, 22, 40, 52, 53]),
    ('face', 'Обличчя та міміка', [17, 28, 45, 65, 68, 71, 75, 76, 84, 91]),
    ('motion', 'Рух і деформація персонажів', [13, 21, 26, 41, 44, 46, 55, 60, 82, 92]),
    ('render', 'Рендеринг і трасування шляхів', [3, 6, 11, 14, 19, 24, 27, 29, 30, 32, 35, 36, 37, 42, 43, 49, 50, 51, 56, 63, 66, 70, 83, 86]),
    ('material', 'Матеріали, волокна й текстури', [5, 12, 54, 59, 61, 62, 74, 78, 90]),
    ('image', 'Зображення, відео та комп’ютерний зір', [58, 72, 73, 79, 81, 85, 87, 88, 94, 97, 98, 99, 100, 101]),
    ('infra', 'Фреймворки, обчислення й конвеєр', [0, 15, 31, 39, 47, 57, 64, 67, 95]),
    ('math', 'Машинне навчання й математика', [20, 38, 48, 80, 96]),
]
CC = {
    0: ('CC BY-NC-ND 4.0', 'https://creativecommons.org/licenses/by-nc-nd/4.0/'),
    1: ('CC BY', 'https://creativecommons.org/licenses/by/4.0/'),
    6: ('CC BY-NC-ND 4.0', 'https://creativecommons.org/licenses/by-nc-nd/4.0/'),
}
# Результати перевірки оригінальних посилань Wētā FX 29.12.2026.
DEAD = {57, 58, 59, 65, 69, 71, 72, 74, 78, 85, 86, 89, 98}
BY_ID = {p['id']: p for p in PAPERS}
YEARS = sorted({p['year'] for p in PAPERS}, reverse=True)


def validate():
    assigned = [i for _, _, ids in TOPICS for i in ids]
    if len(PAPERS) != len(BY_ID) or sorted(assigned) != sorted(BY_ID):
        raise ValueError('Кожна публікація повинна мати унікальний id і один напрямок')
    if set(DESCRIPTIONS) != {str(i) for i in BY_ID}:
        raise ValueError('Переліки id у source.json і descriptions.json відрізняються')
    for i, entry in DESCRIPTIONS.items():
        if not entry['text'].strip() or entry['basis'] not in {'paper', 'abstract', 'title'}:
            raise ValueError(f'Перевірте опис публікації {i}')
    for i in CC:
        pdf = ROOT / 'pdf' / BY_ID[i]['files'][0]['name']
        if not pdf.is_file():
            raise FileNotFoundError(pdf)


def title(value):
    # Регістр заголовка також визначає точний пошуковий URL Google Scholar.
    if not value.isupper():
        return value
    value = value.capitalize()
    for abbr in ('3D', 'MRI', 'HDR', 'VFX', 'RBF', 'RKHS', 'IK'):
        value = re.sub(r'\b%s\b' % abbr, abbr, value, flags=re.I)
    value = re.sub(r'(: |\? )([a-z])', lambda m: m[1] + m[2].upper(), value)
    return value.replace('poisson', 'Poisson').replace('gaussian', 'Gaussian')


def venue(value):
    if not value.isupper() or len(value) < 14:
        return value
    return ' '.join(w if w in ('ACM', 'IEEE', 'VFX', 'JMI', '(MMVR)', 'SIGGRAPH')
                    else w.lower() if w in ('OF', 'ON', 'IN', 'AND') else w.capitalize()
                    for w in value.split())


def short_venue(value):
    """Скорочене видання для шапки картки. Повна назва доступна в деталях."""
    if value.upper().startswith(('ACM TRANSACTIONS ON GRAPHICS', 'ACM TRANSACTIONS GRAPH TOG')):
        return 'ACM TOG'
    if value == 'Transactions on Graphics':
        return 'ACM TOG'
    if value.startswith(('SIGGRAPH', 'ACM SIGGRAPH ')) and '/' not in value and 'HPG' not in value:
        return 'SIGGRAPH Asia' if 'ASIA' in value.upper() else 'SIGGRAPH'
    if value.startswith('Proceedings of the 8th Annual Digital Production'):
        return 'DigiPro'
    return re.sub(r" (?:20\d\d|'\d\d)$", '', venue(value))


def icon(name):
    return f'<svg class="icon" aria-hidden="true"><use href="#i-{name}"/></svg>'


def vignette(p):
    """Невеликі авторські схеми для робіт з відео."""
    if not p['video']:
        return ''
    drawings = {
        'bubbles': [1, 16, 25, 33],
        'burst': [4, 9],
        'ribbon': [7, 8, 18, 23],
        'mesh': [0, 2, 6, 15, 17],
        'strands': [10, 13, 22],
    }
    for name, ids in drawings.items():
        if p['id'] in ids:
            return (f'<svg class="vignette variant-{ids.index(p["id"])}" aria-hidden="true" '
                    f'viewBox="0 0 120 64"><use href="#v-{name}"/></svg>')
    return ''


def external(url, label, classes=''):
    return (f'<a class="btn {classes}" href="{escape(url)}" target="_blank" rel="noopener">'
            f'{label}{icon("out")}</a>')


def resources(p, heading):
    i, files = p['id'], p['files']
    links = []
    note = ''
    if i in CC:
        name, url = CC[i]
        links.append(f'<a class="btn main" href="pdf/{escape(files[0]["name"])}" download>'
                     f'{icon("download")}<span class="vh">Завантажити </span>PDF</a>')
        note = f'<p class="note">Ліцензія <a href="{url}" target="_blank" rel="noopener">{name}</a></p>'
    elif files and i not in DEAD:
        links.append(external(files[0]['url'], f'{icon("file")}PDF', 'main'))
    for f in files[1:]:
        links.append(external(f['url'], 'Додаток'))
    if p['video']:
        links.append(f'<button class="btn video" type="button" data-video="{escape(p["video"])}" '
                     f'aria-haspopup="dialog" aria-controls="viewer">{icon("play")}Відео</button>')
    if p['page']:
        label = 'Wētā FX' if 'wetafx' in p['page'] else 'Сторінка статті'
        links.append(external(p['page'], label, 'source' if files else 'main'))
    if i in DEAD or not links:
        if i in DEAD:
            links.append(external(files[0]['url'], 'Посилання Wētā FX'))
            note = '<p class="note warning">Під час перевірки 29.12.2026 PDF за цим посиланням не відкрився.</p>'
        else:
            note = '<p class="note">Wētā FX не дає посилання на цю статтю.</p>'
        query = quote('"' + heading + '"')
        links.append(external('https://scholar.google.com/scholar?q=' + query, 'Google Scholar', 'main'))
    return f'<div class="links">{"".join(links)}</div>{note}'


def card(p, key, topic):
    i = p['id']
    heading = title(p['title'])
    authors = re.sub(r'\s*Video illustration here\.?', '', p['authors']).rstrip('.')
    desc = DESCRIPTIONS[str(i)]
    basis = '<span class="basis">Опис за назвою</span>' if desc['basis'] == 'title' else ''
    return f"""
<article class="paper" data-id="{i}" data-topic="{key}" data-year="{p['year']}" aria-labelledby="p{i}">
  <div class="meta">
    <span class="year">{p['year']}</span>
    <span class="venue" lang="en" title="{escape(venue(p['venue']))}">{escape(short_venue(p['venue']))}</span>{vignette(p)}
    <button type="button" class="save js" aria-label="Зберегти публікацію" aria-describedby="p{i}" aria-pressed="false">{icon('bookmark')}</button>
  </div>
  <div class="copy">
    <span class="tag">{escape(topic)}</span>
    <h4 id="p{i}" lang="en">{escape(heading)}</h4>
    <p class="desc">{escape(desc['text'])}</p>{basis}
    <details><summary>Автори та видання{icon('chevron')}</summary>
      <p lang="en">{escape(authors)}</p><p lang="en">{escape(venue(p['venue']))}</p>
    </details>
  </div>
  <div class="actions">{resources(p, heading)}</div>
</article>"""


def section(key, label, ids):
    result = []
    for year in YEARS:
        cards = [card(BY_ID[i], key, label) for i in ids if BY_ID[i]['year'] == year]
        if cards:
            result.append(f'<div class="yr"><h3 class="vh">{year}</h3>{"".join(cards)}</div>')
    return (f'<section class="topic" id="{key}"><h2>{icon(key)}{escape(label)}'
            f'<span class="count">{len(ids)}</span></h2><div class="list">{"".join(result)}</div></section>')


def build():
    validate()
    videos = sum(bool(p['video']) for p in PAPERS)
    fields = {
        'BODY': '\n'.join(section(*topic) for topic in TOPICS),
        'N': len(PAPERS), 'V': videos, 'Y0': YEARS[-1], 'Y1': YEARS[0], 'SRC': SOURCE,
        'TOPICOPTS': ''.join(f'<option value="{key}">{escape(name)}</option>' for key, name, _ in TOPICS),
        'YEAROPTS': ''.join(f'<option>{year}</option>' for year in YEARS),
        'CSS': (TOOLS / 'style.css').read_text(encoding='utf-8'),
        'JS': '\n'.join((TOOLS / name).read_text(encoding='utf-8') for name in
                        ('motion.js', 'catalog.js', 'wave.js', 'scenes.js')),
    }
    template = (TOOLS / 'template.html').read_text(encoding='utf-8')
    output = re.sub(r'{{(\w+)}}', lambda m: str(fields[m[1]]), template)
    (ROOT / 'index.html').write_text(output, encoding='utf-8')
    counts = Counter(d['basis'] for d in DESCRIPTIONS.values())
    print(f'{len(PAPERS)} публікації, {videos} відео, {len(CC)} локальні PDF, {len(DEAD)} попереджень')
    print(f'Описи ({len(DESCRIPTIONS)})', dict(counts))


if __name__ == '__main__':
    build()
