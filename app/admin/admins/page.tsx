"use client";

import Link from "next/link";
import AdminGuard from "../_components/AdminGuard";
import { supabase } from "../../../services/supabase";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";

type AdminRow = { id: number; email: string; password: string; role: string; created_at: string };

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

export default function AdminsPage() {
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("admin");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // theme
  const [dark, setDark] = useState(true);

  // toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  const showToast = (t: string) => {
    setToast(t);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 1600);
  };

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

  async function load() {
    setLoading(true);
    setNotice(null);
    try {
      const { data, error } = await supabase
        .from("admins_local")
        .select("id, email, password, role, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setAdmins(data || []);
    } catch (e: any) {
      setNotice(e.message || "Error loading admins");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addAdmin() {
    if (!email.trim() || !password.trim()) {
      setNotice("Email and password are required.");
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      const { error } = await supabase
        .from("admins_local")
        .insert({ email: email.trim(), password: password.trim(), role });
      if (error) throw error;
      setEmail("");
      setPassword("");
      await load();
      showToast("Admin added");
    } catch (e: any) {
      setNotice(e.message || "Error adding admin");
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: number) {
    setLoading(true);
    setNotice(null);
    try {
      const { error } = await supabase.from("admins_local").delete().eq("id", id);
      if (error) throw error;
      await load();
      showToast("Admin removed");
    } catch (e: any) {
      setNotice(e.message || "Error removing admin");
    } finally {
      setLoading(false);
    }
  }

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
              ADMINS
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

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-6 sm:py-10">
          {/* Header */}
          <header className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Link
                href="/admin"
                className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border backdrop-blur-xl transition-colors ${btn}`}
              >
                ← Admin
              </Link>
              <span className={`text-xs ${soft}`}>/ Admins</span>
            </div>

            <button
              onClick={() => setDark(!dark)}
              className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border inline-flex items-center gap-2 backdrop-blur-xl ${btn}`}
              aria-label="Toggle theme"
            >
              {dark ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
              {dark ? "Light" : "Dark"}
            </button>
          </header>

          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/25">
              <IconShield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Admins</h1>
              <p className={`text-xs mt-1 ${soft}`}>Create and manage staff access.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Add Admin */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className={`lg:col-span-2 relative overflow-hidden rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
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

              <div className="relative p-6">
                <h2 className="text-lg font-semibold tracking-tight">Add Admin</h2>
                <p className={`text-xs mt-1 ${soft}`}>Create a new admin account.</p>

                <div className="mt-5 space-y-3">
                  <div className={`rounded-2xl border backdrop-blur-xl ${dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"}`}>
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email"
                      className={`w-full bg-transparent px-4 py-3 text-sm outline-none ${
                        dark ? "text-white placeholder:text-white/30" : "text-slate-900 placeholder:text-slate-400"
                      }`}
                    />
                  </div>

                  <div className={`rounded-2xl border backdrop-blur-xl ${dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-white"}`}>
                    <input
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="password"
                      className={`w-full bg-transparent px-4 py-3 text-sm outline-none ${
                        dark ? "text-white placeholder:text-white/30" : "text-slate-900 placeholder:text-slate-400"
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className={`rounded-2xl border px-3 py-3 text-sm backdrop-blur-xl transition-colors outline-none ${
                        dark ? "border-white/10 bg-white/5 text-white" : "border-slate-200 bg-white text-slate-900"
                      }`}
                    >
                      <option value="admin">admin</option>
                    </select>

                    <button
                      onClick={addAdmin}
                      disabled={loading}
                      className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white transition-all disabled:opacity-60
                                 bg-gradient-to-r from-indigo-600 to-violet-600 shadow-xl shadow-indigo-500/25
                                 hover:shadow-indigo-500/35 hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <IconPlus className="h-4 w-4" />
                      {loading ? "Saving…" : "Add"}
                    </button>
                  </div>

                  {notice && (
                    <div
                      className={`text-sm rounded-2xl border px-4 py-3 ${
                        dark ? "border-red-500/30 bg-red-900/10 text-red-200" : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      {notice}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Existing admins */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: "easeOut", delay: 0.05 }}
              className={`lg:col-span-3 rounded-[28px] border shadow-2xl backdrop-blur-2xl ${card}`}
            >
              <div className="p-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">Existing Admins</h2>
                    <p className={`text-xs mt-1 ${soft}`}>
                      {loading ? "Refreshing…" : `${admins.length} account(s)`}
                    </p>
                  </div>

                  <button
                    onClick={load}
                    disabled={loading}
                    className={`rounded-full px-3 py-2 text-xs font-semibold transition-colors border backdrop-blur-xl disabled:opacity-60 ${btn}`}
                  >
                    {loading ? "Loading…" : "Refresh"}
                  </button>
                </div>

                <div className="mt-5">
                  {loading ? (
                    <div className={`text-sm ${soft}`}>Loading…</div>
                  ) : admins.length === 0 ? (
                    <div className={`text-sm ${soft}`}>No admins yet.</div>
                  ) : (
                    <ul className="space-y-3">
                      {admins.map((a) => (
                        <li
                          key={a.id}
                          className={`group flex items-center justify-between rounded-2xl border px-4 py-3 transition-colors ${
                            dark
                              ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.06]"
                              : "border-slate-200 bg-white/70 hover:bg-white"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{a.email}</div>
                            <div className={`text-xs mt-1 ${soft}`}>
                              Role: {a.role} · Added: {new Date(a.created_at).toLocaleString()}
                            </div>
                          </div>

                          <button
                            onClick={() => remove(a.id)}
                            disabled={loading}
                            className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold border transition-colors disabled:opacity-60 ${
                              dark
                                ? "border-white/10 bg-white/5 hover:bg-white/10 text-white/75"
                                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                            }`}
                          >
                            <IconTrash className="h-4 w-4" />
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          <div className={`mt-8 text-center text-[11px] ${dark ? "text-white/25" : "text-slate-400"}`}>
            EduNex · Admin Access Management
          </div>
        </div>
      </main>
    </AdminGuard>
  );
}