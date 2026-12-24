"use client";

import * as React from "react";

export type FocusPullSlide = {
  image: string;
  imageSize?: string;
  title: string;
  caption?: string;
  badge?: string;
  alt?: string;
};

type FocusPullCarouselProps = {
  slides: FocusPullSlide[];
  cardWidth?: string;
  aspect?: string;
  blur?: number;
  autoplay?: number;
  className?: string;
  ariaLabel?: string;
};

export function wrapIndex(index: number, length: number) {
  return length ? ((index % length) + length) % length : 0;
}

export default function FocusPullCarousel({
  slides,
  cardWidth = "min(58vw, 760px)",
  aspect = "16 / 10",
  blur = 7,
  autoplay = 5000,
  className,
  ariaLabel = "Image carousel",
}: FocusPullCarouselProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const cardsRef = React.useRef<(HTMLElement | null)[]>([]);
  const activeRef = React.useRef(0);
  const lastInteraction = React.useRef(0);
  const [active, setActive] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const dragRef = React.useRef<{ x: number; left: number } | null>(null);

  const scrollToIndex = React.useCallback((index: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    const card = cardsRef.current[index];
    if (!track || !card) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2,
      behavior: reduceMotion ? "auto" : behavior,
    });
  }, []);

  const paint = React.useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let nearest = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    cardsRef.current.forEach((card, index) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = (cardCenter - center) / (card.offsetWidth || 1);
      const absoluteDistance = Math.abs(distance);
      if (absoluteDistance < nearestDistance) {
        nearest = index;
        nearestDistance = absoluteDistance;
      }
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pull = Math.min(absoluteDistance, 1.5);
      card.style.transform = `scale(${1 - 0.12 * Math.min(pull, 1)})`;
      card.style.filter = reduceMotion || blur === 0
        ? "none"
        : `blur(${Math.min(pull, 1.5) * blur}px) saturate(${1 - 0.38 * Math.min(pull, 1)})`;
      card.style.opacity = `${1 - 0.48 * Math.min(pull, 1)}`;
    });

    if (nearest !== activeRef.current) {
      activeRef.current = nearest;
      setActive(nearest);
    }
  }, [blur]);

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    };
    const resizeObserver = new ResizeObserver(onScroll);
    track.addEventListener("scroll", onScroll, { passive: true });
    resizeObserver.observe(track);
    paint();
    return () => {
      track.removeEventListener("scroll", onScroll);
      resizeObserver.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [paint, slides.length]);

  React.useEffect(() => {
    if (!autoplay || slides.length < 2) return;
    const interval = window.setInterval(() => {
      if (document.hidden || performance.now() - lastInteraction.current < autoplay) return;
      const next = wrapIndex(activeRef.current + 1, slides.length);
      scrollToIndex(next);
    }, autoplay);
    return () => window.clearInterval(interval);
  }, [autoplay, scrollToIndex, slides.length]);

  const step = (direction: number) => {
    lastInteraction.current = performance.now();
    scrollToIndex(wrapIndex(activeRef.current + direction, slides.length));
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    lastInteraction.current = performance.now();
    dragRef.current = { x: event.clientX, left: trackRef.current?.scrollLeft ?? 0 };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track) return;
    const distance = event.clientX - drag.x;
    if (Math.abs(distance) > 4) {
      setDragging(true);
      track.setPointerCapture(event.pointerId);
    }
    if (Math.abs(distance) > 4) track.scrollLeft = drag.left - distance;
  };

  const finishDrag = () => {
    dragRef.current = null;
    setDragging(false);
    lastInteraction.current = performance.now();
    scrollToIndex(activeRef.current);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") step(-1);
    else if (event.key === "ArrowRight") step(1);
    else return;
    event.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      className={["focus-pull", className].filter(Boolean).join(" ")}
      style={{
        "--focus-card-width": cardWidth,
        "--focus-card-aspect": aspect,
      } as React.CSSProperties}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div
        ref={trackRef}
        className="focus-pull__track"
        data-dragging={dragging}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        {slides.map((slide, index) => (
          <button
            ref={(node) => { cardsRef.current[index] = node; }}
            className="focus-pull__card"
            type="button"
            key={slide.title}
            tabIndex={-1}
            aria-label={`Show ${slide.title}`}
            aria-current={index === active ? "true" : undefined}
            data-image-zoom={slide.imageSize ? "true" : undefined}
            style={{
              "--focus-image": `url("${slide.image}")`,
            } as React.CSSProperties}
            onClick={() => {
              lastInteraction.current = performance.now();
              scrollToIndex(index);
            }}
          >
            <span
              className="focus-pull__image"
              style={{
                backgroundImage: `url("${slide.image}")`,
                backgroundSize: slide.imageSize ?? "cover",
              }}
              role="img"
              aria-label={slide.alt ?? slide.title}
            />
          </button>
        ))}
      </div>

      <div className="focus-pull__footer" aria-label="Carousel controls">
        <div className="focus-pull__caption" aria-live="polite">
          <h3>{slides[active]?.title}</h3>
          {slides[active]?.caption && <p>{slides[active].caption}</p>}
        </div>
        <div className="focus-pull__count" aria-hidden="true">
          {String(active + 1).padStart(2, "0")} <i /> {String(slides.length).padStart(2, "0")}
        </div>
        <div className="focus-pull__controls">
          <button type="button" onClick={() => step(-1)} aria-label="Previous solution">←</button>
          <button type="button" onClick={() => step(1)} aria-label="Next solution">→</button>
        </div>
      </div>

      <div
        className="focus-pull__progress"
        role="progressbar"
        aria-label="Carousel progress"
        aria-valuemin={1}
        aria-valuemax={slides.length}
        aria-valuenow={active + 1}
        aria-valuetext={`Slide ${active + 1} of ${slides.length}`}
      >
        <span style={{ width: `${((active + 1) / slides.length) * 100}%` }} />
      </div>

      <span className="sr-only" aria-live="polite">
        Slide {active + 1} of {slides.length}: {slides[active]?.title}
      </span>
    </div>
  );
}
