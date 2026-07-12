"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { HardDrive, Loader2, AlertCircle, ArrowRight, Eye, EyeOff, CheckCircle2 } from "lucide-react";

const inp = "w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/25 outline-none transition-all bg-white/[0.06] border border-white/[0.12] focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/10 focus:bg-indigo-500/[0.06]";

function PasswordStrength({ pw }: { pw: string }) {
  const checks = [pw.length >= 8, /[A-Z]/.test(pw), /[0-9]/.test(pw), /[^a-zA-Z0-9]/.test(pw)];
  const score = checks.filter(Boolean).length;
  const colors = ["", "#ef4444", "#f59e0b", "#6366f1", "#10b981"];
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  if (!pw) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-1 flex-1 rounded-full transition-all"
            style={{ background: i <= score ? colors[score] : "rgba(255,255,255,0.08)" }} />
        ))}
      </div>
      <p className="text-[11px]" style={{ color: colors[score] }}>{labels[score]}</p>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm]         = useState({ username: "", email: "", password: "", confirm: "" });
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error, setError]       = useState("");
  const [done, setDone]         = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError("Passwords do not match"); return; }
    if (form.password.length < 8)       { setError("Password must be at least 8 characters"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.username, email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Registration failed"); return; }
      setDone(true);
      setTimeout(() => router.push("/login?registered=true"), 2000);
    } catch {
      setError("Cannot connect to server. Is Spring Boot running?");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-[#07070f] flex items-center justify-center">
        <div className="text-center">
          <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white">Account created!</h2>
          <p className="text-white/40 text-sm mt-2">Redirecting to sign in…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07070f] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 60% 50% at 50% 20%, rgba(99,102,241,0.1) 0%, transparent 80%)" }} />
      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.018) 1px,transparent 1px)", backgroundSize: "56px 56px" }} />

      <div className="relative w-full max-w-[420px]">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <div className="absolute inset-0 rounded-2xl" style={{ background: "rgba(99,102,241,0.3)", filter: "blur(20px)" }} />
            <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.4),rgba(139,92,246,0.25))", border: "1px solid rgba(99,102,241,0.4)" }}>
              <HardDrive className="w-6 h-6 text-indigo-300" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">CloudVault</h1>
          <p className="text-[11px] text-white/25 mt-1 font-mono tracking-[0.22em] uppercase">Create your vault</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8"
          style={{ background: "rgba(13,13,24,0.9)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 32px 64px rgba(0,0,0,0.6)" }}>

          <h2 className="text-lg font-semibold text-white mb-1">Create your account</h2>
          <p className="text-sm text-white/35 mb-6">Start storing files securely for free</p>

          {/* Google */}
          <button
            onClick={() => { setGLoading(true); signIn("google", { callbackUrl: "/dashboard" }); }}
            disabled={gLoading}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl text-sm font-semibold text-white/80 hover:text-white transition-all mb-5"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            {gLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
            <span className="text-xs text-white/25 font-mono">or</span>
            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.07)" }} />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl px-4 py-3 mb-5 text-sm text-red-400"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.15em] uppercase">Username</label>
              <input type="text" required placeholder="johndoe" className={inp}
                value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.15em] uppercase">Email address</label>
              <input type="email" required placeholder="john@example.com" className={inp}
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.15em] uppercase">Password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  required placeholder="Min 8 characters" className={inp}
                  style={{ paddingRight: "44px" }}
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button type="button" onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <PasswordStrength pw={form.password} />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.15em] uppercase">Confirm password</label>
              <input type="password" required placeholder="Repeat password" className={inp}
                value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
              {form.confirm && form.confirm !== form.password && (
                <p className="text-[11px] text-red-400 mt-1.5">Passwords do not match</p>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white transition-all group mt-2"
              style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create account <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-white/30 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold">Sign in</Link>
          </p>
        </div>
        <p className="text-center text-[11px] text-white/15 mt-5 font-mono tracking-wider">
          End-to-end encrypted · Powered by AWS S3
        </p>
      </div>
    </div>
  );
}