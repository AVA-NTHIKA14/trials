import type { Metadata, Viewport } from "next";
import { mono, sans, serif } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://avanthika-k-s.vercel.app"),
  title: "Avanthika K S — UI/UX designer, frontend & embedded builder, Kozhikode",
  description:
    "UI/UX design, frontend engineering and embedded prototypes by Avanthika K S, a final-year B.Tech ECE undergraduate at GEC Palakkad in Kozhikode, Kerala. Six selected builds on a paper globe and eighteen projects in all.",
  openGraph: {
    title: "Avanthika K S — UI/UX designer, frontend & embedded builder",
    description:
      "I design the interface, build the frontend and wire the hardware until the idea runs. ECE undergraduate and maker from Kozhikode, Kerala.",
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
