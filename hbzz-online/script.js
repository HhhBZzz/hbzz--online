const nav = document.querySelector('.site-nav');
const menuButton = document.querySelector('.menu-button');
const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

menuButton?.addEventListener('click', () => {
  const isOpen = nav?.classList.toggle('open') || false;
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    nav?.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

initContactForm();

const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href') || ''))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-35% 0px -55% 0px', threshold: 0.01 });

sections.forEach((section) => sectionObserver.observe(section));

const gsapInstance = window.gsap;
const scrollTrigger = window.ScrollTrigger;

if (gsapInstance && scrollTrigger) {
  gsapInstance.registerPlugin(scrollTrigger);
}

if (gsapInstance && !reduceMotion) {
  const lenis = initLenis();
  initAnchorScroll(lenis);
  initHeroSequence();
  initHeroParallax();
  initHeroMarquee();
  initScrollReveals();
  initTerminalTyping();
  initMagneticHover();

  window.addEventListener('load', () => {
    scrollTrigger?.refresh();
  }, { once: true });
} else {
  revealStaticHero();
  initFallbackReveal();
}

function initLenis() {
  if (!window.Lenis || !scrollTrigger) return null;

  document.documentElement.classList.add('lenis');

  const lenis = new window.Lenis({
    duration: 1.08,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.86,
    touchMultiplier: 1.2
  });

  lenis.on('scroll', scrollTrigger.update);

  gsapInstance.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsapInstance.ticker.lagSmoothing(0);

  return lenis;
}

function initAnchorScroll(lenis) {
  if (!lenis) return;

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      lenis.scrollTo(target, {
        duration: 1,
        easing: (t) => 1 - Math.pow(1 - t, 3)
      });
    });
  });
}

function initHeroSequence() {
  const tvMask = document.querySelector('#tv-mask');
  if (tvMask) {
    tvMask.style.animation = 'none';
  }

  const startTimeline = () => {
    buildHeroTimeline();
  };

  const fontReady = document.fonts?.ready || Promise.resolve();
  const fontTimeout = new Promise((resolve) => {
    window.setTimeout(resolve, 900);
  });

  Promise.race([fontReady, fontTimeout]).then(startTimeline);
}

function buildHeroTimeline() {
  const heroTitle = document.querySelector('[data-split-hero]');
  const kicker = document.querySelector('.hero-type-kicker');
  const tvMask = document.querySelector('#tv-mask');
  const tvLine = document.querySelector('#tv-mask .tv-line');
  const badges = '.hero-mini-badge, .hero-ink-cta, .hero-deco';
  const split = window.SplitType && heroTitle
    ? new window.SplitType(heroTitle, { types: 'lines, words, chars', tagName: 'span' })
    : null;

  if (split?.lines?.length) {
    gsapInstance.set(split.lines, { overflow: 'hidden' });
  }

  gsapInstance.set(['.hero-type-layer', '.hero-type-kicker', '.hero-type-title'], { autoAlpha: 1 });
  gsapInstance.set(badges, { autoAlpha: 0 });

  if (split?.chars?.length) {
    gsapInstance.set(split.chars, {
      autoAlpha: 0,
      y: 30,
      x: (index) => (index % 2 ? -14 : 16),
      rotation: (index) => (index % 2 ? -7 : 8),
      skewX: (index) => (index % 2 ? -12 : 12),
      transformOrigin: '50% 100%'
    });
  }

  const timeline = gsapInstance.timeline({
    defaults: {
      ease: 'power4.out'
    }
  });

  timeline.addLabel('powerOn', 0);

  if (tvMask && tvLine) {
    timeline
      .set(tvMask, { autoAlpha: 1, display: 'grid' }, 'powerOn')
      .set(tvLine, {
        autoAlpha: 0,
        scaleX: 0,
        scaleY: 0.01,
        transformOrigin: '50% 50%'
      }, 'powerOn')
      .to(tvLine, {
        autoAlpha: 1,
        scaleX: 1,
        duration: 0.08,
        ease: 'power4.out'
      }, 'powerOn+=0.04')
      .to(tvLine, {
        scaleY: 1,
        backgroundColor: '#E5B235',
        duration: 0.34,
        ease: 'power4.inOut'
      }, 'powerOn+=0.12')
      .to(tvMask, {
        autoAlpha: 0,
        duration: 0.12,
        ease: 'power4.out'
      }, 'powerOn+=0.42')
      .set(tvMask, { display: 'none' }, 'powerOn+=0.54');
  }

  timeline
    .addLabel('hardSell', 'powerOn+=0.56')
    .call(() => {
      document.body.classList.add('is-tv-glitch');
      kicker?.classList.add('rgb-split');
      heroTitle?.classList.add('rgb-split');
    }, null, 'hardSell')
    .set(kicker, {
      autoAlpha: 1,
      scale: 1.5,
      x: -18,
      y: -2,
      skewX: -10,
      textShadow: '-5px 0 rgba(0, 220, 255, 0.85), 5px 0 rgba(255, 33, 48, 0.82)'
    }, 'hardSell')
    .to(kicker, {
      scale: 1,
      x: 0,
      y: 0,
      skewX: -10,
      duration: 0.28,
      ease: 'bounce.out'
    }, 'hardSell+=0.02')
    .to(kicker, {
      x: '+=5',
      duration: 0.035,
      repeat: 3,
      yoyo: true,
      ease: 'none'
    }, 'hardSell+=0.03')
    .to(kicker, {
      textShadow: '0px 0px 0 rgba(0, 0, 0, 0)',
      duration: 0.08,
      ease: 'none'
    }, 'hardSell+=0.22')
    .addLabel('titleReveal', '+=1')
    .set(heroTitle, { autoAlpha: 1 }, 'titleReveal');

  if (split?.chars?.length) {
    timeline.to(split.chars, {
      autoAlpha: 1,
      x: 0,
      y: 0,
      rotation: 0,
      skewX: 0,
      duration: 0.2,
      ease: 'back.out(3)',
      stagger: {
        each: 0.03,
        from: 'start'
      }
    }, 'titleReveal+=0.02');
  } else {
    timeline.fromTo('.hero-type-title', {
      autoAlpha: 0,
      y: 30,
      skewX: 12
    }, {
      autoAlpha: 1,
      y: 0,
      skewX: 0,
      duration: 0.36,
      ease: 'back.out(3)'
    }, 'titleReveal+=0.02');
  }

  addFlicker(timeline, badges, 'titleReveal+=0.34');

  timeline
    .to('.hero-person', {
      x: 9,
      duration: 0.04,
      repeat: 3,
      yoyo: true,
      ease: 'none'
    }, 'titleReveal+=0.42')
    .call(() => {
      document.body.classList.remove('is-tv-glitch');
      kicker?.classList.remove('rgb-split');
      heroTitle?.classList.remove('rgb-split');
    }, null, 'titleReveal+=0.76');
}

function addFlicker(timeline, targets, position) {
  timeline
    .set(targets, { autoAlpha: 1 }, position)
    .set(targets, { autoAlpha: 0 }, '+=0.045')
    .set(targets, { autoAlpha: 1 }, '+=0.045')
    .set(targets, { autoAlpha: 0 }, '+=0.045')
    .set(targets, { autoAlpha: 1 }, '+=0.045')
    .to(targets, {
      x: (index) => (index % 2 ? 4 : -4),
      duration: 0.035,
      repeat: 1,
      yoyo: true,
      ease: 'none'
    }, '<');
}

function initHeroParallax() {
  const hero = document.querySelector('.hero-poster');
  const portrait = document.querySelector('.hero-person');

  if (!hero || !portrait) return;

  const clamp = gsapInstance.utils.clamp(-15, 15);
  const rotationClamp = gsapInstance.utils.clamp(-5, 5);
  const movePortraitX = gsapInstance.quickTo(portrait, 'x', { duration: 0.55, ease: 'power3.out' });
  const movePortraitY = gsapInstance.quickTo(portrait, 'y', { duration: 0.55, ease: 'power3.out' });
  const rotatePortraitX = gsapInstance.quickTo(portrait, 'rotationX', { duration: 0.5, ease: 'power3.out' });
  const rotatePortraitY = gsapInstance.quickTo(portrait, 'rotationY', { duration: 0.5, ease: 'power3.out' });

  gsapInstance.set(portrait, {
    transformPerspective: 900,
    transformOrigin: '56% 66%'
  });

  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;

    const rect = hero.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    const portraitRect = portrait.getBoundingClientRect();
    const isOverPortrait = event.clientX >= portraitRect.left
      && event.clientX <= portraitRect.right
      && event.clientY >= portraitRect.top
      && event.clientY <= portraitRect.bottom;
    const x = clamp(relX * 30);
    const y = clamp(relY * 30);
    const rotationY = rotationClamp(relX * 10);
    const rotationX = rotationClamp(relY * -10);

    movePortraitX(x);
    movePortraitY(y * 0.72);
    rotatePortraitY(rotationY);
    rotatePortraitX(rotationX);
    portrait.classList.toggle('is-hover-glitch', isOverPortrait);
  }, { passive: true });

  portrait.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    portrait.classList.add('is-hover-glitch');
  }, { passive: true });

  portrait.addEventListener('pointerleave', () => {
    portrait.classList.remove('is-hover-glitch');
  });

  hero.addEventListener('pointerleave', () => {
    portrait.classList.remove('is-hover-glitch');
    movePortraitX(0);
    movePortraitY(0);
    rotatePortraitX(0);
    rotatePortraitY(0);
  });

  if (scrollTrigger) {
    gsapInstance.to(portrait, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 1
      }
    });
  }
}

function initHeroMarquee() {
  const track = document.querySelector('.hero-marquee-track');
  if (!track) return;

  gsapInstance.to(track, {
    xPercent: -50,
    duration: 18,
    ease: 'none',
    repeat: -1
  });
}

function initScrollReveals() {
  if (!scrollTrigger) {
    initFallbackReveal();
    return;
  }

  gsapInstance.utils.toArray('.reveal:not(.case-card)').forEach((element) => {
    gsapInstance.from(element, {
      autoAlpha: 0,
      y: 28,
      duration: 0.72,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 86%',
        once: true
      }
    });
  });

  const cards = gsapInstance.utils.toArray('.case-card');
  if (cards.length) {
    gsapInstance.fromTo(cards, {
      autoAlpha: 0,
      y: 46,
      boxShadow: '0px 0px 0 rgba(24, 22, 16, 0)'
    }, {
      autoAlpha: 1,
      y: 0,
      boxShadow: '10px 10px 0 rgba(24, 22, 16, 0.24)',
      duration: 0.78,
      ease: 'power3.out',
      stagger: 0.2,
      scrollTrigger: {
        trigger: '.case-grid',
        start: 'top 82%',
        once: true
      }
    });
  }
}

function initTerminalTyping() {
  if (!scrollTrigger) return;

  const terminal = document.querySelector('.skills-band');
  const targets = gsapInstance.utils.toArray('[data-terminal-type]');
  if (!terminal || !targets.length) return;

  targets.forEach((element) => {
    element.dataset.terminalText = element.textContent.trim();
  });

  scrollTrigger.create({
    trigger: terminal,
    start: 'top 72%',
    once: true,
    onEnter: () => {
      targets.forEach((element, index) => {
        typeTerminalText(element, index * 0.11);
      });
    }
  });
}

function typeTerminalText(element, delay) {
  const text = element.dataset.terminalText || '';
  const proxy = { count: 0 };

  element.textContent = '';
  element.classList.add('is-typing');

  gsapInstance.to(proxy, {
    count: text.length,
    delay,
    duration: Math.max(0.34, text.length * 0.035),
    ease: 'none',
    onUpdate: () => {
      element.textContent = text.slice(0, Math.round(proxy.count));
    },
    onComplete: () => {
      element.textContent = text;
      element.classList.remove('is-typing');
      element.classList.add('is-typed');
    }
  });
}

function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const subject = encodeURIComponent(`Project inquiry from ${name || 'hbzz.online'}`);
    const body = encodeURIComponent([
      `Name: ${name}`,
      `Email: ${email}`,
      '',
      message
    ].join('\n'));

    window.location.href = `mailto:hbzz777@163.com?subject=${subject}&body=${body}`;
  });
}

function initMagneticHover() {
  const elements = gsapInstance.utils.toArray('[data-magnetic]');
  if (!elements.length) return;

  const reach = 40;
  const maxTravel = 15;
  const magnets = elements.map((element) => ({
    element,
    active: false,
    xTo: gsapInstance.quickTo(element, 'x', { duration: 0.34, ease: 'power3.out' }),
    yTo: gsapInstance.quickTo(element, 'y', { duration: 0.34, ease: 'power3.out' })
  }));

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;

    magnets.forEach((magnet) => {
      const rect = magnet.element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const inRange = Math.abs(dx) <= rect.width / 2 + reach
        && Math.abs(dy) <= rect.height / 2 + reach;

      if (inRange) {
        magnet.active = true;
        magnet.xTo(gsapInstance.utils.clamp(-maxTravel, maxTravel, dx * 0.22));
        magnet.yTo(gsapInstance.utils.clamp(-maxTravel, maxTravel, dy * 0.22));
        return;
      }

      if (magnet.active) {
        magnet.active = false;
        gsapInstance.to(magnet.element, {
          x: 0,
          y: 0,
          duration: 0.85,
          ease: 'elastic.out(1, 0.35)',
          overwrite: true
        });
      }
    });
  }, { passive: true });

  window.addEventListener('blur', () => {
    magnets.forEach((magnet) => {
      magnet.active = false;
      gsapInstance.to(magnet.element, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: true
      });
    });
  });
}

function revealStaticHero() {
  document.querySelector('#tv-mask')?.remove();
  document.querySelectorAll('.hero-type-layer, .hero-type-kicker, .hero-type-title, .hero-mini-badge, .hero-ink-cta, .hero-deco')
    .forEach((element) => {
      element.style.opacity = '1';
      element.style.visibility = 'visible';
    });
}

function initFallbackReveal() {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((node) => revealObserver.observe(node));
}
