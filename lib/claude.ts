// Petit wrapper fetch autour de l'API Messages d'Anthropic — pas besoin du SDK.
// Renvoie null si aucune clé n'est configurée, pour laisser l'appelant
// basculer sur un mode heuristique (sans IA).

export function hasClaudeKey(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

export async function askClaudeJson<T>(prompt: string, maxTokens = 2000): Promise<T | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-5",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    console.error("Claude API error", res.status, await res.text());
    return null;
  }

  const data = await res.json();
  const text: string = data?.content?.[0]?.text ?? "";
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;

  try {
    return JSON.parse(match[0]) as T;
  } catch {
    return null;
  }
}
