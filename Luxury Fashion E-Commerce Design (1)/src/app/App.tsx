import { useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster, toast } from "sonner";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ProductCard } from "./components/ProductCard";
import type { Product } from "./components/ProductCard";
import { ProductModal } from "./components/ProductModal";
import { CartSidebar } from "./components/CartSidebar";
import type { CartItem } from "./components/CartSidebar";
import { CategoriesSection } from "./components/CategoriesSection";
import { BrandsSection } from "./components/BrandsSection";
import { SaleStrip } from "./components/SaleStrip";
import { Lookbook } from "./components/Lookbook";
import { Testimonials } from "./components/Testimonials";
import { Newsletter } from "./components/Newsletter";
import { Footer } from "./components/Footer";
import { CustomCursor } from "./components/CustomCursor";
import { AccountPage } from "./components/AccountPage";
import { WishlistPage } from "./components/WishlistPage";
import { AdminPage } from "./components/AdminPage";
import { CategoryPage } from "./components/Categorypage";
import { LookbookPage } from "./components/LookbookPage";
import { motion } from "motion/react";
import { useWishlist, useAddToWishlist } from "../hooks/useWishlist";
import { useProducts } from "../hooks/useProducts";
import { LookbookDetailPage } from "./components/LookbookDetailPage";
import { ThemeProvider } from "./Themecontext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
});

// Google OAuth client ID — set VITE_GOOGLE_CLIENT_ID in your .env file
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

// ─── Home page ────────────────────────────────────────────────────────────────

interface HomePageProps {
  onSelectProduct: (p: Product) => void;
  onAddToCart: (p: Product) => void;
  onWishlist: (p: Product) => void;
}

function HomePage({ onSelectProduct, onAddToCart, onWishlist }: HomePageProps) {
  const { data: products, isLoading } = useProducts({});

  return (
    <main>
      <Hero />

      <section
        id="new-arrivals"
        className="px-6 md:px-12 py-20 max-w-[1440px] mx-auto"
      >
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
            AW 2025
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              lineHeight: 1.1,
            }}
            className="text-5xl font-light"
          >
            New Arrivals
          </h2>
        </motion.div>

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
                    width: "70%",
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

        {!isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {((products as Product[]) ?? []).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={onSelectProduct}
                onAddToCart={onAddToCart}
                onWishlist={onWishlist}
              />
            ))}
          </div>
        )}

        {!isLoading && ((products as Product[]) ?? []).length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-secondary)",
                fontSize: "22px",
              }}
              className="font-light"
            >
              No products yet
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-tertiary)",
                fontSize: "13px",
              }}
            >
              Add products from the admin panel
            </p>
          </div>
        )}

        <div className="flex justify-center mt-12">
          <a
            href="#"
            style={{
              border: "1px solid var(--border-gold-strong)",
              color: "var(--gold)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.25em",
            }}
            className="px-10 py-4 uppercase hover:bg-[var(--border-gold)] transition-colors duration-300"
          >
            View All
          </a>
        </div>
      </section>

      <div id="collections">
        <CategoriesSection />
      </div>

      <BrandsSection
        onProductClick={onSelectProduct}
        onAddToCart={onAddToCart}
        onWishlist={onWishlist}
      />

      <div id="sale">
        <SaleStrip
          onProductClick={onSelectProduct}
          onAddToCart={(p) => onSelectProduct(p)}
        />
      </div>

      <div id="lookbook">
        <Lookbook />
      </div>
      <div id="testimonials">
        <Testimonials />
      </div>
      <Newsletter />
    </main>
  );
}

// ─── App shell ────────────────────────────────────────────────────────────────

function AppInner() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const { data: wishlistItems } = useWishlist();
  const { mutate: addToWishlist } = useAddToWishlist();

  const wishlistCount = (wishlistItems as any[])?.length ?? 0;

  // ── Now accepts color as 4th param (passed from ProductModal) ────────────────
  const handleAddToCart = useCallback(
    (product: Product, qty = 1, size = "M", color = "") => {
      setCartItems((prev) => {
        // Match on product + size + color so different colours are separate items
        const idx = prev.findIndex(
          (i) =>
            i.product.id === product.id && i.size === size && i.color === color,
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + qty };
          return next;
        }
        return [...prev, { product, qty, size, color }];
      });
      toast.success(`${product.name} added to cart`, {
        style: {
          background: "var(--surface-card)",
          border: "1px solid var(--border-gold-strong)",
          color: "var(--text-primary)",
          fontFamily: "var(--font-body)",
          fontSize: "13px",
          borderRadius: 0,
        },
      });
    },
    [],
  );

  // ── Updates color for a cart item (called from the in-cart dropdown) ─────────
  const handleColorChange = useCallback((index: number, color: string) => {
    setCartItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, color } : item)),
    );
  }, []);

  const handleWishlist = useCallback(
    (product: Product) => {
      const alreadySaved = (wishlistItems as any[])?.some(
        (item) => item.product?.id === product.id,
      );

      if (alreadySaved) {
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

      addToWishlist(product.id, {
        onSuccess: () => {
          toast(`${product.name} saved to wishlist`, {
            icon: "♡",
            style: {
              background: "var(--surface-card)",
              border: "1px solid var(--border-gold)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-body)",
              fontSize: "13px",
              borderRadius: 0,
            },
          });
        },
        onError: () => {
          toast.error("Sign in to save items to your wishlist", {
            style: {
              background: "var(--surface-card)",
              border: "1px solid rgba(201,76,76,0.3)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-body)",
              fontSize: "13px",
              borderRadius: 0,
            },
          });
        },
      });
    },
    [addToWishlist, wishlistItems],
  );

  const handleUpdateQty = useCallback((index: number, delta: number) => {
    setCartItems((prev) => {
      const next = [...prev];
      const newQty = next[index].qty + delta;
      if (newQty <= 0) {
        next.splice(index, 1);
      } else {
        next[index] = { ...next[index], qty: newQty };
      }
      return next;
    });
  }, []);

  const handleRemove = useCallback((index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
    toast("Item removed from cart", {
      style: {
        background: "var(--surface-card)",
        border: "1px solid var(--border-gold)",
        color: "var(--text-secondary)",
        fontFamily: "var(--font-body)",
        fontSize: "12px",
        borderRadius: 0,
      },
    });
  }, []);

  const handleOrderSuccess = useCallback(() => {
    setCartItems([]);
    setCartOpen(false);
    toast.success("Order placed successfully!", {
      style: {
        background: "var(--surface-card)",
        border: "1px solid var(--border-gold-strong)",
        color: "var(--text-primary)",
        fontFamily: "var(--font-body)",
        fontSize: "13px",
        borderRadius: 0,
      },
    });
  }, []);

  const cartCount = cartItems.reduce((s, i) => s + i.qty, 0);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--surface-base)",
        color: "var(--text-primary)",
        fontFamily: "var(--font-body)",
        transition: "background-color 0.3s ease, color 0.3s ease",
      }}
    >
      <CustomCursor />
      <Toaster position="bottom-right" />

      <Header
        wishlistCount={wishlistCount}
        cartCount={cartCount}
        onCartOpen={() => setCartOpen(true)}
      />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              onSelectProduct={setSelectedProduct}
              onAddToCart={(p) => handleAddToCart(p)}
              onWishlist={handleWishlist}
            />
          }
        />
        <Route path="/account" element={<AccountPage />} />
        <Route
          path="/wishlist"
          element={
            <WishlistPage
              onAddToCart={handleAddToCart}
              onProductClick={setSelectedProduct}
            />
          }
        />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/lookbook" element={<LookbookPage />} />
        <Route path="/lookbook/:id" element={<LookbookDetailPage />} />
        <Route
          path="/shop"
          element={
            <CategoryPage
              onAddToCart={(p) => handleAddToCart(p)}
              onWishlist={handleWishlist}
              onProductClick={setSelectedProduct}
              slug=""
            />
          }
        />
        <Route
          path="/women"
          element={
            <CategoryPage
              onAddToCart={(p) => handleAddToCart(p)}
              onWishlist={handleWishlist}
              onProductClick={setSelectedProduct}
              slug="women"
            />
          }
        />
        <Route
          path="/men"
          element={
            <CategoryPage
              onAddToCart={(p) => handleAddToCart(p)}
              onWishlist={handleWishlist}
              onProductClick={setSelectedProduct}
              slug="men"
            />
          }
        />
        <Route
          path="/accessories"
          element={
            <CategoryPage
              onAddToCart={(p) => handleAddToCart(p)}
              onWishlist={handleWishlist}
              onProductClick={setSelectedProduct}
              slug="accessories"
            />
          }
        />
        <Route
          path="/category/:slug"
          element={
            <CategoryPage
              onAddToCart={(p) => handleAddToCart(p)}
              onWishlist={handleWishlist}
              onProductClick={setSelectedProduct}
            />
          }
        />
      </Routes>

      <Footer />

      {/* ProductModal now passes color as 4th arg to handleAddToCart */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onWishlist={handleWishlist}
      />

      {/* CartSidebar now receives onColorChange so the dropdown works */}
      <CartSidebar
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onColorChange={handleColorChange}
        onOrderSuccess={handleOrderSuccess}
      />
    </div>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <BrowserRouter>
            <AppInner />
          </BrowserRouter>
        </ThemeProvider>
      </QueryClientProvider>
    </GoogleOAuthProvider>
  );
}
