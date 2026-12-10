# ContentLens AI — Multimodal Content Intelligence

[![Live Demo](https://img.shields.io/badge/Live_Demo-Render-8B5CF6?style=for-the-badge)](https://contentlens-ai.onrender.com)

A full-stack creative review workspace for social posts. This is an upgrade of the original Social Media Content Analyzer, retaining PDF extraction, scanned-PDF OCR and text scoring while adding optional vision-language analysis.

## Live Demo

🚀 **[Launch ContentLens AI](https://contentlens-ai.onrender.com)**

The public demo supports offline content analysis, OCR, PDF extraction and quality scoring. Local AI mode supports multimodal analysis using Groq and Qwen 3.8 27B.
## Features
- Image (PNG/JPEG), PDF and caption inputs; drag and drop; preview for images.
- OCR via Tesseract.js, PDF text extraction via pdf-parse, and scanned-document OCR fallback.
- Optional Qwen 3.8 27B through Groq's OpenAI-compatible REST API; actual image pixels and rendered PDF pages are provided to the model alongside text.
- Platform-specific suggestions, optional brand guidelines, risk flags, accessibility suggestions and AI-generated captions/alt text in AI mode.
- JSON-mode model responses checked by a backend schema validator (types, required fields, integer ranges and array limits). No external schema library required.
- Explainable weighted rubric, local baseline comparison, and graceful fallback when the provider fails.
- Docker multi-stage deployment. No database: baseline and result are in React state and reset on refresh.

## Architecture
```mermaid
flowchart TD
 A[React dashboard] -->|Multipart POST /api/analyze| B[Express API]
 B --> C[File signature and size validation]
 C --> D[PDF extraction / Tesseract OCR]
 D --> E{AI enabled?}
 E -->|Yes| F[Groq Qwen vision or text API]
 F --> G[JSON schema checks]
 G -->|Valid| H[Weighted scoring]
 G -->|Invalid| I[Text rules fallback]
 F -->|Error| I
 E -->|No| I
 H --> J[React report]
 I --> J
```

## Quick start (Windows / VS Code)
Requires Node.js 22.16+ (a current Node 22 LTS patch is recommended; Vite may require 22.12+), npm and Git. No paid API is needed.

Terminal 1, from repository root:
```powershell
cd backend
npm ci
npm test
npm start
```
Health: http://localhost:5000/api/health

Terminal 2, from repository root:
```powershell
cd frontend
npm ci
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173). The Vite proxy forwards `/api` to the backend. Stop any other application using the same ports or use the actual Vite URL.

### Optional live vision AI (free tier subject to availability)
Stop the backend with Ctrl+C. In the same backend PowerShell terminal, paste this block first, then copy your actual Groq key from your password manager or https://console.groq.com/keys, return and press Enter. Never put a secret in a file or commit.
```powershell
& {
    Read-Host 'Copy your Groq key, return here and press Enter' | Out-Null
    $env:GROQ_API_KEY = ([string](Get-Clipboard -Raw)).Trim()
    if ($env:GROQ_API_KEY -cmatch '^gsk_[A-Za-z0-9_-]+$') {
        Write-Host 'VALID GROQ KEY FORMAT'
    } else {
        Remove-Item Env:GROQ_API_KEY -ErrorAction SilentlyContinue
        Write-Host 'INVALID GROQ KEY FORMAT'
    }
}
```
If valid:
```powershell
$env:CONTENTLENS_AI_ENABLED = 'true'
$env:GROQ_MODEL = 'qwen/qwen3.8-27b'
npm start
```
Use fictional/nonconfidential content; AI mode sends inputs to Groq. The response label is MULTIMODAL_AI for image/page inputs, TEXT_AI for text-only, RULE_FALLBACK if an AI request fails, or RULE_BASED with AI disabled. A valid format is not proof of a valid key or quota. See https://console.groq.com/docs/vision and https://console.groq.com/docs/rate-limits. Model availability may change; override GROQ_MODEL with a supported vision model if needed.

## Test
`cd backend; npm test` runs seven focused tests for scoring, input validation, schema rejection and mocked vision success / quota fallback. The tests do not call a live provider. `node test-upload.js` is a manual HTTP smoke test with a running backend; optionally provide a PNG/JPEG/PDF path. The repository includes a synthetic sample in `frontend/public/sample-creative.png`.

## Render deployment (Docker)
1. Push the upgraded source to your existing GitHub repository.
2. Render Dashboard → New → Web Service → connect the repository. Runtime Docker; branch main; root directory blank; Dockerfile `./Dockerfile`; context `.`; Free instance if available; health check `/api/health`.
3. Set `CONTENTLENS_AI_ENABLED=false`. Do not add a Groq key to a public unrestricted demo.
4. Deploy, open the assigned URL and test the example caption first. Add the verified URL to GitHub About and this README.

The frontend build is served by Express from the same origin; no separate frontend hosting is needed. Free services may sleep, and resource limits can affect OCR. Inputs are processed in memory; this is a portfolio prototype, not a hardened multi-tenant production service. Avoid private material. File size is limited to 4 MB, images to 8 megapixels, PDFs to 3 pages, and analysis concurrency is limited to one request at a time. These are basic controls, not comprehensive security or resource isolation. For public production use, add authentication, durable rate limiting, isolated file processing and moderation.

## Interpretation
Scores are heuristic or model-assisted quality assessments, not predicted engagement, measured audience A/B results, verified legal compliance or accessibility certification. Offline mode does not claim visual understanding, generate captions or evaluate arbitrary brand policies. Comparison is limited to matching mode/platform/rubric and is held in browser memory. Human review is required. Actual AI success and deployment should be verified before claiming them on a resume.
