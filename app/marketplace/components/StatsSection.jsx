"use client";

import { useEffect, useRef, useState } from "react";

export function StatsSection() {
  const sectionRef = useRef(null);
  const [deals, setDeals] = useState(1);
  const [sectors, setSectors] = useState(1);
  const [growth, setGrowth] = useState(1);
  const [companies, setCompanies] = useState(1);
  const playCountRef = useRef(0);
  const inViewRef = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    function animateValue(start, end, duration, setter) {
      const startTime = performance.now();
      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setter(Math.round(start + (end - start) * eased));
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setter(end);
        }
      }
      requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!inViewRef.current && playCountRef.current < 5) {
              inViewRef.current = true;
              playCountRef.current += 1;
              animateValue(1, 500, 1800, setDeals);
              animateValue(1, 25, 1600, setSectors);
              animateValue(1, 100, 1700, setGrowth);
              animateValue(1, 500, 1800, setCompanies);
              if (playCountRef.current >= 5) {
                observer.disconnect();
              }
            }
          } else {
            inViewRef.current = false;
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="statsSection"
      aria-label="Platform Growth Metrics"
      className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#eff3f4] px-[clamp(12px,1.8vw,26px)] pt-[clamp(36px,4.5vw,56px)] pb-[clamp(48px,6vw,72px)] text-[#111415]"
    >
      <h2 className="mb-7 sm:mb-[clamp(24px,3.8vw,46px)] max-w-[340px] sm:max-w-none bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-center text-[25px] sm:text-[clamp(28px,3.6vw,46px)] font-semibold leading-[1.22] sm:leading-[1.2] tracking-[-0.03em] text-transparent">
        Trusted Deal Network
        <br />
        Built for Measurable Growth Momentum
      </h2>

      <div className="relative grid w-full max-w-[1320px] grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        <article className="flex flex-col items-center justify-center rounded-[12px] sm:rounded-[10px] bg-white px-3 py-5 sm:px-6 sm:py-[clamp(34px,4.5vw,56px)] text-center shadow-[0_2px_16px_rgba(16,24,32,0.03)] transition-all duration-250 hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(16,24,32,0.06)] lg:bg-[linear-gradient(90deg,rgba(255,255,255,0.12)_0%,#ffffff_42%)]">
          <div className="mb-2 sm:mb-3 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[32px] sm:text-[clamp(36px,4vw,54px)] font-light leading-[1.05] tracking-[-0.02em] text-transparent">
            <span>{deals}</span>
            <span>+</span>
          </div>
          <p className="flex flex-col items-center justify-center gap-1.5 sm:inline-flex sm:flex-row sm:gap-2 text-[12px] sm:text-[clamp(15px,1.2vw,17px)] font-medium leading-[1.3] tracking-[-0.01em] text-[#545b60]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px] shrink-0 text-[#2d7a6e]"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            <span className="text-center">
              Verified Live <br className="sm:hidden" />
              Deals
            </span>
          </p>
        </article>

        <article className="flex flex-col items-center justify-center rounded-[12px] sm:rounded-[10px] bg-white px-3 py-5 sm:px-6 sm:py-[clamp(34px,4.5vw,56px)] text-center shadow-[0_2px_16px_rgba(16,24,32,0.03)] transition-all duration-250 hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(16,24,32,0.06)]">
          <div className="mb-2 sm:mb-3 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[32px] sm:text-[clamp(36px,4vw,54px)] font-light leading-[1.05] tracking-[-0.02em] text-transparent">
            <span>{sectors}</span>
            <span>+</span>
          </div>
          <p className="flex flex-col items-center justify-center gap-1.5 sm:inline-flex sm:flex-row sm:gap-2 text-[12px] sm:text-[clamp(15px,1.2vw,17px)] font-medium leading-[1.3] tracking-[-0.01em] text-[#545b60]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px] shrink-0 text-[#2d7a6e]"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span className="text-center">
              Active Industry <br className="sm:hidden" />
              Verticals
            </span>
          </p>
        </article>

        <article className="flex flex-col items-center justify-center rounded-[12px] sm:rounded-[10px] bg-white px-3 py-5 sm:px-6 sm:py-[clamp(34px,4.5vw,56px)] text-center shadow-[0_2px_16px_rgba(16,24,32,0.03)] transition-all duration-250 hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(16,24,32,0.06)]">
          <div className="mb-2 sm:mb-3 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[32px] sm:text-[clamp(36px,4vw,54px)] font-light leading-[1.05] tracking-[-0.02em] text-transparent">
            <span>{growth}</span>
            <span>x</span>
          </div>
          <p className="flex flex-col items-center justify-center gap-1.5 sm:inline-flex sm:flex-row sm:gap-2 text-[12px] sm:text-[clamp(15px,1.2vw,17px)] font-medium leading-[1.3] tracking-[-0.01em] text-[#545b60]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px] shrink-0 text-[#2d7a6e]"
            >
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
            <span className="text-center">
              Business Growth <br className="sm:hidden" />
              Multiplier
            </span>
          </p>
        </article>

        <article className="flex flex-col items-center justify-center rounded-[12px] sm:rounded-[10px] bg-white px-3 py-5 sm:px-6 sm:py-[clamp(34px,4.5vw,56px)] text-center shadow-[0_2px_16px_rgba(16,24,32,0.03)] transition-all duration-250 hover:-translate-y-[3px] hover:shadow-[0_12px_28px_rgba(16,24,32,0.06)] lg:bg-[linear-gradient(270deg,rgba(255,255,255,0.12)_0%,#ffffff_42%)]">
          <div className="mb-2 sm:mb-3 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[32px] sm:text-[clamp(36px,4vw,54px)] font-light leading-[1.05] tracking-[-0.02em] text-transparent">
            <span>{companies}</span>
            <span>+</span>
          </div>
          <p className="flex flex-col items-center justify-center gap-1.5 sm:inline-flex sm:flex-row sm:gap-2 text-[12px] sm:text-[clamp(15px,1.2vw,17px)] font-medium leading-[1.3] tracking-[-0.01em] text-[#545b60]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px] shrink-0 text-[#2d7a6e]"
            >
              <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
              <path d="M9 9v.01M9 12v.01M9 15v.01" />
            </svg>
            <span className="text-center">
              Our Trusted <br className="sm:hidden" />
              Companies
            </span>
          </p>
        </article>
      </div>
    </section>
  );
}
