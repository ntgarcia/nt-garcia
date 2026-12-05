import type { Metadata } from "next";
import { Barlow } from "next/font/google";
import "./globals.css";
import AnimatedLayout from "./components/AnimatedLayout";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: "Nathan Garcia",
  description: "Portfolio Website",
  openGraph: {
    title: "Nathan Garcia",
    description: "Portfolio Website",
    url: "https://www.ntns.me/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nathan Garcia",
    description: "Portfolio Website",
  },
  metadataBase: new URL("https://www.ntns.me"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${barlow.variable} antialiased`}>
        <AnimatedLayout>{children}</AnimatedLayout>
      </body>
    </html>
  );
}
