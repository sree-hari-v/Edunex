import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const key = process.env.GEMINI_API_KEY;
    if (!key) return NextResponse.json({ error: "GEMINI_API_KEY not configured" }, { status: 500 });

    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
      }),
    });

    const raw = await res.text();
    if (!raw) {
      return NextResponse.json({ error: `Gemini returned empty response (${res.status})` }, { status: res.status || 502 });
    }

    let json: any;
    try {
      json = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: `Gemini returned invalid JSON (${res.status}): ${raw.slice(0, 200)}` },
        { status: res.status || 502 }
      );
    }

    if (!res.ok) {
      return NextResponse.json({ error: json?.error?.message || `Gemini error ${res.status}` }, { status: res.status });
    }

    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return NextResponse.json({ error: "Gemini: Empty response" }, { status: 500 });

    return NextResponse.json({ text, provider: "gemini" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Gemini route failed" }, { status: 500 });
  }
}
