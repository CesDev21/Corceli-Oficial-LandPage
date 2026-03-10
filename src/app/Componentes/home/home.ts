import { Component, signal, computed, AfterViewInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

interface GalleryImage {
  id: number;
  src: string;
  alt: string;
}
interface LogoCue {
  id: string;
  src: string;
  start: number;
  end: number;
  widthClass?: string;
}
@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  constructor(private router: Router) {}

  isLoadingMore = signal(false);
  readonly galleryImages: GalleryImage[] = [
    { id: 1, src: '/assets/images/A0021171.webp', alt: 'img1' },
    { id: 2, src: '/assets/images/A0021182.webp', alt: 'img2' },
    { id: 3, src: '/assets/images/A0021218.webp', alt: 'img3' },
    { id: 4, src: '/assets/images/A0021223.webp', alt: 'img4' },
    { id: 5, src: '/assets/images/A0021246.webp', alt: 'img5' },
    { id: 6, src: '/assets/images/A0021247.webp', alt: 'img6' },
    { id: 7, src: '/assets/images/A0021559.webp', alt: 'img7' },
    { id: 8, src: '/assets/images/A0021566.webp', alt: 'img8' },
    { id: 9, src: '/assets/images/A0021278.webp', alt: 'img9' },
    { id: 10, src: '/assets/images/A0021276.webp', alt: 'img10' },
    { id: 11, src: '/assets/images/A0021218.webp', alt: 'img11' },
    { id: 12, src: '/assets/images/A0021223.webp', alt: 'img12' },
    { id: 13, src: '/assets/images/A0021225.webp', alt: 'img13' },
    { id: 14, src: '/assets/images/A0021231.webp', alt: 'img14' },
    { id: 15, src: '/assets/images/A0021232.webp', alt: 'img15' },
    { id: 16, src: '/assets/images/A0021246.webp', alt: 'img16' },
    { id: 17, src: '/assets/images/A0021247.webp', alt: 'img17' },
    { id: 18, src: '/assets/images/A0021248.webp', alt: 'img18' },
    { id: 19, src: '/assets/images/A0021250.webp', alt: 'img19' },
    { id: 20, src: '/assets/images/A0021261.webp', alt: 'img20' },
  ];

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
      if (Math.abs(deltaX) > 50) { // Umbral para swipe
        if (deltaX < 0) {
          this.nextLightboxImage();
        } else {
          this.prevLightboxImage();
        }
      }
    }
  }

  // Lightbox state
  isLightboxOpen = signal(false);
  currentLightboxIndex = signal(0);
  isLightboxTransitioning = signal(false);
  lightboxTransitionClass = signal<null | 'slide-left' | 'slide-right'>(null);
  lightboxWrapperTransform = signal('translateX(0%)');
  bufferA = signal<GalleryImage | null>(null);
  bufferB = signal<GalleryImage | null>(null);

  // Video logo timing
  currentTime = signal(0);
  isVideoStarted = signal(false);

  readonly logoCues: LogoCue[] = [
    { id: 'logo-1', src: '/assets/icons/Logo_vertical_con_leyenda.svg', start: 0, end: 4.3 },
    { id: 'logo-2', src: '/assets/icons/logo_video.svg', start: 4.5, end: 99.5, widthClass: 'w-[60%] sm:w-[55%] md:w-[70%] lg:w-[55%] xl:w-[40%] 2xl:w-[25%]' }
  ]

  visibleLogos = computed(() => {
    if (!this.isVideoStarted()) return [] as LogoCue[];
    const t = this.currentTime();
    return this.logoCues.filter(c => t >= c.start && t < c.end);
  });

  isLogoActive(logo: LogoCue) {
    if (!this.isVideoStarted()) return false;
    const t = this.currentTime();
    return t >= logo.start && t < logo.end;
  }

  private _videoEl: HTMLVideoElement | null = null;
  private _routerSub: Subscription | null = null;
  private _timeUpdateHandler = () => {
    if (this._videoEl && this.isVideoStarted()) this.currentTime.set(this._videoEl.currentTime);
  };

  private _playingHandler = () => {
    if (this._videoEl) {
      this.isVideoStarted.set(true);
      this.currentTime.set(this._videoEl.currentTime);
    }
  };

  private _endedHandler = () => {
    if (this._videoEl) {
      this.isVideoStarted.set(false);
      this.currentTime.set(this._videoEl.currentTime || 0);
    }
  };

  private initVideoListeners() {
    if (typeof document === 'undefined') return;
    this._videoEl = document.getElementById('home-video') as HTMLVideoElement | null;
    if (!this._videoEl) return;
    // remove first to avoid duplicados
    this._videoEl.removeEventListener('timeupdate', this._timeUpdateHandler);
    this._videoEl.removeEventListener('playing', this._playingHandler);
    this._videoEl.removeEventListener('ended', this._endedHandler);
    this._videoEl.addEventListener('timeupdate', this._timeUpdateHandler);
    this._videoEl.addEventListener('playing', this._playingHandler);
    this._videoEl.addEventListener('ended', this._endedHandler);
    // preserve playing state: if the video element is currently playing, mark started
    this.isVideoStarted.set(false);
    this.currentTime.set(this._videoEl.currentTime || 0);
  }

  ngAfterViewInit(): void {
    if (typeof document === 'undefined') return;
    this.initVideoListeners();
    this._routerSub = this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e) => {
        const nav = e as NavigationEnd;
        // ajusta la comprobación del path si usas rutas con prefijos
        if (nav.urlAfterRedirects === '/home' || nav.url === '/home') {
          this.initVideoListeners();
        }
      });
    // listen for sidevar navigation events (mobile/tablet)
    if (typeof window !== 'undefined') {
      window.addEventListener('sidevar:navigate', this._onSidevarNavigate as EventListener);
    }
    // attach passive touch listeners to lightbox container to avoid scroll-blocking warnings
    if (typeof document !== 'undefined') {
      const el = document.getElementById('lightbox-container');
      if (el) {
        try {
          el.removeEventListener('touchstart', this.onLightboxTouchStart as EventListener);
          el.removeEventListener('touchend', this.onLightboxTouchEnd as EventListener);
        } catch {}
        el.addEventListener('touchstart', this.onLightboxTouchStart as EventListener, { passive: true } as AddEventListenerOptions);
        el.addEventListener('touchend', this.onLightboxTouchEnd as EventListener, { passive: true } as AddEventListenerOptions);
      }
    }
  }

  ngOnDestroy(): void {
    if (this._videoEl) {
      this._videoEl.removeEventListener('timeupdate', this._timeUpdateHandler);
      this._videoEl.removeEventListener('playing', this._playingHandler);
    }
    if (this._routerSub) {
      this._routerSub.unsubscribe();
      this._routerSub = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('sidevar:navigate', this._onSidevarNavigate as EventListener);
    }
    if (typeof document !== 'undefined') {
      const el = document.getElementById('lightbox-container');
      if (el) {
        try {
          el.removeEventListener('touchstart', this.onLightboxTouchStart as EventListener);
          el.removeEventListener('touchend', this.onLightboxTouchEnd as EventListener);
        } catch {}
      }
    }
  }

  private _onSidevarNavigate = (e: Event) => {
    try {
      const detail = (e as CustomEvent)?.detail;
      const path = detail?.path as string | undefined;
      if (!path || path.includes('/home')) {
        // re-init listeners so logos/timer start when sidevar navigation targets home
        this.initVideoListeners();
        // if video is paused, try to play (user gesture policies may block autoplay)
        try { this._videoEl?.play().catch(() => {}); } catch {}
      }
    } catch {
      this.initVideoListeners();
    }
  };

  // Acordeón
  accordionItems = [
    {
      title: 'In-house capabilities',
      content: `All essential knitwear stages are meticulously managed in-house:
• Programming & Prototyping
• Precision Knitting
• Linking & Sewing
• Hand-finished detailing
• Washing & Ironing
• Exhaustive Quality Control
• Export-ready Packaging
`
    },
    {
      title: 'Complete service',
      content: `• From sourcing premium Peruvian raw materials to the delivery of final garments.
• Equipped to handle high-volume B2B orders and complex garment engineering, including specific blends (Alpaca, Wool, Cotton).`
    },
    {
      title: 'Manufacturing quality',
      content: `• Over three decades of industry experience.
• Strategic partnerships with top-tier local yarn suppliers, 
ensuring access to the finest Peruvian fibers at competitive pricing.`
    },
    {
      title: 'Machinery',
      content: `• Advanced STOLL flat knitting machines.
• Versatile production accommodating a wide range 
of gauges (from 3 to 12).`
    },
    {
      title: 'Strategic location',
      content: `Located in Lima, the textile hub of Peru:
• Direct access to the finest native fibers (Alpaca and Pima Cotton).
• Efficient global shipping routes from the Port of Callao.
• A highly skilled local workforce.`
    },
  ];
  expanded = [false, false, false, false, false, false];

  // Métodos acordeón
  toggleAccordion(i: number) {
    this.expanded[i] = !this.expanded[i];
  }

  // Métodos lightbox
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

  // Lightbox helpers
  currentLightboxImage = computed(() => {
    return this.galleryImages[this.currentLightboxIndex()];
  });

  // Animación de transición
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