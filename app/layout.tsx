import type { Metadata } from "next";
import "./globals.css";
import GateShortcut from "@/components/GateShortcut";

export const metadata: Metadata = {
  title: {
    default: "Limitless Industry",
    template: "%s — Limitless Industry",
  },
  description: "Power in Motion. Endless Elevation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GateShortcut />
        {children}
      </body>
    </html>
  );
}
