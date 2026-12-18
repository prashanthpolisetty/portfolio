# Ask Prashanth

The portfolio opens the guide on demand. Run `node build-guide.cjs` and `node test-guide.mjs` with Node 22.12+ before previewing locally. Vercel builds guide.json from the published index.html and project-details.js at deploy time. Keep the index public-only. For changes to career interests, introduction, aliases or hiring examples, also review build-guide.cjs and guide.mjs.

The browser retrieves profile facts and exact project topics locally. Other project questions can go to [the dedicated Space](https://huggingface.co/spaces/prash-24/ask-prashanth/tree/main) with a public project slug and a passage ID. The Space loads the published guide.json, caches its index for up to five minutes, embeds with MiniLM and asks Qwen to select a passage. Only a matching current project passage can replace the local result. No visitor uploads, payment access, keys or conversation history are required.

The browser displays an excerpt during longer calls and keeps local results on errors or after a 12-second timeout. Responses can be cached in page memory. Clearing the panel clears the browser cache and project context. The Space keeps a bounded in-memory result cache, and hosting providers may log requests. Do not submit confidential information.

Test the launcher on the home page and a project page. Check an ambiguous follow-up, a reset, a question with no support, and quoted evidence. Relevance can still be wrong even when the quote is authentic. Read the linked case study for the full context.
