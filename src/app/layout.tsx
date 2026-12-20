import type { Metadata, Viewport } from "next";
import "@neondatabase/auth-ui/css";
import "./globals.css";
import "./landing-visuals.css";
import "./privacy-gate.css";
import "./apheya-design-system.css";
import "./apheya-mobile-experience.css";
import "./apheya-cosmic-revolution.css";
import "./apheya-monochrome.css";
import "./apheya-quiet-architecture.css";
import "./subscription.css";
import "./apheya-feature-worlds.css";
import "./apheya-contextual-flow.css";
import "./apheya-independent-worlds.css";
import { Providers } from "./providers";
import { PrivacyGate } from "@/components/privacy-gate";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "АФЕЯ (APHEYA) — Ты можешь быть собой.",
  description: "АФЕЯ — пространство для психологической поддержки, саморефлексии и честного разговора. Ты можешь быть собой.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body><Providers><PrivacyGate />{children}</Providers></body></html>;
}
