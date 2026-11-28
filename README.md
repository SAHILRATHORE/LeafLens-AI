# 🌿 LeafLens AI — AI-Powered Plant Identification

LeafLens AI is an AI-powered plant identification application that helps users identify plants by uploading or capturing a photo. It uses Google's Gemini API to analyze plant images and provide identification results.

The application preserves the original LeafLens interface while using a secure Node.js and Express backend to protect the Gemini API key.

## ✨ Features

- **Plant Identification:** Identify plants using Google's Gemini AI.
- **Image Upload:** Upload plant photos from your device.
- **Drag and Drop:** Easily add images by dragging them into the upload area.
- **Camera Capture:** Capture plant photos directly using your camera.
- **Image Preview:** Preview selected images before submitting.
- **Image Optimization:** Resize images in the browser before uploading.
- **Secure Backend:** Gemini API requests are handled server-side.
- **API Key Protection:** The Gemini API key is stored in environment variables, not exposed in frontend code.
- **Upload Validation:** Server-side validation for image formats and file size.
- **Rate Limiting:** Limits repeated API requests to reduce abuse.
- **Security Headers:** Uses Helmet to add HTTP security headers.
- **Configurable AI Model:** Choose a Gemini model through an environment variable.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive interface |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Backend API |
| Google Gemini API | AI-powered plant identification |
| Multer | Image upload handling |
| Helmet | HTTP security headers |
| express-rate-limit | API request rate limiting |
| dotenv | Environment variable management |

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project directory:

```bash
cd LeafLens-AI
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file from the example:

**Windows PowerShell:**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**
```bash
cp .env.example .env
```

Open `.env` and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.1-flash-lite
PORT=3000
```

Replace `your_gemini_api_key` with your actual API key.

Make sure the selected Gemini model is available to your API key.

### 4. Start the application

```bash
npm start
```

Open your browser and visit:

```text
http://localhost:3000
```

**Note:** Run the application through the Node.js server. Do not open `public/index.html` directly in your browser.

## ☁️ Deployment on Render

LeafLens AI can be deployed as a Node.js web service on Render.

1. Push your project to a GitHub repository.
2. Open [Render Dashboard](https://dashboard.render.com/).
3. Select **New → Web Service**.
4. Connect your GitHub repository.
5. Configure the service:

| Setting | Value |
|---|---|
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

6. Open the **Environment** section and add:

| Variable | Value |
|---|---|
| `GEMINI_API_KEY` | Your actual Gemini API key |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` |

7. Save the environment variables and deploy the service.

Render provides the `PORT` environment variable automatically.

**Important:** Never upload your `.env` file to GitHub. Add your API key directly to Render's environment settings.

## 🔐 Environment Variables

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Private Gemini API key | Required |
| `GEMINI_MODEL` | Gemini model identifier | `gemini-3.1-flash-lite` |
| `PORT` | Server port | `3000` |

## 🔌 API Documentation

### Identify a Plant

**Endpoint:**
```http
POST /api/identify
```

**Request format:** `multipart/form-data`

| Parameter | Description |
|---|---|
| `image` | Plant image to identify |

**Supported image formats:**
- JPEG
- PNG
- WEBP

**Maximum upload size:** 2 MB

**Successful response:**
```json
{
  "plant": {
    "...": "..."
  }
}
```

**Error response:**
```json
{
  "error": "Error message"
}
```

The server currently allows up to 10 identification requests per IP address within a 15-minute window.

## 🛡️ Security

Security is an important part of LeafLens AI.

- The Gemini API key is stored in the server-side `.env` file.
- The API key is never included in frontend HTML or JavaScript.
- `.env` is excluded from Git using `.gitignore`.
- `.env.example` is provided as a configuration template.
- Server-side image validation checks file type and upload size.
- Express rate limiting helps reduce excessive API requests.
- Helmet adds HTTP security headers.
- Generic provider errors are returned to the client to avoid exposing sensitive backend details.
- HTTPS should be used for production deployments.

**Additional production considerations:** Rate limiting is a basic abuse-prevention measure, not a complete security solution. Public, high-traffic deployments may also need authentication, CAPTCHA, monitoring, and a persistent rate-limit store. Configure Express `trust proxy` carefully when deploying behind a reverse proxy.

## 📁 Project Structure

```text
LeafLens-AI/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## ⚙️ Important Notes

- Node.js 20 or newer is required because the backend uses native `fetch` and `AbortSignal.timeout`.
- The configured Gemini model must be available to your Google AI Studio API key.
- Do not commit `.env` or expose your API key publicly.
- Render's free service may sleep after inactivity, so the first request after a period of inactivity can take longer.
- This project requires a Node.js-capable hosting provider. A static-only hosting service such as GitHub Pages cannot run the Express backend.

## 👨‍💻 Author

**LeafLens AI**

An AI-powered plant identification project built using JavaScript, Node.js, Express, and Google's Gemini API.

## 📄 License

Add your preferred open-source license here if you intend to distribute the project publicly.