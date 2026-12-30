(function () {
  'use strict';

  // Open deep links directly. Smooth scrolling is for subsequent navigation.
  if (location.hash) {
    document.documentElement.style.scrollBehavior = 'auto';
    window.addEventListener('pageshow', () => requestAnimationFrame(() => {
      document.documentElement.style.removeProperty('scroll-behavior');
    }), {once:true});
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const pathSlug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (pathSlug && pathSlug !== 'index.html') {
      await import('/project-details.js');
      window.renderProjectDetail(pathSlug);
      document.querySelector('link[rel="canonical"]').href = new URL(location.pathname, document.querySelector('link[rel="canonical"]').href);
      if (location.hash === '#example') document.getElementById('example')?.scrollIntoView();
    } else {
      initProjectFilters();
      initContactForm();
      initReveal();
      initNeuralP();
    }
    initNavigation();
    initTheme();
    initAssistant();
    initTerminal();
  });

  function initNavigation() {
    const navbar = document.getElementById('navbar');
    const toggle = document.getElementById('menuToggle');
    const links = document.getElementById('navLinks');
    if (navbar && links) {
      if (document.body.classList.contains('project-detail-page')) {
        links.querySelector('.active')?.classList.remove('active');
        links.querySelector('[href="/#projects"]').classList.add('active');
      }
      const sections = [...links.querySelectorAll('a')].map(link => ({
        link, section: document.getElementById(link.hash.slice(1))
      })).filter(item => item.section);
      let current;
      const update = () => {
        const scrolled = window.scrollY > 8;
        const active = sections.findLast(item => item.section.getBoundingClientRect().top <= innerHeight * .35);
        navbar.classList.toggle('scrolled', scrolled);
        if (current === active) return;
        for (const item of sections) {
          item.link.classList.toggle('active', item === active);
          if (item === active) item.link.setAttribute('aria-current', 'location');
          else item.link.removeAttribute('aria-current');
        }
        current = active;
      };
      // ResizeObserver runs after layout, including on the initial page render.
      if (window.ResizeObserver) new ResizeObserver(update).observe(document.body);
      else requestAnimationFrame(update);
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
    }
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const open = toggle.classList.toggle('open');
        links.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        if (open) {
          window.setTimeout(() => links.querySelector('a')?.focus(), 50);
        }
      });
      links.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
        toggle.classList.remove('open');
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }));
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && links.classList.contains('open')) {
          toggle.classList.remove('open');
          links.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.focus();
        }
      });
    }

  }

  function initTheme() {
    const button = document.getElementById('themeToggle');
    if (!button) return;
    const saved = localStorage.getItem('portfolio-theme');
    const preferred = 'dark';
    const apply = (theme) => {
      if (theme === 'light') document.documentElement.setAttribute('data-theme', 'light');
      else document.documentElement.removeAttribute('data-theme');
      button.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    };
    apply(saved || preferred);
    button.addEventListener('click', () => {
      const next = document.documentElement.hasAttribute('data-theme') ? 'dark' : 'light';
      apply(next);
      localStorage.setItem('portfolio-theme', next);
    });
  }

  function initProjectFilters() {
    const grid = document.querySelector('.project-grid');
    const controls = document.querySelector('.project-controls');
    const [previous, next, rotation] = controls.querySelectorAll('button');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const buttons = [...document.querySelectorAll('.filter-button')];
    const cards = [...grid.querySelectorAll('.project-card')];
    let slides = cards;
    let index = 0;
    grid.classList.add('carousel');
    grid.setAttribute('aria-roledescription', 'carousel');
    grid.tabIndex = 0;

    let inView = false, paused = reduced.matches, timer;
    function schedule() {
      clearTimeout(timer);
      if (paused || !inView || document.hidden || slides.length < 2) return;
      if (grid.matches(':focus-within') || grid.querySelector('.current details[open]')) return;
      timer = setTimeout(() => show(index + 1), 6500);
    }
    function setPaused(value) {
      paused = value;
      rotation.title = paused ? 'Start automatic rotation' : 'Pause automatic rotation';
      rotation.setAttribute('aria-label', rotation.title);
      rotation.querySelector('path').setAttribute('d', paused ? 'M7 4l12 8-12 8Z' : 'M8 5v14M16 5v14');
      schedule();
    }
    setPaused(paused);
    rotation.addEventListener('click', () => setPaused(!paused));
    reduced.addEventListener('change', () => setPaused(reduced.matches));
    document.addEventListener('visibilitychange', schedule);
    grid.addEventListener('focusin', schedule);
    grid.addEventListener('focusout', () => queueMicrotask(schedule));
    grid.addEventListener('toggle', schedule, true);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= .35;
        schedule();
      }, {threshold: .35}).observe(grid);
    }

    function show(position) {
      const total = slides.length;
      index = (position + total) % total;
      controls.hidden = total < 2;
      slides.forEach((card, i) => {
        const distance = (i - index + total) % total;
        const side = distance === 1 ? 1 : distance === total - 1 && distance ? -1 : 0;
        card.style.setProperty('--side', side);
        card.classList.toggle('current', i === index);
        card.classList.toggle('side', !!side);
        card.setAttribute('aria-hidden', String(i !== index));
        for (const child of card.children) child.inert = i !== index;
      });
      schedule();
    }
    buttons.forEach(button => button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      buttons.forEach(item => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      slides = cards.filter(card => {
        const match = filter === 'all' || card.dataset.category.split(/\s+/).includes(filter);
        card.classList.toggle('hidden', !match);
        return match;
      });
      show(0);
    }));
    previous.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    grid.addEventListener('click', event => {
      const side = event.target.closest('.side');
      if (side) {
        event.preventDefault();
        show(slides.indexOf(side));
      }
    });
    grid.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      grid.focus({preventScroll: true});
      show(index + (event.key === 'ArrowLeft' ? -1 : 1));
    });
    let start;
    grid.addEventListener('touchstart', event => { start = event.touches[0]; }, {passive: true});
    grid.addEventListener('touchend', event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
        show(index + (dx < 0 ? 1 : -1));
      }
      start = null;
    }, {passive: true});
    show(0);
  }

  function initNeuralP() {
    const button = document.querySelector('.neural-p');
    let reset;
    button.addEventListener('click', () => {
      button.classList.add('activated');
      clearTimeout(reset);
      reset = setTimeout(() => button.classList.remove('activated'), 1350);
    });
    function load() {
      import('./js/neural-hero.js')
        .then(module => module.start(button))
        .catch(() => button.classList.remove('ready'));
    }
    if (!location.hash || location.hash === '#hero') return load();
    // A visitor following a direct project or contact link may never see the hero.
    const view = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      view.disconnect();
      load();
    });
    window.addEventListener('pageshow', () => {
      requestAnimationFrame(() => view.observe(button));
    }, {once:true});
  }

  function initReveal() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    initGlobe(reduced);
    if (!('IntersectionObserver' in window) || reduced.matches) return;
    initSectionBuilds(reduced);
  }

  // The cursor and the real content share one timeline. The frame is a sibling
  // so the content's clip never cuts off the cursor or the measurement tags.
  function initSectionBuilds(reduced) {
    if (!Element.prototype.animate) return;
    const targets = [...document.querySelectorAll([
      '.section-heading h2', '.about-facts', '.about-copy p', '.timeline-item',
      '#projects .section-heading p', '.project-filters', '.project-grid',
      '.skills-grid article', '.journey-line', '.education-list article',
      '.certifications h2', '.certifications article', '.activity-grid article',
      '.contact-grid h2', '.contact-grid > div > p', '.contact-details',
      '.contact-form', '.signature'
    ].join(','))];
    const colors = ['#ffae60', '#65deff', '#ff8bac', '#92eb9a', '#c3a2ff', '#ffda62'];
    const names = ['Layout', 'Type', 'Design', 'Build', 'Style', 'Render'];
    const running = new Map();

    function finish(target) {
      running.get(target)?.();
      target.dataset.reveal = 'visible';
    }

    // Keep line breaks and inline emphasis intact as the text appears.
    function typeText(target) {
      const heading = target.matches('h2');
      const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT);
      const nodes = [], units = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      if (heading) target.setAttribute('aria-label', nodes.map(node => node.data.trim()).join(' '));
      for (const node of nodes) {
        const run = document.createDocumentFragment();
        const parts = heading ? node.data : node.data.split(/(\s+)/);
        for (const part of parts) {
          if (!part.trim()) { run.append(part); continue; }
          const span = document.createElement('span');
          span.className = heading ? 'typing-letter' : 'typing-word';
          span.textContent = part;
          units.push(span);
          run.append(span);
        }
        node.replaceWith(run);
      }
      target.dataset.reveal = 'building';
      let frame, count = 0;
      const start = performance.now();
      const interval = Math.min(heading ? 80 : 38, 1250 / units.length);
      function type(now) {
        const next = Math.min(units.length, 1 + Math.floor((now - start) / interval));
        if (next > count) {
          if (heading) units[count - 1]?.classList.remove('caret');
          while (count < next) units[count++].classList.add('typed');
          if (heading) units[count - 1].classList.add('caret');
        }
        if (now - start >= interval * units.length + 110) finish(target);
        else frame = requestAnimationFrame(type);
      }
      running.set(target, () => {
        running.delete(target);
        cancelAnimationFrame(frame);
        units.forEach(span => span.replaceWith(span.firstChild));
        target.normalize();
        if (heading) target.removeAttribute('aria-label');
      });
      frame = requestAnimationFrame(type);
    }

    function build(target) {
      if (reduced.matches || target.matches(':focus-within, .journey-line, .signature')) {
        finish(target);
        return;
      }
      if (target.matches('h2, p')) return typeText(target);
      const section = target.closest('.section');
      const rect = target.getBoundingClientRect();
      const bounds = section.getBoundingClientRect();
      const card = target.matches('article, form, .project-grid');
      const index = targets.indexOf(target);
      const frame = document.createElement('div');
      frame.className = 'build-frame';
      frame.setAttribute('aria-hidden', 'true');
      frame.style.left = rect.left - bounds.left - section.clientLeft + 'px';
      frame.style.top = rect.top - bounds.top - section.clientTop + 'px';
      frame.style.width = rect.width + 'px';
      frame.style.height = rect.height + 'px';
      frame.style.setProperty('--label', colors[index % colors.length]);
      frame.innerHTML = '<div class="build-box"><span></span><small></small></div>' +
        '<div class="build-edge"></div><div class="build-pointer"><b></b></div>';
      const [box, edge, pointer] = frame.children;
      box.firstElementChild.textContent = card ? 'Frame' : 'Text';
      box.lastElementChild.textContent = Math.round(rect.width) + ' × ' + Math.round(rect.height);
      pointer.firstElementChild.textContent = names[index % names.length];
      section.append(frame);
      target.dataset.reveal = 'building';

      // Offset neighbours a little, including vertically stacked cards on phones.
      const delay = Math.round(200 * rect.left / innerWidth + 120 * Math.max(0, rect.top / innerHeight));
      const timing = { duration: 1270, delay, fill: 'both' };
      const animations = [];
      const play = (element, frames) => animations.push(element.animate(frames, timing));
      const point = (offset, x, y) => ({
        offset, transform: 'translate(' + x * rect.width + 'px,' + y * rect.height + 'px)'
      });
      const from = 'inset(0 -3px 100% -3px)';
      const to = 'inset(0 -3px 0 -3px)';
      const start = .42;
      const end = .86;
      play(target, [
        {offset: 0, clipPath: from}, {offset: start, clipPath: from},
        {offset: end, clipPath: to}, {offset: 1, clipPath: to}
      ]);
      play(box, [
        {offset: 0, opacity: 0, transform: 'scale(0)'},
        {offset: .12, opacity: 1, transform: 'scale(0)'},
        {offset: .34, opacity: 1, transform: 'scale(1)'},
        {offset: .74, opacity: 1, transform: 'scale(1)'},
        {offset: 1, opacity: 0, transform: 'scale(1)'}
      ]);
      play(pointer, [
        {...point(0, .2, .42), opacity: 0},
        {...point(.12, 0, 1), opacity: 1},
        point(.34, 1, 0),
        point(start, .74, 0),
        {...point(end, .74, 1), opacity: 1},
        {...point(1, .9, 1.08), opacity: 0}
      ]);
      const sweep = 'translateY(' + rect.height + 'px)';
      play(edge, [
        {offset: .34, opacity: 0, transform: 'none'},
        {offset: start, opacity: 1, transform: 'none'},
        {offset: end, opacity: 1, transform: sweep},
        {offset: 1, opacity: 0, transform: sweep}
      ]);
      running.set(target, () => {
        running.delete(target);
        animations.forEach(animation => animation.cancel());
        frame.remove();
      });
      animations[0].onfinish = () => finish(target);
    }

    let previousY = 0;
    let downward = false;
    window.addEventListener('pageshow', () => { downward = false; });
    window.addEventListener('scroll', () => {
      const y = Math.max(0, scrollY);
      if (y === previousY) return;
      downward = y > previousY;
      previousY = y;
      if (!downward) running.forEach((_, target) => finish(target));
    }, {passive: true});

    const enter = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, intersectionRatio} of entries) {
        if (!isIntersecting || intersectionRatio < .12 || target.dataset.reveal !== 'pending') continue;
        if (downward) build(target);
        else finish(target);
      }
    }, {threshold: .12, rootMargin: '0px 0px -52px'});
    // Re-arm only below the viewport. Completed sections above stay readable on the way back.
    const leave = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, boundingClientRect} of entries) {
        if (isIntersecting || reduced.matches || target.matches(':focus-within')) continue;
        if (boundingClientRect.bottom <= 0) finish(target);
        else {
          running.get(target)?.();
          target.dataset.reveal = 'pending';
        }
      }
    }, {rootMargin: '160px 0px'});
    targets.forEach(target => {
      target.dataset.reveal = 'pending';
      enter.observe(target);
      leave.observe(target);
    });
    document.addEventListener('focusin', event => {
      const target = event.target.closest('[data-reveal]');
      if (target) finish(target);
    });
    let width;
    window.addEventListener('resize', () => {
      // Mobile browsers change height as the address bar retracts during scrolling.
      if (innerWidth === width) return;
      width = innerWidth;
      running.forEach((_, target) => finish(target));
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) targets.forEach(finish);
    });
  }

  function initGlobe(reduced) {
    const canvas = document.querySelector('.particle-globe');
    let context;
    const colors = ['#ff504e', '#f6be4d', '#47c7e7', '#b28dfa', '#6ad9ad'];
    const points = Array.from({length: 230}, (_, i) => {
      const y = 1 - (i + .5) / 115;
      return {y, radius: Math.sqrt(1 - y*y), longitude: i * 2.39996, color: colors[i % colors.length]};
    });
    let frame, visible = false, tilt = 0;
    function draw(time = 0) {
      context.clearRect(0, 0, 500, 500);
      for (const point of points) {
        const angle = point.longitude + time * .00026 + tilt;
        const x = point.radius * Math.cos(angle);
        const z = point.radius * Math.sin(angle);
        context.fillStyle = point.color;
        context.globalAlpha = .66 + .33 * z;
        context.beginPath();
        context.arc(250 + 215*x, 250 + 215*(point.y*.94 + z*.341), 3.6 + 1.6*z, 0, 2*Math.PI);
        context.fill();
      }
      if (visible && !reduced.matches) frame = requestAnimationFrame(draw);
    }
    const update = () => {
      cancelAnimationFrame(frame);
      if (!visible) return;
      context ||= canvas.getContext('2d');
      if (context) draw();
    };
    canvas.addEventListener('pointermove', event => {
      if (!reduced.matches) tilt = event.offsetX / canvas.clientWidth - .5;
    });
    reduced.addEventListener('change', update);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        update();
      }).observe(canvas);
    } else {
      visible = true;
      update();
    }
  }

  function initAssistant() {
    const trigger = document.getElementById('aiTrigger');
    const drawer = document.getElementById('aiDrawer');
    const close = document.getElementById('aiClose');
    const form = document.getElementById('aiChatForm');
    const input = document.getElementById('aiChatInput');
    const messages = document.getElementById('aiMessages');
    if (!trigger || !drawer || !close || !form || !input || !messages) return;

    const setOpen = (open) => {
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      drawer.inert = !open;
      trigger.setAttribute('aria-expanded', String(open));
      if (open) input.focus({preventScroll:true});
      else trigger.focus({preventScroll:true});
    };
    trigger.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    close.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
    });

    let loading;
    form.onsubmit = e => e.preventDefault();
    trigger.addEventListener('click', () => {
      if (loading) return;
      loading = Promise.all([import('/guide.mjs'), fetch('/guide.json').then(r => r.json())])
        .then(([guide, rows]) => guide.start(drawer, rows))
        .catch(() => {
          messages.textContent = 'The guide could not load. Close and reopen to retry, or use the résumé below.';
          loading = null;
        });
    });
  }

  function initTerminal() {
    const trigger = document.getElementById('terminalTrigger');
    const dialog = document.getElementById('terminalDialog');
    const close = document.getElementById('terminalClose');
    const input = document.getElementById('terminalInput');
    const output = document.getElementById('terminalOutput');
    if (!trigger || !dialog || !close || !input || !output) return;
    const history = [];
    let historyIndex = 0;

    const open = () => {
      if (!dialog.open) dialog.showModal();
      window.setTimeout(() => input.focus(), 50);
    };
    trigger.addEventListener('click', open);
    close.addEventListener('click', () => dialog.close());
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    });

    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
    const commands = {
      resume: '<a href="/Prashanth_Polisetty_Resume.pdf" download>Download résumé</a>',
      help: 'help · resume · about · skills · projects · experience · education · github · leetcode · contact · clear',
      about: 'Polisetty Prashanth — AI Engineer and Python Developer, final-year CSE (AI & ML) student in Hyderabad.',
      skills: 'Generative AI/RAG, LangChain, Gemini, FastAPI, Python, Scikit-Learn, XGBoost, PostgreSQL, ChromaDB, Docker.',
      projects: '1. Hybrid LLM Hallucination Detection & Mitigation<br>2. PayPilot-AI<br>3. Document RAG Chatbot<br>4. AI Resume Analyzer<br>5. Meeting Minutes Generator<br>6. Binance Futures Testnet Trading Bot',
      experience: 'VRITTIFY AI (AI/ML Intern, 2026); Unified Mentor (ML Intern, 2025); Tata Advanced Systems Limited (Industrial Trainee, 2023).',
      education: 'B.Tech CSE (AI & ML), NGIT, 2024–2027, CGPA 8.31; CITD Diploma, 2020–2024, 74.15%; Navodaya High School, 2020, CGPA 9.8.',
      github: '<a href="https://github.com/prashanthpolisetty" target="_blank" rel="noopener noreferrer">github.com/prashanthpolisetty</a>',
      leetcode: '<a href="https://leetcode.com/u/polisetty_prashanth/" target="_blank" rel="noopener noreferrer">leetcode.com/u/polisetty_prashanth</a>',
      contact: '<a href="mailto:polisheetyprashanth246@gmail.com">polisheetyprashanth246@gmail.com</a>'
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp') {
        if (!history.length) return;
        historyIndex = Math.max(0, historyIndex - 1);
        input.value = history[historyIndex];
        event.preventDefault();
        return;
      }
      if (event.key === 'ArrowDown') {
        if (!history.length) return;
        historyIndex = Math.min(history.length, historyIndex + 1);
        input.value = historyIndex === history.length ? '' : history[historyIndex];
        event.preventDefault();
        return;
      }
      if (event.key !== 'Enter') return;
      const rawCommand = input.value.trim();
      const command = rawCommand.toLowerCase();
      input.value = '';
      if (!command) return;
      history.push(rawCommand);
      historyIndex = history.length;
      const prompt = document.createElement('div');
      prompt.textContent = `$ ${rawCommand}`;
      output.appendChild(prompt);
      if (command === 'clear') {
        output.innerHTML = '';
        return;
      }
      const response = document.createElement('div');
      if (Object.prototype.hasOwnProperty.call(commands, command)) {
        response.innerHTML = commands[command];
      } else {
        response.textContent = `command not found: ${rawCommand}. Type help for available commands.`;
      }
      output.appendChild(response);
      output.scrollTop = output.scrollHeight;
    });
  }

  function initContactForm() {
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    const submit = document.getElementById('submitBtn');
    if (!form || !status || !submit) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const subject = document.getElementById('subject').value.trim();
      const message = document.getElementById('message').value.trim();
      if (!name || !email || !subject || !message) {
        status.textContent = 'Please complete all fields.';
        return;
      }
      submit.disabled = true;
      submit.textContent = 'Sending…';
      status.textContent = '';
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            access_key: '95f54db0-e840-4bf4-8001-5cc45ee30019',
            name,
            email,
            subject,
            message,
            from_name: 'Portfolio Contact Form'
          })
        });
        const result = await response.json();
        if (response.ok && result.success) {
          form.reset();
          status.textContent = 'Thank you. Your message has been sent.';
        } else {
          status.textContent = result.message || 'Message could not be sent. Please email directly.';
        }
      } catch (_error) {
        status.textContent = 'Message could not be sent. Please email directly.';
      } finally {
        submit.disabled = false;
        submit.textContent = 'Send message';
      }
    });
  }
})();
