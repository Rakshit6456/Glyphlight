import { JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const title = "Glyphlight: scenes made of code and light";
const description =
  "Nine visual pieces drawn entirely in Python: a lake clock, a rainy study room, a breathing jellyfish, a music visualiser, topographic posters, a pixel-art year, a fireplace, a moon clock and a focus garden.";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, images: ["/og.jpg"], type: "website" },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
};

export const viewport = { themeColor: "#121110" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${mono.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
