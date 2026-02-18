"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

// --- Icons ---
function IconMessageSquare(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M7 8h10M7 12h6" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M21 15a4 4 0 0 1-4 4H8l-4 3V5a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v10Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconArrowRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M5 12h14" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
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
function IconBolt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M13 2 3 14h7l-1 8 12-14h-7l-1-6Z" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}
function IconLock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M7 11V8a5 5 0 0 1 10 0v3" strokeWidth="2" strokeLinecap="round" />
      <rect x="6" y="11" width="12" height="10" rx="2" strokeWidth="2" />
      <path d="M12 16v2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function IconShield(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        d="M12 2 20 6v7c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-4Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M9.5 12.5l1.7 1.7 3.8-4.2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const THEME_KEY = "edunex_theme";

export default function LandingPage() {
  const [dark, setDark] = useState(true);

  // mouse-follow spotlight (premium / alive)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 120, damping: 25, mass: 0.2 });
  const smy = useSpring(my, { stiffness: 120, damping: 25, mass: 0.2 });

  // IMPORTANT: motion value string must be derived each render (not .get() in memo)
  const spotlightBackground = useMemo(() => {
    const base = dark ? "rgba(99,102,241,0.18)" : "rgba(79,70,229,0.12)";
    return `radial-gradient(780px circle at var(--mx) var(--my), ${base}, transparent 60%)`;
  }, [dark]);

  // Theme persistence
  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark") setDark(true);
      if (saved === "light") setDark(false);
    } catch {}
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch {}
  }, [dark]);

  return (
    <main
      className={`relative min-h-screen overflow-hidden font-sans transition-colors duration-500 ${
        dark ? "bg-[#050505] text-white" : "bg-white text-slate-900"
      }`}
      onMouseMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
      style={
        {
          // CSS vars for spotlight target
          ["--mx" as any]: `${smx.get()}px`,
          ["--my" as any]: `${smy.get()}px`,
        } as React.CSSProperties
      }
    >
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        {/* aurora blobs */}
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

        {/* texture grain */}
        <div
          className="absolute inset-0 opacity-[0.10] dark:opacity-[0.14] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E\")",
          }}
        />

        {/* grid */}
        <div
          className={`absolute inset-0 ${
            dark
              ? "opacity-[0.18] bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)]"
              : "opacity-[0.22] bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.06)_1px,transparent_1px)]"
          } bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_70%,transparent_100%)]`}
        />

        {/* spotlight (no Variants used, so no TS errors) */}
        <motion.div className="absolute inset-0" style={{ background: spotlightBackground }} />
      </div>

      {/* Top bar */}
      <header className="relative z-20 mx-auto max-w-7xl px-6 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25">
              <IconMessageSquare className="h-5 w-5 text-white" />
            </div>
            <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-black/50 dark:ring-black/70" />
          </div>
          <div className="leading-tight">
            <div className="font-semibold tracking-tight">EduNex</div>
            <div className={`text-[11px] ${dark ? "text-white/40" : "text-slate-500"}`}>
              Nilgiri College AI Assistant
            </div>
          </div>
        </div>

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
      </header>

      {/* HERO */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* left */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              className="mb-6"
            >
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-xl ${
                  dark
                    ? "border-white/10 bg-white/5 text-white/70"
                    : "border-slate-200 bg-white/70 text-slate-600"
                }`}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
                </span>
                Privacy-first · Session-only chat
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1], delay: 0.05 }}
              className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05]"
            >
              Your College
              <br />
              <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                AI Assistant
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1], delay: 0.12 }}
              className={`mt-6 max-w-xl text-base md:text-lg leading-relaxed ${
                dark ? "text-white/55" : "text-slate-600"
              }`}
            >
              Ask about fees, syllabus, admissions, and campus info. Fast answers with a premium chat
              experience—built for students.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1], delay: 0.18 }}
              className="mt-8 flex items-center gap-4"
            >
              <Link
                href="/chat"
                className="group relative inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-sm md:text-base font-bold text-white
                           bg-gradient-to-r from-indigo-600 to-violet-600 shadow-2xl shadow-indigo-500/25
                           hover:shadow-indigo-500/35 transition-all active:scale-[0.98]"
              >
                <span
                  className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,.18), rgba(255,255,255,0), rgba(255,255,255,.18))",
                  }}
                />
                <span className="relative">Start Chat</span>
                <IconArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <div className={`text-xs ${dark ? "text-white/35" : "text-slate-500"}`}>
                Powered by Groq & Gemini
              </div>
            </motion.div>
          </div>

          {/* right: product card */}
          <div className="relative">
            <motion.div
              className="absolute inset-0 rounded-[36px] blur-2xl opacity-70"
              animate={{ opacity: [0.45, 0.7, 0.45] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              style={{
                background: dark
                  ? "radial-gradient(circle at 30% 30%, rgba(99,102,241,.25), transparent 55%), radial-gradient(circle at 70% 70%, rgba(168,85,247,.18), transparent 55%)"
                  : "radial-gradient(circle at 30% 30%, rgba(79,70,229,.16), transparent 55%), radial-gradient(circle at 70% 70%, rgba(147,51,234,.12), transparent 55%)",
              }}
            />

            <motion.div
              initial={{ rotateX: 18, rotateY: -10, y: 30, opacity: 0 }}
              animate={{ rotateX: 10, rotateY: -6, y: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.05 }}
              className={`relative overflow-hidden rounded-[36px] border shadow-2xl backdrop-blur-2xl ${
                dark ? "border-white/10 bg-black/35" : "border-slate-200 bg-white/70"
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className={`flex items-center gap-2 px-5 py-4 border-b ${dark ? "border-white/10" : "border-slate-200"}`}>
                <div className="flex gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <div className={`ml-auto h-6 w-44 rounded-full ${dark ? "bg-white/5" : "bg-slate-100"}`} />
              </div>

              <div className="relative p-8 md:p-10 aspect-[16/11]">
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent dark:from-black/40" />

                <motion.div
                  className={`absolute left-8 top-10 w-[64%] rounded-2xl rounded-bl-sm border p-4 ${
                    dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white/80"
                  }`}
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className={`h-2.5 w-3/4 rounded-full ${dark ? "bg-white/15" : "bg-slate-200"}`} />
                  <div className={`mt-3 h-2.5 w-1/2 rounded-full ${dark ? "bg-white/10" : "bg-slate-100"}`} />
                </motion.div>

                <motion.div
                  className="absolute right-8 bottom-14 w-[46%] rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-600 to-violet-600 p-4 shadow-xl shadow-indigo-500/20"
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                >
                  <div className="h-2.5 w-3/4 rounded-full bg-white/40" />
                  <div className="mt-3 h-2.5 w-1/3 rounded-full bg-white/20" />
                </motion.div>

                <motion.div
                  className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    background: dark
                      ? "radial-gradient(circle, rgba(99,102,241,.32), transparent 60%)"
                      : "radial-gradient(circle, rgba(79,70,229,.22), transparent 60%)",
                  }}
                />

                <div
                  className={`absolute left-1/2 bottom-6 -translate-x-1/2 w-[88%] rounded-full border backdrop-blur-xl flex items-center px-4 py-3 shadow-2xl ${
                    dark ? "border-white/10 bg-black/40" : "border-slate-200 bg-white/75"
                  }`}
                >
                  <div className={`h-2.5 w-40 rounded-full ${dark ? "bg-white/10" : "bg-slate-200"}`} />
                  <div className="ml-auto h-9 w-9 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600" />
                </div>

                <motion.div
                  className="pointer-events-none absolute inset-0 opacity-40"
                  animate={{ x: ["-40%", "140%"] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    background:
                      "linear-gradient(115deg, transparent 0%, rgba(255,255,255,.22) 45%, transparent 60%)",
                    transform: "skewX(-15deg)",
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-16">
        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl p-6 ${
              dark ? "border-white/10 bg-black/35" : "border-slate-200 bg-white/75"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25 flex items-center justify-center">
                <IconBolt className="h-5 w-5 text-white" />
              </div>
              <div className="font-semibold">Fast Answers</div>
            </div>
            <p className={`mt-3 text-sm leading-relaxed ${dark ? "text-white/55" : "text-slate-600"}`}>
              Built for speed—get instant help on courses, fees, admissions, and campus details.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1], delay: 0.05 }}
            className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl p-6 ${
              dark ? "border-white/10 bg-black/35" : "border-slate-200 bg-white/75"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25 flex items-center justify-center">
                <IconLock className="h-5 w-5 text-white" />
              </div>
              <div className="font-semibold">Privacy-first</div>
            </div>
            <p className={`mt-3 text-sm leading-relaxed ${dark ? "text-white/55" : "text-slate-600"}`}>
              Chat history stays in your browser session and clears when you close the tab.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1], delay: 0.1 }}
            className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl p-6 ${
              dark ? "border-white/10 bg-black/35" : "border-slate-200 bg-white/75"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25 flex items-center justify-center">
                <IconShield className="h-5 w-5 text-white" />
              </div>
              <div className="font-semibold">Admin Managed</div>
            </div>
            <p className={`mt-3 text-sm leading-relaxed ${dark ? "text-white/55" : "text-slate-600"}`}>
              Staff can securely manage FAQs and test responses via the admin dashboard.
            </p>
          </motion.div>
        </div>
      </section>

      {/* footer */}
      <footer className="relative z-10 pb-10">
        <div className="mx-auto max-w-7xl px-6">
          <div
            className={`border-t pt-6 text-xs flex flex-col md:flex-row justify-between gap-2 ${
              dark ? "border-white/10 text-white/35" : "border-slate-200 text-slate-500"
            }`}
          >
            <div>© {new Date().getFullYear()} EduNex · Sreehari V.</div>
            <div>Nilgiri College of Arts and Science · Powered by Groq & Gemini</div>

            {/* OPTIONAL ADMIN LINK (uncomment if you need it later)
            <Link
              href="/admin/login"
              className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border ${
                dark
                  ? "border-white/10 bg-white/0 hover:bg-white/10 text-white/70"
                  : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
              }`}
            >
              Admin
            </Link>
            */}
          </div>
        </div>
      </footer>
    </main>
  );
}