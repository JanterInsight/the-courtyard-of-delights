import './Gallery.css';
import { useState, useCallback, useEffect } from 'react';
import { galleryImages } from '@data/gallery';
import { Reveal } from '@components/UI';
import { GalleryItem } from './GalleryItem';
import { Lightbox } from './Lightbox';

const MOBILE_BREAKPOINT = 640;
const MOBILE_INITIAL_COUNT = 4;
const DESKTOP_INITIAL_COUNT = 8;

function useInitialVisibleCount() {
  const [initialCount, setInitialCount] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < MOBILE_BREAKPOINT ? MOBILE_INITIAL_COUNT : DESKTOP_INITIAL_COUNT;
    }
    return DESKTOP_INITIAL_COUNT;
  });

  useEffect(() => {
    const handleResize = () => {
      const newCount = window.innerWidth < MOBILE_BREAKPOINT ? MOBILE_INITIAL_COUNT : DESKTOP_INITIAL_COUNT;
      setInitialCount(newCount);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return initialCount;
}

export function Gallery() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const initialCount = useInitialVisibleCount();
  const visibleCount = isExpanded ? galleryImages.length : initialCount;

  const openLightbox = useCallback((index: number) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const showPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  }, []);

  const showNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % galleryImages.length);
  }, []);

  const showMore = () => {
    setIsExpanded(true);
  };

  const showLess = () => {
    setIsExpanded(false);
  };

  const visibleImages = galleryImages.slice(0, visibleCount);
  const hasMore = visibleCount < galleryImages.length;

  return (
    <section id="galeria" className="section gallery" aria-labelledby="gallery-title">
      <div className="container">
        <Reveal direction="up">
          <div className="section-header">
            <h2 id="gallery-title" className="section-title">Galería</h2>
            <p className="section-subtitle">Momentos dulces en El Patio de las Delicias</p>
          </div>
        </Reveal>

        <div className="gallery-grid">
          {visibleImages.map((image, index) => (
            <Reveal key={image.id} direction="zoom" delay={(index % 4) * 90}>
              <GalleryItem
                image={image}
                index={index}
                onClick={openLightbox}
              />
            </Reveal>
          ))}
        </div>

        {hasMore && (
          <div className="gallery-show-more">
            <button className="btn btn-secondary" type="button" onClick={showMore}>
              Ver más ({galleryImages.length - visibleCount} fotos restantes)
            </button>
          </div>
        )}

        {isExpanded && (
          <div className="gallery-show-more">
            <button className="btn btn-secondary" type="button" onClick={showLess}>
              Ver menos
            </button>
          </div>
        )}
      </div>

      <Lightbox
        images={galleryImages}
        currentIndex={currentIndex}
        isOpen={lightboxOpen}
        onClose={closeLightbox}
        onPrev={showPrev}
        onNext={showNext}
      />
    </section>
  );
}
