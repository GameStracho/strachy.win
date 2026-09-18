import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';

export interface GalleryImage {
  src: string;
  alt: string;
}

interface BlogGalleryProps {
  images: GalleryImage[];
}

export default function BlogGallery({ images }: BlogGalleryProps) {
  const [startIndex, setStartIndex] = useState(0);
  const [maximizedIndex, setMaximizedIndex] = useState<number | null>(null);

  const maxStartIndex = Math.max(0, images.length - 3);

  const handlePrev = () => {
    setStartIndex((prev) => (prev > 0 ? prev - 1 : maxStartIndex));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev < maxStartIndex ? prev + 1 : 0));
  };

  const closeModal = () => {
    setMaximizedIndex(null);
  };

  const prevMaximized = () => {
    setMaximizedIndex((prev) => (prev !== null ? (prev - 1 + images.length) % images.length : null));
  };

  const nextMaximized = () => {
    setMaximizedIndex((prev) => (prev !== null ? (prev + 1) % images.length : null));
  };

  // Keyboard navigation & body scroll lock when maximized
  useEffect(() => {
    if (maximizedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowLeft') prevMaximized();
      else if (e.key === 'ArrowRight') nextMaximized();
    };

    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [maximizedIndex, images.length]);

  const visibleImages = images.slice(startIndex, startIndex + Math.min(3, images.length)).map((image, i) => ({
    image,
    index: startIndex + i,
  }));

  return (
    <div className="my-8 not-prose">
      <div className="flex items-center justify-center gap-2 sm:gap-4">
        {/* Left navigation arrow */}
        {images.length > 3 && (
          <button
            type="button"
            onClick={handlePrev}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-sky-600 dark:hover:text-sky-400 border border-gray-300 dark:border-gray-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
            aria-label="Previous image"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        {/* Thumbnails grid */}
        <div
          className="grid gap-3 sm:gap-4 flex-1 max-w-2xl"
          style={{
            gridTemplateColumns: `repeat(${Math.min(3, images.length)}, minmax(0, 1fr))`,
          }}
        >
          {visibleImages.map(({ image, index }) => (
            <button
              type="button"
              key={`${image.src}-${index}`}
              onClick={() => setMaximizedIndex(index)}
              className="group relative aspect-video w-full overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-900 shadow-sm transition-all hover:scale-[1.03] hover:shadow-md hover:border-sky-400 dark:hover:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
              title={image.alt || 'Click to view'}
            >
              <img
                src={image.src}
                alt={image.alt}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <svg
                  className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"
                  />
                </svg>
              </div>
              {image.alt && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-1.5 px-2 text-left">
                  <p className="text-[11px] font-medium text-white truncate">{image.alt}</p>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Right navigation arrow */}
        {images.length > 3 && (
          <button
            type="button"
            onClick={handleNext}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-sky-600 dark:hover:text-sky-400 border border-gray-300 dark:border-gray-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
            aria-label="Next image"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      {/* Pagination indicator dots */}
      {images.length > 3 && (
        <div className="flex justify-center items-center gap-1.5 mt-3">
          {Array.from({ length: maxStartIndex + 1 }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStartIndex(i)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                startIndex === i
                  ? 'w-6 bg-sky-600 dark:bg-sky-400'
                  : 'w-1.5 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}

      {/* Maximized Lightbox Modal */}
      {maximizedIndex !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 select-none"
            onClick={closeModal}
          >
            {/* "X Close" Button */}
            <button
              type="button"
              onClick={closeModal}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium border border-white/20 transition-all shadow-lg hover:scale-105 cursor-pointer"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <span>✕ Close</span>
            </button>

            {/* Left navigation arrow */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prevMaximized();
                }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all shadow-lg hover:scale-110 cursor-pointer"
                aria-label="Previous image"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}

            {/* Maximized image display */}
            <div
              className="relative flex flex-col items-center justify-center max-w-full max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={images[maximizedIndex].src}
                alt={images[maximizedIndex].alt}
                className="max-h-[80vh] max-w-[85vw] w-auto h-auto object-contain rounded-lg shadow-2xl"
              />
              {images[maximizedIndex].alt && (
                <p className="mt-4 text-white/90 text-sm sm:text-base font-medium text-center max-w-xl">
                  {images[maximizedIndex].alt}
                </p>
              )}
              {images.length > 1 && (
                <p className="mt-1 text-white/50 text-xs text-center">
                  {maximizedIndex + 1} / {images.length}
                </p>
              )}
            </div>

            {/* Right navigation arrow */}
            {images.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextMaximized();
                }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all shadow-lg hover:scale-110 cursor-pointer"
                aria-label="Next image"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}

let activeRoots: Array<{ unmount: () => void }> = [];
let lastProcessedArticle: Element | null = null;

export function cleanupBlogGalleries() {
  activeRoots.forEach((root) => {
    try {
      root.unmount();
    } catch {
      // Ignored if already unmounted
    }
  });
  activeRoots = [];
  lastProcessedArticle = null;
}

function isImageListItem(li: Element): boolean {
  const imgs = li.querySelectorAll('img');
  if (imgs.length === 0) return false;
  const clone = li.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('img').forEach((img) => img.remove());
  return (clone.textContent || '').trim() === '';
}

function extractImages(items: Element[]): GalleryImage[] {
  return items.flatMap((li) => {
    const imgs = Array.from(li.querySelectorAll('img'));
    return imgs.map((img) => {
      let src = img.getAttribute('src') || (img as HTMLImageElement).src || '';
      if (
        !src.startsWith('/') &&
        !src.startsWith('http://') &&
        !src.startsWith('https://') &&
        !src.startsWith('data:')
      ) {
        src = '/' + src;
      }
      return {
        src,
        alt: img.getAttribute('alt') || '',
      };
    });
  });
}

export function initBlogGalleries() {
  const article = document.querySelector('article');
  if (!article) return;

  // Prevent re-initialization if already processed on current DOM
  if (article === lastProcessedArticle && activeRoots.length > 0) return;

  cleanupBlogGalleries();
  lastProcessedArticle = article;

  const lists = Array.from(article.querySelectorAll('ul, ol'));
  lists.forEach((list) => {
    const items = Array.from(list.children);
    if (items.length === 0) return;

    // Case 1: All items in the list are images
    if (items.every(isImageListItem)) {
      const images = extractImages(items);
      const container = document.createElement('div');
      container.className = 'not-prose my-8';
      list.parentNode?.replaceChild(container, list);

      const root = createRoot(container);
      root.render(<BlogGallery images={images} />);
      activeRoots.push(root);
      return;
    }

    // Case 2: Consecutive runs of image items inside a mixed list
    const runs: Element[][] = [];
    let currentRun: Element[] = [];

    items.forEach((item) => {
      if (isImageListItem(item)) {
        currentRun.push(item);
      } else {
        if (currentRun.length > 0) {
          runs.push(currentRun);
          currentRun = [];
        }
      }
    });
    if (currentRun.length > 0) {
      runs.push(currentRun);
    }

    runs.forEach((run) => {
      const images = extractImages(run);
      const container = document.createElement('div');
      container.className = 'not-prose my-8';

      // Insert container after the list (or where the run was)
      if (list.nextSibling) {
        list.parentNode?.insertBefore(container, list.nextSibling);
      } else {
        list.parentNode?.appendChild(container);
      }

      // Remove the converted image items from the list
      run.forEach((li) => li.remove());

      const root = createRoot(container);
      root.render(<BlogGallery images={images} />);
      activeRoots.push(root);
    });

    // If the list is now empty, remove it
    if (list.children.length === 0) {
      list.remove();
    }
  });
}
