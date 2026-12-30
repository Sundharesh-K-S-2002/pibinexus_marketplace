"use client";

import { useState } from "react";
import { FAQ_ITEMS } from "../data/marketplaceData";

export function FaqSection({ onShowToast }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faqSection"
      aria-label="Frequently Asked Questions"
      className="flex w-full justify-center bg-white px-[clamp(16px,3vw,40px)] pt-[clamp(28px,3vw,44px)] pb-[clamp(72px,8vw,108px)] text-[#111415]"
    >
      <div className="grid w-full max-w-[1240px] grid-cols-1 items-start gap-[clamp(36px,5vw,72px)] lg:grid-cols-[0.85fr_1.15fr]">
        <div className="flex min-h-full flex-col items-start justify-between">
          <div>
            <span className="mb-3.5 inline-flex items-center gap-1.5 text-[13px] font-medium">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)]"
              />
              <span className="bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-transparent">
                FAQs
              </span>
            </span>
            <h2 className="mb-6 sm:mb-8 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[24px] sm:text-[clamp(30px,3.4vw,46px)] font-medium leading-[1.15] tracking-[-0.03em] text-transparent lg:mb-[clamp(48px,7vw,96px)]">
              Got questions?
              <br />
              We have got answers.
            </h2>
          </div>

          <div>
            <h3 className="mb-1.5 sm:mb-2 text-[14.5px] sm:text-base font-semibold text-[#101415]">
              Still have a question?
            </h3>
            <p className="mb-4 sm:mb-[22px] max-w-[300px] text-[13px] sm:text-sm leading-[1.6] text-[#646c73]">
              Don&rsquo;t worry. We are free for consultation. Just click on the button below.
            </p>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                onShowToast("Our M&A advisory team will reach out shortly!");
              }}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] px-[26px] text-[13.5px] font-medium text-white no-underline shadow-[0_10px_24px_rgba(31,111,178,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_14px_30px_rgba(31,111,178,0.38)]"
            >
              Contact us
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <article
                key={item.question}
                className={`rounded-[14px] border border-[#101820]/6 px-6 py-5 transition-all duration-200 ${
                  isOpen
                    ? "bg-[#f7f7f8] shadow-[0_8px_24px_rgba(16,24,32,0.04)]"
                    : "bg-[#fafafa]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 border-none bg-transparent p-0 text-left font-sans text-[13.5px] sm:text-[clamp(15px,1.15vw,17px)] font-semibold text-[#14171a]"
                >
                  <span>{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="w-5 shrink-0 text-center text-xl font-normal leading-none text-[#14171a]"
                  >
                    {isOpen ? "\u2212" : "+"}
                  </span>
                </button>
                <div
                  className={`grid transition-all duration-280 ease-in-out ${
                    isOpen ? "mt-3 grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden text-[13px] sm:text-sm leading-[1.65] text-[#5b636a]">
                    {item.answer}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
