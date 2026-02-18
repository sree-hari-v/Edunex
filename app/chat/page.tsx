"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { resolveQuery } from "../../services/chat";
import { canUse, increment } from "../../services/usage";
import type { Provider } from "../../services/usage";


// --- Types ---
type MsgRole = "user" | "assistant";
type Message = {
  id: string;
  role: MsgRole;
  content: string;
  time: number;
  isError?: boolean;
  meta?: { provider?: Provider; usedAI?: boolean };
};

type PendingConfirmation = {
  label: string;
  faqId?: number;
  originalText: string;
};

const STORAGE_KEY = "edunex_chat_v4_ultimate";
const THEME_KEY = "edunex_theme";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// --- Icons ---
const IconSend = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path d="M5 12h14M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconSparkles = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path
      d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const IconSun = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <circle cx="12" cy="12" r="5" strokeWidth="2" />
    <path
      d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);
const IconMoon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path
      d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const IconTrash = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
    <path d="M3 6h18" strokeWidth="2" strokeLinecap="round" />
    <path d="M8 6V4h8v2" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 6l1 16h8l1-16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 11v7M14 11v7" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export default function ChatPage() {
  /* State */
  const [dark, setDark] = useState(true);
  const [provider, setProvider] = useState<Provider>(
    (process.env.NEXT_PUBLIC_AI_PROVIDER as Provider) || "groq"
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState<PendingConfirmation | null>(null);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const listRef = useRef<HTMLDivElement>(null);

  // --- Mouse-follow spotlight ---
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 120, damping: 25, mass: 0.2 });
  const smy = useSpring(my, { stiffness: 120, damping: 25, mass: 0.2 });

  const spotlightStyle = useMemo(
    () =>
      ({
        background: `radial-gradient(720px circle at ${smx.get()}px ${smy.get()}px,
          ${dark ? "rgba(99,102,241,0.16)" : "rgba(79,70,229,0.12)"},
          transparent 60%)`,
      }) as React.CSSProperties,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dark]
  );

  /* Init */
  useEffect(() => {
    // Load theme preference
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark") setDark(true);
      if (saved === "light") setDark(false);
    } catch {}
  }, []);

  useEffect(() => {
    // Sync theme
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      document.body.style.backgroundColor = "#050505";
    } else {
      root.classList.remove("dark");
      document.body.style.backgroundColor = "#ffffff";
    }
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {}

    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) setMessages(JSON.parse(raw));
    } catch {}
  }, [dark]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {}
    if (listRef.current) {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, isTyping, pendingConfirmation]);

  // Toast helper
  function showToast(text: string) {
    setToast(text);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1600);
  }

  function clearChat() {
    setMessages([]);
    setPendingConfirmation(null);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch {}
    showToast("Chat cleared");
  }

  /* Logic */
  async function sendMessage() {
    const text = input.trim();
    if (!text) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      time: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setPendingConfirmation(null);

    if (!canUse(provider)) {
      setMessages((p) => [
        ...p,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `Limit reached for ${provider}.`,
          time: Date.now(),
          isError: true,
        },
      ]);
      return;
    }

    setIsTyping(true);
    const res = await resolveQuery(text, provider);
    setIsTyping(false);

    if (res.error) {
      setMessages((p) => [
        ...p,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `Error: ${res.error}`,
          time: Date.now(),
          isError: true,
        },
      ]);
      return;
    }

    if (res.suggestions.length > 0) {
      const top = res.suggestions[0];
      setMessages((p) => [
        ...p,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `Did you mean: "${top.label}"?`,
          time: Date.now(),
        },
      ]);
      setPendingConfirmation({ label: top.label, faqId: top.faqId, originalText: text });
      return;
    }

    const content = res.matchedAnswer || res.aiText || "I couldn't find an answer.";
    if (res.aiProvider) increment(res.aiProvider);

    setMessages((p) => [
      ...p,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        content,
        time: Date.now(),
        meta: { provider: res.aiProvider, usedAI: !!res.aiText },
      },
    ]);
  }

  async function handleConfirm(useSuggested: boolean) {
    const pending = pendingConfirmation;
    if (!pending) return;
    setPendingConfirmation(null);

    setIsTyping(true);
    const query = useSuggested ? pending.label : pending.originalText;
    const forceAI = !useSuggested;

    const res = await resolveQuery(query, provider, forceAI);
    setIsTyping(false);

    if (res.aiProvider && forceAI) increment(res.aiProvider);

    setMessages((p) => [
      ...p,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        content: res.matchedAnswer || res.aiText || "No info found.",
        time: Date.now(),
        meta: { provider: res.aiProvider, usedAI: !!res.aiText },
      },
    ]);
  }

  const isEmpty = messages.length === 0;

  return (
    <div
      className={`relative flex h-screen flex-col transition-colors duration-500 font-sans overflow-hidden ${
        dark ? "bg-[#050505] text-white" : "bg-white text-slate-900"
      }`}
      onMouseMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      {/* Background: aurora + grid + BIG word */}
      <div className="fixed inset-0 pointer-events-none">
        {/* big background word */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`select-none font-extrabold tracking-[-0.08em] uppercase text-center leading-none
              ${dark ? "text-white/[0.04]" : "text-slate-900/[0.04]"}
            `}
            style={{
              fontSize: "clamp(72px, 14vw, 220px)",
              transform: "translateY(-2vh)",
            }}
          >
            EDUNEX
          </div>
        </div>

        {/* base aurora */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute -top-[30%] -left-[20%] h-[760px] w-[760px] rounded-full blur-[130px]"
            animate={{ x: [0, 90, 0], y: [0, 50, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            style={{
              background: dark
                ? "radial-gradient(circle at 30% 30%, rgba(99,102,241,.22), transparent 60%)"
                : "radial-gradient(circle at 30% 30%, rgba(79,70,229,.14), transparent 60%)",
            }}
          />
          <motion.div
            className="absolute -bottom-[35%] -right-[25%] h-[860px] w-[860px] rounded-full blur-[140px]"
            animate={{ x: [0, -80, 0], y: [0, -40, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            style={{
              background: dark
                ? "radial-gradient(circle at 70% 60%, rgba(168,85,247,.18), transparent 60%)"
                : "radial-gradient(circle at 70% 60%, rgba(147,51,234,.12), transparent 60%)",
            }}
          />
        </div>

        {/* grid */}
        <div
          className={`absolute inset-0 ${
            dark
              ? "opacity-[0.18] bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)]"
              : "opacity-[0.22] bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.06)_1px,transparent_1px)]"
          } bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_70%,transparent_100%)]`}
        />

        {/* mouse spotlight */}
        <motion.div className="absolute inset-0" style={spotlightStyle} />
      </div>

      {/* Header */}
      <header
        className={`relative z-20 flex h-16 items-center justify-between px-6 border-b backdrop-blur-xl transition-colors ${
          dark ? "border-white/5 bg-black/30" : "border-slate-200 bg-white/55"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25 transition-transform group-hover:scale-105">
              <span className="font-bold text-sm text-white">EN</span>
            </div>
            <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-black/40 dark:ring-black/60" />
          </div>
          <div className="leading-tight">
            <div className={`font-semibold tracking-tight ${dark ? "text-white/90" : "text-slate-900"}`}>
              EduNex AI
            </div>
            <div className={`text-[11px] ${dark ? "text-white/35" : "text-slate-500"}`}>
              Campus assistant
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={clearChat}
            className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border inline-flex items-center gap-2 ${
              dark
                ? "border-white/10 bg-white/5 hover:bg-white/10 text-white/70"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            }`}
          >
            <IconTrash className="h-4 w-4" />
            Clear
          </button>

          <button
            onClick={() => setDark(!dark)}
            className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border ${
              dark
                ? "border-white/10 bg-white/5 hover:bg-white/10 text-white/70"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            }`}
          >
            {dark ? (
              <span className="inline-flex items-center gap-2">
                <IconSun className="h-4 w-4" /> Light
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <IconMoon className="h-4 w-4" /> Dark
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50"
          >
            <div
              className={`rounded-full px-4 py-2 text-xs font-semibold border shadow-xl backdrop-blur-xl ${
                dark
                  ? "bg-black/45 border-white/10 text-white/80"
                  : "bg-white/80 border-slate-200 text-slate-700"
              }`}
            >
              {toast}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Area */}
      <div className="relative z-10 flex-1 overflow-y-auto" ref={listRef}>
        <div className="mx-auto max-w-3xl px-4 py-10 pb-40 min-h-full flex flex-col justify-end">
          <AnimatePresence initial={false}>
            {isEmpty && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="flex flex-col items-center justify-center text-center pb-16"
              >
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3.4, ease: "easeInOut" }}
                  className={`h-16 w-16 mb-6 rounded-2xl border flex items-center justify-center shadow-2xl ${
                    dark ? "bg-white/5 border-white/10" : "bg-white/70 border-slate-200"
                  } backdrop-blur-xl`}
                >
                  <IconSparkles className="h-8 w-8 text-indigo-500" />
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.6 }}
                  className={`text-3xl md:text-4xl font-semibold tracking-tight ${
                    dark ? "text-white" : "text-slate-900"
                  }`}
                >
                  Welcome to EduNex
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.6 }}
                  className={`mt-3 text-sm md:text-base max-w-md ${
                    dark ? "text-white/55" : "text-slate-600"
                  }`}
                >
                  Ask about fees, syllabus, admissions, or campus life.
                </motion.p>

                <motion.div
                  className="mt-8 h-px w-[320px] overflow-hidden rounded-full"
                  style={{
                    background: dark
                      ? "linear-gradient(90deg, transparent, rgba(99,102,241,.85), transparent)"
                      : "linear-gradient(90deg, transparent, rgba(79,70,229,.6), transparent)",
                  }}
                  animate={{ x: [-140, 140, -140] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.div>
            )}

            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.32, ease: "easeOut" }}
                className={`mb-6 flex w-full ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`flex max-w-[85%] flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                  <motion.div
                    whileHover={{ y: -1 }}
                    transition={{ duration: 0.15 }}
                    className={`relative px-5 py-3.5 text-[15px] leading-relaxed shadow-sm transition-colors ${
                      m.role === "user"
                        ? "rounded-[20px] rounded-br-sm text-white bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 shadow-indigo-500/20"
                        : dark
                        ? "rounded-[20px] rounded-bl-sm bg-white/[0.06] border border-white/10 text-slate-100 backdrop-blur-xl"
                        : "rounded-[20px] rounded-bl-sm bg-white/80 border border-slate-200 text-slate-900 backdrop-blur-xl"
                    } ${
                      m.isError
                        ? dark
                          ? "border-red-500/40 bg-red-900/10 text-red-200"
                          : "border-red-200 bg-red-50 text-red-700"
                        : ""
                    }`}
                  >
                    {m.role !== "user" && !m.isError && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[20px] rounded-bl-sm"
                        style={{
                          background: dark
                            ? "linear-gradient(120deg, transparent 0%, rgba(99,102,241,.18) 40%, transparent 70%)"
                            : "linear-gradient(120deg, transparent 0%, rgba(79,70,229,.12) 40%, transparent 70%)",
                          maskImage:
                            "linear-gradient(#000,#000) content-box, linear-gradient(#000,#000)",
                          WebkitMaskComposite: "xor",
                          maskComposite: "exclude",
                          padding: 1,
                        }}
                      />
                    )}
                    {m.content}
                  </motion.div>

                  <div className={`mt-1.5 flex items-center gap-2 text-[10px] px-1 ${dark ? "text-white/35" : "text-slate-400"}`}>
                    {m.role === "assistant" && m.meta?.usedAI && (
                      <span className="flex items-center gap-1 uppercase tracking-wider font-bold text-indigo-500">
                        AI
                      </span>
                    )}
                    <span>{formatTime(m.time)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Pending Confirmation UI */}
          <AnimatePresence>
            {pendingConfirmation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="w-full flex justify-start mb-4 overflow-hidden"
              >
                <div
                  className={`ml-1 max-w-sm rounded-2xl border p-4 backdrop-blur-xl shadow-xl ${
                    dark ? "border-indigo-500/30 bg-indigo-500/10" : "border-indigo-200 bg-indigo-50"
                  }`}
                >
                  <p className={`text-sm mb-3 ${dark ? "text-indigo-200" : "text-indigo-800"}`}>
                    Did you mean: <strong>"{pendingConfirmation.label}"</strong>?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleConfirm(true)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-500 transition"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => handleConfirm(false)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        dark
                          ? "bg-white/5 hover:bg-white/10 text-white"
                          : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      No, original
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Typing Indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="ml-2 mb-4 flex items-center gap-2">
                <div className={`text-xs ${dark ? "text-white/35" : "text-slate-500"}`}>Thinking</div>
                <div className="flex gap-1">
                  <span className={`h-1.5 w-1.5 rounded-full animate-bounce ${dark ? "bg-white/45" : "bg-slate-400"}`} />
                  <span className={`h-1.5 w-1.5 rounded-full animate-bounce delay-75 ${dark ? "bg-white/45" : "bg-slate-400"}`} />
                  <span className={`h-1.5 w-1.5 rounded-full animate-bounce delay-150 ${dark ? "bg-white/45" : "bg-slate-400"}`} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Floating Input Bar */}
      <div className="absolute bottom-6 left-0 right-0 px-4 z-30">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.65, ease: "easeOut" }}
          className="mx-auto max-w-2xl"
        >
          <div
            className={`relative flex items-center rounded-[30px] backdrop-blur-2xl border shadow-2xl p-1.5 ring-1 transition-all focus-within:ring-2 focus-within:ring-indigo-500/60
            ${dark ? "bg-black/35 border-white/10 ring-white/10" : "bg-white/75 border-slate-200 ring-black/5"}`}
          >
            {/* Model Selector */}
            <button
              onClick={() => setProvider(provider === "groq" ? "gemini" : "groq")}
              className={`ml-2 hidden sm:flex h-9 items-center gap-1.5 rounded-full px-3 text-[10px] font-extrabold uppercase tracking-widest transition border
                ${
                  dark
                    ? "border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
            >
              <span className="opacity-80">MODEL</span>
              <span className="ml-1">{provider}</span>
            </button>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask anything..."
              className={`flex-1 bg-transparent px-4 py-3 text-[15px] outline-none ${
                dark ? "text-white placeholder-white/30" : "text-slate-900 placeholder-slate-400"
              }`}
            />

            <button
              onClick={sendMessage}
              disabled={!input.trim()}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${
                input.trim()
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:scale-110"
                  : dark
                  ? "bg-white/5 text-white/20 cursor-not-allowed"
                  : "bg-slate-100 text-slate-300 cursor-not-allowed"
              }`}
            >
              <IconSend className="h-4 w-4" />
            </button>
          </div>

          <div className={`mt-3 text-center text-[10px] ${dark ? "text-white/25" : "text-slate-400"}`}>
            EduNex can make mistakes. Please verify important information.
          </div>
        </motion.div>
      </div>
    </div>
  );
}