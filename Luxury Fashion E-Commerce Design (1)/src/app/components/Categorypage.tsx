import { useState } from "react";
import { motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";
import { useProducts } from "../../hooks/useProducts";
import { useBrands } from "../../hooks/useBrands";
import { ProductCard } from "../components/ProductCard";
import type { Product } from "../components/ProductCard";

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "On Sale", value: "sale" },
];

interface CategoryPageProps {
  onAddToCart?: (product: Product) => void;
  onWishlist?: (product: Product) => void;
  onProductClick?: (product: Product) => void;
  // When passed as a prop (named routes like /women), use this directly.
  // When undefined, fall back to :slug from the URL (dynamic /category/:slug route).
  slug?: string;
}

export function CategoryPage({
  onAddToCart,
  onWishlist,
  onProductClick,
  slug: slugProp,
}: CategoryPageProps) {
  // AFTER
  const { slug: slugParam } = useParams<{ slug: string }>();
  const slug = slugProp !== undefined ? slugProp : (slugParam ?? "");

  const [searchParams, setSearchParams] = useSearchParams();
  const searchQ = searchParams.get("q") ?? "";

  // Selected brands live in the URL (?brand=nike,adidas) so filtered pages are
  // shareable and the home-page brand strip can link straight to them.
  const selectedBrands = (searchParams.get("brand") ?? "")
    .split(",")
    .filter(Boolean);
  const { data: brands = [] } = useBrands();

  const toggleBrand = (brandSlug: string) => {
    const next = selectedBrands.includes(brandSlug)
      ? selectedBrands.filter((b) => b !== brandSlug)
      : [...selectedBrands, brandSlug];
    const params = new URLSearchParams(searchParams);
    if (next.length) params.set("brand", next.join(","));
    else params.delete("brand");
    setSearchParams(params, { replace: true });
  };

  const clearBrands = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("brand");
    setSearchParams(params, { replace: true });
  };

  const [sort, setSort] = useState("newest");
  const [filterOpen, setFilterOpen] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [newOnly, setNewOnly] = useState(false);

  const { data: products, isLoading } = useProducts({
    category: searchQ ? "" : slug, // don't filter by category when searching
    ...(selectedBrands.length > 0 && { brand: selectedBrands.join(",") }),
    ...(onSaleOnly && { sale: true }),
    ...(newOnly && { isNew: true }),
    ...(searchQ && { q: searchQ }),
  });

  const sorted = [...((products as Product[]) ?? [])].sort((a, b) => {
    if (sort === "price_asc") return a.price - b.price;
    if (sort === "price_desc") return b.price - a.price;
    if (sort === "sale") return (b.salePrice ? 1 : 0) - (a.salePrice ? 1 : 0);
    return 0; // newest — backend already sorts by createdAt desc
  });

  // AFTER
  const categoryName = searchQ
    ? `Results for "${searchQ}"`
    : slug
      ? slug
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ")
      : "Shop Collection";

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
            Collection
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
              {categoryName}
            </h1>
            {!isLoading && (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                }}
              >
                {sorted.length} {sorted.length === 1 ? "piece" : "pieces"}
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
          {/* Filters */}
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

            {/* Active filters */}
            {onSaleOnly && (
              <button
                onClick={() => setOnSaleOnly(false)}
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
                Sale <X size={9} strokeWidth={2} />
              </button>
            )}
            {selectedBrands.map((bSlug) => (
              <button
                key={bSlug}
                onClick={() => toggleBrand(bSlug)}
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
                {brands.find((b) => b.slug === bSlug)?.name ?? bSlug}{" "}
                <X size={9} strokeWidth={2} />
              </button>
            ))}
            {newOnly && (
              <button
                onClick={() => setNewOnly(false)}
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
                New <X size={9} strokeWidth={2} />
              </button>
            )}
          </div>

          {/* Sort */}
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
                <option
                  key={o.value}
                  value={o.value}
                  style={{ backgroundColor: "var(--surface-card)" }}
                >
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter panel */}
        {filterOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-wrap items-center gap-x-6 gap-y-4 mb-8 overflow-hidden"
            style={{
              borderBottom: "1px solid var(--border-gold)",
              paddingBottom: 20,
            }}
          >
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onSaleOnly}
                onChange={(e) => setOnSaleOnly(e.target.checked)}
                style={{ accentColor: "var(--gold)" }}
              />
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "11px",
                  letterSpacing: "0.1em",
                }}
              >
                On Sale
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newOnly}
                onChange={(e) => setNewOnly(e.target.checked)}
                style={{ accentColor: "var(--gold)" }}
              />
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "11px",
                  letterSpacing: "0.1em",
                }}
              >
                New Arrivals
              </span>
            </label>

            {brands.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-secondary)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                  }}
                  className="uppercase mr-1"
                >
                  Brand
                </span>
                {brands.map((b) => {
                  const active = selectedBrands.includes(b.slug);
                  return (
                    <button
                      key={b.id}
                      onClick={() => toggleBrand(b.slug)}
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: "11px",
                        letterSpacing: "0.08em",
                        padding: "6px 14px",
                        color: active ? "var(--surface-base)" : "var(--text-secondary)",
                        backgroundColor: active ? "var(--gold)" : "transparent",
                        border: "1px solid var(--border-gold-strong)",
                      }}
                      className="transition-colors duration-200"
                    >
                      {b.name}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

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
                    height: 12,
                    backgroundColor: "var(--surface-card)",
                    width: "70%",
                    marginBottom: 8,
                    animation: "pulse 2s infinite",
                  }}
                />
                <div
                  style={{
                    height: 10,
                    backgroundColor: "var(--surface-card)",
                    width: "40%",
                    animation: "pulse 2s infinite",
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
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
              {searchQ ? `No results for "${searchQ}"` : "No pieces found"}
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-tertiary)",
                fontSize: "13px",
              }}
            >
              {searchQ
                ? "Try a different search term"
                : "Try adjusting your filters"}
            </p>
            <button
              onClick={() => {
                setOnSaleOnly(false);
                setNewOnly(false);
                clearBrands();
              }}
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
            {sorted.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={onProductClick ?? (() => {})}
                onAddToCart={onAddToCart ?? (() => {})}
                onWishlist={onWishlist ?? (() => {})}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
