import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import "@/app/globals.css";
import { hostGrotesk } from "@/app/fonts";
import { NotFoundDocument } from "@/components/not-found-screen";

// La 404 debe renderizarse con el pathname de cada petición, incluso sin JS.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function GlobalNotFound() {
  return (
    <NotFoundDocument fontClassName={hostGrotesk.variable}>
      <Analytics />
    </NotFoundDocument>
  );
}
