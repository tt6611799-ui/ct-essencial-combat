/* CT Essencial Combat — interações sem dependências */
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const backTop = document.querySelector('.back-top');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- WhatsApp: monta o link oficial em todos os CTAs ---- */
  const whatsappNumber = '5575981789140';
  const whatsappMessage = encodeURIComponent('Olá, encontrei o site do CT Essencial Combat e gostaria de agendar uma aula experimental.');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;
  document.querySelectorAll('.wa-link').forEach(link => {
    link.href = whatsappUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
  });

  /* ---- menu mobile ---- */
  const closeMenu = () => {
    nav.classList.remove('open'); document.body.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Abrir menu');
    menuButton.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-bars"/></svg>';
  };
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menuButton.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#i-${open ? 'xmark' : 'bars'}"/></svg>`;
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

  /* ---- header ao rolar + botão voltar ao topo + progresso de leitura ---- */
  const readProgress = document.querySelector('#readProgress');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 30);
    backTop.classList.toggle('visible', scrollY > 650);
    if (readProgress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      readProgress.style.width = `${max > 0 ? Math.min(scrollY / max, 1) * 100 : 0}%`;
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  backTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

  /* ---- nav ativa conforme a seção visível ---- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...nav.querySelectorAll('a')];
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), { rootMargin: '-35% 0px -55%' });
  sections.forEach(section => sectionObserver.observe(section));

  /* ---- revelação ao rolar, com leve escalonamento por grupo ---- */
  const groups = new Map();
  document.querySelectorAll('[data-reveal]').forEach(el => {
    const parent = el.parentElement;
    const index = groups.has(parent) ? groups.get(parent) : 0;
    groups.set(parent, index + 1);
    el.style.transitionDelay = reducedMotion ? '0ms' : `${Math.min(index, 5) * 90}ms`;
  });
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); revealObserver.unobserve(entry.target); }
  }), { threshold: .14 });
  document.querySelectorAll('[data-reveal]').forEach(item => reducedMotion ? item.classList.add('in') : revealObserver.observe(item));

  /* ---- vídeos ----
     A fonte é escolhida aqui, e não por <source media>, porque esse atributo
     só é garantido dentro de <picture>: navegadores como o Safari podem ignorá-lo
     e servir o arquivo pequeno também no desktop.

     Sobre o autoplay: o iOS bloqueia quando o Modo de Baixo Consumo está ligado.
     Não dá para forçar — mas o bloqueio cai assim que a pessoa interage com a
     página. Então o vídeo é mantido no lugar (nunca vira imagem fixa) e a
     reprodução é tentada de novo a cada toque, rolagem ou volta para a aba.
     O botão de play nativo do iOS fica escondido pelo CSS. */
  document.querySelectorAll('.js-video').forEach(video => {
    const noCelular = innerWidth <= 760;
    const fonte = noCelular ? video.dataset.mobile : video.dataset.desktop;
    // o vídeo do celular tem recorte próprio; a capa precisa acompanhar
    if (noCelular && video.dataset.posterMobile) video.poster = video.dataset.posterMobile;

    // quem pediu menos movimento no sistema recebe só a imagem de capa
    if (reducedMotion) {
      const img = document.createElement('img');
      img.src = video.getAttribute('poster');
      img.alt = video.getAttribute('aria-label') || '';
      img.className = video.className.replace('js-video', '').trim();
      if (video.id) img.id = video.id;
      if (video.hasAttribute('aria-hidden')) img.setAttribute('aria-hidden', 'true');
      video.replaceWith(img);
      return;
    }

    const tentar = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
    const gatilhos = ['touchstart', 'pointerdown', 'scroll', 'keydown'];
    const soltar = () => gatilhos.forEach(e => removeEventListener(e, aoInteragir));
    function aoInteragir() { if (video.paused) tentar(); }

    const iniciar = () => {
      if (fonte && !video.src) video.src = fonte;
      tentar();
      video.addEventListener('playing', soltar, { once: true });
      gatilhos.forEach(e => addEventListener(e, aoInteragir, { passive: true }));
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && video.paused) tentar();
      });
    };

    // Só o vídeo da primeira tela baixa de imediato. Os de baixo esperam chegar
    // perto da viewport — a capa aparece enquanto isso, então nada fica vazio.
    if (video.getBoundingClientRect().top < innerHeight) {
      iniciar(); return;
    }

    let carregado = false;
    const carregarUmaVez = () => {
      if (carregado) return;
      carregado = true;
      observador.disconnect();
      removeEventListener('scroll', aoRolar);
      iniciar();
    };
    // rede de segurança: se o IntersectionObserver não disparar por qualquer motivo,
    // a checagem por rolagem garante que o vídeo ainda assim carregue
    const aoRolar = () => {
      if (video.getBoundingClientRect().top < innerHeight + 300) carregarUmaVez();
    };
    const observador = new IntersectionObserver(entradas => {
      if (entradas[0].isIntersecting) carregarUmaVez();
    }, { rootMargin: '300px 0px' });
    observador.observe(video);
    addEventListener('scroll', aoRolar, { passive: true });
  });

  /* ---- hero: paralaxe suave + brilho seguindo o cursor ---- */
  const heroGlow = document.querySelector('#heroGlow');
  const hero = document.querySelector('.hero');
  if (hero && !reducedMotion) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(scrollY, 900);
        // busca a cada quadro porque o vídeo pode ter virado imagem de capa
        const media = document.querySelector('#heroMedia');
        if (media) media.style.transform = `translateY(${y * 0.18}px) scale(${1 + y * 0.0002})`;
        ticking = false;
      });
    }, { passive: true });
    hero.addEventListener('pointermove', e => {
      const rect = hero.getBoundingClientRect();
      heroGlow.style.setProperty('--gx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      heroGlow.style.setProperty('--gy', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    });
  }

  /* ---- FAQ: acordeão com altura animada, um item por vez ---- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const button = item.querySelector('button');
    const panel = item.querySelector('.faq-panel');
    panel.style.maxHeight = item.classList.contains('open') ? panel.scrollHeight + 'px' : '0px';
    button.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(open => {
        open.classList.remove('open');
        open.querySelector('button').setAttribute('aria-expanded', 'false');
        open.querySelector('.faq-panel').style.maxHeight = '0px';
      });
      if (willOpen) {
        item.classList.add('open');
        button.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* ---- horários: destaca o dia de hoje ---- */
  const todayIndex = new Date().getDay(); // 0 = domingo ... 6 = sábado
  const todayRow = document.querySelector(`.class-schedule tr[data-day="${todayIndex}"]`);
  if (todayRow) todayRow.classList.add('today');
});
