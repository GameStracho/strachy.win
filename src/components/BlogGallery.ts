export interface GalleryImage {
  src: string;
  alt: string;
}

let activeModals: Array<() => void> = [];

export function cleanupBlogGalleries() {
  activeModals.forEach((close) => close());
  activeModals = [];
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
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

function createGallery(images: GalleryImage[]): HTMLElement {
  let startIndex = 0;
  const maxStartIndex = Math.max(0, images.length - 3);

  const wrapper = document.createElement('div');
  wrapper.className = 'my-8 not-prose';

  const flexRow = document.createElement('div');
  flexRow.className = 'flex items-center justify-center gap-2 sm:gap-4';
  wrapper.appendChild(flexRow);

  // Left navigation arrow button
  let prevBtn: HTMLButtonElement | null = null;
  if (images.length > 3) {
    prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className =
      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-sky-600 dark:hover:text-sky-400 border border-gray-300 dark:border-gray-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer';
    prevBtn.setAttribute('aria-label', 'Previous image');
    prevBtn.innerHTML =
      '<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>';
    prevBtn.addEventListener('click', () => {
      startIndex = startIndex > 0 ? startIndex - 1 : maxStartIndex;
      renderThumbnails();
    });
    flexRow.appendChild(prevBtn);
  }

  // Thumbnails grid
  const grid = document.createElement('div');
  grid.className = 'grid gap-3 sm:gap-4 flex-1 max-w-2xl';
  grid.style.gridTemplateColumns = `repeat(${Math.min(3, images.length)}, minmax(0, 1fr))`;
  flexRow.appendChild(grid);

  // Right navigation arrow button
  let nextBtn: HTMLButtonElement | null = null;
  if (images.length > 3) {
    nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className =
      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-sky-600 dark:hover:text-sky-400 border border-gray-300 dark:border-gray-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer';
    nextBtn.setAttribute('aria-label', 'Next image');
    nextBtn.innerHTML =
      '<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>';
    nextBtn.addEventListener('click', () => {
      startIndex = startIndex < maxStartIndex ? startIndex + 1 : 0;
      renderThumbnails();
    });
    flexRow.appendChild(nextBtn);
  }

  // Indicator dots
  let dotsContainer: HTMLElement | null = null;
  if (images.length > 3) {
    dotsContainer = document.createElement('div');
    dotsContainer.className = 'flex justify-center items-center gap-1.5 mt-3';
    wrapper.appendChild(dotsContainer);
  }

  function renderDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    for (let i = 0; i <= maxStartIndex; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `h-1.5 rounded-full transition-all cursor-pointer ${
        startIndex === i
          ? 'w-6 bg-sky-600 dark:bg-sky-400'
          : 'w-1.5 bg-gray-300 dark:bg-gray-700 hover:bg-gray-400 dark:hover:bg-gray-600'
      }`;
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => {
        startIndex = i;
        renderThumbnails();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function renderThumbnails() {
    grid.innerHTML = '';
    const visibleCount = Math.min(3, images.length);
    const visibleImages = images.slice(startIndex, startIndex + visibleCount).map((img, i) => ({
      image: img,
      index: startIndex + i,
    }));

    visibleImages.forEach(({ image, index }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className =
        'group relative aspect-video w-full overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-900 shadow-sm transition-all hover:scale-[1.03] hover:shadow-md hover:border-sky-400 dark:hover:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer';
      btn.title = image.alt || 'Click to view';

      btn.innerHTML = `
        <img
          src="${escapeHtml(image.src)}"
          alt="${escapeHtml(image.alt)}"
          class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div class="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <svg class="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
        </div>
        ${
          image.alt
            ? `<div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-1.5 px-2 text-left">
                <p class="text-[11px] font-medium text-white truncate">${escapeHtml(image.alt)}</p>
               </div>`
            : ''
        }
      `;

      btn.addEventListener('click', () => {
        openMaximizedModal(index);
      });

      grid.appendChild(btn);
    });

    renderDots();
  }

  function openMaximizedModal(initialIndex: number) {
    let currentIndex = initialIndex;

    const modal = document.createElement('div');
    modal.className =
      'fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 select-none';

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function closeModal() {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      modal.remove();
      const idx = activeModals.indexOf(closeModal);
      if (idx !== -1) activeModals.splice(idx, 1);
    }

    activeModals.push(closeModal);

    function showImage(idx: number) {
      currentIndex = (idx + images.length) % images.length;
      updateModalContent();
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
      else if (e.key === 'ArrowRight') showImage(currentIndex + 1);
    }

    window.addEventListener('keydown', handleKeyDown);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // "X Close" Button
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className =
      'absolute top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium border border-white/20 transition-all shadow-lg hover:scale-105 cursor-pointer';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.innerHTML =
      '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg><span>✕ Close</span>';
    closeBtn.addEventListener('click', closeModal);
    modal.appendChild(closeBtn);

    // Left Navigation Arrow
    if (images.length > 1) {
      const modalPrevBtn = document.createElement('button');
      modalPrevBtn.type = 'button';
      modalPrevBtn.className =
        'absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all shadow-lg hover:scale-110 cursor-pointer';
      modalPrevBtn.setAttribute('aria-label', 'Previous image');
      modalPrevBtn.innerHTML =
        '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>';
      modalPrevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showImage(currentIndex - 1);
      });
      modal.appendChild(modalPrevBtn);
    }

    // Centered Image Container
    const imgContainer = document.createElement('div');
    imgContainer.className =
      'relative flex flex-col items-center justify-center max-w-full max-h-full';
    imgContainer.addEventListener('click', (e) => e.stopPropagation());
    modal.appendChild(imgContainer);

    // Right Navigation Arrow
    if (images.length > 1) {
      const modalNextBtn = document.createElement('button');
      modalNextBtn.type = 'button';
      modalNextBtn.className =
        'absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all shadow-lg hover:scale-110 cursor-pointer';
      modalNextBtn.setAttribute('aria-label', 'Next image');
      modalNextBtn.innerHTML =
        '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>';
      modalNextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        showImage(currentIndex + 1);
      });
      modal.appendChild(modalNextBtn);
    }

    function updateModalContent() {
      const currentImg = images[currentIndex];
      imgContainer.innerHTML = `
        <img
          src="${escapeHtml(currentImg.src)}"
          alt="${escapeHtml(currentImg.alt)}"
          class="max-h-[80vh] max-w-[85vw] w-auto h-auto object-contain rounded-lg shadow-2xl"
        />
        ${
          currentImg.alt
            ? `<p class="mt-4 text-white/90 text-sm sm:text-base font-medium text-center max-w-xl">${escapeHtml(currentImg.alt)}</p>`
            : ''
        }
        ${
          images.length > 1
            ? `<p class="mt-1 text-white/50 text-xs text-center">${currentIndex + 1} / ${images.length}</p>`
            : ''
        }
      `;
    }

    updateModalContent();
    document.body.appendChild(modal);
  }

  renderThumbnails();
  return wrapper;
}

let initializedOnArticle: Element | null = null;

export function initBlogGalleries() {
  const article = document.querySelector('article');
  if (!article) return;

  if (article === initializedOnArticle && article.querySelector('.blog-gallery-installed')) {
    return;
  }

  cleanupBlogGalleries();
  initializedOnArticle = article;

  const lists = Array.from(article.querySelectorAll('ul, ol'));
  lists.forEach((list) => {
    const items = Array.from(list.children);
    if (items.length === 0) return;

    // Case 1: Entire list is images
    if (items.every(isImageListItem)) {
      const images = extractImages(items);
      const gallery = createGallery(images);
      gallery.classList.add('blog-gallery-installed');
      list.parentNode?.replaceChild(gallery, list);
      return;
    }

    // Case 2: Consecutive run of images within a mixed list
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
      const gallery = createGallery(images);
      gallery.classList.add('blog-gallery-installed');

      if (list.nextSibling) {
        list.parentNode?.insertBefore(gallery, list.nextSibling);
      } else {
        list.parentNode?.appendChild(gallery);
      }

      run.forEach((li) => li.remove());
    });

    if (list.children.length === 0) {
      list.remove();
    }
  });
}
