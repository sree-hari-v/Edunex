"use client";

import Link from "next/link";
import AdminGuard from "./_components/AdminGuard";
import { clearAdminSession } from "../../services/admin_local";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../services/supabase";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";

type AdminRow = { id: number; email: string; role: string; created_at: string };
type FaqRow = { id: number; keyword: string; updated_at: string };

const THEME_KEY = "edunex_theme";

/* Icons */
function IconChat(props: React.SVGProps<SVGSVGElement>) {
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
function IconBook(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
function IconUsers(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" strokeWidth="2" strokeLinecap="round" />
      <circle cx="9" cy="7" r="4" strokeWidth="2" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function IconArrow(props: React.SVGProps<SVGSVGElement>) {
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
function IconSignOut(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 17l5-5-5-5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 12H9" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function AdminHome() {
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

  function signOut() {
    clearAdminSession();
    if (typeof window !== "undefined") window.location.href = "/";
  }

  const [stats, setStats] = useState<{ admins: number; faqs: number }>({ admins: 0, faqs: 0 });
  const [recentAdmins, setRecentAdmins] = useState<AdminRow[]>([]);
  const [recentFaqs, setRecentFaqs] = useState<FaqRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const { data: admins, error: adminsError } = await supabase
          .from("admins_local")
          .select("id, email, role, created_at")
          .order("created_at", { ascending: false })
          .limit(5);

        const { data: faqs, error: faqsError } = await supabase
          .from("faq_responses")
          .select("id, keyword, updated_at")
          .order("updated_at", { ascending: false })
          .limit(5);

        if (adminsError || faqsError) throw new Error(adminsError?.message || faqsError?.message);

        setRecentAdmins(admins || []);
        setRecentFaqs(faqs || []);
        setStats({ admins: admins ? admins.length : 0, faqs: faqs ? faqs.length : 0 });
      } catch (e: any) {
        setNotice(e?.message || "Failed to load dashboard data.");
      }
    }
    load();
  }, []);

  const shell = dark ? "bg-[#050505] text-white" : "bg-white text-slate-900";
  const card = dark ? "border-white/10 bg-black/35" : "border-slate-200 bg-white/75";
  const btn = dark
    ? "border-white/10 bg-white/5 hover:bg-white/10 text-white/75"
    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700";
  const soft = dark ? "text-white/45" : "text-slate-500";

  return (
    <AdminGuard>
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
              DASHBOARD
            </div>
          </div>

          {/* aurora */}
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

          {/* grid */}
          <div
            className={`absolute inset-0 ${
              dark
                ? "opacity-[0.18] bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)]"
              : "opacity-[0.22] bg-[linear-gradient(to_right,rgba(0,0,0,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.06)_1px,transparent_1px)]"
            } bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_35%,#000_70%,transparent_100%)]`}
          />

          {/* spotlight */}
          <motion.div className="absolute inset-0" style={spotlightStyle} />
        </div>

        {/* Top bar */}
        <header className="relative z-20 mx-auto max-w-7xl px-6 pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25">
                <IconShield className="h-5 w-5 text-white" />
              </div>
              <div className="leading-tight">
                <div className="font-semibold tracking-tight">EduNex Admin</div>
                <div className={`text-[11px] ${soft}`}>Manage FAQs & admins</div>
              </div>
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

              <Link
                href="/chat"
                className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border inline-flex items-center gap-2 backdrop-blur-xl ${btn}`}
              >
                <IconChat className="h-4 w-4" />
                Chat
              </Link>

              <button
                onClick={signOut}
                className="rounded-full px-3 py-2 text-xs font-bold text-white transition-all
                           bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xl shadow-indigo-500/25
                           hover:shadow-indigo-500/35 hover:scale-[1.01] active:scale-[0.99]
                           inline-flex items-center gap-2"
              >
                <IconSignOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="mt-6"
          >
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p className={`mt-2 text-sm ${soft}`}>
              Quick overview and shortcuts for day-to-day operations.
            </p>
          </motion.div>
        </header>

        {/* Content */}
        <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Stat cards */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
            >
              <div className="p-6">
                <div className={`text-xs font-semibold tracking-wider uppercase ${soft}`}>Admins</div>
                <div className="mt-2 text-4xl font-bold">{stats.admins}</div>
                <div className={`mt-2 text-sm ${soft}`}>Recent additions (top 5)</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: "easeOut", delay: 0.05 }}
              className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
            >
              <div className="p-6">
                <div className={`text-xs font-semibold tracking-wider uppercase ${soft}`}>FAQs</div>
                <div className="mt-2 text-4xl font-bold">{stats.faqs}</div>
                <div className={`mt-2 text-sm ${soft}`}>Latest edits (top 5)</div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: "easeOut", delay: 0.1 }}
              className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
            >
              <div className="p-6">
                <div className={`text-xs font-semibold tracking-wider uppercase ${soft}`}>Quick actions</div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href="/admin/faqs"
                    className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-bold text-white transition-all
                               bg-gradient-to-r from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/20
                               hover:shadow-indigo-500/30 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <IconBook className="h-4 w-4" />
                    Manage FAQs
                  </Link>
                  <Link
                    href="/admin/admins"
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border backdrop-blur-xl transition-colors ${btn}`}
                  >
                    <IconUsers className="h-4 w-4" />
                    Manage Admins
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Lists */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
            >
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold tracking-tight">Recent Admins</h2>
                  <Link
                    href="/admin/admins"
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${dark ? "text-white/60 hover:text-white" : "text-slate-600 hover:text-slate-900"} transition`}
                  >
                    View all <IconArrow className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-4 space-y-3">
                  {recentAdmins.length === 0 ? (
                    <div className={`text-sm ${soft}`}>No admins yet.</div>
                  ) : (
                    recentAdmins.map((a) => (
                      <div
                        key={a.id}
                        className={`rounded-2xl border px-4 py-3 ${
                          dark ? "border-white/10 bg-white/[0.04]" : "border-slate-200 bg-white/70"
                        }`}
                      >
                        <div className="font-semibold truncate">{a.email}</div>
                        <div className={`text-xs mt-1 ${soft}`}>
                          Role: {a.role} · {new Date(a.created_at).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: "easeOut", delay: 0.05 }}
              className={`rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
            >
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold tracking-tight">Recent FAQs</h2>
                  <Link
                    href="/admin/faqs"
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${dark ? "text-white/60 hover:text-white" : "text-slate-600 hover:text-slate-900"} transition`}
                  >
                    View all <IconArrow className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mt-4 space-y-3">
                  {recentFaqs.length === 0 ? (
                    <div className={`text-sm ${soft}`}>No FAQs yet.</div>
                  ) : (
                    recentFaqs.map((f) => (
                      <div
                        key={f.id}
                        className={`rounded-2xl border px-4 py-3 ${
                          dark ? "border-white/10 bg-white/[0.04]" : "border-slate-200 bg-white/70"
                        }`}
                      >
                        <div className="font-semibold truncate">{f.keyword}</div>
                        <div className={`text-xs mt-1 ${soft}`}>
                          Updated: {new Date(f.updated_at).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          <AnimatePresence>
            {notice && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.25 }}
                className={`mt-6 rounded-2xl border px-4 py-3 text-sm ${
                  dark ? "border-red-500/30 bg-red-900/10 text-red-200" : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {notice}
              </motion.div>
            )}
          </AnimatePresence>

          <div className={`mt-10 text-center text-[11px] ${dark ? "text-white/25" : "text-slate-400"}`}>
            EduNex · Admin Panel
          </div>
        </section>
      </main>
    </AdminGuard>
  );
}
