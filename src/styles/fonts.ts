import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";

export const satoshi = localFont({
  src: "./Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "swap",
  style: "normal",
});

export const inter = localFont({
  // Same variable Inter build (latin subset) that dub.co serves, so text metrics match exactly.
  src: "./Inter-Variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const geistMono = GeistMono;

export const rowan = localFont({
  src: [
    { path: "./Rowan-Light.woff2", weight: "300", style: "normal" },
    { path: "./Rowan-Regular.woff2", weight: "400", style: "normal" },
  ],
  variable: "--font-rowan",
  display: "swap",
});
