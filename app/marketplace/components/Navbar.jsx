"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "#mandatesSection", label: "Seller" },
  { href: "#mandatesSection", label: "Buyer" },
  { href: "#investorsSection", label: "Investor" },
  { href: "#advisorSection", label: "Fundraiser" },
  { href: "#ourServicesSection", label: "Our Solutions" },
  { href: "#sectorsSection", label: "Sectors" },
  { href: "#todayNewsSection", label: "Live News", live: true },
  { href: "#faqSection", label: "Blog" },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateNavbarOnScroll = () => {
      const triggerY = window.innerHeight - 80;
      setIsScrolled(window.scrollY >= triggerY);
    };

    window.addEventListener("scroll", updateNavbarOnScroll, { passive: true });
    updateNavbarOnScroll();
    return () => window.removeEventListener("scroll", updateNavbarOnScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] flex w-full flex-col bg-white/97 backdrop-blur-md transition-all duration-300 ${
        isScrolled
          ? "shadow-[0_6px_24px_rgba(15,23,42,0.12)]"
          : "shadow-[0_4px_20px_rgba(15,23,42,0.08)]"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-3 px-4 py-3 transition-all duration-300 sm:py-[18px] lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4 lg:px-[clamp(16px,2.4vw,38px)]">
        <a
          href="#"
          className="inline-flex shrink-0 items-center gap-2 justify-self-start whitespace-nowrap text-[15px] sm:text-[18px] lg:text-[21px] font-semibold tracking-[-0.02em] text-[#101415] no-underline lg:ml-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            id="navbar-brand-logo"
            src="/assets/icon-transparent.webp"
            alt="PiBi Nexus Logo"
            className="h-7 w-auto object-contain sm:h-8 lg:h-9"
          />
          <span>PiBi Nexus</span>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex lg:flex-row lg:items-center lg:justify-center lg:justify-self-center lg:gap-x-[clamp(14px,1.8vw,28px)]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-[clamp(14px,1.05vw,16.5px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
            >
              {item.live && (
                <span
                  className="animate-nav-live-blink h-[7px] w-[7px] rounded-full bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.85)]"
                  aria-hidden="true"
                />
              )}
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-2 sm:gap-2.5">
          <Link
            href="/marketplace/login"
            className="group relative hidden sm:inline-flex h-9 items-center justify-center overflow-hidden whitespace-nowrap rounded-full border border-[#101820]/30 bg-transparent px-4 text-sm font-medium text-[#101415] no-underline transition-colors duration-300 hover:border-transparent hover:text-white lg:h-10 lg:px-5 lg:text-[14.5px]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] transition-all duration-300 ease-out group-hover:h-[260%] group-hover:w-[130%]"
            />
            <span className="relative z-10">Log in</span>
          </Link>
          <Link
            href="/marketplace/register"
            className="group relative hidden sm:inline-flex h-9 items-center justify-center overflow-hidden whitespace-nowrap rounded-full border border-[#101820]/30 bg-transparent px-4 text-sm font-medium text-[#101415] no-underline transition-colors duration-300 hover:border-transparent hover:text-white lg:h-10 lg:px-5 lg:text-[14.5px]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] transition-all duration-300 ease-out group-hover:h-[260%] group-hover:w-[130%]"
            />
            <span className="relative z-10">Get Started</span>
          </Link>
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#101820]/15 bg-white text-[#101415] transition-colors hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200/80 bg-white/98 px-4 pb-4 pt-2.5 shadow-lg lg:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-0.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] font-medium text-[#101415] no-underline transition-colors hover:bg-slate-100"
              >
                {item.live && (
                  <span
                    className="animate-nav-live-blink h-[6px] w-[6px] rounded-full bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.85)]"
                    aria-hidden="true"
                  />
                )}
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-slate-200/80 pt-3 sm:hidden">
            <Link
              href="/marketplace/login"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-9 w-full items-center justify-center rounded-full border border-[#101820]/30 text-[13px] font-medium text-[#101415] no-underline transition-colors hover:bg-slate-100"
            >
              Log in
            </Link>
            <Link
              href="/marketplace/register"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-9 w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] text-[13px] font-semibold text-white no-underline shadow-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
