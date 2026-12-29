import React, { Suspense, useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';

import './App.css';
import ErrorBoundary from './components/ErrorBoundary';
import LaserBackground from './components/LaserBackground';
import { ReactComponent as LogoSvg } from './images/logo.svg';
import { useIsMobile } from './hooks/useIsMobile';
import { useInViewport } from './hooks/useInViewport';
import { trackServiceSelect } from './utils/analytics';

// Lazy load heavy / below-the-fold components
const Gallery = React.lazy(() => import('./components/Gallery'));
const Slideshow = React.lazy(() => import('./components/Slideshow'));
const ContactForm = React.lazy(() => import('./components/ContactForm'));

// Loading fallback components
const SlideshowSkeleton: React.FC = () => (
  <div className="slideshow-skeleton">
    <div className="skeleton-slide"></div>
  </div>
);

const GallerySkeleton: React.FC = () => (
  <div className="gallery-skeleton">
    <div className="skeleton-title"></div>
    <div className="skeleton-grid">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="skeleton-item"></div>
      ))}
    </div>
  </div>
);

const ContactFormSkeleton: React.FC = () => (
  <div className="contact-form-skeleton" aria-busy="true" aria-label="Loading contact form">
    <div className="skeleton-form-title"></div>
    <div className="skeleton-form-field"></div>
    <div className="skeleton-form-field"></div>
    <div className="skeleton-form-field"></div>
    <div className="skeleton-form-textarea"></div>
    <div className="skeleton-form-button"></div>
  </div>
);

const App: React.FC = () => {
  const isMobile = useIsMobile();
  const headerRef = useRef<HTMLElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loadHeroVideo, setLoadHeroVideo] = useState(false);
  const [isHeroVideoReady, setIsHeroVideoReady] = useState(false);

  const initialHash = typeof window !== 'undefined' ? window.location.hash : '';
  const [gallerySectionRef, isGalleryNearViewport] = useInViewport<HTMLElement>({
    rootMargin: '300px 0px',
    initialVisible: initialHash === '#gallery',
  });
  const [contactSectionRef, isContactNearViewport] = useInViewport<HTMLElement>({
    rootMargin: '300px 0px',
    initialVisible: initialHash === '#contact',
  });
  const shouldMountGallery = isGalleryNearViewport || selectedCategory !== null;

  const handleServiceClick = useCallback((category: string) => {
    trackServiceSelect(category);
    setSelectedCategory(category);
    document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Load the 3.8 MB background video after interaction on mobile and after load/idle on desktop
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const connection = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    if (
      connection?.saveData ||
      connection?.effectiveType === 'slow-2g' ||
      connection?.effectiveType === '2g'
    ) {
      return;
    }

    let cancelled = false;
    const enableVideo = () => {
      if (!cancelled) {
        setLoadHeroVideo(true);
      }
    };

    if (window.innerWidth <= 768) {
      const events: (keyof WindowEventMap)[] = ['pointerdown', 'touchstart', 'scroll', 'keydown'];
      const onInteract = () => {
        events.forEach(eventName => window.removeEventListener(eventName, onInteract));
        enableVideo();
      };
      events.forEach(eventName =>
        window.addEventListener(eventName, onInteract, { passive: true, once: true })
      );
      return () => {
        cancelled = true;
        events.forEach(eventName => window.removeEventListener(eventName, onInteract));
      };
    }

    let timeoutId: number | undefined;
    let idleId: number | undefined;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const scheduleDesktopVideo = () => {
      timeoutId = window.setTimeout(() => {
        if (win.requestIdleCallback) {
          idleId = win.requestIdleCallback(enableVideo, { timeout: 1000 });
        } else {
          enableVideo();
        }
      }, 300);
    };

    if (document.readyState === 'complete') {
      scheduleDesktopVideo();
    } else {
      window.addEventListener('load', scheduleDesktopVideo, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleDesktopVideo);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (idleId !== undefined && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
    };
  }, []);

  useEffect(() => {
    if (!loadHeroVideo || !heroVideoRef.current) return;
    heroVideoRef.current.play().catch(() => {
      // Autoplay blocked by browser policy; poster remains visible
    });
  }, [loadHeroVideo]);

  // Scroll-linked collapsing header: collapses 1:1 with scrollY so bottom edge meets hero
  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let lastProgress = -1;
    const updateHeader = () => {
      const collapseRange = window.innerWidth <= 768 ? 130 : 110;
      const scrollTop = Math.max(0, window.scrollY);
      const progress = Math.min(1, scrollTop / collapseRange);
      if (progress === lastProgress) return;
      lastProgress = progress;
      header.style.setProperty('--scroll-progress', progress.toFixed(4));
      header.classList.toggle('shrunk', progress >= 0.99);
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', updateHeader, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateHeader);
      window.removeEventListener('resize', updateHeader);
    };
  }, []);

  return (
    <div className="App">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <header ref={headerRef} className="header">
        <LaserBackground />
        <div className="header-flex">
          <div className="header-image-container">
            <a
              href="#main-content"
              className="header-logo-link"
              aria-label="Lightin' Up Utah — Back to top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <LogoSvg
                aria-label="LightinUpUtah"
                className="header-logo-image"
                style={{ display: 'block' }}
              />
            </a>
          </div>
          <nav className="header-nav" aria-label="Main navigation">
            <div className="container">
              <a href="#services">Services</a>
              <a href="#gallery">Gallery</a>
              <a href="#contact">Contact</a>
              <a href="#legality" className="nav-disclaimer">Disclaimer</a>
            </div>
          </nav>
        </div>
      </header>
      <div className="header-spacer" aria-hidden="true" />

      <main id="main-content">
      <section className="hero">
        <img
          src={`${process.env.PUBLIC_URL}/gwagon-starlight-poster.jpg`}
          alt=""
          className="hero-video hero-poster"
          width={1280}
          height={720}
          fetchPriority="high"
          aria-hidden="true"
        />
        {loadHeroVideo && (
          <video
            ref={heroVideoRef}
            className={`hero-video hero-video-layer${isHeroVideoReady ? ' is-ready' : ''}`}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onPlaying={() => setIsHeroVideoReady(true)}
            onLoadedData={() => setIsHeroVideoReady(true)}
            aria-hidden="true"
          >
            <source src={`${process.env.PUBLIC_URL}/gwagon-starlight.mp4`} type="video/mp4" />
          </video>
        )}
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <h1 className="hero-title">Professional LED Car Lighting Installation in Salt Lake City, Utah</h1>
          <p className="hero-subtitle">
            Lightin&apos; Up Utah installs custom automotive LED lighting—including starlight headliners, custom headlights, interior ambient lighting, full LED systems, and legal underglow—for cars, trucks, and SUVs across Salt Lake City and the Wasatch Front, with 4 custom service packages and free quotes in 2026.
          </p>
          <p className="hero-facts">
            Offering 4 custom LED service packages—installed to 2026 Utah Code §41-6a-1616 road-legal guidelines—with free quotes in Salt Lake City.
          </p>
        </div>
      </section>

      <section className="slideshow-section">
        <div className="container">
          <ErrorBoundary>
            <Suspense fallback={<SlideshowSkeleton />}>
              <Slideshow />
            </Suspense>
          </ErrorBoundary>
        </div>
      </section>

      <section className="about">
        <div className="container">
          <h2>We are Lightin' Up Utah!</h2>
          <p>Vehicle lighting installers specializing in full LED systems, headlights, interior lighting, underglow, and everything in between.</p>
          <a href="#contact" className="cta-button">Get a Quote</a>
        </div>
      </section>

      <section id="services" className="services">
        <div className="container">
          <h2>Our Services</h2>
          <div className="services-grid">
            <button className="service-card" onClick={() => handleServiceClick('full LED systems')}>
              <h3>Full LED Systems</h3>
              <p>Complete LED lighting system installations for your vehicle</p>
            </button>
            <button className="service-card" onClick={() => handleServiceClick('headlights')}>
              <h3>Headlights</h3>
              <p>Custom headlight modifications and LED upgrades</p>
            </button>
            <button className="service-card" onClick={() => handleServiceClick('starlights/interior lights')}>
              <h3>Starlights/Interior Lights</h3>
              <p>Interior lighting solutions including starlight headliners</p>
            </button>
            <button className="service-card" onClick={() => handleServiceClick('underglow/exterior lights')}>
              <h3>Underglow/Exterior Lights</h3>
              <p>Exterior lighting including underglow and accent lighting</p>
            </button>
          </div>
        </div>
      </section>

      <section id="gallery" className="gallery" ref={gallerySectionRef}>
        <ErrorBoundary>
          {shouldMountGallery ? (
            <Suspense fallback={<GallerySkeleton />}>
              <Gallery selectedCategory={selectedCategory} onCategoryApplied={() => setSelectedCategory(null)} />
            </Suspense>
          ) : (
            <GallerySkeleton />
          )}
        </ErrorBoundary>
      </section>

      <section id="contact" className="contact" ref={contactSectionRef}>
        <div className="container">
          <h2>Get In Touch</h2>
          <div className="contact-content">
            <div className="contact-form-section">
              <ErrorBoundary>
                {isContactNearViewport ? (
                  <Suspense fallback={<ContactFormSkeleton />}>
                    <ContactForm />
                  </Suspense>
                ) : (
                  <ContactFormSkeleton />
                )}
              </ErrorBoundary>
            </div>
            <div className="contact-info">
              <h3>Contact Information</h3>
              <p><strong>Location:</strong> Salt Lake City, Utah</p>
              <p><strong>Email:</strong> info@lightinuputah.com</p>
              <p><strong>Instagram:</strong> <a href="https://www.instagram.com/lightinuputah/" target="_blank" rel="noopener noreferrer">@lightinuputah</a></p>
              {isMobile ? (
                <p><a href="https://www.instagram.com/lightinuputah/" target="_blank" rel="noopener noreferrer">Hit me up on Instagram! →</a></p>
              ) : (
                <p><a href="https://www.instagram.com/direct/t/104833807708713/" target="_blank" rel="noopener noreferrer">Hit me up on Instagram! →</a></p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="legality" className="legality">
        <div className="container">
          <h2>Is underglow or LED lighting on my vehicle legal?</h2>
          <p className="legality-intro">
            LED underglow, accent lights, and interior lighting on your vehicle are <strong className="legality-highlight-green">not specifically banned</strong> in Utah.
            Under <strong><a href="https://le.utah.gov/xcode/Title41/Chapter6A/41-6a-S1616.html" target="_blank" rel="noopener noreferrer">Utah Code §41-6a-1616</a></strong>, the law prohibits certain colors and flashing lights on non-emergency vehicles,
            but there is no specific prohibition against underglow or LED accent lighting on cars and trucks.
          </p>
          <div className="legality-cards">
            <div className="legality-card legality-card-restricted">
              <h3>Restricted on Non-Emergency Vehicles</h3>
              <ul>
                <li><strong>Red and blue lights</strong> — reserved for emergency vehicles</li>
                <li><strong>Flashing, rotating, or strobing lights</strong> — not permitted while driving on public roads</li>
                <li><strong>Lights that impersonate emergency vehicles</strong> — any configuration that could be mistaken for law enforcement or emergency services</li>
              </ul>
            </div>
            <div className="legality-card legality-card-tips">
              <h3>Tips for Staying Legal</h3>
              <ul>
                <li>Avoid <strong>red and blue</strong> colors on exterior lighting</li>
                <li>Turn off any <strong>flashing or strobing modes</strong> while driving on public roads</li>
                <li>Keep underglow and accent lights in <strong>legal colors</strong> like green, white, amber, or purple</li>
                <li>Make sure your lighting <strong>does not obstruct</strong> required vehicle lights (headlights, brake lights, turn signals)</li>
              </ul>
            </div>
          </div>
          <p className="legality-link">
            Read the full statute: <a href="https://le.utah.gov/xcode/Title41/Chapter6A/41-6a-S1616.html" target="_blank" rel="noopener noreferrer">Utah Code §41-6a-1616</a>
          </p>
          <p className="legality-disclaimer">
            <em>This information is provided for general reference only and does not constitute legal advice. Laws can change — always verify current regulations with local authorities.</em>
          </p>
        </div>
      </section>

      </main>
      <footer className="footer">
        <div className="container">
          <p>&copy; 2025 LightinUpUtah - Professional LED Car Lighting Installation</p>
          <nav className="footer-links" aria-label="Service and guide pages">
            <a href="/full-led-systems/">Full LED Systems</a>
            <a href="/custom-headlights/">Custom Headlights</a>
            <a href="/starlight-headliners/">Starlight Headliners</a>
            <a href="/underglow-exterior-lights/">Underglow &amp; Exterior Lights</a>
            <a href="/utah-led-lighting-laws/">Utah LED Lighting Laws</a>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default App;