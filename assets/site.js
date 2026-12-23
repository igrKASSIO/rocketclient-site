// ===== Rocket Client: animações do site =====
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = () => innerWidth > 980;

  // menu do celular
  const mb = $('.menu-btn'), links = $('.links');
  if (mb) mb.onclick = () => links.classList.toggle('open');
  $$('.links a').forEach((a) => a.addEventListener('click', () => links.classList.remove('open')));

  // títulos que sobem palavra por palavra
  $$('.split-words').forEach((el) => {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = p; s.style.setProperty('--i', i++);
          w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el);
  });

  // frase que acende conforme rola
  $$('.statement p').forEach((p) => {
    p.innerHTML = p.innerHTML.replace(/(<em>)?([^\s<]+)(<\/em>)?/g, (m, a, w, b) => `<span class="wd${a ? ' acc' : ''}">${w}</span>`);
  });

  // aparecer ao rolar
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .split-words').forEach((el) => io.observe(el));
  $$('[data-stagger]').forEach((g) => $$('.reveal', g).forEach((el, i) => el.style.setProperty('--d', (i * 0.08) + 's')));

  // luz que segue o mouse nos cartões
  $$('.card').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  // contadores
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suf || '', t0 = performance.now();
    const tick = (t) => { const k = Math.min(1, (t - t0) / 1600), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v + suf; if (k < 1) requestAnimationFrame(tick); };
    calm ? (el.textContent = to + suf) : requestAnimationFrame(tick);
  }), { threshold: 0.5 });
  $$('[data-count]').forEach((el) => cio.observe(el));

  // abas
  $$('.tabs').forEach((tabs) => {
    const glider = $('.glider', tabs), btns = $$('button', tabs);
    const move = (b) => { glider.style.left = b.offsetLeft + 'px'; glider.style.width = b.offsetWidth + 'px'; };
    const open = (b) => {
      btns.forEach((x) => x.classList.toggle('on', x === b));
      $$('.tab-panel').forEach((p) => p.classList.toggle('on', p.id === b.dataset.tab));
      move(b);
    };
    btns.forEach((b) => b.onclick = () => open(b));
    const start = btns.find((b) => b.dataset.auto && window.ROCKET_OS === b.dataset.auto) || btns[0];
    open(start); addEventListener('resize', () => move($('button.on', tabs)));
  });

  // lista com imagem fixa ao lado / passos com celular fixo
  function stepper(items, onChange) {
    if (!items.length) return;
    let cur = -1;
    const pick = () => {
      const mid = innerHeight * 0.5; let best = 0, bd = 1e9;
      items.forEach((el, i) => { const r = el.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
      if (best !== cur) { cur = best; items.forEach((el, i) => el.classList.toggle('on', i === best)); onChange(best); }
    };
    addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick); pick();
  }
  stepper($$('.feat'), (i) => $$('.feat-media .shot').forEach((s, k) => s.classList.toggle('on', k === i)));
  stepper($$('.g-step'), (i) => $$('.phone-pin .scr').forEach((s, k) => s.classList.toggle('on', k === i)));

  // efeitos ligados à rolagem
  const nav = $('nav'), bar = $('.progress'), heroShot = $('.hero .shot'), floats = $$('.float'), hs = $('.hscroll'), track = $('.cos-track');
  const words = $$('.statement .wd');
  function sizeH() { if (hs && track) hs.style.height = wide() ? (track.scrollWidth - innerWidth + innerHeight * 1.15) + 'px' : ''; }
  sizeH(); addEventListener('resize', sizeH); addEventListener('load', sizeH);
  let ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    if (nav) nav.classList.toggle('solid', y > 30);
    if (calm) return;
    if (heroShot && wide()) {
      const k = Math.min(1, y / (innerHeight * 0.8));
      heroShot.style.transform = `rotateY(${-14 * (1 - k)}deg) rotateX(${6 * (1 - k)}deg) scale(${0.96 + 0.06 * k}) translateY(${k * 30}px)`;
      floats.forEach((f, i) => { f.style.transform = `translateY(${-y * (0.15 + i * 0.07)}px)`; });
    }
    if (hs && track && wide()) {
      const r = hs.getBoundingClientRect(), max = track.scrollWidth - innerWidth;
      const k = Math.min(1, Math.max(0, -r.top / (hs.offsetHeight - innerHeight)));
      track.style.transform = `translateX(${-k * max}px)`;
    }
    if (words.length) {
      const p = words[0].closest('p').getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (innerHeight * 0.85 - p.top) / (p.height + innerHeight * 0.35)));
      const n = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // estrelas
  const c = $('#stars');
  if (c && !calm) {
    const g = c.getContext('2d'); let w, h, stars = [];
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; stars = Array.from({ length: Math.round(w * h / 8000) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + 0.2, z: Math.random() * 0.8 + 0.2, a: Math.random() * 6 })); };
    size(); addEventListener('resize', size);
    let lastY = scrollY;
    (function f() {
      const dy = scrollY - lastY; lastY = scrollY;
      g.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.y -= dy * s.z * 0.25 - s.z * 0.12; s.a += 0.02;
        if (s.y > h) { s.y -= h; s.x = Math.random() * w; } else if (s.y < 0) { s.y += h; s.x = Math.random() * w; }
        g.globalAlpha = (0.3 + Math.sin(s.a) * 0.25) * s.z + 0.1; g.fillStyle = '#d4e4ff';
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill();
      }
      requestAnimationFrame(f);
    })();
  }
})();
