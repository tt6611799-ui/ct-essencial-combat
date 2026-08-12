/* CT Essencial Combat — interações sem dependências */
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  const backTop = document.querySelector('.back-top');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const whatsappMessage = encodeURIComponent('Olá, encontrei o site do CT Essencial Combat e gostaria de agendar uma aula experimental.');
  const whatsappNumber = '5575981789140';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  document.querySelectorAll('.wa-link').forEach(link => { link.href = whatsappUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'; });

  const closeMenu = () => {
    nav.classList.remove('open'); document.body.classList.remove('menu-open');
    menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Abrir menu');
    menuButton.innerHTML = '<i class="fa-solid fa-bars"></i>';
  };
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menuButton.innerHTML = `<i class="fa-solid fa-${open ? 'xmark' : 'bars'}"></i>`;
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 30); backTop.classList.toggle('visible', scrollY > 650);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  backTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...nav.querySelectorAll('a')];
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), { rootMargin: '-35% 0px -55%' });
  sections.forEach(section => sectionObserver.observe(section));

  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(item => reducedMotion ? item.classList.add('visible') : revealObserver.observe(item));

  // FAQ: apenas um item aberto por vez.
  document.querySelectorAll('.faq-item button').forEach(button => button.addEventListener('click', () => {
    const willOpen = button.getAttribute('aria-expanded') !== 'true';
    document.querySelectorAll('.faq-item button').forEach(other => {
      const answer = other.closest('.faq-item').querySelector('.faq-answer');
      other.setAttribute('aria-expanded', 'false'); other.querySelector('i').className = 'fa-solid fa-plus'; answer.hidden = true;
    });
    if (willOpen) { const answer = button.closest('.faq-item').querySelector('.faq-answer'); button.setAttribute('aria-expanded', 'true'); button.querySelector('i').className = 'fa-solid fa-minus'; answer.hidden = false; }
  }));

  // Carrossel acessível com autoplay, teclado, pausa e gesto horizontal.
  const carousel = document.querySelector('.carousel');
  const track = carousel.querySelector('.carousel-track');
  const slides = [...carousel.querySelectorAll('.testimonial')];
  const dotsWrap = carousel.querySelector('.carousel-dots');
  let current = 0, timer, touchStart = 0;
  slides.forEach((_, index) => { const dot = document.createElement('button'); dot.type = 'button'; dot.setAttribute('role', 'tab'); dot.setAttribute('aria-label', `Exibir depoimento ${index + 1}`); dot.addEventListener('click', () => showSlide(index)); dotsWrap.append(dot); });
  const dots = [...dotsWrap.children];
  function showSlide(index) { current = (index + slides.length) % slides.length; track.style.transform = `translateX(-${current * 100}%)`; slides.forEach((s, i) => { s.classList.toggle('is-active', i === current); s.setAttribute('aria-hidden', String(i !== current)); }); dots.forEach((d, i) => { d.classList.toggle('active', i === current); d.setAttribute('aria-selected', String(i === current)); }); }
  const startAutoplay = () => { if (!reducedMotion) timer = setInterval(() => showSlide(current + 1), 6500); };
  const stopAutoplay = () => clearInterval(timer);
  carousel.querySelector('.carousel-prev').addEventListener('click', () => showSlide(current - 1)); carousel.querySelector('.carousel-next').addEventListener('click', () => showSlide(current + 1));
  carousel.addEventListener('mouseenter', stopAutoplay); carousel.addEventListener('mouseleave', startAutoplay); carousel.addEventListener('focusin', stopAutoplay); carousel.addEventListener('focusout', startAutoplay);
  carousel.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showSlide(current - 1); if (e.key === 'ArrowRight') showSlide(current + 1); });
  carousel.addEventListener('touchstart', e => touchStart = e.changedTouches[0].clientX, { passive: true }); carousel.addEventListener('touchend', e => { const delta = e.changedTouches[0].clientX - touchStart; if (Math.abs(delta) > 45) showSlide(current + (delta < 0 ? 1 : -1)); }, { passive: true });
  showSlide(0); startAutoplay();

  // Lightbox da galeria.
  const lightbox = document.querySelector('.lightbox'); const lightboxImg = lightbox.querySelector('img'); const caption = lightbox.querySelector('figcaption'); const galleryItems = [...document.querySelectorAll('.gallery-item')]; let galleryIndex = 0; let lastFocus;
  function openLightbox(index) { galleryIndex = (index + galleryItems.length) % galleryItems.length; const image = galleryItems[galleryIndex].querySelector('img'); lightboxImg.src = image.src; lightboxImg.alt = image.alt; caption.textContent = image.alt; lightbox.hidden = false; document.body.classList.add('modal-open'); lightbox.querySelector('.lightbox-close').focus(); }
  function closeLightbox() { lightbox.hidden = true; document.body.classList.remove('modal-open'); if (lastFocus) lastFocus.focus(); }
  galleryItems.forEach((item, index) => item.addEventListener('click', () => { lastFocus = item; openLightbox(index); }));
  lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox); lightbox.querySelector('.lightbox-prev').addEventListener('click', () => openLightbox(galleryIndex - 1)); lightbox.querySelector('.lightbox-next').addEventListener('click', () => openLightbox(galleryIndex + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => { if (lightbox.hidden) return; if (e.key === 'Escape') closeLightbox(); if (e.key === 'ArrowLeft') openLightbox(galleryIndex - 1); if (e.key === 'ArrowRight') openLightbox(galleryIndex + 1); });

  // Validação e encaminhamento da solicitação para o WhatsApp oficial.
  const form = document.querySelector('#contact-form');
  form.addEventListener('submit', event => {
    event.preventDefault(); let valid = true;
    form.querySelectorAll('[required]').forEach(field => { const error = field.closest('label').querySelector('.error'); let message = ''; if (field.type === 'checkbox' && !field.checked) message = 'É necessário aceitar para continuar.'; else if (!field.value.trim()) message = 'Preencha este campo.'; else if (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(field.value)) message = 'Digite um e-mail válido.'; field.classList.toggle('invalid', Boolean(message)); error.textContent = message; if (message) valid = false; });
    const status = form.querySelector('#form-status');
    if (valid) {
      const data = new FormData(form);
      const requestMessage = encodeURIComponent(`Olá, encontrei o site do CT Essencial Combat e gostaria de solicitar uma aula experimental.\n\nNome: ${data.get('nome')}\nTelefone: ${data.get('telefone')}\nE-mail: ${data.get('email')}\nModalidade: ${data.get('modalidade')}\nMelhor período: ${data.get('periodo')}\nMensagem: ${data.get('mensagem') || 'Não informada'}`);
      status.textContent = 'Solicitação pronta. Abrindo o WhatsApp para você confirmar o envio.';
      status.style.color = '#16753c';
      window.open(`https://wa.me/${whatsappNumber}?text=${requestMessage}`, '_blank', 'noopener,noreferrer');
    } else { status.textContent = 'Revise os campos indicados.'; status.style.color = '#b3261e'; form.querySelector('.invalid')?.focus(); }
  });
});
