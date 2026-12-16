"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  FiActivity,
  FiAlertCircle,
  FiAlertTriangle,
  FiCheck,
  FiClock,
  FiExternalLink,
  FiGlobe,
  FiLoader,
  FiMaximize2,
  FiMinimize2,
  FiMonitor,
  FiRefreshCw,
  FiSearch,
  FiServer,
  FiWifi,
  FiWifiOff,
  FiX,
  FiZap,
} from "react-icons/fi";

const REFRESH_INTERVAL = 5 * 60; // 5 minutes in seconds

const formatResponseTime = (ms) => {
  if (ms === null || ms === undefined) return "-";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
};

const formatTime = (iso) => {
  if (!iso) return "-";
  const date = new Date(iso);
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};

const statusConfig = {
  online: {
    label: "অনলাইন",
    labelEn: "Online",
    color: "emerald",
    icon: FiWifi,
    bg: "bg-emerald-50",
    border: "border-emerald-300",
    borderHover: "hover:border-emerald-500",
    text: "text-emerald-700",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-800",
    badgeBorder: "border-emerald-200",
    dotColor: "bg-emerald-500",
    glowClass: "",
  },
  down: {
    label: "ডাউন",
    labelEn: "DOWN",
    color: "rose",
    icon: FiWifiOff,
    bg: "bg-rose-50",
    border: "border-rose-400",
    borderHover: "hover:border-rose-600",
    text: "text-rose-700",
    badgeBg: "bg-rose-100",
    badgeText: "text-rose-800",
    badgeBorder: "border-rose-200",
    dotColor: "bg-rose-500",
    glowClass: "shadow-[0_0_20px_rgba(244,63,94,0.3)]",
  },
  error: {
    label: "ত্রুটি",
    labelEn: "Error",
    color: "amber",
    icon: FiAlertTriangle,
    bg: "bg-amber-50",
    border: "border-amber-400",
    borderHover: "hover:border-amber-600",
    text: "text-amber-700",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-800",
    badgeBorder: "border-amber-200",
    dotColor: "bg-amber-500",
    glowClass: "shadow-[0_0_15px_rgba(245,158,11,0.25)]",
  },
  slow: {
    label: "ধীর",
    labelEn: "Slow",
    color: "orange",
    icon: FiClock,
    bg: "bg-orange-50",
    border: "border-orange-300",
    borderHover: "hover:border-orange-500",
    text: "text-orange-700",
    badgeBg: "bg-orange-100",
    badgeText: "text-orange-800",
    badgeBorder: "border-orange-200",
    dotColor: "bg-orange-500",
    glowClass: "",
  },
};

export default function WebsiteMonitorPage() {
  const router = useRouter();
  const [sites, setSites] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    online: 0,
    down: 0,
    slow: 0,
    error: 0,
  });
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [lastCheckedAt, setLastCheckedAt] = useState(null);
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedCard, setExpandedCard] = useState(null);
  const [iframeKey, setIframeKey] = useState(0);

  const countdownRef = useRef(null);
  const refreshTimerRef = useRef(null);

  const requestMonitorData = useCallback(async () => {
    const res = await fetch("/api/admin/website-monitor", {
      cache: "no-store",
    });
    if (res.status === 401) {
      router.replace("/admin/login");
      return null;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Failed to load monitor data");
    }
    return data;
  }, [router]);

  const applyMonitorData = useCallback((data) => {
    if (!data) return;
    setSites(data.sites || []);
    setSummary(
      data.summary || { total: 0, online: 0, down: 0, slow: 0, error: 0 }
    );
    setLastCheckedAt(data.checkedAt || new Date().toISOString());
    setError("");
    setIframeKey((prev) => prev + 1);
    setCountdown(REFRESH_INTERVAL);
  }, []);

  // Manual or interval refresh
  const fetchMonitorData = useCallback(async () => {
    setChecking(true);
    try {
      const data = await requestMonitorData();
      applyMonitorData(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
      setChecking(false);
    }
  }, [requestMonitorData, applyMonitorData]);

  // Initial load
  useEffect(() => {
    let cancelled = false;
    requestMonitorData()
      .then((data) => {
        if (!cancelled) applyMonitorData(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Something went wrong");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [requestMonitorData, applyMonitorData]);

  // Close expanded modal on Escape
  useEffect(() => {
    if (!expandedCard) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setExpandedCard(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expandedCard]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    if (!autoRefresh) {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
      return;
    }

    refreshTimerRef.current = setInterval(() => {
      fetchMonitorData();
    }, REFRESH_INTERVAL * 1000);

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    };
  }, [autoRefresh, fetchMonitorData]);

  // Countdown timer (ticks every second)
  useEffect(() => {
    if (!autoRefresh) {
      if (countdownRef.current) clearInterval(countdownRef.current);
      return;
    }

    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) return REFRESH_INTERVAL;
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [autoRefresh]);

  // Format countdown as mm:ss
  const formatCountdown = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // Filter sites
  const filteredSites = sites.filter((site) => {
    if (statusFilter !== "all" && site.siteStatus !== statusFilter) return false;
    if (search) {
      const text = `${site.name || ""} ${site.domain || ""} ${site.division || ""} ${site.district || ""}`.toLowerCase();
      if (!text.includes(search.toLowerCase())) return false;
    }
    return true;
  });

  // Expanded card modal
  const expandedSite = expandedCard
    ? sites.find((s) => s.id === expandedCard)
    : null;

  return (
    <div className="space-y-5 pb-12 animate-[fadeInUp_0.3s_ease-out]">
      {/* ── Page Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white/70 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-white/50 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
              <FiMonitor className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-dark tracking-tight">
                📡 ওয়েবসাইট লাইভ মনিটর
              </h1>
              <p className="text-xs text-dark/50 font-medium">
                Website Live Monitor — রিয়েল-টাইম হেলথ চেক ও লাইভ প্রিভিউ
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Live Badge */}
          {autoRefresh && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-[11px] font-black text-emerald-700 uppercase tracking-wider">
                Live
              </span>
            </div>
          )}

          {/* Countdown */}
          {autoRefresh && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-dark/5 border border-dark/10">
              <FiClock className="w-3.5 h-3.5 text-dark/50" />
              <span className="text-xs font-bold text-dark/70">
                Next check in{" "}
                <span className="text-tertiary font-black text-sm font-mono">
                  {formatCountdown(countdown)}
                </span>
              </span>
            </div>
          )}

          {/* Auto Refresh Toggle */}
          <button
            type="button"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer border ${
              autoRefresh
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-white text-dark/50 border-dark/10"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                autoRefresh ? "bg-emerald-500 animate-pulse" : "bg-dark/30"
              }`}
            />
            {autoRefresh ? "Auto ON" : "Auto OFF"}
          </button>

          {/* Manual Refresh */}
          <button
            type="button"
            onClick={fetchMonitorData}
            disabled={checking}
            className="px-3 py-2 rounded-xl bg-gradient-to-r from-tertiary to-[#8B5CF6] text-white text-xs font-bold shadow-md hover:shadow-tertiary/20 hover:-translate-y-0.5 transition cursor-pointer inline-flex items-center gap-1.5 border-none disabled:opacity-50"
          >
            <FiRefreshCw
              className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`}
            />
            {checking ? "চেক হচ্ছে..." : "এখনই চেক করুন"}
          </button>
        </div>
      </div>

      {/* ── Summary Stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {/* Total */}
        <div className="bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-white/60 shadow-xs">
          <div className="flex items-center justify-between text-dark/40 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              মোট সাইট
            </span>
            <FiServer className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-dark">{summary.total}</p>
        </div>

        {/* Online */}
        <div className="bg-emerald-50/70 backdrop-blur-xs p-4 rounded-2xl border border-emerald-100 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              অনলাইন
            </span>
            <FiWifi className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-emerald-700">
            {summary.online}
          </p>
        </div>

        {/* Down */}
        <div className="bg-rose-50/70 backdrop-blur-xs p-4 rounded-2xl border border-rose-100 shadow-xs">
          <div className="flex items-center justify-between text-rose-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              ডাউন
            </span>
            <FiWifiOff className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-rose-700">{summary.down}</p>
        </div>

        {/* Slow */}
        <div className="bg-orange-50/70 backdrop-blur-xs p-4 rounded-2xl border border-orange-100 shadow-xs">
          <div className="flex items-center justify-between text-orange-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              ধীর
            </span>
            <FiClock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-orange-700">{summary.slow}</p>
        </div>

        {/* Error */}
        <div className="bg-amber-50/70 backdrop-blur-xs p-4 rounded-2xl border border-amber-100 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              ত্রুটি
            </span>
            <FiAlertTriangle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-amber-700">{summary.error}</p>
        </div>
      </div>

      {/* ── Filter Bar ── */}
      <div className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-white/60 shadow-xs">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark/35 w-4 h-4" />
            <input
              type="text"
              placeholder="সাইটের নাম বা ডোমেইন খুঁজুন..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-dark/15 text-xs text-dark placeholder:text-dark/35 outline-none focus:border-tertiary bg-white"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dark/30 hover:text-dark/70 border-none bg-transparent cursor-pointer"
              >
                <FiX className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status filter pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: "সকল", count: summary.total },
              { id: "online", label: "🟢 অনলাইন", count: summary.online },
              { id: "down", label: "🔴 ডাউন", count: summary.down },
              { id: "slow", label: "🟠 ধীর", count: summary.slow },
              { id: "error", label: "⚠️ ত্রুটি", count: summary.error },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  statusFilter === st.id
                    ? "bg-dark text-white border-dark shadow-xs"
                    : "bg-white border-dark/10 text-dark/65 hover:bg-dark/[0.04]"
                }`}
              >
                {st.label}{" "}
                <span className="text-[10px] opacity-75 font-mono ml-0.5">
                  ({st.count})
                </span>
              </button>
            ))}
          </div>

          {/* Last checked time */}
          {lastCheckedAt && (
            <div className="text-[11px] text-dark/40 font-semibold flex items-center gap-1 shrink-0">
              <FiClock className="w-3 h-3" />
              সর্বশেষ চেক: {formatTime(lastCheckedAt)}
            </div>
          )}
        </div>
      </div>

      {/* ── Content Area ── */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-2 text-dark/40 font-medium">
          <FiLoader className="w-8 h-8 animate-spin text-tertiary" />
          <span className="text-xs">ওয়েবসাইট চেক হচ্ছে...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <FiAlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      ) : filteredSites.length === 0 ? (
        <div className="py-16 text-center bg-white/60 rounded-2xl border border-dark/10 p-6 space-y-2">
          <FiMonitor className="w-10 h-10 mx-auto text-dark/20 mb-2" />
          <p className="text-sm font-extrabold text-dark">
            কোনো ওয়েবসাইট পাওয়া যায়নি
          </p>
          <p className="text-xs text-dark/50">
            ফিল্টার রিসেট করুন অথবা Live Subscriptions পেজে নতুন স্কুল যুক্ত করুন
          </p>
        </div>
      ) : (
        /* ── Website Monitor Grid ── */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredSites.map((site, idx) => {
            const config = statusConfig[site.siteStatus] || statusConfig.online;
            const StatusIcon = config.icon;
            const isDown = site.siteStatus === "down" || site.siteStatus === "error";

            return (
              <div
                key={site.id}
                className={`rounded-2xl border-2 ${config.border} ${config.borderHover} ${config.glowClass} bg-white/95 backdrop-blur-xs transition-all duration-500 ease-out hover:shadow-xl relative group overflow-hidden`}
                style={{
                  animation: `fadeInUp 0.4s ease-out ${idx * 0.05}s both`,
                }}
              >
                {/* Down/Error Alert Banner */}
                {isDown && (
                  <div
                    className={`px-4 py-2 ${
                      site.siteStatus === "down"
                        ? "bg-gradient-to-r from-rose-500 to-rose-600"
                        : "bg-gradient-to-r from-amber-500 to-amber-600"
                    } text-white flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
                      </span>
                      <span className="text-xs font-black uppercase tracking-wider">
                        {site.siteStatus === "down"
                          ? "🔴 WEBSITE DOWN"
                          : "⚠️ ERROR DETECTED"}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold opacity-80">
                      {site.error || `Status: ${site.statusCode}`}
                    </span>
                  </div>
                )}

                {/* Mini Browser Frame */}
                <div className="px-3 pt-3">
                  {/* Browser Chrome */}
                  <div className="rounded-t-xl border border-dark/10 border-b-0 bg-dark/[0.03] px-3 py-2 flex items-center gap-2">
                    {/* Traffic lights */}
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    </div>
                    {/* URL Bar */}
                    <div className="flex-1 flex items-center gap-1.5 px-2.5 py-1 bg-white rounded-lg border border-dark/10 mx-1 min-w-0">
                      <FiGlobe className="w-3 h-3 text-dark/30 shrink-0" />
                      <span className="text-[10px] text-dark/60 font-mono truncate">
                        {site.url}
                      </span>
                    </div>
                    {/* External Link */}
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1 rounded hover:bg-dark/5 text-dark/40 hover:text-dark/70 transition"
                      title="Open in new tab"
                    >
                      <FiExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {/* Expand */}
                    <button
                      type="button"
                      onClick={() => setExpandedCard(site.id)}
                      className="p-1 rounded hover:bg-dark/5 text-dark/40 hover:text-dark/70 transition cursor-pointer border-none bg-transparent"
                      title="ফুল স্ক্রিন প্রিভিউ"
                    >
                      <FiMaximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* iframe Preview */}
                  <div className="relative rounded-b-xl border border-dark/10 overflow-hidden bg-white" style={{ height: "200px" }}>
                    {isDown ? (
                      // Show error state instead of iframe
                      <div
                        className={`absolute inset-0 flex flex-col items-center justify-center gap-2 ${
                          site.siteStatus === "down"
                            ? "bg-rose-50"
                            : "bg-amber-50"
                        }`}
                      >
                        <StatusIcon
                          className={`w-10 h-10 ${config.text} animate-pulse`}
                        />
                        <p className={`text-sm font-extrabold ${config.text}`}>
                          {site.siteStatus === "down"
                            ? "সাইট ডাউন!"
                            : "ত্রুটি পাওয়া গেছে"}
                        </p>
                        <p className="text-[11px] text-dark/50 font-medium text-center px-4">
                          {site.error || `HTTP ${site.statusCode}`}
                        </p>
                      </div>
                    ) : site.frameable === false ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-50 px-4 text-center">
                        <StatusIcon className={`w-8 h-8 ${config.text}`} />
                        <p className="text-xs font-extrabold text-dark">
                          সাইট সচল আছে (HTTP {site.statusCode})
                        </p>
                        <p className="text-[11px] text-dark/55">
                          এই ডোমেইনে iframe প্রিভিউ ব্লক করা আছে
                        </p>
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-tertiary text-white text-[11px] font-bold hover:opacity-90 transition"
                        >
                          <FiExternalLink className="w-3 h-3" />
                          নতুন ট্যাবে খুলুন
                        </a>
                      </div>
                    ) : (
                      <>
                        <iframe
                          key={`${site.id}-${iframeKey}`}
                          src={site.url}
                          title={`Live preview of ${site.name}`}
                          className="w-full h-full border-0 pointer-events-none"
                          style={{
                            transform: "scale(0.35)",
                            transformOrigin: "top left",
                            width: "285%",
                            height: "285%",
                          }}
                          sandbox="allow-same-origin allow-scripts allow-forms"
                          loading="lazy"
                        />
                        {/* Overlay to prevent interactions */}
                        <div className="absolute inset-0 bg-transparent" />
                        {/* Loading shimmer */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_2s_infinite] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                      </>
                    )}
                  </div>
                </div>

                {/* Card Footer Info */}
                <div className="p-3 space-y-2.5">
                  {/* Site Name & Status Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-dark truncate group-hover:text-tertiary transition-colors">
                        {site.name}
                      </h3>
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-semibold text-tertiary hover:underline inline-flex items-center gap-1 truncate"
                      >
                        <FiGlobe className="w-3 h-3 shrink-0" />
                        {site.domain}
                      </a>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${config.badgeBg} ${config.badgeText} border ${config.badgeBorder}`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${config.dotColor} ${
                          isDown ? "animate-ping" : site.siteStatus === "online" ? "animate-pulse" : ""
                        }`}
                      />
                      {config.labelEn}
                    </span>
                  </div>

                  {/* Response Time & Status Code */}
                  <div className="flex items-center justify-between gap-2 py-2 px-3 rounded-xl bg-dark/[0.025] border border-dark/5">
                    <div className="flex items-center gap-3">
                      {/* Response Time */}
                      <div className="flex items-center gap-1">
                        <FiZap className="w-3 h-3 text-dark/40" />
                        <span
                          className={`text-xs font-black ${
                            site.responseTime > 3000
                              ? "text-rose-600"
                              : site.responseTime > 1000
                                ? "text-amber-600"
                                : "text-emerald-600"
                          }`}
                        >
                          {formatResponseTime(site.responseTime)}
                        </span>
                      </div>
                      {/* Status Code */}
                      {site.statusCode && (
                        <div className="flex items-center gap-1">
                          <FiActivity className="w-3 h-3 text-dark/40" />
                          <span
                            className={`text-[11px] font-bold ${
                              site.statusCode >= 200 && site.statusCode < 300
                                ? "text-emerald-600"
                                : site.statusCode >= 300 && site.statusCode < 400
                                  ? "text-blue-600"
                                  : "text-rose-600"
                            }`}
                          >
                            {site.statusCode}
                          </span>
                        </div>
                      )}
                    </div>
                    {/* Location */}
                    {(site.division || site.district) && (
                      <span className="text-[10px] text-dark/40 font-semibold truncate max-w-[120px]">
                        📍 {site.division}
                        {site.district ? ` • ${site.district}` : ""}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Expanded Card Modal (Full iframe) ── */}
      {expandedSite && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-[scaleIn_0.2s_ease-out]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-dark/10 bg-dark/[0.02]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border border-dark/10 min-w-0">
                  <FiGlobe className="w-3.5 h-3.5 text-dark/30 shrink-0" />
                  <span className="text-xs text-dark/70 font-mono truncate">
                    {expandedSite.url}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    statusConfig[expandedSite.siteStatus]?.badgeBg
                  } ${statusConfig[expandedSite.siteStatus]?.badgeText}`}
                >
                  {statusConfig[expandedSite.siteStatus]?.labelEn}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={expandedSite.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg hover:bg-dark/5 text-dark/50 hover:text-dark transition"
                  title="Open in new tab"
                >
                  <FiExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setExpandedCard(null)}
                  className="p-2 rounded-lg hover:bg-dark/5 text-dark/50 hover:text-dark transition cursor-pointer border-none bg-transparent"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body - iframe */}
            <div className="flex-1 relative" style={{ minHeight: "500px" }}>
              {expandedSite.siteStatus === "down" ||
              expandedSite.siteStatus === "error" ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-rose-50/50">
                  <FiWifiOff className="w-16 h-16 text-rose-400" />
                  <p className="text-lg font-extrabold text-rose-600">
                    {expandedSite.siteStatus === "down"
                      ? "ওয়েবসাইট ডাউন"
                      : "ত্রুটি পাওয়া গেছে"}
                  </p>
                  <p className="text-sm text-dark/50">
                    {expandedSite.error || `HTTP ${expandedSite.statusCode}`}
                  </p>
                </div>
              ) : expandedSite.frameable === false ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-50 px-6 text-center">
                  <FiGlobe className="w-14 h-14 text-tertiary" />
                  <p className="text-lg font-extrabold text-dark">
                    সাইটটি অনলাইন আছে (HTTP {expandedSite.statusCode})
                  </p>
                  <p className="text-sm text-dark/55 max-w-md">
                    সিকিউরিটি পলিসি (X-Frame-Options / CSP) থাকার কারণে এই সাইটটি iframe-এ প্রিভিউ দেখানো যাচ্ছে না।
                  </p>
                  <a
                    href={expandedSite.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-tertiary text-white text-sm font-bold hover:opacity-90 transition"
                  >
                    <FiExternalLink className="w-4 h-4" />
                    নতুন ট্যাবে সাইট দেখুন
                  </a>
                </div>
              ) : (
                <iframe
                  src={expandedSite.url}
                  title={`Full preview of ${expandedSite.name}`}
                  className="w-full h-full border-0"
                  style={{ minHeight: "500px" }}
                  sandbox="allow-same-origin allow-scripts allow-forms"
                />
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-dark/10 bg-dark/[0.02] flex items-center justify-between text-xs">
              <div className="flex items-center gap-4">
                <span className="text-dark/50 font-semibold">
                  {expandedSite.name}
                </span>
                <span className="text-dark/40">
                  Response:{" "}
                  <span className="font-bold text-dark">
                    {formatResponseTime(expandedSite.responseTime)}
                  </span>
                </span>
                {expandedSite.statusCode && (
                  <span className="text-dark/40">
                    Status:{" "}
                    <span className="font-bold text-dark">
                      {expandedSite.statusCode}
                    </span>
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setExpandedCard(null)}
                className="px-4 py-1.5 rounded-xl bg-dark text-white text-xs font-bold cursor-pointer border-none"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
