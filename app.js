(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const pathSlug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (pathSlug && pathSlug !== 'index.html' && window.renderProjectDetail) {
      window.renderProjectDetail(pathSlug);
      document.querySelector('link[rel="canonical"]').href = new URL(location.pathname, document.querySelector('link[rel="canonical"]').href);
      if (location.hash === '#example') document.getElementById('example')?.scrollIntoView();
    } else {
      initProjectFilters();
      initContactForm();
      initReveal();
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
    if (navbar) {
      const update = () => navbar.classList.toggle('scrolled', window.scrollY > 8);
      update();
      window.addEventListener('scroll', update, { passive: true });
    }
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const open = toggle.classList.toggle('open');
        links.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
      });
      links.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
        toggle.classList.remove('open');
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }));
    }

    if ('IntersectionObserver' in window) {
      const observers = new Map(Array.from(document.querySelectorAll('.nav-link')).map((link) => {
        const id = (link.getAttribute('href') || '').split('#')[1];
        return [id, link];
      }));
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          document.querySelectorAll('.nav-link').forEach((link) => link.classList.remove('active'));
          if (observers.get(entry.target.id)) observers.get(entry.target.id).classList.add('active');
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      ['hero', 'projects', 'experience', 'about', 'contact'].forEach((id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
      });
    }
  }

  function initTheme() {
    const button = document.getElementById('themeToggle');
    if (!button) return;
    const saved = localStorage.getItem('portfolio-theme');
    const preferred = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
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
    const buttons = Array.from(document.querySelectorAll('.filter-button'));
    const cards = Array.from(document.querySelectorAll('.project-card'));
    buttons.forEach((button) => button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      buttons.forEach((item) => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      cards.forEach((card) => {
        const categories = (card.dataset.category || '').split(/\s+/);
        card.classList.toggle('hidden', filter !== 'all' && !categories.includes(filter));
      });
    }));
  }

  function initReveal() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = document.querySelectorAll('.section-heading, .project-card, .timeline-item, .skills-grid article, .education-list article');
    targets.forEach((target) => target.setAttribute('data-reveal', 'pending'));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-reveal', 'visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    targets.forEach((target) => observer.observe(target));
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
      if (open) window.setTimeout(() => input.focus(), 100);
    };
    trigger.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    close.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
    });

    const answer = (question) => {
      const q = question.toLowerCase();
      if (/hallucin|self-consisten|nli|mitigat/.test(q)) return 'The Hybrid LLM Hallucination Detection and Mitigation project combines self-consistency across stochastic generations, external evidence retrieval, DeBERTa-v3 NLI verification and an XGBoost claim-risk score. It also re-prompts the LLM with verified evidence for high-risk claims. Verified evaluation results are documented in its <a href="/hybrid-llm-hallucination-detection-mitigation">case study</a>.';
      if (/resumate|resume analy/.test(q)) return 'Compare your résumé to a job description in the <a href="https://resumate-prashanth.onrender.com/">Resumate demo</a>. It uses rule-based scoring and does not save reports.';
      if (/resume|résumé|\bcv\b/.test(q)) return '<a href="/Prashanth_Polisetty_Resume.pdf" download>Download résumé</a>';
      if (/project|built|work|portfolio/.test(q)) return 'His main projects are the Hybrid LLM Hallucination Detection and Mitigation system, PayPilot-AI, Document RAG Chatbot, AI Resume Analyzer, Meeting Minutes Generator and a Binance Futures Testnet Trading Bot. Open the <a href="/#projects">projects section</a> for links.';
      if (/experience|intern|tata|mentor|vritt/.test(q)) return 'Prashanth was an AI/ML Intern at VRITTIFY AI (Jul–Oct 2026), previously a Machine Learning Intern at Unified Mentor (May–Jun 2025), and completed industrial engineering training at Tata Advanced Systems Limited in 2023.';
      if (/skill|technology|tech stack|languages|python/.test(q)) return 'His primary areas are Generative AI and RAG, machine learning, Python backend engineering, databases and vector stores. Technologies include LangChain, Gemini, FastAPI, Python, Scikit-Learn, XGBoost, PostgreSQL, ChromaDB and Docker.';
      if (/available|internship|opportunit|role|contact|email/.test(q)) return 'He is available for internships and full-time opportunities in AI engineering, Generative AI and Python software development. Email <a href="mailto:polisheetyprashanth246@gmail.com">polisheetyprashanth246@gmail.com</a> or use the <a href="/#contact">contact form</a>.';
      return 'I can answer verified questions about Prashanth’s projects, technical skills, experience, education and contact details. Try one of the suggested questions.';
    };

    const send = (text) => {
      const user = document.createElement('div');
      user.className = 'chat-message user';
      user.textContent = text;
      messages.appendChild(user);
      const bot = document.createElement('div');
      bot.className = 'chat-message assistant';
      bot.innerHTML = answer(text);
      messages.appendChild(bot);
      messages.scrollTop = messages.scrollHeight;
    };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      send(text);
    });
    document.querySelectorAll('.quick-prompts button').forEach((button) => button.addEventListener('click', () => send(button.dataset.q)));
  }

  function initTerminal() {
    const trigger = document.getElementById('terminalTrigger');
    const dialog = document.getElementById('terminalDialog');
    const close = document.getElementById('terminalClose');
    const input = document.getElementById('terminalInput');
    const output = document.getElementById('terminalOutput');
    if (!trigger || !dialog || !close || !input || !output) return;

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
      if (event.key !== 'Enter') return;
      const rawCommand = input.value.trim();
      const command = rawCommand.toLowerCase();
      input.value = '';
      if (!command) return;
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
