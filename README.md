# Polisetty Prashanth Portfolio

A static, responsive engineering portfolio built with HTML, CSS and vanilla JavaScript.

## Local development

From the repository root:

```powershell
python -m http.server 4173
```

Open `http://localhost:4173`.

## Deployment

The repository is configured for Vercel. Import the repository in Vercel and deploy the root directory with no build command. Project routes are handled by the existing rewrites in `vercel.json`.

Do not publish or push without approval.

## Content updates

- Projects: `project-details.js`
- Page sections and links: `index.html`
- Theme and interaction behavior: `app.js`
- Design system and responsive styles: `style.css`
- Static assets: `assets/`

## Contact form

The existing Web3Forms integration remains in `app.js`. It uses a public form access key. Do not add private server credentials to this static repository.
