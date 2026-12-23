import type { Metadata, Viewport } from "next";
import { mono, sans, serif } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://avanthika-k-s.vercel.app"),
  title: "Avanthika K S — Product design, frontend & embedded, Kozhikode",
  description:
    "Product design, frontend and embedded prototypes by Avanthika K S, a final-year B.Tech ECE student at GEC Palakkad from Kozhikode, Kerala. Eighteen projects and forty-eight plates on a paper globe.",
  openGraph: {
    title: "Avanthika K S — Product design, frontend & embedded, Kozhikode",
    description:
      "Product design, frontend and embedded prototypes by Avanthika K S, from Kozhikode, Kerala.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F5F4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
