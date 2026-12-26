import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";
import localFont from "next/font/local";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getSiteUrl } from "@/lib/supabase/env";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ronzino = localFont({
  variable: "--font-ronzino",
  display: "swap",
  src: [
    {
      path: "../fonts/Ronzino-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Ronzino-Oblique.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../fonts/Ronzino-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/Ronzino-MediumOblique.woff2",
      weight: "500",
      style: "italic",
    },
    {
      path: "../fonts/Ronzino-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../fonts/Ronzino-BoldOblique.woff2",
      weight: "700",
      style: "italic",
    },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Pikly — Modern Fashion Essentials",
    template: "%s | Pikly",
  },
  description:
    "Minimal, everyday fashion essentials crafted for Bangladesh. Shop Men's, Women's, and Children's collections in BDT.",
  openGraph: {
    type: "website",
    siteName: "Pikly",
    title: "Pikly — Modern Fashion Essentials",
    description:
      "Minimal, everyday fashion essentials crafted for Bangladesh in BDT (৳).",
    images: [
      {
        url: "/images/editorial/hero-main.jpg",
        width: 1200,
        height: 630,
        alt: "Pikly Modern Fashion Essentials",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pikly — Modern Fashion Essentials",
    description:
      "Minimal, everyday fashion essentials crafted for Bangladesh in BDT (৳).",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${ronzino.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <TooltipProvider>
          {children}
          <Toaster position="top-right" />
        </TooltipProvider>
      </body>
    </html>
  );
}
