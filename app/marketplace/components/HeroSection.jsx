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
    document.getElementById("statsSection")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="relative flex h-screen w-full flex-col items-center justify-center gap-[clamp(12px,1.8vh,20px)] overflow-hidden px-3 pt-[88px] pb-4 sm:px-[clamp(12px,1.8vw,26px)] sm:pt-[clamp(68px,6.2vw,80px)] sm:pb-[clamp(16px,2.4vw,28px)]">
      <div
        aria-hidden="true"
        className="absolute -inset-8 z-0 scale-[1.06] bg-cover bg-center blur-[22px] saturate-105"
        style={{ backgroundImage: HERO_BG }}
      />

      <section
        aria-label="Domora Hero"
        className="relative z-10 flex min-h-0 w-full max-w-[1680px] max-h-[860px] flex-1 flex-col justify-between overflow-hidden rounded-2xl p-[18px] sm:rounded-[20px] sm:px-[clamp(24px,3.2vw,38px)] sm:py-[clamp(22px,3vw,34px)]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 bg-cover bg-center transition-transform duration-700 ease-out"
          style={{ backgroundImage: HERO_BG }}
        />

        {/* Center Headline & CTA */}
        <div className="relative z-[3] flex flex-1 flex-col items-center justify-center pb-[clamp(20px,4vh,48px)] text-center">
          <h1 className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.28em] font-display text-[26px] sm:text-[clamp(36px,5.2vw,72px)] font-bold leading-[1.1] tracking-[-0.03em] text-[#101415] select-none">
            <span className="text-[#101415]">Connect With</span>
            <span
              className="relative inline-flex min-w-[5.8ch] items-center text-left drop-shadow-[0_4px_24px_rgba(31,111,178,0.35)]"
              aria-live="polite"
            >
              <span
                className={`inline-block bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-transparent ${
                  animState === "exiting"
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
        </div>

        {/* Bottom Scroll Cue */}
        <footer className="relative z-[3] flex items-center justify-center">
          <button
            type="button"
            onClick={handleScrollHint}
            className="inline-flex cursor-pointer items-center gap-[7px] border-none bg-transparent text-[11px] font-medium tracking-[0.01em] text-[#101415]/80 transition-opacity duration-200 hover:opacity-65 select-none"
          >
            <span>keep scrolling</span>
            <span
              className="flex h-[18px] w-3 justify-center rounded-full border-[1.3px] border-[#101415]/75 pt-[3px]"
              aria-hidden="true"
            >
              <span className="animate-scroll-pulse h-1 w-0.5 rounded-full bg-[#101415]/85" />
            </span>
          </button>
        </footer>
      </section>
    </main>
  );
}
