import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { AppShell } from "@/components/AppShell";
import { StoreProvider } from "@/components/StoreProvider";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Meyora Bags | Curated Handcrafted & Designer Handbags",
    template: "%s | Meyora Bags",
  },
  description:
    "Meyora Bags offers handcrafted embroidered bags, structured totes, everyday slings, and festive clutches finished with champagne gold hardware. Pan-India delivery.",
  openGraph: {
    title: "Meyora Bags | Curated Handcrafted & Designer Handbags",
    description:
      "Handcrafted embroidered bags, totes, and slings from Meerut Atelier. Prepaid & COD delivery across India.",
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
      className={`${cormorant.variable} ${jost.variable}`}
    >
      <body className="min-h-screen bg-ivory text-ink font-sans antialiased">
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
