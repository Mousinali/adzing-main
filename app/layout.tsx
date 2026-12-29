import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import MagneticButtons from "@/components/MagneticButtons";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ADS Zing — Known at first sight",
  description: "Branding, film, motion and digital campaigns for brands that refuse to blend in.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} antialiased`}>
      {/* Extensions (e.g. ColorZilla) add attributes to <body> before React hydrates */}
      <body className="font-sans" suppressHydrationWarning>
        {children}
        <MagneticButtons />
      </body>
    </html>
  );
}
