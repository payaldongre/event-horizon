import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ServiceWorkerRegister } from "@/components/shared/ServiceWorkerRegister";
import "@/styles/fonts";
import "@/styles/theme.css";
import "@/styles/game.css";

export const metadata: Metadata = {
  title: {
    default: "Payal Dongre — AI/ML & backend systems",
    template: "%s — Payal Dongre",
  },
  description:
    "The portfolio of Payal Dongre, AI/ML and backend builder. Explore her about, experience and projects, or drive a rover across Mars to visit the same work as a game.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1c110d",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
