import {
  getStatusForTranslationError,
  translateKodava,
} from "../../server/kodavaTranslation";

type ApiRequest = {
  method?: string;
  body?: unknown;
};

type ApiResponse = {
  status(code: number): ApiResponse;
  json(payload: Record<string, unknown>): void;
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed." });
  }

  const text =
    req.body && typeof req.body === "object" && "text" in req.body
      ? (req.body as { text?: unknown }).text
      : undefined;
  if (typeof text !== "string") {
    return res.status(400).json({ error: "Request must include text." });
  }

  try {
    const result = await translateKodava(text);
    return res.status(200).json(result);
  } catch (error) {
    const failure = getStatusForTranslationError(error);
    return res.status(failure.status).json({ error: failure.message });
  }
}
