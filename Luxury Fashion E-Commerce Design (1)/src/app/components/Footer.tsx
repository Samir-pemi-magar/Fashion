import { motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";

const SHOP_LINKS = [
  { label: "New Arrivals", to: "/shop" },
  { label: "Women", to: "/women" },
  { label: "Men", to: "/men" },
  { label: "Accessories", to: "/accessories" },
  { label: "Lookbook", to: "/lookbook" },
];
const HELP_LINKS = [
  "Track Order",
  "Shipping & Returns",
  "FAQ",
  "Contact Us",
  "Sustainability",
];
const SOCIAL_LINKS = [
  { label: "Instagram", href: "#" },
  { label: "Pinterest", href: "#" },
  { label: "TikTok", href: "#" },
  { label: "LinkedIn", href: "#" },
];
const PAYMENT = ["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay"];

export function Footer() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer
      style={{
        backgroundColor: "var(--surface-elevated)",
        borderTop: "1px solid var(--border-gold)",
      }}
      className="pt-16 pb-8 px-6 md:px-12 relative"
    >
      <div className="max-w-[1440px] mx-auto">
        {/* Top grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link
              to="/"
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                letterSpacing: "0.35em",
              }}
              className="text-2xl font-light block mb-4"
            >
              VELOUR
            </Link>
            <p
              style={{
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "13px",
                lineHeight: 1.7,
                fontWeight: 300,
                maxWidth: 220,
              }}
            >
              Luxury fashion for those who seek quality over volume. Made to
              last. Made to matter.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-primary)",
                fontSize: "10px",
                letterSpacing: "0.3em",
              }}
              className="uppercase mb-5"
            >
              Shop
            </h4>
            <ul className="flex flex-col gap-3">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    style={{
                      color: "var(--text-secondary)",
                      fontFamily: "var(--font-body)",
                      fontSize: "13px",
                      fontWeight: 300,
                    }}
                    className="hover:text-[var(--gold)] transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-primary)",
                fontSize: "10px",
                letterSpacing: "0.3em",
              }}
              className="uppercase mb-5"
            >
              Help
            </h4>
            <ul className="flex flex-col gap-3">
              {HELP_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href="#"
                    style={{
                      color: "var(--text-secondary)",
                      fontFamily: "var(--font-body)",
                      fontSize: "13px",
                      fontWeight: 300,
                    }}
                    className="hover:text-[var(--gold)] transition-colors duration-200"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Follow */}
          <div>
            <h4
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-primary)",
                fontSize: "10px",
                letterSpacing: "0.3em",
              }}
              className="uppercase mb-5"
            >
              Follow
            </h4>
            <ul className="flex flex-col gap-3">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    style={{
                      color: "var(--text-secondary)",
                      fontFamily: "var(--font-body)",
                      fontSize: "13px",
                      fontWeight: 300,
                    }}
                    className="hover:text-[var(--gold)] transition-colors duration-200 group flex items-center gap-1"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div
          style={{ height: 1, backgroundColor: "var(--border-gold)" }}
          className="mb-8"
        />

        {/* Bottom row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p
            style={{
              color: "var(--text-tertiary)",
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              letterSpacing: "0.06em",
            }}
          >
            © {new Date().getFullYear()} VELOUR. All rights reserved.
          </p>

          {/* Payment badges */}
          <div className="flex items-center gap-3">
            {PAYMENT.map((p) => (
              <span
                key={p}
                style={{
                  color: "var(--text-tertiary)",
                  border: "1px solid var(--border-gold)",
                  fontFamily: "var(--font-body)",
                  fontSize: "9px",
                  letterSpacing: "0.08em",
                  padding: "3px 8px",
                }}
              >
                {p}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <a
              href="#"
              style={{
                color: "var(--text-tertiary)",
                fontFamily: "var(--font-body)",
                fontSize: "11px",
              }}
              className="hover:text-[var(--gold)] transition-colors duration-200"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              style={{
                color: "var(--text-tertiary)",
                fontFamily: "var(--font-body)",
                fontSize: "11px",
              }}
              className="hover:text-[var(--gold)] transition-colors duration-200"
            >
              Terms
            </a>
          </div>
        </div>
      </div>

      {/* Back to top */}
      <motion.button
        onClick={scrollTop}
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2 }}
        style={{
          position: "fixed",
          bottom: 32,
          right: 32,
          width: 40,
          height: 40,
          backgroundColor: "var(--surface-card)",
          border: "1px solid var(--border-gold-strong)",
          color: "var(--gold)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 30,
        }}
        className="hidden md:flex"
        aria-label="Back to top"
      >
        <ArrowUp size={16} strokeWidth={1.5} />
      </motion.button>
    </footer>
  );
}
