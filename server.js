require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const multer = require("multer");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

app.disable("x-powered-by");
app.use(helmet({
  crossOriginResourcePolicy: { policy: "same-origin" }
}));
app.use(express.static(path.join(__dirname, "public"), {
  index: "index.html",
  dotfiles: "ignore"
}));

const identifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many identification requests. Please try again later." }
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowed.has(file.mimetype)) {
      return cb(new Error("Please upload a JPG, PNG, or WEBP image."));
    }
    cb(null, true);
  }
});

const prompt = `You are a friendly plant-learning assistant for a school project aimed at Grade 7 students. Analyze the attached photo. If it is a plant, identify it carefully and return only valid JSON matching this schema:
{"isPlant": boolean, "commonName": string, "scientificName": string, "plantType": string, "sunlight": string, "watering": string, "habitat": string, "description": string, "uses": string, "funFact": string, "natureBenefits": string}.
Use short, simple English, no more than 2 sentences per field. If the image is not a plant or identification is uncertain, set isPlant=false, commonName="Could not identify", and explain uncertainty briefly in description. Never recommend eating or medicinal use. Mention if identification is approximate.`;

function cleanPlantResult(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("The AI returned an invalid response.");
  }
  const fields = [
    "commonName", "scientificName", "plantType", "sunlight", "watering",
    "habitat", "description", "uses", "funFact", "natureBenefits"
  ];
  const result = { isPlant: value.isPlant === true };
  for (const field of fields) {
    result[field] = typeof value[field] === "string" ? value[field].slice(0, 1200) : "";
  }
  if (!result.commonName) result.commonName = "Could not identify";
  return result;
}

app.post("/api/identify", identifyLimiter, (req, res) => {
  upload.single("image")(req, res, async (uploadError) => {
    if (uploadError) {
      const status = uploadError.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      return res.status(status).json({
        error: uploadError.message || "The uploaded image could not be accepted."
      });
    }

    try {
      if (!req.file) {
        return res.status(400).json({ error: "Please select an image first." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey.includes("PASTE_YOUR")) {
        console.error("GEMINI_API_KEY is not configured on the server.");
        return res.status(503).json({ error: "Plant identification is not configured yet." });
      }

      const base64 = req.file.buffer.toString("base64");
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`;

      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inlineData: { mimeType: req.file.mimetype, data: base64 } },
              { text: prompt }
            ]
          }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens: 800
          }
        }),
        signal: AbortSignal.timeout(30000)
      });

      if (!upstream.ok) {
        const providerError = await upstream.text().catch(() => "");
        console.error("Gemini request failed:", upstream.status, providerError.slice(0, 1000));
        const status = upstream.status === 429 ? 429 : 502;
        return res.status(status).json({
          error: upstream.status === 429
            ? "AI service quota reached. Please try again later."
            : "The AI service could not identify this image. Please try again."
        });
      }

      const payload = await upstream.json();
      const generatedText = payload?.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "").join("").trim();

      if (!generatedText) {
        return res.status(502).json({ error: "The AI returned an empty response. Please try another photo." });
      }

      let parsed;
      try {
        parsed = JSON.parse(generatedText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim());
      } catch {
        console.error("Gemini returned malformed JSON.");
        return res.status(502).json({ error: "The AI response could not be read. Please try again." });
      }

      return res.json({ plant: cleanPlantResult(parsed) });
    } catch (error) {
      console.error("Identification error:", error.message);
      const timedOut = error.name === "TimeoutError" || error.name === "AbortError";
      return res.status(timedOut ? 504 : 500).json({
        error: timedOut ? "The AI request timed out. Please try again." : "Something went wrong. Please try again."
      });
    }
  });
});

app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);
  res.status(500).json({ error: "An unexpected server error occurred." });
});

app.listen(PORT, () => {
  console.log(`LeafLens AI is running at http://localhost:${PORT}`);
});
