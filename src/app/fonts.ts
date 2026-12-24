import localFont from "next/font/local";

export const hostGrotesk = localFont({
  src: "./fonts/HostGrotesk-VariableFont_wght.ttf",
  weight: "300 800",
  style: "normal",
  variable: "--font-host-grotesk",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export const hostGroteskItalic = localFont({
  src: "./fonts/HostGrotesk-Italic-VariableFont_wght.ttf",
  weight: "300 800",
  style: "italic",
  display: "swap",
  preload: false,
  fallback: ["Arial", "sans-serif"],
});
