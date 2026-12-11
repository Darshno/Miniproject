# NLLB Based Translator

NLLB Based Translator is a React + Vite application with a small server-side Kodava translation endpoint. It has no user accounts or login flow.

## Local setup

Requirements: Node.js 22 or later and pnpm 10.

```powershell
corepack enable
pnpm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Set the server-only Kodava service and database values in `.env.local` as described in [Translation services](#translation-services), then run:

```powershell
pnpm dev
```

The site runs at `http://localhost:3000`. To build and serve the production bundle locally:

```powershell
pnpm check
pnpm test
pnpm build
pnpm start
```

## Translation services

- Tulu, Kannada, and English translation uses Google's online Translate endpoint from the browser. An internet connection is required; the app keeps its existing curated phrase fallback.
- English-to-Kodava sends requests to a same-origin server endpoint. It tries the configured FastAPI/Cloudflare model first and looks up exact or similar English words in MongoDB when that service is unavailable. Gemini can optionally refine the dictionary result; without a Gemini key, the word-for-word dictionary translation is returned. Kodava-to-English is not supported.
- DM Sans and Fraunces load from Google Fonts; system fallbacks keep the interface usable if that service is unavailable.
- The browser's built-in speech synthesis is used for playback. No audio is uploaded.
- Pingara conversion, alphabet charts, and the Pingara font are local assets.

## Deploy the frontend on Vercel

1. Import the repository into Vercel with the repository root as the project root.
2. Set the build command to `pnpm build` and the output directory to `dist`.
3. Add `KODAVA_MODEL_API_URL`, `MONGODB_URI`, `MONGODB_DATABASE`, `MONGODB_COLLECTION`, and optionally `GEMINI_API_KEY`/`GEMINI_MODEL` as Vercel environment variables. Redeploy after changing them. Do not prefix secrets with `VITE_`.
4. Configure FastAPI CORS to allow the deployed Vercel origin.

## Connect the local Kodava model with Cloudflare Tunnel

1. Start the existing FastAPI Kodava model service on your computer (for example, `http://localhost:7860`).
2. Start a Cloudflare Tunnel to that service: `cloudflared tunnel --url http://localhost:7860`.
3. Set `KODAVA_MODEL_API_URL` to the tunnel's HTTPS base URL in `.env.local` or in Vercel. Do not append `/api/translate`.
4. The frontend calls the same-origin server endpoint, which calls the model and falls back to MongoDB if the model times out or is unavailable. Configure CORS on FastAPI only if you call it directly from another origin.

The computer must stay on for the model path, and a Quick Tunnel URL may change when restarted. The MongoDB dictionary backup works independently of the model. Gemini refinement is optional; when `GEMINI_API_KEY` is absent, the raw dictionary translation is returned. The MongoDB URI and Gemini key are read only by the server, never embedded in the frontend bundle.

## Checks and container

- `pnpm check`: TypeScript check
- `pnpm test`: unit tests
- `pnpm build`: production static build
- `docker build -t nllb-based-translator .` then `docker run --rm --env-file .env.local -p 3000:3000 nllb-based-translator`: containerized preview with the server-only Kodava environment configured
