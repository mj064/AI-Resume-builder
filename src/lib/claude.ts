const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-3-5-sonnet-20241022";

type ClaudeContentBlock = {
  type: string;
  text?: string;
};

type ClaudeResponse = {
  content?: ClaudeContentBlock[];
};

export async function callClaude(prompt: string, maxTokens = 1000) {
  const apiKey = process.env.CLAUDE_API_KEY;

  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: maxTokens,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(`Claude request failed: ${response.status} ${reason}`);
  }

  const data = (await response.json()) as ClaudeResponse;
  return (
    data.content
      ?.filter((block) => block.type === "text" && typeof block.text === "string")
      .map((block) => block.text)
      .join("\n")
      .trim() || null
  );
}

export function parseJsonFromModelText<T>(text: string): T | null {
  try {
    return JSON.parse(text) as T;
  } catch {
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");

    if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
      return null;
    }

    try {
      return JSON.parse(text.slice(firstBrace, lastBrace + 1)) as T;
    } catch {
      return null;
    }
  }
}