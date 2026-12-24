import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import "@/app/globals.css";
import { hostGrotesk } from "@/app/fonts";
import { NotFoundScreen } from "@/components/not-found-screen";
import { defaultLocale, localeMap } from "@/i18n/config";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function GlobalNotFound() {
  return (
    <html lang={localeMap[defaultLocale]} className={hostGrotesk.variable}>
      <body className="flex min-h-dvh flex-col">
        <NotFoundScreen withChrome />
        <Analytics />
      </body>
    </html>
  );
}
