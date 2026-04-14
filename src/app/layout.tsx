import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Providers from "@/components/Providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mixivivu.com";

export const metadata: Metadata = {
  title: {
    default: "Mixivivu - Du thuyen Ha Long",
    template: "%s | Mixivivu",
  },
  description:
    "Hon 100 tour du thuyen Ha Long sang gia tot nhat. Dat du thuyen Ha Long, Lan Ha, Cat Ba.",
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "Mixivivu",
    title: "Mixivivu - Du thuyen Ha Long",
    description:
      "Hon 100 tour du thuyen Ha Long sang gia tot nhat. Dat du thuyen Ha Long, Lan Ha, Cat Ba.",
    images: [{ url: "/images/halong.webp", width: 1200, height: 630, alt: "Mixivivu - Du thuyen Ha Long" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mixivivu - Du thuyen Ha Long",
    description:
      "Hon 100 tour du thuyen Ha Long sang gia tot nhat. Dat du thuyen Ha Long, Lan Ha, Cat Ba.",
    images: ["/images/halong.webp"],
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${geistSans.variable} antialiased`}>
      <body className="min-h-screen flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
