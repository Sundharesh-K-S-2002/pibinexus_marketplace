"use client";

import { useState } from "react";
import { LIVE_DEAL_CARDS, LIVE_DEAL_TABS } from "../data/marketplaceData";

function TabIcon({ id }) {
  switch (id) {
    case "sellers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0">
          <path d="M3 9l1-5h16l1 5" />
          <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          <path d="M5 12v8h14v-8" />
          <path d="M9 20v-5h6v5" />
        </svg>
      );
    case "buyers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <polyline points="16 11 18 13 22 9" />
        </svg>
      );
    case "fundraisers":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <polyline points="7 15 11 11 14 13 17 9" />
          <polyline points="14 9 17 9 17 12" />
        </svg>
      );
    case "investors":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0">
          <circle cx="12" cy="12" r="9" />
          <path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 1.5 2.5 2 2.5 3.5a2.5 2.5 0 0 1-5 0" />
          <path d="M12 6.5v1.5M12 16v1.5" />
        </svg>
      );
    case "consultants":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0">
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
          <path d="M3 13h18" />
        </svg>
      );
  }
}

export function LiveDealsShowcase({ onShowToast }) {
  const [activeTab, setActiveTab] = useState("sellers");
  const cards = LIVE_DEAL_CARDS[activeTab] ?? LIVE_DEAL_CARDS.sellers;

  return (
    <section
      id="liveDealsShowcase"
      aria-label="Active Marketplace Mandates by Role"
      className="flex w-full flex-col items-center bg-[#eff3f4] px-4 py-10 text-[#101415] sm:px-6 sm:py-14 lg:px-10 lg:py-[clamp(60px,7vw,92px)]"
    >
      <div className="w-full max-w-[1320px]">
        {/* Section Title */}
        <div className="mx-auto mb-6 sm:mb-7 flex max-w-[760px] flex-col items-center text-center">
          <h2 className="max-w-[320px] sm:max-w-none bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[26px] sm:text-[clamp(28px,3.2vw,42px)] font-semibold leading-[1.18] sm:leading-[1.2] tracking-[-0.03em] text-transparent">
            Curated Institutional Deal Flow
          </h2>
          <p className="mt-2.5 sm:mt-3 max-w-[340px] sm:max-w-[660px] text-[13px] sm:text-[15px] leading-[1.55] sm:leading-[1.6] text-[#545b60]">
            Discover verified sell-side opportunities, active acquirers, capital mandates, and M&amp;A advisors across global verticals.
          </p>
        </div>

        {/* Segmented Pill Tabs */}
        <div className="mb-6 sm:mb-8 flex justify-center">
          <div
            role="tablist"
            aria-label="Marketplace Role Categories"
            className="flex w-full max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-2xl border border-[#101820]/8 bg-white p-1.5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:w-auto sm:flex-wrap sm:gap-1.5"
          >
            {LIVE_DEAL_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all duration-200 sm:px-4 sm:py-2.5 sm:text-[13px] ${isActive
                    ? "bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] text-white shadow-[0_6px_16px_rgba(31,111,178,0.24)]"
                    : "bg-transparent text-[#545b60] hover:bg-[#f1f5f9] hover:text-[#101415]"
                    }`}
                >
                  <TabIcon id={tab.id} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Spacious Executive Company Cards */}
        <div className="grid grid-cols-1 items-stretch gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((item) => (
            <article
              key={item.id}
              onClick={() => {
                if (window.innerWidth < 640) {
                  onShowToast?.(
                    `Sign in to access full details for "${item.title}".`
                  );
                }
              }}
              className="group relative flex min-h-0 sm:min-h-[420px] lg:min-h-[445px] flex-col justify-between rounded-[18px] sm:rounded-[22px] border border-[#101820]/8 bg-white p-5 sm:p-7 lg:p-8 shadow-[0_6px_26px_rgba(16,24,32,0.05)] transition-all duration-250 hover:-translate-y-1.5 hover:border-[#1f6fb2]/30 hover:shadow-[0_20px_44px_rgba(31,111,178,0.13)]"
            >
              {/* Top Gradient Accent Bar */}
              <div
                aria-hidden="true"
                className={`absolute top-0 right-5 left-5 sm:right-7 sm:left-7 lg:right-8 lg:left-8 h-[3px] sm:h-1 rounded-b-full ${item.featured
                  ? "bg-[linear-gradient(90deg,#1f6fb2,#2ec4b6)]"
                  : "bg-[#cbd5e1]"
                  }`}
              />

              {/* Top Section: Sector + Verified + Title + Summary */}
              <div className="flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11.5px] sm:text-[12.5px] font-bold tracking-[0.04em] uppercase text-[#1f6fb2]">
                    {item.sector}
                  </span>

                  <div className="group/badge relative shrink-0">
                    <span
                      tabIndex={0}
                      className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12.5px] font-bold text-[#0f766e] outline-none"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#0f766e]"
                      >
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <path d="m9 12 2 2 4-4" />
                      </svg>
                      <span>Verified</span>
                    </span>

                    <div
                      role="tooltip"
                      className="pointer-events-none absolute top-full right-0 z-20 mt-2 w-52 rounded-lg bg-[#101415] px-3 py-2 text-[11.5px] leading-[1.4] text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/badge:opacity-100 group-focus-within/badge:opacity-100"
                    >
                      Users registered with official company domains.
                    </div>
                  </div>
                </div>

                <h3 className="mt-3.5 sm:mt-6 line-clamp-2 text-[17.5px] sm:text-[20px] lg:text-[21px] font-semibold leading-[1.3] sm:leading-[1.32] tracking-[-0.02em] text-[#101415] md:min-h-[56px]">
                  {item.title}
                </h3>

                <p className="mt-2 sm:mt-3 line-clamp-2 sm:line-clamp-3 text-[13px] sm:text-[14.5px] leading-[1.55] sm:leading-[1.65] text-[#545b60] md:min-h-[72px]">
                  {item.description}
                </p>
              </div>

              {/* Bottom Section: Executive Deal Specs + Full-Width Pill CTA */}
              <div className="mt-4 sm:mt-6">
                <div className="grid grid-cols-2 items-end gap-x-4 gap-y-4 rounded-xl sm:rounded-2xl border border-[#101820]/6 bg-[#f8fafc] p-3.5 sm:p-5">
                  <div className="text-left">
                    <span className="block text-[10px] sm:text-[10.5px] font-semibold tracking-[0.05em] uppercase text-[#64748b]">
                      {item.priceLabel}
                    </span>
                    <span className="mt-1 block bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[15px] sm:text-[17px] font-bold leading-snug tracking-[-0.015em] text-transparent">
                      {item.priceValue}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="block text-[10px] sm:text-[10.5px] font-semibold tracking-[0.05em] uppercase text-[#64748b]">
                      {item.dealLabel}
                    </span>
                    <span className="mt-1 block text-[13.5px] sm:text-[15px] font-semibold leading-snug text-[#101415]">
                      {item.dealValue}
                    </span>
                  </div>

                  <div className="col-span-2 hidden sm:flex items-center justify-between gap-2 border-t border-[#101820]/8 pt-3.5">
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#475569]">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="h-3.5 w-3.5 shrink-0 text-[#1f6fb2]"
                      >
                        <rect x="4" y="11" width="16" height="9" rx="2" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                      <span>NDA Protected</span>
                    </span>
                    <span className="text-right text-[12px] font-medium text-[#64748b]">
                      {item.scope}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onShowToast?.(
                      `Sign in to access full details for "${item.title}".`
                    )
                  }
                  className="mt-5 hidden sm:inline-flex h-11 sm:h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] px-6 text-[13.5px] font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:brightness-105 hover:shadow-[0_12px_28px_rgba(31,111,178,0.28)]"
                >
                  <span>Know More</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[3px]"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
