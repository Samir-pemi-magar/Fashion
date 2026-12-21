import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { useFeaturedProducts } from "../../hooks/useProducts";
import { useHeroSlides } from "../../hooks/useHeroSlides";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1723734820800-89bc7309acf3?w=1800&h=1200&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1800&h=1200&fit=crop&auto=format",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1800&h=1200&fit=crop&auto=format",
];

const SLIDE_INTERVAL = 5000; // ms an image stays on screen
const VIDEO_MAX_MS = 60000; // safety net: move on if a video never reports "ended"

interface Slide {
  id: string;
  type: "image" | "video";
  url: string;
  posterUrl?: string | null;
}

export function Hero() {
  const { data: featured } = useFeaturedProducts();

  const { data: adminSlides, isLoading: slidesLoading } = useHeroSlides();

  // Slides set in the admin panel win. With none set, fall back to the images
  // of the featured products (the previous behaviour), then to a static set.
  const slides: Slide[] = (() => {
    // Wait for the admin slides so the hero doesn't flash the fallback images first
    if (slidesLoading) return [];
    if (Array.isArray(adminSlides) && adminSlides.length > 0) {
      return adminSlides;
    }
    const imgs: string[] = [];
    if (Array.isArray(featured)) {
      (featured as any[]).forEach((p) => {
        if (Array.isArray(p.images)) {
          p.images.forEach((img: string) => img && imgs.push(img));
        }
      });
    }
    return (imgs.length > 0 ? imgs : FALLBACK_IMAGES).map((url, i) => ({
      id: `img-${i}`,
      type: "image" as const,
      url,
    }));
  })();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 = forward, -1 = backward

  const safeIndex = slides.length > 0 ? currentIndex % slides.length : 0;
  const current: Slide | undefined = slides[safeIndex];

  // Respect "reduce motion" and data-saver: show the video's poster as a still
  const reduceMotion = useReducedMotion();
  const saveData =
    typeof navigator !== "undefined" &&
    (navigator as any).connection?.saveData === true;
  const playVideo = current?.type === "video" && !reduceMotion && !saveData;
  const stillSrc = current
    ? current.type === "video"
      ? (current.posterUrl ?? "")
      : current.url
    : "";

  const next = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % Math.max(slides.length, 1));
  }, [slides.length]);

  // Auto-advance: images (and stills) after a fixed time; a playing video
  // advances itself via onEnded, with a long timeout as a safety net.
  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setTimeout(next, playVideo ? VIDEO_MAX_MS : SLIDE_INTERVAL);
    return () => clearTimeout(id);
  }, [safeIndex, slides.length, playVideo, next]);

  const goTo = (index: number) => {
    setDirection(index > safeIndex ? 1 : -1);
    setCurrentIndex(index);
  };

  const variants = {
    enter: (dir: number) => ({
      opacity: 0,
      scale: dir > 0 ? 1.04 : 0.97,
    }),
    center: {
      opacity: 1,
      scale: 1,
      transition: { duration: 1.1, ease: [0.25, 0.1, 0.25, 1] as const },
    },
    exit: (dir: number) => ({
      opacity: 0,
      scale: dir > 0 ? 0.97 : 1.04,
      transition: { duration: 0.7, ease: "easeIn" as const },
    }),
  };

  return (
    <section className="relative w-full h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Slides */}
      <AnimatePresence custom={direction} mode="sync">
        {current && (
          <motion.div
            key={current.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 overflow-hidden"
            style={{ backgroundColor: "var(--surface-base)" }}
          >
            {playVideo ? (
              <video
                key={current.url}
                className="absolute inset-0 w-full h-full object-cover"
                src={current.url}
                poster={current.posterUrl ?? undefined}
                autoPlay
                muted
                playsInline
                preload="auto"
                loop={slides.length <= 1}
                onEnded={next}
                onError={() => {
                  if (slides.length > 1) next();
                }}
                onLoadedData={(e) => {
                  // If the browser blocks autoplay, don't leave a frozen frame
                  e.currentTarget.play().catch(() => {
                    if (slides.length > 1) next();
                  });
                }}
              />
            ) : (
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                  backgroundImage: stillSrc ? `url(${stillSrc})` : undefined,
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dark gradient overlays */}
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(14,14,14,0.55) 0%, rgba(14,14,14,0.3) 50%, rgba(14,14,14,0.85) 100%)",
        }}
      />
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background:
            "linear-gradient(to right, rgba(14,14,14,0.6) 0%, transparent 60%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 px-8 md:px-16 max-w-[1440px] w-full mx-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl"
        >
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            style={{
              color: "var(--gold)",
              fontFamily: "var(--font-body)",
              letterSpacing: "0.35em",
              fontSize: "11px",
            }}
            className="uppercase mb-6"
          >
            Autumn / Winter 2025
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.8 }}
            style={{
              fontFamily: "var(--font-display)",
              color: "#c9c2ba",
              lineHeight: 1.05,
            }}
            className="text-6xl md:text-8xl font-light mb-1 tracking-tight"
          >
            Dressed in
          </motion.h1>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--gold)",
              lineHeight: 1.05,
            }}
            className="text-6xl md:text-8xl font-light italic mb-8 tracking-tight"
          >
            Silence.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.7 }}
            style={{
              color: "#d4cdc6",
              fontFamily: "var(--font-body)",
              fontWeight: 300,
              letterSpacing: "0.04em",
            }}
            className="text-base md:text-lg mb-10 max-w-sm leading-relaxed"
          >
            The new collection. Refined for those who need no introduction.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.7 }}
            className="flex flex-wrap gap-4"
          >
            <Link
              to="/shop"
              style={{
                backgroundColor: "var(--gold)",
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                letterSpacing: "0.2em",
                fontSize: "11px",
              }}
              className="px-8 py-4 uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300 inline-block"
            >
              Shop Collection
            </Link>
            <Link
              to="/lookbook"
              style={{
                border: "1px solid rgba(245,240,235,0.4)",
                color: "#f5f0eb",
                fontFamily: "var(--font-body)",
                letterSpacing: "0.2em",
                fontSize: "11px",
              }}
              className="px-8 py-4 uppercase font-light hover:border-[var(--gold)] hover:text-[var(--gold)] transition-all duration-300 inline-block"
            >
              Explore Lookbook
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Dot indicators */}
      {slides.length > 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10"
        >
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              style={{
                width: i === safeIndex ? 24 : 6,
                height: 2,
                backgroundColor:
                  i === safeIndex ? "var(--gold)" : "rgba(245,240,235,0.35)",
                transition: "all 0.4s ease",
                border: "none",
                cursor: "pointer",
                padding: 0,
              }}
            />
          ))}
        </motion.div>
      )}

      {/* Scroll indicator — only when single image or hide under dots */}
      {slides.length <= 1 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            style={{ color: "var(--gold)" }}
          >
            <ChevronDown size={20} strokeWidth={1} />
          </motion.div>
          <span
            style={{
              color: "rgba(245,240,235,0.75)",
              fontFamily: "var(--font-body)",
              fontSize: "9px",
              letterSpacing: "0.3em",
            }}
            className="uppercase"
          >
            Scroll
          </span>
        </motion.div>
      )}
    </section>
  );
}
