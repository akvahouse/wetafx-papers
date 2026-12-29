// Один годинник для хвилі, мініатюр і світлового сліду. У черзі є тільки
// видимі сцени, які ще рухаються. Короткі відгуки інтерфейсу виконує браузер.
function createMotion() {
  const root = document.documentElement;
  const toggle = document.querySelector('#wave-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.querySelector('#viewer');
  const scenes = new Map();
  const active = new Set();
  const effects = new Map();
  let paused = false;
  let request = 0;
  try { paused = localStorage.getItem('wetafx-paused') === '1'; } catch {}

  function enabled() {
    return !paused && !reduced.matches && !document.hidden;
  }

  function schedule() {
    if (request || !active.size || !enabled() || viewer.open) return;
    request = requestAnimationFrame(tick);
  }

  function tick(now) {
    request = 0;
    if (!enabled() || viewer.open) return;
    for (const scene of active) {
      const dt = now - scene.last;
      if (dt < scene.interval - 1) continue;
      scene.last = now;
      if (!scene.draw(Math.min(dt, 64))) active.delete(scene);
    }
    schedule();
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = scenes.get(entry.target);
      const visible = entry.isIntersecting && entry.intersectionRect.height > 0;
      if (visible === scene.visible) continue;
      scene.visible = visible;
      if (visible) {
        scene.enter?.(entry.boundingClientRect);
        scene.wake();
      } else {
        active.delete(scene);
        scene.leave?.();
        stop(entry.target);
      }
    }
  }, {threshold: [0, .001]});

  // draw(0) створює нерухомий кадр. Повернення false присипляє сцену
  // до наступного виклику wake (наприклад, дотику, зміни теми чи розміру).
  function watch(element, {draw, enter, leave, fps = 30}) {
    const scene = {draw, enter, leave, visible:false, interval:1000/fps, last:0, wake};
    function wake() {
      if (!scene.visible || document.hidden || viewer.open) return;
      if (!enabled()) {
        draw(0);
        return;
      }
      if (!active.has(scene)) {
        scene.last = performance.now() - scene.interval;
        active.add(scene);
      }
      schedule();
    }
    scenes.set(element, scene);
    observer.observe(element);
    return wake;
  }

  function stop(element) {
    effects.get(element)?.cancel();
    effects.delete(element);
  }

  function play(element, frames, duration = 320, easing = 'cubic-bezier(.18,.78,.26,1)') {
    if (!element?.animate || !enabled()) return;
    stop(element);
    const animation = element.animate(frames, {duration, easing});
    effects.set(element, animation);
    animation.onfinish = animation.oncancel = () => {
      if (effects.get(element) === animation) effects.delete(element);
    };
  }

  function sync() {
    const off = paused || reduced.matches;
    const label = reduced.matches ? 'Анімацію вимкнено в налаштуваннях системи' :
      (paused ? 'Відновити анімацію на сторінці' : 'Призупинити анімацію на сторінці');
    root.classList.toggle('motion-off', off);
    toggle.title = label;
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('aria-disabled', String(reduced.matches));
    toggle.querySelector('span').textContent = reduced.matches ? 'Без руху' : paused ? 'Відновити' : 'Пауза';
    toggle.querySelector('use').setAttribute('href', off ? '#i-run' : '#i-pause');

    cancelAnimationFrame(request);
    request = 0;
    active.clear();
    if (!enabled() || viewer.open) {
      for (const element of effects.keys()) stop(element);
    }
    if (!document.hidden && !viewer.open) {
      for (const scene of scenes.values()) if (scene.visible) scene.wake();
    }
  }

  toggle.addEventListener('click', () => {
    if (reduced.matches) return;
    paused = !paused;
    try { localStorage.setItem('wetafx-paused', paused ? '1' : '0'); } catch {}
    sync();
  });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
  return {enabled, watch, play, stop, sync, playing: element => effects.has(element)};
}
