"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ACQUISITION_STORIES,
  DEMAND_STORIES_COL1,
  DEMAND_STORIES_COL2,
  FUNDING_ROWS,
} from "../data/marketplaceData";

export function TodayNewsSection() {
  const [newsIdx, setNewsIdx] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const timerRef = useRef(null);

  const showNewsSlide = useCallback((dir) => {
    setIsFading(true);
    setTimeout(() => {
      setNewsIdx(
        (prev) =>
          ((prev + dir) % ACQUISITION_STORIES.length + ACQUISITION_STORIES.length) %
          ACQUISITION_STORIES.length
      );
      setIsFading(false);
    }, 200);
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => showNewsSlide(1), 6000);
  }, [showNewsSlide]);

  useEffect(() => {
    timerRef.current = setInterval(() => showNewsSlide(1), 6000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [showNewsSlide]);

  const currentStory = ACQUISITION_STORIES[newsIdx];

  return (
    <section
      id="todayNewsSection"
      aria-label="Today News"
      className="flex w-full scroll-mt-16 flex-col items-center bg-white px-[clamp(16px,3vw,40px)] pt-[clamp(44px,5vw,72px)] pb-[clamp(36px,4vw,56px)] text-[#111415]"
    >
      <div className="flex w-full max-w-[1320px] flex-col gap-[18px]">
        <div className="mb-1.5 flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 sm:gap-2.5 text-[20px] sm:text-[clamp(26px,2.8vw,38px)] font-semibold tracking-[-0.025em] text-[#101415]">
            <span
              className="animate-live-pulse h-2.5 w-2.5 rounded-full bg-[#dc2626] shadow-[0_0_0_4px_rgba(220,38,38,0.16)]"
              aria-hidden="true"
            />
            <span className="bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-transparent">
              Global Deal Network Intelligence
            </span>
          </h2>
        </div>

        {/* Top Big Full-Width Acquisition Hero Image Card */}
        <div
          className="relative flex h-[clamp(300px,34vw,410px)] w-full flex-col justify-end overflow-hidden rounded-[14px] bg-[#0b111d] bg-cover bg-center p-[clamp(24px,3.2vw,40px)] text-white shadow-[0_18px_44px_rgba(15,23,42,0.14)] transition-all duration-500"
          style={{ backgroundImage: `url("${currentStory.img}")` }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(10, 14, 22, 0.12) 20%, rgba(10, 14, 22, 0.88) 100%)",
            }}
          />
          <div
            className={`relative z-[1] flex max-w-[820px] flex-col items-start gap-3 transition-opacity duration-250 ${
              isFading ? "opacity-20" : "opacity-100"
            }`}
          >
            <span className="inline-block rounded bg-[#dc2626] px-3 py-1 text-[11.5px] font-semibold tracking-[0.03em] text-white">
              {currentStory.tag}
            </span>
            <h3 className="text-[18px] sm:text-[clamp(24px,3vw,40px)] font-bold leading-[1.2] tracking-[-0.02em] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
              {currentStory.headline}
            </h3>
          </div>
        </div>

        {/* Bar with Left/Right Slider Controls */}
        <div className="relative z-[2] -mt-2 flex h-11 w-full items-center justify-between rounded-[10px] bg-[#8a8686] px-[18px] text-white">
          <span className="text-[12.5px] font-semibold tracking-[0.02em]">
            Latest deal network news
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous Acquisition Story"
              onClick={() => {
                showNewsSlide(-1);
                resetTimer();
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-transparent text-white transition-all duration-200 hover:scale-105 hover:bg-white/20"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Next Acquisition Story"
              onClick={() => {
                showNewsSlide(1);
                resetTimer();
              }}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-transparent text-white transition-all duration-200 hover:scale-105 hover:bg-white/20"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>
        </div>

        {/* Lower Two-Column Editorial Grid */}
        <div className="grid w-full grid-cols-1 items-stretch gap-[18px] lg:grid-cols-[1.65fr_1fr]">
          {/* Left Column: High-Demand Companies */}
          <div className="flex h-[390px] flex-col overflow-hidden rounded-[14px] border border-[#101820]/8 bg-white px-[22px] py-5 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <div className="mb-3.5 flex shrink-0 items-center justify-between">
              <h3 className="text-[18px] font-bold tracking-[-0.015em] text-[#010101]">
                High-Demand Companies
              </h3>
              <a
                href="#todayNewsSection"
                className="text-[12.5px] font-medium text-[#040404] no-underline hover:underline"
              >
                See all
              </a>
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="news-col-feed mask-fade-y relative h-full overflow-hidden">
                <div className="animate-vertical-scroll flex flex-col gap-[18px]">
                  {[...DEMAND_STORIES_COL1, ...DEMAND_STORIES_COL1].map((story, idx) => (
                    <article
                      key={`col1-${idx}`}
                      aria-hidden={idx >= DEMAND_STORIES_COL1.length || undefined}
                      className="flex flex-col gap-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={story.img}
                        alt={idx < DEMAND_STORIES_COL1.length ? story.title : ""}
                        className="block h-[150px] w-full rounded-[10px] object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748b]">
                        <span className="rounded bg-[#dc2626] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                          {story.tag}
                        </span>
                        <span>{story.bids}</span>
                      </div>
                      <h4 className="text-[14.5px] font-bold leading-[1.35] text-[#101415]">
                        {story.title}
                      </h4>
                      <p className="text-[12px] leading-[1.45] text-[#545e66]">
                        {story.desc}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="news-col-feed mask-fade-y relative hidden h-full overflow-hidden sm:block">
                <div className="animate-vertical-scroll-slow flex flex-col gap-[18px]">
                  {[...DEMAND_STORIES_COL2, ...DEMAND_STORIES_COL2].map((story, idx) => (
                    <article
                      key={`col2-${idx}`}
                      aria-hidden={idx >= DEMAND_STORIES_COL2.length || undefined}
                      className="flex flex-col gap-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={story.img}
                        alt={idx < DEMAND_STORIES_COL2.length ? story.title : ""}
                        className="block h-[150px] w-full rounded-[10px] object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748b]">
                        <span className="rounded bg-[#dc2626] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                          {story.tag}
                        </span>
                        <span>{story.bids}</span>
                      </div>
                      <h4 className="text-[14.5px] font-bold leading-[1.35] text-[#101415]">
                        {story.title}
                      </h4>
                      <p className="text-[12px] leading-[1.45] text-[#545e66]">
                        {story.desc}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Growth & Investor Funding */}
          <div className="flex h-[390px] flex-col overflow-hidden rounded-[14px] border border-[#101820]/8 bg-white px-[22px] py-5 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
            <div className="mb-3.5 flex shrink-0 items-center justify-between">
              <h3 className="text-[18px] font-bold tracking-[-0.015em] text-[#010101]">
                Growth &amp; Investor Funding
              </h3>
              <a
                href="#todayNewsSection"
                className="text-[12.5px] font-medium text-[#040404] no-underline hover:underline"
              >
                See all
              </a>
            </div>

            <div className="vertical-marquee mask-fade-y relative flex-1 overflow-hidden">
              <div className="animate-vertical-scroll flex flex-col gap-[18px]">
                {[...FUNDING_ROWS, ...FUNDING_ROWS].map((row, idx) => (
                  <div
                    key={`funding-${idx}`}
                    aria-hidden={idx >= FUNDING_ROWS.length || undefined}
                    className="flex items-center justify-between gap-3 border-b border-[#101820]/8 py-3"
                  >
                    <div className="flex flex-col gap-[3px]">
                      <span className="text-[13.5px] font-semibold text-[#101415]">
                        {row.title}
                      </span>
                      <span className="text-[12px] text-[#5b646c]">{row.sub}</span>
                    </div>
                    <span className="whitespace-nowrap text-[14px] font-bold text-[#101415]">
                      {row.stat}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
