"use client";

import { useEffect, useState } from "react";
import { ROLES } from "../data/marketplaceData";

const HERO_BG =
  'url("/assets/domora_hero_bg.jpg"), url("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=85")';

export function HeroSection({ onShowToast }) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [animState, setAnimState] = useState("idle");

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimState("exiting");
      setTimeout(() => {
        setRoleIndex((prev) => (prev + 1) % ROLES.length);
        setAnimState("entering");
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setAnimState("idle");
          });
        });
      }, 360);
    }, 2400);

    return () => clearInterval(interval);
  }, []);

  const handleScrollHint = () => {
    document.getElementById("roleCardsSection")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="relative flex min-h-[580px] h-[78svh] sm:h-screen w-full flex-col items-center justify-center overflow-hidden bg-white pt-[60px] sm:pt-[72px]">
      <section
        aria-label="Domora Hero"
        className="relative z-10 flex min-h-0 w-full flex-1 flex-col justify-between overflow-hidden px-4 pt-4 pb-6 sm:px-[clamp(24px,3.2vw,38px)] sm:py-[clamp(22px,3vw,34px)]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-700 ease-out"
          style={{ backgroundImage: HERO_BG }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,#ffffff_0%,#ffffff_45%,rgba(255,255,255,0.75)_62%,rgba(255,255,255,0)_78%)] sm:bg-[linear-gradient(180deg,#ffffff_0%,#ffffff_42%,rgba(255,255,255,0.75)_60%,rgba(255,255,255,0)_78%)]"
        />

        {/* Center Headline & CTA */}
        <div className="relative z-[3] flex flex-1 flex-col items-center justify-start pt-4 pb-[150px] sm:justify-center sm:pt-0 sm:pb-[clamp(48px,8vh,96px)] text-center">
          <h1 className="flex flex-col items-center justify-center gap-y-1 sm:inline-flex sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-[0.28em] font-display text-[40px] leading-[1.12] sm:text-[clamp(36px,5.2vw,72px)] sm:leading-[1.1] font-bold tracking-[-0.03em] text-[#101415] select-none">
            <span className="text-[#101415]">Connect With</span>
            <span
              className="relative inline-flex items-center justify-center text-center sm:min-w-[5.8ch] sm:justify-start sm:text-left drop-shadow-[0_4px_24px_rgba(31,111,178,0.35)]"
              aria-live="polite"
            >
              <span
                className={`inline-block bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-transparent ${animState === "exiting"
                  ? "-translate-y-[22px] opacity-0 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  : animState === "entering"
                    ? "translate-y-[22px] opacity-0 transition-none"
                    : "translate-y-0 opacity-100 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  }`}
              >
                {ROLES[roleIndex]}
              </span>
            </span>
          </h1>

          <p className="mt-[clamp(10px,1.8vw,22px)] max-w-[330px] sm:max-w-[620px] text-[13px] sm:text-[clamp(14px,1.15vw,17px)] font-normal leading-[1.55] text-[#101415]/85">
            An M&amp;A-focused marketplace uniting top trusted buyers, sellers,
            investors, and fundraisers to discover, structure, and close
            high-value deals seamlessly.
          </p>

          <a
            href="#get-started"
            onClick={(e) => {
              e.preventDefault();
              onShowToast("Let's get started with Deal Network!");
            }}
            className="group relative mt-[clamp(20px,3.2vw,38px)] inline-flex h-10 sm:h-12 cursor-pointer items-center gap-2 sm:gap-2.5 overflow-hidden rounded-full border border-[#101415]/60 bg-transparent px-5 sm:px-7 text-[13px] sm:text-[14.5px] font-semibold tracking-[-0.01em] text-[#101415] no-underline backdrop-blur-xs shadow-[0_10px_24px_rgba(16,20,21,0.1)] transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:text-white hover:shadow-[0_14px_32px_rgba(31,111,178,0.28)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] transition-all duration-300 ease-out group-hover:h-[260%] group-hover:w-[130%]"
            />
            <span className="relative z-10">Know more</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>

          {/* Scroll Cue */}
          <button
            type="button"
            onClick={handleScrollHint}
            className="mt-5 sm:mt-6 inline-flex cursor-pointer items-center gap-[7px] border-none bg-transparent text-[11px] font-medium tracking-[0.01em] text-[#101415]/80 transition-opacity duration-200 hover:opacity-65 select-none"
          >
            <span>keep scrolling</span>
            <span
              className="flex h-[18px] w-3 justify-center rounded-full border-[1.3px] border-[#101415]/75 pt-[3px]"
              aria-hidden="true"
            >
              <span className="animate-scroll-pulse h-1 w-0.5 rounded-full bg-[#101415]/85" />
            </span>
          </button>
        </div>
      </section>
    </main>
  );
}
