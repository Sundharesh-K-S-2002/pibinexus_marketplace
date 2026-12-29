export function Footer() {
  return (
    <footer
      aria-label="Footer"
      className="flex w-full flex-col items-center border-t border-white/8 bg-[#121417] px-[clamp(16px,3vw,40px)] pt-[clamp(52px,6vw,80px)] pb-7 text-white/86"
    >
      <div className="grid w-full max-w-[1320px] grid-cols-1 gap-[clamp(28px,4vw,48px)] border-b border-white/10 pb-11 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <a
            href="#"
            className="mb-3 inline-block text-xl font-semibold tracking-[-0.02em] text-white no-underline"
          >
            Deal Network
          </a>
          <p className="mb-5 max-w-[300px] text-[13.5px] leading-[1.6] text-white/62">
            An M&amp;A-focused marketplace uniting top trusted buyers, sellers,
            investors, and fundraisers across 25+ global verticals.
          </p>
          <div className="flex items-center gap-2.5">
            <a
              href="#linkedin"
              aria-label="LinkedIn"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-white/4 text-white/85 no-underline transition-all duration-200 hover:border-white/45 hover:bg-white/14"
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
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
            <a
              href="#twitter"
              aria-label="X / Twitter"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/16 bg-white/4 text-white/85 no-underline transition-all duration-200 hover:border-white/45 hover:bg-white/14"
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
                <path d="M4 4l16 16M20 4L4 20" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-[13px] font-semibold tracking-[0.04em] uppercase text-white">
            Explore
          </h3>
          <ul className="flex list-none flex-col gap-2.5">
            <li>
              <a
                href="#sectorsSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                High-Growth Sectors
              </a>
            </li>
            <li>
              <a
                href="#statsSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                Live Deal Metrics
              </a>
            </li>
            <li>
              <a
                href="#todayNewsSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                Live News
              </a>
            </li>
            <li>
              <a
                href="#faqSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                FAQs
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-[13px] font-semibold tracking-[0.04em] uppercase text-white">
            Marketplace
          </h3>
          <ul className="flex list-none flex-col gap-2.5">
            <li>
              <a
                href="#mandatesSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                For Buyers
              </a>
            </li>
            <li>
              <a
                href="#mandatesSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                For Sellers
              </a>
            </li>
            <li>
              <a
                href="#investorsSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                For Investors
              </a>
            </li>
            <li>
              <a
                href="#advisorSection"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                M&amp;A Advisors
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-[13px] font-semibold tracking-[0.04em] uppercase text-white">
            M&amp;A Tools
          </h3>
          <ul className="flex list-none flex-col gap-2.5">
            <li>
              <a
                href="#vdr"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                Virtual Data Room
              </a>
            </li>
            <li>
              <a
                href="#deal-management"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                Deal Management System
              </a>
            </li>
            <li>
              <a
                href="#document-management"
                className="text-[13.5px] text-white/64 no-underline transition-colors duration-200 hover:text-white"
              >
                Document Management System
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 pt-6 text-[12.5px] text-white/50">
        <span>&copy; 2026 Deal Network. All rights reserved.</span>
        <span>Verified M&amp;A &amp; Institutional Capital Marketplace</span>
      </div>
    </footer>
  );
}
