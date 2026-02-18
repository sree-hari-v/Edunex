import { NextRequest, NextResponse } from "next/server";
import { findFaqMatch, normalize } from "@/lib/faq";
import { callGemini } from "@/lib/ai/gemini";

// Simple in-memory storage for session context
// NOTE: In a serverless production environment (like Vercel), this might reset occasionally.
// For a production app, you should store this state in a database (like Redis or Supabase).
// For now, this works for a simple running server.
type SessionContext = {
  status: "confirming_faq";
  foundKeyword: string;
  foundAnswer: string;
  originalInput: string;
};

const sessionStore = new Map<string, SessionContext>();

export async function POST(req: NextRequest) {
  const body = await req.json();
  const userInput: string = body?.message ?? "";
  const sessionId: string = body?.sessionId ?? "default";

  const raw = userInput.trim();
  const normalized = normalize(raw);

  if (!raw) {
    return NextResponse.json({ text: "Please say something." });
  }

  // --- CHECK EXISTING CONTEXT (Are we waiting for Yes/No?) ---
  const context = sessionStore.get(sessionId);

  if (context && context.status === "confirming_faq") {
    // We are waiting for user to say yes/no regarding: context.foundKeyword

    if (["yes", "y", "yep", "yeah", "sure"].includes(normalized)) {
      // User said YES -> Give the DB answer
      sessionStore.delete(sessionId); // Clear context
      return NextResponse.json({ text: context.foundAnswer });
    }

    if (["no", "n", "nope", "nah"].includes(normalized)) {
      // User said NO -> Use AI on the ORIGINAL input
      sessionStore.delete(sessionId); // Clear context
      
      // Fallback to AI using the ORIGINAL message (e.g., "hi")
      const aiResponse = await callGemini(context.originalInput);
      return NextResponse.json({ text: aiResponse });
    }

    // If user says something unrelated (neither yes nor no), treat as new input
    sessionStore.delete(sessionId);
  }

  // --- NEW INPUT PROCESSING ---

  // 1. Check Database for keyword
  const faqMatch = await findFaqMatch(raw);

  if (faqMatch) {
    // Match found! Ask for confirmation.
    sessionStore.set(sessionId, {
      status: "confirming_faq",
      foundKeyword: faqMatch.keyword,
      foundAnswer: faqMatch.answer,
      originalInput: raw,
    });

    return NextResponse.json({
      text: `Did you mean: "${faqMatch.keyword}"? (Please answer Yes or No)`,
    });
  }

  // 2. No DB match -> Go straight to AI
  const aiResponse = await callGemini(raw);
  return NextResponse.json({ text: aiResponse });
}