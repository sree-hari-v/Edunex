"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { adminLogin } from "../../../services/admin_local";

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
function IconLock(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path
        d="M7 11V8a5 5 0 0 1 10 0v3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect x="6" y="11" width="12" height="10" rx="2" strokeWidth="2" />
      <path d="M12 16v2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const THEME_KEY = "edunex_theme";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dark, setDark] = useState<boolean>(true);

  // mouse-follow spotlight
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

  // init theme from storage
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

  const toggleTheme = () => setDark((v) => !v);

  async function signIn() {
    setLoading(true);
    setNotice(null);
    try {
      const res = await adminLogin(email.trim(), password);
      if (res) {
        window.location.href = "/admin";
      } else {
        setNotice("Invalid email or password.");
      }
    } catch (e: any) {
      setNotice(e?.message || "Failed to login.");
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      signIn();
    }
  }

  return (
    <main
      className={`relative min-h-screen overflow-hidden transition-colors duration-500 font-sans ${
        dark ? "bg-[#050505] text-white" : "bg-white text-slate-900"
      }`}
      onMouseMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      {/* Background: aurora + grid + spotlight + big word */}
      <div className="fixed inset-0 pointer-events-none">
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
            ADMIN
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

      {/* Top bar */}
      <header
        className={`relative z-20 mx-auto max-w-6xl px-6 pt-6 flex items-center justify-between`}
      >
        <Link
          href="/"
          className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border backdrop-blur-xl transition-colors ${
            dark
              ? "border-white/10 bg-white/5 hover:bg-white/10 text-white/75"
              : "border-slate-200 bg-white/70 hover:bg-slate-50 text-slate-700"
          }`}
        >
          <span aria-hidden="true">←</span> EduNex
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border inline-flex items-center gap-2 backdrop-blur-xl ${
              dark
                ? "border-white/10 bg-white/5 hover:bg-white/10 text-white/70"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            }`}
            aria-label="Toggle theme"
          >
            {dark ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
            {dark ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      {/* Center card */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 py-12 md:py-16">
        <div className="mx-auto max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className={`relative overflow-hidden rounded-[28px] border shadow-2xl backdrop-blur-2xl ${
              dark ? "border-white/10 bg-black/35" : "border-slate-200 bg-white/75"
            }`}
          >
            {/* shimmer sweep */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-35"
              animate={{ x: ["-40%", "140%"] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
              style={{
                background:
                  "linear-gradient(115deg, transparent 0%, rgba(255,255,255,.22) 45%, transparent 60%)",
                transform: "skewX(-15deg)",
              }}
            />

            <div className="relative p-6 md:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25">
                      <IconLock className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl font-semibold tracking-tight">Admin Login</h1>
                      <p className={`text-xs mt-1 ${dark ? "text-white/45" : "text-slate-500"}`}>
                        Secure access to the dashboard
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div
                  className={`rounded-2xl border backdrop-blur-xl transition-colors ${
                    dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                  }`}
                >
                  <input
                    type="email"
                    className={`w-full bg-transparent px-4 py-3 text-sm outline-none ${
                      dark ? "text-white placeholder:text-white/30" : "text-slate-900 placeholder:text-slate-400"
                    }`}
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    onKeyDown={onKeyDown}
                  />
                </div>

                <div
                  className={`rounded-2xl border backdrop-blur-xl transition-colors ${
                    dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"
                  }`}
                >
                  <input
                    type="password"
                    className={`w-full bg-transparent px-4 py-3 text-sm outline-none ${
                      dark ? "text-white placeholder:text-white/30" : "text-slate-900 placeholder:text-slate-400"
                    }`}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    onKeyDown={onKeyDown}
                  />
                </div>

                <button
                  onClick={signIn}
                  disabled={loading}
                  className="w-full rounded-2xl px-4 py-3 text-sm font-bold text-white transition-all disabled:opacity-50
                             bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xl shadow-indigo-500/25
                             hover:shadow-indigo-500/35 hover:scale-[1.01] active:scale-[0.99]"
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>

                <AnimatePresence>
                  {notice && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.25 }}
                      className={`text-sm rounded-2xl border px-4 py-3 ${
                        dark
                          ? "border-red-500/30 bg-red-900/10 text-red-200"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      {notice}
                    </motion.div>
                  )}
                </AnimatePresence>

                <p className={`text-[11px] mt-2 ${dark ? "text-white/35" : "text-slate-500"}`}>
                  Only authorized staff can access admin features.
                </p>
              </div>
            </div>
          </motion.div>

          {/* tiny footer */}
          <div className={`mt-6 text-center text-[11px] ${dark ? "text-white/25" : "text-slate-400"}`}>
            EduNex · Admin Portal
          </div>
        </div>
      </section>
    </main>
  );
}