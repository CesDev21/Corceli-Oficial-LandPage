import { Component, signal, computed, AfterViewInit } from '@angular/core';

interface GalleryImage {
  id: number;
  src: string;
  alt: string;
}

@Component({
  selector: 'app-history',
  imports: [],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History {
  isLoadingMore = signal(false);

  // Control de paginación
  displayedImagesCount = signal(10);

  visibleImages = computed(() => {
    return this.galleryImages.slice(0, this.displayedImagesCount());
  });

  hasMoreImages = computed(() => {
    return this.displayedImagesCount() < this.galleryImages.length;
  });

  loadMoreImages() {
    if (this.hasMoreImages() && !this.isLoadingMore()) {
      this.isLoadingMore.set(true);
      setTimeout(() => {
        this.displayedImagesCount.update(count => Math.min(count + 5, this.galleryImages.length));
        this.isLoadingMore.set(false);
      }, 800);
    }
  }

  // Reuse mismas imágenes que en Home
  readonly galleryImages: GalleryImage[] = [
    { id: 1, src: '/assets/images/A0021290.webp', alt: 'img1' },
    { id: 2, src: '/assets/images/A0021301.webp', alt: 'img2' },
    { id: 3, src: '/assets/images/A0021311.webp', alt: 'img3' },
    { id: 4, src: '/assets/images/A0021324.webp', alt: 'img4' },
    { id: 5, src: '/assets/images/A0021331.webp', alt: 'img5' },
    { id: 6, src: '/assets/images/A0021346.webp', alt: 'img6' },
    { id: 7, src: '/assets/images/A0021376.webp', alt: 'img7' },
    { id: 8, src: '/assets/images/A0021382.webp', alt: 'img8' },
    { id: 9, src: '/assets/images/A0021389.webp', alt: 'img9' },
    { id: 10, src: '/assets/images/A0021400.webp', alt: 'img10' },
    { id: 11, src: '/assets/images/A0021442.webp', alt: 'img11' },
    { id: 12, src: '/assets/images/A0021451.webp', alt: 'img12' },
    { id: 13, src: '/assets/images/A0021413.webp', alt: 'img13' },
    { id: 14, src: '/assets/images/A0021416.webp', alt: 'img14' },
    { id: 15, src: '/assets/images/A0021477.webp', alt: 'img15' },
    { id: 16, src: '/assets/images/A0021470.webp', alt: 'img16' },
    { id: 17, src: '/assets/images/B0021594.webp', alt: 'img17' },
    { id: 18, src: '/assets/images/B0021581.webp', alt: 'img18' },
    { id: 19, src: '/assets/images/A0021524.webp', alt: 'img19' },
    { id: 20, src: '/assets/images/A0021537.webp', alt: 'img20' }
  ];

  touchStartX = 0;
  touchEndX = 0;

  onLightboxTouchStart(event: TouchEvent) {
    if (event.touches.length === 1) {
      this.touchStartX = event.touches[0].clientX;
    }
  }

  onLightboxTouchEnd(event: TouchEvent) {
    if (event.changedTouches.length === 1) {
      this.touchEndX = event.changedTouches[0].clientX;
      const deltaX = this.touchEndX - this.touchStartX;
      if (Math.abs(deltaX) > 50) {
        if (deltaX < 0) {
          this.nextLightboxImage();
        } else {
          this.prevLightboxImage();
        }
      }
    }
  }

  // Lightbox state (misma lógica que Home)
  isLightboxOpen = signal(false);
  currentLightboxIndex = signal(0);
  isLightboxTransitioning = signal(false);
  lightboxTransitionClass = signal<null | 'slide-left' | 'slide-right'>(null);
  lightboxWrapperTransform = signal('translateX(0%)');
  bufferA = signal<GalleryImage | null>(null);
  bufferB = signal<GalleryImage | null>(null);

  openLightbox(index: number) {
    this.currentLightboxIndex.set(index);
    this.isLightboxOpen.set(true);
    if (typeof document !== 'undefined' && document?.body) {
      document.body.style.overflow = 'hidden';
    }
  }

  closeLightbox() {
    this.isLightboxOpen.set(false);
    if (typeof document !== 'undefined' && document?.body) {
      document.body.style.overflow = '';
    }
    this.isLightboxTransitioning.set(false);
    this.lightboxTransitionClass.set(null);
    this.bufferA.set(null);
    this.bufferB.set(null);
    this.lightboxWrapperTransform.set('translateX(0%)');
  }

  prevLightboxImage() {
    const idx = this.currentLightboxIndex();
    const newIndex = idx - 1 < 0 ? this.galleryImages.length - 1 : idx - 1;
    this.startLightboxTransition('right', newIndex);
  }

  nextLightboxImage() {
    const idx = this.currentLightboxIndex();
    const newIndex = (idx + 1) % this.galleryImages.length;
    this.startLightboxTransition('left', newIndex);
  }

  downloadImage() {
    const image = this.currentLightboxImage();
    if (typeof document === 'undefined') return;
    const link = document.createElement('a');
    link.href = image.src;
    link.download = image.alt || 'image';
    link.click();
  }

  currentLightboxImage = computed(() => {
    return this.galleryImages[this.currentLightboxIndex()];
  });

  private startLightboxTransition(direction: 'left' | 'right', newIndex: number) {
    if (this.isLightboxTransitioning()) return;
    const current = this.galleryImages[this.currentLightboxIndex()]!;
    const next = this.galleryImages[newIndex]!;

    if (direction === 'left') {
      this.bufferA.set(current);
      this.bufferB.set(next);
      this.lightboxWrapperTransform.set('translateX(0%)');
      this.isLightboxTransitioning.set(true);
      setTimeout(() => this.lightboxTransitionClass.set('slide-left'), 20);
    } else {
      this.bufferA.set(next);
      this.bufferB.set(current);
      this.lightboxWrapperTransform.set('translateX(-50%)');
      this.isLightboxTransitioning.set(true);
      setTimeout(() => this.lightboxTransitionClass.set('slide-right'), 20);
    }

    setTimeout(() => {
      this.currentLightboxIndex.set(newIndex);
      this.isLightboxTransitioning.set(false);
      this.lightboxTransitionClass.set(null);
      this.bufferA.set(null);
      this.bufferB.set(null);
      this.lightboxWrapperTransform.set('translateX(0%)');
    }, 360);
  }

  getIsLightboxOpen() {
    return this.isLightboxOpen();
  }

  getIsLightboxTransitioning() {
    return this.isLightboxTransitioning();
  }

  
}
