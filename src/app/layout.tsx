import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Anant Ayurveda | Traditional Personal Care",
  description:
    "Explore products inspired by traditional Ayurvedic practices and made for everyday personal care.",
  keywords: [
    "Ayurveda",
    "Ayurvedic products",
    "Ayurvedic personal care",
    "Aloe Vera Gel",
    "Hair care",
    "Anant Ayurveda",
    "Bhavnagar",
  ],
  authors: [{ name: "Anant Ayurveda" }],
  openGraph: {
    title: "Anant Ayurveda | Traditional Personal Care",
    description:
      "Explore products inspired by traditional Ayurvedic practices and made for everyday personal care.",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#0C0C0C] text-white antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
