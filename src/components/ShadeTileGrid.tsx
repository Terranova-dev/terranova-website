"use client";

import { useCallback, useRef, useState } from "react";
import type { Shade } from "@/data/shades";
import { ShadeCard } from "@/components/ShadeCard";
import { ShadePreview } from "@/components/ShadePreview";

type ShadeTileGridProps = {
  shades: Shade[];
};

export default function ShadeTileGrid({ shades }: ShadeTileGridProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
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
    setPreviewIndex(shades.findIndex((item) => item.id === shade.id));
  }, [shades]);

  const closePreview = useCallback(() => {
    const current =
      previewIndex === null ? undefined : shades[previewIndex];
    setPreviewIndex(null);
    if (current) cardRefs.current.get(current.id)?.focus();
  }, [previewIndex, shades]);

  const stepPreview = useCallback((direction: number) => {
    setPreviewIndex((current) =>
      current === null ? current : (current + direction + shades.length) % shades.length,
    );
  }, [shades]);

  const previewShade =
    previewIndex === null ? undefined : shades[previewIndex];

  return (
    <>
      <div className="shade-tile-grid" role="list" aria-label="Shade samples">
        {shades.map((shade, index) => (
          <div className="shade-tile-grid__item" key={shade.id} role="listitem">
            <ShadeCard
              shade={shade}
              index={index}
              selected={selectedId === shade.id}
              onOpen={openPreview}
              registerRef={(element) => registerCard(shade.id, element)}
            />
          </div>
        ))}
      </div>
      {previewShade && (
        <ShadePreview
          shade={previewShade}
          position={(previewIndex ?? 0) + 1}
          total={shades.length}
          onPrev={() => stepPreview(-1)}
          onNext={() => stepPreview(1)}
          onClose={closePreview}
        />
      )}
    </>
  );
}
