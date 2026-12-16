import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  ChevronDown,
  Check,
} from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useLookbookDetail } from "../../hooks/useLookbook";
import { useWishlist } from "../../hooks/useWishlist";

interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number | null;
  images: string[];
  isNew: boolean;
  variants: ProductVariant[];
  category: { id: string; name: string; slug: string };
}

interface LookbookDetail {
  id: string;
  title: string;
  season: string;
  image: string;
  products: Product[];
}

const FALLBACK: LookbookDetail = {
  id: "1",
  title: "Autumn Silence",
  season: "AW25",
  image:
    "https://images.unsplash.com/photo-1770062421988-7929b4748e29?w=1400&h=1800&fit=crop&auto=format",
  products: [
    {
      id: "p1",
      name: "Wool Oversized Blazer",
      slug: "wool-oversized-blazer",
      price: 485,
      salePrice: null,
      images: [
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&h=700&fit=crop",
      ],
      isNew: true,
      category: { id: "c1", name: "Women", slug: "women" },
      variants: [
        { id: "v1", size: "XS", color: "Charcoal", stock: 2 },
        { id: "v2", size: "S", color: "Charcoal", stock: 4 },
        { id: "v3", size: "M", color: "Charcoal", stock: 3 },
        { id: "v4", size: "L", color: "Charcoal", stock: 1 },
      ],
    },
    {
      id: "p2",
      name: "Pleated Wide Trousers",
      slug: "pleated-wide-trousers",
      price: 220,
      salePrice: 176,
      images: [
        "https://images.unsplash.com/photo-1594938298603-c8148c4b4f35?w=500&h=700&fit=crop",
      ],
      isNew: false,
      category: { id: "c1", name: "Women", slug: "women" },
      variants: [
        { id: "v5", size: "XS", color: "Stone", stock: 3 },
        { id: "v6", size: "S", color: "Stone", stock: 2 },
        { id: "v7", size: "M", color: "Stone", stock: 0 },
        { id: "v8", size: "L", color: "Stone", stock: 1 },
      ],
    },
    {
      id: "p3",
      name: "Leather Derby Shoes",
      slug: "leather-derby-shoes",
      price: 340,
      salePrice: null,
      images: [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=700&fit=crop",
      ],
      isNew: false,
      category: { id: "c2", name: "Accessories", slug: "accessories" },
      variants: [
        { id: "v9", size: "38", color: "Black", stock: 2 },
        { id: "v10", size: "39", color: "Black", stock: 1 },
        { id: "v11", size: "40", color: "Black", stock: 3 },
        { id: "v12", size: "41", color: "Black", stock: 2 },
      ],
    },
    {
      id: "p4",
      name: "Structured Crossbody",
      slug: "structured-crossbody",
      price: 295,
      salePrice: null,
      images: [
        "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&h=700&fit=crop",
      ],
      isNew: true,
      category: { id: "c2", name: "Accessories", slug: "accessories" },
      variants: [
        { id: "v13", size: "One Size", color: "Tan", stock: 5 },
        { id: "v14", size: "One Size", color: "Black", stock: 3 },
      ],
    },
  ],
};

// ─── Product Card ─────────────────────────────────────────────────────────────

function ProductCard({
  product,
  large = false,
  delayed = false,
}: {
  product: Product;
  large?: boolean;
  delayed?: boolean;
}) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    null,
  );
  const [sizeOpen, setSizeOpen] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [hovered, setHovered] = useState(false);

  const cart: {
    addItem?: (item: {
      productId: string;
      variantId: string;
      name: string;
      price: number;
      image: string;
      size: string;
      color: string;
      quantity: number;
    }) => void;
  } = {};

  const sizes = product.variants
    .map((v) => v.size)
    .filter((s, i, arr) => arr.indexOf(s) === i);

  const handleAddToCart = () => {
    if (!selectedVariant) {
      setSizeOpen(true);
      return;
    }
    cart.addItem?.({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      price: product.salePrice ?? product.price,
      image: product.images[0],
      size: selectedVariant.size,
      color: selectedVariant.color,
      quantity: 1,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlist = () => setInWishlist((v) => !v);
  const isOutOfStock = !!selectedVariant && (selectedVariant?.stock ?? 0) === 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
        delay: delayed ? 0.18 : 0,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position: "relative" }}
    >
      {/* Image container */}
      <Link
        to={`/product/${product.slug}`}
        style={{
          display: "block",
          position: "relative",
          overflow: "hidden",
          aspectRatio: large ? "2/3" : "3/4",
          backgroundColor: "#141210",
        }}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center top",
            transition: "transform 0.6s cubic-bezier(0.22,1,0.36,1)",
            transform: hovered ? "scale(1.03)" : "scale(1)",
            imageRendering: "auto",
          }}
        />

        {/* Subtle vignette */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(14,14,14,0.45) 0%, transparent 45%)",
            pointerEvents: "none",
          }}
        />

        {/* Badges */}
        {product.isNew && (
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              backgroundColor: "var(--gold)",
              color: "var(--surface-base)",
              fontFamily: "var(--font-body)",
              fontSize: "8px",
              letterSpacing: "0.3em",
              padding: "4px 10px",
            }}
          >
            NEW
          </div>
        )}
        {product.salePrice && (
          <div
            style={{
              position: "absolute",
              top: 16,
              left: product.isNew ? "auto" : 16,
              right: product.isNew ? 16 : "auto",
              backgroundColor: "rgba(42,26,26,0.85)",
              color: "#e07060",
              fontFamily: "var(--font-body)",
              fontSize: "8px",
              letterSpacing: "0.2em",
              padding: "4px 10px",
              border: "1px solid rgba(224,112,96,0.3)",
              backdropFilter: "blur(6px)",
            }}
          >
            SALE
          </div>
        )}

        {/* Wishlist — always visible on mobile, hover on desktop */}
        <motion.button
          onClick={(e) => {
            e.preventDefault();
            handleWishlist();
          }}
          animate={{ opacity: hovered || inWishlist ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            backgroundColor: "rgba(14,14,14,0.6)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid var(--border-gold)",
          }}
        >
          <Heart
            size={13}
            strokeWidth={1.5}
            fill={inWishlist ? "var(--gold)" : "none"}
            color={inWishlist ? "var(--gold)" : "var(--text-primary)"}
          />
        </motion.button>

        {/* Slide-up CTA overlay on hover */}
        <motion.div
          animate={{ y: hovered ? 0 : 16, opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "12px 16px 16px",
          }}
        >
          {/* Size selector */}
          <div style={{ position: "relative", marginBottom: 8 }}>
            <button
              onClick={(e) => {
                e.preventDefault();
                setSizeOpen((v) => !v);
              }}
              style={{
                width: "100%",
                border: `1px solid ${sizeOpen ? "var(--border-gold-strong)" : "var(--border-gold)"}`,
                backgroundColor: "rgba(14,14,14,0.85)",
                color: selectedVariant
                  ? "var(--text-primary)"
                  : "rgba(245,240,235,0.6)",
                fontFamily: "var(--font-body)",
                fontSize: "9px",
                letterSpacing: "0.18em",
                padding: "9px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "pointer",
              }}
            >
              <span className="uppercase">
                {selectedVariant ? selectedVariant.size : "Select Size"}
              </span>
              <ChevronDown
                size={11}
                strokeWidth={1.5}
                style={{
                  transform: sizeOpen ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s",
                  color: "var(--gold)",
                }}
              />
            </button>

            <AnimatePresence>
              {sizeOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  style={{
                    position: "absolute",
                    bottom: "100%",
                    left: 0,
                    right: 0,
                    backgroundColor: "rgba(14,14,14,0.97)",
                    border: "1px solid var(--border-gold-strong)",
                    zIndex: 30,
                    maxHeight: 160,
                    overflowY: "auto",
                    marginBottom: 2,
                  }}
                >
                  {sizes.map((size) => {
                    const variant = product.variants.find(
                      (v) => v.size === size,
                    );
                    const outOfStock = (variant?.stock ?? 0) === 0;
                    return (
                      <button
                        key={size}
                        onClick={(e) => {
                          e.preventDefault();
                          if (!outOfStock && variant) {
                            setSelectedVariant(variant);
                            setSizeOpen(false);
                          }
                        }}
                        disabled={outOfStock}
                        style={{
                          width: "100%",
                          padding: "9px 14px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontFamily: "var(--font-body)",
                          fontSize: "9px",
                          letterSpacing: "0.15em",
                          color: outOfStock
                            ? "var(--text-tertiary)"
                            : "var(--text-primary)",
                          backgroundColor:
                            selectedVariant?.size === size
                              ? "var(--border-gold)"
                              : "transparent",
                          cursor: outOfStock ? "not-allowed" : "pointer",
                          textAlign: "left",
                        }}
                      >
                        <span className="uppercase">{size}</span>
                        <span
                          style={{
                            fontSize: "8px",
                            color: outOfStock
                              ? "var(--text-tertiary)"
                              : "var(--text-secondary)",
                          }}
                        >
                          {outOfStock ? "Sold Out" : `${variant?.stock} left`}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Add to cart */}
          <button
            onClick={(e) => {
              e.preventDefault();
              handleAddToCart();
            }}
            disabled={isOutOfStock}
            style={{
              width: "100%",
              backgroundColor: addedToCart
                ? "var(--border-gold-strong)"
                : isOutOfStock
                  ? "rgba(14,14,14,0.6)"
                  : "var(--gold)",
              color: addedToCart
                ? "var(--gold)"
                : isOutOfStock
                  ? "var(--text-tertiary)"
                  : "var(--surface-base)",
              fontFamily: "var(--font-body)",
              fontSize: "9px",
              letterSpacing: "0.25em",
              padding: "10px 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              border: addedToCart
                ? "1px solid var(--border-gold-strong)"
                : isOutOfStock
                  ? "1px solid rgba(58,52,48,0.5)"
                  : "none",
              cursor: isOutOfStock ? "not-allowed" : "pointer",
              transition: "all 0.2s ease",
            }}
            className="uppercase"
          >
            {addedToCart ? (
              <>
                <Check size={11} strokeWidth={2} /> Added
              </>
            ) : isOutOfStock ? (
              "Out of Stock"
            ) : (
              <>
                <ShoppingBag size={11} strokeWidth={1.5} /> Add to Bag
              </>
            )}
          </button>
        </motion.div>
      </Link>

      {/* Below-image details */}
      <div style={{ paddingTop: 16, paddingBottom: 4 }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.15em",
                marginBottom: 4,
              }}
              className="uppercase"
            >
              {product.category.name}
            </p>
            <Link
              to={`/product/${product.slug}`}
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                fontSize: large ? "18px" : "15px",
                lineHeight: 1.25,
                fontWeight: 300,
                display: "block",
              }}
              className="hover:text-[var(--gold)] transition-colors duration-200"
            >
              {product.name}
            </Link>
          </div>

          <div style={{ textAlign: "right", flexShrink: 0, paddingTop: 2 }}>
            {product.salePrice ? (
              <>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "#e07060",
                    fontSize: "13px",
                  }}
                >
                  ${product.salePrice}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-tertiary)",
                    fontSize: "10px",
                    textDecoration: "line-through",
                  }}
                >
                  ${product.price}
                </p>
              </>
            ) : (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "rgba(245,240,235,0.65)",
                  fontSize: "13px",
                }}
              >
                ${product.price}
              </p>
            )}
          </div>
        </div>

        {/* Thin gold accent line that grows on hover */}
        <motion.div
          animate={{ width: hovered ? "100%" : "0%" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          style={{
            height: 1,
            backgroundColor: "var(--border-gold-strong)",
            marginTop: 12,
          }}
        />
      </div>
    </motion.article>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function LookbookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: rawData, isLoading } = useLookbookDetail(id);

  const lookbook: LookbookDetail =
    rawData && typeof rawData === "object" && "id" in (rawData as object)
      ? {
          id: (rawData as any).id,
          title: (rawData as any).title,
          season: (rawData as any).season,
          image: (rawData as any).image,
          products: Array.isArray((rawData as any).products)
            ? (rawData as any).products
            : [],
        }
      : FALLBACK;

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "var(--surface-base)",
        }}
      >
        <div
          style={{
            width: 1,
            height: 52,
            backgroundColor: "var(--gold)",
            animation: "pulse 1.5s infinite",
          }}
        />
      </div>
    );
  }

  const [heroProduct, secondProduct, ...restProducts] =
    lookbook.products.length > 0 ? lookbook.products : [];

  return (
    <div
      style={{
        backgroundColor: "var(--surface-base)",
        color: "var(--text-primary)",
        minHeight: "100vh",
      }}
    >
      {/* ── Full-bleed Hero ──────────────────────────────────────────────── */}
      <section
        style={{
          position: "relative",
          width: "100%",
          height: "100vh",
          minHeight: 600,
          overflow: "hidden",
        }}
      >
        {/* Hero image */}
        <motion.img
          src={lookbook.image}
          alt={lookbook.title}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 20%",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.0, ease: "easeOut" }}
        />

        {/* Deep gradient — bottom-heavy so text is legible */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(14,14,14,0.88) 0%, rgba(14,14,14,0.35) 40%, rgba(14,14,14,0.08) 70%, transparent 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Top nav strip */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            padding: "28px 40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background:
              "linear-gradient(to bottom, rgba(14,14,14,0.5) 0%, transparent 100%)",
          }}
        >
          <Link
            to="/lookbook"
            style={{
              color: "rgba(245,240,235,0.7)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.22em",
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
            }}
            className="uppercase hover:text-[var(--gold)] transition-colors duration-200"
          >
            <ArrowLeft size={12} strokeWidth={1.5} /> All Looks
          </Link>

          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--gold)",
              fontSize: "9px",
              letterSpacing: "0.35em",
            }}
            className="uppercase"
          >
            Velour — AW 2025
          </p>
        </div>

        {/* Bottom text block — anchored to bottom-left */}
        <motion.div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: "0 40px 52px",
            maxWidth: 720,
          }}
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        >
          {/* Season tag */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                width: 28,
                height: 1,
                backgroundColor: "var(--gold)",
              }}
            />
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--gold)",
                fontSize: "10px",
                letterSpacing: "0.4em",
              }}
              className="uppercase"
            >
              {lookbook.season} — Editorial
            </p>
          </div>

          {/* Title */}
          <h1
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              fontSize: "clamp(44px, 7vw, 96px)",
              lineHeight: 1.0,
              fontWeight: 300,
              letterSpacing: "-0.02em",
              marginBottom: 28,
            }}
          >
            {lookbook.title}
          </h1>

          {/* CTA row */}
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <a
              href="#shop"
              style={{
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                fontSize: "9px",
                letterSpacing: "0.3em",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                backgroundColor: "var(--gold)",
                padding: "13px 28px",
                textDecoration: "none",
              }}
              className="uppercase hover:bg-[#d4b560] transition-colors duration-200"
            >
              Shop This Look
            </a>

            {lookbook.products.length > 0 && (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "rgba(245,240,235,0.4)",
                  fontSize: "10px",
                  letterSpacing: "0.18em",
                }}
                className="uppercase"
              >
                {lookbook.products.length}{" "}
                {lookbook.products.length === 1 ? "piece" : "pieces"}
              </p>
            )}
          </div>
        </motion.div>
      </section>

      {/* ── Editorial interlude ───────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{
          padding: "72px 40px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          borderBottom: "1px solid var(--border-gold)",
        }}
      >
        {/* Ornamental rule */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            width: "100%",
            maxWidth: 560,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "var(--border-gold)",
            }}
          />
          <div
            style={{
              width: 4,
              height: 4,
              backgroundColor: "var(--gold)",
              transform: "rotate(45deg)",
              flexShrink: 0,
            }}
          />
          <div
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "var(--border-gold)",
            }}
          />
        </div>

        <p
          style={{
            fontFamily: "var(--font-display)",
            color: "rgba(245,240,235,0.45)",
            fontSize: "clamp(13px, 1.6vw, 17px)",
            letterSpacing: "0.08em",
            textAlign: "center",
            lineHeight: 1.7,
            fontWeight: 300,
            fontStyle: "italic",
            maxWidth: 480,
          }}
        >
          Quiet confidence in every thread — each piece chosen for how it lives
          beyond the season.
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            width: "100%",
            maxWidth: 560,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "var(--border-gold)",
            }}
          />
          <div
            style={{
              width: 4,
              height: 4,
              backgroundColor: "var(--gold)",
              transform: "rotate(45deg)",
              flexShrink: 0,
            }}
          />
          <div
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "var(--border-gold)",
            }}
          />
        </div>
      </motion.section>

      {/* ── Shop the Look — staggered layout ─────────────────────────────── */}
      <section
        id="shop"
        style={{ maxWidth: 1440, margin: "0 auto", padding: "80px 40px 100px" }}
      >
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          style={{ marginBottom: 56 }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--gold)",
              fontSize: "9px",
              letterSpacing: "0.45em",
              marginBottom: 10,
            }}
            className="uppercase"
          >
            The Products
          </p>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <h2
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                fontSize: "clamp(26px, 3.5vw, 44px)",
                lineHeight: 1.05,
                fontWeight: 300,
              }}
            >
              Shop This Look
            </h2>
            <button
              onClick={() => navigate(-1)}
              style={{
                border: "1px solid var(--border-gold)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "9px",
                letterSpacing: "0.2em",
                padding: "9px 18px",
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                backgroundColor: "transparent",
                flexShrink: 0,
                marginBottom: 4,
              }}
              className="uppercase hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft size={11} strokeWidth={1.5} /> Back
            </button>
          </div>
        </motion.div>

        {/* Empty state */}
        {lookbook.products.length === 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 80,
              paddingBottom: 80,
              gap: 12,
            }}
          >
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-secondary)",
                fontSize: "22px",
                fontWeight: 300,
              }}
            >
              Products coming soon
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-tertiary)",
                fontSize: "10px",
                letterSpacing: "0.15em",
              }}
              className="uppercase"
            >
              This look is being curated
            </p>
          </div>
        )}

        {/* Staggered layout */}
        {lookbook.products.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 80 }}>
            {/* Row 1: large left + smaller right (for first 2 products) */}
            {heroProduct && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: 32,
                  alignItems: "end",
                }}
              >
                {/* Large card */}
                <div style={{ gridColumn: "span 1" }}>
                  <ProductCard product={heroProduct} large />
                </div>

                {/* Smaller card — offset downward on desktop */}
                {secondProduct && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                    }}
                  >
                    {/* Offset spacer — editorial asymmetry */}
                    <div
                      style={{
                        height: "clamp(0px, 12vw, 140px)",
                        flexShrink: 0,
                      }}
                    />
                    <ProductCard product={secondProduct} delayed />
                  </div>
                )}
              </div>
            )}

            {/* Row 2: 2-up equal grid for remaining products */}
            {restProducts.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                  gap: 32,
                }}
              >
                {restProducts.map((product, i) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    delayed={i % 2 === 1}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ── Footer nav ────────────────────────────────────────────────────── */}
      <div
        style={{
          borderTop: "1px solid var(--border-gold)",
          padding: "32px 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          maxWidth: 1440,
          margin: "0 auto",
        }}
      >
        <Link
          to="/lookbook"
          style={{
            color: "var(--text-secondary)",
            fontFamily: "var(--font-body)",
            fontSize: "9px",
            letterSpacing: "0.25em",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
          }}
          className="uppercase hover:text-[var(--gold)] transition-colors duration-200"
        >
          <ArrowLeft size={11} strokeWidth={1.5} /> View All Looks
        </Link>

        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-tertiary)",
            fontSize: "9px",
            letterSpacing: "0.2em",
          }}
          className="uppercase"
        >
          Velour — AW 2025
        </p>
      </div>
    </div>
  );
}
