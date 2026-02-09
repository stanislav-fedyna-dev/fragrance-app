import "~/styles/globals.css";

import { type Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { SessionProvider } from "next-auth/react";

import { TRPCReactProvider } from "~/trpc/react";

/**
 * Root layout metadata — Story 2.5, AC #1, #2.
 * Sets default title template, description, OG defaults, and metadataBase.
 */
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://parfum-market.ua",
  ),
  title: {
    default: "Парфум Маркет — Маркетплейс парфумерії в Україні",
    template: "%s | Парфум Маркет",
  },
  description:
    "Купуйте оригінальні парфуми, відливанти та мініатюри від перевірених продавців в Україні",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
  openGraph: {
    type: "website",
    locale: "uk_UA",
    siteName: "Парфум Маркет",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630 }],
  },
};

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" className={`${playfair.variable} ${inter.variable}`}>
      <body>
        <SessionProvider>
          <TRPCReactProvider>{children}</TRPCReactProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
