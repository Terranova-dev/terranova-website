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
    () =>
      family === "Microconcrete"
        ? shades.filter((shade) => !excludedMicroconcreteCodes.has(shade.code))
        : shades,
    [family],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const cardRefs = useRef(new Map<string, HTMLButtonElement>());

  const registerCard = useCallback(
    (id: string, element: HTMLButtonElement | null) => {
      if (element) cardRefs.current.set(id, element);
      else cardRefs.current.delete(id);
    },
    [],
  );

  const openPreview = useCallback((shade: Shade) => {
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
          className={`product-shades__marquee${isPaused || previewIndex !== null ? " is-paused" : ""}`}
          role="region"
          aria-label={`${family} shade samples`}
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
          <div className="product-shades__marquee-track">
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
