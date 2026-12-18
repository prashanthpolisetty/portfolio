(function () {
  'use strict';

  const projects = [
    {
      slug: 'paypilot-ai',
      title: 'PayPilot-AI: Agentic Commerce Platform',
      category: 'Agentic commerce',
      summary: 'An AI-native merchant commerce platform that lets an AI buyer discover catalog products and build a cart while deterministic services retain control of prices, policy checks, approval, and payment execution.',
      repoUrl: 'https://github.com/prashanthpolisetty/PayPilot-AI',
      liveUrl: '',
      technologies: ['Python 3.11', 'FastAPI', 'React 18', 'Vite', 'PostgreSQL', 'SQLite', 'SQLAlchemy', 'Gemini', 'Groq', 'Razorpay', 'Docker'],
      sections: [
        {
          heading: 'Conversational discovery',
          paragraphs: ['The buyer agent extracts a shopper’s intent and constraints, searches the merchant catalog with semantic retrieval, and can propose a relevant add-on. The README describes this as an 18-step agentic commerce pipeline.'],
          items: ['Natural-language intent extraction', 'Catalog search with TF-IDF cosine similarity and SQL filtering', 'Contextual product recommendations and upsells']
        },
        {
          heading: 'Deterministic transaction controls',
          paragraphs: ['AI suggestions do not authorize money movement. Backend services calculate prices, check stock and policy limits, and require explicit approval for the current cart before creating a Razorpay test order.'],
          items: ['Transaction and daily-spend limits', 'Quantity and inventory checks', 'Human approval bound to the current cart version']
        },
        {
          heading: 'Payment security and operations',
          paragraphs: ['The backend verifies Razorpay payment signatures, handles webhooks idempotently, and records an audit trail. The repository also describes merchant policy controls and a telemetry dashboard.'],
          items: ['Server-side HMAC-SHA256 signature verification', 'Idempotent webhook processing', 'React merchant and commerce interfaces']
        }
      ],
      workflow: ['Understand the buyer request', 'Retrieve and rank catalog products', 'Build a cart and apply backend policy checks', 'Request explicit human approval', 'Create and verify a Razorpay test payment'],
      images: [
        {
          src: '/assets/projects/paypilot-hero.png',
          alt: 'Graphic from the PayPilot-AI frontend repository assets',
          caption: 'Frontend graphic included in the PayPilot-AI repository.'
        }
      ]
    },
    {
      slug: 'document-rag-chatbot',
      title: 'Document RAG Chatbot',
      category: 'Generative AI & RAG',
      summary: 'A Streamlit document Q&A application that retrieves passages from uploaded files and uses the retrieved context to answer questions with source citations.',
      repoUrl: 'https://github.com/prashanthpolisetty/RAG-bot',
      liveUrl: 'https://ragbotq.streamlit.app/',
      technologies: ['Python', 'Streamlit', 'LangChain', 'Sentence Transformers', 'all-MiniLM-L6-v2', 'ChromaDB', 'Gemini API', 'PyPDF2', 'python-docx'],
      sections: [
        {
          heading: 'Document ingestion and indexing',
          paragraphs: ['The repository supports PDF, DOCX, and text inputs. Format-specific parsers extract the text, then LangChain splits it into overlapping chunks for indexing.'],
          items: ['700-character chunks with 100-character overlap', 'Local all-MiniLM-L6-v2 embedding generation', 'Persistent ChromaDB vector storage']
        },
        {
          heading: 'Grounded question answering',
          paragraphs: ['A question is embedded and matched against the stored chunks. The top five relevant passages are placed in the prompt sent to Gemini, which is instructed to answer from that context and cite its sources.'],
          items: ['Similarity retrieval from the local vector store', 'Context-grounded Gemini answers', 'The README describes refusing questions that cannot be answered from the uploaded documents']
        },
        {
          heading: 'Local-first indexing',
          paragraphs: ['Embedding generation runs locally on the CPU, keeping indexing independent of a cloud embedding API. The Gemini API is used for question answering.']
        }
      ],
      workflow: ['Upload a PDF, DOCX, or text file', 'Extract and split document text', 'Create local embeddings and persist them in ChromaDB', 'Retrieve the most relevant chunks for a question', 'Generate a context-grounded answer with citations'],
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
      images: []
    },
    {
      slug: 'ai-resume-analyzer',
      title: 'Resumate · AI Resume Analyzer',
      category: 'Full-stack application',
      summary: 'Upload a résumé to check its structure or compare it with a specific role. The report shows which terms matched and where evidence is missing.',
      repoUrl: 'https://github.com/prashanthpolisetty/AI-Resume-Analyzer',
      liveUrl: 'https://resumate-prashanth.onrender.com/',
      technologies: ['React', 'FastAPI', 'Python', 'Pydantic', 'PyMuPDF', 'python-docx'],
      sections: [
        {heading: 'Why show the extracted text?', paragraphs: ['A parser can miss content in a complex layout. The text preview helps users distinguish a missing skill from a parsing problem before editing a résumé.']},
        {heading: 'A worked example', paragraphs: ['The sample résumé mentions Python, FastAPI and SQL. The job also asks for Docker and PostgreSQL. Three out of five terms match. With two measurable outcomes the sample earns 62/100. This is a revision guide, not a hiring prediction.']},
        {heading: 'Design decisions', paragraphs: ['The React interface calls a FastAPI service. Rules calculate the score so identical inputs give repeatable results. The free demo processes files on the server without saving reports. Self-hosted users can opt into Gemini coaching and SQLite history.']}
      ],
      workflow: ['Extract text from PDF, DOCX or TXT', 'Check the structure or compare against a job description', 'Show the matched terms, gaps and suggestions'],
      images: [{src:'/assets/projects/resumate.png', alt:'Example report with two missing skills', caption:'Synthetic résumé scored against a five-skill job description.'}]
    },
    {
      slug: 'meeting-minutes-generator',
      title: 'Meeting Minutes Generator',
      category: 'AI meeting assistant',
      summary: 'An AI meeting assistant that transcribes audio locally, creates structured minutes with cloud LLMs, and emails the results to meeting participants.',
      repoUrl: 'https://github.com/prashanthpolisetty/Meeting-minutes-Generator',
      liveUrl: 'https://meeting-minutes-frontend.onrender.com/',
      technologies: ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'FastAPI', 'Python', 'MongoDB', 'OpenAI Whisper', 'Groq', 'Google Gemini', 'SMTP'],
      sections: [
        {
          heading: 'Audio-to-minutes pipeline',
          paragraphs: ['Users upload meeting audio through the dashboard. The backend prepares the audio and runs OpenAI Whisper locally, then sends the transcript to cloud LLMs to produce structured meeting information.'],
          items: ['Meeting summary and agenda', 'Key decisions', 'Action items with tasks, owners, and deadlines']
        },
        {
          heading: 'Model comparison and delivery',
          paragraphs: ['The repository describes generating candidate minutes with multiple LLMs and using a judge model to select a result. Completed minutes are stored with meeting metadata in MongoDB and can be sent to participants in a formatted email.']
        },
        {
          heading: 'Dashboard and history',
          paragraphs: ['The React dashboard supports audio uploads, processing status, meeting history, and views of generated summaries and decisions.']
        }
      ],
      workflow: ['Upload a meeting recording', 'Normalize and transcribe audio locally with Whisper', 'Generate structured minutes with cloud LLMs', 'Compare candidate outputs and select a result', 'Store meeting records and email the minutes'],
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
      summary: 'A Python command-line tool that submits market and limit orders to the Binance Futures USDT-M Testnet.',
      repoUrl: 'https://github.com/prashanthpolisetty/binance-trading-bot',
      liveUrl: '',
      technologies: ['Python', 'Binance Futures Testnet API'],
      sections: [
        {
          heading: 'Command-line order entry',
          paragraphs: ['The CLI accepts a trading symbol, side, order type, quantity, and—when placing a limit order—a price. The README documents examples for market and limit orders.']
        },
        {
          heading: 'Validation and logging',
          paragraphs: ['The repository describes input validation, error handling, and request/response logging. API credentials are configured for the Binance Futures Testnet through environment variables.']
        },
        {
          heading: 'Testnet-only workflow',
          paragraphs: ['The documented setup and examples target the Binance Futures Testnet. The README notes that credentials should be for the testnet environment.']
        }
      ],
      workflow: ['Configure Futures Testnet API credentials', 'Provide symbol, side, type, and quantity to the CLI', 'Provide a price for limit orders', 'Validate inputs and submit the testnet order', 'Record request and response details in the application log'],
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
        <h2 id="project-gallery-title">Project images</h2>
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
      links.push(`<a class="btn btn-primary" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer"><i class="fa-brands fa-github" aria-hidden="true"></i> View source repository</a>`);
    }
    if (project.liveUrl) {
      links.push(`<a class="btn btn-outline" href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Open live app</a>`);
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
            <a class="btn btn-primary" href="/#projects">Back to all projects</a>
          </div>
        </section>
      `;
      return;
    }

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
      <section class="project-detail-section${project.slug.startsWith('hybrid-') ? ' verifier-story' : ''}" id="project-detail" aria-labelledby="project-detail-title">
        <div class="container">
          <a class="project-back-link" href="/#projects"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> All projects</a>
          <header class="project-detail-header">
            <span class="project-detail-category">${escapeHtml(project.category)}</span>
            <h1 id="project-detail-title">${escapeHtml(project.title)}</h1>
            <p class="project-detail-lead">${escapeHtml(project.summary)}</p>
            ${renderLinks(project)}
          </header>

          ${project.slug.startsWith('hybrid-') ? `
          <section class="worked" id="example" aria-labelledby="example-title">
            <span class="eyebrow">Illustrative example</span>
            <h2 id="example-title">“Sydney is in Australia and is its capital.”</h2>
            <div class="claim-pair">
              <article><small>01 / Supported</small><h3>Sydney is in Australia.</h3><p>The location is correct. This part of the answer can stay.</p></article>
              <article><small>02 / Contradicted</small><h3>Sydney is the capital.</h3><p>Australia’s capital is Canberra. The second claim needs a correction.</p></article>
            </div>
            <p><strong>Revised answer</strong> · Sydney is in Australia. Canberra is the national capital.</p>
          </section>` : ''}
          <div class="project-detail-layout">
            <div class="project-detail-content">
              ${project.sections.map(renderSection).join('')}
              <section class="project-detail-block project-workflow">
                <h2>${project.slug.startsWith('hybrid-') ? 'Try the verifier' : 'How the project works'}</h2>
                <ol>${project.workflow.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
              </section>
            </div>
            <aside class="project-detail-sidebar" aria-label="Project technologies">
              <h2>${project.slug.startsWith('hybrid-') ? 'Live demo stack' : 'Technology stack'}</h2>
              <ul class="project-detail-tech">
                ${project.technologies.map((technology) => `<li>${escapeHtml(technology)}</li>`).join('')}
              </ul>
              ${project.slug.startsWith('hybrid-') ? `
                <h2>Project references</h2>
                <a href="${escapeHtml(project.repoUrl)}/blob/main/README.md" target="_blank" rel="noopener noreferrer">Project README ↗</a>
                <a href="${escapeHtml(project.repoUrl)}/tree/e8f85bfed58c5df5cedd92bea04e09d61f571862" target="_blank" rel="noopener noreferrer">Deployed code ↗</a>` : ''}
            </aside>
          </div>
          ${renderGallery(project.images)}
        </div>
      </section>
    `;
  };
})();
