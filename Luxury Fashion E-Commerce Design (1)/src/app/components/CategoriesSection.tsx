import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useCategories } from "../../hooks/useCategories";

// Shape coming back from your API — adjust to match your actual response
interface ApiCategory {
  _id: string;
  name: string;
  slug: string;
  image?: string;
}

// Fallback images per category name in case the API doesn't supply one
const FALLBACK_IMAGES: Record<string, string> = {
  women:
    "https://images.unsplash.com/photo-1769305171851-897e01aa095c?w=900&h=1200&fit=crop&auto=format",
  men: "https://images.unsplash.com/photo-1634796435815-4e05719574ed?w=700&h=600&fit=crop&auto=format",
  accessories:
    "https://images.unsplash.com/photo-1590739225287-bd31519780c3?w=700&h=600&fit=crop&auto=format",
};

export function CategoriesSection() {
  const { data: categories, isLoading, isError } = useCategories();

  if (isLoading) {
    return (
      <section className="px-6 md:px-12 py-20 max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Skeleton placeholders */}
          {[560, 270, 270].map((h, i) => (
            <div
              key={i}
              className={
                i === 0
                  ? ""
                  : i === 1
                    ? "md:row-start-1 md:col-start-2"
                    : "md:row-start-2 md:col-start-2"
              }
              style={{
                minHeight: h,
                backgroundColor: "var(--surface-card)",
                animation: "pulse 2s infinite",
              }}
            />
          ))}
        </div>
      </section>
    );
  }

  if (isError || !categories?.length) {
    return null; // silently hide if categories fail to load
  }

  // Use first 3 categories; first is always the "large" card
  const [first, second, third] = categories as ApiCategory[];

  return (
    <section className="px-6 md:px-12 py-20 max-w-[1440px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="mb-12"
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
          Shop by Category
        </p>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--text-primary)",
            lineHeight: 1.1,
          }}
          className="text-5xl font-light"
        >
          Curated for You
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {first && (
          <CategoryCard
            label={first.name}
            slug={first.slug}
            image={
              first.image ||
              FALLBACK_IMAGES[first.slug] ||
              FALLBACK_IMAGES.women
            }
            tall
          />
        )}

        <div className="grid grid-rows-2 gap-3">
          {second && (
            <CategoryCard
              label={second.name}
              slug={second.slug}
              image={
                second.image ||
                FALLBACK_IMAGES[second.slug] ||
                FALLBACK_IMAGES.men
              }
            />
          )}
          {third && (
            <CategoryCard
              label={third.name}
              slug={third.slug}
              image={
                third.image ||
                FALLBACK_IMAGES[third.slug] ||
                FALLBACK_IMAGES.accessories
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}

function CategoryCard({
  label,
  slug,
  image,
  tall,
}: {
  label: string;
  slug: string;
  image: string;
  tall?: boolean;
}) {
  return (
    <Link
      to={`/category/${slug}`}
      className="relative overflow-hidden group cursor-pointer block"
      style={{
        minHeight: tall ? 560 : 270,
        backgroundColor: "var(--surface-card)",
      }}
    >
      <motion.img
        src={image}
        alt={label}
        className="absolute inset-0 w-full h-full object-cover"
        whileHover={{ scale: 1.04 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
      <div
        className="absolute inset-0 transition-all duration-400 group-hover:opacity-70"
        style={{
          background:
            "linear-gradient(to top, var(--overlay-backdrop) 0%, rgba(10,10,10,0.1) 60%)",
          opacity: 0.55,
        }}
      />
      <div className="absolute bottom-0 left-0 right-0 p-7 flex items-end justify-between">
        <h3
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--text-primary)",
            lineHeight: 1.1,
          }}
          className={`font-light ${tall ? "text-5xl" : "text-3xl"}`}
        >
          {label}
        </h3>
        <div
          className="opacity-0 group-hover:opacity-100 transition-all duration-300"
          style={{ color: "var(--gold)" }}
        >
          <ArrowRight size={22} strokeWidth={1.5} />
        </div>
      </div>
    </Link>
  );
}
