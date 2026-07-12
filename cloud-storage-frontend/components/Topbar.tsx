"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Search, Bell, User, Settings, LogOut, ChevronDown, X, Loader2, HardDrive, Upload, Database } from "lucide-react";
import { useSearch } from "@/context/SearchContext";
import { getNotifications } from "@/lib/api";

interface Props {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    isGoogle?: boolean;
  };
}

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  createdAt: string;
}

const pageTitles: Record<string, string> = {
  "/dashboard":           "Cloud Dashboard",
  "/dashboard/files":     "My Files",
  "/dashboard/upload":    "Upload",
  "/dashboard/backups":   "Automated Backups",
  "/dashboard/sync":      "Cloud Sync",
  "/dashboard/recovery":  "Disaster Recovery",
  "/dashboard/cloud":     "Cloud Providers",
  "/dashboard/shared":    "Shared Files",
  "/dashboard/profile":   "Profile",
  "/dashboard/settings":  "Settings",
};

const notifIcon = (type: string) => {
  if (type === "storage") return HardDrive;
  if (type === "backup") return Database;
  return Upload;
};

function relTime(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  if (diff < 3600000) return `${Math.max(1, Math.floor(diff / 60000))}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export default function Topbar({ user }: Props) {
  const pathname          = usePathname();
  const router            = useRouter();
  const { query, setQuery } = useSearch();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notifLoading, setNotifLoading] = useState(false);
  const menuRef           = useRef<HTMLDivElement>(null);
  const notifRef          = useRef<HTMLDivElement>(null);
  const searchRef         = useRef<HTMLInputElement>(null);
  const title             = pageTitles[pathname] ?? "Dashboard";

  const loadNotifications = useCallback(async () => {
    setNotifLoading(true);
    try {
      const res = await getNotifications();
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch {
      setNotifications([]);
    } finally {
      setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  const handleSearch = (value: string) => {
    setQuery(value);
    if (value.trim() && pathname !== "/dashboard/files" && pathname !== "/dashboard") {
      router.push("/dashboard/files");
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && query.trim()) {
      router.push("/dashboard/files");
    }
    if (e.key === "Escape") {
      setQuery("");
      searchRef.current?.blur();
    }
  };

  const toggleNotifications = () => {
    setNotifOpen((open) => {
      if (!open) loadNotifications();
      return !open;
    });
  };

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const unreadCount = notifications.length;

  return (
    <header
      className="flex items-center justify-between px-7 h-[60px] flex-shrink-0 z-40"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(7,7,15,0.85)", backdropFilter: "blur(12px)" }}
    >
      <h1 className="text-[15px] font-bold text-white">{title}</h1>

      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-2.5 px-3.5 py-2 transition-all"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "10px",
            width: query ? "280px" : "240px",
          }}
        >
          <Search className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search files… (Ctrl+K)"
            className="bg-transparent outline-none text-[13px] text-white placeholder-white/25 flex-1 min-w-0"
          />
          {query && (
            <button onClick={() => setQuery("")} className="flex-shrink-0">
              <X className="w-3 h-3 text-white/30 hover:text-white/60 transition-colors" />
            </button>
          )}
        </div>

        <div className="relative" ref={notifRef}>
          <button
            onClick={toggleNotifications}
            className="relative w-9 h-9 flex items-center justify-center rounded-xl transition-all hover:bg-white/5"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4 text-white/40" />
            {unreadCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                style={{ background: "#6366f1", border: "2px solid #07070f" }}
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-80 z-50 overflow-hidden"
              style={{
                background: "rgba(13,13,26,0.97)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "14px",
                boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
              }}
            >
              <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <p className="text-[13px] font-bold text-white">Notifications</p>
                <button onClick={loadNotifications} className="text-[11px] text-indigo-400 hover:text-indigo-300">
                  Refresh
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifLoading ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                  </div>
                ) : notifications.length === 0 ? (
                  <p className="text-[13px] text-white/30 text-center py-10">No notifications</p>
                ) : (
                  notifications.map((n) => {
                    const Icon = notifIcon(n.type);
                    return (
                      <div
                        key={n.id}
                        className="px-4 py-3 hover:bg-white/5 transition-colors"
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                      >
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ background: "rgba(99,102,241,0.12)" }}>
                            <Icon className="w-4 h-4 text-indigo-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-white/80">{n.title}</p>
                            <p className="text-[11px] text-white/40 mt-0.5 leading-relaxed">{n.message}</p>
                            <p className="text-[10px] text-white/25 mt-1">{relTime(n.createdAt)}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition-all hover:bg-white/5"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
            {user?.image ? (
              <img src={user.image} alt="avatar" className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#6366f1,#a78bfa)" }}
              >
                {initials}
              </div>
            )}
            <div className="text-left hidden sm:block">
              <p className="text-[12px] font-semibold text-white leading-tight max-w-[100px] truncate">
                {user?.name || "User"}
              </p>
              <p className="text-[10px] text-white/30 leading-tight max-w-[100px] truncate">
                {user?.email || ""}
              </p>
            </div>
            <ChevronDown
              className="w-3 h-3 text-white/30 transition-transform"
              style={{ transform: menuOpen ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-56 z-50 overflow-hidden"
              style={{
                background: "rgba(13,13,26,0.97)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "14px",
                boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
              }}
            >
              <div className="px-4 py-3.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="flex items-center gap-3">
                  {user?.image ? (
                    <img src={user.image} alt="avatar" className="w-9 h-9 rounded-full object-cover" />
                  ) : (
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-white flex-shrink-0"
                      style={{ background: "linear-gradient(135deg,#6366f1,#a78bfa)" }}
                    >
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-[11px] text-white/35 truncate">{user?.email}</p>
                  </div>
                </div>
              </div>

              <div className="py-1.5">
                {[
                  { icon: User,     label: "View profile",  href: "/dashboard/profile" },
                  { icon: Settings, label: "Settings",       href: "/dashboard/settings" },
                ].map(({ icon: Icon, label, href }) => (
                  <button
                    key={href}
                    onClick={() => { setMenuOpen(false); router.push(href); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] text-white/55 hover:text-white hover:bg-white/5 transition-all"
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>

              <div className="py-1.5" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] text-red-400/70 hover:text-red-400 hover:bg-red-500/6 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
