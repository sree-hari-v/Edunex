import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const key = process.env.GROQ_API_KEY;

    if (!key) {
      return NextResponse.json({ error: "GROQ_API_KEY not configured" }, { status: 500 });
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: "You are EduNex..." },
          { role: "user", content: "User asked...\n\n" + prompt },
        ],
        temperature: 0.5,
        max_tokens: 1024,
      }),
    });

    const raw = await res.text();
    if (!raw) {
      return NextResponse.json({ error: `Groq returned empty response (${res.status})` }, { status: res.status || 502 });
    }

    let json: any;
    try {
      json = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: `Groq returned invalid JSON (${res.status}): ${raw.slice(0, 200)}` },
        { status: res.status || 502 }
      );
    }

    if (!res.ok) {
      return NextResponse.json({ error: json?.error?.message || `Groq error ${res.status}` }, { status: res.status });
    }

    const text = json?.choices?.[0]?.message?.content;
    if (!text) return NextResponse.json({ error: "Groq: Empty response" }, { status: 500 });

    return NextResponse.json({ text, provider: "groq" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Groq route failed" }, { status: 500 });
  }
}
