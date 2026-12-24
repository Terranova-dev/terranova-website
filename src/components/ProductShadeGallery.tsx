"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { shades, type Shade } from "@/data/shades";
import { ShadePreview } from "@/components/ShadePreview";
import { ShadeCard } from "@/components/ShadeCard";

type ProductShadeGalleryProps = {
  family: Shade["family"];
};

const excludedMicroconcreteCodes = new Set([
  "TN-01",
  "TN-08",
  "TN-09",
  "TN-10",
]);

export default function ProductShadeGallery({
  family,
}: ProductShadeGalleryProps) {
  const galleryShades = useMemo(
    () => {
      if (family === "Microconcrete") {
        return shades.filter(
          (shade) =>
            shade.family !== "Terrazzo" &&
            !excludedMicroconcreteCodes.has(shade.code),
        );
      }

      if (family === "Terrazzo") {
        return shades.filter((shade) => shade.family === "Terrazzo");
      }

      return shades;
    },
    [family],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startOffsetX: number;
    moved: boolean;
  } | null>(null);
  const suppressClickUntilRef = useRef(0);

  const registerCard = useCallback(
    (id: string, element: HTMLButtonElement | null) => {
      if (element) cardRefs.current.set(id, element);
      else cardRefs.current.delete(id);
    },
    [],
  );

  const openPreview = useCallback((shade: Shade) => {
    if (performance.now() < suppressClickUntilRef.current) return;
    setSelectedId(shade.id);
    setPreviewIndex(galleryShades.findIndex((item) => item.id === shade.id));
  }, [galleryShades]);

  const closePreview = useCallback(() => {
    const current =
      previewIndex === null ? undefined : galleryShades[previewIndex];
    setPreviewIndex(null);
    if (current) cardRefs.current.get(current.id)?.focus();
  }, [galleryShades, previewIndex]);

  const stepPreview = useCallback((direction: number) => {
    setPreviewIndex((current) =>
      current === null
        ? current
        : (current + direction + galleryShades.length) % galleryShades.length,
    );
  }, [galleryShades]);

  const previewShade =
    previewIndex === null ? undefined : galleryShades[previewIndex];

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || !trackRef.current) return;

    const track = trackRef.current;
    const transform = window.getComputedStyle(track).transform;
    const startOffsetX =
      transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m41;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startOffsetX,
      moved: false,
    };
    track.style.transform = `translateX(${startOffsetX}px)`;

    if (event.target instanceof Element) {
      const card = event.target.closest(".shade-card");
      if (card instanceof HTMLButtonElement) {
        card.setPointerCapture(event.pointerId);
      }
    }

    setIsDragging(true);
    setIsPaused(true);
  };

  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !track) return;

    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 4) drag.moved = true;
    track.style.transform = `translateX(${drag.startOffsetX + delta}px)`;
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.moved) {
      suppressClickUntilRef.current = performance.now() + 200;
    }

    if (track) {
      const cycleWidth = track.scrollWidth / 2;
      if (cycleWidth > 0) {
        const offsetX =
          drag.startOffsetX + event.clientX - drag.startX;
        let cycleOffset = offsetX % cycleWidth;
        if (cycleOffset > 0) cycleOffset -= cycleWidth;
        track.style.animationDelay = `${(cycleOffset / cycleWidth) * 54}s`;
      }
      track.style.removeProperty("transform");
    }

    dragRef.current = null;
    setIsDragging(false);
    setIsPaused(
      event.currentTarget.matches(":hover") ||
        event.currentTarget.contains(document.activeElement),
    );
  };

  return (
    <>
      <section className="product-shades" aria-label={`${family} shades`}>
        <div className="product-shades__heading">
          <div>
            <span className="eyebrow eyebrow--mark">Shade samples</span>
            <h3 className="product-shades__title">{family}</h3>
          </div>
          <span className="product-shades__count">
            {String(galleryShades.length).padStart(2, "0")} shades
          </span>
        </div>
        <div
          className={`product-shades__marquee${isPaused || previewIndex !== null ? " is-paused" : ""}${isDragging ? " is-dragging" : ""}`}
          role="region"
          aria-label={`${family} shade samples; drag to browse and select a shade`}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={(event) =>
            setIsPaused(event.currentTarget.contains(document.activeElement))
          }
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsPaused(event.currentTarget.matches(":hover"));
            }
          }}
        >
          <div ref={trackRef} className="product-shades__marquee-track">
            {[false, true].map((visualClone) => (
              <div
                key={visualClone ? "clone" : "shades"}
                className={`product-shades__marquee-group${visualClone ? " product-shades__marquee-group--clone" : ""}`}
                aria-hidden={visualClone || undefined}
              >
                {galleryShades.map((shade, index) => (
                  <div
                    className="product-shades__marquee-item"
                    key={`${visualClone ? "clone-" : ""}${shade.id}`}
                  >
                    <ShadeCard
                      shade={shade}
                      index={index}
                      shadeNumber={family === "Microconcrete" ? index + 1 : undefined}
                      selected={selectedId === shade.id}
                      onOpen={openPreview}
                      registerRef={
                        visualClone
                          ? undefined
                          : (element) => registerCard(shade.id, element)
                      }
                      visualClone={visualClone}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {previewShade && (
        <ShadePreview
          shade={previewShade}
          position={(previewIndex ?? 0) + 1}
          total={galleryShades.length}
          onPrev={() => stepPreview(-1)}
          onNext={() => stepPreview(1)}
          onClose={closePreview}
        />
      )}
    </>
  );
}
