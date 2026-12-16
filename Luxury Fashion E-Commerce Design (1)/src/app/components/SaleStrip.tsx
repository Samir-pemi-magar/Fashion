import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { useSaleProducts } from "../../hooks/useProducts";
import type { Product } from "./ProductCard";

const FALLBACK_SALE: Product[] = [
  {
    id: "f1",
    name: "Wool Midi Coat",
    slug: "wool-midi-coat",
    price: 1100,
    salePrice: 680,
    images: [
      "https://images.unsplash.com/photo-1621444449288-7c930391fe0d?w=400&h=500&fit=crop&auto=format",
    ],
    category: { id: "c1", name: "Outerwear", slug: "outerwear" },
    description: "",
    isNew: false,
    isFeatured: false,
    variants: [],
  },
  {
    id: "f2",
    name: "Silk Slip Dress",
    slug: "silk-slip-dress",
    price: 690,
    salePrice: 420,
    images: [
      "https://images.unsplash.com/photo-1580478491436-fd6a937acc9e?w=400&h=500&fit=crop&auto=format",
    ],
    category: { id: "c2", name: "Dresses", slug: "dresses" },
    description: "",
    isNew: false,
    isFeatured: false,
    variants: [],
  },
  {
    id: "f3",
    name: "Cashmere Turtleneck",
    slug: "cashmere-turtleneck",
    price: 480,
    salePrice: 290,
    images: [
      "https://images.unsplash.com/photo-1699378999301-8c88a6a237d9?w=400&h=500&fit=crop&auto=format",
    ],
    category: { id: "c3", name: "Knitwear", slug: "knitwear" },
    description: "",
    isNew: false,
    isFeatured: false,
    variants: [],
  },
  {
    id: "f4",
    name: "Cropped Blazer",
    slug: "cropped-blazer",
    price: 850,
    salePrice: 510,
    images: [
      "https://images.unsplash.com/photo-1723734819939-82102de5fca3?w=400&h=500&fit=crop&auto=format",
    ],
    category: { id: "c4", name: "Tailoring", slug: "tailoring" },
    description: "",
    isNew: false,
    isFeatured: false,
    variants: [],
  },
];

function useCountdown() {
  const getSecondsUntilMidnight = () => {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    return Math.floor((midnight.getTime() - now.getTime()) / 1000);
  };

  const [remaining, setRemaining] = useState(getSecondsUntilMidnight() * 1000);

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining(getSecondsUntilMidnight() * 1000);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const h = Math.floor(remaining / 3600000);
  const m = Math.floor((remaining % 3600000) / 60000);
  const s = Math.floor((remaining % 60000) / 1000);
  return { h, m, s };
}

function SkeletonCard() {
  return (
    <div className="flex-shrink-0" style={{ width: 220 }}>
      <div
        style={{
          height: 280,
          backgroundColor: "var(--surface-card)",
          animation: "pulse 2s infinite",
        }}
        className="mb-3"
      />
      <div
        style={{
          height: 10,
          backgroundColor: "var(--surface-card)",
          width: "60%",
          marginBottom: 8,
          animation: "pulse 2s infinite",
        }}
      />
      <div
        style={{
          height: 14,
          backgroundColor: "var(--surface-card)",
          width: "80%",
          marginBottom: 8,
          animation: "pulse 2s infinite",
        }}
      />
      <div
        style={{
          height: 14,
          backgroundColor: "var(--surface-card)",
          width: "40%",
          animation: "pulse 2s infinite",
        }}
      />
    </div>
  );
}

// FIX: Props are now required — omitting them was why clicks did nothing.
// The parent must pass both handlers (see HomePage/StorePage usage).
interface SaleStripProps {
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product, qty: number, size: string) => void;
}

export function SaleStrip({ onProductClick, onAddToCart }: SaleStripProps) {
  const { h, m, s } = useCountdown();
  const { data: rawSaleProducts, isLoading } = useSaleProducts();
  const saleProducts: Product[] = (rawSaleProducts as Product[])?.length
    ? (rawSaleProducts as Product[])
    : FALLBACK_SALE;

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <section
      style={{
        backgroundColor: "var(--surface-elevated)",
        borderTop: "1px solid var(--border-gold)",
        borderBottom: "1px solid var(--border-gold)",
      }}
      className="py-12"
    >
      <div className="px-6 md:px-12 max-w-[1440px] mx-auto">
        {/* Header row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <p
              style={{
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.35em",
              }}
              className="uppercase mb-2"
            >
              Limited Time
            </p>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
              }}
              className="text-4xl font-light"
            >
              End of Season Sale
            </h2>
          </div>

          {/* Countdown */}
          <div className="flex items-center gap-1">
            <span
              style={{
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "11px",
                letterSpacing: "0.2em",
              }}
              className="uppercase mr-3"
            >
              Sale ends in
            </span>
            {[
              { val: h, label: "HRS" },
              { val: m, label: "MIN" },
              { val: s, label: "SEC" },
            ].map(({ val, label }, i) => (
              <div key={label} className="flex items-center gap-1">
                <div
                  style={{
                    backgroundColor: "var(--surface-card)",
                    border: "1px solid var(--border-gold-strong)",
                    minWidth: 52,
                  }}
                  className="flex flex-col items-center px-3 py-2"
                >
                  <span
                    style={{
                      color: "var(--gold)",
                      fontFamily: "var(--font-body)",
                      fontSize: "22px",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {String(val).padStart(2, "0")}
                  </span>
                  <span
                    style={{
                      color: "var(--text-secondary)",
                      fontFamily: "var(--font-body)",
                      fontSize: "8px",
                      letterSpacing: "0.15em",
                    }}
                  >
                    {label}
                  </span>
                </div>
                {i < 2 && (
                  <span
                    style={{
                      color: "var(--gold)",
                      fontSize: "18px",
                      marginBottom: 8,
                    }}
                  >
                    :
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Horizontal scroll */}
        <div
          className="flex gap-4 overflow-x-auto pb-4"
          style={
            {
              scrollSnapType: "x mandatory",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            } as React.CSSProperties
          }
        >
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : saleProducts.map((product) => {
                const displayPrice = product.salePrice ?? product.price;
                const pct = product.salePrice
                  ? Math.round(
                      ((product.price - product.salePrice) / product.price) *
                        100,
                    )
                  : 0;
                const image = product.images?.[0] ?? "";

                return (
                  <motion.div
                    key={product.id}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.3 }}
                    className="flex-shrink-0 cursor-pointer"
                    style={{ width: 220, scrollSnapAlign: "start" }}
                    onMouseEnter={() => setHoveredId(product.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    // FIX: was onProductClick?.(product) — the ?. meant it
                    // silently no-oped whenever the prop wasn't passed.
                    onClick={() => onProductClick(product)}
                  >
                    <div
                      className="relative overflow-hidden mb-3"
                      style={{
                        height: 280,
                        backgroundColor: "var(--surface-card)",
                      }}
                    >
                      <img
                        src={image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500"
                        style={{
                          transform:
                            hoveredId === product.id
                              ? "scale(1.05)"
                              : "scale(1)",
                          transition: "transform 0.5s ease",
                        }}
                      />
                      {pct > 0 && (
                        <div
                          style={{
                            position: "absolute",
                            top: 10,
                            left: 10,
                            backgroundColor: "var(--gold)",
                            color: "var(--surface-base)",
                            fontFamily: "var(--font-body)",
                            fontSize: "9px",
                            letterSpacing: "0.15em",
                            padding: "3px 8px",
                          }}
                        >
                          -{pct}%
                        </div>
                      )}

                      {/* Quick Add — opens the modal so the user can pick
                          a size before adding. Falls back to first variant
                          size if the product has no variants. */}
                      <AnimatePresence>
                        {hoveredId === product.id && (
                          <motion.button
                            initial={{ y: 16, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 16, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              // FIX: was onAddToCart?.(product) which (a) silently
                              // no-oped and (b) sent no qty/size. Now opens the
                              // modal so the user can select size + quantity first.
                              onProductClick(product);
                            }}
                            style={{
                              backgroundColor: "var(--gold)",
                              color: "var(--surface-base)",
                              fontFamily: "var(--font-body)",
                              fontSize: "10px",
                              letterSpacing: "0.2em",
                              position: "absolute",
                              bottom: 0,
                              left: 0,
                              right: 0,
                            }}
                            className="py-3 uppercase font-medium flex items-center justify-center gap-2"
                          >
                            <ShoppingBag size={12} strokeWidth={1.5} /> Add to
                            Cart
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>

                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "9px",
                        letterSpacing: "0.2em",
                      }}
                      className="uppercase mb-1"
                    >
                      {product.category?.name}
                    </p>
                    <p
                      style={{
                        fontFamily: "var(--font-display)",
                        color: "var(--text-primary)",
                        fontSize: "16px",
                      }}
                      className="font-light mb-2 leading-snug"
                    >
                      {product.name}
                    </p>
                    <div className="flex items-center gap-3">
                      <span
                        style={{
                          color: "var(--gold)",
                          fontFamily: "var(--font-body)",
                          fontSize: "15px",
                        }}
                      >
                        ${displayPrice.toLocaleString()}
                      </span>
                      {product.salePrice && (
                        <span
                          style={{
                            color: "var(--text-tertiary)",
                            fontFamily: "var(--font-body)",
                            fontSize: "13px",
                            textDecoration: "line-through",
                          }}
                        >
                          ${product.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
        </div>
      </div>
    </section>
  );
}
