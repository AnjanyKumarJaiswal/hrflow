import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HRFlow — Visual Workflow Designer",
  description: "Design, configure and simulate HR workflows visually. Build onboarding, leave approval, and document verification workflows with a premium drag-and-drop canvas.",
  keywords: ["HR", "workflow", "designer", "automation", "onboarding"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/Manrope-Medium.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
