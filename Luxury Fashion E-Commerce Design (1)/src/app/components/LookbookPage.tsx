import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SlidersHorizontal, X, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLookbook } from "../../hooks/useLookbook";

interface Look {
  id: string | number;
  season: string;
  collection: string;
  image: string;
  productCount: number;
}

const FALLBACK_LOOKS: Look[] = [
  {
    id: 1,
    season: "AW25",
    collection: "Autumn Silence",
    image:
      "https://images.unsplash.com/photo-1770062421988-7929b4748e29?w=600&h=800&fit=crop&auto=format",
    productCount: 4,
  },
  {
    id: 2,
    season: "AW25",
    collection: "Dusk & Form",
    image:
      "https://images.unsplash.com/photo-1775829102453-bb16cc85c353?w=600&h=800&fit=crop&auto=format",
    productCount: 3,
  },
  {
    id: 3,
    season: "AW25",
    collection: "Quiet Luxury",
    image:
      "https://images.unsplash.com/photo-1758626756938-cbf9b936547b?w=600&h=800&fit=crop&auto=format",
    productCount: 5,
  },
  {
    id: 4,
    season: "AW25",
    collection: "Obsidian Hours",
    image:
      "https://images.unsplash.com/photo-1723734820676-5f581eb9a32f?w=600&h=800&fit=crop&auto=format",
    productCount: 4,
  },
  {
    id: 5,
    season: "AW25",
    collection: "The Atelier",
    image:
      "https://images.unsplash.com/photo-1723734823074-62173d0481c2?w=600&h=800&fit=crop&auto=format",
    productCount: 6,
  },
  {
    id: 6,
    season: "SS25",
    collection: "Morning Light",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=800&fit=crop&auto=format",
    productCount: 3,
  },
  {
    id: 7,
    season: "SS25",
    collection: "White Noise",
    image:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&h=800&fit=crop&auto=format",
    productCount: 4,
  },
  {
    id: 8,
    season: "SS25",
    collection: "Raw Form",
    image:
      "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600&h=800&fit=crop&auto=format",
    productCount: 3,
  },
];

const SORT_OPTIONS = [
  { label: "Default", value: "default" },
  { label: "Season: Newest", value: "season_desc" },
  { label: "Season: Oldest", value: "season_asc" },
  { label: "A – Z", value: "az" },
];

export function LookbookPage() {
  const { data, isLoading } = useLookbook();

  const [sort, setSort] = useState("default");
  const [filterOpen, setFilterOpen] = useState(false);
  const [activeSeason, setActiveSeason] = useState<string | null>(null);

  const looks: Look[] =
    Array.isArray(data) && (data as any[]).length > 0
      ? (data as any[]).map((item) => ({
          id: item.id,
          season: item.season,
          collection: item.title,
          image: item.image,
          productCount: Array.isArray(item.products) ? item.products.length : 0,
        }))
      : FALLBACK_LOOKS;

  const seasons = [...new Set(looks.map((l) => l.season))];

  const filtered = looks.filter((l) =>
    activeSeason ? l.season === activeSeason : true,
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "az") return a.collection.localeCompare(b.collection);
    if (sort === "season_desc") return b.season.localeCompare(a.season);
    if (sort === "season_asc") return a.season.localeCompare(b.season);
    return 0;
  });

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--surface-base)",
        color: "var(--text-primary)",
      }}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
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
            Editorial
          </p>
          <div className="flex items-end justify-between flex-wrap gap-4">
            <h1
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                lineHeight: 1.1,
              }}
              className="text-5xl font-light"
            >
              The Lookbook
            </h1>
            {!isLoading && (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                }}
              >
                {sorted.length} {sorted.length === 1 ? "look" : "looks"}
              </p>
            )}
          </div>
        </motion.div>

        {/* Toolbar */}
        <div
          className="flex items-center justify-between mb-8 flex-wrap gap-4"
          style={{
            borderBottom: "1px solid var(--border-gold)",
            paddingBottom: 16,
          }}
        >
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => setFilterOpen((v) => !v)}
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                color: filterOpen ? "var(--gold)" : "var(--text-secondary)",
                border: "1px solid var(--border-gold-strong)",
                padding: "8px 14px",
              }}
              className="uppercase flex items-center gap-2 hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200"
            >
              <SlidersHorizontal size={12} strokeWidth={1.5} /> Filter
            </button>

            {activeSeason && (
              <button
                onClick={() => setActiveSeason(null)}
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "9px",
                  letterSpacing: "0.15em",
                  color: "var(--gold)",
                  border: "1px solid var(--border-gold-strong)",
                  padding: "6px 12px",
                }}
                className="uppercase flex items-center gap-1 hover:bg-[var(--border-gold)] transition-colors duration-200"
              >
                {activeSeason} <X size={9} strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "10px",
                letterSpacing: "0.15em",
              }}
              className="uppercase"
            >
              Sort
            </span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{
                backgroundColor: "var(--surface-card)",
                border: "1px solid var(--border-gold-strong)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-body)",
                fontSize: "11px",
                padding: "8px 12px",
                outline: "none",
                letterSpacing: "0.06em",
              }}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Season filter drawer */}
        <AnimatePresence>
          {filterOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              style={{ overflow: "hidden", marginBottom: 32 }}
            >
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "9px",
                  letterSpacing: "0.2em",
                  marginBottom: 12,
                }}
                className="uppercase"
              >
                Season
              </p>
              <div className="flex gap-3 flex-wrap">
                {seasons.map((season) => (
                  <button
                    key={season}
                    onClick={() =>
                      setActiveSeason(activeSeason === season ? null : season)
                    }
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: "10px",
                      letterSpacing: "0.15em",
                      padding: "8px 18px",
                      border:
                        activeSeason === season
                          ? "1px solid #c9a84c"
                          : "1px solid var(--border-gold-strong)",
                      color:
                        activeSeason === season
                          ? "var(--gold)"
                          : "var(--text-secondary)",
                      backgroundColor:
                        activeSeason === season
                          ? "var(--border-gold)"
                          : "transparent",
                    }}
                    className="uppercase transition-all duration-200 hover:border-[var(--border-gold-strong)] hover:text-[var(--gold)]"
                  >
                    {season}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i}>
                <div
                  style={{
                    aspectRatio: "3/4",
                    backgroundColor: "var(--surface-card)",
                    animation: "pulse 2s infinite",
                    marginBottom: 16,
                  }}
                />
                <div
                  style={{
                    height: 10,
                    backgroundColor: "var(--surface-card)",
                    width: "30%",
                    marginBottom: 8,
                    animation: "pulse 2s infinite",
                  }}
                />
                <div
                  style={{
                    height: 14,
                    backgroundColor: "var(--surface-card)",
                    width: "65%",
                    animation: "pulse 2s infinite",
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && sorted.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-secondary)",
                fontSize: "24px",
              }}
              className="font-light"
            >
              No looks found
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-tertiary)",
                fontSize: "13px",
              }}
            >
              Try adjusting your filters
            </p>
            <button
              onClick={() => setActiveSeason(null)}
              style={{
                border: "1px solid var(--border-gold-strong)",
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "10px 24px",
              }}
              className="uppercase hover:bg-[var(--border-gold)] transition-colors duration-200 mt-2"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Grid */}
        {!isLoading && sorted.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {sorted.map((look, i) => (
              <motion.div
                key={look.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.5 }}
              >
                {/* The entire card is a link to the detail page */}
                <Link
                  to={`/lookbook/${look.id}`}
                  className="block relative overflow-hidden group cursor-pointer"
                  style={{
                    aspectRatio: "3/4",
                    backgroundColor: "var(--surface-card)",
                  }}
                >
                  <motion.img
                    src={look.image}
                    alt={look.collection}
                    className="absolute inset-0 w-full h-full object-cover"
                    whileHover={{ scale: 1.04 }}
                    transition={{ duration: 0.55, ease: "easeOut" }}
                  />

                  {/* Gradient */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.85) 100%)",
                    }}
                  />

                  {/* Look number — top left */}
                  <div className="absolute top-3 left-3">
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--gold)",
                        fontSize: "9px",
                        letterSpacing: "0.3em",
                      }}
                      className="uppercase"
                    >
                      Look {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Season badge — top right */}
                  <div
                    className="absolute top-3 right-3"
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: "9px",
                      letterSpacing: "0.15em",
                      color: "var(--surface-base)",
                      backgroundColor: "var(--gold)",
                      padding: "3px 8px",
                    }}
                  >
                    {look.season}
                  </div>

                  {/* Bottom info */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p
                      style={{
                        fontFamily: "var(--font-display)",
                        color: "var(--text-primary)",
                        fontSize: "18px",
                        lineHeight: 1.2,
                      }}
                      className="font-light mb-1"
                    >
                      {look.collection}
                    </p>

                    {look.productCount > 0 && (
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "rgba(245,240,235,0.4)",
                          fontSize: "9px",
                          letterSpacing: "0.15em",
                        }}
                        className="uppercase mb-3"
                      >
                        {look.productCount}{" "}
                        {look.productCount === 1 ? "piece" : "pieces"}
                      </p>
                    )}

                    {/* Shop This Look CTA */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span
                        style={{
                          backgroundColor: "var(--gold)",
                          color: "var(--surface-base)",
                          fontFamily: "var(--font-body)",
                          fontSize: "10px",
                          letterSpacing: "0.2em",
                          padding: "10px 16px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                        className="uppercase font-medium"
                      >
                        Shop This Look{" "}
                        <ArrowUpRight size={12} strokeWidth={1.5} />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
