import Link from "next/link";
import Reveal from "@/components/Reveal";
import CollectionsCarousel from "@/components/ui/collections-orbit-carousel";

export default function Collections() {
  return (
    <section className="section products" id="collections">
      <div className="container">
        <Reveal className="section-head section-head--row">
          <div>
            <span className="eyebrow eyebrow--mark">The Collections</span>
            <h2 className="section-head__title">
              Four surfaces, infinitely composed
            </h2>
          </div>
          <Link className="link-underline" href="/products">
            All collections
          </Link>
        </Reveal>
        <CollectionsCarousel />
      </div>
    </section>
  );
}
