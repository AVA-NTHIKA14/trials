"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { Project } from "@/lib/data";

type GalleryImage = NonNullable<Project["gallery"]>[number];

export default function ImageGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const isOpen = active !== null;

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActive(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActive((index) => index === null ? null : (index + 1) % images.length);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActive((index) => index === null ? null : (index + images.length - 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      openerRef.current?.focus();
    };
  }, [isOpen, images.length]);

  const open = (index: number, trigger: HTMLElement) => {
    openerRef.current = trigger;
    setActive(index);
  };

  return (
    <>
      <div className="story-gallery-grid">
        {images.map((image, index) => (
          <figure className={`story-gallery-item story-gallery-item-${index % 4}`} key={image.src}>
            <button
              type="button"
              className="story-gallery-trigger"
              onClick={(event) => open(index, event.currentTarget)}
              aria-label={`View image ${index + 1} of ${images.length}: ${image.alt}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 40vw"
              />
            </button>
            {image.caption ? <figcaption>{image.caption}</figcaption> : null}
          </figure>
        ))}
      </div>

      {active !== null ? (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled)");
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActive(null);
          }}
        >
          <div className="lightbox-top">
            <span className="label">{String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
            <button ref={closeRef} type="button" className="lightbox-control" onClick={() => setActive(null)} aria-label="Close image">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            className="lightbox-control lightbox-prev"
            onClick={() => setActive((active + images.length - 1) % images.length)}
            aria-label="Previous image"
          >
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <figure className="lightbox-figure">
            <Image
              src={images[active].src}
              alt={images[active].alt}
              width={images[active].width}
              height={images[active].height}
              sizes="100vw"
              priority
            />
            {images[active].caption ? <figcaption>{images[active].caption}</figcaption> : null}
          </figure>
          <button
            type="button"
            className="lightbox-control lightbox-next"
            onClick={() => setActive((active + 1) % images.length)}
            aria-label="Next image"
          >
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </>
  );
}
