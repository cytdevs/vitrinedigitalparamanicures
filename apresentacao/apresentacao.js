/* ===== Interações exclusivas da página /apresentacao ===== */
(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Pilares: abas que avançam sozinhas até a pessoa tocar ---------- */
  const tabs = [...document.querySelectorAll('.pillar-tab')];
  const panels = [...document.querySelectorAll('.pillar-panel')];
  const CYCLE = 7000;
  let current = 0, timer = null, auto = !reduceMotion;

  const show = i => {
    current = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => {
      t.classList.toggle('active', k === current);
      t.classList.remove('timing');
      t.setAttribute('aria-selected', k === current);
    });
    panels.forEach(p => p.classList.toggle('active', p.dataset.panel === tabs[current].dataset.pillar));
    if (auto) {
      void tabs[current].offsetWidth; // reinicia a barrinha de tempo
      tabs[current].style.setProperty('--cycle', CYCLE + 'ms');
      tabs[current].classList.add('timing');
    }
  };
  const start = () => { clearInterval(timer); if (auto) timer = setInterval(() => show(current + 1), CYCLE); };

  tabs.forEach((t, i) => t.addEventListener('click', () => {
    auto = false; clearInterval(timer); show(i);
  }));

  const stage = document.querySelector('.pillar-stage');
  if (stage && tabs.length) {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { show(current); start(); }
      else clearInterval(timer);
    }, { threshold: 0.35 });
    io.observe(stage);
  }

  /* ---------- Jornada: acende cada etapa em sequência ---------- */
  const journey = document.getElementById('journey');
  if (journey && !reduceMotion) {
    const steps = [...journey.children];
    let j = 0, jt = null;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !jt) {
        jt = setInterval(() => {
          steps.forEach(s => s.classList.remove('lit'));
          steps[j % steps.length].classList.add('lit');
          j++;
        }, 900);
      } else if (!e.isIntersecting && jt) { clearInterval(jt); jt = null; }
    }, { threshold: 0.4 });
    io.observe(journey);
  }

  /* ---------- FAQ: abre uma por vez ---------- */
  document.querySelectorAll('.faq details').forEach(d => d.addEventListener('toggle', () => {
    if (d.open) document.querySelectorAll('.faq details[open]').forEach(o => { if (o !== d) o.open = false; });
  }));
})();
