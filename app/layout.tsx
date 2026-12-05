import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Heartbeat: a cute, personal workout tracker",
  description: "A phone-first workout checklist with plan import from ChatGPT, history and celebrations. Built by Tiff with Next.js.",
  appleWebApp: { capable: true, title: "Heartbeat: a cute, personal workout tracker", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fcf6fc",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
