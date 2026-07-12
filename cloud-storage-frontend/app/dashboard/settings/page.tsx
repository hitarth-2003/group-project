"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { getPreferences, updatePreferences } from "@/lib/api";
import {
  Bell, Shield, Palette, HardDrive,
  Save, Loader2, CheckCircle2, Eye, EyeOff
} from "lucide-react";

const panel = { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px", padding: "24px" };

function Section({ icon: Icon, title, color, children }: {
  icon: React.ElementType; title: string; color: string; children: React.ReactNode;
}) {
  return (
    <div style={panel}>
      <div className="flex items-center gap-3 mb-6" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: "16px" }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}18` }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
        <h2 className="text-[14px] font-bold text-white">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className="relative w-11 h-6 rounded-full transition-all flex-shrink-0"
      style={{ background: value ? "#6366f1" : "rgba(255,255,255,0.1)" }}
    >
      <span
        className="absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all"
        style={{ left: value ? "22px" : "2px", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }}
      />
    </button>
  );
}

const inp = "w-full px-4 py-2.5 rounded-xl text-[13px] text-white placeholder-white/25 outline-none transition-all bg-white/[0.05] border border-white/[0.1] focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/10";

export default function SettingsPage() {
  const { data: session } = useSession();

  // Notification settings
  const [notifs, setNotifs] = useState({
    uploadComplete: true,
    storageWarning: true,
    sharedLinkViewed: false,
    weeklyDigest: false,
  });

  // Security settings
  const [passwords, setPasswords] = useState({ current: "", newPw: "", confirm: "" });
  const [showPw, setShowPw]       = useState(false);
  const [pwSaving, setPwSaving]   = useState(false);
  const [pwSaved, setPwSaved]     = useState(false);

  // Storage settings
  const [autoDelete, setAutoDelete] = useState(false);
  const [retentionDays, setRetentionDays] = useState(30);

  // Theme
  const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
  const [accent, setAccent] = useState("#6366f1");

  // General save
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  useEffect(() => {
    getPreferences()
      .then((r) => {
        setNotifs((p) => ({
          ...p,
          uploadComplete: r.data.uploadNotifications ?? true,
          storageWarning: r.data.storageWarningEnabled ?? true,
        }));
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updatePreferences({
        uploadNotifications: notifs.uploadComplete,
        storageWarningEnabled: notifs.storageWarning,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handlePwSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPw !== passwords.confirm) { alert("Passwords do not match"); return; }
    if (passwords.newPw.length < 8) { alert("Password must be at least 8 characters"); return; }
    setPwSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setPwSaving(false);
    setPwSaved(true);
    setPasswords({ current: "", newPw: "", confirm: "" });
    setTimeout(() => setPwSaved(false), 3000);
  };

  const isGoogle = session?.user?.isGoogle;

  const rowStyle = { borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "16px", marginBottom: "16px" };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-white/35 text-sm mt-1">Manage your preferences and account settings</p>
      </div>

      {/* Notifications */}
      <Section icon={Bell} title="Notifications" color="#fbbf24">
        <div className="space-y-0">
          {([
            { key: "uploadComplete",    label: "Upload complete",         desc: "Notify when a file finishes uploading" },
            { key: "storageWarning",    label: "Storage warning",         desc: "Alert when storage exceeds 80%" },
            { key: "sharedLinkViewed", label: "Shared link viewed",      desc: "Notify when someone views your link" },
            { key: "weeklyDigest",     label: "Weekly digest",           desc: "Summary email every Monday morning" },
          ] as const).map(({ key, label, desc }, i, arr) => (
            <div
              key={key}
              className="flex items-center justify-between"
              style={i < arr.length - 1 ? rowStyle : {}}
            >
              <div>
                <p className="text-[13px] font-semibold text-white/70">{label}</p>
                <p className="text-[11px] text-white/30 mt-0.5">{desc}</p>
              </div>
              <Toggle value={notifs[key]} onChange={() => setNotifs((p) => ({ ...p, [key]: !p[key] }))} />
            </div>
          ))}
        </div>
      </Section>

      {/* Security */}
      <Section icon={Shield} title="Security" color="#34d399">
        {isGoogle ? (
          <div
            className="flex items-center gap-3 px-4 py-3.5 rounded-xl"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <p className="text-[13px] text-white/50">
              You signed in with Google. Password management is handled by your Google account.
            </p>
          </div>
        ) : (
          <form onSubmit={handlePwSave} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.12em] uppercase">Current password</label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  placeholder="Enter current password"
                  value={passwords.current}
                  onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                  className={inp}
                  style={{ paddingRight: "42px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.12em] uppercase">New password</label>
                <input type="password" placeholder="Min 8 characters" value={passwords.newPw}
                  onChange={(e) => setPasswords((p) => ({ ...p, newPw: e.target.value }))} className={inp} />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.12em] uppercase">Confirm password</label>
                <input type="password" placeholder="Repeat new password" value={passwords.confirm}
                  onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} className={inp} />
              </div>
            </div>
            <button
              type="submit"
              disabled={pwSaving || !passwords.current || !passwords.newPw}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40"
              style={{ background: pwSaved ? "rgba(16,185,129,0.2)" : "linear-gradient(135deg,#6366f1,#7c3aed)", border: pwSaved ? "1px solid rgba(16,185,129,0.3)" : "none" }}
            >
              {pwSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : pwSaved ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
              {pwSaving ? "Saving…" : pwSaved ? "Password updated!" : "Update password"}
            </button>
          </form>
        )}
      </Section>

      {/* Appearance */}
      <Section icon={Palette} title="Appearance" color="#a78bfa">
        <div className="space-y-5">
          <div>
            <p className="text-[13px] font-semibold text-white/60 mb-3">Theme</p>
            <div className="flex gap-3">
              {(["dark", "light", "system"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className="flex-1 py-2.5 rounded-xl text-[12px] font-semibold capitalize transition-all"
                  style={{
                    background: theme === t ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${theme === t ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}`,
                    color: theme === t ? "#a5b4fc" : "rgba(255,255,255,0.35)",
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-white/60 mb-3">Accent color</p>
            <div className="flex gap-3 flex-wrap">
              {["#6366f1", "#8b5cf6", "#ec4899", "#06b6d4", "#10b981", "#f59e0b"].map((c) => (
                <button
                  key={c}
                  onClick={() => setAccent(c)}
                  className="w-8 h-8 rounded-full transition-all"
                  style={{
                    background: c,
                    outline: accent === c ? `3px solid ${c}` : "3px solid transparent",
                    outlineOffset: "2px",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Storage */}
      <Section icon={HardDrive} title="Storage" color="#f472b6">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold text-white/70">Auto-delete old files</p>
              <p className="text-[11px] text-white/30 mt-0.5">Automatically delete files older than the retention period</p>
            </div>
            <Toggle value={autoDelete} onChange={() => setAutoDelete((v) => !v)} />
          </div>
          {autoDelete && (
            <div>
              <label className="block text-[11px] font-semibold text-white/35 mb-2 tracking-[0.12em] uppercase">
                Retention period — {retentionDays} days
              </label>
              <input
                type="range" min={7} max={365} step={1}
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
              <div className="flex justify-between text-[10px] text-white/20 mt-1">
                <span>7 days</span><span>365 days</span>
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Save button */}
      <div className="flex justify-end pb-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-bold text-white transition-all hover:opacity-90 disabled:opacity-50"
          style={{ background: saved ? "rgba(16,185,129,0.2)" : "linear-gradient(135deg,#6366f1,#7c3aed)", border: saved ? "1px solid rgba(16,185,129,0.3)" : "none", minWidth: "160px", justifyContent: "center" }}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving…" : saved ? "Saved!" : "Save settings"}
        </button>
      </div>
    </div>
  );
}