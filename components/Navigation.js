"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiMenu, FiX, FiGlobe } from "react-icons/fi";
import { useLanguage } from "@/context/LanguageContext";

const Navigation = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { lang, setLang, t } = useLanguage();

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  const navItems = [
    { path: "/", label: t("nav.home") },
    { path: "/about", label: t("nav.about") },
    { path: "/blog", label: t("nav.blog") },
    { path: "/contact", label: t("nav.contact") },
    { path: "/work-proof", label: t("nav.workProof") },
    { path: "/payment-purchase", label: t("nav.paymentPurchase") },
    { path: "/check-subscription", label: t("nav.checkSubscription"), isButton: true },
  ];

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md py-3 xl:py-4 px-3 sm:px-6 lg:px-4 xl:px-8 2xl:px-12 flex items-center justify-between border-b border-gray-100 shadow-xs transition-all duration-300">
      {/* Logo Section */}
      <Link
        href="/"
        onClick={(e) => {
          if (pathname === "/") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
        className="z-50 shrink-0 flex items-center gap-2 sm:gap-2.5 cursor-pointer group select-none relative"
      >
        <img
          src="/logo.png"
          alt="EduBari Logo"
          className="h-8 sm:h-10 xl:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-xs"
        />
        <h1 className="text-[20px] sm:text-[24px] xl:text-[26px] font-black tracking-tighter sm:group-hover:tracking-tight flex items-center transition-all duration-300">
          <span className="text-dark sm:group-hover:text-tertiary transition-colors duration-300">
            Edu
          </span>
          <span className="bg-clip-text text-transparent bg-linear-to-r from-tertiary to-[#8B5CF6] sm:group-hover:from-secondary sm:group-hover:to-secondary-light transition-all duration-500 drop-shadow-xs sm:group-hover:drop-shadow-md">
            Bari
          </span>
        </h1>
      </Link>

      {/* Desktop Navigation Links - Pill Shape */}
      <div className="hidden lg:flex items-center px-3 xl:px-6 py-1.5 xl:py-2 rounded-full border border-gray-200 gap-2 lg:gap-2.5 xl:gap-5 2xl:gap-6 bg-gray-50/50 shrink-0">
        {navItems.map((item) => {
          const isActive = pathname === item.path;

          if (item.isButton) {
            return (
              <Link
                key={item.path}
                href={item.path}
                className="relative whitespace-nowrap text-[12px] xl:text-[14px] font-bold text-white bg-linear-to-r from-tertiary to-secondary px-3.5 xl:px-5 py-1.5 xl:py-2 rounded-full shadow-xs hover:shadow-md hover:shadow-tertiary/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 shrink-0"
              >
                {item.label}
              </Link>
            );
          }

          const isHome = item.path === "/";
          return (
            <Link
              key={item.path}
              href={item.path}
              onClick={(e) => {
                if (isHome && pathname === "/") {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className={`relative whitespace-nowrap text-[12px] xl:text-[14px] transition-all duration-300 shrink-0 ${
                isActive
                  ? "text-secondary font-bold"
                  : "text-dark hover:text-secondary font-medium"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* Actions (Desktop & Mobile): Language Switcher + Demo */}
      <div className="flex items-center gap-2 xl:gap-3 shrink-0 relative z-60">
        {/* Language Switcher Button (BN / EN) */}
        <div className="flex items-center bg-gray-100 p-1 rounded-full border border-gray-200 shadow-inner">
          <button
            type="button"
            onClick={() => setLang("bn")}
            className={`px-2.5 xl:px-3 py-1 text-[11px] xl:text-xs font-bold rounded-full transition-all duration-200 cursor-pointer border-none ${
              lang === "bn"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-transparent"
            }`}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-2.5 xl:px-3 py-1 text-[11px] xl:text-xs font-bold rounded-full transition-all duration-200 cursor-pointer border-none ${
              lang === "en"
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 bg-transparent"
            }`}
          >
            EN
          </button>
        </div>

        {/* Desktop Software Demo */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-3">
          <Link
            href="https://erp.edubari.bd/"
            target="_blank"
            rel="noopener noreferrer"
            className="relative font-bold shadow-xs hover:shadow-md group overflow-hidden rounded-full p-[2px] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 shrink-0"
          >
            <span className="absolute inset-0 bg-linear-to-r from-tertiary via-[#A78BFA] to-secondary rounded-full opacity-70 group-hover:opacity-100 transition-opacity duration-500 animate-[spin_4s_linear_infinite]" />
            <span className="relative z-10 flex items-center justify-center gap-1.5 xl:gap-2 bg-white rounded-full px-3.5 xl:px-6 py-1.5 xl:py-2 text-[12px] xl:text-[15px] whitespace-nowrap text-tertiary-dark transition-colors duration-300 group-hover:bg-primary-light">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
              </span>
              {t("nav.softwareDemo")}
              <svg
                className="w-3.5 h-3.5 xl:w-4 xl:h-4 transform group-hover:translate-x-1 transition-transform duration-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </span>
          </Link>
        </div>

        {/* Mobile Hamburger Icon */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 text-dark hover:text-tertiary focus:outline-none transition-colors duration-300 rounded-full hover:bg-white/50"
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? (
            <FiX className="text-2xl" />
          ) : (
            <FiMenu className="text-2xl" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        className={`fixed inset-0 bg-dark/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMobileMenu}
      />

      <div
        className={`fixed top-0 right-0 h-screen w-[85%] sm:w-[350px] bg-white shadow-2xl z-50 transform transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] lg:hidden flex flex-col pt-24 pb-6 px-6 ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Mobile Links */}
        <div className="flex flex-col gap-2 grow overflow-y-auto">
          {navItems.map((item, index) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  closeMobileMenu();
                  if (item.path === "/" && pathname === "/") {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className={`p-4 rounded-xl text-[16px] transition-all duration-300 flex items-center ${
                  item.isButton
                    ? "bg-linear-to-r from-tertiary to-secondary text-white font-bold shadow-md justify-center mt-2"
                    : isActive
                    ? "bg-primary text-secondary font-bold"
                    : "text-dark/80 hover:bg-gray-50 hover:text-tertiary font-medium"
                }`}
                style={{
                  opacity: isMobileMenuOpen ? 1 : 0,
                  transform: isMobileMenuOpen ? "translateX(0)" : "translateX(20px)",
                  transitionDelay: `${isMobileMenuOpen ? index * 50 : 0}ms`,
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Mobile Software Demo Action */}
        <div
          className="mt-auto pt-6 border-t border-gray-100 flex flex-col gap-3"
          style={{
            opacity: isMobileMenuOpen ? 1 : 0,
            transform: isMobileMenuOpen ? "translateY(0)" : "translateY(20px)",
            transition: "all 0.5s cubic-bezier(0.25, 1, 0.5, 1)",
            transitionDelay: `${isMobileMenuOpen ? navItems.length * 50 + 100 : 0}ms`,
          }}
        >
          <Link
            href="https://erp.edubari.bd/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobileMenu}
            className="w-full py-3.5 px-4 text-center text-tertiary font-bold bg-linear-to-r from-tertiary/10 to-[#8B5CF6]/10 hover:from-tertiary/15 hover:to-[#8B5CF6]/15 border border-tertiary/20 rounded-xl shadow-md transition-all duration-300 flex items-center justify-center gap-2"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tertiary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tertiary"></span>
            </span>
            {t("nav.softwareDemo")}
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
