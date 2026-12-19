import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Minus, Heart, ChevronDown, Star } from "lucide-react";
import type { Product } from "./ProductCard";
import { useWishlist } from "../../hooks/useWishlist";
import { useProductReviews, useCreateReview } from "../../hooks/useReviews";
import { useMe } from "../../hooks/useAuth"; // adjust if your current-user hook lives elsewhere
import { toast } from "sonner";

export interface ProductWithShipping extends Product {
  shippingInfo?: string | null;
}

interface ProductModalProps {
  product: ProductWithShipping | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    qty: number,
    size: string,
    color: string,
  ) => void;
  onWishlist: (product: Product) => void;
  onRequireAuth?: () => void; // optional: open your AuthModal if user isn't logged in
}

interface Review {
  id: string;
  rating: number;
  comment: string;
  user: { name: string; avatarUrl?: string };
  createdAt?: string;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onWishlist,
  onRequireAuth,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState(0);
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  // Review form state
  const [reviewRating, setReviewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  const { data: wishlistItems } = useWishlist();
  const { data: currentUser } = useMe();
  const { data: reviews, isLoading: reviewsLoading } = useProductReviews(
    product?.id ?? "",
  );
  const { mutate: submitReview, isPending: submittingReview } =
    useCreateReview();

  const wishlisted =
    (wishlistItems as any[])?.some(
      (item) => item.product?.id === product?.id,
    ) ?? false;

  const sizes = [...new Set(product?.variants?.map((v) => v.size) ?? [])];
  const colors = [
    ...new Set(product?.variants?.map((v) => v.color).filter(Boolean) ?? []),
  ];

  const reviewList = (reviews as Review[]) ?? [];
  const alreadyReviewed = reviewList.some(
    (r) => (r as any).userId === (currentUser as any)?.id,
  );

  useEffect(() => {
    if (product) {
      setSelectedSize(sizes[0] ?? "");
      setQty(1);
      setSelectedColor(0);
      setOpenAccordion(null);
      setReviewRating(0);
      setHoverRating(0);
      setReviewComment("");
    }
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      onRequireAuth?.();
      toast("Please sign in to leave a review", {
        style: {
          background: "var(--surface-card)",
          border: "1px solid var(--border-gold)",
          color: "var(--text-secondary)",
          fontFamily: "var(--font-body)",
          fontSize: "12px",
          borderRadius: 0,
        },
      });
      return;
    }

    if (reviewRating < 1 || !reviewComment.trim()) {
      toast("Please add a rating and a comment", {
        style: {
          background: "var(--surface-card)",
          border: "1px solid var(--border-gold)",
          color: "var(--text-secondary)",
          fontFamily: "var(--font-body)",
          fontSize: "12px",
          borderRadius: 0,
        },
      });
      return;
    }

    submitReview(
      {
        productId: product!.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      },
      {
        onSuccess: () => {
          setReviewRating(0);
          setReviewComment("");
          toast("Review submitted — thank you!", {
            style: {
              background: "var(--surface-card)",
              border: "1px solid var(--border-gold-strong)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-body)",
              fontSize: "12px",
              borderRadius: 0,
            },
          });
        },
        onError: (err: any) => {
          toast(err?.response?.data?.message || "Could not submit review", {
            style: {
              background: "var(--surface-card)",
              border: "1px solid rgba(201,76,76,0.5)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-body)",
              fontSize: "12px",
              borderRadius: 0,
            },
          });
        },
      },
    );
  };

  const accordionItems = [
    ...(product?.description
      ? [
          {
            key: "details",
            label: "Product Details",
            content: product.description,
          },
        ]
      : []),
    ...(product?.shippingInfo
      ? [
          {
            key: "shipping",
            label: "Shipping & Returns",
            content: product.shippingInfo,
          },
        ]
      : []),
  ];

  const image = product?.images?.[0] ?? "";
  const displayPrice = product ? (product.salePrice ?? product.price) : 0;

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: "var(--overlay-backdrop)" }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 20 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed inset-4 md:inset-12 z-50 overflow-auto"
            style={{
              backgroundColor: "var(--surface-base)",
              border: "1px solid var(--border-gold)",
            }}
          >
            <button
              onClick={onClose}
              style={{ color: "var(--text-secondary)" }}
              className="absolute top-5 right-5 hover:text-[var(--gold)] transition-colors duration-200 z-10"
            >
              <X size={20} strokeWidth={1.5} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 h-full">
              {/* Image */}
              <div
                className="relative overflow-hidden"
                style={{
                  backgroundColor: "var(--surface-card)",
                  minHeight: 400,
                }}
              >
                <img
                  src={image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Details */}
              <div className="p-8 md:p-12 flex flex-col overflow-y-auto">
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.3em",
                    color: "var(--text-secondary)",
                  }}
                  className="uppercase mb-3"
                >
                  {product.brand?.name
                    ? `${product.brand.name} · ${product.category?.name}`
                    : product.category?.name}
                </p>

                <h2
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--text-primary)",
                    lineHeight: 1.1,
                  }}
                  className="text-4xl font-light mb-4"
                >
                  {product.name}
                </h2>

                <div className="flex items-center gap-4 mb-6">
                  <span
                    style={{
                      color: "var(--gold)",
                      fontFamily: "var(--font-body)",
                      fontSize: "20px",
                    }}
                  >
                    ${displayPrice.toLocaleString()}
                  </span>
                  {product.salePrice && (
                    <span
                      style={{
                        color: "var(--text-secondary)",
                        fontFamily: "var(--font-body)",
                        fontSize: "16px",
                        textDecoration: "line-through",
                      }}
                    >
                      ${product.price.toLocaleString()}
                    </span>
                  )}
                </div>

                {/* Colors from variants */}
                {colors.length > 0 && (
                  <div className="mb-6">
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: "10px",
                        letterSpacing: "0.25em",
                        color: "var(--text-secondary)",
                      }}
                      className="uppercase mb-3"
                    >
                      Colour
                      {colors[selectedColor]
                        ? ` — ${colors[selectedColor]}`
                        : ""}
                    </p>
                    <div className="flex gap-3">
                      {colors.map((color, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedColor(i)}
                          className="w-6 h-6 rounded-full transition-all duration-200"
                          title={color}
                          style={{
                            backgroundColor: color,
                            outline:
                              selectedColor === i
                                ? "2px solid #c9a84c"
                                : "2px solid transparent",
                            outlineOffset: "2px",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes */}
                {sizes.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          fontSize: "10px",
                          letterSpacing: "0.25em",
                          color: "var(--text-secondary)",
                        }}
                        className="uppercase"
                      >
                        Size
                      </p>
                      <button
                        style={{
                          color: "var(--gold)",
                          fontFamily: "var(--font-body)",
                          fontSize: "11px",
                          letterSpacing: "0.1em",
                        }}
                        className="underline underline-offset-2"
                      >
                        Size Guide
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          style={{
                            fontFamily: "var(--font-body)",
                            fontSize: "12px",
                            letterSpacing: "0.1em",
                            color:
                              selectedSize === size
                                ? "var(--surface-base)"
                                : "var(--text-primary)",
                            backgroundColor:
                              selectedSize === size
                                ? "var(--gold)"
                                : "transparent",
                            border:
                              selectedSize === size
                                ? "1px solid #c9a84c"
                                : "1px solid var(--border-gold-strong)",
                          }}
                          className="px-4 py-2 hover:border-[var(--gold)] transition-all duration-200"
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity + Add to Cart */}
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className="flex items-center gap-0"
                    style={{ border: "1px solid var(--border-gold-strong)" }}
                  >
                    <button
                      onClick={() => setQty(Math.max(1, qty - 1))}
                      style={{ color: "var(--text-primary)" }}
                      className="px-3 py-2 hover:text-[var(--gold)] transition-colors duration-200"
                    >
                      <Minus size={14} strokeWidth={1.5} />
                    </button>
                    <span
                      style={{
                        color: "var(--text-primary)",
                        fontFamily: "var(--font-body)",
                        minWidth: 32,
                        textAlign: "center",
                        fontSize: "14px",
                      }}
                    >
                      {qty}
                    </span>
                    <button
                      onClick={() => setQty(qty + 1)}
                      style={{ color: "var(--text-primary)" }}
                      className="px-3 py-2 hover:text-[var(--gold)] transition-colors duration-200"
                    >
                      <Plus size={14} strokeWidth={1.5} />
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(
                        product,
                        qty,
                        selectedSize,
                        colors[selectedColor] ?? "",
                      );
                      onClose();
                    }}
                    style={{
                      flex: 1,
                      backgroundColor: "var(--gold)",
                      color: "var(--surface-base)",
                      fontFamily: "var(--font-body)",
                      fontSize: "11px",
                      letterSpacing: "0.2em",
                    }}
                    className="py-3.5 uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300"
                  >
                    Add to Cart
                  </button>
                </div>

                {/* Wishlist */}
                <button
                  onClick={() => {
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
                  }}
                  style={{
                    color: "var(--text-primary)",
                    border: "1px solid var(--border-gold-strong)",
                    fontFamily: "var(--font-body)",
                    fontSize: "11px",
                    letterSpacing: "0.2em",
                  }}
                  className="flex items-center justify-center gap-2 py-3.5 uppercase hover:border-[var(--gold)] hover:text-[var(--gold)] transition-all duration-300 w-full mb-8"
                >
                  <Heart
                    size={14}
                    strokeWidth={1.5}
                    fill={wishlisted ? "var(--gold)" : "none"}
                    color={wishlisted ? "var(--gold)" : undefined}
                  />
                  {wishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
                </button>

                {/* Accordions */}
                {accordionItems.length > 0 && (
                  <div style={{ borderTop: "1px solid var(--border-gold)" }}>
                    {accordionItems.map((item) => (
                      <div
                        key={item.key}
                        style={{
                          borderBottom: "1px solid var(--border-gold)",
                        }}
                      >
                        <button
                          onClick={() =>
                            setOpenAccordion(
                              openAccordion === item.key ? null : item.key,
                            )
                          }
                          className="w-full flex items-center justify-between py-4"
                        >
                          <span
                            style={{
                              fontFamily: "var(--font-body)",
                              fontSize: "11px",
                              letterSpacing: "0.2em",
                              color: "var(--text-primary)",
                            }}
                            className="uppercase"
                          >
                            {item.label}
                          </span>
                          <motion.span
                            animate={{
                              rotate: openAccordion === item.key ? 180 : 0,
                            }}
                            transition={{ duration: 0.25 }}
                            style={{ color: "var(--gold)" }}
                          >
                            <ChevronDown size={14} strokeWidth={1.5} />
                          </motion.span>
                        </button>
                        <AnimatePresence>
                          {openAccordion === item.key && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="overflow-hidden"
                            >
                              <p
                                style={{
                                  color: "var(--text-secondary)",
                                  fontFamily: "var(--font-body)",
                                  fontSize: "13px",
                                  lineHeight: 1.7,
                                  fontWeight: 300,
                                }}
                                className="pb-4"
                              >
                                {item.content}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                )}

                {/* ─── Reviews ─────────────────────────────────────── */}
                <div
                  style={{ borderTop: "1px solid var(--border-gold)" }}
                  className="mt-8 pt-8"
                >
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: "10px",
                      letterSpacing: "0.25em",
                      color: "var(--text-secondary)",
                    }}
                    className="uppercase mb-5"
                  >
                    Reviews {reviewList.length > 0 && `(${reviewList.length})`}
                  </p>

                  {/* Existing reviews */}
                  {reviewsLoading ? (
                    <div
                      style={{
                        height: 60,
                        backgroundColor: "var(--surface-card)",
                        animation: "pulse 2s infinite",
                      }}
                      className="mb-6"
                    />
                  ) : reviewList.length === 0 ? (
                    <p
                      style={{
                        color: "var(--text-tertiary)",
                        fontFamily: "var(--font-body)",
                        fontSize: "13px",
                      }}
                      className="mb-6"
                    >
                      No reviews yet. Be the first to share your thoughts.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-5 mb-8">
                      {reviewList.map((r) => (
                        <div
                          key={r.id}
                          style={{
                            borderBottom: "1px solid var(--border-gold)",
                            paddingBottom: 16,
                          }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={12}
                                strokeWidth={1.5}
                                fill={
                                  i < r.rating ? "var(--gold)" : "transparent"
                                }
                                color="var(--gold)"
                              />
                            ))}
                          </div>
                          <p
                            style={{
                              color: "var(--text-primary)",
                              fontFamily: "var(--font-body)",
                              fontSize: "13px",
                              lineHeight: 1.6,
                              fontWeight: 300,
                            }}
                            className="mb-2"
                          >
                            {r.comment}
                          </p>
                          <p
                            style={{
                              color: "var(--text-secondary)",
                              fontFamily: "var(--font-body)",
                              fontSize: "11px",
                              letterSpacing: "0.06em",
                            }}
                          >
                            {r.user?.name ?? "Anonymous"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Submit a review */}
                  {!currentUser ? (
                    <button
                      onClick={() => onRequireAuth?.()}
                      style={{
                        border: "1px solid var(--border-gold-strong)",
                        color: "var(--gold)",
                        fontFamily: "var(--font-body)",
                        fontSize: "10px",
                        letterSpacing: "0.2em",
                        padding: "12px 20px",
                      }}
                      className="uppercase hover:bg-[var(--border-gold)] transition-colors duration-200"
                    >
                      Sign in to leave a review
                    </button>
                  ) : alreadyReviewed ? (
                    <p
                      style={{
                        color: "var(--text-tertiary)",
                        fontFamily: "var(--font-body)",
                        fontSize: "12px",
                      }}
                    >
                      You've already reviewed this product.
                    </p>
                  ) : (
                    <form
                      onSubmit={handleSubmitReview}
                      className="flex flex-col gap-4"
                    >
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, i) => {
                          const starValue = i + 1;
                          const filled =
                            starValue <= (hoverRating || reviewRating);
                          return (
                            <button
                              type="button"
                              key={i}
                              onClick={() => setReviewRating(starValue)}
                              onMouseEnter={() => setHoverRating(starValue)}
                              onMouseLeave={() => setHoverRating(0)}
                            >
                              <Star
                                size={20}
                                strokeWidth={1.5}
                                fill={filled ? "var(--gold)" : "transparent"}
                                color="var(--gold)"
                              />
                            </button>
                          );
                        })}
                      </div>

                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share your thoughts on this piece…"
                        rows={3}
                        disabled={submittingReview}
                        style={{
                          backgroundColor: "var(--surface-card)",
                          border: "1px solid var(--border-gold-strong)",
                          color: "var(--text-primary)",
                          fontFamily: "var(--font-body)",
                          fontSize: "13px",
                          padding: "12px 16px",
                          letterSpacing: "0.02em",
                          outline: "none",
                          resize: "vertical",
                        }}
                        className="placeholder:text-[var(--text-tertiary)] disabled:opacity-50"
                      />

                      <button
                        type="submit"
                        disabled={submittingReview}
                        style={{
                          backgroundColor: "var(--gold)",
                          color: "var(--surface-base)",
                          fontFamily: "var(--font-body)",
                          fontSize: "11px",
                          letterSpacing: "0.2em",
                          padding: "12px",
                          alignSelf: "flex-start",
                        }}
                        className="uppercase font-medium px-6 hover:bg-[var(--gold)] transition-colors duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {submittingReview ? "Submitting…" : "Submit Review"}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
