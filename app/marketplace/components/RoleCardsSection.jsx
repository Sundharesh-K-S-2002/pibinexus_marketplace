"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ROLE_CARDS = [
  {
    id: "seller",
    tag: "Sell-Side",
    title: "Seller",
    description:
      "List your business confidentially and connect directly with verified strategic buyers and institutional acquirers.",
    cta: "List a Mandate",
    href: "#mandatesSection",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <path d="M3 21h18" />
        <path d="M5 21V7l8-4v18" />
        <path d="M19 21V11l-6-4" />
        <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
      </svg>
    ),
  },
  {
    id: "buyer",
    tag: "Buy-Side",
    title: "Buyer",
    description:
      "Access 500+ pre-vetted acquisition mandates and mid-market companies across 25+ high-growth industry verticals.",
    cta: "Explore Mandates",
    href: "#mandatesSection",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <path d="m11 17 2 2a1 1 0 1 0 3-3" />
        <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
        <path d="m21 3 1 11h-2" />
        <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
        <path d="M3 4h8" />
      </svg>
    ),
  },
  {
    id: "investor",
    tag: "Capital",
    title: "Investor",
    description:
      "Connect directly with vetted growth-stage enterprises seeking structured equity, debt, or strategic capital.",
    cta: "View Mandates",
    href: "#investorsSection",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
      </svg>
    ),
  },
  {
    id: "fundraiser",
    tag: "Fundraising",
    title: "Fundraiser",
    description:
      "Present your capital-raise mandate to qualified private equity funds, family offices, and institutional lenders.",
    cta: "Raise Capital",
    href: "#advisorSection",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-5 w-5"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 1.5 2.5 2 2.5 3.5a2.5 2.5 0 0 1-5 0" />
        <path d="M12 6.5v1.5M12 16v1.5" />
      </svg>
    ),
  },
];

export function RoleCardsSection() {
  const [activeIndex, setActiveIndex] = useState(1);
  const activeIndexRef = useRef(1);
  const scrollerRef = useRef(null);
  const cardRefs = useRef([]);
  const rafRef = useRef(null);
  const isPausedRef = useRef(false);
  const isProgrammaticRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const progTimerRef = useRef(null);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const scrollToCard = useCallback((idx) => {
    const nextIdx = (idx + ROLE_CARDS.length) % ROLE_CARDS.length;
    setActiveIndex(nextIdx);
    activeIndexRef.current = nextIdx;
    const container = scrollerRef.current;
    const el = cardRefs.current[nextIdx];
    if (container && el) {
      isProgrammaticRef.current = true;
      if (progTimerRef.current) clearTimeout(progTimerRef.current);
      progTimerRef.current = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 600);
      const targetLeft =
        el.offsetLeft - (container.clientWidth - el.offsetWidth) / 2;
      container.scrollTo({ left: targetLeft, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const container = scrollerRef.current;
    const initialCard = cardRefs.current[1];
    if (container && initialCard && window.innerWidth < 1024) {
      container.scrollLeft =
        initialCard.offsetLeft -
        (container.clientWidth - initialCard.offsetWidth) / 2;
    }

    const autoTimer = setInterval(() => {
      if (window.innerWidth >= 1024 || isPausedRef.current) return;
      scrollToCard(activeIndexRef.current + 1);
    }, 3200);

    return () => {
      clearInterval(autoTimer);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      if (progTimerRef.current) clearTimeout(progTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [scrollToCard]);

  const pauseAutoScroll = () => {
    isPausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  };

  const resumeAutoScrollLater = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      isPausedRef.current = false;
    }, 4000);
  };

  const handleMobileScroll = () => {
    const container = scrollerRef.current;
    if (
      !container ||
      window.innerWidth >= 1024 ||
      isProgrammaticRef.current
    ) {
      return;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const center = container.scrollLeft + container.clientWidth / 2;
      let closestIdx = 0;
      let minDist = Infinity;
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const elCenter = el.offsetLeft + el.offsetWidth / 2;
        const dist = Math.abs(center - elCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    });
  };

  return (
    <section
      id="roleCardsSection"
      aria-label="Deal Pathways"
      className="relative flex w-full flex-col items-center justify-center bg-[#eff3f4] px-0 pt-10 pb-10 text-[#111415] sm:px-6 lg:px-10 lg:py-16"
    >
      <div className="mb-7 lg:mb-16 flex max-w-[760px] flex-col items-center px-5 text-center sm:px-0">
        <h2 className="max-w-[320px] sm:max-w-none bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[26px] sm:text-[clamp(28px,3.2vw,42px)] font-semibold leading-[1.18] sm:leading-[1.2] tracking-[-0.03em] text-transparent">
          Built for Every Deal Participant
        </h2>
        <p className="hidden lg:block mt-3.5 max-w-[680px] text-[15px] leading-[1.65] text-[#545b60]">
          Select your role to access pre-vetted M&amp;A mandates, institutional capital partners, and NDA-gated deal rooms. Whether buying, selling, investing, or raising capital, connect directly with verified counterparties to close deals faster.
        </p>
      </div>

      <div className="relative w-full max-w-[1260px]">
        {/* Mobile Left Arrow */}
        <button
          type="button"
          aria-label="Previous role"
          onClick={() => {
            pauseAutoScroll();
            scrollToCard(activeIndex - 1);
            resumeAutoScrollLater();
          }}
          className="absolute top-1/2 left-2.5 z-20 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#101820]/12 bg-white/95 text-[#101415] backdrop-blur-xs transition-colors duration-200 hover:bg-white active:scale-95 lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div
          ref={scrollerRef}
          onScroll={handleMobileScroll}
          onTouchStart={pauseAutoScroll}
          onTouchEnd={resumeAutoScrollLater}
          className="flex w-full snap-x snap-mandatory items-center gap-4 overflow-x-auto px-[18vw] pt-2 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-[22vw] lg:grid lg:grid-cols-4 lg:items-stretch lg:gap-5 lg:overflow-visible lg:px-0 lg:pt-0 lg:pb-0"
        >
          {ROLE_CARDS.map((card, idx) => {
            const isActive = activeIndex === idx;
            return (
              <article
                key={card.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onMouseEnter={() => {
                  if (window.innerWidth >= 1024) setActiveIndex(idx);
                }}
                onClick={() => {
                  pauseAutoScroll();
                  scrollToCard(idx);
                  resumeAutoScrollLater();
                }}
                className={`group relative flex h-[295px] w-[64vw] max-w-[252px] shrink-0 snap-center cursor-pointer flex-col items-center justify-between rounded-2xl px-5 py-6 text-center transition-colors duration-200 lg:h-[325px] lg:w-auto lg:max-w-none lg:shrink lg:p-7 ${
                  isActive
                    ? "bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] text-white"
                    : "border border-[#101820]/8 bg-white text-[#101415] hover:bg-[#fafcfe]"
                }`}
              >
                <div className="flex flex-col items-center">
                  <span
                    aria-hidden="true"
                    className={`mb-3.5 lg:mb-4 inline-flex h-11 w-11 lg:h-12 lg:w-12 items-center justify-center rounded-xl transition-colors duration-200 ${
                      isActive
                        ? "bg-white text-[#1f6fb2]"
                        : "bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] text-white"
                    }`}
                  >
                    {card.icon}
                  </span>

                  <h3
                    className={`font-semibold tracking-[-0.02em] ${
                      isActive
                        ? "text-[20px] lg:text-[22px] leading-[1.2] text-white"
                        : "text-[19px] lg:text-[20px] leading-[1.25] text-[#101415]"
                    }`}
                  >
                    {card.title}
                  </h3>

                  <p
                    className={`mt-2.5 lg:mt-3 text-[12.5px] lg:text-[13.5px] leading-[1.55] lg:leading-[1.6] ${
                      isActive ? "text-white/90" : "text-[#64748b]"
                    }`}
                  >
                    {card.description}
                  </p>
                </div>

                {isActive ? (
                  <a
                    href={card.href}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-white px-6 text-[13px] font-semibold text-[#101415] no-underline transition-transform duration-200 group-hover:scale-[1.03]"
                  >
                    {card.cta}
                  </a>
                ) : (
                  <span className="inline-flex h-10 items-center justify-center rounded-full border border-[#101820]/10 bg-[#f8fafc] px-5 text-[12.5px] font-medium text-[#545b60]">
                    {card.tag}
                  </span>
                )}
              </article>
            );
          })}
        </div>

        {/* Mobile Right Arrow */}
        <button
          type="button"
          aria-label="Next role"
          onClick={() => {
            pauseAutoScroll();
            scrollToCard(activeIndex + 1);
            resumeAutoScrollLater();
          }}
          className="absolute top-1/2 right-2.5 z-20 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#101820]/12 bg-white/95 text-[#101415] backdrop-blur-xs transition-colors duration-200 hover:bg-white active:scale-95 lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Mobile Dots Indicator */}
      <div className="mt-2 flex items-center justify-center gap-2 lg:hidden">
        {ROLE_CARDS.map((card, idx) => (
          <button
            key={card.id}
            type="button"
            aria-label={`View ${card.title}`}
            onClick={() => {
              pauseAutoScroll();
              scrollToCard(idx);
              resumeAutoScrollLater();
            }}
            className={`h-2 cursor-pointer rounded-full border-none transition-all duration-200 ${
              activeIndex === idx
                ? "w-6 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)]"
                : "w-2 bg-[#101820]/15"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
