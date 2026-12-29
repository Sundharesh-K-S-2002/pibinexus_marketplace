"use client";

import { useEffect, useState } from "react";

const INTRO_GIF_SRC = "/assets/icon-transparent.webp";

export function IntroSplash({ onComplete }) {
  const [phase, setPhase] = useState("enter"); // enter | play | exit | done

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) {
      setPhase("done");
      onComplete?.();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Triangle finishes cleanly around 2080ms–2880ms; fade out before hands reappear at ~3000ms
    const t1 = setTimeout(() => setPhase("play"), 40);
    const t2 = setTimeout(() => setPhase("exit"), 2450);
    const t3 = setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setPhase("done");
      onComplete?.();
    }, 2950);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      document.body.style.overflow = prevOverflow;
    };
  }, [onComplete]);

  if (phase === "done") return null;

  const isExiting = phase === "exit";
  const isPlaying = phase === "play";

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[200] flex items-center justify-center transition-all duration-[500ms] ease-out ${
        isExiting
          ? "pointer-events-none bg-white/0 opacity-0 backdrop-blur-0"
          : "bg-white/60 opacity-100 backdrop-blur-[22px]"
      }`}
    >
      {/* Ambient gradient halo behind center animation */}
      <div
        className={`pointer-events-none absolute h-[340px] w-[340px] rounded-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] blur-[90px] transition-all duration-[600ms] ease-out sm:h-[420px] sm:w-[420px] ${
          isPlaying
            ? "animate-splash-glow scale-100 opacity-30"
            : "scale-75 opacity-0"
        }`}
      />

      <div className="relative flex flex-col items-center justify-center">
        <div
          className={`relative flex h-[200px] w-[300px] items-center justify-center transition-all duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[260px] sm:w-[390px] ${
            isExiting
              ? "scale-95 opacity-0"
              : isPlaying
                ? "scale-100 opacity-100"
                : "scale-90 opacity-0"
          }`}
        >
          {/* Transparent animated WebP (converted from icon.gif, 640x425) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={INTRO_GIF_SRC}
            alt=""
            className="h-full w-full object-contain"
          />
        </div>

        <span
          className={`mt-3 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text font-display text-[clamp(22px,2.4vw,30px)] font-bold tracking-[-0.025em] text-transparent transition-all duration-[500ms] ease-out ${
            isExiting
              ? "-translate-y-2 opacity-0"
              : isPlaying
                ? "translate-y-0 opacity-100"
                : "translate-y-3 opacity-0"
          }`}
        >
          PiBi Nexus
        </span>
      </div>
    </div>
  );
}
