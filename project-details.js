(function () {
  'use strict';

  const projects = [
    {
      slug: 'paypilot-ai',
      title: 'PayPilot-AI · Agentic Commerce Platform',
      category: 'Agentic commerce',
      repoUrl: 'https://github.com/prashanthpolisetty/PayPilot-AI',
      liveUrl: '',
      technologies: ['Python 3.11', 'FastAPI', 'React 18', 'Vite', 'PostgreSQL', 'SQLite', 'SQLAlchemy', 'Gemini', 'Groq', 'Razorpay', 'Docker'],
      summary: "I built PayPilot for the Razorpay Buildathon to explore how much of checkout a shopper can delegate. The agent finds products and prepares a cart. The shopper decides whether to pay, and the backend checks exactly what they approved.",
      example: [
        "What if the cart changes after approval?",
        "Approved cart",
        "One keyboard for ₹2,500",
        "The shopper reviews the items and total, then approves this version of the cart.",
        "Changed cart",
        "A ₹700 mouse is added",
        "The total is now ₹3,200. The earlier approval belongs to a different cart version.",
        "The shopper must review the updated cart before checkout can continue."
      ],
      sections: [
        {
          "heading": "Turning a request into a cart",
          "paragraphs": [
            "A shopper might ask for a quiet keyboard for a shared office and mention a budget halfway through the conversation. That is easy for a person to follow, but a product search box usually expects a much narrower query. I wanted the agent to translate that request into something the store could actually fulfil.",
            "The search service uses SQL filters for constraints such as price. It ranks the remaining descriptions using TF-IDF and cosine similarity. That gives me a simple ranking I can inspect when a result looks odd. It also means a good product can be missed if the catalogue uses different words from the shopper."
          ]
        },
        {
          "heading": "Where I draw the line on automation",
          "paragraphs": [
            "The agent can suggest an accessory, but a product suggestion is only the beginning of checkout. The Python service reads the cart and merchant settings, checks current prices and stock, and applies quantity and spending limits. It returns specific reasons for a blocked order so the interface can explain what needs to change."
          ]
        },
        {
          "heading": "Why approval belongs to a cart version",
          "paragraphs": [
            "A yes in a chat can become ambiguous after an edit. I tied approval to the cart version so an earlier decision cannot silently carry over to a more expensive order. Even when the shopper approves, the backend still has to validate the purchase. A price change, for instance, calls for another review."
          ]
        },
        {
          "heading": "Following a test payment",
          "paragraphs": [
            "I use Razorpay in test mode. The backend verifies the payment signature and records incoming webhook events so it can recognise a repeated notification. That matters when a provider retries delivery after a slow response.",
            "The most useful test is to change one condition at a time. A stock issue should be distinguishable from a spending limit, and a repeated notification should leave the order in the same state. Those checks tell me more about checkout reliability than a successful product recommendation alone."
          ]
        }
      ],
      workflow: [
        "Start with a budget and a use case, then inspect the ranked products.",
        "Approve a test cart and change the quantity. Check whether the previous approval still applies.",
        "Review the policy decision and payment event history for the final cart."
      ],
      sourceLabel: "Checkout policy",
      sourceUrl: "https://github.com/prashanthpolisetty/PayPilot-AI/blob/main/backend/app/services/policy_engine.py",
      images: [
        {
          src: '/assets/projects/paypilot-commerce.svg',
          alt: 'PayPilot’s AI buyer chat next to the empty cart, payment recovery controls and audit timeline',
          caption: 'PayPilot’s opening screen, rendered from the React app before a shopper adds an item.'
        }
      ]
    },
    {
      slug: 'document-rag-chatbot',
      title: 'Document RAG Chatbot',
      category: 'Generative AI & RAG',
      repoUrl: 'https://github.com/prashanthpolisetty/RAG-bot',
      liveUrl: 'https://ragbotq.streamlit.app/',
      summary: "I built this chatbot for the moment when you find an answer in a long document and immediately wonder where it came from. You can ask a question in plain language, read the response and open the passages behind it.",
      technologies: [
        "Python",
        "Streamlit",
        "LangChain",
        "MiniLM",
        "ChromaDB",
        "Gemini",
        "PyMuPDF",
        "python-docx"
      ],
      example: [
        "Which deadline applies to the revised proposal?",
        "Original brief",
        "Submission closes on 12 May.",
        "A search for “submission deadline” can retrieve this passage even though the schedule changed.",
        "Revised brief",
        "The deadline moves to 19 May.",
        "Naming the revised file helps narrow the question. The quote lets the reader check which version supplied the date.",
        "I would check the file name and the quoted sentence before putting 19 May on my calendar."
      ],
      sections: [
        {
          "heading": "Why I wanted more than a summary",
          "paragraphs": [
            "When two files describe the same topic, a fluent answer can hide a small but important difference. I designed the interface around a question I would ask a person who had read both documents. Can you show me the sentence that led you to that conclusion?",
            "The upload step shows which files were indexed and flags skipped pages. That gives the reader a chance to catch a missing page before treating a partial answer as a complete one."
          ]
        },
        {
          "heading": "Keeping a path back to the page",
          "paragraphs": [
            "I extract PDFs one page at a time with PyMuPDF and keep the filename and page number with the text. For Word documents, I use python-docx to read paragraphs and tables. Images and scanned pages can go through Gemini for optical character recognition.",
            "LangChain splits text into chunks of up to 1,000 characters with 200 characters of overlap. That overlap gives a sentence near a boundary a better chance of staying with its context. MiniLM creates the embeddings locally, and ChromaDB holds the searchable collection for the session."
          ]
        },
        {
          "heading": "What happens when you ask a question",
          "paragraphs": [
            "For a typed question, the retriever selects up to eight passages. Gemini gets the question and those excerpts. I check that a cited passage exists and that the quote appears in it before showing the reference.",
            "A matching quote is useful, but a model can still misread it. I keep the excerpt available for inspection. If the app cannot establish supporting evidence, it can decline to answer."
          ]
        },
        {
          "heading": "The limits of a small retrieval window",
          "paragraphs": [
            "Searching a few passages keeps the request manageable, but a broad question can miss an entire file. For comparisons I recommend naming the documents and asking about one detail at a time. Successful repeated questions can reuse a cached response for the same session and index.",
            "The collection is session-specific. Selected excerpts and filenames still go to the generation provider, and scans may go to the OCR provider. I use sample files for public demonstrations."
          ]
        }
      ],
      workflow: [
        "Upload two short sample files with different dates and build the index.",
        "Ask which date belongs to the revised file. Expand Supporting passages and compare the quote.",
        "Ask for a detail neither file contains and see whether the app declines to answer."
      ],
      sourceLabel: "Streamlit application",
      sourceUrl: "https://github.com/prashanthpolisetty/RAG-bot/blob/main/rag-bot/app.py",
      images: []
    },
    {
      slug: 'hybrid-llm-hallucination-detection-mitigation',
      title: 'Hybrid LLM Hallucination Detection & Mitigation',
      category: 'Trustworthy AI',
      summary: "If an AI gives the same wrong answer three times, how would you know? I built this verifier to check the facts behind a response. It shows which claims the sources support, where they disagree and what the model would change.",
      repoUrl: "https://github.com/prashanthpolisetty/Hybrid-LLM-Hallucination-Detection",
      liveUrl: "https://huggingface.co/spaces/prash-24/hybrid-llm-verifier",
      technologies: [
        "Python",
        "Qwen 2.5 · 0.5B",
        "spaCy",
        "MiniLM",
        "DeBERTa-v3 NLI",
        "Gradio",
        "Hugging Face Spaces"
      ],
      sections: [
        {
          "heading": "Why I check one claim at a time",
          "paragraphs": [
            "A single answer can get the place right and the date wrong. Giving the whole paragraph one score leaves the reader guessing which part to trust. I wanted someone reading the answer to be able to point to a sentence, open its sources and decide whether the evidence holds up.",
            "The verifier keeps the first answer on screen and uses spaCy to split it into factual statements. That step runs locally, so extracting claims doesn’t require another request to the language model."
          ]
        },
        {
          "heading": "What the model repeats and what the sources say",
          "paragraphs": [
            "I use two checks because they catch different problems. First, I ask the model the same question again and compare the meaning of its answers. If the details keep changing, that’s a reason to look closer. A repeated mistake can still pass this check.",
            "At the same time, the verifier searches the web. MiniLM ranks passages by relevance. DeBERTa then compares each passage with the claim and decides whether it supports it, contradicts it or gives too little information. A page about Sydney can be relevant to a question about Australia without saying anything about its capital."
          ]
        },
        {
          "heading": "When to correct an answer",
          "paragraphs": [
            "A clear contradiction raises the risk for the original answer. The model receives the conflicting evidence and can suggest a correction. I run the revised claims through verification again and keep the original alongside the proposal so the reader can see exactly what changed.",
            "When retrieval fails or sources disagree, the app can leave a claim unverified. The support and contradiction bars show the strongest passage scores. They don’t tell you the probability that the entire answer is true."
          ]
        },
        {
          "heading": "Keeping the demo practical",
          "paragraphs": [
            "I grouped the two comparison samples into a single generation call and let web retrieval run alongside it. In a live test, the Australia question took two generation calls in total, including the draft. A correction can require more work.",
            "The public demo runs Qwen on Hugging Face Spaces. Visitors can see a draft while the checks run, then inspect the cited passages, generation count and time spent at each stage. Two pages from the same website count as one domain."
          ]
        },
        {
          "heading": "What I learned from evaluation",
          "paragraphs": [
            "In the original XGBoost experiment, the training code used the target labels to construct some of the consistency features. That gave the classifier information it wouldn’t have for a new question. I withdrew the accuracy claim and use evidence and consistency rules in the live demo.",
            "The next step is to measure consistency from independently generated answers and evaluate on questions held out from training. I would also test live retrieval separately, since a benchmark that supplies the relevant passage skips the challenge of finding it."
          ]
        }
      ],
      workflow: [
        "Open the demo and choose a sample question.",
        "Compare the draft with the claim verdicts and expand a cited passage.",
        "Check how many separate domains supplied the evidence. If the verdict is unknown, look for missing or conflicting sources."
      ],
      example: [
        "“Sydney is in Australia and is its capital.”",
        "Supported",
        "Sydney is in Australia.",
        "The location is correct. This part of the answer can stay.",
        "Contradicted",
        "Sydney is the capital.",
        "Australia’s capital is Canberra. The second claim needs a correction.",
        "Revised answer · Sydney is in Australia. Canberra is the national capital."
      ],
      sourceLabel: "Deployed code",
      sourceUrl: "https://github.com/prashanthpolisetty/Hybrid-LLM-Hallucination-Detection/tree/e8f85bfed58c5df5cedd92bea04e09d61f571862",
      images: []
    },
    {
      slug: 'ai-resume-analyzer',
      title: 'Resumate · AI Resume Analyzer',
      category: 'Full-stack application',
      repoUrl: 'https://github.com/prashanthpolisetty/AI-Resume-Analyzer',
      liveUrl: 'https://resumate-prashanth.onrender.com/',
      technologies: ['React', 'FastAPI', 'Python', 'Pydantic', 'PyMuPDF', 'python-docx'],
      summary: "When I tailor a résumé, a score alone gives me very little to work with. I built Resumate to show what the parser actually read, which requirements it found and how each part of the score changes when I edit a bullet.",
      example: [
        "Why does the sample résumé score 62 out of 100?",
        "Coverage",
        "3 of 5 skills match",
        "Python, FastAPI and SQL appear in both files. Docker and PostgreSQL appear only in the job description. Keyword coverage and skill coverage each reach 60%.",
        "Impact",
        "2 measurable outcomes",
        "The impact component starts at 45 and earns 12 points per recognised outcome. Two outcomes bring it to 69.",
        "The weighted result is 0.45 × 60 + 0.35 × 60 + 0.20 × 69 = 61.8, rounded to 62."
      ],
      sections: [
        {
          "heading": "Reading the résumé before judging it",
          "paragraphs": [
            "A résumé can look fine in a PDF viewer and still read badly when a program extracts the text. A two-column layout might put a project title next to the wrong description. If a tool only shows a low score, the applicant has no way to tell what went wrong.",
            "I made the extracted text part of the report. The FastAPI backend reads PDFs with PyMuPDF and Word files with python-docx. The React interface lets the user check the result before deciding what to rewrite."
          ]
        },
        {
          "heading": "Two different reasons to review a résumé",
          "paragraphs": [
            "When I have a job description, I want to know how closely my experience lines up with that role. The targeted check gives 45% of the score to keyword coverage, 35% to recognised skills and 20% to measurable outcomes. If the job description contains no recognised skills, keywords take the full 80% allocated to coverage.",
            "Without a target role, those weights would be misleading. The general review looks at structure, metrics, skills, action verbs and basic writing issues instead."
          ]
        },
        {
          "heading": "Keeping feedback separate from scoring",
          "paragraphs": [
            "I implemented the scoring rules in Python so the same inputs can be checked without a model key. Optional Gemini coaching can suggest ways to explain a project or prepare for an interview. Those suggestions have no influence on the calculated score."
          ]
        },
        {
          "heading": "What I would change after reading the sample",
          "paragraphs": [
            "If I had deployed a FastAPI service with Docker, I would explain where I used it and what problem it solved. If I had never used Docker, I would leave it off. A missing term can point to a genuine learning gap or simply to a project I explained poorly.",
            "The vocabulary is finite, so the matcher can miss synonyms. I use the report as a checklist for revisions. It cannot predict how a particular employer will screen an application."
          ]
        }
      ],
      workflow: [
        "Use the sample résumé and job description linked in the README.",
        "Inspect the extracted text and reproduce the 62-point example.",
        "Edit a single project bullet and compare the component scores."
      ],
      sourceLabel: "Scoring rules",
      sourceUrl: "https://github.com/prashanthpolisetty/AI-Resume-Analyzer/blob/main/backend/analyzer.py",
      images: [{src:'/assets/projects/resumate.png', alt:'Example report with two missing skills', caption:'Synthetic résumé scored against a five-skill job description.'}]
    },
    {
      slug: 'meeting-minutes-generator',
      title: 'Meeting Minutes Generator',
      category: 'AI meeting assistant',
      repoUrl: 'https://github.com/prashanthpolisetty/Meeting-minutes-Generator',
      liveUrl: 'https://meeting-minutes-frontend.onrender.com/',
      technologies: ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'FastAPI', 'Python', 'MongoDB', 'OpenAI Whisper', 'Groq', 'Google Gemini', 'SMTP'],
      summary: "I built this tool for the part of a meeting that often gets lost in a transcript. It turns a recording into a record of what the team agreed on, who took responsibility and which questions still need an answer.",
      example: [
        "“Let’s ship on Monday. I’ll send the test report on Friday.”",
        "Decision",
        "Release on Monday",
        "The release date belongs in the list of decisions. It describes what the team agreed to do.",
        "Action item",
        "Send the test report by Friday",
        "Friday is the deadline for the report. The word “I” alone doesn’t tell a reader who owns the task.",
        "I would check the speaker against the recording before assigning a name to that action."
      ],
      sections: [
        {
          "heading": "What I wanted to keep from the conversation",
          "paragraphs": [
            "A summary that says “the team discussed the release” is technically correct and almost useless the next morning. I wanted a teammate who missed the call to find the decision, the next task and its deadline without listening to the entire recording.",
            "I separated the overview, decisions and follow-up tasks in the report. That also makes it easier to spot missing details, such as a task with no clear owner."
          ]
        },
        {
          "heading": "Letting the upload finish first",
          "paragraphs": [
            "A long recording takes time to process. The FastAPI upload route creates a meeting record in MongoDB, returns the meeting ID and starts a background task. The React dashboard can show that the meeting is pending or processing while the backend works.",
            "The transcription service uses Whisper to convert speech to text. The minutes generator then works from the transcript. Keeping these steps separate helps me trace a wrong date back to the recording or to the way the model summarised it."
          ]
        },
        {
          "heading": "How the draft is chosen",
          "paragraphs": [
            "The pipeline supports a single candidate and a comparison path. With one candidate it can use that draft directly. When multiple candidates are configured, a judge model can select a result. That choice matters because every additional model adds time and another dependency.",
            "Even a well-written draft can turn a suggestion into a decision. I would check names, numbers and commitments against the original recording before relying on the minutes."
          ]
        },
        {
          "heading": "Separating a saved report from a delivered email",
          "paragraphs": [
            "The backend saves the selected minutes before attempting email delivery. If sending fails, it records an email error separately. A completed report can still be useful to the team even when a participant has received nothing.",
            "The application can send minutes automatically when recipients are supplied. For a demonstration I use a short fictional recording and leave the recipient list empty. The transcript may be processed by an external model provider."
          ]
        }
      ],
      workflow: [
        "Use a short synthetic recording with one decision and two different dates.",
        "Follow the meeting status, then compare the summary and action items with the original words.",
        "Check whether an uncertain owner or tentative deadline became a definite commitment."
      ],
      sourceLabel: "Processing pipeline",
      sourceUrl: "https://github.com/prashanthpolisetty/Meeting-minutes-Generator/blob/main/backend/services/processing_pipeline.py",
      images: [
        {
          src: '/assets/projects/meeting-dashboard.png',
          alt: 'Meeting Minutes Generator dashboard screenshot from the repository',
          caption: 'Workspace dashboard screenshot included in the repository.'
        },
        {
          src: '/assets/projects/meeting-ai-comparison.png',
          alt: 'Meeting Minutes Generator AI comparison screen from the repository',
          caption: 'AI comparison view documented in the repository README.'
        },
        {
          src: '/assets/projects/meeting-workspace-summary.png',
          alt: 'Meeting Minutes Generator executive summary screen from the repository',
          caption: 'Generated executive summary view documented in the repository README.'
        }
      ]
    },
    {
      slug: 'binance-trading-bot',
      title: 'Binance Futures Testnet Trading Bot',
      category: 'Trading tools',
      repoUrl: 'https://github.com/prashanthpolisetty/binance-trading-bot',
      liveUrl: '',
      technologies: ['Python', 'Binance Futures Testnet API'],
      summary: "I built a Python command-line client to learn what happens between entering an order and receiving a response from an exchange. It uses Binance Futures Testnet so I can inspect validation, API requests and order status in a simulated environment.",
      example: [
        "What happens when a limit order has no price?",
        "Local validation",
        "The command stops early",
        "The client recognises a limit order and reports the missing price before creating an API client.",
        "Exchange response",
        "A valid request can still be pending",
        "With the required fields present, the testnet can return an order ID and an initial status. That status may still be NEW.",
        "The order ID identifies the request. The status and executed quantity tell me what has actually happened."
      ],
      sections: [
        {
          "heading": "Why I chose a command line",
          "paragraphs": [
            "I wanted to see the exact inputs that produced each API response. A small command-line interface makes that easy. I can change one argument, repeat a test and compare the output without a dashboard hiding the request details.",
            "The user supplies the symbol, side, order type and quantity. The program handles submission and reports the result. It has no strategy for choosing when to trade."
          ]
        },
        {
          "heading": "Catching input mistakes early",
          "paragraphs": [
            "I used Python’s argparse for the required fields and separate validators for side, order type and quantity. A quantity of zero fails locally. A limit order also needs a price, which the command checks before creating the client.",
            "These checks cover common input mistakes. They do not implement every exchange rule. A request that passes locally can still be rejected for a symbol-specific precision or size requirement."
          ]
        },
        {
          "heading": "Why I kept two request paths",
          "paragraphs": [
            "The market request sends the symbol, side, type and quantity. The limit request adds a price and a good-till-cancelled instruction. Keeping the two branches visible helps me compare the submitted fields with the API contract when I investigate an error."
          ]
        },
        {
          "heading": "Reading the response carefully",
          "paragraphs": [
            "The part I pay closest attention to is the status. An exchange can accept a limit order and leave it open. The client prints the order ID and status, along with the executed quantity and average price when available. It logs requests, responses and exceptions for later inspection.",
            "The output is a snapshot taken at submission. A useful next improvement would be a separate status lookup by order ID, especially when a connection drops and the final outcome is uncertain."
          ]
        }
      ],
      workflow: [
        "Read the two testnet examples in the README and compare their required fields.",
        "Trace a missing limit price from argument parsing to the local error.",
        "Compare the response fields with the order request. Check which fields describe execution."
      ],
      sourceLabel: "Command-line client",
      sourceUrl: "https://github.com/prashanthpolisetty/binance-trading-bot/blob/main/cli.py",
      images: []
    }
  ];

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));

  const renderSection = (section) => `
    <section class="project-detail-block">
      <h2>${escapeHtml(section.heading)}</h2>
      ${(section.paragraphs || []).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}
      ${(section.items || []).length ? `<ul>${section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
    </section>
  `;

  const renderGallery = (images) => images.length ? `
    <section class="project-gallery" aria-labelledby="project-gallery-title">
      <div class="detail-section-heading">
        <span class="section-subtitle">From the repository</span>
        <h2 id="project-gallery-title">Inside the application</h2>
      </div>
      <div class="project-gallery-grid">
        ${images.map((image) => `
          <figure class="project-gallery-item">
            <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" loading="lazy" decoding="async">
            <figcaption>${escapeHtml(image.caption)}</figcaption>
          </figure>
        `).join('')}
      </div>
    </section>
  ` : '';

  const renderLinks = (project) => {
    const links = [];
    if (project.repoUrl) {
      links.push(`<a class="button ${project.liveUrl ? 'button-secondary' : 'button-primary'}" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">View GitHub ↗</a>`);
    }
    if (project.liveUrl) {
      links.unshift(`<a class="button button-primary" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer">Open live app ↗</a>`);
    }
    return links.length ? `<div class="project-detail-actions">${links.join('')}</div>` : '';
  };

  window.PORTFOLIO_PROJECTS = projects;
  window.renderProjectDetail = function renderProjectDetail(slug) {
    const main = document.querySelector('main');
    if (!main) return;

    document.body.classList.add('project-detail-page');
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) skipLink.href = '#project-detail';

    const project = projects.find((item) => item.slug === slug);
    if (!project) {
      document.title = 'Project not found | Polisetty Prashanth';
      main.innerHTML = `
        <section class="project-detail-section" id="project-detail">
          <div class="container project-not-found">
            <h1>Project not found</h1>
            <p>This project page is not available.</p>
            <a class="button button-primary" href="/#projects">Back to all projects</a>
          </div>
        </section>
      `;
      return;
    }

    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '/#projects');
    });
    const order = ["hybrid-llm-hallucination-detection-mitigation","paypilot-ai","document-rag-chatbot","ai-resume-analyzer","meeting-minutes-generator","binance-trading-bot"];
    const next = projects.find(p => p.slug === order[(order.indexOf(slug) + 1) % order.length]);
    document.title = `${project.title} | Polisetty Prashanth`;
    const description = project.summary.slice(0, 155);
    const descriptionMeta = document.querySelector('meta[name="description"]');
    const openGraphTitle = document.querySelector('meta[property="og:title"]');
    const openGraphDescription = document.querySelector('meta[property="og:description"]');
    const openGraphUrl = document.querySelector('meta[property="og:url"]');
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    if (descriptionMeta) descriptionMeta.content = description;
    if (openGraphTitle) openGraphTitle.content = project.title;
    if (openGraphDescription) openGraphDescription.content = description;
    if (openGraphUrl) openGraphUrl.content = new URL(`/${project.slug}`, openGraphUrl.content).href;
    if (twitterTitle) twitterTitle.content = project.title;
    if (twitterDescription) twitterDescription.content = description;

    main.id = 'main-content';
    main.innerHTML = `
      <section class="project-detail-section project-story" id="project-detail" aria-labelledby="project-detail-title">
        <div class="container">
          <a class="project-back-link" href="/#projects">← All projects</a>
          <header class="project-detail-header">
            <span class="project-detail-category">${escapeHtml(project.category)}</span>
            <h1 id="project-detail-title">${escapeHtml(project.title)}</h1>
            <p class="project-detail-lead">${escapeHtml(project.summary)}</p>
            ${renderLinks(project)}
          </header>

          <section class="worked" id="example" aria-labelledby="example-title">
            <span class="eyebrow">Worked example</span>
            <h2 id="example-title">${escapeHtml(project.example[0])}</h2>
            <div class="claim-pair">
              ${[1,4].map((n,i) => `<article>
                <small>0${i+1} / ${escapeHtml(project.example[n])}</small>
                <h3>${escapeHtml(project.example[n+1])}</h3>
                <p>${escapeHtml(project.example[n+2])}</p>
              </article>`).join('')}
            </div>
            <p>${escapeHtml(project.example[7])}</p>
          </section>
          <div class="project-detail-layout">
            <div class="project-detail-content">
              ${project.sections.map(renderSection).join('')}
              <section class="project-detail-block project-workflow">
                <h2>What to check</h2>
                <ol>${project.workflow.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
              </section>
            </div>
            <aside class="project-detail-sidebar" aria-label="Project technologies">
              <h2>${project.slug.startsWith('hybrid-') ? 'Live demo stack' : 'Technology stack'}</h2>
              <ul class="project-detail-tech">
                ${project.technologies.map((technology) => `<li>${escapeHtml(technology)}</li>`).join('')}
              </ul>
              <h2>Project references</h2>
              <a href="${escapeHtml(project.repoUrl)}/blob/main/README.md" target="_blank" rel="noopener noreferrer">Project README ↗</a>
              <a href="${escapeHtml(project.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.sourceLabel)} ↗</a>
            </aside>
          </div>
          ${renderGallery(project.images)}
          <nav class="story-next" aria-label="Browse projects">
            <a class="button button-secondary" href="/#projects">All projects</a>
            <a href="/${escapeHtml(next.slug)}"><small>Next project</small>${escapeHtml(next.title)} →</a>
          </nav>
        </div>
      </section>
    `;
  };
})();
