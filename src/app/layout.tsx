import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Bebas_Neue, Geist } from "next/font/google";
import { APP_NAME, COLORS, TAGLINE } from "@/config/brand";
import { StoreGate } from "@/components/StoreGate";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const bebas = Bebas_Neue({ variable: "--font-bebas", weight: "400", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: TAGLINE,
};

export const viewport: Viewport = { themeColor: COLORS.primary };

const brandVars = {
  "--color-brand": COLORS.primary,
  "--color-steel": COLORS.steel,
  "--color-cream": COLORS.background,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${bebas.variable} h-full antialiased`}>
      <body className="paper min-h-full flex flex-col font-sans" style={brandVars}>
        <StoreGate>{children}</StoreGate>
      </body>
    </html>
  );
}
