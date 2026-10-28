"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiVideo,
  FiX,
  FiCheckSquare,
  FiBarChart2,
  FiFileText,
  FiClock,
  FiChevronDown,
  FiChevronUp,
  FiExternalLink,
  FiAward,
  FiRefreshCw,
} from "react-icons/fi";
import { FaPlay, FaYoutube } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

// Videos dataset for the 3 main parts
const teacherVideos = [
  {
    id: "attendance-tutorial",
    partNumber: "01",
    tagBn: "পার্ট ১: ডিজিটাল হাজিরা",
    tagEn: "Part 1: Digital Attendance",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    playBtnColor: "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30",
    accentColor: "emerald",
    titleBn: "ডিজিটাল হাজিরা গ্রহণ ও অটো এসএমএস — ভিডিও গাইড",
    titleEn: "Digital Attendance & Instant SMS — Video Guide",
    descBn:
      "মোবাইলে মাত্র ১-ক্লিকে পুরো ক্লাসের রোল কল সম্পন্ন করুন। অনুপস্থিত শিক্ষার্থীদের অভিভাবকদের মোবাইলে তাৎক্ষণিক স্বয়ংক্রিয় বাংলা এসএমএস পৌঁছে যাবে।",
    descEn:
      "Take class roll calls in just 1-click from any smartphone. Absentee students' parents instantly receive automated SMS alerts.",
    youtubeId: "dQw4w9WgXcQ",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnail: "/features/attendance-tracking.webp",
    duration: "০৫:২০ মিনিট",
    durationEn: "05:20 mins",
    keyStepsBn: [
      "টিচার পোর্টালে লগইন করে নিজের শ্রেণি ও শাখা নির্বাচন করুন।",
      "সব শিক্ষার্থী ডিফল্ট 'উপস্থিত' থাকবে; শুধু অনুপস্থিতদের মার্ক করুন।",
      "'সাবমিট' চাপলেই স্বয়ংক্রিয়ভাবে অনুপস্থিতদের বাড়ি এসএমএস চলে যাবে।",
    ],
    keyStepsEn: [
      "Log into Teacher Portal and select assigned class & section.",
      "All students default to 'Present'; tap 'Absent' for missing ones.",
      "Click 'Submit' to automatically send SMS to absentee parents.",
    ],
  },
  {
    id: "mark-entry-tutorial",
    partNumber: "02",
    tagBn: "পার্ট ২: নম্বর ও রেজাল্ট এন্ট্রি",
    tagEn: "Part 2: Mark & Result Entry",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    playBtnColor: "bg-blue-600 hover:bg-blue-500 shadow-blue-600/30",
    accentColor: "blue",
    titleBn: "পরীক্ষার নম্বর এন্ট্রি ও স্বয়ংক্রিয় গ্রেডিং — ভিডিও গাইড",
    titleEn: "Exam Mark Entry & Auto Grading — Video Guide",
    descBn:
      "ক্লাস টেস্ট ও ফাইনাল পরীক্ষার বিষয়ভিত্তিক নম্বর দ্রুত ইনপুট দিন। সিস্টেম স্বয়ংক্রিয়ভাবে মোট নম্বর, জিপিএ (GPA) ও গ্রেড গণনা করবে।",
    descEn:
      "Enter subject scores for class tests and term finals effortlessly. The system calculates totals, GPA, and letter grades automatically.",
    youtubeId: "dQw4w9WgXcQ",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnail: "/features/result-grade-management.webp",
    duration: "০৬:৪৫ মিনিট",
    durationEn: "06:45 mins",
    keyStepsBn: [
      "পরীক্ষা এবং বিষয় সিলেক্ট করুন।",
      "রোল অনুযায়ী সৃজনশীল (CQ) ও বহুনির্বাচনী (MCQ) নম্বর বসান।",
      "নম্বর সীমা অতিক্রম করলে লাল সতর্কতা আসবে; ভেরিফাই করে সাবমিট করুন।",
    ],
    keyStepsEn: [
      "Select exam term and assigned subject.",
      "Input CQ and MCQ scores for each student roll.",
      "Instant validation prevents entering scores exceeding total marks.",
    ],
  },
  {
    id: "question-making-tutorial",
    partNumber: "03",
    tagBn: "পার্ট ৩: প্রশ্ন তৈরি ও এআই মেকার",
    tagEn: "Part 3: Question Making & AI Generator",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    playBtnColor: "bg-purple-600 hover:bg-purple-500 shadow-purple-600/30",
    accentColor: "purple",
    titleBn: "এআই দিয়ে সৃজনশীল ও MCQ প্রশ্ন তৈরি — ভিডিও গাইড",
    titleEn: "AI Creative & MCQ Question Generator — Video Guide",
    descBn:
      "এনসিটিবি (NCTB) কারিকুলাম অনুযায়ী মাত্র ৩০ সেকেন্ডে বোর্ড স্ট্যান্ডার্ড সৃজনশীল (CQ) ও বহুনির্বাচনী প্রশ্নপত্র তৈরি ও প্রিন্ট করুন।",
    descEn:
      "Generate board-standard creative stems (CQ) and MCQs according to curriculum in just 30 seconds with instant PDF export.",
    youtubeId: "dQw4w9WgXcQ",
    youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    thumbnail: "/features/online-exam-system.webp",
    duration: "০৭:১৫ মিনিট",
    durationEn: "07:15 mins",
    keyStepsBn: [
      "শ্রেণি, বিষয় এবং নির্দিষ্ট অধ্যায় নির্বাচন করুন।",
      "প্রশ্নের ধরণ (সৃজনশীল CQ / বহুনির্বাচনী MCQ) সিলেক্ট করুন।",
      "'জেনারেট প্রশ্ন' চাপলেই প্রতিষ্ঠানের হেডার সহ সম্পূর্ণ প্রশ্নপত্র প্রস্তুত!",
    ],
    keyStepsEn: [
      "Select class, subject, and chapter name.",
      "Choose question style (Creative CQ / Objective MCQ).",
      "Click 'Generate Paper' to produce a formatted exam paper instantly!",
    ],
  },
];

export default function TeacherPortalView() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  // Active Video Modal State
  const [activeVideo, setActiveVideo] = useState(null);

  // Close modal on ESC key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveVideo(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // 1. Compact Attendance Simulator
  const [mockStudents, setMockStudents] = useState([
    { roll: 1, name: "আব্দুল্লাহ আল মামুন", nameEn: "Abdullah Al Mamun", present: true },
    { roll: 2, name: "তাসনিয়া ফারহিন", nameEn: "Tasnia Farhin", present: false },
  ]);
  const toggleAttendance = (roll) => {
    setMockStudents((prev) =>
      prev.map((s) => (s.roll === roll ? { ...s, present: !s.present } : s))
    );
  };
  const presentCount = mockStudents.filter((s) => s.present).length;
  const attendancePercent = Math.round((presentCount / mockStudents.length) * 100);

  // 2. Compact Mark Entry Simulator
  const [cqScore, setCqScore] = useState(58);
  const [mcqScore, setMcqScore] = useState(26);
  const totalScore = Math.min(100, Math.max(0, Number(cqScore) + Number(mcqScore)));
  const getGrade = (total) => {
    if (total >= 80) return { grade: "A+", gpa: "5.00", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
    if (total >= 70) return { grade: "A", gpa: "4.00", color: "text-blue-700 bg-blue-50 border-blue-200" };
    if (total >= 60) return { grade: "A-", gpa: "3.50", color: "text-sky-700 bg-sky-50 border-sky-200" };
    if (total >= 50) return { grade: "B", gpa: "3.00", color: "text-amber-700 bg-amber-50 border-amber-200" };
    return { grade: "Pass", gpa: "2.50", color: "text-slate-700 bg-slate-50 border-slate-200" };
  };
  const currentGrade = getGrade(totalScore);

  // 3. Compact Question Making Simulator
  const [questionType, setQuestionType] = useState("mcq");
  const [isGenerating, setIsGenerating] = useState(false);
  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
    }, 500);
  };

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      qBn: "শিক্ষকরা কি তাদের নিজস্ব স্মার্টফোন থেকে পোর্টাল ব্যবহার করতে পারবেন?",
      qEn: "Can teachers access the portal directly from their smartphones?",
      aBn: "হ্যাঁ, EduBari টিচার পোর্টাল ১০০% মোবাইল ফ্রেন্ডলি ও রেসপন্সিভ। ক্লাসরুমে মোবাইল ব্রাউজার দিয়ে যেকোনো সময় হাজিরা ও মার্কস এন্ট্রি করা যায়।",
      aEn: "Yes! EduBari Teacher Portal is 100% mobile-friendly. Teachers can take roll calls and enter grades from any phone browser.",
    },
    {
      qBn: "হাজিরা নেওয়ার সাথে সাথে কি অভিভাবকদের কাছে এসএমএস যায়?",
      qEn: "Are SMS notifications sent instantly when marking attendance?",
      aBn: "হ্যাঁ, শিক্ষক হাজিরা সাবমিট করার সাথে সাথে প্রতিষ্ঠানের অনুমোদিত গেটওয়ে দিয়ে অনুপস্থিত শিক্ষার্থীর অভিভাবকের ফোনে স্বয়ংক্রিয় এসএমএস চলে যায়।",
      aEn: "Yes, once attendance is submitted, automated SMS alerts are immediately sent to parents of absent students.",
    },
    {
      qBn: "AI কোশ্চেন মেকারে কি বাংলা ও ইংরেজি উভয় মাধ্যমের প্রশ্ন করা যায়?",
      qEn: "Does the AI Question Generator support both Bangla & English mediums?",
      aBn: "হ্যাঁ, বাংলা ও ইংরেজি উভয় ভার্সনেই NCTB কারিকুলাম অনুসরণ করে সৃজনশীল ও MCQ প্রশ্নপত্র স্বয়ংক্রিয়ভাবে তৈরি ও প্রিন্ট করা যায়।",
      aEn: "Yes, it creates high-quality Creative (CQ) and Objective (MCQ) question sheets for both Bangla and English curriculums.",
    },
  ];

  return (
    <div className="w-full bg-slate-50/60 min-h-screen py-6 sm:py-8 lg:py-10 selection:bg-blue-100 selection:text-blue-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Navigation Breadcrumb */}
        <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/#features"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs hover:border-blue-300"
          >
            <FiArrowLeft className="w-3.5 h-3.5" />
            <span>{isBn ? "ফিচারসমূহে ফিরুন" : "Back to Features"}</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{isBn ? "লাইভ টিউটোরিয়াল ও গাইড" : "Live Tutorials & Guide"}</span>
          </div>
        </div>

        {/* HERO SECTION: Compact */}
        <div className="relative rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden p-5 sm:p-7 mb-6 sm:mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200/90 text-blue-700 text-[11px] font-black uppercase tracking-wider">
                <FiAward className="w-3 h-3 text-blue-600" />
                <span>{isBn ? "শিক্ষক প্রশিক্ষণ নির্দেশিকা" : "Teacher Portal Guide"}</span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                  How to use teacher portal
                </h1>
                <p className="mt-1 text-sm sm:text-base font-bold text-blue-600">
                  {isBn
                    ? "শিক্ষক পোর্টাল ব্যবহারের সহজ নিয়ম ও ভিডিও নির্দেশিকা"
                    : "Complete Step-by-Step Training & Video Guide"}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {isBn
                  ? "প্রতিদিনের ডিজিটাল হাজিরা, পরীক্ষার নম্বর এন্ট্রি এবং এআই প্রশ্ন প্রণয়নের পূর্ণাঙ্গ নিয়ম নিচে সংক্ষেপে ও ভিডিওতে দেখে নিন।"
                  : "Daily roll calls, subject exam score entry, and AI-driven question paper builder. Explore the 3 modules below."}
              </p>

              {/* 3 Compact Chips */}
              <div className="flex flex-wrap gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                  <FiCheckSquare className="w-3 h-3 text-emerald-600" />
                  {isBn ? "১. হাজিরা ও SMS" : "1. Roll Call & SMS"}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold">
                  <FiBarChart2 className="w-3 h-3 text-blue-600" />
                  {isBn ? "২. নম্বর ও গ্রেডিং" : "2. Mark Entry"}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 border border-purple-200 text-purple-800 text-[11px] font-bold">
                  <FiFileText className="w-3 h-3 text-purple-600" />
                  {isBn ? "৩. প্রশ্ন প্রণয়ন (AI)" : "3. Question Maker"}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveVideo(teacherVideos[0])}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-sm transition-all flex items-center gap-1.5 cursor-pointer border-none"
                >
                  <FaPlay className="w-2.5 h-2.5" />
                  <span>{isBn ? "ভিডিও টিউটোরিয়াল দেখুন" : "Watch Tutorials"}</span>
                </button>

                <a
                  href="#modules-section"
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <span>{isBn ? "৩টি পার্ট দেখুন" : "Explore Modules"}</span>
                  <FiArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Right Preview */}
            <div className="lg:col-span-5">
              <div
                onClick={() => setActiveVideo(teacherVideos[0])}
                className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 shadow-md cursor-pointer"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
                  <Image
                    src="/features/teacher-panel.webp"
                    alt="EduBari Teacher Portal"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover object-top transition-transform duration-300 group-hover:scale-105 opacity-90"
                    priority
                  />
                  <div className="absolute inset-0 bg-slate-950/30 group-hover:bg-slate-950/15 transition-colors" />

                  {/* Play Button */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
                    <div className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                      <FaPlay className="w-3.5 h-3.5 ml-0.5 text-white" />
                    </div>
                    <span className="mt-2 text-[11px] font-bold text-white bg-slate-900/80 px-2 py-0.5 rounded-md border border-white/20">
                      {isBn ? "ভিডিও দেখতে ক্লিক করুন" : "Click to Play"}
                    </span>
                  </div>

                  <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 flex items-center gap-1">
                    <FiClock className="w-2.5 h-2.5 text-emerald-400" />
                    <span>৩টি ভিডিও গাইড</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: THE 3 CORE MODULES SHOWCASE (Compacted Boxes) */}
        <div id="modules-section" className="mb-8 sm:mb-10 scroll-mt-20">
          <div className="text-center max-w-xl mx-auto mb-6">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
              {isBn ? "৩টি প্রধান অংশ" : "3 Core Modules"}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1.5 tracking-tight">
              {isBn ? "টিচার পোর্টালে যা যা রয়েছে" : "Everything Teachers Need"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* PART 1: ATTENDANCE CARD (Compact) */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-emerald-300 transition-all p-4 sm:p-4.5 flex flex-col justify-between group">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-black tracking-wide uppercase px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {isBn ? "পার্ট ০১: হাজিরা" : "Part 01: Attendance"}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <FiCheckSquare className="w-3.5 h-3.5" />
                  </div>
                </div>

                <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                  {isBn ? "১. ডিজিটাল হাজিরা গ্রহণ" : "1. Digital Attendance"}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {isBn
                    ? "মোবাইলে ১-ক্লিকে রোল কল। অনুপস্থিত শিক্ষার্থীর অভিভাবকের কাছে স্বয়ংক্রিয় বাংলা SMS যায়।"
                    : "1-Click mobile roll call. Instant automated SMS alerts sent to absentee parents."}
                </p>

                {/* Compact Attendance Mini Simulator */}
                <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1.5">
                    <span>{isBn ? "রোল কল প্রিভিউ" : "Roll Call Preview"}</span>
                    <span className="text-emerald-600 text-[10px] font-black">
                      {attendancePercent}% {isBn ? "উপস্থিত" : "Present"}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {mockStudents.map((st) => (
                      <div
                        key={st.roll}
                        onClick={() => toggleAttendance(st.roll)}
                        className="flex items-center justify-between p-1.5 rounded-lg bg-white border border-slate-200/60 hover:border-emerald-300 transition-colors cursor-pointer select-none"
                      >
                        <span className="text-[11px] font-bold text-slate-700 truncate max-w-[130px]">
                          {st.roll}. {isBn ? st.name : st.nameEn}
                        </span>
                        <span
                          className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                            st.present ? "bg-emerald-600 text-white" : "bg-red-500 text-white"
                          }`}
                        >
                          {st.present ? "P" : "A"}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="text-[9px] text-slate-400 text-center mt-1">
                    {isBn ? "💡 ক্লিক করে হাজিরা টগল করুন" : "💡 Tap student to toggle"}
                  </div>
                </div>

                {/* Compact Pills */}
                <div className="flex flex-wrap gap-1 mt-3">
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    ✓ {isBn ? "কাগজের খাতা মুক্ত" : "No paper register"}
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    ✓ {isBn ? "ইনস্ট্যান্ট SMS" : "Instant SMS"}
                  </span>
                </div>
              </div>

              {/* Action Video Button */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveVideo(teacherVideos[0])}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border-none"
                >
                  <FaPlay className="w-2.5 h-2.5" />
                  <span>{isBn ? "হাজিরা ভিডিও দেখুন" : "Watch Video"}</span>
                  <span className="text-[10px] opacity-80 font-mono">({teacherVideos[0].duration})</span>
                </button>
              </div>
            </div>

            {/* PART 2: MARK ENTRY CARD (Compact) */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all p-4 sm:p-4.5 flex flex-col justify-between group">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-black tracking-wide uppercase px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                    {isBn ? "পার্ট ০২: নম্বর এন্ট্রি" : "Part 02: Mark Entry"}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <FiBarChart2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                  {isBn ? "২. পরীক্ষার নম্বর এন্ট্রি" : "2. Mark & Result Entry"}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {isBn
                    ? "বিষয়ভিত্তিক নম্বর দ্রুত ইনপুট দিন। সিস্টেম স্বয়ংক্রিয়ভাবে জিপিএ ও গ্রেড গণনা করবে।"
                    : "Enter exam subject marks with automated GPA, totals, and letter grading."}
                </p>

                {/* Compact Grade Mini Simulator */}
                <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1.5">
                    <span>{isBn ? "নম্বর ও গ্রেড ক্যালকুলেটর" : "Score Calculator"}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-black border ${currentGrade.color}`}>
                      {currentGrade.grade} ({currentGrade.gpa})
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="bg-white p-1.5 rounded-lg border border-slate-200/60 flex items-center justify-between">
                      <span className="text-slate-600 font-bold">CQ:</span>
                      <input
                        type="number"
                        min="0"
                        max="70"
                        value={cqScore}
                        onChange={(e) => setCqScore(e.target.value)}
                        className="w-11 text-center font-bold text-blue-600 bg-slate-50 border border-slate-200 rounded text-[11px] py-0.5"
                      />
                    </div>
                    <div className="bg-white p-1.5 rounded-lg border border-slate-200/60 flex items-center justify-between">
                      <span className="text-slate-600 font-bold">MCQ:</span>
                      <input
                        type="number"
                        min="0"
                        max="30"
                        value={mcqScore}
                        onChange={(e) => setMcqScore(e.target.value)}
                        className="w-11 text-center font-bold text-blue-600 bg-slate-50 border border-slate-200 rounded text-[11px] py-0.5"
                      />
                    </div>
                  </div>
                  <div className="text-[9px] text-slate-500 text-center mt-1">
                    {isBn ? `মোট: ${totalScore} / ১০০ (অটো ভ্যালিডেশন)` : `Total: ${totalScore}/100 (Auto Verified)`}
                  </div>
                </div>

                {/* Compact Pills */}
                <div className="flex flex-wrap gap-1 mt-3">
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    ✓ {isBn ? "অটো জিপিএ ও গ্রেড" : "Auto GPA & Grade"}
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    ✓ {isBn ? "১-ক্লিকে টেবুলেশন" : "1-Click Tabulation"}
                  </span>
                </div>
              </div>

              {/* Action Video Button */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveVideo(teacherVideos[1])}
                  className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border-none"
                >
                  <FaPlay className="w-2.5 h-2.5" />
                  <span>{isBn ? "নম্বর এন্ট্রি ভিডিও দেখুন" : "Watch Video"}</span>
                  <span className="text-[10px] opacity-80 font-mono">({teacherVideos[1].duration})</span>
                </button>
              </div>
            </div>

            {/* PART 3: QUESTION MAKING CARD (Compact) */}
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-purple-300 transition-all p-4 sm:p-4.5 flex flex-col justify-between group">
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-black tracking-wide uppercase px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                    {isBn ? "পার্ট ০৩: প্রশ্ন তৈরি" : "Part 03: Question Making"}
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                    <FiFileText className="w-3.5 h-3.5" />
                  </div>
                </div>

                <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-purple-600 transition-colors">
                  {isBn ? "৩. প্রশ্ন তৈরি ও এআই মেকার" : "3. AI Question Generator"}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {isBn
                    ? "এনসিটিবি (NCTB) মানদণ্ড অনুযায়ী মাত্র ৩০ সেকেন্ডে সৃজনশীল (CQ) ও MCQ তৈরি করুন।"
                    : "Generate NCTB board-compliant creative stems and objective questions in 30 seconds."}
                </p>

                {/* Compact Question Maker Mini Simulator */}
                <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200/70">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1.5">
                    <span>{isBn ? "এআই প্রশ্ন বিল্ডার" : "AI Paper Builder"}</span>
                    <span className="text-purple-600 text-[10px] font-bold">NCTB 2026</span>
                  </div>

                  <div className="flex items-center gap-1 mb-1.5">
                    <button
                      type="button"
                      onClick={() => setQuestionType("mcq")}
                      className={`flex-1 py-0.5 text-[10px] font-bold rounded cursor-pointer border-none ${
                        questionType === "mcq" ? "bg-purple-600 text-white" : "bg-white text-slate-600"
                      }`}
                    >
                      MCQ
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuestionType("cq")}
                      className={`flex-1 py-0.5 text-[10px] font-bold rounded cursor-pointer border-none ${
                        questionType === "cq" ? "bg-purple-600 text-white" : "bg-white text-slate-600"
                      }`}
                    >
                      {isBn ? "সৃজনশীল (CQ)" : "Creative"}
                    </button>
                  </div>

                  <div className="bg-white p-1.5 rounded-lg border border-slate-200/60 text-[10px] text-slate-700 line-clamp-1">
                    {questionType === "mcq"
                      ? isBn ? "১. সুষম ত্বরণের বেগ-সময় লেখচিত্র নির্দেশ করে..." : "1. Velocity-time slope represents..."
                      : isBn ? "উদ্দীপক: একটি গাড়ি স্থির অবস্থান থেকে ২ m/s² সমত্বরণে..." : "Stem: A car accelerating from rest..."}
                  </div>
                </div>

                {/* Compact Pills */}
                <div className="flex flex-wrap gap-1 mt-3">
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    ✓ {isBn ? "সৃজনশীল ও MCQ" : "CQ & MCQ Stems"}
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    ✓ {isBn ? "প্রিন্ট-রেডি PDF" : "Print-ready PDF"}
                  </span>
                </div>
              </div>

              {/* Action Video Button */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveVideo(teacherVideos[2])}
                  className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border-none"
                >
                  <FaPlay className="w-2.5 h-2.5" />
                  <span>{isBn ? "প্রশ্ন তৈরি ভিডিও দেখুন" : "Watch Video"}</span>
                  <span className="text-[10px] opacity-80 font-mono">({teacherVideos[2].duration})</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: VIDEO HUB (Compact Video Cards) */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-7 mb-8 sm:mb-10 shadow-lg relative overflow-hidden">
          <div className="text-center max-w-xl mx-auto mb-6 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-950 border border-blue-800 text-blue-400 text-[10px] font-black uppercase tracking-wider mb-1.5">
              <FiVideo className="h-3 w-3 text-blue-400" />
              <span>{isBn ? "ভিডিও গাইড" : "Video Tutorials"}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {isBn ? "ভিডিওতে দেখুন " : "Watch How to Use "}
              <span className="text-blue-400">Teacher Portal</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
            {teacherVideos.map((video) => (
              <div
                key={video.id}
                className="group flex flex-col justify-between bg-slate-800/90 rounded-xl border border-slate-700 shadow-sm hover:border-blue-400/60 transition-all overflow-hidden"
              >
                <div>
                  <div
                    onClick={() => setActiveVideo(video)}
                    className="relative aspect-video w-full overflow-hidden bg-slate-950 cursor-pointer"
                  >
                    <Image
                      src={video.thumbnail}
                      alt={video.titleBn}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300 opacity-80 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-slate-950/30" />

                    <div className="absolute inset-0 flex items-center justify-center">
                      <div
                        className={`w-10 h-10 rounded-full ${video.playBtnColor} text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-110`}
                      >
                        <FaPlay className="w-3 h-3 ml-0.5 text-white" />
                      </div>
                    </div>

                    <div className="absolute bottom-2 right-2 bg-black/85 text-white text-[9px] font-mono px-1.5 py-0.5 rounded">
                      {isBn ? video.duration : video.durationEn}
                    </div>

                    <div className="absolute top-2 left-2 bg-slate-900/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {isBn ? video.tagBn : video.tagEn}
                    </div>
                  </div>

                  <div className="p-3 sm:p-3.5">
                    <h3
                      onClick={() => setActiveVideo(video)}
                      className="text-xs sm:text-sm font-bold text-white group-hover:text-blue-400 transition-colors cursor-pointer line-clamp-1"
                    >
                      {isBn ? video.titleBn : video.titleEn}
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">
                      {isBn ? video.descBn : video.descEn}
                    </p>
                  </div>
                </div>

                <div className="px-3 pb-3 pt-0">
                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    className="w-full py-1.5 px-3 rounded-lg bg-slate-700/80 hover:bg-blue-600 text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer border-none"
                  >
                    <FaPlay className="w-2.5 h-2.5 text-blue-400 group-hover:text-white" />
                    <span>{isBn ? "ভিডিও প্লে করুন" : "Play Video"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 4: STEP-BY-STEP (Compact) */}
        <div className="mb-8 sm:mb-10">
          <div className="text-center max-w-xl mx-auto mb-4">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
              {isBn ? "৩টি ধাপ" : "3 Steps"}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
              {isBn ? "কাজের ৩টি সহজ ধাপ" : "Simple 3-Step Routine"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200/90">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-black text-xs flex items-center justify-center mb-2">
                01
              </div>
              <h4 className="text-xs sm:text-sm font-black text-slate-900 mb-1">
                {isBn ? "লগইন ও ক্লাস নির্বাচন" : "Login & Select Class"}
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {isBn
                  ? "মোবাইল বা কম্পিউটারের ব্রাউজারে নিজ আইডি দিয়ে লগইন করে ক্লাস নির্বাচন করুন।"
                  : "Login on mobile or laptop with credentials and select assigned class."}
              </p>
            </div>

            <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200/90">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center mb-2">
                02
              </div>
              <h4 className="text-xs sm:text-sm font-black text-slate-900 mb-1">
                {isBn ? "হাজিরা বা নম্বর ইনপুট" : "Roll Call or Marks"}
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {isBn
                  ? "ক্লাসরুমে উপস্থিতি নিন এবং পরীক্ষা শেষে নম্বর ইনপুট দিয়ে তাৎক্ষণিক জমা দিন।"
                  : "Mark 1-click attendance or enter examination marks easily."}
              </p>
            </div>

            <div className="bg-white rounded-xl p-3.5 sm:p-4 border border-slate-200/90">
              <div className="w-7 h-7 rounded-lg bg-purple-600 text-white font-black text-xs flex items-center justify-center mb-2">
                03
              </div>
              <h4 className="text-xs sm:text-sm font-black text-slate-900 mb-1">
                {isBn ? "AI প্রশ্ন তৈরি ও প্রিন্ট" : "Generate Paper & Print"}
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {isBn
                  ? "অধ্যায় সিলেক্ট করে এআই দিয়ে মাত্র ৩০ সেকেন্ডে সৃজনশীল ও MCQ প্রশ্নপত্র প্রিন্ট করুন।"
                  : "Produce board-standard question papers in 30 seconds."}
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 5: FAQS (Compact) */}
        <div className="mb-8 sm:mb-10 max-w-3xl mx-auto">
          <div className="text-center mb-4">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
              {isBn ? "সাধারণ প্রশ্নোত্তর" : "Teacher FAQs"}
            </span>
          </div>

          <div className="space-y-2">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left font-bold text-slate-900 text-xs sm:text-sm hover:text-blue-600 transition-colors cursor-pointer bg-transparent border-none"
                >
                  <span>{isBn ? faq.qBn : faq.qEn}</span>
                  {openFaq === idx ? (
                    <FiChevronUp className="w-4 h-4 text-blue-600 shrink-0 ml-2" />
                  ) : (
                    <FiChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
                  )}
                </button>

                {openFaq === idx && (
                  <div className="px-4 pb-3 pt-0.5 text-xs text-slate-600 font-medium leading-relaxed border-t border-slate-100">
                    {isBn ? faq.aBn : faq.aEn}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 6: BOTTOM CALL TO ACTION (Compact) */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-6 sm:p-8 text-center relative overflow-hidden shadow-md">
          <div className="relative z-10 max-w-xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
              {isBn
                ? "আপনার প্রতিষ্ঠানের শিক্ষকদের কাজকে সহজ করুন"
                : "Empower Your Teachers with EduBari ERP"}
            </h2>
            <p className="text-xs text-blue-100 font-medium">
              {isBn
                ? "অপ্রয়োজনীয় কাগজের হিসাব ছেড়ে আজই যুক্ত হোন আধুনিক এডুটেক সিস্টেমে।"
                : "Eliminate manual paperwork with modern digital education workflows."}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/payment-purchase"
                className="px-4 py-2 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs font-black shadow-sm transition-all"
              >
                {isBn ? "প্যাকেজ ও মূল্য দেখুন" : "View Packages"}
              </Link>
              <Link
                href="https://erp.edubari.bd/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <span>{isBn ? "লাইভ সফটওয়্যার ডেমো" : "Live Demo"}</span>
                <FiExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* POPUP VIDEO MODAL */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[200] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-[fadeIn_0.2s_ease-out]"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-[scaleUp_0.25s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 bg-slate-950 border-b border-slate-800 text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <FaPlay className="w-2.5 h-2.5 ml-0.5" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-extrabold text-white line-clamp-1">
                    {isBn ? activeVideo.titleBn : activeVideo.titleEn}
                  </h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] text-blue-400 font-bold uppercase tracking-wider">
                      {isBn ? activeVideo.tagBn : activeVideo.tagEn}
                    </span>
                    <span className="text-slate-500 text-[9px]">•</span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {isBn ? activeVideo.duration : activeVideo.durationEn}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer border-none"
                aria-label="Close video modal"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            {/* Video Iframe */}
            <div className="relative aspect-video w-full bg-black">
              <iframe
                className="w-full h-full border-0"
                src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1`}
                title={isBn ? activeVideo.titleBn : activeVideo.titleEn}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Chapter Tabs Inside Modal */}
            <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800 flex items-center gap-2 overflow-x-auto">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
                {isBn ? "অন্যান্য পার্ট:" : "Other Parts:"}
              </span>
              {teacherVideos.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setActiveVideo(vid)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0 transition-colors cursor-pointer border-none ${
                    activeVideo.id === vid.id
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {isBn ? vid.tagBn : vid.tagEn}
                </button>
              ))}
            </div>

            {/* Key Steps Below Player */}
            <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 text-xs text-slate-300">
              <h5 className="font-extrabold text-white text-[11px] mb-1.5">
                {isBn ? "প্রধান পদক্ষেপসমূহ:" : "Key Steps:"}
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(isBn ? activeVideo.keyStepsBn : activeVideo.keyStepsEn).map((step, sIdx) => (
                  <div
                    key={sIdx}
                    className="p-2 rounded-lg bg-slate-950/70 border border-slate-800 text-[10px] leading-relaxed flex items-start gap-1.5"
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-blue-600/30 text-blue-400 font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">
                      {sIdx + 1}
                    </span>
                    <span className="text-slate-300">{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <p className="font-medium text-[10px]">
                {isBn ? "EduBari অফিসিয়াল শিক্ষক ভিডিও নির্দেশিকা" : "EduBari Official Teacher Video Guide"}
              </p>
              <a
                href={activeVideo.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-blue-400 hover:text-blue-300 text-[11px]"
              >
                <span>Open in YouTube</span>
                <FiExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
