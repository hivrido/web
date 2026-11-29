import type { Metadata } from "next";
import WalkLab from "./WalkLab";

/* Ruta de trabajo: no se indexa ni entra al sitemap. */
export const metadata: Metadata = {
  title: "Lab · Animation / Walk — HIVRIDO",
  robots: { index: false, follow: false },
};

export default function WalkLabPage() {
  return <WalkLab />;
}
