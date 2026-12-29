# Публікації Wētā FX

Неофіційний каталог [публікацій Wētā FX](https://www.wetafx.co.nz/research-and-tech/key-publications) за напрямками та роками. Кожна робота має коротке пояснення українською. Клавіша `/` переводить фокус у пошук, а `Esc` закриває відео. Тема, вигляд каталогу й закладки зберігаються локально в браузері.

У `pdf/` лежать лише статті з ліцензією Creative Commons.

- A practical partitioner for distributed simulations (2026), CC BY-NC-ND 4.0
- A Unified Multi-scale Method for Simulating Immersed Bubbles (2025), CC BY
- Robust Average Networks for Monte Carlo Denoising (2023), CC BY-NC-ND 4.0

Для інших статей залишено вихідні посилання. Програвач YouTube завантажується з `youtube-nocookie.com` після натискання на «Відео». Права належать авторам і видавцям.

## Збірка

У корені проєкту запустіть `python3 tools/build.py`. Достатньо стандартної бібліотеки Python. Збірка перезаписує `index.html`, вбудовуючи в нього стилі, іконки та скрипти. Шляхи до локальних PDF відносні.

- У `tools/source.json` зберігаються бібліографічні дані й посилання. Ідентифікатори `id` використовуються також у закладках.
- У [tools/descriptions.json](tools/descriptions.json) ключ відповідає `id`, поле `text` містить пояснення. Значення `basis` вказує на уривок роботи (`paper`), відкриту анотацію чи опис (`abstract`) або лише назву (`title`). Останній випадок має позначку на картці. Див. [джерела описів](tools/references.md).
- У `tools/build.py` задано напрямки, ліцензії та винятки для недоступних PDF. Збірка перевіряє відповідність ідентифікаторів, описів і напрямків.
- Розмітка міститься в `tools/template.html`, стилі у `tools/style.css`, поведінка каталогу в `tools/catalog.js`, малюнок хвилі та рух бризок у `tools/wave.js`.
