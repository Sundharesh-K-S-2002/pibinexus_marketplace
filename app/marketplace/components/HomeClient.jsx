"use client";

import { useCallback, useRef, useState } from "react";
import { FaqSection } from "./FaqSection";
import { Footer } from "./Footer";
import { HeroSection } from "./HeroSection";
import { IntroSplash } from "./IntroSplash";
import { Navbar } from "./Navbar";
import { OurServicesSection } from "./OurServicesSection";
import { PartnersMarquee } from "./PartnersMarquee";
import { SectorsShowcase } from "./SectorsShowcase";
import { StatsSection } from "./StatsSection";
import { Toast } from "./Toast";
import { TodayNewsSection } from "./TodayNewsSection";
import { ZigZagShowcase } from "./ZigZagShowcase";

export function HomeClient() {
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const timerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setToastVisible(false);
    }, 2600);
  }, []);

  return (
    <>
      <IntroSplash />
      <Navbar />
      <HeroSection onShowToast={showToast} />
      <StatsSection />
      <PartnersMarquee />
      <SectorsShowcase />
      <ZigZagShowcase />
      <OurServicesSection onShowToast={showToast} />
      <TodayNewsSection />
      <FaqSection onShowToast={showToast} />
      <Footer />
      <Toast message={toastMsg} visible={toastVisible} />
    </>
  );
}
