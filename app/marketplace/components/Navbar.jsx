"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateNavbarOnScroll = () => {
      const triggerY = window.innerHeight - 80;
      setIsScrolled(window.scrollY >= triggerY);
    };

    window.addEventListener("scroll", updateNavbarOnScroll, { passive: true });
    updateNavbarOnScroll();
    return () => window.removeEventListener("scroll", updateNavbarOnScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[100] flex w-full flex-col bg-white/97 backdrop-blur-md transition-all duration-300 ${
        isScrolled
          ? "shadow-[0_6px_24px_rgba(15,23,42,0.12)]"
          : "shadow-[0_4px_20px_rgba(15,23,42,0.08)]"
      }`}
    >
      <div className="grid w-full grid-cols-[1fr_auto] items-center gap-4 px-4 py-[18px] transition-all duration-300 md:grid-cols-[1fr_auto_1fr] md:px-[clamp(16px,2.4vw,38px)]">
        <a
          href="#"
          className="ml-2 inline-flex items-center gap-2.5 justify-self-start whitespace-nowrap text-[clamp(18px,1.55vw,22px)] font-semibold tracking-[-0.02em] text-[#101415] no-underline md:ml-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            id="navbar-brand-logo"
            src="/assets/icon-transparent.webp"
            alt="PiBi Nexus Logo"
            className="h-9 w-auto object-contain"
          />
          <span>PiBi Nexus</span>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="order-3 col-span-2 flex flex-row flex-wrap items-center justify-center gap-x-[clamp(14px,2.2vw,30px)] gap-y-2 md:order-none md:col-span-1 md:justify-self-center"
        >
          <a
            href="#mandatesSection"
            className="whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            Seller
          </a>
          <a
            href="#mandatesSection"
            className="whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            Buyer
          </a>
          <a
            href="#investorsSection"
            className="whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            Investor
          </a>
          <a
            href="#advisorSection"
            className="whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            Fundraiser
          </a>
          <a
            href="#ourServicesSection"
            className="whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            Our Solutions
          </a>
          <a
            href="#sectorsSection"
            className="whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            Sectors
          </a>
          <a
            href="#todayNewsSection"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            <span
              className="animate-nav-live-blink h-[7px] w-[7px] rounded-full bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.85)]"
              aria-hidden="true"
            />
            Live News
          </a>
          <a
            href="#faqSection"
            className="whitespace-nowrap text-[clamp(15px,1.15vw,17px)] font-medium leading-tight tracking-[-0.01em] text-[#101415] no-underline transition-all duration-200 hover:-translate-y-px hover:opacity-70"
          >
            Blog
          </a>
        </nav>

        <div className="flex items-center justify-self-end gap-2.5">
          <Link
            href="/marketplace/login"
            className="group relative inline-flex h-8 items-center justify-center overflow-hidden whitespace-nowrap rounded-full border border-[#101820]/30 bg-transparent px-3.5 text-sm font-medium text-[#101415] no-underline transition-colors duration-300 hover:border-transparent hover:text-white sm:h-10 sm:px-5 sm:text-[14.5px]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] transition-all duration-300 ease-out group-hover:h-[260%] group-hover:w-[130%]"
            />
            <span className="relative z-10">Log in</span>
          </Link>
          <Link
            href="/marketplace/register"
            className="group relative inline-flex h-8 items-center justify-center overflow-hidden whitespace-nowrap rounded-full border border-[#101820]/30 bg-transparent px-3.5 text-sm font-medium text-[#101415] no-underline transition-colors duration-300 hover:border-transparent hover:text-white sm:h-10 sm:px-5 sm:text-[14.5px]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] transition-all duration-300 ease-out group-hover:h-[260%] group-hover:w-[130%]"
            />
            <span className="relative z-10">Get Started</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
