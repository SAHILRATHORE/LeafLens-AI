# LeafLens AI — Secure Backend Edition 🌿

A plant-identification app that preserves the original LeafLens interface and uses a Node.js/Express backend to keep the Gemini API key out of browser code.

## Features
- Same plant-photo upload, drag-and-drop, camera capture, preview and result layout
- Browser-side image resizing before upload
- Server-side Gemini API call; the API key is read only from `.env`
- Server-side image type and 2 MB size validation
- Request rate limiting, Helmet security headers, generic client-facing provider errors
- Configurable Gemini model

## Requirements
- Node.js 20 or newer (uses native `fetch` and `AbortSignal.timeout`)
- A Gemini API key from Google AI Studio

## Run locally
1. Extract the project.
2. Open a terminal in the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create your local environment file:
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell, use:
   ```powershell
   Copy-Item .env.example .env
   ```
5. Edit `.env` and set `GEMINI_API_KEY` to your real key. Optionally change `GEMINI_MODEL`.
6. Start the server:
   ```bash
   npm start
   ```
7. Open **http://localhost:3000**. Do not open `public/index.html` directly as a file.

## Environment variables
| Variable | Purpose | Default |
|---|---|---|
| `GEMINI_API_KEY` | Private Gemini API key | Required |
| `GEMINI_MODEL` | Gemini model identifier | `gemini-3.1-flash-lite` |
| `PORT` | HTTP server port | `3000` |

Confirm that the configured model is available to your Gemini API key and account. If not, set `GEMINI_MODEL` to a currently supported model available in Google AI Studio.

## API
`POST /api/identify`

- Content type: `multipart/form-data`
- Field: `image`
- Accepted formats: JPEG, PNG, WEBP
- Maximum upload size: 2 MB
- Success response: `{ "plant": { ... } }`
- Errors are returned as `{ "error": "..." }`

The server currently limits each IP to 10 identification requests per 15-minute window. Tune the limit in `server.js` for your deployment and expected traffic. For production behind a reverse proxy, configure Express `trust proxy` only for your actual proxy topology so IP-based rate limiting remains meaningful.

## Security notes
- The real key belongs only in `.env`, never in `public/`, frontend JavaScript, HTML, or a committed config file.
- `.env` is excluded by `.gitignore`. Commit `.env.example`, not `.env`.
- Never paste the real API key into source control or share it in screenshots.
- Restrict the key to the Gemini API where supported; configure quota/billing alerts and rotate the key if it is exposed.
- Rate limiting is a basic abuse control, not authentication or a complete production abuse-prevention system. Consider CAPTCHA, user authentication, monitoring, and a persistent rate-limit store for a public high-traffic deployment.
- Serve the app over HTTPS in production.
- Do not deploy this Express backend as a static-only GitHub Pages site. Use a Node-capable host (for example, Render, Railway, Fly.io, or a VPS) and configure environment variables in that host's dashboard.

## Project structure
```text
LeafLens-AI-Secure/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```
