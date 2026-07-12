"use client";

import { useEffect, useState, useCallback } from "react";
import { listFiles, downloadFile, deleteFile } from "@/lib/api";
import ShareLinkModal from "@/components/ShareLinkModal";
import { useSearch } from "@/context/SearchContext";
import {
  FileImage, FileVideo, FileText, FileArchive, File,
  Download, Trash2, Loader2, LayoutGrid, List,
  SortAsc, SortDesc, RefreshCw, Share2
} from "lucide-react";

interface FileItem {
  id: number;
  fileName: string;
  contentType: string;
  fileSize: number;
  uploadedAt: string;
}

const FILTERS = ["All", "Images", "Videos", "Documents", "Archives", "Other"];

function getIcon(ct: string) {
  if (ct?.startsWith("image/"))   return { el: FileImage,   color: "#f472b6", bg: "rgba(236,72,153,0.12)" };
  if (ct?.startsWith("video/"))   return { el: FileVideo,   color: "#a78bfa", bg: "rgba(139,92,246,0.12)" };
  if (ct?.includes("pdf") || ct?.includes("text")) return { el: FileText, color: "#f87171", bg: "rgba(239,68,68,0.12)" };
  if (ct?.includes("zip") || ct?.includes("tar"))  return { el: FileArchive, color: "#fbbf24", bg: "rgba(245,158,11,0.12)" };
  return { el: File, color: "#94a3b8", bg: "rgba(148,163,184,0.1)" };
}

function matchesFilter(f: FileItem, filter: string) {
  if (filter === "All")       return true;
  if (filter === "Images")    return f.contentType?.startsWith("image/");
  if (filter === "Videos")    return f.contentType?.startsWith("video/");
  if (filter === "Documents") return f.contentType?.includes("pdf") || f.contentType?.includes("text");
  if (filter === "Archives")  return f.contentType?.includes("zip") || f.contentType?.includes("tar");
  return true;
}

function fmt(b: number) {
  if (!b) return "—";
  if (b < 1024)    return `${b} B`;
  if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1048576).toFixed(1)} MB`;
}

function relTime(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  if (diff < 60000)     return "Just now";
  if (diff < 3600000)   return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000)  return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const panel = { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px" };

export default function FilesPage() {
  const { query }                         = useSearch();
  const [files, setFiles]                 = useState<FileItem[]>([]);
  const [loading, setLoading]             = useState(true);
  const [filter, setFilter]               = useState("All");
  const [sortBy, setSortBy]               = useState<"date" | "name" | "size">("date");
  const [sortDir, setSortDir]             = useState<"asc" | "desc">("desc");
  const [viewMode, setViewMode]           = useState<"list" | "grid">("list");
  const [selected, setSelected]           = useState<Set<number>>(new Set());
  const [deletingId, setDeletingId]       = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [bulkDeleting, setBulkDeleting]   = useState(false);
  const [shareFileId, setShareFileId]     = useState<number | undefined>();
  const [shareOpen, setShareOpen]         = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    listFiles().then((r) => setFiles(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortBy(col); setSortDir("desc"); }
  };

  const filtered = files
    .filter((f) =>
      f.fileName.toLowerCase().includes(query.toLowerCase()) && matchesFilter(f, filter)
    )
    .sort((a, b) => {
      let cmp = 0;
      if (sortBy === "name") cmp = a.fileName.localeCompare(b.fileName);
      if (sortBy === "size") cmp = (a.fileSize || 0) - (b.fileSize || 0);
      if (sortBy === "date") cmp = new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });

  const toggleSelect = (id: number) =>
    setSelected((prev) => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

  const selectAll  = () => setSelected(new Set(filtered.map((f) => f.id)));
  const deselectAll = () => setSelected(new Set());

  const handleDelete = async (f: FileItem) => {
    if (!confirm(`Delete "${f.fileName}"?`)) return;
    setDeletingId(f.id);
    try { await deleteFile(f.id); load(); }
    finally { setDeletingId(null); }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selected.size} file(s)?`)) return;
    setBulkDeleting(true);
    try {
      await Promise.all([...selected].map((id) => deleteFile(id)));
      setSelected(new Set());
      load();
    } finally { setBulkDeleting(false); }
  };

  const handleDownload = async (f: FileItem) => {
    setDownloadingId(f.id);
    try { await downloadFile(f.id, f.fileName); }
    finally { setDownloadingId(null); }
  };

  const SortIcon = sortDir === "asc" ? SortAsc : SortDesc;

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">My Files</h1>
          <p className="text-white/35 text-sm mt-1">
            {loading ? "Loading…" : `${filtered.length} of ${files.length} file${files.length !== 1 ? "s" : ""}`}
            {query && <span className="text-indigo-400"> matching "{query}"</span>}
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold text-white/50 hover:text-white transition-all"
          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Filters + view controls */}
      <div style={panel} className="p-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* Filter pills */}
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all"
                style={{
                  background: filter === f ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${filter === f ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}`,
                  color: filter === f ? "#a5b4fc" : "rgba(255,255,255,0.35)",
                }}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Sort */}
            {(["name", "size", "date"] as const).map((col) => (
              <button
                key={col}
                onClick={() => toggleSort(col)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium capitalize transition-all"
                style={{
                  background: sortBy === col ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${sortBy === col ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.08)"}`,
                  color: sortBy === col ? "#a5b4fc" : "rgba(255,255,255,0.35)",
                }}
              >
                {sortBy === col && <SortIcon className="w-3 h-3" />}
                {col}
              </button>
            ))}

            {/* Divider */}
            <div className="w-px h-5" style={{ background: "rgba(255,255,255,0.1)" }} />

            {/* View mode */}
            {([{ mode: "list", Icon: List }, { mode: "grid", Icon: LayoutGrid }] as const).map(({ mode, Icon }) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className="w-8 h-8 flex items-center justify-center rounded-lg transition-all"
                style={{
                  background: viewMode === mode ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${viewMode === mode ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.08)"}`,
                  color: viewMode === mode ? "#a5b4fc" : "rgba(255,255,255,0.3)",
                }}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div
          className="flex items-center justify-between px-5 py-3 rounded-xl"
          style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)" }}
        >
          <span className="text-[13px] text-indigo-300 font-semibold">
            {selected.size} file{selected.size > 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-3">
            <button onClick={deselectAll} className="text-[12px] text-white/40 hover:text-white transition-colors">
              Deselect all
            </button>
            <button
              onClick={handleBulkDelete}
              disabled={bulkDeleting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-semibold text-red-400 hover:bg-red-500/10 transition-all"
              style={{ border: "1px solid rgba(239,68,68,0.2)" }}
            >
              {bulkDeleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              Delete selected
            </button>
          </div>
        </div>
      )}

      {/* File list */}
      <div style={panel} className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-5 h-5 text-indigo-400/50 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <File className="w-10 h-10 text-white/8 mb-3" />
            <p className="text-[13px] text-white/25">
              {query ? `No files matching "${query}"` : "No files yet"}
            </p>
          </div>
        ) : viewMode === "list" ? (
          <>
            {/* List header */}
            <div
              className="grid gap-4 px-5 py-3 text-[10px] font-semibold text-white/25 uppercase tracking-[0.1em]"
              style={{ gridTemplateColumns: "20px 40px 1fr 110px 90px 80px 72px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <input
                type="checkbox"
                checked={selected.size === filtered.length && filtered.length > 0}
                onChange={selected.size === filtered.length ? deselectAll : selectAll}
                className="accent-indigo-500 w-3.5 h-3.5"
              />
              <span />
              <span>Name</span>
              <span>Type</span>
              <span>Size</span>
              <span>Uploaded</span>
              <span>Actions</span>
            </div>
            <div>
              {filtered.map((f) => {
                const { el: IconEl, color, bg } = getIcon(f.contentType);
                const isSelected = selected.has(f.id);
                return (
                  <div
                    key={f.id}
                    className="group grid gap-4 px-5 py-3.5 items-center transition-all cursor-pointer"
                    style={{
                      gridTemplateColumns: "20px 40px 1fr 110px 90px 80px 72px",
                      background: isSelected ? "rgba(99,102,241,0.06)" : "transparent",
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                    }}
                    onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = isSelected ? "rgba(99,102,241,0.06)" : "transparent"; }}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(f.id)}
                      className="accent-indigo-500 w-3.5 h-3.5"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                      <IconEl className="w-4 h-4" style={{ color }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-white/80 truncate">{f.fileName}</p>
                    </div>
                    <span className="text-[11px] text-white/35 truncate">
                      {f.contentType?.split("/")[1]?.toUpperCase() || "FILE"}
                    </span>
                    <span className="text-[12px] text-white/35 font-mono tabular-nums">{fmt(f.fileSize)}</span>
                    <span className="text-[11px] text-white/30">{relTime(f.uploadedAt)}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setShareFileId(f.id); setShareOpen(true); }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-pink-400 hover:bg-pink-500/10 transition-all"
                        title="Share"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDownload(f)}
                        disabled={downloadingId === f.id}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                        title="Download"
                      >
                        {downloadingId === f.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleDelete(f)}
                        disabled={deletingId === f.id}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
                        title="Delete"
                      >
                        {deletingId === f.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* Grid view */
          <div className="p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filtered.map((f) => {
              const { el: IconEl, color, bg } = getIcon(f.contentType);
              const isSelected = selected.has(f.id);
              return (
                <div
                  key={f.id}
                  onClick={() => toggleSelect(f.id)}
                  className="group relative flex flex-col items-center gap-2.5 p-4 rounded-2xl cursor-pointer transition-all"
                  style={{
                    background: isSelected ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${isSelected ? "rgba(99,102,241,0.35)" : "rgba(255,255,255,0.07)"}`,
                  }}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ background: "#6366f1" }}>
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: bg }}>
                    <IconEl className="w-6 h-6" style={{ color }} />
                  </div>
                  <p className="text-[11px] font-semibold text-white/70 text-center w-full truncate leading-tight px-1">
                    {f.fileName}
                  </p>
                  <p className="text-[10px] text-white/25 font-mono">{fmt(f.fileSize)}</p>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); setShareFileId(f.id); setShareOpen(true); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-pink-400 hover:bg-pink-500/10 transition-all"
                    >
                      <Share2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDownload(f); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                    >
                      {downloadingId === f.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(f); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      {deletingId === f.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ShareLinkModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        defaultFileId={shareFileId}
      />
    </div>
  );
}