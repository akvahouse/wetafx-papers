"""Збирає index.html з source.json. Запуск: python3 tools/build.py"""
import json, html, re, os, urllib.parse
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P=json.load(open(R+'/tools/source.json',encoding='utf8'))
SRC='https://www.wetafx.co.nz/research-and-tech/key-publications'
TOPICS=[
('water','Вода та рідини',[1,4,7,16,23,25,33,69,77,89]),
('fire','Вогонь, дим і вибухи',[9,34,93]),
('cloth','Тканина, волосся, рослини й зіткнення',[2,8,10,18,22,40,52,53]),
('face','Обличчя та міміка',[17,28,45,65,68,71,75,76,84,91]),
('motion','Рух і деформація персонажів',[13,21,26,41,44,46,55,60,82,92]),
('render','Рендеринг і трасування шляхів',[3,6,11,14,19,24,27,29,30,32,35,36,37,42,43,49,50,51,56,63,66,70,83,86]),
('material','Матеріали, волокна й текстури',[5,12,54,59,61,62,74,78,90]),
('image','Зображення, відео та комп’ютерний зір',[58,72,73,79,81,85,87,88,94,97,98,99,100,101]),
('infra','Фреймворки, обчислення й конвеєр',[0,15,31,39,47,57,64,67,95]),
('math','Машинне навчання й математика',[20,38,48,80,96])]
T={i:k for k,_,ids in TOPICS for i in ids}; NAME={k:n for k,n,_ in TOPICS}
assert sorted(i for _,_,x in TOPICS for i in x)==list(range(len(P)))
# Власні короткі описи; лише для статей, текст яких було прочитано (анотація або вступ).
D={0:'Поділ великої симуляції між машинами через оптимальний транспорт: рівне навантаження й стабільність від кадру до кадру.',
1:'Єдина модель підводних бульбашок різного розміру: дрібні частинки плавно переходять у повноцінні об’єми повітря.',
2:'Прийоми, які не дають симуляції розвалитися, коли анімація затискає тканину чи шкіру без фізичного виходу.',
4:'Підводні вибухи з керованим об’ємом бульбашки: розширення й стиснення задає художник.',
5:'Модель пряжі, що відтворює вигляд волокон і ниток без їхньої явної геометрії, тож трасування дешевшає.',
6:'Як перетворити нейромережу для шумозаглушення окремих кадрів на таку, що враховує послідовність.',
7:'Водний конвеєр «Аватара: Шлях води»: від процедурної поверхні океану до бризок, піни й туману.',
8:'CreLoki, розширення Loki для спільної симуляції тканини, волосся й довкілля персонажів.',
9:'Горіння на основі хімії реальних палив: смолоскипи, вогнемети й великі вибухи.',
10:'Конвеєр анімації рослин Пандори: точніші симуляції та процедурні інструменти для величезних сцен.',
11:'Матеріали курсу про трасування шляхів у виробництві, цього разу з акцентом на воду.',
12:'Ієрархічна модель тканини, що аналітично узагальнює розсіювання світла на волокнах, нитках і пряжі.',
13:'Bodyopt навчається деформації шкіри з набору даних, спираючись на скелет і довжину м’язових волокон.',
14:'Матеріали курсу про спектральні дані: навіщо рендерити у спектрі та як це працює у виробництві.',
15:'Loki, спільний фреймворк для рідин, волосся, тканини, м’язів та їхньої взаємодії.',
16:'Бульбашки й мокра піна, які рухаються за вже готовою симуляцією води й дають художнику окремий контроль.',
17:'Animatomy описує обличчя через криві м’язів замість звичних FACS-форм.',
18:'Симуляція тканини безпосередньо на чотирикутних сітках, без артефактів від розбиття на трикутники.',
22:'Контакти з тертям для волосся й тканини, що масштабуються на великі сцени.',
23:'Дрібні брижі у вигляді кривих, накладених поверх готової 3D-симуляції води.',
24:'Курс про розвиток методів Монте-Карло в рендерингу, присвячений Ярославу Кршиванеку.',
25:'Підводні бульбашки двох видів: великі рахує двофазна симуляція, дрібні представлені частинками.',
33:'Тонкі плівки та краплі на шкірі: поверхневий натяг, змочування й прилипання на масштабі міліметра.',
34:'Оновлений розв’язувач горіння та його впровадження на фільмі «Месники: Завершення».',
35:'Прозорість у реальному часі без сортування: пропускання світла відновлюється з моментів.',
51:'Слайди про пошук світлових шляхів крізь воду, піт і сльози на шкірі персонажа.',
54:'Вибірка лише видимих мікрограней зменшує шум при рендері шорстких поверхонь.',
55:'Редагування великих натовпів за допомогою клітки, яку можна деформувати у просторі й часі.',
62:'Вибірка напрямків розсіювання у волоссі, що зменшує шум фізичного рендеру.',
64:'Як команда адміністраторів скоротила нічні тривоги й водночас підвищила надійність систем.',
66:'Об’ємні тіні в просторі камери, сумісні з глибинним композитингом.',
70:'Поліноміальне наближення лінзових систем для швидкого відтворення аберацій.',
75:'Стиснення великих наборів лицьових форм для інтерактивної анімації на GPU.',
77:'Детальна симуляція рідини йде за грубою версією та рахує лише тонкий зовнішній шар.',
87:'Обробка зображень і відео через градієнти: єдиний підхід до багатьох фільтрів.',
90:'Огляд процедурних шумів: типи, властивості та застосування в графіці.',
91:'Пряме перетягування точок обличчя замість роботи з повзунками форм.',
93:'Керування детальною симуляцією диму за допомогою грубішої версії.',
100:'Статистична модель оптичного потоку, навчена на послідовностях із відомим рухом.'}
CC={0:('CC BY-NC-ND 4.0','https://creativecommons.org/licenses/by-nc-nd/4.0/'),1:('CC BY','https://creativecommons.org/licenses/by/4.0/'),6:('CC BY-NC-ND 4.0','https://creativecommons.org/licenses/by-nc-nd/4.0/')}
DEAD={57,58,59,65,69,71,72,74,78,85,86,89,98}   # пряме посилання зі сторінки Wētā FX не віддало PDF
ACR='3D|MRI|HDR|VFX|RBF|RKHS|IK'.split('|')
def title(t):
    if t.upper()!=t: return t
    t=t.lower(); t=t[0].upper()+t[1:]
    for a in ACR: t=re.sub(r'\b%s\b'%a,a,t,flags=re.I)
    t=re.sub(r'(: |\? )([a-z])',lambda m:m[1]+m[2].upper(),t)
    return t.replace('poisson','Poisson').replace('gaussian','Gaussian').replace('in vivo','in vivo')
def venue(v): return v if v.upper()!=v or len(v)<14 else ' '.join(w if w in('ACM','IEEE','VFX','JMI','(MMVR)','SIGGRAPH','TALKS') and w!='TALKS' else w.capitalize() if w not in('OF','ON','IN','AND') else w.lower() for w in v.split())
e=html.escape
def card(p):
    i=p['id']; t=title(p['title']); a=re.sub(r'\s*Video illustration here\.?','',p['authors']).rstrip('.')
    L=[]
    if i in CC: L.append(f'<a class="btn main" href="pdf/{p["files"][0]["name"]}" download>Завантажити PDF</a>')
    elif p['files'] and i not in DEAD:
        ext=' (з сайту Wētā FX)' if 'wetafx.co.nz' in p['files'][0]['url'] else ' (зовнішній сайт)'
        L.append(f'<a class="btn main" href="{e(p["files"][0]["url"])}" target="_blank" rel="noopener">PDF<span class="vh">{ext}</span> ↗</a>')
    if i not in DEAD:
        for f in p['files'][1:]: L.append(f'<a class="btn" href="{e(f["url"])}" target="_blank" rel="noopener">Додаток ↗</a>')
    if p['page']: L.append(f'<a class="btn{"" if p["files"] else " main"}" href="{e(p["page"])}" target="_blank" rel="noopener">{"Сторінка Wētā FX" if "wetafx" in p["page"] else "Сторінка статті"} ↗</a>')
    if p['video']: L.append(f'<button class="btn" type="button" data-video="{e(p["video"])}" aria-expanded="false">Відео</button>')
    note=''
    if i in DEAD or not L:
        if i in DEAD: L.append(f'<a class="btn" href="{e(p["files"][0]["url"])}" target="_blank" rel="noopener">Посилання Wētā FX ↗</a>')
        L.append(f'<a class="btn" href="https://scholar.google.com/scholar?q={urllib.parse.quote(chr(34)+t+chr(34))}" target="_blank" rel="noopener">Знайти в Google Scholar ↗</a>')
        note='<p class="note">Під час перевірки 29.12.2026 PDF за цим посиланням не відкрився.</p>' if i in DEAD else '<p class="note">Wētā FX не дає посилання на цю статтю.</p>'
    if i in CC: note=f'<p class="note">Ліцензія: <a href="{CC[i][1]}" target="_blank" rel="noopener">{CC[i][0]}</a></p>'
    d=f'<p class="desc">{e(D[i])}</p>' if i in D else ''
    return f'<article class="paper" data-id="{i}" data-year="{p["year"]}" data-topic="{T[i]}"><h4 lang="en">{e(t)}</h4>{d}<p class="meta" lang="en">{e(a)}</p><p class="meta venue"><span lang="en">{e(venue(p["venue"]))}</span><span class="tag"> · {NAME[T[i]]}</span></p><div class="links">{"".join(L)}</div>{note}<div class="player"></div></article>'
cards={p['id']:card(p) for p in P}
def group(ids):
    out=''
    for y in sorted({P[i]['year'] for i in ids},reverse=True):
        out+=f'<div class="yr"><h3>{y}</h3><div class="list">'+''.join(cards[i] for i in ids if P[i]['year']==y)+'</div></div>'
    return out
body=''.join(f'<section class="topic" id="{k}"><h2>{n} <span class="count">{len(ids)}</span></h2>{group(ids)}</section>' for k,n,ids in TOPICS)
years=sorted({p['year'] for p in P},reverse=True)
tpl=open(R+'/tools/template.html',encoding='utf8').read()
out=(tpl.replace('{{BODY}}',body).replace('{{N}}',str(len(P))).replace('{{V}}',str(sum(bool(p['video']) for p in P)))
 .replace('{{Y0}}',str(years[-1])).replace('{{Y1}}',str(years[0])).replace('{{SRC}}',SRC)
 .replace('{{TOPICOPTS}}',''.join(f'<option value="{k}">{n}</option>' for k,n,_ in TOPICS))
 .replace('{{YEAROPTS}}',''.join(f'<option>{y}</option>' for y in years)))
open(R+'/index.html','w',encoding='utf8').write(out)
print(len(P),'статей;',sum(1 for p in P if p['files'] and p['id'] not in DEAD),'з робочим PDF;',sum(bool(p['video']) for p in P),'відео;',len(DEAD),'мертвих')
