"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  FiActivity,
  FiAlertCircle,
  FiCheck,
  FiClock,
  FiCopy,
  FiCreditCard,
  FiEye,
  FiFilter,
  FiGlobe,
  FiGrid,
  FiList,
  FiLoader,
  FiMapPin,
  FiPhone,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiServer,
  FiShield,
  FiTrash2,
  FiWifi,
  FiWifiOff,
  FiX,
  FiExternalLink,
} from "react-icons/fi";
import {
  getDivisions,
  getDistricts,
  getUpazilas,
} from "@/lib/data/bangladesh-geo";

const formatDateTime = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export default function LiveSubscriptionsPage() {
  const [clients, setClients] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    online: 0,
    active: 0,
    expiringSoon: 0,
    expired: 0,
    offline: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedUpazila, setSelectedUpazila] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "online" | "active" | "expiring" | "expired" | "offline"

  // Modals & Active Items
  const [selectedClient, setSelectedClient] = useState(null);
  const [addSchoolModalOpen, setAddSchoolModalOpen] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [paymentModalData, setPaymentModalData] = useState(null);
  const [tokenModalData, setTokenModalData] = useState(null);
  const [plansList, setPlansList] = useState([]);
  const [addSchoolLoading, setAddSchoolLoading] = useState(false);
  const [paymentSaving, setPaymentSaving] = useState(false);

  // New School Form State
  const [newSchoolForm, setNewSchoolForm] = useState({
    client_name: "",
    domain: "",
    phone: "",
    client_type: "school_erp",
    plan_id: "",
    status: "active",
    division: "",
    district: "",
    upazila: "",
    address: "",
  });

  // Payment Form State
  const [paymentForm, setPaymentForm] = useState({
    periods: 1,
    amount: "",
    channel: "cash",
    trx_id: "",
    note: "",
  });

  // Cascading lists for filter
  const divisions = useMemo(() => getDivisions(), []);
  const filterDistricts = useMemo(
    () => (selectedDivision ? getDistricts(selectedDivision) : []),
    [selectedDivision]
  );
  const filterUpazilas = useMemo(
    () => (selectedDistrict ? getUpazilas(selectedDistrict) : []),
    [selectedDistrict]
  );

  // Cascading lists for Add School Modal
  const modalDistricts = useMemo(
    () => (newSchoolForm.division ? getDistricts(newSchoolForm.division) : []),
    [newSchoolForm.division]
  );
  const modalUpazilas = useMemo(
    () => (newSchoolForm.district ? getUpazilas(newSchoolForm.district) : []),
    [newSchoolForm.district]
  );

  // Fetch Live Subscriptions Data
  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (selectedDivision) params.append("division", selectedDivision);
      if (selectedDistrict) params.append("district", selectedDistrict);
      if (selectedUpazila) params.append("upazila", selectedUpazila);
      if (statusFilter !== "all") params.append("status", statusFilter);

      const res = await fetch(`/api/admin/live-subscriptions?${params.toString()}`, {
        cache: "no-store",
      });

      if (!res.ok) throw new Error("Failed to load live subscriptions");
      const data = await res.json();
      setClients(data.clients || []);
      setSummary(
        data.summary || {
          total: 0,
          online: 0,
          active: 0,
          expiringSoon: 0,
          expired: 0,
          offline: 0,
        }
      );
      setError("");
    } catch (err) {
      setError(err.message || "Something went wrong loading data");
    } finally {
      setLoading(false);
    }
  }, [search, selectedDivision, selectedDistrict, selectedUpazila, statusFilter]);

  // Fetch Plans for Add School Modal
  const fetchPlans = useCallback(async () => {
    try {
      const res = await fetch("/api/plans");
      if (res.ok) {
        const data = await res.json();
        setPlansList(Array.isArray(data) ? data : []);
      }
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh interval (every 30 seconds for live updates)
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchData();
    }, 30000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchData]);

  // Handle Division Change in Filter
  const handleFilterDivisionChange = (e) => {
    setSelectedDivision(e.target.value);
    setSelectedDistrict("");
    setSelectedUpazila("");
  };

  // Handle District Change in Filter
  const handleFilterDistrictChange = (e) => {
    setSelectedDistrict(e.target.value);
    setSelectedUpazila("");
  };

  // Reset Filters
  const handleResetFilters = () => {
    setSearch("");
    setSelectedDivision("");
    setSelectedDistrict("");
    setSelectedUpazila("");
    setStatusFilter("all");
  };

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(selectedDivision) ||
    Boolean(selectedDistrict) ||
    Boolean(selectedUpazila) ||
    statusFilter !== "all";

  // Create New School ERP Instance
  const handleCreateSchool = async (e) => {
    e.preventDefault();
    if (
      !newSchoolForm.client_name ||
      !newSchoolForm.domain ||
      !newSchoolForm.plan_id
    ) {
      alert("Please fill in School Name, Domain, and Pricing Plan.");
      return;
    }

    setAddSchoolLoading(true);
    try {
      const res = await fetch("/api/billing/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSchoolForm),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to register school");
      }

      setAddSchoolModalOpen(false);
      setCreatedCredentials(data);
      setNewSchoolForm({
        client_name: "",
        domain: "",
        phone: "",
        client_type: "school_erp",
        plan_id: "",
        status: "active",
        division: "",
        district: "",
        upazila: "",
        address: "",
      });
      fetchData();
    } catch (err) {
      alert(err.message);
    } finally {
      setAddSchoolLoading(false);
    }
  };

  // Record Manual Payment
  const handleSavePayment = async (e) => {
    e.preventDefault();
    if (!paymentModalData) return;

    setPaymentSaving(true);
    try {
      const res = await fetch("/api/billing/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: paymentModalData.id,
          periods: Number(paymentForm.periods) || 1,
          amount:
            paymentForm.amount === ""
              ? undefined
              : Number(paymentForm.amount),
          channel: paymentForm.channel,
          trx_id: paymentForm.trx_id,
          note: paymentForm.note,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to save payment");

      alert(`Payment recorded successfully! Subscription extended.`);
      setPaymentModalData(null);
      fetchData();
    } catch (err) {
      alert(err.message);
    } finally {
      setPaymentSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-[fadeInUp_0.3s_ease-out]">
      {/* ── Page Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white/70 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-white/50 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-dark tracking-tight">
              লাইভ সাবস্ক্রিপশন (Live Subscriptions)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-dark/50 font-medium mt-1">
            স্কুল ERP রিয়েল-টাইম হার্টবিট, সাবস্ক্রিপশন স্ট্যাটাস এবং ভৌগোলিক ফিল্টারিং ড্যাশবোর্ড
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Auto Refresh Toggle */}
          <button
            type="button"
            onClick={() => setAutoRefresh(!autoRefresh)}
            title={autoRefresh ? "Auto refresh on (every 30s)" : "Auto refresh off"}
            className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer border ${
              autoRefresh
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-white text-dark/50 border-dark/10"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${autoRefresh ? "bg-emerald-500 animate-pulse" : "bg-dark/30"}`}
            />
            {autoRefresh ? "Live 30s" : "Live Off"}
          </button>

          {/* Manual Refresh Button */}
          <button
            type="button"
            onClick={fetchData}
            className="px-3 py-2 rounded-xl bg-white border border-dark/10 text-dark/70 hover:text-dark hover:bg-dark/[0.03] text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <FiRefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            রিফ্রেশ
          </button>

          {/* View Toggle */}
          <div className="flex p-1 rounded-xl bg-dark/5 border border-dark/5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer border-none ${
                viewMode === "grid"
                  ? "bg-white text-tertiary shadow-xs"
                  : "bg-transparent text-dark/40 hover:text-dark/70"
              }`}
              title="Grid View"
            >
              <FiGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer border-none ${
                viewMode === "table"
                  ? "bg-white text-tertiary shadow-xs"
                  : "bg-transparent text-dark/40 hover:text-dark/70"
              }`}
              title="Table View"
            >
              <FiList className="w-4 h-4" />
            </button>
          </div>

          {/* Add School Button */}
          <button
            type="button"
            onClick={() => setAddSchoolModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-linear-to-r from-tertiary to-[#8B5CF6] text-white text-xs font-bold shadow-md hover:shadow-tertiary/20 hover:-translate-y-0.5 transition cursor-pointer inline-flex items-center gap-1.5 border-none"
          >
            <FiPlus className="w-4 h-4" />
            স্কুল যোগ করুন
          </button>
        </div>
      </div>

      {/* ── Summary Stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Schools */}
        <div className="bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-white/60 shadow-xs">
          <div className="flex items-center justify-between text-dark/40 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">মোট স্কুল</span>
            <FiServer className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-dark">{summary.total}</p>
        </div>

        {/* Live Online */}
        <div className="bg-emerald-50/70 backdrop-blur-xs p-4 rounded-2xl border border-emerald-100 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              অনলাইন
            </span>
            <FiWifi className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-emerald-700">{summary.online}</p>
        </div>

        {/* Active Subscriptions */}
        <div className="bg-blue-50/70 backdrop-blur-xs p-4 rounded-2xl border border-blue-100 shadow-xs">
          <div className="flex items-center justify-between text-blue-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">সক্রিয়</span>
            <FiCheck className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-blue-700">{summary.active}</p>
        </div>

        {/* Expiring Soon */}
        <div className="bg-amber-50/70 backdrop-blur-xs p-4 rounded-2xl border border-amber-100 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">শীঘ্রই শেষ (≤৭ দিন)</span>
            <FiClock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-amber-700">{summary.expiringSoon}</p>
        </div>

        {/* Expired */}
        <div className="bg-rose-50/70 backdrop-blur-xs p-4 rounded-2xl border border-rose-100 shadow-xs">
          <div className="flex items-center justify-between text-rose-600 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">মেয়াদোত্তীর্ণ</span>
            <FiAlertCircle className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-rose-700">{summary.expired}</p>
        </div>

        {/* Offline */}
        <div className="bg-slate-50/80 backdrop-blur-xs p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-dark/40 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">অফলাইন</span>
            <FiWifiOff className="w-4 h-4" />
          </div>
          <p className="text-2xl font-black text-dark/70">{summary.offline}</p>
        </div>
      </div>

      {/* ── Advanced Filtering Bar ── */}
      <div className="bg-white/80 backdrop-blur-sm p-4 sm:p-5 rounded-2xl border border-white/60 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark/35 w-4 h-4" />
            <input
              type="text"
              placeholder="স্কুলের নাম, ডোমেইন বা ফোন নম্বর..."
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

          {/* Division Selector */}
          <div>
            <select
              value={selectedDivision}
              onChange={handleFilterDivisionChange}
              className="w-full px-3 py-2.5 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary bg-white cursor-pointer font-medium"
            >
              <option value="">সকল বিভাগ (All Divisions)</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.bn_name} ({d.name})
                </option>
              ))}
            </select>
          </div>

          {/* District Selector (Cascading) */}
          <div>
            <select
              value={selectedDistrict}
              onChange={handleFilterDistrictChange}
              disabled={!selectedDivision}
              className={`w-full px-3 py-2.5 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary bg-white cursor-pointer font-medium ${
                !selectedDivision ? "opacity-50 cursor-not-allowed bg-dark/[0.03]" : ""
              }`}
            >
              <option value="">
                {selectedDivision ? "সকল জেলা (All Districts)" : "আগে বিভাগ সিলেক্ট করুন"}
              </option>
              {filterDistricts.map((dst) => (
                <option key={dst.id} value={dst.name}>
                  {dst.bn_name} ({dst.name})
                </option>
              ))}
            </select>
          </div>

          {/* Upazila Selector (Cascading) */}
          <div>
            <select
              value={selectedUpazila}
              onChange={(e) => setSelectedUpazila(e.target.value)}
              disabled={!selectedDistrict}
              className={`w-full px-3 py-2.5 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary bg-white cursor-pointer font-medium ${
                !selectedDistrict ? "opacity-50 cursor-not-allowed bg-dark/[0.03]" : ""
              }`}
            >
              <option value="">
                {selectedDistrict ? "সকল উপজেলা (All Upazilas)" : "আগে জেলা সিলেক্ট করুন"}
              </option>
              {filterUpazilas.map((u) => (
                <option key={u.name} value={u.name}>
                  {u.bn_name} ({u.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Pills & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dark/5">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: "সকল", count: summary.total },
              { id: "online", label: "🟢 অনলাইন", count: summary.online },
              { id: "active", label: "সক্রিয়", count: summary.active },
              { id: "expiring", label: "শীঘ্রই শেষ", count: summary.expiringSoon },
              { id: "expired", label: "মেয়াদোত্তীর্ণ", count: summary.expired },
              { id: "offline", label: "অফলাইন", count: summary.offline },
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
                {st.label} <span className="text-[10px] opacity-75 font-mono ml-0.5">({st.count})</span>
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 border-none bg-transparent cursor-pointer py-1"
            >
              <FiX className="w-3.5 h-3.5" />
              ফিল্টার মুছুন
            </button>
          )}
        </div>
      </div>

      {/* ── Content Area: Cards or Table ── */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-2 text-dark/40 font-medium">
          <FiLoader className="w-8 h-8 animate-spin text-tertiary" />
          <span className="text-xs">লাইভ ডেটা লোড হচ্ছে...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <FiAlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      ) : clients.length === 0 ? (
        <div className="py-16 text-center bg-white/60 rounded-2xl border border-dark/10 p-6 space-y-2">
          <FiServer className="w-10 h-10 mx-auto text-dark/20 mb-2" />
          <p className="text-sm font-extrabold text-dark">কোনো স্কুল বা সাবস্ক্রিপশন পাওয়া যায়নি</p>
          <p className="text-xs text-dark/50">
            ফিল্টার রিসেট করুন অথবা নতুন স্কুল ERP ইনস্ট্যান্স যুক্ত করুন।
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* ── GRID CARD VIEW (Inspired by User's Reference) ── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {clients.map((item) => {
            const isOnline = item.isOnline;
            const sub = item.subscription;
            const plan = item.plan;
            const remainingDays = item.remainingDays;

            // Border color styles based on status
            const cardTheme =
              item.subStatus === "active"
                ? "border-emerald-300 hover:border-emerald-500 bg-emerald-50/20"
                : item.subStatus === "expiring_soon"
                  ? "border-amber-300 hover:border-amber-500 bg-amber-50/20"
                  : item.subStatus === "expired"
                    ? "border-rose-300 hover:border-rose-500 bg-rose-50/20"
                    : "border-dark/15 hover:border-dark/30 bg-white";

            return (
              <div
                key={item.id}
                className={`rounded-2xl border-2 ${cardTheme} p-4 transition-all duration-200 hover:shadow-lg flex flex-col justify-between relative bg-white/90 backdrop-blur-xs group`}
              >
                <div>
                  {/* Top Header: Online pill & Location badge */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isOnline
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                        }`}
                      />
                      {isOnline ? "অনলাইন (Live)" : "অফলাইন"}
                    </span>

                    {/* Expiration Badge */}
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                        item.subStatus === "active"
                          ? "bg-blue-100 text-blue-800"
                          : item.subStatus === "expiring_soon"
                            ? "bg-amber-100 text-amber-800 animate-bounce"
                            : item.subStatus === "expired"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-dark/10 text-dark/60"
                      }`}
                    >
                      {remainingDays !== null && remainingDays >= 0
                        ? `${remainingDays} দিন বাকি`
                        : item.subStatus === "expired"
                          ? "মেয়াদ শেষ"
                          : "সাবস্ক্রিপশন নেই"}
                    </span>
                  </div>

                  {/* School Name */}
                  <h3 className="text-base font-extrabold text-dark tracking-tight line-clamp-1 group-hover:text-tertiary transition-colors">
                    {item.client_name}
                  </h3>

                  {/* Domain Link */}
                  <a
                    href={`https://${item.domain}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-tertiary hover:underline inline-flex items-center gap-1 mt-0.5 break-all"
                  >
                    <FiGlobe className="w-3 h-3 shrink-0" />
                    {item.domain}
                    <FiExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </a>

                  {/* Location Info (Division > District > Upazila) */}
                  <div className="mt-2 text-[11px] text-dark/70 font-semibold flex items-center gap-1 bg-dark/[0.03] px-2.5 py-1 rounded-lg border border-dark/5">
                    <FiMapPin className="w-3 h-3 text-tertiary shrink-0" />
                    <span className="truncate">
                      {item.division || item.district || item.upazila ? (
                        <>
                          {item.division && <span>{item.division}</span>}
                          {item.district && <span> • {item.district}</span>}
                          {item.upazila && <span> • {item.upazila}</span>}
                        </>
                      ) : (
                        <span className="text-dark/40 font-normal italic">লোকেশন উল্লেখ নেই</span>
                      )}
                    </span>
                  </div>

                  {/* Heartbeat & System Info */}
                  <div className="mt-3 pt-3 border-t border-dark/8 space-y-1.5 text-[11px]">
                    <div className="flex justify-between items-center text-dark/60">
                      <span>শেষ পিং (Ping):</span>
                      <span className="font-semibold text-dark/80">{item.lastPingAgo}</span>
                    </div>
                    <div className="flex justify-between items-center text-dark/60">
                      <span>প্ল্যান:</span>
                      <span className="font-bold text-dark truncate max-w-[130px]">
                        {plan?.plan_name || plan?.name || "School ERP"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-dark/60">
                      <span>মেয়াদ শেষ:</span>
                      <span className="font-semibold text-dark">
                        {item.expireDate ? formatDateTime(item.expireDate) : "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="mt-4 pt-3 border-t border-dark/8 flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentModalData(item);
                      setPaymentForm({
                        periods: 1,
                        amount: "",
                        channel: "cash",
                        trx_id: "",
                        note: "",
                      });
                    }}
                    className="flex-1 py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer border-none"
                  >
                    <FiCreditCard className="w-3 h-3" />
                    পেমেন্ট
                  </button>

                  <button
                    type="button"
                    onClick={() => setTokenModalData(item)}
                    title="API Token & Secret"
                    className="py-1.5 px-2 rounded-xl bg-dark/5 hover:bg-dark/10 text-dark/70 text-[11px] font-bold inline-flex items-center justify-center transition cursor-pointer border-none"
                  >
                    <FiShield className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedClient(item)}
                    title="বিস্তারিত দেখুন"
                    className="py-1.5 px-2 rounded-xl bg-tertiary/10 hover:bg-tertiary/20 text-tertiary text-[11px] font-bold inline-flex items-center justify-center transition cursor-pointer border-none"
                  >
                    <FiEye className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── TABLE VIEW ── */
        <div className="overflow-x-auto rounded-2xl border border-dark/10 bg-white/90 backdrop-blur-xs shadow-xs">
          <table className="min-w-full text-left">
            <thead className="bg-dark/[0.02] border-b border-dark/10">
              <tr>
                <th className="px-4 py-3 text-xs font-black text-dark/60 uppercase">স্কুল ও ডোমেইন</th>
                <th className="px-4 py-3 text-xs font-black text-dark/60 uppercase">অবস্থান (Geo Location)</th>
                <th className="px-4 py-3 text-xs font-black text-dark/60 uppercase">লাইভ স্ট্যাটাস</th>
                <th className="px-4 py-3 text-xs font-black text-dark/60 uppercase">শেষ পিং (Ping)</th>
                <th className="px-4 py-3 text-xs font-black text-dark/60 uppercase">প্ল্যান ও মেয়াদ</th>
                <th className="px-4 py-3 text-xs font-black text-dark/60 uppercase text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark/5 text-xs">
              {clients.map((item) => (
                <tr key={item.id} className="hover:bg-dark/[0.015] transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-extrabold text-dark text-sm">{item.client_name}</p>
                    <a
                      href={`https://${item.domain}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-tertiary font-semibold hover:underline inline-flex items-center gap-1 mt-0.5"
                    >
                      <FiGlobe className="w-3 h-3" /> {item.domain}
                    </a>
                  </td>
                  <td className="px-4 py-3.5">
                    {item.division || item.district ? (
                      <div>
                        <span className="font-bold text-dark block">
                          {item.division} {item.district ? `➔ ${item.district}` : ""}
                        </span>
                        <span className="text-dark/50 text-[11px]">
                          {item.upazila ? `উপজেলা: ${item.upazila}` : ""}
                        </span>
                      </div>
                    ) : (
                      <span className="text-dark/40 italic">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black ${
                        item.isOnline
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                        }`}
                      />
                      {item.isOnline ? "অনলাইন" : "অফলাইন"}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-dark/70 font-semibold">{item.lastPingAgo}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-dark">{item.plan?.plan_name || item.plan?.name || "School ERP"}</p>
                    <p
                      className={`text-[11px] font-extrabold ${
                        item.subStatus === "active"
                          ? "text-emerald-600"
                          : item.subStatus === "expiring_soon"
                            ? "text-amber-600"
                            : "text-rose-600"
                      }`}
                    >
                      {item.remainingDays !== null && item.remainingDays >= 0
                        ? `${item.remainingDays} দিন বাকি (${formatDateTime(item.expireDate)})`
                        : "মেয়াদ শেষ"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentModalData(item);
                          setPaymentForm({
                            periods: 1,
                            amount: "",
                            channel: "cash",
                            trx_id: "",
                            note: "",
                          });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 transition cursor-pointer border-none"
                      >
                        পেমেন্ট
                      </button>
                      <button
                        type="button"
                        onClick={() => setTokenModalData(item)}
                        className="p-1.5 rounded-lg border border-dark/15 text-dark/60 hover:bg-dark/5 transition cursor-pointer border-none bg-transparent"
                        title="API Token"
                      >
                        <FiShield className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedClient(item)}
                        className="p-1.5 rounded-lg border border-dark/15 text-dark/60 hover:bg-dark/5 transition cursor-pointer border-none bg-transparent"
                        title="বিস্তারিত"
                      >
                        <FiEye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── MODAL: Register New School ERP Client ── */}
      {addSchoolModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-dark/10 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto animate-[scaleIn_0.2s_ease-out]">
            <button
              type="button"
              onClick={() => setAddSchoolModalOpen(false)}
              className="absolute top-4 right-4 text-dark/40 hover:text-dark transition cursor-pointer border-none bg-transparent"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-1">
              <FiServer className="w-5 h-5 text-tertiary" />
              <h3 className="text-lg font-black text-dark">নতুন স্কুল ERP ইনস্ট্যান্স যুক্ত করুন</h3>
            </div>
            <p className="text-xs text-dark/50 mb-4">
              স্কুলের তথ্য, অবস্থান (বিভাগ, জেলা, উপজেলা) এবং সাবস্ক্রিপশন প্ল্যান নির্বাচন করুন
            </p>

            <form onSubmit={handleCreateSchool} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-dark/70 mb-1">
                  স্কুল / প্রতিষ্ঠানের নাম *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ঢাকা আইডিয়াল স্কুল ও কলেজ"
                  value={newSchoolForm.client_name}
                  onChange={(e) =>
                    setNewSchoolForm({ ...newSchoolForm, client_name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-dark/70 mb-1">
                  ERP ডোমেইন বাইন্ডিং *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ideal.edubari.bd"
                  value={newSchoolForm.domain}
                  onChange={(e) =>
                    setNewSchoolForm({ ...newSchoolForm, domain: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary font-mono"
                />
              </div>

              {/* ── Cascading Geo Selection ── */}
              <div className="p-3.5 rounded-xl bg-dark/[0.02] border border-dark/10 space-y-3">
                <p className="text-xs font-black text-dark flex items-center gap-1.5">
                  <FiMapPin className="w-3.5 h-3.5 text-tertiary" />
                  ভৌগোলিক অবস্থান (Bangladesh Geo Location)
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Division */}
                  <div>
                    <label className="block text-[11px] font-bold text-dark/60 mb-1">বিভাগ (Division)</label>
                    <select
                      value={newSchoolForm.division}
                      onChange={(e) =>
                        setNewSchoolForm({
                          ...newSchoolForm,
                          division: e.target.value,
                          district: "",
                          upazila: "",
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-dark/15 text-xs text-dark bg-white outline-none focus:border-tertiary"
                    >
                      <option value="">বিভাগ সিলেক্ট করুন</option>
                      {divisions.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.bn_name} ({d.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* District */}
                  <div>
                    <label className="block text-[11px] font-bold text-dark/60 mb-1">জেলা (District)</label>
                    <select
                      value={newSchoolForm.district}
                      onChange={(e) =>
                        setNewSchoolForm({
                          ...newSchoolForm,
                          district: e.target.value,
                          upazila: "",
                        })
                      }
                      disabled={!newSchoolForm.division}
                      className={`w-full px-2.5 py-1.5 rounded-lg border border-dark/15 text-xs text-dark bg-white outline-none focus:border-tertiary ${
                        !newSchoolForm.division ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <option value="">
                        {newSchoolForm.division ? "জেলা সিলেক্ট করুন" : "আগে বিভাগ"}
                      </option>
                      {modalDistricts.map((dst) => (
                        <option key={dst.id} value={dst.name}>
                          {dst.bn_name} ({dst.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Upazila */}
                  <div>
                    <label className="block text-[11px] font-bold text-dark/60 mb-1">উপজেলা (Upazila)</label>
                    <select
                      value={newSchoolForm.upazila}
                      onChange={(e) =>
                        setNewSchoolForm({ ...newSchoolForm, upazila: e.target.value })
                      }
                      disabled={!newSchoolForm.district}
                      className={`w-full px-2.5 py-1.5 rounded-lg border border-dark/15 text-xs text-dark bg-white outline-none focus:border-tertiary ${
                        !newSchoolForm.district ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                    >
                      <option value="">
                        {newSchoolForm.district ? "উপজেলা সিলেক্ট করুন" : "আগে জেলা"}
                      </option>
                      {modalUpazilas.map((u) => (
                        <option key={u.name} value={u.name}>
                          {u.bn_name} ({u.name})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Specific Address */}
                <div>
                  <input
                    type="text"
                    placeholder="বিস্তারিত ঠিকানা (যেমন: বাড়ি/রোড/এলাকা)"
                    value={newSchoolForm.address}
                    onChange={(e) =>
                      setNewSchoolForm({ ...newSchoolForm, address: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-lg border border-dark/15 text-xs text-dark outline-none focus:border-tertiary bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-dark/70 mb-1">যোগাযোগ ফোন নম্বর</label>
                  <input
                    type="text"
                    placeholder="e.g. 017xxxxxxxx"
                    value={newSchoolForm.phone}
                    onChange={(e) =>
                      setNewSchoolForm({ ...newSchoolForm, phone: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-dark/70 mb-1">
                    সাবস্ক্রিপশন প্ল্যান *
                  </label>
                  <select
                    required
                    value={newSchoolForm.plan_id}
                    onChange={(e) =>
                      setNewSchoolForm({ ...newSchoolForm, plan_id: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary bg-white font-medium"
                  >
                    <option value="">প্ল্যান নির্বাচন করুন...</option>
                    {plansList
                      .filter((p) => (p.plan_type || p.planType) === "school_erp")
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.plan_name || p.name} (৳{Number(p.price || 0).toLocaleString()} /{" "}
                          {p.duration_days || 30} days)
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddSchoolModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-dark/60 hover:bg-dark/5 cursor-pointer border-none bg-transparent"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={addSchoolLoading}
                  className="px-5 py-2 rounded-xl bg-linear-to-r from-tertiary to-[#8B5CF6] text-white text-xs font-bold shadow-md hover:shadow-tertiary/20 cursor-pointer border-none"
                >
                  {addSchoolLoading ? "যোগ হচ্ছে..." : "সংরক্ষণ ও API টোকেন জেনারেট"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: Show Generated Credentials ── */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-dark/10 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative">
            <button
              type="button"
              onClick={() => setCreatedCredentials(null)}
              className="absolute top-4 right-4 text-dark/40 hover:text-dark cursor-pointer border-none bg-transparent"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <FiCheck className="w-6 h-6" />
              <h3 className="text-lg font-extrabold text-dark">স্কুল সফলভাবে যুক্ত হয়েছে!</h3>
            </div>
            <p className="text-xs text-dark/60 mb-4">
              নিচের <strong>API Credentials</strong> কপি করে স্কুল ERP সার্ভারের <code>.env</code> ফাইলে যোগ করুন:
            </p>

            <div className="space-y-3 bg-dark/[0.03] p-4 rounded-xl font-mono text-xs text-dark border border-dark/10">
              <div>
                <span className="text-dark/50 text-[10px] uppercase font-bold tracking-wider block">
                  EDUBARI_API_URL
                </span>
                <p className="font-bold select-all text-tertiary mt-0.5">https://edubari.bd</p>
              </div>
              <div>
                <span className="text-dark/50 text-[10px] uppercase font-bold tracking-wider block">
                  ERP_API_TOKEN
                </span>
                <p className="font-bold select-all text-dark break-all mt-0.5">
                  {createdCredentials.erp_api_token || createdCredentials.erpToken}
                </p>
              </div>
              <div>
                <span className="text-dark/50 text-[10px] uppercase font-bold tracking-wider block">
                  ERP_API_SECRET
                </span>
                <p className="font-bold select-all text-dark break-all mt-0.5">
                  {createdCredentials.erp_secret || createdCredentials.erpSecret}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const text = `EDUBARI_API_URL=https://edubari.bd\nERP_API_TOKEN=${
                    createdCredentials.erp_api_token || createdCredentials.erpToken
                  }\nERP_API_SECRET=${createdCredentials.erp_secret || createdCredentials.erpSecret}`;
                  navigator.clipboard.writeText(text);
                  alert("ক্রেডেনশিয়াল কপি করা হয়েছে!");
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer border-none"
              >
                <FiCopy className="w-4 h-4" /> কপি করুন (.env Format)
              </button>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="px-4 py-2 rounded-xl border border-dark/15 text-xs font-semibold text-dark/60 cursor-pointer border-none bg-transparent"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Add Payment ── */}
      {paymentModalData && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-dark/10 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              type="button"
              onClick={() => setPaymentModalData(null)}
              className="absolute top-4 right-4 text-dark/40 hover:text-dark cursor-pointer border-none bg-transparent"
            >
              <FiX className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-1">
              <FiCreditCard className="w-5 h-5 text-emerald-600" />
              <h3 className="text-lg font-bold text-dark">ম্যানুয়াল পেমেন্ট যোগ করুন</h3>
            </div>
            <p className="text-xs text-dark/55 mb-4 font-semibold">
              {paymentModalData.client_name} ({paymentModalData.domain})
            </p>

            <form onSubmit={handleSavePayment} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-dark/70 mb-1">মেয়াদ (টার্ম সংখ্যা)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={paymentForm.periods}
                    onChange={(e) => setPaymentForm({ ...paymentForm, periods: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-dark/70 mb-1">টাকার পরিমাণ (৳)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="৳ Amount"
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-dark/70 mb-1">পেমেন্ট চ্যানেল</label>
                  <select
                    value={paymentForm.channel}
                    onChange={(e) => setPaymentForm({ ...paymentForm, channel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary bg-white"
                  >
                    <option value="cash">ক্যাশ (Cash)</option>
                    <option value="bank">ব্যাংক ট্রান্সফার</option>
                    <option value="bkash">বিকাশ (bKash)</option>
                    <option value="nagad">নগদ (Nagad)</option>
                    <option value="cheque">চেক (Cheque)</option>
                    <option value="other">অন্যান্য</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-dark/70 mb-1">Trx ID / রেফারেন্স</label>
                  <input
                    type="text"
                    value={paymentForm.trx_id}
                    onChange={(e) => setPaymentForm({ ...paymentForm, trx_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-dark/70 mb-1">নোট (ঐচ্ছিক)</label>
                <input
                  type="text"
                  value={paymentForm.note}
                  onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-dark/15 text-xs text-dark outline-none focus:border-tertiary"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalData(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-dark/60 hover:bg-dark/5 border-none bg-transparent cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={paymentSaving}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer border-none"
                >
                  {paymentSaving ? "সংরক্ষণ হচ্ছে..." : "পেমেন্ট সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: View API Token ── */}
      {tokenModalData && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-dark/10 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
            <button
              type="button"
              onClick={() => setTokenModalData(null)}
              className="absolute top-4 right-4 text-dark/40 hover:text-dark cursor-pointer border-none bg-transparent"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <FiShield className="w-5 h-5 text-tertiary" />
              <h3 className="text-base font-extrabold text-dark">API ক্রেডেনশিয়াল</h3>
            </div>
            <p className="text-xs text-dark/50 mb-4">{tokenModalData.client_name}</p>

            <div className="p-3 bg-dark/[0.03] rounded-xl font-mono text-xs space-y-2 border border-dark/10">
              <div>
                <span className="text-[10px] text-dark/40 font-bold block">ERP API TOKEN</span>
                <p className="break-all font-semibold select-all text-dark mt-0.5">
                  {tokenModalData.erp_api_token || "Not Generated"}
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(tokenModalData.erp_api_token);
                  alert("টোকেন কপি করা হয়েছে!");
                }}
                className="px-4 py-2 rounded-xl bg-dark text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border-none"
              >
                <FiCopy className="w-3.5 h-3.5" /> কপি টোকেন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: View Full Details ── */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-dark/10 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedClient(null)}
              className="absolute top-4 right-4 text-dark/40 hover:text-dark cursor-pointer border-none bg-transparent"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <FiServer className="w-5 h-5 text-tertiary" />
              <h3 className="text-lg font-black text-dark">{selectedClient.client_name}</h3>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-dark/[0.02] border border-dark/5">
                <span className="text-dark/40 font-bold block mb-1">ডোমেইন</span>
                <a
                  href={`https://${selectedClient.domain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-tertiary hover:underline inline-flex items-center gap-1"
                >
                  <FiGlobe className="w-3 h-3" /> {selectedClient.domain}
                </a>
              </div>

              <div className="p-3 rounded-xl bg-dark/[0.02] border border-dark/5">
                <span className="text-dark/40 font-bold block mb-1">লাইভ স্ট্যাটাস</span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    selectedClient.isOnline ? "text-emerald-600" : "text-dark/50"
                  }`}
                >
                  {selectedClient.isOnline ? "🟢 অনলাইন" : "⚪ অফলাইন"}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-dark/[0.02] border border-dark/5">
                <span className="text-dark/40 font-bold block mb-1">অবস্থান (Geo Location)</span>
                <p className="font-bold text-dark">
                  {selectedClient.division || "-"} {selectedClient.district ? `➔ ${selectedClient.district}` : ""}
                </p>
                <p className="text-[11px] text-dark/50">
                  {selectedClient.upazila ? `উপজেলা: ${selectedClient.upazila}` : ""}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-dark/[0.02] border border-dark/5">
                <span className="text-dark/40 font-bold block mb-1">ফোন নম্বর</span>
                <p className="font-bold text-dark">{selectedClient.phone || "-"}</p>
              </div>

              <div className="p-3 rounded-xl bg-dark/[0.02] border border-dark/5 col-span-2">
                <span className="text-dark/40 font-bold block mb-1">সাবস্ক্রিপশন প্ল্যান ও মেয়াদ</span>
                <p className="font-extrabold text-sm text-dark">
                  {selectedClient.plan?.plan_name || selectedClient.plan?.name || "School ERP"}
                </p>
                <p className="text-dark/60 mt-0.5">
                  মেয়াদ শেষ: {selectedClient.expireDate ? formatDateTime(selectedClient.expireDate) : "-"} (
                  {selectedClient.remainingDays !== null ? `${selectedClient.remainingDays} দিন বাকি` : "-"})
                </p>
              </div>

              <div className="p-3 rounded-xl bg-dark/[0.02] border border-dark/5 col-span-2">
                <span className="text-dark/40 font-bold block mb-1">সিস্টেম ইনফরমেশন</span>
                <p className="text-dark/70 font-mono text-[11px]">
                  লারাভেল ভার্সন: {selectedClient.erp_connection?.laravel_version || "N/A"} | ERP ভার্সন:{" "}
                  {selectedClient.erp_connection?.erp_version || "N/A"}
                </p>
                <p className="text-dark/50 text-[10px] mt-1">
                  সর্বশেষ পিং রিসিভড: {selectedClient.lastPingAgo}
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                className="px-4 py-2 rounded-xl bg-dark text-white text-xs font-bold cursor-pointer border-none"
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
