import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ShadeTileGrid from "@/components/ShadeTileGrid";
import { getProductShades, shades } from "@/data/shades";

export const metadata: Metadata = {
  title: "Shade Samples — Terranova",
  description:
    "Browse Terranova's complete palette of hand-finished surface shades.",
};

const productFamilies = ["Microconcrete", "Terrazzo"] as const;

type ShadesPageProps = {
  searchParams: Promise<{
    family?: string | string[];
  }>;
};

export default async function ShadesPage({
  searchParams,
}: ShadesPageProps) {
  const params = await searchParams;
  const requestedFamily = Array.isArray(params.family)
    ? params.family[0]
    : params.family;
  const family = productFamilies.find(
    (productFamily) => productFamily === requestedFamily,
  );
  const pageShades = family ? getProductShades(family) : shades;

  return (
    <>
      <Header />
      <main>
        <section className="shade-library-page" aria-labelledby="shade-library-title">
          <div className="container">
            <header className="shade-library-page__header">
              <span className="eyebrow eyebrow--mark">Shade samples</span>
              <h1 id="shade-library-title" className="shade-library-page__title">
                {family ? `${family} shades` : "All shades"}
              </h1>
              <p>
                Explore the palette and open any tile to view its shade details.
              </p>
            </header>
            <ShadeTileGrid shades={pageShades} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
