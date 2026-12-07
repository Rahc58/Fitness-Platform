import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/themeContext";
import FloatingAssistantButton from "@/components/layout/FloatingAssistantButton";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#f8fafc",
};

export const metadata: Metadata = {
  title: "AURA.FIT — AI Fitness Tracker & 3D Virtual Coach",
  description:
    "Next-generation biometric workout tracker with real-time pose guidance.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AURA.FIT",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="overflow-x-hidden" data-theme="light">
      <body className={`${inter.className} overflow-x-hidden`}>
        <ThemeProvider>
          {children}
          <FloatingAssistantButton />
        </ThemeProvider>
      </body>
    </html>
  );
}