import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hermes for Teams / TeamOS",
  description: "Voice-first employee intelligence layer for readiness, content, and Player Cards.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Script
          src="https://unpkg.com/@elevenlabs/convai-widget-embed"
          strategy="afterInteractive"
          type="text/javascript"
        />
      </body>
    </html>
  );
}
