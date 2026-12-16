import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useFeaturedReviews } from "../../hooks/useReviews";

interface Review {
  id: string;
  rating: number;
  comment: string;
  user: { name: string; avatarUrl?: string };
  product?: { id: string; name: string };
  createdAt?: string;
}

// Hardcoded fallback if no reviews exist yet in DB
const FALLBACK_REVIEWS = [
  {
    id: "1",
    rating: 5,
    comment:
      "The quality is unlike anything I've owned. Every piece feels like it was made with deliberate intention — nothing excessive, nothing missing.",
    user: { name: "Margaux B." },
    location: "Paris",
  },
  {
    id: "2",
    rating: 5,
    comment:
      "VELOUR occupies a rare space between fashion and architecture. These aren't just clothes — they're the quiet structure of a considered life.",
    user: { name: "Elena R." },
    location: "New York",
  },
  {
    id: "3",
    rating: 5,
    comment:
      "I've worn the Autumn Silence coat three seasons now. It only gets better. The wool, the cut — it simply refuses to age.",
    user: { name: "Saoirse M." },
    location: "London",
  },
];

export function Testimonials() {
  const [active, setActive] = useState(0);
  const { data: apiReviews, isLoading } = useFeaturedReviews(9);

  // Use API reviews if available, otherwise fall back to hardcoded
  const reviews = (apiReviews as Review[])?.length
    ? (apiReviews as Review[]).slice(0, 3)
    : FALLBACK_REVIEWS;

  useEffect(() => {
    const id = setInterval(
      () => setActive((a) => (a + 1) % reviews.length),
      5000,
    );
    return () => clearInterval(id);
  }, [reviews.length]);

  const review = reviews[active];

  return (
    <section
      style={{ backgroundColor: "var(--surface-elevated)" }}
      className="py-24 px-6 md:px-12"
    >
      <div className="max-w-[1440px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <p
            style={{
              color: "var(--gold)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.35em",
            }}
            className="uppercase mb-3"
          >
            Client Stories
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              lineHeight: 1.1,
            }}
            className="text-5xl font-light"
          >
            What They Say
          </h2>
        </motion.div>

        {isLoading ? (
          // Skeleton
          <div className="hidden md:grid grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  backgroundColor: "var(--surface-card)",
                  height: 280,
                  animation: "pulse 2s infinite",
                }}
                className="p-8"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Desktop: 3 cards */}
            <div className="hidden md:grid grid-cols-3 gap-6">
              {reviews.map((r, i) => (
                <ReviewCard
                  key={r.id}
                  review={r}
                  highlighted={i === active}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>

            {/* Mobile: single animated card */}
            <div className="md:hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                >
                  <ReviewCard review={review} highlighted />
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-10">
          {reviews.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className="transition-all duration-300"
              style={{
                width: i === active ? 24 : 8,
                height: 2,
                backgroundColor: i === active ? "var(--gold)" : "var(--taupe)",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewCard({
  review,
  highlighted,
  onClick,
}: {
  review: any;
  highlighted?: boolean;
  onClick?: () => void;
}) {
  return (
    <motion.div
      onClick={onClick}
      animate={{ opacity: highlighted ? 1 : 0.65 }}
      transition={{ duration: 0.4 }}
      style={{
        backgroundColor: "var(--surface-card)",
        border: highlighted
          ? "1px solid var(--border-gold-strong)"
          : "1px solid var(--border-gold)",
        cursor: onClick ? "pointer" : "default",
        filter: highlighted ? "none" : "saturate(0.7)",
      }}
      className="p-8 transition-all duration-400"
    >
      {/* Stars */}
      <div className="flex gap-1 mb-6">
        {Array.from({ length: review.rating }).map((_: unknown, i: number) => (
          <span key={i} style={{ color: "var(--gold)", fontSize: "14px" }}>
            ●
          </span>
        ))}
      </div>

      <blockquote
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--text-primary)",
          fontSize: "19px",
          lineHeight: 1.55,
          fontStyle: "italic",
        }}
        className="font-light mb-8"
      >
        "{review.comment}"
      </blockquote>

      <div className="flex items-center gap-3">
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            backgroundColor: "var(--taupe)",
            border: "1px solid var(--border-gold-strong)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {review.user?.avatarUrl ? (
            <img
              src={review.user.avatarUrl}
              alt={review.user.name}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <span
              style={{
                color: "var(--gold)",
                fontFamily: "var(--font-display)",
                fontSize: "16px",
                fontStyle: "italic",
              }}
            >
              {review.user?.name?.[0] ?? "?"}
            </span>
          )}
        </div>
        <div>
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-primary)",
              fontSize: "13px",
            }}
          >
            {review.user?.name}
          </p>
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-secondary)",
              fontSize: "10px",
              letterSpacing: "0.1em",
            }}
          >
            {review.product?.name ?? review.location ?? "Verified Purchase"}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
