import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  X,
  Menu,
  User,
  LogOut,
} from "lucide-react";
import { useSearch } from "../../hooks/useSearch";
import { useMe, useLogout } from "../../hooks/useAuth";
import { AuthModal } from "./AuthModal";
import { ThemeToggle } from "./ThemeToggle";

// Maps nav label → the section id it should watch on the homepage
// href = where to navigate when on a non-home page
const NAV_LINKS = [
  { label: "Collections", sectionId: "collections", href: "/shop" },
  { label: "Brands", sectionId: "brands", href: "/shop" },
  { label: "New Arrivals", sectionId: "new-arrivals", href: "/shop" },
  { label: "Sale", sectionId: "sale", href: "/shop" },
  { label: "Lookbook", sectionId: "lookbook", href: "/lookbook" },
  { label: "Testimonials", sectionId: "testimonials", href: "/" },
];

interface HeaderProps {
  wishlistCount: number;
  cartCount: number;
  onCartOpen: () => void;
}

export function Header({ wishlistCount, cartCount, onCartOpen }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const searchRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mouseDownOnResult = useRef(false);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: searchResults, isFetching } = useSearch(searchQuery);
  const { pathname } = useLocation();

  const { data: user } = useMe();
  const logout = useLogout();

  // Scroll → sticky header shrink
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // IntersectionObserver — highlights whichever section is most visible
  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }

    const sectionIds = NAV_LINKS.map((l) => l.sectionId);
    const observers: IntersectionObserver[] = [];
    // Track ratio per section so we pick the most-visible one
    const ratioMap: Record<string, number> = {};

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;

      const obs = new IntersectionObserver(
        ([entry]) => {
          ratioMap[id] = entry.intersectionRatio;
          // Pick the section with the highest intersection ratio
          const best = Object.entries(ratioMap).sort((a, b) => b[1] - a[1])[0];
          if (best && best[1] > 0) {
            setActiveSection(best[0]);
          } else {
            setActiveSection("");
          }
        },
        { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
      );

      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setSearchOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const openLogin = () => {
    setAuthMode("login");
    setAuthOpen(true);
  };

  // Smart navigation:
  // - On home page (/): smooth-scroll to section if it exists
  // - On any other page: navigate to href
  // - Also handles the case where the section doesn't exist on the current page
  const scrollToSection = (sectionId: string, href: string) => {
    if (pathname === "/") {
      // On home page — try to scroll to the section
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    // Not on home page (or section not found) — navigate to the href
    navigate(href);
  };

  return (
    <>
      {/* Marquee bar */}
      <div
        style={{
          backgroundColor: "var(--surface-elevated)",
          color: "var(--gold)",
          fontFamily: "var(--font-body)",
        }}
        className="overflow-hidden whitespace-nowrap text-xs tracking-widest py-2 relative z-50"
      >
        <div className="inline-flex animate-[marquee_28s_linear_infinite]">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="mx-12">
              COMPLIMENTARY SHIPPING ON ORDERS OVER $500
              &nbsp;&nbsp;·&nbsp;&nbsp; NEW COLLECTION: AUTUMN SILENCE
              &nbsp;&nbsp;·&nbsp;&nbsp; VELOUR ATELIER — MADE TO LAST
              &nbsp;&nbsp;·&nbsp;&nbsp; MEMBERS RECEIVE 15% OFF THEIR FIRST
              ORDER
            </span>
          ))}
        </div>
      </div>

      {/* Sticky nav */}
      <motion.header
        style={{
          fontFamily: "var(--font-body)",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          WebkitBackdropFilter: scrolled ? "blur(12px)" : "none",
        }}
        animate={{
          backgroundColor: scrolled
            ? "var(--overlay-backdrop)"
            : "var(--surface-base)",
          paddingTop: scrolled ? 12 : 20,
          paddingBottom: scrolled ? 12 : 20,
        }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="sticky top-0 z-40 px-6 md:px-12 border-b border-[var(--border-gold)]"
      >
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              letterSpacing: "0.35em",
            }}
            className="text-2xl md:text-3xl font-light select-none"
          >
            VELOUR
          </Link>

          {/* Center nav — desktop */}
          <nav className="hidden md:flex items-center gap-10">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.label}
                isActive={activeSection === link.sectionId}
                onClick={() => scrollToSection(link.sectionId, link.href)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-5">
            {/* Search */}
            <AnimatePresence>
              {searchOpen ? (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 220, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-visible relative" // ← overflow-visible so dropdown escapes
                >
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchQuery.trim()) {
                        navigate(
                          `/shop?q=${encodeURIComponent(searchQuery.trim())}`,
                        );
                        setSearchOpen(false);
                        setSearchQuery("");
                      }
                    }}
                    onBlur={() => {
                      setTimeout(() => {
                        if (!mouseDownOnResult.current) {
                          setSearchOpen(false);
                          setSearchQuery("");
                        }
                        mouseDownOnResult.current = false;
                      }, 150); // delay so mouseDown on results fires first
                    }}
                    style={{
                      background: "transparent",
                      color: "var(--text-primary)",
                      borderBottom: "1px solid var(--border-gold-strong)",
                      fontFamily: "var(--font-body)",
                      fontSize: "13px",
                      letterSpacing: "0.08em",
                      width: "100%",
                    }}
                    className="outline-none pb-1 placeholder:text-[var(--text-secondary)]"
                  />

                  {/* Live dropdown */}
                  {searchQuery.trim().length >= 2 && (
                    <div
                      style={{
                        position: "absolute",
                        top: "calc(100% + 8px)",
                        right: 0,
                        width: 280,
                        backgroundColor: "var(--surface-base)",
                        border: "1px solid var(--border-gold)",
                        zIndex: 100,
                      }}
                    >
                      {isFetching && (
                        <p
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-secondary)",
                            fontSize: "11px",
                            letterSpacing: "0.1em",
                            padding: "12px 14px",
                          }}
                        >
                          SEARCHING...
                        </p>
                      )}

                      {!isFetching && searchResults?.length === 0 && (
                        <p
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-secondary)",
                            fontSize: "11px",
                            letterSpacing: "0.1em",
                            padding: "12px 14px",
                          }}
                        >
                          NO RESULTS
                        </p>
                      )}

                      {!isFetching &&
                        searchResults?.slice(0, 6).map((p: any) => (
                          <button
                            key={p.id}
                            onMouseDown={() => {
                              mouseDownOnResult.current = true;
                              navigate(
                                `/category/${p.category?.slug ?? "shop"}`,
                              );
                              setSearchOpen(false);
                              setSearchQuery("");
                            }}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              width: "100%",
                              padding: "10px 14px",
                              borderBottom: "1px solid rgba(201,168,76,0.08)",
                              background: "none",
                              cursor: "pointer",
                              textAlign: "left",
                            }}
                            className="hover:bg-[rgba(201,168,76,0.06)] transition-colors duration-150"
                          >
                            {p.images?.[0] && (
                              <img
                                src={p.images[0]}
                                alt={p.name}
                                style={{
                                  width: 34,
                                  height: 42,
                                  objectFit: "cover",
                                  flexShrink: 0,
                                }}
                              />
                            )}
                            <div style={{ minWidth: 0 }}>
                              <p
                                style={{
                                  fontFamily: "var(--font-body)",
                                  color: "var(--text-primary)",
                                  fontSize: "12px",
                                  letterSpacing: "0.06em",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {p.name}
                              </p>
                              <p
                                style={{
                                  fontFamily: "var(--font-body)",
                                  color: "var(--gold)",
                                  fontSize: "11px",
                                  marginTop: 2,
                                }}
                              >
                                ${p.salePrice ?? p.price}
                              </p>
                            </div>
                          </button>
                        ))}
                    </div>
                  )}
                </motion.div>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  style={{ color: "var(--text-primary)" }}
                  className="hover:text-[var(--gold)] transition-colors duration-300"
                  aria-label="Search"
                >
                  <Search size={18} strokeWidth={1.5} />
                </button>
              )}
            </AnimatePresence>

            {/* Theme toggle — desktop */}
            <div className="hidden md:flex">
              <ThemeToggle />
            </div>

            {/* Wishlist */}
            <button
              style={{
                color:
                  wishlistCount > 0 ? "var(--gold)" : "var(--text-primary)",
              }}
              className="hidden md:flex relative hover:text-[var(--gold)] transition-colors duration-300"
              aria-label="Wishlist"
              onClick={() => (user ? navigate("/wishlist") : openLogin())}
            >
              <Heart
                size={18}
                strokeWidth={1.5}
                fill={wishlistCount > 0 ? "var(--gold)" : "none"}
              />
              {wishlistCount > 0 && (
                <span
                  style={{
                    backgroundColor: "var(--gold)",
                    color: "var(--surface-base)",
                    fontFamily: "var(--font-body)",
                  }}
                  className="absolute -top-2 -right-2 text-[9px] font-medium w-4 h-4 flex items-center justify-center"
                >
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={onCartOpen}
              style={{ color: "var(--text-primary)" }}
              className="relative hover:text-[var(--gold)] transition-colors duration-300"
              aria-label="Cart"
            >
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span
                  style={{
                    backgroundColor: "var(--gold)",
                    color: "var(--surface-base)",
                    fontFamily: "var(--font-body)",
                  }}
                  className="absolute -top-2 -right-2 text-[9px] font-medium w-4 h-4 flex items-center justify-center"
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Account — desktop */}
            <div className="hidden md:block relative" ref={userMenuRef}>
              {user ? (
                <>
                  <button
                    onClick={() => setUserMenuOpen((v) => !v)}
                    style={{ color: "var(--text-primary)" }}
                    className="relative hover:text-[var(--gold)] transition-colors duration-300 flex items-center gap-2"
                    aria-label="Account"
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        backgroundColor: "var(--surface-card)",
                        border: "1px solid var(--border-gold-strong)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <span
                          style={{
                            color: "var(--gold)",
                            fontFamily: "var(--font-display)",
                            fontSize: "13px",
                            fontStyle: "italic",
                          }}
                        >
                          {user.name?.[0] ?? "U"}
                        </span>
                      )}
                    </div>
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        style={{
                          position: "absolute",
                          right: 0,
                          top: "calc(100% + 12px)",
                          width: 200,
                          backgroundColor: "var(--surface-base)",
                          border: "1px solid var(--border-gold)",
                          zIndex: 60,
                        }}
                      >
                        <div
                          className="px-4 py-3"
                          style={{
                            borderBottom: "1px solid var(--border-gold)",
                          }}
                        >
                          <p
                            style={{
                              fontFamily: "var(--font-body)",
                              color: "var(--text-primary)",
                              fontSize: "13px",
                            }}
                          >
                            {user.name}
                          </p>
                          <p
                            style={{
                              fontFamily: "var(--font-body)",
                              color: "var(--text-secondary)",
                              fontSize: "11px",
                            }}
                          >
                            {user.email}
                          </p>
                        </div>
                        {[
                          { label: "My Account", to: "/account" },
                          { label: "My Orders", to: "/account" },
                          { label: "Wishlist", to: "/wishlist" },
                        ].map((item) => (
                          <Link
                            key={item.label}
                            to={item.to}
                            onClick={() => setUserMenuOpen(false)}
                            style={{
                              fontFamily: "var(--font-body)",
                              color: "var(--text-secondary)",
                              fontSize: "12px",
                              letterSpacing: "0.08em",
                              display: "block",
                              padding: "10px 16px",
                            }}
                            className="hover:text-[var(--gold)] hover:bg-[rgba(201,168,76,0.04)] transition-colors duration-150"
                          >
                            {item.label}
                          </Link>
                        ))}
                        <div
                          style={{
                            borderTop: "1px solid var(--border-gold)",
                          }}
                        >
                          <button
                            onClick={() => {
                              setUserMenuOpen(false);
                              logout();
                            }}
                            style={{
                              fontFamily: "var(--font-body)",
                              color: "var(--text-secondary)",
                              fontSize: "12px",
                              letterSpacing: "0.08em",
                              width: "100%",
                              textAlign: "left",
                              padding: "10px 16px",
                            }}
                            className="hover:text-[var(--gold)] hover:bg-[rgba(201,168,76,0.04)] transition-colors duration-150 flex items-center gap-2"
                          >
                            <LogOut size={12} strokeWidth={1.5} /> Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <button
                  onClick={openLogin}
                  style={{ color: "var(--text-primary)" }}
                  className="hover:text-[var(--gold)] transition-colors duration-300"
                  aria-label="Sign in"
                >
                  <User size={18} strokeWidth={1.5} />
                </button>
              )}
            </div>

            {/* Hamburger — mobile */}
            <button
              onClick={() => setMobileOpen(true)}
              style={{ color: "var(--text-primary)" }}
              className="md:hidden hover:text-[var(--gold)] transition-colors duration-300"
              aria-label="Menu"
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile full-screen overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              backgroundColor: "var(--surface-elevated)",
              fontFamily: "var(--font-body)",
            }}
            className="fixed inset-0 z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-6 border-b border-[var(--border-gold)]">
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  letterSpacing: "0.35em",
                }}
                className="text-2xl font-light"
              >
                VELOUR
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                style={{ color: "var(--text-primary)" }}
              >
                <X size={22} strokeWidth={1.5} />
              </button>
            </div>
            <nav className="flex flex-col justify-center flex-1 px-10 gap-2">
              {NAV_LINKS.map((link, i) => (
                <motion.button
                  key={link.label}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i + 0.1, duration: 0.4 }}
                  onClick={() => {
                    setMobileOpen(false);
                    setTimeout(
                      () => scrollToSection(link.sectionId, link.href),
                      300,
                    );
                  }}
                  style={{
                    fontFamily: "var(--font-display)",
                    color:
                      activeSection === link.sectionId
                        ? "var(--gold)"
                        : "var(--text-primary)",
                    letterSpacing: "0.08em",
                    textAlign: "left",
                  }}
                  className="text-4xl font-light py-3 border-b border-[var(--border-gold)] hover:text-[var(--gold)] transition-colors duration-300"
                >
                  {link.label}
                </motion.button>
              ))}
            </nav>
            <div className="px-10 pb-10 flex items-center gap-6">
              {user ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    style={{ color: "var(--text-secondary)" }}
                    className="hover:text-[var(--gold)] transition-colors duration-300 flex items-center gap-2 text-sm tracking-widest"
                  >
                    <User size={16} strokeWidth={1.5} /> {user.name}
                  </Link>
                  <button
                    onClick={() => logout()}
                    style={{ color: "var(--text-secondary)" }}
                    className="hover:text-[var(--gold)] transition-colors duration-300 flex items-center gap-2 text-sm tracking-widest"
                  >
                    <LogOut size={16} strokeWidth={1.5} /> Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    openLogin();
                  }}
                  style={{ color: "var(--text-secondary)" }}
                  className="hover:text-[var(--gold)] transition-colors duration-300 flex items-center gap-2 text-sm tracking-widest"
                >
                  <User size={16} strokeWidth={1.5} /> Sign In
                </button>
              )}
              <button
                onClick={onCartOpen}
                style={{ color: "var(--text-secondary)" }}
                className="hover:text-[var(--gold)] transition-colors duration-300 flex items-center gap-2 text-sm tracking-widest"
              >
                <ShoppingBag size={16} strokeWidth={1.5} /> Cart
              </button>
              <ThemeToggle />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        defaultMode={authMode}
      />
    </>
  );
}

// ─── NavLink ──────────────────────────────────────────────────────────────────

interface NavLinkProps {
  children: string;
  isActive: boolean;
  onClick: () => void;
}

function NavLink({ children, isActive, onClick }: NavLinkProps) {
  return (
    <button
      onClick={onClick}
      style={{
        color: isActive ? "var(--gold)" : "var(--text-primary)",
        fontFamily: "var(--font-body)",
        fontSize: "12px",
        letterSpacing: "0.12em",
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: 0,
      }}
      className="relative group uppercase tracking-widest hover:text-[var(--gold)] transition-colors duration-300"
    >
      {children}
      <span
        style={{ backgroundColor: "var(--gold)", height: "1px" }}
        className={`absolute -bottom-0.5 left-0 transition-all duration-300 ease-out ${
          isActive ? "w-full" : "w-0 group-hover:w-full"
        }`}
      />
    </button>
  );
}
