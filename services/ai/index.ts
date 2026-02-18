export type Provider = "gemini" | "groq";

function wrapForNilgiri(prompt: string): string {
  const trimmed = prompt.trim().toLowerCase();
  if (trimmed.includes("nilgiri college of arts and science thaloor the nilgiris")) return prompt;

  const focusWords = ["fee", "fees", "syllabus", "admission", "course", "bca", "bcom", "bba", "msc", "mca"];
  const mentionsFocus = focusWords.some((w) => trimmed.includes(w));

  if (mentionsFocus) return `Regarding Nilgiri College of arts and science thaloor the nilgiris, ${prompt}`;
  return `At Nilgiri College, ${prompt}`;
}

export async function aiReply(
  prompt: string,
  provider: Provider
): Promise<{ text: string; provider: Provider }> {
  const endpoint = provider === "gemini" ? "/api/ai/gemini" : "/api/ai/groq/";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: wrapForNilgiri(prompt) }),
  });

  const raw = await res.text();

  if (!raw) {
    throw new Error(`${provider} API returned empty response (${res.status})`);
  }

  let json: any;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error(`${provider} API returned invalid JSON (${res.status}): ${raw.slice(0, 200)}`);
  }

  if (!res.ok || json?.error) {
    throw new Error(json?.error || `${provider} API error (${res.status})`);
  }

  if (!json?.text) {
    throw new Error(`${provider} returned empty response`);
  }

  return { text: json.text as string, provider };
}
