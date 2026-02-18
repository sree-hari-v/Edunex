"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../services/supabase";
import { getAdminSession } from "../../../services/admin_local";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";

type FaqRow = {
  id: number;
  keyword: string | null;
  keywords: string[] | null;
  answer: string;
};

const THEME_KEY = "edunex_theme";

/* Icons */
function IconSun(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <circle cx="12" cy="12" r="5" strokeWidth="2" />
      <path
        d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
function IconMoon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconSparkles(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M12 5v14M5 12h14" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function IconTrash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M3 6h18" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 6V4h8v2" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 6l1 16h8l1-16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 11v7M14 11v7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function IconEdit(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        d="M12 20h9"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function AdminFaqPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  // theme
  const [dark, setDark] = useState(true);

  // spotlight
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

  // Form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [primaryKeyword, setPrimaryKeyword] = useState("");
  const [extraKeywords, setExtraKeywords] = useState<string[]>([""]);
  const [defaultQuestion, setDefaultQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const [faqs, setFaqs] = useState<FaqRow[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // init theme
  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark") setDark(true);
      if (saved === "light") setDark(false);
    } catch {}
  }, []);

  // apply theme
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  useEffect(() => {
    const s = getAdminSession();
    if (!s) {
      router.push("/admin/login");
      return;
    }
    loadFaqs().finally(() => setLoading(false));
  }, [router]);

  async function loadFaqs() {
    const { data, error } = await supabase
      .from("faq_responses")
      .select("id, keyword, keywords, answer")
      .order("id", { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setFaqs((data || []) as FaqRow[]);
    }
  }

  function addKeywordField() {
    setExtraKeywords((prev) => [...prev, ""]);
  }

  function updateKeywordField(index: number, value: string) {
    setExtraKeywords((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  }

  function removeKeywordField(index: number) {
    setExtraKeywords((prev) => prev.filter((_, i) => i !== index));
  }

  function startEditing(faq: FaqRow) {
    setError("");
    setEditingId(faq.id);
    setPrimaryKeyword(faq.keyword || "");
    setAnswer(faq.answer);
    setExtraKeywords(faq.keywords && faq.keywords.length > 0 ? faq.keywords : [""]);
    setDefaultQuestion("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEditing() {
    setEditingId(null);
    setPrimaryKeyword("");
    setExtraKeywords([""]);
    setDefaultQuestion("");
    setAnswer("");
    setError("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!primaryKeyword.trim()) {
      setError("Please enter at least one main keyword.");
      return;
    }
    if (!answer.trim()) {
      setError("Answer cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const keywordsArray = extraKeywords.map((k) => k.trim()).filter((k) => k.length > 0);
      if (defaultQuestion.trim().length > 0) keywordsArray.push(defaultQuestion.trim());

      const payload = {
        keyword: primaryKeyword.trim(),
        keywords: keywordsArray.length > 0 ? keywordsArray : null,
        answer: answer.trim(),
      };

      let errorResult: any;

      if (editingId) {
        const { error } = await supabase.from("faq_responses").update(payload).eq("id", editingId);
        errorResult = error;
      } else {
        const { error } = await supabase.from("faq_responses").insert([payload]);
        errorResult = error;
      }

      if (errorResult) {
        setError(errorResult.message);
      } else {
        cancelEditing();
        await loadFaqs();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this FAQ?")) return;
    const { error } = await supabase.from("faq_responses").delete().eq("id", id);
    if (error) {
      setError(error.message);
    } else {
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      if (editingId === id) cancelEditing();
    }
  }

  if (loading) return null;

  const shell = dark ? "bg-[#050505] text-white" : "bg-white text-slate-900";
  const card = dark ? "border-white/10 bg-black/35" : "border-slate-200 bg-white/75";
  const btn = dark
    ? "border-white/10 bg-white/5 hover:bg-white/10 text-white/75"
    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700";
  const soft = dark ? "text-white/45" : "text-slate-500";

  return (
    <main
      className={`relative min-h-screen overflow-hidden transition-colors duration-500 font-sans ${shell}`}
      onMouseMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        {/* big word */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`select-none font-extrabold tracking-[-0.08em] uppercase text-center leading-none ${
              dark ? "text-white/[0.04]" : "text-slate-900/[0.04]"
            }`}
            style={{
              fontSize: "clamp(72px, 14vw, 220px)",
              transform: "translateY(-2vh)",
            }}
          >
            FAQS
          </div>
        </div>

        <motion.div
          className="absolute -top-[35%] -left-[25%] h-[900px] w-[900px] rounded-full blur-[140px]"
          animate={{ x: [0, 80, 0], y: [0, 40, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background: dark
              ? "radial-gradient(circle at 30% 30%, rgba(99,102,241,.22), transparent 60%)"
              : "radial-gradient(circle at 30% 30%, rgba(79,70,229,.14), transparent 60%)",
          }}
        />
        <motion.div
          className="absolute -bottom-[40%] -right-[30%] h-[980px] w-[980px] rounded-full blur-[150px]"
          animate={{ x: [0, -70, 0], y: [0, -30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background: dark
              ? "radial-gradient(circle at 70% 60%, rgba(168,85,247,.18), transparent 60%)"
              : "radial-gradient(circle at 70% 60%, rgba(147,51,234,.12), transparent 60%)",
          }}
        />

        <div
          className={`absolute inset-0 ${
            dark
              ? "opacity-[0.18] bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)]"
              : "opacity-[0.22] bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.06)_1px,transparent_1px)]"
          } bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_70%,transparent_100%)]`}
        />

        <motion.div className="absolute inset-0" style={spotlightStyle} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border backdrop-blur-xl transition-colors ${btn}`}
            >
              ← Admin
            </Link>
            <span className={`text-xs ${soft}`}>/ FAQs</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDark(!dark)}
              className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border inline-flex items-center gap-2 backdrop-blur-xl ${btn}`}
              aria-label="Toggle theme"
            >
              {dark ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
              {dark ? "Light" : "Dark"}
            </button>
          </div>
        </header>

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25">
              <IconSparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Manage FAQs</h1>
              <p className={`text-xs mt-1 ${soft}`}>
                Create, edit, and delete FAQ entries used by the chatbot.
              </p>
            </div>
          </div>
        </div>

        {/* Add/Edit FAQ card */}
        <section className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className={`relative overflow-hidden rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
          >
            {/* shimmer */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              animate={{ x: ["-40%", "140%"] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
              style={{
                background:
                  "linear-gradient(115deg, transparent 0%, rgba(255,255,255,.22) 45%, transparent 60%)",
                transform: "skewX(-15deg)",
              }}
            />

            <div className="relative p-5 sm:p-7">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">
                  {editingId ? `Editing FAQ #${editingId}` : "Add FAQ"}
                </h2>
                {editingId && (
                  <button
                    onClick={cancelEditing}
                    className={`text-xs font-semibold underline underline-offset-4 ${
                      dark ? "text-white/60 hover:text-white" : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.25 }}
                    className={`mb-4 rounded-2xl border px-4 py-3 text-sm ${
                      dark
                        ? "border-red-500/30 bg-red-900/10 text-red-200"
                        : "border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSave} className="space-y-4">
                {/* Primary keyword */}
                <div className="space-y-1">
                  <label className={`text-sm font-medium ${dark ? "text-white/80" : "text-slate-800"}`}>
                    Main keyword
                  </label>
                  <div
                    className={`rounded-2xl border backdrop-blur-xl transition-colors ${
                      dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                    }`}
                  >
                    <input
                      className={`w-full bg-transparent px-4 py-3 text-sm outline-none ${
                        dark
                          ? "text-white placeholder:text-white/30"
                          : "text-slate-900 placeholder:text-slate-400"
                      }`}
                      placeholder='e.g. "bca-fees" or "admission-bca"'
                      value={primaryKeyword}
                      onChange={(e) => setPrimaryKeyword(e.target.value)}
                    />
                  </div>
                  <p className={`text-xs ${soft}`}>
                    Internal ID used to group this FAQ (also matched if the user types it exactly).
                  </p>
                </div>

                {/* Extra keywords */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className={`text-sm font-medium ${dark ? "text-white/80" : "text-slate-800"}`}>
                      Keywords / phrases
                    </label>
                    <button
                      type="button"
                      onClick={addKeywordField}
                      className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border backdrop-blur-xl transition-colors ${btn}`}
                    >
                      <IconPlus className="h-4 w-4" /> Add keyword
                    </button>
                  </div>
                  <p className={`text-xs ${soft}`}>
                    Add phrases the user might type, e.g. <span className="italic">"bca fees"</span>,{" "}
                    <span className="italic">"bca course fee"</span>, <span className="italic">"tuition"</span>.
                  </p>

                  <div className="space-y-2">
                    {extraKeywords.map((val, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div
                          className={`flex-1 rounded-2xl border backdrop-blur-xl transition-colors ${
                            dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                          }`}
                        >
                          <input
                            className={`w-full bg-transparent px-4 py-3 text-sm outline-none ${
                              dark
                                ? "text-white placeholder:text-white/30"
                                : "text-slate-900 placeholder:text-slate-400"
                            }`}
                            placeholder={`Keyword ${idx + 1}`}
                            value={val}
                            onChange={(e) => updateKeywordField(idx, e.target.value)}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeKeywordField(idx)}
                          className={`text-xs font-semibold underline underline-offset-4 ${
                            dark ? "text-red-300 hover:text-red-200" : "text-red-600 hover:text-red-700"
                          }`}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Default question */}
                <div className="space-y-1">
                  <label className={`text-sm font-medium ${dark ? "text-white/80" : "text-slate-800"}`}>
                    Default question to ask user
                  </label>
                  <div
                    className={`rounded-2xl border backdrop-blur-xl transition-colors ${
                      dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                    }`}
                  >
                    <input
                      className={`w-full bg-transparent px-4 py-3 text-sm outline-none ${
                        dark
                          ? "text-white placeholder:text-white/30"
                          : "text-slate-900 placeholder:text-slate-400"
                      }`}
                      placeholder='e.g. Do you mean "BCA course fees" at Nilgiri College?'
                      value={defaultQuestion}
                      onChange={(e) => setDefaultQuestion(e.target.value)}
                    />
                  </div>
                  <p className={`text-xs ${soft}`}>
                    Optional. This is what the bot can use in a “Did you mean…?” prompt for this FAQ.
                  </p>
                </div>

                {/* Answer */}
                <div className="space-y-1">
                  <label className={`text-sm font-medium ${dark ? "text-white/80" : "text-slate-800"}`}>
                    Answer
                  </label>
                  <div
                    className={`rounded-2xl border backdrop-blur-xl transition-colors ${
                      dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                    }`}
                  >
                    <textarea
                      className={`w-full min-h-[140px] bg-transparent px-4 py-3 text-sm outline-none ${
                        dark
                          ? "text-white placeholder:text-white/30"
                          : "text-slate-900 placeholder:text-slate-400"
                      }`}
                      placeholder="Final answer shown to the user when this FAQ is matched."
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white transition-all disabled:opacity-60 disabled:cursor-not-allowed
                               bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xl shadow-indigo-500/25
                               hover:shadow-indigo-500/35 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    {editingId ? <IconEdit className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
                    {saving ? "Saving..." : editingId ? "Update FAQ" : "Create FAQ"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                      className={`text-sm font-semibold underline underline-offset-4 ${
                        dark ? "text-white/60 hover:text-white" : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </motion.div>
        </section>

        {/* List all FAQs */}
        <section>
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: "easeOut", delay: 0.05 }}
            className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
          >
            <div className="p-5 sm:p-7">
              <h2 className="text-lg font-semibold mb-4">All FAQs</h2>

              {faqs.length === 0 && <p className={`text-sm ${soft}`}>No FAQs yet.</p>}

              <div className="space-y-3">
                {faqs.map((f) => (
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`rounded-2xl border px-4 py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 transition-colors ${
                      editingId === f.id
                        ? dark
                          ? "border-indigo-500/40 bg-indigo-500/10"
                          : "border-indigo-200 bg-indigo-50"
                        : dark
                        ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.06]"
                        : "border-slate-200 bg-white/70 hover:bg-white"
                    }`}
                  >
                    <div className="space-y-2 text-sm flex-1 min-w-0">
                      <div className="font-semibold truncate">
                        #{f.id} •{" "}
                        <span className={`${dark ? "text-indigo-300" : "text-indigo-700"}`}>
                          {f.keyword || "(no keyword)"}
                        </span>
                      </div>

                      {f.keywords && f.keywords.length > 0 && (
                        <div className={`text-xs ${soft}`}>
                          Keywords: {f.keywords.join(", ")}
                        </div>
                      )}

                      <div className={`${dark ? "text-white/80" : "text-slate-800"} whitespace-pre-wrap`}>
                        {f.answer}
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2 self-end sm:self-start min-w-fit">
                      <button
                        onClick={() => startEditing(f)}
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border backdrop-blur-xl transition-colors ${btn}`}
                      >
                        <IconEdit className="h-4 w-4" />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(f.id)}
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border backdrop-blur-xl transition-colors ${
                          dark
                            ? "border-red-500/25 bg-red-900/10 hover:bg-red-900/20 text-red-200"
                            : "border-red-200 bg-red-50 hover:bg-red-100 text-red-700"
                        }`}
                      >
                        <IconTrash className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        <div className={`mt-8 text-center text-[11px] ${dark ? "text-white/25" : "text-slate-400"}`}>
          EduNex · FAQ Management
        </div>
      </div>
    </main>
  );
}