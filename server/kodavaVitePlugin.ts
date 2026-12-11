import type { Connect } from "vite";
import {
  getStatusForTranslationError,
  translateKodava,
} from "./kodavaTranslation";

const API_PATH = "/api/kodava/translate";
const MAX_BODY_BYTES = 16_384;

export function kodavaApiMiddleware(
  environment: Record<string, string | undefined>
): Connect.NextHandleFunction {
  return (req, res, next) => {
    if (req.url?.split("?")[0] !== API_PATH) return next();
    if (req.method !== "POST") {
      res.statusCode = 405;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Method not allowed." }));
      return;
    }

    let body = "";
    req.setEncoding("utf8");
    req.on("data", chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > MAX_BODY_BYTES) {
        res.statusCode = 413;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: "Request body is too large." }));
        req.destroy();
      }
    });
    req.on("end", async () => {
      if (res.writableEnded) return;
      try {
        const payload: unknown = JSON.parse(body);
        if (
          !payload ||
          typeof payload !== "object" ||
          !("text" in payload) ||
          typeof payload.text !== "string"
        ) {
          res.statusCode = 400;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Request must include text." }));
          return;
        }

        const result = await translateKodava(payload.text, environment);
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(result));
      } catch (error) {
        const failure =
          error instanceof SyntaxError
            ? { status: 400, message: "Request body must be valid JSON." }
            : getStatusForTranslationError(error);
        res.statusCode = failure.status;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ error: failure.message }));
      }
    });
  };
}
