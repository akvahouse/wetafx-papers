(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const pressed = button => button.getAttribute('aria-pressed') === 'true';
  const press = (button, state) => button.setAttribute('aria-pressed', String(state));
  const read = key => {
    try { return localStorage.getItem('wetafx-' + key); } catch { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem('wetafx-' + key, value); } catch { /* Session only. */ }
  };
  const themeButtons = all('button[data-theme]');
  const preference = matchMedia('(prefers-color-scheme: dark)');
  function setTheme(mode) {
    // Без цього перемикання анімує понад тисячу елементів одразу.
    document.documentElement.classList.add('theme-switch');
    document.documentElement.dataset.theme = mode;
    themeButtons.forEach(b => press(b, b.dataset.theme === mode));
    getComputedStyle(document.body).color;
    setTimeout(() => document.documentElement.classList.remove('theme-switch'), 50);
  }
  function syncTheme() {
    const choice = read('theme');
    if (choice !== 'light' && choice !== 'dark') setTheme(preference.matches ? 'dark' : 'light');
    else setTheme(choice);
  }
  themeButtons.forEach(b => b.addEventListener('click', () => {
    setTheme(b.dataset.theme);
    write('theme', b.dataset.theme);
  }));
  syncTheme();
  preference.addEventListener('change', syncTheme);

  const main = one('#main');
  const query = one('#q');
  const topic = one('#topic');
  const year = one('#year');
  const video = one('#video');
  const savedOnly = one('#saved');
  const savedChip = one('#saved-chip');
  const papers = all('.paper');
  const topics = Array.from(main.children);
  const home = new Map(papers.map(p => [p, p.parentNode]));
  const chronological = [...papers].sort((a, b) => a.dataset.id - b.dataset.id);
  const years = new Map();
  for (const option of Array.from(year.options).slice(1)) {
    const group = document.createElement('section');
    group.className = 'topic';
    group.innerHTML = '<h2><span class="count"></span></h2><div class="list"></div>';
    group.firstElementChild.prepend(option.value);
    years.set(option.value, group);
  }

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/['’ʼ]/g, '').replace(/[-–—]/g, ' ');
  }
  const index = new Map(papers.map(paper => [paper, {
    text: normalize([paper.dataset.year, paper.querySelector('.tag').textContent,
      paper.querySelector('h4').textContent, paper.querySelector('.desc').textContent,
      paper.querySelector('.venue').textContent, paper.querySelector('details').textContent,
      paper.querySelector('.actions').textContent].join(' ')),
    section: paper.closest('.topic'),
    hasVideo: !!paper.querySelector('[data-video]')
  }]));

  const saved = new Set((read('saved') || '').split(',').filter(id => papers.some(p => p.dataset.id === id)));
  function mark(paper) {
    const b = paper.querySelector('.save');
    const active = saved.has(paper.dataset.id);
    press(b, active);
    b.title = active ? 'Вилучити зі збережених' : 'Зберегти публікацію';
    b.setAttribute('aria-label', b.title);
  }
  papers.forEach(mark);
  one('#saved-count').textContent = saved.size;

  let byYear = false;
  function regroup(value) {
    if (byYear === value) return;
    byYear = value;
    all('#view button').forEach(b => press(b, (b.dataset.group === 'year') === byYear));
    main.classList.toggle('by-year', byYear);
    for (const p of papers) p.querySelector('h4').setAttribute('aria-level', byYear ? '3' : '4');
    if (byYear) {
      for (const p of chronological) years.get(p.dataset.year).lastElementChild.append(p);
      main.replaceChildren(...years.values());
    } else {
      for (const p of papers) home.get(p).append(p);
      main.replaceChildren(...topics);
    }
  }
  function apply() {
    const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
    const bookmarks = pressed(savedOnly), clips = pressed(video);
    let count = 0;
    const totals = new Map();
    for (const paper of papers) {
      const { id, topic: key, year: date } = paper.dataset;
      const { text, hasVideo, section } = index.get(paper);
      const show = (!topic.value || topic.value === key) && (!year.value || year.value === date)
        && (!bookmarks || saved.has(id)) && (!clips || hasVideo)
        && words.every(word => text.includes(word));
      paper.hidden = !show;
      if (!show) continue;
      count++;
      const group = byYear ? years.get(date) : section;
      totals.set(group, 1 + (totals.get(group) || 0));
    }
    for (const group of main.children) {
      const n = totals.get(group) || 0;
      group.hidden = n === 0;
      group.querySelector('.count').textContent = n;
      for (const row of group.querySelectorAll('.yr')) row.hidden = !row.querySelector('.paper:not([hidden])');
    }
    for (const select of [topic, year]) select.parentNode.classList.toggle('active', !!select.value);
    one('#status').textContent = 'Показано ' + count + ' з ' + papers.length;
    one('.applied').hidden = !(words.length || topic.value || year.value || bookmarks || clips);
    savedChip.hidden = !bookmarks;
    savedOnly.title = bookmarks ? 'Вимкнути фільтр збережених' : 'Показати збережені';
    one('#empty').hidden = count !== 0;
    const noSaved = bookmarks && saved.size === 0;
    one('#empty h2').textContent = noSaved ? 'Ще немає збережених публікацій' : 'Нічого не знайдено';
    one('#empty p').textContent = noSaved ? 'Натисніть значок закладки на картці, щоб повернутися до неї пізніше.' : 'Змініть запит або скиньте фільтри.';
  }
  const bar = one('.bar');
  const catalog = one('#catalog');
  function filter() {
    const scrolled = catalog.getBoundingClientRect().top < 0;
    apply();
    if (scrolled) window.scrollTo(0, window.scrollY + catalog.getBoundingClientRect().top);
  }
  function reset() {
    topic.value = year.value = query.value = '';
    press(video, false);
    press(savedOnly, false);
    filter();
    query.focus({preventScroll:true});
  }
  function layout(value) {
    main.classList.toggle('list-view', value === 'list');
    all('[data-layout]').forEach(b => press(b, b.dataset.layout === value));
  }
  for (const b of all('[data-layout]')) b.addEventListener('click', () => {
    layout(b.dataset.layout);
    write('layout', b.dataset.layout);
  });
  for (const b of all('#view button')) b.addEventListener('click', () => {
    regroup(b.dataset.group === 'year');
    apply();
  });
  for (const field of [query, topic, year]) field.addEventListener('input', filter);
  one('#reset').addEventListener('click', reset);
  one('#show-all').addEventListener('click', reset);
  video.addEventListener('click', () => {
    press(video, !pressed(video));
    filter();
  });
  savedOnly.addEventListener('click', () => {
    press(savedOnly, !pressed(savedOnly));
    apply();
    catalog.focus({preventScroll:true});
    window.scrollTo(0, window.scrollY + catalog.getBoundingClientRect().top);
  });
  savedChip.addEventListener('click', () => {
    press(savedOnly, false);
    filter();
    query.focus();
  });
  layout(read('layout') === 'list' ? 'list' : 'grid');
  apply();

  const viewer = one('#viewer');
  const player = one('.player');
  main.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b) return;
    const paper = b.closest('.paper');
    const id = paper.dataset.id;
    if (b.classList.contains('save')) {
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      write('saved', [...saved].join(','));
      mark(paper);
      one('#saved-count').textContent = saved.size;
      if (pressed(savedOnly)) {
        const list = all('.paper:not([hidden]) .save');
        const pos = list.indexOf(b);
        apply();
        (list[pos + 1] || list[pos - 1] || one('#show-all')).focus();
      }
    } else if (b.dataset.video) {
      const frame = document.createElement('iframe');
      const title = paper.querySelector('h4').textContent;
      one('#video-title').textContent = title;
      frame.title = 'Відео до публікації ' + title;
      frame.allow = 'fullscreen; picture-in-picture; encrypted-media';
      frame.allowFullscreen = true;
      frame.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.video;
      player.replaceChildren(frame);
      viewer.showModal();
    }
  });
  viewer.addEventListener('close', () => player.replaceChildren());
  viewer.addEventListener('click', e => {
    if (e.target === viewer || e.target.closest('button')) viewer.close();
  });
  document.addEventListener('keydown', event => {
    if (viewer.open || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '/' && !event.target.matches('input,select,textarea,[contenteditable]')) {
      event.preventDefault();
      query.focus();
      query.select();
    }
  });

  const topButton = one('#top');
  topButton.addEventListener('click', () => {
    window.scrollTo(0, 0);
    savedOnly.focus({preventScroll:true});
  });
  const observer = new IntersectionObserver(([entry]) => {
    const past = entry.boundingClientRect.bottom < 1;
    bar.classList.toggle('pinned', past);
    topButton.hidden = !past;
  });
  observer.observe(one('.intro'));
})();
