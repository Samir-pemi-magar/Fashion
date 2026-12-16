import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Package,
  MapPin,
  User,
  ChevronDown,
  X,
  Plus,
  Pencil,
  Check,
} from "lucide-react";
import { useMe, useLogout, useUpdateProfile } from "../../hooks/useAuth";
import { useMyOrders, useCancelOrder } from "../../hooks/useOrders";
import {
  useAddresses,
  useCreateAddress,
  useDeleteAddress,
} from "../../hooks/useMisc";

type Tab = "orders" | "addresses" | "profile";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "var(--gold)",
  CONFIRMED: "#6ab04c",
  SHIPPED: "#4ca8c9",
  DELIVERED: "#6ab04c",
  CANCELLED: "var(--text-secondary)",
  REFUNDED: "var(--text-secondary)",
};

export function AccountPage() {
  const [tab, setTab] = useState<Tab>("orders");
  const { data: user } = useMe();
  const logout = useLogout();

  if (!user) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "var(--surface-base)" }}
      >
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
          }}
        >
          Please sign in to view your account.
        </p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--surface-base)",
        color: "var(--text-primary)",
      }}
    >
      <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-16">
        {/* Page header */}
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
            My Account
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
              {user.name ?? "Welcome"}
            </h1>
            <button
              onClick={logout}
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "11px",
                letterSpacing: "0.15em",
                border: "1px solid var(--border-gold-strong)",
                padding: "8px 16px",
              }}
              className="uppercase hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200 hidden md:block"
            >
              Sign Out
            </button>
          </div>
        </motion.div>

        {/* Tabs */}
        <div
          className="flex gap-0 mb-10"
          style={{ borderBottom: "1px solid var(--border-gold)" }}
        >
          {(
            [
              { key: "orders", label: "Orders", icon: Package },
              { key: "addresses", label: "Addresses", icon: MapPin },
              { key: "profile", label: "Profile", icon: User },
            ] as { key: Tab; label: string; icon: any }[]
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.25em",
                color: tab === key ? "var(--gold)" : "var(--text-secondary)",
                borderBottom:
                  tab === key ? "1px solid #c9a84c" : "1px solid transparent",
                marginBottom: "-1px",
                paddingBottom: "14px",
                paddingRight: "28px",
              }}
              className="uppercase flex items-center gap-2 transition-colors duration-200"
            >
              <Icon size={12} strokeWidth={1.5} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {tab === "orders" && <OrdersTab />}
            {tab === "addresses" && <AddressesTab />}
            {tab === "profile" && <ProfileTab user={user} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Orders Tab ───────────────────────────────────────────────
function OrdersTab() {
  const { data: orders, isLoading } = useMyOrders();
  const { mutate: cancelOrder, isPending: cancelling } = useCancelOrder();
  const [expanded, setExpanded] = useState<string | null>(null);

  if (isLoading) return <LoadingSkeleton />;

  if (!orders?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Package size={40} strokeWidth={1} style={{ color: "var(--taupe)" }} />
        <p
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--text-secondary)",
            fontSize: "20px",
          }}
          className="font-light"
        >
          No orders yet
        </p>
        <a
          href="/"
          style={{
            border: "1px solid var(--border-gold-strong)",
            color: "var(--gold)",
            fontFamily: "var(--font-body)",
            fontSize: "10px",
            letterSpacing: "0.2em",
            padding: "12px 24px",
          }}
          className="uppercase hover:bg-[var(--border-gold)] transition-colors duration-200"
        >
          Start Shopping
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {orders.map((order: any) => (
        <div
          key={order.id}
          style={{
            border: "1px solid var(--border-gold)",
            backgroundColor: "var(--surface-elevated)",
          }}
        >
          {/* Order header */}
          <button
            onClick={() => setExpanded(expanded === order.id ? null : order.id)}
            className="w-full flex items-center justify-between px-6 py-5 text-left"
          >
            <div className="flex items-center gap-6 flex-wrap">
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-secondary)",
                    fontSize: "9px",
                    letterSpacing: "0.2em",
                  }}
                  className="uppercase mb-1"
                >
                  Order
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-primary)",
                    fontSize: "12px",
                  }}
                >
                  #{order.id.slice(-8).toUpperCase()}
                </p>
              </div>
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-secondary)",
                    fontSize: "9px",
                    letterSpacing: "0.2em",
                  }}
                  className="uppercase mb-1"
                >
                  Date
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-primary)",
                    fontSize: "12px",
                  }}
                >
                  {new Date(order.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-secondary)",
                    fontSize: "9px",
                    letterSpacing: "0.2em",
                  }}
                  className="uppercase mb-1"
                >
                  Total
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--gold)",
                    fontSize: "13px",
                  }}
                >
                  ${order.total.toLocaleString()}
                </p>
              </div>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "9px",
                  letterSpacing: "0.15em",
                  color: STATUS_COLORS[order.status] ?? "var(--text-secondary)",
                  border: `1px solid ${STATUS_COLORS[order.status] ?? "var(--text-secondary)"}`,
                  padding: "3px 10px",
                  opacity: 0.9,
                }}
                className="uppercase"
              >
                {order.status}
              </span>
            </div>
            <motion.span
              animate={{ rotate: expanded === order.id ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              style={{ color: "var(--text-secondary)" }}
            >
              <ChevronDown size={14} strokeWidth={1.5} />
            </motion.span>
          </button>

          {/* Order items */}
          <AnimatePresence>
            {expanded === order.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div
                  className="px-6 pb-6"
                  style={{ borderTop: "1px solid var(--border-gold)" }}
                >
                  <div className="flex flex-col gap-3 pt-4 mb-5">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div
                          className="w-14 h-16 flex-shrink-0 overflow-hidden"
                          style={{ backgroundColor: "var(--surface-card)" }}
                        >
                          <img
                            src={item.product?.images?.[0]}
                            alt={item.product?.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            style={{
                              fontFamily: "var(--font-display)",
                              color: "var(--text-primary)",
                              fontSize: "15px",
                            }}
                            className="font-light leading-snug mb-1 truncate"
                          >
                            {item.product?.name}
                          </p>
                          <p
                            style={{
                              fontFamily: "var(--font-body)",
                              color: "var(--text-secondary)",
                              fontSize: "11px",
                              letterSpacing: "0.08em",
                            }}
                          >
                            Size {item.size} · Qty {item.quantity}
                          </p>
                        </div>
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--gold)",
                            fontSize: "14px",
                          }}
                        >
                          ${(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Address */}
                  {order.address && (
                    <div
                      className="mb-5"
                      style={{
                        padding: "12px 16px",
                        backgroundColor: "var(--surface-card)",
                        border: "1px solid var(--border-gold)",
                      }}
                    >
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-secondary)",
                          fontSize: "9px",
                          letterSpacing: "0.2em",
                        }}
                        className="uppercase mb-1"
                      >
                        Delivery Address
                      </p>
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-primary)",
                          fontSize: "12px",
                        }}
                      >
                        {order.address.fullName}
                      </p>
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-secondary)",
                          fontSize: "12px",
                        }}
                      >
                        {order.address.line1}, {order.address.city},{" "}
                        {order.address.country}
                      </p>
                    </div>
                  )}

                  {/* Cancel */}
                  {["PENDING", "CONFIRMED"].includes(order.status) && (
                    <button
                      onClick={() => cancelOrder(order.id)}
                      disabled={cancelling}
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "10px",
                        letterSpacing: "0.15em",
                        border: "1px solid var(--border-gold)",
                        padding: "8px 16px",
                      }}
                      className="uppercase hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200 disabled:opacity-50"
                    >
                      {cancelling ? "Cancelling…" : "Cancel Order"}
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

// ─── Addresses Tab ────────────────────────────────────────────
function AddressesTab() {
  const { data: addresses, isLoading } = useAddresses();
  const { mutate: deleteAddress } = useDeleteAddress();
  const { mutate: createAddress, isPending: creating } = useCreateAddress();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    line1: "",
    line2: "",
    city: "",
    country: "",
    postalCode: "",
    isDefault: false,
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createAddress(form, {
      onSuccess: () => {
        setShowForm(false);
        setForm({
          fullName: "",
          line1: "",
          line2: "",
          city: "",
          country: "",
          postalCode: "",
          isDefault: false,
        });
      },
    });
  };

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {addresses?.map((addr: any) => (
          <div
            key={addr.id}
            style={{
              border: "1px solid var(--border-gold)",
              backgroundColor: "var(--surface-elevated)",
              padding: "20px 24px",
            }}
            className="relative"
          >
            {addr.isDefault && (
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--gold)",
                  fontSize: "9px",
                  letterSpacing: "0.2em",
                  position: "absolute",
                  top: 16,
                  right: 16,
                }}
                className="uppercase"
              >
                Default
              </span>
            )}
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-primary)",
                fontSize: "14px",
                marginBottom: 4,
              }}
            >
              {addr.fullName}
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              {addr.line1}
              {addr.line2 ? `, ${addr.line2}` : ""}
              <br />
              {addr.city}, {addr.postalCode}
              <br />
              {addr.country}
            </p>
            <button
              onClick={() => deleteAddress(addr.id)}
              style={{
                marginTop: 12,
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "10px",
                letterSpacing: "0.15em",
              }}
              className="uppercase hover:text-[var(--gold)] transition-colors duration-200 flex items-center gap-1"
            >
              <X size={10} strokeWidth={1.5} /> Remove
            </button>
          </div>
        ))}

        {/* Add new */}
        <button
          onClick={() => setShowForm(true)}
          style={{
            border: "1px dashed var(--border-gold-strong)",
            backgroundColor: "transparent",
            minHeight: 120,
          }}
          className="flex flex-col items-center justify-center gap-2 hover:border-[var(--border-gold-strong)] transition-colors duration-200"
        >
          <Plus size={20} strokeWidth={1} style={{ color: "var(--gold)" }} />
          <span
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-secondary)",
              fontSize: "10px",
              letterSpacing: "0.2em",
            }}
            className="uppercase"
          >
            Add Address
          </span>
        </button>
      </div>

      {/* Address form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleCreate}
            style={{
              border: "1px solid var(--border-gold)",
              backgroundColor: "var(--surface-elevated)",
              padding: "24px",
            }}
            className="overflow-hidden"
          >
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-primary)",
                fontSize: "10px",
                letterSpacing: "0.25em",
                marginBottom: 20,
              }}
              className="uppercase"
            >
              New Address
            </p>

            {/* Google Maps autocomplete with Use My Location */}
            <AddressAutocomplete
              onSelect={(parsed) => setForm((f) => ({ ...f, ...parsed }))}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {[
                { key: "fullName", label: "Full Name", col: 2 },
                { key: "line1", label: "Address Line 1", col: 2 },
                { key: "line2", label: "Address Line 2 (optional)", col: 2 },
                { key: "city", label: "City", col: 1 },
                { key: "postalCode", label: "Postal Code", col: 1 },
                { key: "country", label: "Country", col: 2 },
              ].map(({ key, label, col }) => (
                <div key={key} className={col === 2 ? "md:col-span-2" : ""}>
                  <label
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "9px",
                      letterSpacing: "0.2em",
                      display: "block",
                      marginBottom: 6,
                    }}
                    className="uppercase"
                  >
                    {label}
                  </label>
                  <input
                    value={(form as any)[key]}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, [key]: e.target.value }))
                    }
                    required={key !== "line2"}
                    style={{
                      width: "100%",
                      backgroundColor: "var(--surface-card)",
                      border: "1px solid var(--border-gold-strong)",
                      color: "var(--text-primary)",
                      fontFamily: "var(--font-body)",
                      fontSize: "13px",
                      padding: "10px 14px",
                    }}
                    className="outline-none focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                  />
                </div>
              ))}
            </div>
            <label className="flex items-center gap-2 mb-5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) =>
                  setForm((f) => ({ ...f, isDefault: e.target.checked }))
                }
                style={{ accentColor: "var(--gold)" }}
              />
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "11px",
                  letterSpacing: "0.08em",
                }}
              >
                Set as default address
              </span>
            </label>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={creating}
                style={{
                  backgroundColor: "var(--gold)",
                  color: "var(--surface-base)",
                  fontFamily: "var(--font-body)",
                  fontSize: "10px",
                  letterSpacing: "0.2em",
                  padding: "12px 24px",
                }}
                className="uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-200 disabled:opacity-60"
              >
                {creating ? "Saving…" : "Save Address"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  border: "1px solid var(--border-gold-strong)",
                  color: "var(--text-secondary)",
                  fontFamily: "var(--font-body)",
                  fontSize: "10px",
                  letterSpacing: "0.2em",
                  padding: "12px 24px",
                }}
                className="uppercase hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Profile Tab ──────────────────────────────────────────────
function ProfileTab({ user }: { user: any }) {
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(user.name ?? "");
  const { mutate: updateProfile, isPending: savingName } = useUpdateProfile();

  const startEditing = () => {
    setName(user.name ?? "");
    setEditingName(true);
  };

  const handleSaveName = () => {
    const trimmed = name.trim();
    if (!trimmed || trimmed === user.name) {
      setEditingName(false);
      return;
    }
    updateProfile(trimmed, { onSuccess: () => setEditingName(false) });
  };

  return (
    <div
      style={{
        border: "1px solid var(--border-gold)",
        backgroundColor: "var(--surface-elevated)",
        padding: "32px",
      }}
      className="max-w-md"
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          backgroundColor: "var(--surface-card)",
          border: "1px solid var(--border-gold-strong)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 20,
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
              fontSize: "26px",
              fontStyle: "italic",
            }}
          >
            {user.name?.[0] ?? "?"}
          </span>
        )}
      </div>

      {/* Name — editable */}
      <div
        className="flex flex-col gap-1 mb-5"
        style={{
          borderBottom: "1px solid var(--border-gold)",
          paddingBottom: 16,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "9px",
            letterSpacing: "0.25em",
          }}
          className="uppercase"
        >
          Name
        </p>

        {editingName ? (
          <div className="flex items-center gap-3 mt-1">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              disabled={savingName}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleSaveName();
                }
                if (e.key === "Escape") setEditingName(false);
              }}
              style={{
                flex: 1,
                backgroundColor: "var(--surface-card)",
                border: "1px solid var(--border-gold-strong)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-body)",
                fontSize: "14px",
                padding: "8px 12px",
              }}
              className="outline-none focus:border-[var(--border-gold-strong)] transition-colors duration-200 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={handleSaveName}
              disabled={savingName || !name.trim()}
              aria-label="Save name"
              style={{ color: "var(--gold)" }}
              className="hover:text-[var(--gold)] transition-colors duration-200 disabled:opacity-50"
            >
              <Check size={16} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setEditingName(false)}
              disabled={savingName}
              aria-label="Cancel"
              style={{ color: "var(--text-secondary)" }}
              className="hover:text-[var(--gold)] transition-colors duration-200 disabled:opacity-50"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-primary)",
                fontSize: "14px",
              }}
            >
              {user.name ?? "—"}
            </p>
            <button
              type="button"
              onClick={startEditing}
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.2em",
              }}
              className="uppercase flex items-center gap-1 hover:text-[var(--gold)] transition-colors duration-200"
            >
              <Pencil size={11} strokeWidth={1.5} /> Edit
            </button>
          </div>
        )}
      </div>

      {/* Read-only fields */}
      {[
        { label: "Email", value: user.email },
        { label: "Role", value: user.role },
        {
          label: "Member Since",
          value: new Date(user.createdAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
          }),
        },
      ].map(({ label, value }) => (
        <div
          key={label}
          className="flex flex-col gap-1 mb-5"
          style={{
            borderBottom: "1px solid var(--border-gold)",
            paddingBottom: 16,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-secondary)",
              fontSize: "9px",
              letterSpacing: "0.25em",
            }}
            className="uppercase"
          >
            {label}
          </p>
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-primary)",
              fontSize: "14px",
            }}
          >
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}

// ─── Nominatim address types ──────────────────────────────────
interface ParsedAddress {
  line1: string;
  line2: string;
  city: string;
  country: string;
  postalCode: string;
}

interface NominatimResult {
  display_name: string;
  address: {
    house_number?: string;
    road?: string;
    suburb?: string;
    city?: string;
    town?: string;
    village?: string;
    county?: string;
    postcode?: string;
    country?: string;
  };
}

// Parse a Nominatim result into our ParsedAddress shape
function parseNominatim(result: NominatimResult): ParsedAddress {
  const a = result.address;
  const line1 = [a.house_number, a.road].filter(Boolean).join(" ");
  const city = a.city ?? a.town ?? a.village ?? a.county ?? "";
  return {
    line1,
    line2: a.suburb ?? "",
    city,
    country: a.country ?? "",
    postalCode: a.postcode ?? "",
  };
}

// ─── Address Autocomplete — Nominatim (free, no API key) ──────
function AddressAutocomplete({
  onSelect,
}: {
  onSelect: (parsed: ParsedAddress) => void;
}) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<NominatimResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search — waits 500ms after user stops typing
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim() || query.length < 3) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&q=${encodeURIComponent(query)}`,
          { headers: { "Accept-Language": "en" } },
        );
        const data: NominatimResult[] = await res.json();
        setSuggestions(data);
        setShowDropdown(data.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (result: NominatimResult) => {
    const parsed = parseNominatim(result);
    onSelect(parsed);
    setQuery(result.display_name);
    setShowDropdown(false);
  };

  // Use My Location — browser GPS → Nominatim reverse geocode
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocateError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocateError("");

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${coords.latitude}&lon=${coords.longitude}`,
            { headers: { "Accept-Language": "en" } },
          );
          const data: NominatimResult = await res.json();
          const parsed = parseNominatim(data);
          onSelect(parsed);
          setQuery(data.display_name);
        } catch {
          setLocateError("Could not determine your address. Try typing it.");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setLocateError(
          "Location access denied. Please allow it and try again.",
        );
      },
    );
  };

  return (
    <div className="mb-4" ref={containerRef} style={{ position: "relative" }}>
      <label
        style={{
          fontFamily: "var(--font-body)",
          color: "var(--text-secondary)",
          fontSize: "9px",
          letterSpacing: "0.2em",
          display: "block",
          marginBottom: 6,
        }}
        className="uppercase"
      >
        Search Address
      </label>

      <div className="flex gap-2">
        {/* Search input */}
        <div style={{ flex: 1, position: "relative" }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            placeholder="Start typing an address…"
            style={{
              width: "100%",
              backgroundColor: "var(--surface-card)",
              border: "1px solid var(--border-gold-strong)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-body)",
              fontSize: "13px",
              padding: "10px 14px",
            }}
            className="outline-none focus:border-[var(--border-gold-strong)] transition-colors duration-200 placeholder:text-[var(--text-tertiary)]"
          />

          {/* Searching spinner */}
          {searching && (
            <span
              style={{
                position: "absolute",
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-secondary)",
                fontSize: "10px",
                fontFamily: "var(--font-body)",
              }}
            >
              …
            </span>
          )}

          {/* Suggestions dropdown */}
          {showDropdown && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                backgroundColor: "var(--surface-card)",
                border: "1px solid var(--border-gold-strong)",
                borderTop: "none",
                zIndex: 50,
                maxHeight: 220,
                overflowY: "auto",
              }}
            >
              {suggestions.map((result, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelect(result)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 14px",
                    fontFamily: "var(--font-body)",
                    fontSize: "12px",
                    color: "var(--text-primary)",
                    borderBottom:
                      i < suggestions.length - 1
                        ? "1px solid var(--border-gold)"
                        : "none",
                    backgroundColor: "transparent",
                    display: "block",
                  }}
                  className="hover:bg-[var(--border-gold)] transition-colors duration-150"
                >
                  {result.display_name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Use My Location button */}
        <button
          type="button"
          onClick={handleUseMyLocation}
          disabled={locating}
          title="Use my current location"
          style={{
            flexShrink: 0,
            backgroundColor: "var(--surface-card)",
            border: "1px solid var(--border-gold-strong)",
            color: locating ? "var(--text-tertiary)" : "var(--gold)",
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontFamily: "var(--font-body)",
            fontSize: "10px",
            letterSpacing: "0.15em",
            whiteSpace: "nowrap",
            transition: "all 0.2s",
          }}
          className="uppercase hover:border-[var(--border-gold-strong)] disabled:opacity-40"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="3" />
            <line x1="12" y1="2" x2="12" y2="6" />
            <line x1="12" y1="18" x2="12" y2="22" />
            <line x1="2" y1="12" x2="6" y2="12" />
            <line x1="18" y1="12" x2="22" y2="12" />
          </svg>
          {locating ? "Locating…" : "My Location"}
        </button>
      </div>

      {/* Error from geolocation */}
      {locateError && (
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "#c97a4c",
            fontSize: "10px",
            marginTop: 6,
          }}
        >
          {locateError}
        </p>
      )}

      <p
        style={{
          fontFamily: "var(--font-body)",
          color: "var(--text-tertiary)",
          fontSize: "10px",
          letterSpacing: "0.05em",
          marginTop: 6,
        }}
      >
        Pick an address or use your location to auto-fill the fields below.
      </p>
    </div>
  );
}

// ─── Loading skeleton ─────────────────────────────────────────
function LoadingSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            height: 80,
            backgroundColor: "var(--surface-card)",
            animation: "pulse 2s infinite",
          }}
        />
      ))}
    </div>
  );
}
