import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart } from "lucide-react";
import { useWishlist } from "../../hooks/useWishlist";
import { toast } from "sonner";

// Matches your Prisma Product model exactly
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  salePrice?: number | null;
  images: string[];
  isNew: boolean;
  isFeatured: boolean;
  category: { id: string; name: string; slug: string };
  brand?: { id: string; name: string; slug: string } | null;
  variants: { id: string; size: string; color: string; stock: number }[];
  reviews?: { id: string; rating: number; comment: string }[];
}

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onWishlist: (product: Product) => void;
}

export function ProductCard({
  product,
  onClick,
  onAddToCart,
  onWishlist,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);
  const cycleRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const { data: wishlistItems } = useWishlist();
  const wishlisted =
    (wishlistItems as any[])?.some((item) => item.product?.id === product.id) ??
    false;

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (wishlisted) {
      toast("Already in your wishlist", {
        icon: "♡",
        style: {
          background: "var(--surface-card)",
          border: "1px solid var(--border-gold)",
          color: "var(--text-secondary)",
          fontFamily: "var(--font-body)",
          fontSize: "13px",
          borderRadius: 0,
        },
      });
      return;
    }
    onWishlist(product);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
  };

  const discount = product.salePrice
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : null;

  const colors = [...new Set(product.variants?.map((v) => v.color) ?? [])];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="relative group cursor-pointer"
      onMouseEnter={() => {
        setHovered(true);
        if (product.images.length > 1) {
          cycleRef.current = setInterval(() => {
            setImgIndex((prev) => (prev + 1) % product.images.length);
          }, 1200);
        }
      }}
      onMouseLeave={() => {
        setHovered(false);
        if (cycleRef.current) {
          clearInterval(cycleRef.current);
          cycleRef.current = null;
        }
        setImgIndex(0);
      }}
      onClick={() => onClick(product)}
    >
      {/* Image container */}
      <div
        className="relative overflow-hidden aspect-[3/4] mb-4"
        style={{ backgroundColor: "var(--surface-card)" }}
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={imgIndex}
            src={product.images[imgIndex] ?? ""}
            alt={product.name}
            className="w-full h-full object-cover absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, scale: hovered ? 1.04 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </AnimatePresence>

        {/* Category tag — fixed colors (not theme vars) since it always sits on a photo, not the page background */}
        <div
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "9px",
            letterSpacing: "0.2em",
            color: "rgba(245,240,235,0.95)",
            backgroundColor: "rgba(14,14,14,0.55)",
            backdropFilter: "blur(4px)",
            WebkitBackdropFilter: "blur(4px)",
            border: "1px solid var(--border-gold)",
          }}
          className="absolute top-3 left-3 uppercase px-2 py-1"
        >
          {product.category?.name}
        </div>

        {/* Badge */}
        {(product.isNew || discount) && (
          <div
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "9px",
              letterSpacing: "0.15em",
              color: "var(--surface-base)",
              backgroundColor: "var(--gold)",
            }}
            className="absolute top-3 right-10 uppercase px-2 py-1"
          >
            {discount ? `-${discount}%` : "New"}
          </div>
        )}

        {/* Wishlist */}
        <button
          onClick={handleWishlist}
          className="absolute top-3 right-3 transition-all duration-300"
          style={{
            color: wishlisted ? "var(--gold)" : "rgba(245,240,235,0.7)",
          }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            size={16}
            strokeWidth={1.5}
            fill={wishlisted ? "var(--gold)" : "none"}
          />
        </button>

        {/* Quick Add */}
        <AnimatePresence>
          {hovered && (
            <motion.button
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={handleQuickAdd}
              style={{
                backgroundColor: "var(--gold)",
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
              }}
              className="absolute bottom-0 left-0 right-0 py-3 uppercase font-medium"
            >
              Quick Add
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Info */}
      <div>
        {product.brand && (
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-secondary)",
              fontSize: "10px",
              letterSpacing: "0.25em",
            }}
            className="uppercase mb-1"
          >
            {product.brand.name}
          </p>
        )}
        <p
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--text-primary)",
            fontSize: "17px",
          }}
          className="font-light mb-1 leading-snug"
        >
          {product.name}
        </p>
        <div className="flex items-center gap-3 mb-3">
          <span
            style={{
              color: "var(--gold)",
              fontFamily: "var(--font-body)",
              fontSize: "14px",
            }}
          >
            ${(product.salePrice ?? product.price).toLocaleString()}
          </span>
          {product.salePrice && (
            <span
              style={{
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "13px",
                textDecoration: "line-through",
              }}
            >
              ${product.price.toLocaleString()}
            </span>
          )}
        </div>
        {/* Color swatches */}
        <div className="flex gap-2">
          {colors.slice(0, 5).map((color, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full border border-[var(--border-gold-strong)] cursor-pointer hover:border-[var(--gold)] transition-colors duration-200"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
