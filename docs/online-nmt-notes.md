# NLLB Based Translator: project and online NMT notes

## Project overview

NLLB Based Translator is a responsive React 19 and TypeScript application built with Vite. Its interface combines English, Kannada, Tulu, and Kodava translation paths with Tulu and Kodava alphabet references. It has no user accounts or login flow.

The name refers to the Kodava model integration: the app itself does not include or host the NLLB model. That model runs in a separate FastAPI service, optionally exposed through a Cloudflare Tunnel.

## Translation behavior

### English, Kannada, and Tulu

- The browser calls Google's live Translate web endpoint with language codes `en`, `kn`, and `tcy` (Tulu).
- This is a keyless web endpoint, not the Google Cloud Translation API. It is not a guaranteed public API and may change or rate-limit requests.
- If online translation fails, the interface can use its in-app curated phrase examples as a fallback.
- English/Kannada/Tulu translation does not use MongoDB or Gemini.

### English to Kodava

The browser posts to the same-origin `POST /api/kodava/translate` endpoint. The server-side translation flow is:

1. If `KODAVA_MODEL_API_URL` or its accepted alias `VITE_KODAVA_API_URL` is configured, post `{ "text": "..." }` to `<model-url>/api/translate`.
2. If the model response is successful and contains a non-empty string in `translation`, `translated_text`, `output`, `result`, or `kodava`, return that model translation immediately. MongoDB and Gemini are not used for this result.
3. If the model URL is missing, the request fails/times out, the response is not successful, or the successful response cannot be parsed into a translation, try the MongoDB dictionary.
4. The dictionary uses the `english` and `kodava` fields in the configured collection. It first tries the whole input, then looks up individual words, preserving punctuation and unmatched tokens. Similar English spellings are ranked by edit distance.
5. If `GEMINI_API_KEY` is configured, Gemini may refine the dictionary result using the dictionary matches as its vocabulary source. Gemini does not refine a successful model translation. Without a Gemini key, the dictionary result is returned as-is. On Gemini rate limiting or server errors (HTTP 429 or 5xx), the dictionary result is returned with a refinement warning.

The important distinction is that merely reaching the Cloudflare URL does not prove that the configured translation endpoint returned a usable translation. The current implementation also falls back to MongoDB for non-success model HTTP responses and for successful responses that have an unsupported/empty response body. Check that the tunnel URL points to the FastAPI service, that `/api/translate` accepts the expected request, and that its response uses one of the supported fields. Kodava-to-English is not supported.

### API and limits

- Browser request: `POST /api/kodava/translate` with JSON `{ "text": string }`.
- Model request: `POST <KODAVA_MODEL_API_URL>/api/translate` with the same JSON shape.
- The model request has a 7-second timeout.
- Text is trimmed, must not be empty, and is limited to 1,000 characters.
- The frontend and endpoint return JSON. Translation errors are surfaced to the user rather than treated as translations.

## User-facing features

- Translator tab with source/target selection for English, Kannada, Tulu, and Kodava.
- Language swapping, text entry, translate action, clear action, and responsive layout.
- Curated example phrases for English, Kannada, and Tulu.
- Copy Unicode output; copy Pingara-encoded output for Tulu.
- Browser speech synthesis for reading results; audio is not uploaded.
- Tulu and Kodava alphabet reference charts. The Kodava chart is presented as a practical Kannada-script reference.
- Tulu rendering with the supplied Pingara font and a local Kannada-to-Pingara conversion routine.
- Light theme and local UI assets; Google Fonts are optional, with system font fallbacks.

## Tulu Unicode and Pingara

The supplied `Pingara_Tulu_Font_V5.otf` uses legacy ASCII code points rather than Unicode Tulu characters. Online responses remain Kannada-script Unicode for translation requests and speech synthesis. `client/src/lib/tuluConverter.ts` converts Kannada-script Unicode to the legacy Pingara/Baravu glyph encoding for visual output and Pingara copying; conversion is not part of the network request.

## Configuration and secret handling

Local development reads environment settings from the repository-root `.env.local`; `.env.example` lists the variable names:

```env
KODAVA_MODEL_API_URL=
MONGODB_URI=
MONGODB_DATABASE=kodava
MONGODB_COLLECTION=words
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
```

`VITE_KODAVA_API_URL` is also accepted as an alias for the model URL for older configurations. The URL itself is not a credential. Keep `MONGODB_URI` and `GEMINI_API_KEY` server-only and do not prefix them with `VITE_`; do not commit `.env.local`. The MongoDB defaults are database `kodava` and collection `words`, with documents containing string `english` and `kodava` fields.

For production, configure the same server-side environment variables in the hosting provider. A Quick Cloudflare Tunnel URL may change after restart, so update the model URL when it changes. The model host and tunnel must be running to use the model; the database fallback does not depend on them.

## Running and validating

Requirements: Node.js 22 or later and pnpm 10.

```powershell
corepack enable
pnpm install
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
pnpm dev
```

Open `http://localhost:3000`. To run validation and a local production preview:

```powershell
pnpm check
pnpm test
pnpm build
pnpm start
```

For the Kodava model, start the FastAPI service (commonly on port 7860), run `cloudflared tunnel --url http://localhost:7860`, and set the tunnel's HTTPS base URL in `KODAVA_MODEL_API_URL`. Do not append `/api/translate`.

The project also provides a Dockerfile for a containerized Vite preview. Supply server environment variables to the running container; do not bake credentials into the frontend build.

## Main implementation files

- `client/src/pages/Home.tsx`: translator interface, online translation calls, phrase examples, alphabet charts, speech, and copy actions.
- `client/src/lib/tuluConverter.ts`: local Kannada Unicode to Pingara conversion.
- `client/src/index.css`: application styles and responsive layout.
- `client/public/Pingara_Tulu_Font_V5.otf`: local Pingara font.
- `server/kodavaTranslation.ts`: model-first Kodava translation, MongoDB lookup, fuzzy word matching, and optional Gemini refinement.
- `server/kodavaVitePlugin.ts`: same-origin Kodava endpoint middleware for Vite development and preview.
- `api/kodava/translate.ts`: serverless handler for `POST /api/kodava/translate`.
- `vite.config.ts`: Vite app configuration and local API middleware registration.
- `.env.example`: safe environment-variable template; actual credentials belong in ignored `.env.local`.
- `KODAVA_INTEGRATION.md` and `README.md`: setup, deployment, and integration instructions.

## Known limitations

- The Google Translate web endpoint is not a supported contractual API.
- Kodava-to-English is unsupported by the current model integration.
- Word-level dictionary composition is a literal fallback and may not preserve natural Kodava grammar. Gemini refinement is optional and may be temporarily unavailable.
- A static-only host cannot run the server-side Kodava route. Deploy to a platform that supports the included serverless route or run the Vite server/preview with its API middleware.
- Speech synthesis availability and voices vary by browser and operating system.
- The Kodava Kannada-script chart is a reference, not a standardized Kodava script implementation.

## Background references

- [Google Translate](https://translate.google.com/)
- [Google Cloud Translation supported languages](https://docs.cloud.google.com/translate/docs/languages)
- [Tulu NMT research](https://arxiv.org/html/2403.19142v1)
- [Tulu-NMT project](https://github.com/manunarayanan/Tulu-NMT)
- [Kannada-to-Tulu converter](https://github.com/chandukaup/convert2tulu)
- [Tulu lipi chart](https://jaitulunad.in/tulu-lipi-chart/)
- [Tulu alphabet reference](https://www.alphabetsymbol.com/tulu-alphabet/)
- [Kodava Takk](https://www.kodavatakk.org/about)
- [Kodava language](https://en.wikipedia.org/wiki/Kodava_language)
