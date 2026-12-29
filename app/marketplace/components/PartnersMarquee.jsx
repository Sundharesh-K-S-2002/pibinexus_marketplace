function PartnerLogosSet({ hidden = false }) {
  return (
    <>
      <div
        aria-hidden={hidden || undefined}
        className="inline-flex items-center gap-3 whitespace-nowrap text-[clamp(20px,1.85vw,26px)] font-bold tracking-[-0.025em] transition-transform duration-200 hover:scale-[1.04] select-none"
      >
        <svg viewBox="0 0 24 24" className="h-[clamp(28px,2.4vw,34px)] w-[clamp(28px,2.4vw,34px)] shrink-0">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
          />
        </svg>
        <span className="font-sans font-semibold tracking-[-0.03em]">
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">o</span>
          <span className="text-[#FBBC05]">o</span>
          <span className="text-[#4285F4]">g</span>
          <span className="text-[#34A853]">l</span>
          <span className="text-[#EA4335]">e</span>
        </span>
      </div>

      <div
        aria-hidden={hidden || undefined}
        className="inline-flex items-center gap-3 whitespace-nowrap text-[clamp(20px,1.85vw,26px)] font-bold tracking-[-0.025em] transition-transform duration-200 hover:scale-[1.04] select-none"
      >
        <svg viewBox="0 0 24 24" className="h-[clamp(28px,2.4vw,34px)] w-[clamp(28px,2.4vw,34px)] shrink-0">
          <rect x="1" y="1" width="10" height="10" fill="#F25022" />
          <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
          <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
          <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
        </svg>
        <span className="font-semibold text-[#5e5e5e]">Microsoft</span>
      </div>

      <div
        aria-hidden={hidden || undefined}
        className="inline-flex items-center gap-3 whitespace-nowrap text-[clamp(20px,1.85vw,26px)] font-bold tracking-[-0.025em] transition-transform duration-200 hover:scale-[1.04] select-none"
      >
        <svg viewBox="0 0 24 24" className="h-[clamp(28px,2.4vw,34px)] w-[clamp(28px,2.4vw,34px)] shrink-0">
          <rect width="24" height="24" rx="6" fill="#635BFF" />
          <path
            fill="#FFFFFF"
            d="M11.4 9.5c0-.66.54-.92 1.44-.92 1.29 0 2.92.39 4.21 1.09V5.74c-1.41-.56-2.8-.78-4.21-.78-3.44 0-5.73 1.8-5.73 4.81 0 4.69 6.46 3.94 6.46 5.96 0 .78-.68 1.03-1.63 1.03-1.41 0-3.22-.58-4.65-1.36v3.99c1.58.68 3.18.97 4.65.97 3.53 0 5.95-1.75 5.95-4.79-.02-5.06-6.49-4.16-6.49-6.07z"
          />
        </svg>
        <span className="font-extrabold tracking-[-0.04em] lowercase text-[#635bff]">
          stripe
        </span>
      </div>

      <div
        aria-hidden={hidden || undefined}
        className="inline-flex items-center gap-3 whitespace-nowrap text-[clamp(20px,1.85vw,26px)] font-bold tracking-[-0.025em] transition-transform duration-200 hover:scale-[1.04] select-none"
      >
        <svg viewBox="0 0 24 24" className="h-[clamp(28px,2.4vw,34px)] w-[clamp(28px,2.4vw,34px)] shrink-0">
          <rect width="24" height="24" rx="3" fill="#64A8F0" />
          <text
            x="12"
            y="16"
            textAnchor="middle"
            fill="#0A2540"
            fontFamily="Georgia, serif"
            fontSize="11"
            fontWeight="700"
          >
            GS
          </text>
        </svg>
        <span className="font-serif font-semibold tracking-[-0.01em] text-[#0a2540]">
          Goldman Sachs
        </span>
      </div>

      <div
        aria-hidden={hidden || undefined}
        className="inline-flex items-center gap-3 whitespace-nowrap text-[clamp(20px,1.85vw,26px)] font-bold tracking-[-0.025em] transition-transform duration-200 hover:scale-[1.04] select-none"
      >
        <svg viewBox="0 0 24 24" className="h-[clamp(28px,2.4vw,34px)] w-[clamp(28px,2.4vw,34px)] shrink-0">
          <rect width="24" height="24" rx="4" fill="#000000" />
          <path
            fill="#FFFFFF"
            d="M7 6h5.5c2 0 3.2 1 3.2 2.6 0 1.2-.7 2-1.8 2.4 1.4.4 2.2 1.3 2.2 2.7 0 1.8-1.3 3-3.5 3H7V6zm2.6 4.2h2.4c.8 0 1.3-.4 1.3-1.1 0-.7-.5-1.1-1.3-1.1H9.6v2.2zm0 4.6h2.7c.9 0 1.4-.4 1.4-1.2 0-.8-.5-1.2-1.4-1.2H9.6v2.4z"
          />
        </svg>
        <span className="font-extrabold tracking-[-0.03em] text-black">
          BlackRock
        </span>
      </div>

      <div
        aria-hidden={hidden || undefined}
        className="inline-flex items-center gap-3 whitespace-nowrap text-[clamp(17px,1.5vw,21px)] font-bold tracking-[0.14em] transition-transform duration-200 hover:scale-[1.04] select-none"
      >
        <svg viewBox="0 0 24 24" className="h-[clamp(28px,2.4vw,34px)] w-[clamp(28px,2.4vw,34px)] shrink-0">
          <path fill="#0B6E4F" d="M12 2L4 12h4.5L5 20h14l-3.5-8H20L12 2z" />
        </svg>
        <span className="text-[#0b6e4f]">SEQUOIA</span>
      </div>

      <div
        aria-hidden={hidden || undefined}
        className="inline-flex items-center gap-3 whitespace-nowrap text-[clamp(20px,1.85vw,26px)] font-bold tracking-[-0.025em] transition-transform duration-200 hover:scale-[1.04] select-none"
      >
        <svg viewBox="0 0 24 24" className="h-[clamp(28px,2.4vw,34px)] w-[clamp(28px,2.4vw,34px)] shrink-0">
          <path
            fill="#00A1E0"
            d="M18.5 10.2a4.5 4.5 0 0 0-8.6-1.3A3.5 3.5 0 0 0 4 11.5a3.5 3.5 0 0 0 .3 1.4A3.8 3.8 0 0 0 6.5 19h11.3a4.2 4.2 0 0 0 .7-8.8z"
          />
        </svg>
        <span className="font-bold tracking-[-0.02em] lowercase text-[#00a1e0]">
          salesforce
        </span>
      </div>
    </>
  );
}

export function PartnersMarquee() {
  return (
    <section
      aria-label="Trusted Partners"
      className="flex w-full flex-col items-center overflow-hidden bg-[#eff3f4] px-[clamp(12px,1.8vw,26px)] pb-[clamp(72px,9vw,112px)] text-[#111415]"
    >
      <p className="mb-[clamp(28px,3.6vw,42px)] text-center text-[clamp(13px,1.1vw,15px)] font-medium tracking-[0.04em] uppercase text-[#546269]">
        Our Connected Trusted Companies, Investors &amp; Fundraisers
      </p>

      <div className="marquee-wrapper mask-fade-x relative w-full max-w-[1680px] overflow-hidden">
        <div className="animate-marquee-scroll flex w-max items-center gap-[clamp(44px,5.8vw,80px)]">
          <PartnerLogosSet />
          <PartnerLogosSet hidden />
        </div>
      </div>
    </section>
  );
}
