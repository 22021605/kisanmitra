import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "KisanMitra — AI Farming Assistant",
  description:
    "KisanMitra: a warm, practical AI farming assistant for Indian farmers — crop advice, prices, schemes, disease detection and a farmer–business marketplace.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-black/10 bg-white/70 backdrop-blur sticky top-0 z-10">
          <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl" aria-hidden>
                🌾
              </span>
              <span className="font-bold text-leaf-700 text-lg leading-none">
                KisanMitra
                <span className="block text-[11px] font-normal text-soil-700/70">
                  your farming friend
                </span>
              </span>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link
                href="/"
                className="px-3 py-1.5 rounded-full hover:bg-leaf-50 text-soil-900 font-medium"
              >
                Assistant
              </Link>
              <Link
                href="/marketplace"
                className="px-3 py-1.5 rounded-full hover:bg-leaf-50 text-soil-900 font-medium"
              >
                Marketplace
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
