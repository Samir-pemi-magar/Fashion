import { useRef } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useLookbook } from "../../hooks/useLookbook";

interface Look {
  id: string | number;
  season: string;
  collection: string;
  image: string;
}

const FALLBACK_LOOKS: Look[] = [
  {
    id: 1,
    season: "AW25",
    collection: "Autumn Silence",
    image:
      "https://images.unsplash.com/photo-1770062421988-7929b4748e29?w=600&h=800&fit=crop&auto=format",
  },
  {
    id: 2,
    season: "AW25",
    collection: "Dusk & Form",
    image:
      "https://images.unsplash.com/photo-1775829102453-bb16cc85c353?w=600&h=800&fit=crop&auto=format",
  },
  {
    id: 3,
    season: "AW25",
    collection: "Quiet Luxury",
    image:
      "https://images.unsplash.com/photo-1758626756938-cbf9b936547b?w=600&h=800&fit=crop&auto=format",
  },
  {
    id: 4,
    season: "AW25",
    collection: "Obsidian Hours",
    image:
      "https://images.unsplash.com/photo-1723734820676-5f581eb9a32f?w=600&h=800&fit=crop&auto=format",
  },
  {
    id: 5,
    season: "AW25",
    collection: "The Atelier",
    image:
      "https://images.unsplash.com/photo-1723734823074-62173d0481c2?w=600&h=800&fit=crop&auto=format",
  },
];

export function Lookbook() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { data, isLoading: loading } = useLookbook();

  const looks: Look[] =
    Array.isArray(data) && (data as any[]).length > 0
      ? (data as any[]).map((item) => ({
          id: item.id,
          season: item.season,
          collection: item.title,
          image: item.image,
        }))
      : FALLBACK_LOOKS;

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const cardWidth = scrollRef.current.clientWidth * 0.32;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -cardWidth : cardWidth,
      behavior: "smooth",
    });
  };

  /** Both the card and the "Shop This Look" button go to the detail page */
  const handleNavigateToLook = (e: React.MouseEvent, id: string | number) => {
    e.stopPropagation();
    navigate(`/lookbook/${id}`);
  };

  if (loading) {
    return (
      <section className="py-20">
        <div className="px-6 md:px-12 max-w-[1440px] mx-auto mb-10">
          <p
            style={{
              color: "var(--gold)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.35em",
            }}
            className="uppercase mb-3"
          >
            Editorial
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              lineHeight: 1.1,
            }}
            className="text-5xl font-light"
          >
            The Lookbook
          </h2>
        </div>
        <div className="flex gap-4 overflow-x-auto px-6 md:px-12 pb-6">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              style={{
                width: "clamp(280px, 30vw, 400px)",
                aspectRatio: "3/4",
                backgroundColor: "var(--surface-card)",
                flexShrink: 0,
              }}
              className="animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="py-20">
      <div className="px-6 md:px-12 max-w-[1440px] mx-auto mb-10 flex items-end justify-between">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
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
            Editorial
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              lineHeight: 1.1,
            }}
            className="text-5xl font-light"
          >
            The Lookbook
          </h2>
        </motion.div>

        <div className="flex gap-2">
          <button
            onClick={() => scroll("left")}
            style={{
              border: "1px solid var(--border-gold-strong)",
              color: "var(--text-secondary)",
              width: 40,
              height: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            className="hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors duration-200"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => scroll("right")}
            style={{
              border: "1px solid var(--border-gold-strong)",
              color: "var(--text-secondary)",
              width: 40,
              height: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            className="hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors duration-200"
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 pb-6"
        style={{
          overflowX: "auto",
          overflowY: "visible",
          scrollSnapType: "x mandatory",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          paddingLeft: "clamp(24px, 4vw, 48px)",
          paddingRight: "clamp(24px, 4vw, 48px)",
        }}
      >
        {looks.map((look, i) => (
          <motion.div
            key={look.id}
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="relative overflow-hidden group cursor-pointer"
            style={{
              width: "clamp(260px, 28vw, 380px)",
              aspectRatio: "3/4",
              backgroundColor: "var(--surface-card)",
              scrollSnapAlign: "start",
              flexShrink: 0,
            }}
            onClick={(e) => handleNavigateToLook(e, look.id)}
          >
            <motion.img
              src={look.image}
              alt={look.collection}
              className="absolute inset-0 w-full h-full object-cover"
              whileHover={{ scale: 1.04 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)",
              }}
            />
            <div className="absolute top-5 left-5">
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--gold)",
                  fontSize: "10px",
                  letterSpacing: "0.3em",
                }}
                className="uppercase"
              >
                Look {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "rgba(245,240,235,0.55)",
                    fontSize: "9px",
                    letterSpacing: "0.25em",
                  }}
                  className="uppercase mb-1"
                >
                  {look.season}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--text-primary)",
                    fontSize: "20px",
                  }}
                  className="font-light leading-tight"
                >
                  {look.collection}
                </p>
                <button
                  onClick={(e) => handleNavigateToLook(e, look.id)}
                  style={{
                    color: "var(--gold)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                  }}
                  className="uppercase flex items-center gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:text-[var(--gold)]"
                >
                  Shop This Look <ArrowUpRight size={12} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
