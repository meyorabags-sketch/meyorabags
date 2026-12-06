import type { Metadata } from "next";
import { DM_Sans, Montserrat } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { StoreProvider } from "@/components/StoreProvider";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Meyora Bags | Curated Designer & Everyday Handbags",
    template: "%s | Meyora Bags",
  },
  description:
    "Shop curated handbags, embroidered clutches, structured totes, and everyday slings at Meyora Bags India. Pan-India delivery with Cash on Delivery.",
  openGraph: {
    title: "Meyora Bags | Curated Designer & Everyday Handbags",
    description:
      "Stylish, versatile handbags curated in Meerut for work, celebrations, and everyday fashion. Prepaid & COD across India.",
    type: "website",
    siteName: "Meyora Bags",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${dmSans.variable} ${montserrat.variable}`}
    >
      <body className="min-h-screen bg-ivory text-ink font-sans antialiased">
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
