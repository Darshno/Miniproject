# NLLB Based Translator + Kodava FastAPI integration

The browser sends English-to-Kodava requests to `/api/kodava/translate`. A server-side handler tries the configured FastAPI service first and uses the MongoDB dictionary if the model or Cloudflare Tunnel is unavailable.

Set these values in `.env.local` for local development (and as server environment variables in production):

```env
KODAVA_MODEL_API_URL=https://your-cloudflare-tunnel.example
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/
MONGODB_DATABASE=kodava
MONGODB_COLLECTION=words
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
```

Do not append `/api/translate`. `MONGODB_URI` and `GEMINI_API_KEY` are server-only secrets; never rename them to `VITE_` variables. If a database password has been pasted into a chat or committed, rotate it in MongoDB Atlas and update `.env.local`.

The model URL can also be named `VITE_KODAVA_API_URL` for compatibility with older `.env.local` setups. The URL itself is not a secret; keep the MongoDB URI and Gemini key unprefixed.

FastAPI must:

- expose `POST /api/translate`
- accept JSON `{ "text": "..." }`
- return JSON with a string field named `translation` (the frontend also accepts `translated_text`, `output`, or `result`)
- allow CORS requests only if it is accessed directly from a browser

Run the model and tunnel:

```powershell
# Start the existing FastAPI model service on port 7860 in one terminal.
cloudflared tunnel --url http://localhost:7860
```

Copy the tunnel's HTTPS URL into `KODAVA_MODEL_API_URL` in `.env.local`. For Vercel, add the same server-side variable in Project Settings and redeploy. Quick Tunnel URLs can change after restart; update the environment variable and redeploy when that happens.

The MongoDB collection is expected to contain documents with string `english` and `kodava` fields in database `kodava`, collection `words`. Exact phrase matches are preferred, followed by word-level exact/similar matches. When `GEMINI_API_KEY` is configured, Gemini refines the word-level result; without it, the dictionary result is returned unchanged. Kodava-to-English is unsupported.
