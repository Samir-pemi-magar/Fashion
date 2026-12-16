import { motion } from "motion/react";
import { Heart, X, ShoppingBag } from "lucide-react";
import { useWishlist, useRemoveFromWishlist } from "../../hooks/useWishlist";
import { toast } from "sonner";

interface WishlistItem {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice?: number | null;
    images: string[];
    category: { name: string };
  };
}

interface WishlistPageProps {
  onAddToCart?: (product: any) => void;
  onProductClick?: (product: any) => void;
}

export function WishlistPage({
  onAddToCart,
  onProductClick,
}: WishlistPageProps) {
  const { data: wishlist, isLoading } = useWishlist();
  const { mutate: removeItem } = useRemoveFromWishlist();

  const handleRemove = (id: string, name: string) => {
    removeItem(id, {
      onSuccess: () => {
        toast(`${name} removed from wishlist`, {
          style: {
            background: "var(--surface-card)",
            border: "1px solid var(--border-gold)",
            color: "var(--text-secondary)",
            fontFamily: "var(--font-body)",
            fontSize: "12px",
            borderRadius: 0,
          },
        });
      },
    });
  };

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
            Saved Pieces
          </p>
          <div className="flex items-end justify-between">
            <h1
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                lineHeight: 1.1,
              }}
              className="text-5xl font-light"
            >
              Your Wishlist
            </h1>
            {!isLoading && wishlist?.length > 0 && (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                }}
              >
                {wishlist.length} {wishlist.length === 1 ? "piece" : "pieces"}
              </p>
            )}
          </div>
        </motion.div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i}>
                <div
                  style={{
                    aspectRatio: "3/4",
                    backgroundColor: "var(--surface-skeleton)",
                    animation: "pulse 2s infinite",
                    marginBottom: 16,
                  }}
                />
                <div
                  style={{
                    height: 12,
                    backgroundColor: "var(--surface-skeleton)",
                    width: "60%",
                    marginBottom: 8,
                    animation: "pulse 2s infinite",
                  }}
                />
                <div
                  style={{
                    height: 10,
                    backgroundColor: "var(--surface-skeleton)",
                    width: "40%",
                    animation: "pulse 2s infinite",
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && (!wishlist || wishlist.length === 0) && (
          <div className="flex flex-col items-center justify-center py-32 gap-6">
            <Heart
              size={48}
              strokeWidth={1}
              style={{ color: "var(--secondary)" }}
            />
            <div className="text-center">
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-secondary)",
                  fontSize: "24px",
                }}
                className="font-light mb-2"
              >
                Nothing saved yet
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-tertiary)",
                  fontSize: "13px",
                }}
              >
                Add pieces to your wishlist as you browse
              </p>
            </div>
            <a
              href="/"
              style={{
                border: "1px solid var(--border-gold-strong)",
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "12px 28px",
              }}
              className="uppercase hover:bg-[rgba(201,168,76,0.06)] transition-colors duration-300"
            >
              Browse Collection
            </a>
          </div>
        )}

        {/* Grid */}
        {!isLoading && wishlist?.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(wishlist as WishlistItem[]).map((item, i) => {
              const { product } = item;
              const displayPrice = product.salePrice ?? product.price;
              const image = product.images?.[0] ?? "";

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.5 }}
                  className="relative group"
                  onClick={() => onProductClick?.(product)}
                  style={{ cursor: onProductClick ? "pointer" : "default" }}
                >
                  {/* Image */}
                  <div
                    className="relative overflow-hidden aspect-[3/4] mb-4"
                    style={{ backgroundColor: "var(--surface-card)" }}
                  >
                    <motion.img
                      src={image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.04 }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                    />

                    {/* Category */}
                    <div
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: "9px",
                        letterSpacing: "0.2em",
                        color: "var(--text-primary)",
                        backgroundColor: "var(--overlay-image)",
                      }}
                      className="absolute top-3 left-3 uppercase px-2 py-1"
                    >
                      {product.category?.name}
                    </div>

                    {/* Remove from wishlist */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(item.id, product.name);
                      }}
                      style={{
                        position: "absolute",
                        top: 10,
                        right: 10,
                        color: "var(--gold)",
                        backgroundColor: "var(--overlay-image)",
                        padding: 6,
                      }}
                      className="hover:text-[var(--text-primary)] transition-colors duration-200"
                      aria-label="Remove from wishlist"
                    >
                      <X size={12} strokeWidth={1.5} />
                    </button>

                    {/* Add to cart overlay */}
                    <motion.button
                      initial={{ y: 16, opacity: 0 }}
                      whileHover={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.25 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToCart?.(product);
                      }}
                      style={{
                        backgroundColor: "var(--gold)",
                        color: "var(--primary-foreground)",
                        fontFamily: "var(--font-body)",
                        fontSize: "10px",
                        letterSpacing: "0.2em",
                      }}
                      className="absolute bottom-0 left-0 right-0 py-3 uppercase font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2"
                    >
                      <ShoppingBag size={12} strokeWidth={1.5} /> Add to Cart
                    </motion.button>
                  </div>

                  {/* Info */}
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
                  <div className="flex items-center gap-3">
                    <span
                      style={{
                        color: "var(--gold)",
                        fontFamily: "var(--font-body)",
                        fontSize: "14px",
                      }}
                    >
                      ${displayPrice.toLocaleString()}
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
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
