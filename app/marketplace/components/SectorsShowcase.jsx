"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SECTORS_DATA } from "../data/marketplaceData";

function SectorIcon({ iconKey }) {
  const paths = {
    health: (
      <>
        <path d="M12 6v12M6 12h12" />
        <rect x="3" y="3" width="18" height="18" rx="4" />
      </>
    ),
    factory: <path d="M2 20h20M4 20V10l6 4V10l6 4V4h4v16" />,
    cpu: (
      <>
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
      </>
    ),
    finance: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v10M9.5 9.5a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5" />
      </>
    ),
    building: <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />,
    leaf: (
      <>
        <path d="M11 20A7 7 0 0 1 4 13C4 6 12 3 20 3c0 8-3 17-9 17z" />
        <path d="M4 20l6-6" />
      </>
    ),
    truck: (
      <>
        <rect x="1" y="4" width="14" height="12" rx="2" />
        <path d="M15 8h4l4 4v4h-8V8z" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="19" cy="18" r="2" />
      </>
    ),
    cart: (
      <>
        <circle cx="9" cy="20" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
        <path d="M2 3h3l2.5 12h11l2.5-8H6" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    pill: (
      <>
        <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7z" />
        <path d="m8.5 8.5 7 7" />
      </>
    ),
    bag: (
      <>
        <path d="M6 7h12l1 13H5L6 7z" />
        <path d="M9 7V5a3 3 0 0 1 6 0v2" />
      </>
    ),
    hotel: (
      <>
        <path d="M3 21V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14" />
        <path d="M3 14h18M7 10h2M15 10h2" />
      </>
    ),
    hammer: (
      <>
        <path d="M14 4l6 6-2 2-6-6 2-2z" />
        <path d="M12 8L4 16l4 4 8-8" />
      </>
    ),
    radio: (
      <>
        <circle cx="12" cy="12" r="2" />
        <path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19.1 4.9a10 10 0 0 1 0 14.2M4.9 19.1a10 10 0 0 1 0-14.2" />
      </>
    ),
    car: (
      <>
        <path d="M5 17h14v-5l-2-5H7l-2 5v5z" />
        <circle cx="7.5" cy="17" r="1.5" />
        <circle cx="16.5" cy="17" r="1.5" />
      </>
    ),
    plane: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />,
    sprout: (
      <>
        <path d="M7 20h10M12 20V10" />
        <path d="M12 10c0-4 3-7 7-7 0 4-3 7-7 7z" />
        <path d="M12 13c0-4-3-7-7-7 0 4 3 7 7 7z" />
      </>
    ),
    utensils: <path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 3v18M14 3c0 4 3 6 3 6" />,
    grad: (
      <>
        <path d="M2 10l10-5 10 5-10 5-10-5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </>
    ),
    bank: <path d="M3 10h18M5 10v8M10 10v8M14 10v8M19 10v8M2 20h20M12 3l10 5H2l10-5z" />,
    chart: (
      <>
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
        <polyline points="17 6 23 6 23 12" />
      </>
    ),
    tv: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M8 21h8" />
      </>
    ),
    film: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="M7 4v16M17 4v16M2 12h20" />
      </>
    ),
    flask: <path d="M9 3h6M10 3v5l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 17l-5-9V3" />,
    flame: <path d="M12 2c3 4 6 7 6 11a6 6 0 1 1-12 0c0-3 2-6 4-8 0 2 1 3 2 3 0-2 0-4 0-6z" />,
    gem: <polygon points="6 3 18 3 22 9 12 21 2 9 6 3" />,
    bot: (
      <>
        <rect x="4" y="8" width="16" height="12" rx="3" />
        <path d="M12 2v6M9 14h.01M15 14h.01" />
      </>
    ),
    server: (
      <>
        <rect x="3" y="4" width="18" height="6" rx="2" />
        <rect x="3" y="14" width="18" height="6" rx="2" />
        <circle cx="7" cy="7" r="1" />
        <circle cx="7" cy="17" r="1" />
      </>
    ),
    cloud: (
      <path d="M18.5 10.2a4.5 4.5 0 0 0-8.6-1.3A3.5 3.5 0 0 0 4 11.5a3.5 3.5 0 0 0 .3 1.4A3.8 3.8 0 0 0 6.5 19h11.3a4.2 4.2 0 0 0 .7-8.8z" />
    ),
    brain: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 4v16M8 9c2 0 2 6 0 6M16 9c-2 0-2 6 0 6" />
      </>
    ),
    briefcase: (
      <>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[22px] w-[22px]"
    >
      {paths[iconKey] ?? paths.building}
    </svg>
  );
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

export function SectorsShowcase() {
  const [centerIdx, setCenterIdx] = useState(1);
  const [isSwapping, setIsSwapping] = useState(false);
  const timerRef = useRef(null);

  const leftSector = SECTORS_DATA[mod(centerIdx - 1, SECTORS_DATA.length)];
  const centerSector = SECTORS_DATA[centerIdx];
  const rightSector = SECTORS_DATA[mod(centerIdx + 1, SECTORS_DATA.length)];

  const rotate = useCallback((direction) => {
    setIsSwapping(true);
    setTimeout(() => {
      setCenterIdx((prev) =>
        mod(prev + (direction === "next" ? 1 : -1), SECTORS_DATA.length)
      );
      setIsSwapping(false);
    }, 200);
  }, []);

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => rotate("next"), 10000);
  }, [rotate]);

  useEffect(() => {
    timerRef.current = setInterval(() => rotate("next"), 10000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [rotate]);

  const cards = [
    { sector: leftSector, featured: false, href: "#buy-side" },
    { sector: centerSector, featured: true, href: "#capital" },
    { sector: rightSector, featured: false, href: "#exits" },
  ];

  return (
    <section
      id="sectorsSection"
      aria-label="Our Sectors"
      className="flex w-full scroll-mt-16 flex-col items-center justify-start overflow-hidden bg-cover bg-center px-0 pt-8 pb-8 transition-all duration-700 lg:min-h-screen lg:px-[clamp(16px,3vw,40px)] lg:pt-[clamp(28px,3vw,42px)] lg:pb-[clamp(36px,4vw,52px)]"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(14, 17, 22, 0.25) 0%, rgba(10, 12, 16, 0.42) 100%), url("${centerSector.img}")`,
      }}
    >
      <h2 className="mb-6 px-4 text-center text-[22px] font-semibold leading-tight tracking-[-0.025em] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.65)] sm:text-[clamp(28px,3.2vw,42px)] sm:font-medium lg:mb-[clamp(22px,2.8vw,34px)]">
        High-Growth Sectors
      </h2>

      <div className="flex w-full max-w-[1220px] items-center justify-center gap-[clamp(12px,1.8vw,24px)]">
        <button
          type="button"
          aria-label="Previous Sector"
          onClick={() => {
            rotate("prev");
            resetTimer();
          }}
          className="hidden lg:inline-flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-white/12 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-white/75 hover:bg-white/25 active:scale-95"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>

        <div className="flex w-full min-w-0 items-stretch justify-center gap-3.5 overflow-hidden lg:grid lg:max-w-[1060px] lg:flex-1 lg:grid-cols-3 lg:gap-[clamp(16px,2vw,24px)] lg:overflow-visible">
          {cards.map(({ sector, featured, href }, idx) => (
            <article
              key={`${idx}-${sector.name}`}
              className={`flex min-h-[430px] w-[68vw] max-w-[265px] shrink-0 flex-col items-start justify-between px-5 py-7 transition-all duration-250 lg:h-[490px] lg:min-h-[490px] lg:w-auto lg:max-w-none lg:shrink lg:px-[clamp(24px,2.5vw,32px)] lg:py-[clamp(28px,3vw,38px)] ${
                featured
                  ? "border border-white/20 border-b-[3px] border-b-[#2ec4b6] bg-cover bg-center text-white shadow-[0_24px_54px_rgba(0,0,0,0.42)]"
                  : "border border-[#101820]/6 bg-[#f6f7f9] text-[#181c20]"
              }`}
              style={
                featured
                  ? {
                      backgroundImage: `linear-gradient(180deg, rgba(16, 20, 28, 0.22) 0%, rgba(10, 12, 16, 0.50) 100%), url("${sector.img}")`,
                    }
                  : undefined
              }
            >
              <div
                className={`transition-opacity duration-200 ${
                  isSwapping ? "opacity-20" : "opacity-100"
                }`}
              >
                <div className="mb-4 flex items-center gap-3 lg:mb-[18px] lg:gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] text-white lg:h-11 lg:w-11"
                  >
                    <SectorIcon iconKey={sector.icon} />
                  </span>
                  <h3 className="text-[15px] sm:text-[clamp(16px,1.35vw,19px)] font-semibold leading-tight tracking-[-0.015em]">
                    {sector.name}
                  </h3>
                </div>
                <div
                  className={`mb-4 h-[1.5px] w-[30px] lg:mb-5 lg:w-[34px] ${
                    featured ? "bg-white/40" : "bg-[#101820]/25"
                  }`}
                />
                <p
                  className={`mb-6 text-[12.5px] sm:text-[clamp(13px,1vw,14.5px)] leading-[1.6] lg:mb-7 lg:leading-[1.65] ${
                    featured ? "text-white/88" : "text-[#555c63]"
                  }`}
                >
                  {sector.desc}
                </p>
              </div>

              <a
                href={href}
                className={`inline-flex items-center gap-2 rounded bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] px-4 py-2 sm:px-5 sm:py-2.5 text-[12px] sm:text-[13px] font-medium text-white no-underline transition-all duration-200 hover:-translate-y-px hover:brightness-105 hover:shadow-[0_10px_24px_rgba(31,111,178,0.28)] ${
                  isSwapping ? "opacity-20" : "opacity-100"
                }`}
              >
                Read More ↗
              </a>
            </article>
          ))}
        </div>

        <button
          type="button"
          aria-label="Next Sector"
          onClick={() => {
            rotate("next");
            resetTimer();
          }}
          className="hidden lg:inline-flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-white/12 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-white/75 hover:bg-white/25 active:scale-95"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>

      {/* Mobile Bottom Controls: Arrow + Dots + Arrow */}
      <div className="mt-5 flex items-center justify-center gap-4 lg:hidden">
        <button
          type="button"
          aria-label="Previous Sector"
          onClick={() => {
            rotate("prev");
            resetTimer();
          }}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/90 backdrop-blur-md transition-all duration-200 hover:bg-white/20 active:scale-95"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>

        <div className="flex items-center gap-2" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
          <span className="h-1.5 w-5 rounded-full bg-[#2ec4b6]" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
        </div>

        <button
          type="button"
          aria-label="Next Sector"
          onClick={() => {
            rotate("next");
            resetTimer();
          }}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white/90 backdrop-blur-md transition-all duration-200 hover:bg-white/20 active:scale-95"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </button>
      </div>
    </section>
  );
}
