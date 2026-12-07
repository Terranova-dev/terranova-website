"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const collections = [
  {
    id: "microconcrete",
    index: "01",
    name: "Microconcrete",
    subtitle: "Floors & walls",
    label: "Seamless, finished by hand",
    accent: "#b9ad98",
    image: "/assets/microconcrete.jpg",
    description:
      "Applied coat by coat over a prepared surface, microconcrete is finished on site in your chosen colour, texture and sheen. Once sealed, it is water-resistant and hard-wearing across floors, walls, stairs and wet rooms.",
    finishes: ["Natural", "Satin", "Glassy", "Textured", "Custom colour"],
    bestFor: ["Floors", "Walls", "Bathrooms", "Commercial"],
  },
  {
    id: "rrs-hard",
    index: "02",
    name: "Rock",
    subtitle: "Waterproof plaster",
    label: "Waterproof & breathable",
    accent: "#a99b83",
    image: "/assets/rock.jpg",
    description:
      "A dry plaster mixture made from natural materials, designed to form a waterproof membrane while remaining breathable. Its refined mineral finish can be site-finished in your chosen colour and texture.",
    finishes: ["Waterproof", "Breathable", "Custom colour", "Custom texture"],
    bestFor: ["Cellars", "Bathrooms", "Wet areas", "Above-ground surfaces"],
  },
  {
    id: "rrs-hydrobloc",
    index: "03",
    name: "Hydroblock",
    subtitle: "Breathable plaster",
    label: "European technology",
    accent: "#b89a64",
    image: "/assets/hydroblock.jpg",
    description:
      "Mixed into conventional cement-and-sand plaster on site, Hydroblock helps create rain-resistant, breathable surfaces. The amount is tailored to the application, from exposed exterior walls to bathrooms and roof decks.",
    finishes: ["Rain-resistant", "Breathable", "Site-mixed", "Low-waste"],
    bestFor: ["Exterior walls", "Bathrooms", "Roof decks", "Damp areas"],
  },
  {
    id: "terrazzo",
    index: "04",
    name: "Terrazzo",
    subtitle: "Composed surfaces",
    label: "Italian aggregates",
    accent: "#a89065",
    image: "/assets/terrazo.jpg",
    description:
      "Italian aggregates are composed with your chosen colour and texture to create a distinctive mineral surface. Aggregate, scale and finish are considered for your project, then finished on site for a seamless result.",
    finishes: ["Italian aggregates", "Custom colour", "Custom texture", "Seamless"],
    bestFor: ["Floors", "Walls", "Stairs", "Retail"],
  },
];

type DetailsTab = "overview" | "finishes";
type Direction = 1 | -1;
type Collection = (typeof collections)[number];

function CollectionImage({
  item,
  direction,
  transitioning,
}: {
  item: Collection;
  direction: Direction;
  transitioning: boolean;
}) {
  return (
    <div
      className={[
        "collections-carousel__image-orbit",
        "collections-carousel__image-orbit--incoming",
        transitioning
          ? `collections-carousel__image-orbit--${direction === 1 ? "forward" : "backward"}`
          : "collections-carousel__image-orbit--resting",
      ].join(" ")}
    >
      <Image
        className="collections-carousel__image"
        src={item.image}
        alt={`${item.name} surface`}
        fill
        sizes="(max-width: 760px) 100vw, (max-width: 1100px) 45vw, 32vw"
        unoptimized
        loading="eager"
      />
      <span className="collections-carousel__image-index" aria-hidden="true">
        {item.index}
      </span>
    </div>
  );
}

export default function CollectionsCarousel() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>(1);
  const [transitionId, setTransitionId] = useState(0);
  const [tab, setTab] = useState<DetailsTab>("overview");
  const [autoplayPaused, setAutoplayPaused] = useState(false);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const collection = collections[index];

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    const syncAutoplay = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;

      if (
        !mobile.matches ||
        reducedMotion.matches ||
        autoplayPaused ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      timer = window.setInterval(() => {
        setDirection(1);
        setTransitionId((current) => current + 1);
        setIndex((current) => (current + 1) % collections.length);
        setTab("overview");
      }, 5000);
    };

    mobile.addEventListener("change", syncAutoplay);
    reducedMotion.addEventListener("change", syncAutoplay);
    document.addEventListener("visibilitychange", syncAutoplay);
    syncAutoplay();

    return () => {
      if (timer !== undefined) window.clearInterval(timer);
      mobile.removeEventListener("change", syncAutoplay);
      reducedMotion.removeEventListener("change", syncAutoplay);
      document.removeEventListener("visibilitychange", syncAutoplay);
    };
  }, [index, autoplayPaused]);

  const select = (next: number, movement?: Direction) => {
    const nextIndex = (next + collections.length) % collections.length;
    if (nextIndex === index) return;

    const forward = (nextIndex - index + collections.length) % collections.length;
    const backward = collections.length - forward;
    setDirection(movement ?? (forward <= backward ? 1 : -1));
    setTransitionId((id) => id + 1);
    setIndex(nextIndex);
    setTab("overview");
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      select(index + 1, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      select(index - 1, -1);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      const movement = deltaX < 0 ? 1 : -1;
      select(index + movement, movement);
    }
  };

  return (
    <div
      className="collections-carousel"
      data-direction={direction === 1 ? "forward" : "backward"}
      role="region"
      aria-label="Terranova collections"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => {
        pointerStart.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        pointerStart.current = null;
      }}
    >
      <div className="collections-carousel__preload" aria-hidden="true">
        {collections.map((item) => (
          <Image
            key={item.id}
            src={item.image}
            alt=""
            width={1}
            height={1}
            unoptimized
            loading="eager"
          />
        ))}
      </div>
      <div className="collections-carousel__stage" aria-live="polite">
        <svg
          className="collections-carousel__ribbon"
          viewBox="0 0 1000 500"
          preserveAspectRatio="none"
          aria-hidden="true"
          key={`${collection.id}-ribbon-${transitionId}`}
        >
          <path
            d="M-80 155 C 150 365 400 400 665 235 C 815 142 945 -10 1030 24 C 1015 200 885 305 700 390 C 415 520 100 400 -80 155 Z"
            fill={collection.accent}
          />
        </svg>
        <div className="collections-carousel__mobile-pager" role="group" aria-label="Choose a collection">
          {collections.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.name}`}
              aria-current={itemIndex === index ? "true" : undefined}
              onClick={() => select(itemIndex)}
            >
              <span />
            </button>
          ))}
          <button
            type="button"
            className="collections-carousel__autoplay"
            aria-label={autoplayPaused ? "Resume automatic slide show" : "Pause automatic slide show"}
            aria-pressed={autoplayPaused}
            onClick={() => setAutoplayPaused((paused) => !paused)}
          >
            <span aria-hidden="true">{autoplayPaused ? "▶" : "Ⅱ"}</span>
          </button>
        </div>
        <div className="collections-carousel__image-wrap">
          <CollectionImage
            key={`${collection.id}-incoming-${transitionId}`}
            item={collection}
            direction={direction}
            transitioning={transitionId > 0}
          />
        </div>

        <div className="collections-carousel__intro" key={`${collection.id}-intro`}>
          <span className="eyebrow collections-carousel__eyebrow">
            {collection.label}
          </span>
          <h3 className="collections-carousel__title">
            <span>{collection.name}</span>
            <em>{collection.subtitle}</em>
          </h3>
          <p className="collections-carousel__description">
            {collection.description}
          </p>
          <div className="collections-carousel__actions">
            <Link
              className="collections-carousel__action"
              href={`/products#${collection.id}`}
            >
              Explore collection <span aria-hidden="true">↗</span>
            </Link>
            <Link
              className="collections-carousel__action collections-carousel__action--quiet"
              href="/contact"
            >
              Request samples
            </Link>
          </div>
        </div>

        <aside
          key={`${collection.id}-card`}
          className="collections-carousel__card"
          aria-label="Collection details"
        >
          <div className="collections-carousel__tabs" role="tablist" aria-label="Collection details">
            <button
              type="button"
              role="tab"
              id="collection-overview-tab"
              aria-controls="collection-details-panel"
              aria-selected={tab === "overview"}
              className="collections-carousel__tab"
              onClick={() => setTab("overview")}
            >
              Overview
            </button>
            <button
              type="button"
              role="tab"
              id="collection-finishes-tab"
              aria-controls="collection-details-panel"
              aria-selected={tab === "finishes"}
              className="collections-carousel__tab"
              onClick={() => setTab("finishes")}
            >
              Finishes
            </button>
          </div>

          <div
            className="collections-carousel__card-body"
            id="collection-details-panel"
            role="tabpanel"
            aria-labelledby={`collection-${tab}-tab`}
          >
            <div className="collections-carousel__badge" aria-label={`Collection ${collection.index}`}>
              {collection.index}
            </div>
            <h4>{collection.name}</h4>
            <p className="collections-carousel__card-label">{collection.label}</p>
            <p className="collections-carousel__card-copy">
              {tab === "overview"
                ? `Considered materials, composed and finished for your space.`
                : "Made to suit your space, light and project requirements."}
            </p>
            <ul className="collections-carousel__chips">
              {(tab === "overview" ? collection.bestFor : collection.finishes).map(
                (detail) => (
                  <li key={detail}>{detail}</li>
                ),
              )}
            </ul>
          </div>
        </aside>
      </div>

      <div className="collections-carousel__controls">
        <button
          type="button"
          className="collections-carousel__arrow"
          aria-label="Previous collection"
          onClick={() => select(index - 1, -1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <div className="collections-carousel__thumbnails" role="group" aria-label="Choose a collection">
          {collections.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={itemIndex === index}
              aria-label={`${item.index}: ${item.name}`}
              className="collections-carousel__thumbnail"
              onClick={() => select(itemIndex)}
            >
              <Image src={item.image} alt="" width={56} height={56} sizes="56px" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="collections-carousel__arrow"
          aria-label="Next collection"
          onClick={() => select(index + 1, 1)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
      <p className="collections-carousel__announcement" aria-live="polite">
        Collection {index + 1} of {collections.length}: {collection.name}
      </p>
    </div>
  );
}
