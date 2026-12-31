import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit, Noto_Nastaliq_Urdu } from "next/font/google";
import { RegisterSW } from "@/components/RegisterSW";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

const urdu = Noto_Nastaliq_Urdu({
  variable: "--font-urdu",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "PocketLesson",
  description:
    "Turn handwritten lesson notes into bilingual English and Urdu micro-lessons that work offline during load-shedding.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "PocketLesson" },
};

export const viewport: Viewport = {
  themeColor: "#1f6b4a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${fraunces.variable} ${urdu.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
