import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import AppLayoutWrapper from "@/components/AppLayoutWrapper";
import { Suspense } from "react";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LIGHTNING CHESS | Projekt zespolowy",
  description: "0_0",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className={`${jakarta.className} ${jakarta.variable} ${jetbrainsMono.variable} antialiased bg-main-darkest text-main-white min-h-screen`}>
        <Providers>
          <Suspense fallback={<div className="h-screen bg-main-darkest" />}>
            <AppLayoutWrapper>{children}</AppLayoutWrapper>
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
