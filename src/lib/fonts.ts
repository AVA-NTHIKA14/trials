import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";

export const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

/** Real CSS font-family strings handed to the 2D canvas painter. */
export const fontFamilies = {
  serif: serif.style.fontFamily,
  sans: sans.style.fontFamily,
  mono: mono.style.fontFamily,
};
