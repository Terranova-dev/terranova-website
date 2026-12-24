"use client";

import Link from "next/link";
import Reveal from "@/components/Reveal";
import FocusPullCarousel from "@/components/ui/focus-pull-carousel";

const solutions = [
  {
    name: "Private Residences",
    text: "Floors that anchor a home — quiet, tactile and made to live with for decades.",
    image: "/assets/Instagram.jpg",
    badge: "Private Residences"
  },
  {
    name: "Hospitality",
    text: "Hardwearing, photogenic surfaces for hotels, spas and restaurants that never stop moving.",
    image: "/assets/hospitability-terranova.jpg",
    badge: "Hotels & Retreats"
  },
  {
    name: "Workplace & Commercial",
    text: "Seamless, durable floors engineered for footfall, acoustics and a considered first impression.",
    image: "/assets/workplace-terranova.jpg",
    badge: "Workplace"
  },
  {
    name: "Retail & Galleries",
    text: "Distinctive floors that frame the product and define a flagship’s sense of place.",
    image: "/assets/retail-terranova.jpg",
    badge: "Retail & Culture"
  },
];

export default function Solutions() {
  return (
    <section className="section solutions solutions--carousel">
      <div className="container">
        <div className="solutions__intro">
          <Reveal className="solutions__heading">
            <span className="eyebrow eyebrow--mark">Solutions by space</span>
            <h2 className="section-head__title">Floors for every brief</h2>
          </Reveal>
          <Reveal className="solutions__aside" delay={100}>
            <p>Distinct spaces. Demanding needs. Our floors bring lasting performance to places that matter.</p>
            <Link className="solutions__explore" href="">
              Explore all spaces <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>

        <FocusPullCarousel
          className="solutions__carousel"
          slides={solutions.map((solution) => ({
            title: solution.name,
            caption: solution.text,
            badge: solution.badge,
            image: solution.image,
            imageSize:
              solution.name === "Hospitality" ? "90% auto" : undefined,
          }))}
          cardWidth="min(46vw, 640px)"
          aspect="16 / 10"
          blur={5}
          autoplay={5000}
          ariaLabel="Solutions by space"
        />
      </div>
    </section>
  );
}
