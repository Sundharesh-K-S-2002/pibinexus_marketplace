"use client";

import { useEffect, useRef, useState } from "react";

const ROWS = [
  {
    id: "mandatesSection",
    title: (
      <>
        Source Verified Buy-Side &amp;{" "}
        <br className="hidden lg:inline" />
        Sell-Side Mandates
      </>
    ),
    description:
      "Discover pre-vetted acquisition targets, divestitures, and capital mandates across 25+ verticals—connecting verified counterparties directly to close deals faster.",
    href: "#mandates-details",
    imgSrc: "/assets/mandates_clean.jpg",
    fallbackImgSrc:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1000&q=80",
    imgAlt:
      "Buy-Side and Sell-Side executives shaking hands under a verified shield checkmark",
    alignRight: true,
    clipClass: "clip-chamfer-bl lg:justify-self-start",
  },
  {
    id: "advisorSection",
    title: <>Match With the Ideal M&amp;A Advisor</>,
    description:
      "Partner with vetted M&A investment bankers, legal counsel, and valuation specialists matched to your deal size and sector—guiding your transaction from mandate to close.",
    href: "#advisor-details",
    imgSrc: "/assets/ma_advisor.jpg",
    fallbackImgSrc:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80",
    imgAlt:
      "M&A advisor reviewing deal strategy and valuation charts with a founder",
    reverse: true,
    clipClass: "clip-chamfer-tr-br lg:justify-self-end",
  },
  {
    id: "investorsSection",
    title: <>Access High-Conviction Capital Partners</>,
    description:
      "Present your fundraising or exit opportunity directly to active private equity firms, family offices, and institutional investors aligned with your sector, ticket size, and growth stage.",
    href: "#investors-details",
    imgSrc: "/assets/investors_reach.jpg",
    fallbackImgSrc:
      "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1000&q=80",
    imgAlt:
      "Founder presenting growth metrics to institutional investors in a modern glass boardroom",
    alignRight: true,
    clipClass: "clip-chamfer-tl lg:justify-self-start",
  },
];

function ZigZagItem({ row }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [imgUrl, setImgUrl] = useState(row.imgSrc);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setVisible(entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const copyBlock = (
    <div
      className={`flex flex-col py-0 lg:py-5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? "translate-x-0 opacity-100" : "-translate-x-20 opacity-0"
      } items-center text-center ${
        row.alignRight
          ? "lg:items-end lg:px-[clamp(24px,3.5vw,52px)] lg:text-right"
          : "lg:items-start lg:px-[clamp(24px,3.5vw,52px)] lg:text-left"
      }`}
    >
      <h2
        className={`mb-3 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[23px] sm:text-[28px] lg:text-[clamp(22px,2.05vw,31px)] font-semibold leading-[1.22] tracking-[-0.025em] text-transparent text-center lg:mb-4 lg:whitespace-nowrap ${
          row.alignRight ? "lg:text-right" : "lg:text-left"
        }`}
      >
        {row.title}
      </h2>
      <p
        className={`mb-5 max-w-[380px] sm:max-w-[540px] text-center text-[13.5px] sm:text-[15px] lg:text-[clamp(14.5px,1.1vw,16.5px)] leading-[1.6] lg:mb-6 lg:leading-[1.65] text-[#525b62] lg:max-w-[520px] ${
          row.alignRight ? "lg:text-right" : "lg:text-left"
        }`}
      >
        {row.description}
      </p>
      <a
        href={row.href}
        className="group inline-flex h-10 lg:h-11 items-center gap-2 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] px-6 text-[13.5px] font-medium text-white no-underline shadow-[0_6px_18px_rgba(31,111,178,0.2)] transition-all duration-200 hover:-translate-y-px hover:brightness-105 hover:shadow-[0_10px_24px_rgba(31,111,178,0.28)]"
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
      </a>
    </div>
  );

  const visualBlock = (
    <div
      className={`w-full max-w-[660px] justify-self-center overflow-hidden rounded-[14px] drop-shadow-[0_12px_28px_rgba(15,23,42,0.1)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        row.reverse ? "order-2 lg:order-none" : ""
      } ${row.clipClass} ${
        visible ? "translate-x-0 opacity-100" : "translate-x-20 opacity-0"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgUrl}
        alt={row.imgAlt}
        onError={() => {
          if (imgUrl !== row.fallbackImgSrc) {
            setImgUrl(row.fallbackImgSrc);
          }
        }}
        className="block aspect-[16/10] w-full object-cover lg:aspect-auto lg:h-[360px]"
      />
    </div>
  );

  return (
    <div
      ref={ref}
      id={row.id}
      className="grid w-full max-w-[1380px] grid-cols-1 items-center gap-6 border-b border-[#eef1f5] pb-9 last:border-b-0 last:pb-0 lg:grid-cols-2 lg:gap-0 lg:border-b-0 lg:pb-0"
    >
      {row.reverse ? (
        <>
          {visualBlock}
          {copyBlock}
        </>
      ) : (
        <>
          {copyBlock}
          {visualBlock}
        </>
      )}
    </div>
  );
}

export function ZigZagShowcase() {
  return (
    <section
      aria-label="Deal Network Core Capabilities"
      className="flex w-full flex-col items-center gap-9 overflow-x-hidden bg-white px-5 pt-8 pb-9 text-[#111415] sm:px-8 lg:gap-3.5 lg:px-[clamp(16px,3vw,40px)] lg:pt-[clamp(56px,6.5vw,88px)] lg:pb-[clamp(28px,3vw,44px)]"
    >
      {ROWS.map((row) => (
        <ZigZagItem key={row.id} row={row} />
      ))}
    </section>
  );
}
