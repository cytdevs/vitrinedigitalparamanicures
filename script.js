/* ===== CONFIGURAÇÃO =====
   Troque pelo seu número de WhatsApp (DDI + DDD + número, só dígitos). */
const WHATSAPP = '5527998648347';
const PLANO_PRINCIPAL = 820;

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl = n => 'R$ ' + Math.round(n).toLocaleString('pt-BR');

/* ---------- Sempre abrir no topo ----------
   Sem isso, o navegador volta para onde a pessoa parou (ou para o #âncora
   do link compartilhado) e a página abre no meio, pulando a abertura. */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
toTop();
addEventListener('load', toTop);
addEventListener('pageshow', e => { if (e.persisted) toTop(); });

// Botões internos rolam até a seção sem colocar #âncora no endereço
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href').slice(1);
  const alvo = id === 'topo' ? document.body : document.getElementById(id);
  if (!alvo) return;
  e.preventDefault();
  if (id === 'topo') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  else alvo.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}));

/* ---------- Links de WhatsApp ---------- */
document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
  a.target = '_blank';
  a.rel = 'noopener';
});

/* ---------- Fallback de mídia (até você colocar os arquivos em /assets) ---------- */
document.querySelectorAll('img[data-fallback]').forEach(img => {
  const hide = () => { img.style.display = 'none'; };
  if (img.complete && !img.naturalWidth) hide();
  img.addEventListener('error', hide);
});
const video = document.querySelector('.hero-video');
const heroMedia = document.querySelector('.hero-media');
if (video) {
  const noVideo = () => heroMedia.classList.add('no-video');
  video.querySelector('source')?.addEventListener('error', noVideo);
  video.addEventListener('error', noVideo);
  if (reduce) { video.removeAttribute('autoplay'); video.pause(); }
  else {
    const tryPlay = () => video.play().catch(() => {});
    tryPlay();
    // alguns celulares só liberam o vídeo após o primeiro toque
    addEventListener('touchstart', tryPlay, { once: true, passive: true });
  }
}

/* ---------- Título palavra por palavra ---------- */
document.querySelectorAll('[data-split]').forEach(el => {
  let i = 0;
  const wrapWords = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
          w.append(s); frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) wrapWords(child);
    });
  };
  wrapWords(el);
  requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), 80));
});

/* ---------- Revelar ao rolar ---------- */
const onceVisible = (el, fn, threshold = 0.2) => {
  if (!el) return; // seção não existe nesta página
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { fn(el); io.disconnect(); }
  }, { threshold });
  io.observe(el);
};
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('[data-reveal]').forEach(el => revealIO.observe(el));
document.querySelectorAll('.timeline').forEach(el => onceVisible(el, t => t.classList.add('in'), 0.3));

/* ---------- Nav, barra de progresso e CTA fixo ---------- */
const nav = document.getElementById('nav');
const bar = document.getElementById('progress');
const sticky = document.querySelector('.sticky-cta');
// CTA fixo some quando a seção de decisão (planos ou contato) está na tela
const planos = document.getElementById('planos') || document.getElementById('contato');
const onScroll = () => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  nav?.classList.toggle('solid', y > 40);
  if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  let inPlans = false;
  if (planos) { const pr = planos.getBoundingClientRect(); inPlans = pr.top < innerHeight && pr.bottom > 0; }
  sticky?.classList.toggle('show', y > innerHeight * 0.8 && !inPlans);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Busca no Google digitando ---------- */
const typed = document.getElementById('g-typed');
const results = document.getElementById('g-results');
const query = 'manicure perto de mim';
const runSearch = () => {
  typed.textContent = ''; results.classList.remove('show');
  let k = 0;
  const step = () => {
    typed.textContent = query.slice(0, ++k);
    if (k < query.length) setTimeout(step, 70 + Math.random() * 60);
    else setTimeout(() => results.classList.add('show'), 350);
  };
  setTimeout(step, 400);
};
onceVisible(document.getElementById('google-mock'), () => {
  if (reduce) { typed.textContent = query; results.classList.add('show'); return; }
  runSearch();
  setInterval(runSearch, 9000);
});

/* ---------- WhatsApp lotado de perguntas ---------- */
const waBody = document.getElementById('wa-body');
const waCount = document.getElementById('wa-count');
const perguntas = [
  'Oi, qual o valor do alongamento?', 'Tem horário hoje?', 'Quanto é pé e mão?',
  'Vocês fazem nail art?', 'Oi?? 🙂', 'Qual o endereço?', 'Aceita cartão?',
  'Quanto tempo demora?', 'Tem vaga sábado?'
];
let unread = 0, qi = 0;
const pushMsg = () => {
  const m = document.createElement('div');
  m.className = 'msg';
  const h = new Date(); h.setMinutes(h.getMinutes() + qi * 3);
  m.innerHTML = `${perguntas[qi % perguntas.length]}<small>${String(h.getHours()).padStart(2, '0')}:${String(h.getMinutes()).padStart(2, '0')}</small>`;
  waBody.append(m);
  while (waBody.children.length > 5) waBody.firstElementChild.remove();
  qi++; unread++;
  waCount.textContent = `${unread} mensagens não lidas`;
};
onceVisible(document.getElementById('wa-mock'), () => {
  if (reduce) { for (let i = 0; i < 4; i++) pushMsg(); return; }
  pushMsg();
  setInterval(pushMsg, 1600);
});

/* ---------- Comparativo (toggle) ---------- */
const toggle = document.querySelector('.toggle');
const setTab = tab => {
  toggle.classList.toggle('full', tab === 'full');
  toggle.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  document.querySelectorAll('.compare-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === tab));
};
toggle?.addEventListener('click', e => {
  const b = e.target.closest('button'); if (b) setTab(b.dataset.tab);
});
// Mostra primeiro o "antes" e depois vira para o "depois", para chamar atenção
onceVisible(toggle, () => {
  setTab('insta');
  if (!reduce) setTimeout(() => setTab('full'), 1800);
  else setTab('full');
}, 0.6);

/* ---------- Domínio digitando ---------- */
const dom = document.getElementById('domain-typed');
const nomes = ['seuestudio.com.br', 'studiobella.com.br', 'nailsdaju.com.br', 'espacoana.com.br'];
let ni = 0;
const typeDomain = () => {
  const word = nomes[ni++ % nomes.length];
  let k = 0;
  dom.textContent = '';
  const t = setInterval(() => {
    dom.textContent = word.slice(0, ++k);
    if (k >= word.length) { clearInterval(t); setTimeout(typeDomain, 2200); }
  }, 70);
};
if (!reduce) onceVisible(dom, () => setTimeout(typeDomain, 2000));

/* ---------- Radar da campanha ---------- */
const radar = document.getElementById('radar');
const radarCount = document.getElementById('radar-count');
onceVisible(radar, () => {
  let n = 0;
  const add = () => {
    const ang = Math.random() * Math.PI * 2;
    const rad = 14 + Math.random() * 34; // % do raio
    const d = document.createElement('span');
    d.className = 'dot';
    d.style.left = 50 + Math.cos(ang) * rad + '%';
    d.style.top = 50 + Math.sin(ang) * rad + '%';
    radar.append(d);
    n++;
    if (radarCount) radarCount.textContent = (n * 37).toLocaleString('pt-BR');
    if (radar.querySelectorAll('.dot').length > 26) radar.querySelector('.dot').remove();
  };
  if (reduce) { for (let i = 0; i < 18; i++) add(); return; }
  for (let i = 0; i < 4; i++) setTimeout(add, i * 200);
  setInterval(add, 700);
}, 0.4);

/* ---------- Calculadora de retorno ---------- */
const $ = id => document.getElementById(id);
const inputs = { along: $('i-along'), manut: $('i-manut'), cli: $('i-cli'), mes: $('i-mes') };
let shown = 0;
const animateNumber = (el, to) => {
  if (reduce) { el.textContent = brl(to); shown = to; return; }
  const from = shown, t0 = performance.now(), dur = 650;
  const tick = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = brl(from + (to - from) * e);
    if (p < 1) requestAnimationFrame(tick); else shown = to;
  };
  requestAnimationFrame(tick);
};
const calc = () => {
  const a = +inputs.along.value, m = +inputs.manut.value, c = +inputs.cli.value, mes = +inputs.mes.value;
  Object.values(inputs).forEach(i => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min)) * 100 + '%'));
  $('o-along').textContent = brl(a);
  $('o-manut').textContent = brl(m);
  $('o-cli').textContent = c;
  $('o-mes').textContent = mes;
  const porCliente = a + m * mes;
  const total = porCliente * c;
  animateNumber($('r-total'), total);
  const max = Math.max(total, PLANO_PRINCIPAL) * 1.1;
  $('r-bar').style.width = (total / max) * 100 + '%';
  $('r-mark').style.left = (PLANO_PRINCIPAL / max) * 100 + '%';
  const precisa = Math.ceil(PLANO_PRINCIPAL / porCliente);
  const lucro = total - PLANO_PRINCIPAL;
  $('r-note').innerHTML = lucro >= 0
    ? `O plano se paga com <b>${precisa} cliente${precisa > 1 ? 's' : ''}</b>. Sobram <b>${brl(lucro)}</b>, e elas continuam voltando.`
    : `Com esses números, o plano se paga com <b>${precisa} clientes novas</b>.`;
};
if (inputs.along) {
  Object.values(inputs).forEach(i => i.addEventListener('input', calc));
  onceVisible($('r-total'), calc, 0.5);
}
