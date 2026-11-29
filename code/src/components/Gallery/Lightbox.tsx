import { useEffect, useCallback, useRef, type MouseEvent } from 'react';
import type { GalleryImage } from '@data/gallery';

interface LightboxProps {
  images: GalleryImage[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function Lightbox({ images, currentIndex, isOpen, onClose, onPrev, onNext }: LightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          onPrev();
          break;
        case 'ArrowRight':
          onNext();
          break;
        default:
          break;
      }
    },
    [isOpen, onClose, onPrev, onNext]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  // Move focus into the lightbox on open, and restore it on close.
  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    return () => {
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const currentImage = images[currentIndex];
  if (!currentImage) return null;

  // Usar la URL original de la imagen (todas estan en /768px/)
  const imageSrc = currentImage.src;
  const imageAlt = currentImage.alt;

  const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    /* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- backdrop click is a pointer-only enhancement; keyboard users close with Escape or the close button */
    <div
      className="lightbox active"
      onClick={handleBackdropClick}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          onClose();
        }
      }}
    >
      <div
        className="lightbox-content"
        role="dialog"
        aria-modal="true"
        aria-label="Visor de imagenes"
      >
        <button
          ref={closeButtonRef}
          className="lightbox-close"
          type="button"
          onClick={onClose}
          aria-label="Cerrar visor de imagenes"
        >
          <span aria-hidden="true">&times;</span>
        </button>

        <button
          className="lightbox-nav lightbox-prev"
          type="button"
          onClick={onPrev}
          aria-label="Imagen anterior"
        >
          &#10094;
        </button>

        <picture>
          <source
            srcSet={`${imageSrc} 1440w`}
            sizes="1440px"
            type="image/webp"
          />
          <img
            className="lightbox-image"
            src={imageSrc}
            alt={imageAlt}
            loading="lazy"
            decoding="async"
          />
        </picture>

        <button
          className="lightbox-nav lightbox-next"
          type="button"
          onClick={onNext}
          aria-label="Imagen siguiente"
        >
          &#10095;
        </button>

        <div className="lightbox-counter" aria-live="polite">
          {currentIndex + 1} / {images.length}
        </div>
      </div>
    </div>
  );
}