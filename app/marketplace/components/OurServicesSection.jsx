"use client";

export function OurServicesSection({ onShowToast }) {
  return (
    <section
      id="ourServicesSection"
      aria-label="Our Solutions"
      className="flex w-full scroll-mt-20 flex-col items-center bg-white px-4 py-12 text-[#101415] sm:px-6 lg:px-10 lg:py-[clamp(56px,6.5vw,92px)]"
    >
      <div className="w-full">
        {/* 3-Column Stepped Cards Grid */}
        <div className="grid grid-cols-1 items-end gap-5 lg:grid-cols-3 lg:gap-6">
          {/* Left Column: Heading + Virtual Data Room Card */}
          <div className="flex flex-col justify-between gap-6 lg:gap-8 lg:self-stretch">
            <div>
              <h2 className="bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-[36px] sm:text-[clamp(36px,4vw,52px)] font-semibold leading-[1.08] tracking-[-0.03em] text-transparent">
                <span className="font-normal">Our</span> Solutions
              </h2>
              <p className="mt-2.5 sm:mt-3 max-w-[270px] text-[13.5px] sm:text-[14px] leading-[1.55] text-[#4b5563]">
                Manage documents and buyer access at every stage of a deal.
              </p>
            </div>

            <article
              className="relative flex min-h-[210px] sm:min-h-[250px] lg:min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl bg-cover bg-right p-5 lg:p-6 text-white shadow-[0_12px_32px_rgba(31,111,178,0.22)] transition-transform duration-250 hover:-translate-y-1"
              style={{
                backgroundImage:
                  'url("/assets/service_vdr.jpg"), linear-gradient(135deg, #1f6fb2, #2ec4b6)',
              }}
            >
              <div className="relative z-10 max-w-[54%] sm:max-w-[195px]">
                <span className="block text-[10.5px] lg:text-[11px] font-semibold tracking-[0.06em] uppercase text-white/80">
                  VDR
                </span>
                <h3 className="mt-1 lg:mt-1.5 text-[18px] sm:text-[20px] lg:text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                  Virtual
                  <br />
                  Data Room
                </h3>
                <p className="mt-2 lg:mt-2.5 text-[11.5px] sm:text-[12px] lg:text-[12.5px] leading-[1.45] text-white/85">
                  Keep your documents safe and secure, and share them safely with others.
                </p>
              </div>

              <div className="relative z-10 mt-4 lg:mt-6">
                <a
                  href="https://project-vdr-xi.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[12px] font-medium text-[#101415] no-underline transition-colors duration-200 hover:bg-white/90"
                >
                  <span>Know More</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          </div>

          {/* Middle Column: Document Management System Card */}
          <article
            className="relative flex min-h-[215px] sm:min-h-[260px] lg:min-h-[450px] flex-col justify-between overflow-hidden rounded-2xl bg-cover bg-bottom-right p-5 lg:p-6 text-white shadow-[0_12px_32px_rgba(31,111,178,0.22)] transition-transform duration-250 hover:-translate-y-1"
            style={{
              backgroundImage:
                'url("/assets/service_dms.jpg"), linear-gradient(135deg, #1f6fb2, #2ec4b6)',
            }}
          >
            <div className="relative z-10 max-w-[58%] sm:max-w-[260px]">
              <span className="block text-[10.5px] lg:text-[11px] font-semibold tracking-[0.06em] uppercase text-white/80">
                DMS
              </span>
              <h3 className="mt-1 lg:mt-1.5 text-[18px] sm:text-[20px] lg:text-[23px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                Document
                <br />
                Management System
              </h3>
              <p className="mt-2 lg:mt-2.5 text-[11.5px] sm:text-[12px] lg:text-[12.5px] leading-[1.45] text-white/85">
                Use this to verify your documents and keep every file organized.
              </p>
            </div>

            <div className="relative z-10 mt-4 lg:mt-6">
              <a
                href="#document-management"
                onClick={(e) => {
                  e.preventDefault();
                  onShowToast?.("Opening Document Management System details...");
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[12px] font-medium text-[#101415] no-underline transition-colors duration-200 hover:bg-white/90"
              >
                <span>Know More</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>

          {/* Right Column: Deal Management System Card */}
          <article className="relative flex min-h-[225px] sm:min-h-[270px] lg:min-h-[560px] flex-col justify-between overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] p-5 lg:p-6 text-white shadow-[0_16px_38px_rgba(31,111,178,0.22)] transition-transform duration-250 hover:-translate-y-1">
            {/* Desktop background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden bg-cover bg-bottom lg:block"
              style={{ backgroundImage: 'url("/assets/service_deal.png")' }}
            />
            {/* Mobile right-aligned artwork */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/service_deal.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-[84%] w-[50%] object-cover object-bottom lg:hidden"
            />

            <div className="relative z-10 max-w-[52%] sm:max-w-[280px]">
              <span className="block text-[10.5px] lg:text-[11px] font-semibold tracking-[0.06em] uppercase text-white/80">
                DMS
              </span>
              <h3 className="mt-1 lg:mt-1.5 text-[18px] sm:text-[20px] lg:text-[23px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                Deal
                <br />
                Management System
              </h3>
              <p className="mt-2 lg:mt-2.5 text-[11px] sm:text-[12px] lg:text-[12.5px] leading-[1.45] lg:leading-[1.5] text-white/85">
                Connect the right buyers and sellers to acquire companies securely, while helping investors approach the right businesses with confidence.
              </p>
            </div>

            <div className="relative z-10 mt-4 lg:mt-6">
              <a
                href="https://dms-alpha-amber.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[12px] font-medium text-[#101415] no-underline transition-colors duration-200 hover:bg-white/90"
              >
                <span>Know More</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
