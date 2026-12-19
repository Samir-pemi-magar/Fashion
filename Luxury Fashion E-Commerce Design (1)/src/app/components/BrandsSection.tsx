import { motion } from "motion/react";
import { Link, useNavigate } from "react-router-dom";
import { useBrands } from "../../hooks/useBrands";
import type { Brand } from "../../hooks/useBrands";
import { useProducts } from "../../hooks/useProducts";
import { ProductCard } from "./ProductCard";
import type { Product } from "./ProductCard";

interface BrandsSectionProps {
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onWishlist: (product: Product) => void;
}

/** One brand's products on the home page: heading, up to 4 products, "View all" link. */
function BrandRow({
  brand,
  onProductClick,
  onAddToCart,
  onWishlist,
}: BrandsSectionProps & { brand: Brand }) {
  const { data, isLoading } = useProducts({ brand: brand.slug });
  const products = (Array.isArray(data) ? data : []) as Product[];

  // Skip brands with no products so the home page never shows an empty section
  if (isLoading || products.length === 0) return null;

  const shown = products.slice(0, 4);

  return (
    <section
      id={`brand-${brand.slug}`}
      className="px-6 md:px-12 pb-16 max-w-[1440px] mx-auto scroll-mt-24"
    >
      <div
        className="flex items-end justify-between flex-wrap gap-4 mb-8 pb-4"
        style={{ borderBottom: "1px solid var(--border-gold)" }}
      >
        <div className="flex items-center gap-4">
          {brand.logo && (
            <img
              src={brand.logo}
              alt=""
              className="h-8 w-14 object-contain"
              loading="lazy"
            />
          )}
          <h3
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              lineHeight: 1.1,
            }}
            className="text-3xl md:text-4xl font-light"
          >
            {brand.name}
          </h3>
        </div>
        <Link
          to={`/shop?brand=${brand.slug}`}
          style={{
            color: "var(--gold)",
            fontFamily: "var(--font-body)",
            fontSize: "10px",
            letterSpacing: "0.25em",
          }}
          className="uppercase hover:opacity-70 transition-opacity duration-200"
        >
          View all {products.length > 4 ? `(${products.length})` : ""}
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {shown.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={onProductClick}
            onAddToCart={onAddToCart}
            onWishlist={onWishlist}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * "Shop by Brand" strip for the home page.
 * Each tile links to the shop page pre-filtered by that brand (/shop?brand=slug).
 * Renders nothing until at least one brand exists, so an empty store looks the same as before.
 */
export function BrandsSection({
  onProductClick,
  onAddToCart,
  onWishlist,
}: BrandsSectionProps) {
  const { data: brands = [], isLoading, isError } = useBrands();
  const navigate = useNavigate();

  // Tile click: scroll to that brand's row on this page; if the brand has no
  // row (no products yet), fall back to the filtered shop page.
  const goToBrand = (e: React.MouseEvent, slug: string) => {
    const el = document.getElementById(`brand-${slug}`);
    e.preventDefault();
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else navigate(`/shop?brand=${slug}`);
  };

  if (isLoading || isError || brands.length === 0) return null;

  return (
    <>
      <section
        id="brands"
        className="px-6 md:px-12 py-16 max-w-[1440px] mx-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex items-end justify-between flex-wrap gap-4"
        >
          <div>
            <p
              style={{
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.35em",
              }}
              className="uppercase mb-3"
            >
              Our Brands
            </p>
            <h2
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                lineHeight: 1.1,
              }}
              className="text-4xl md:text-5xl font-light"
            >
              Shop by Brand
            </h2>
          </div>
          <Link
            to="/shop"
            style={{
              color: "var(--text-secondary)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.25em",
            }}
            className="uppercase hover:text-[var(--gold)] transition-colors duration-200"
          >
            All Products
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {brands.map((brand, i) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Link
                to={`/shop?brand=${brand.slug}`}
                onClick={(e) => goToBrand(e, brand.slug)}
                style={{
                  border: "1px solid var(--border-gold)",
                  backgroundColor: "var(--surface-card)",
                  color: "var(--text-primary)",
                  minHeight: 110,
                }}
                className="flex flex-col items-center justify-center gap-2 p-4 hover:border-[var(--border-gold-strong)] transition-colors duration-300"
              >
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="max-h-12 max-w-full object-contain"
                    loading="lazy"
                  />
                ) : (
                  <span
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "20px",
                    }}
                    className="font-light text-center"
                  >
                    {brand.name}
                  </span>
                )}
                {brand._count && (
                  <span
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-tertiary)",
                      fontSize: "10px",
                      letterSpacing: "0.15em",
                    }}
                    className="uppercase"
                  >
                    {brand._count.products}{" "}
                    {brand._count.products === 1 ? "item" : "items"}
                  </span>
                )}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {brands.map((brand) => (
        <BrandRow
          key={brand.id}
          brand={brand}
          onProductClick={onProductClick}
          onAddToCart={onAddToCart}
          onWishlist={onWishlist}
        />
      ))}
    </>
  );
}
