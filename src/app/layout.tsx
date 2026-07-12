import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hermes for Teams / TeamOS",
  description: "Living employee intelligence for readiness, coaching, Player Cards, and founder decisions.",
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
