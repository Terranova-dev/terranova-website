"use client";

import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

const collections = [
  {
    id: "microconcrete",
    index: "01",
    accent: "#b9ad98",
    name: "Microconcrete",
    subtitle: "Floors & walls",
    label: "Seamless, finished by hand",
    image: "/assets/micro.jpg",
    thumbnail: "/assets/micro.jpg",
    description:
      "Applied coat by coat over a prepared surface, microconcrete is finished on site in your chosen colour, texture and sheen. Once sealed, it is water-resistant and hard-wearing across floors, walls, stairs and wet rooms.",
    finishes: ["Natural", "Satin", "Glassy", "Textured", "Custom colour"],
    bestFor: ["Floors", "Walls", "Bathrooms", "Commercial"],
  },
  {
    id: "rrs-hard",
    index: "02",
    accent: "#a99b83",
    name: "Rock",
    subtitle: "Waterproof plaster",
    label: "Waterproof & breathable",
    image: "/assets/rock.jpg",
    description:
      "A dry plaster mixture made from natural materials, designed to form a waterproof membrane while remaining breathable. Its refined mineral finish can be site-finished in your chosen colour and texture.",
    finishes: ["Waterproof", "Breathable", "Custom colour", "Custom texture"],
    bestFor: ["Cellars", "Bathrooms", "Wet areas", "Above-ground surfaces"],
  },
  {
    id: "rrs-hydrobloc",
    index: "03",
    accent: "#b89a64",
    name: "Hydroblock",
    subtitle: "Breathable plaster",
    label: "European technology",
    image: "/assets/hydroblock.jpg",
    description:
      "Mixed into conventional cement-and-sand plaster on site, Hydroblock helps create rain-resistant, breathable surfaces. The amount is tailored to the application, from exposed exterior walls to bathrooms and roof decks.",
    finishes: ["Rain-resistant", "Breathable", "Site-mixed", "Low-waste"],
    bestFor: ["Exterior walls", "Bathrooms", "Roof decks", "Damp areas"],
  },
  {
    id: "terrazzo",
    index: "04",
    accent: "#a89065",
    name: "Terrazzo",
    subtitle: "Composed surfaces",
    label: "Italian aggregates",
    image: "/assets/terrazo.jpg",
    thumbnail: "/assets/shade-terrazzo.jpg",
    description:
      "Italian aggregates are composed with your chosen colour and texture to create a distinctive mineral surface. Aggregate, scale and finish are considered for your project, then finished on site for a seamless result.",
    finishes: ["Italian aggregates", "Custom colour", "Custom texture", "Seamless"],
    bestFor: ["Floors", "Walls", "Stairs", "Retail"],
  },
];

type Direction = 1 | -1;
type DetailsTab = "overview" | "finishes";
type Collection = (typeof collections)[number];

const ARC_REST = [[50, 98], [46, 124], [60, 126], [40, 100]] as const;
const ARC_SWEEP = [38, 146] as const;

function arcRest(index: number) {
  return ARC_REST[((index % ARC_REST.length) + ARC_REST.length) % ARC_REST.length];
}

function arcPath(
  a0: number,
  a1: number,
  cx: number,
  cy: number,
  radius: number,
  width: number,
  steps = 48,
) {
  const outer: string[] = [];
  const inner: string[] = [];

  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const angle = ((a0 + (a1 - a0) * t) * Math.PI) / 180;
    const halfWidth = (width / 2) * Math.pow(Math.sin(Math.PI * t), 0.45);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    outer.push(
      `${(cx + cos * (radius + halfWidth)).toFixed(1)} ${(cy + sin * (radius + halfWidth)).toFixed(1)}`,
    );
    inner.push(
      `${(cx + cos * (radius - halfWidth)).toFixed(1)} ${(cy + sin * (radius - halfWidth)).toFixed(1)}`,
    );
  }

  return `M${outer.join("L")}L${inner.reverse().join("L")}Z`;
}

function CollectionImage({
  item,
  direction,
  transitioning,
  exiting = false,
  onAnimationComplete,
}: {
  item: Collection;
  direction: Direction;
  transitioning: boolean;
  exiting?: boolean;
  onAnimationComplete?: () => void;
}) {
  const orbitRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const orbit = orbitRef.current;
    if (!orbit) return;

    if (!transitioning) {
      gsap.set(orbit, { autoAlpha: 1, rotation: 0, scale: 1 });
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(orbit, {
        autoAlpha: exiting ? 0 : 1,
        rotation: 0,
        scale: 1,
      });
      if (!exiting) onAnimationComplete?.();
      return;
    }

    const timeline = gsap.timeline({
      onComplete: () => {
        if (!exiting) onAnimationComplete?.();
      },
    });

    if (exiting) {
      timeline.to(orbit, {
        autoAlpha: 0,
        rotation: 50 * direction,
        scale: 0.98,
        duration: 0.62,
        ease: "power2.in",
      });
    } else {
      timeline.fromTo(
        orbit,
        {
          autoAlpha: 0,
          rotation: -50 * direction,
          scale: 0.96,
        },
        {
          autoAlpha: 1,
          rotation: 0,
          scale: 1,
          duration: 1.15,
          delay: 0.12,
          ease: "power2.inOut",
          transformOrigin: "69% -217%",
        },
      );
    }

    return () => {
      timeline.kill();
    };
  }, [direction, exiting, item.id, onAnimationComplete, transitioning]);

  return (
    <div
      ref={orbitRef}
      className={`collections-carousel__image-orbit${exiting ? " collections-carousel__image-orbit--outgoing" : ""}`}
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
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const ribbonAngles = useRef({ a0: 50, a1: 98 });
  const ribbonIndex = useRef(-1);
  const ribbonTimeline = useRef<gsap.core.Timeline | null>(null);
  const collection = collections[index];
  const finishImageTransition = useCallback(() => {
    setPreviousIndex(null);
  }, []);

  useLayoutEffect(() => {
    const path = ribbonRef.current;
    if (!path) return;

    const rest = arcRest(index);
    const drawArc = () => {
      path.setAttribute(
        "d",
        arcPath(
          ribbonAngles.current.a0,
          ribbonAngles.current.a1,
          299,
          -450,
          650,
          118,
        ),
      );
    };

    ribbonTimeline.current?.kill();
    ribbonTimeline.current = null;

    if (
      ribbonIndex.current === -1 ||
      ribbonIndex.current === index ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      ribbonAngles.current = { a0: rest[0], a1: rest[1] };
      drawArc();
      gsap.set(path, { fill: collection.accent });
      ribbonIndex.current = index;
      return;
    }

    const timeline = gsap.timeline();
    ribbonTimeline.current = timeline;
    timeline
      .to(
        ribbonAngles.current,
        {
          a0: ARC_SWEEP[0],
          a1: ARC_SWEEP[1],
          duration: 0.6,
          ease: "power2.inOut",
          onUpdate: drawArc,
        },
        0,
      )
      .to(
        ribbonAngles.current,
        {
          a0: rest[0],
          a1: rest[1],
          duration: 0.85,
          ease: "power3.out",
          onUpdate: drawArc,
        },
        0.6,
      )
      .to(
        path,
        { fill: collection.accent, duration: 1.1, ease: "power1.inOut" },
        0.1,
      );
    ribbonIndex.current = index;

    return () => {
      timeline.kill();
      if (ribbonTimeline.current === timeline) ribbonTimeline.current = null;
    };
  }, [collection.accent, index]);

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
        setPreviousIndex(index);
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

  const select = useCallback((next: number, movement?: Direction) => {
    const nextIndex = (next + collections.length) % collections.length;
    if (nextIndex === index) return;

    const forward = (nextIndex - index + collections.length) % collections.length;
    const backward = collections.length - forward;
    setDirection(movement ?? (forward <= backward ? 1 : -1));
    setPreviousIndex(index);
    setTransitionId((id) => id + 1);
    setIndex(nextIndex);
    setTab("overview");
  }, [index]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.closest("input, textarea, select, [role='textbox']")))
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        select(index + 1, 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        select(index - 1, -1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [index, select]);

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
          viewBox="-280 -100 1240 620"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            ref={ribbonRef}
            d={arcPath(50, 98, 299, -450, 650, 118)}
            fill={collections[0].accent}
            style={{ opacity: 0.34 }}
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
          {previousIndex !== null ? (
            <CollectionImage
              key={`${collections[previousIndex].id}-outgoing-${transitionId}`}
              item={collections[previousIndex]}
              direction={direction}
              transitioning
              exiting
            />
          ) : null}
          <CollectionImage
            key={`${collection.id}-incoming-${transitionId}`}
            item={collection}
            direction={direction}
            transitioning={transitionId > 0}
            onAnimationComplete={finishImageTransition}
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
            <div
              className="collections-carousel__badge"
              aria-label={`Collection ${collection.index}`}
              style={{ background: collection.accent }}
            >
              {collection.index}
            </div>
            <h4>{collection.name}</h4>
            <p className="collections-carousel__card-label">{collection.label}</p>
            <p className="collections-carousel__card-copy">
              {tab === "overview"
                ? "Considered materials, composed and finished for your space."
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
              <Image
                src={item.thumbnail ?? item.image}
                alt=""
                width={56}
                height={56}
                sizes="56px"
              />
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
