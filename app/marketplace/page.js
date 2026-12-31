import { Inter, Syne } from "next/font/google";
import "./nexus-landing.css";
import { HomeClient } from "./components/HomeClient";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata = {
  title: "PiBi Nexus — Deal Network & Capital Marketplace",
  description:
    "An M&A-focused marketplace uniting top trusted buyers, sellers, investors, and fundraisers to discover, structure, and close high-value deals seamlessly.",
};

export default function DMSLandingPage() {
  return (
    <div
      className={`${inter.variable} ${syne.variable} min-h-screen w-full overflow-x-hidden bg-white font-sans text-[#101415]`}
    >
      <HomeClient />
    </div>
  );
}
