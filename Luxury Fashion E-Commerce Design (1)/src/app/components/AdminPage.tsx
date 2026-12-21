import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  useLookbook,
  useCreateLookbook,
  useDeleteLookbook,
} from "../../hooks/useLookbook";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  Upload,
  Check,
  AlertCircle,
  Package,
  Tag,
  BarChart3,
  Users,
  ChevronDown,
  Loader2,
  ShoppingCart,
  TrendingUp,
  Shield,
  Boxes,
  LayoutGrid,
  ImagePlus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Ticket,
  Copy,
  Zap,
  Landmark,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { BrandsTab, fetchBrands } from "./BrandsTab";
import type { AdminBrand } from "./BrandsTab";
import { HeroSlidesTab } from "./HeroSlidesTab";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
  _count?: { products: number };
}

interface Variant {
  id?: string;
  size: string;
  color: string;
  stock: number;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  salePrice: number | null;
  images: string[];
  isNew: boolean;
  isFeatured: boolean;
  categoryId: string;
  brandId?: string | null;
  shippingInfo?: string | null;
  category: { id: string; name: string; slug: string };
  brand?: { id: string; name: string; slug: string } | null;
  variants: Variant[];
}

interface RecentOrder {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  items: { id: string }[];
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface Stats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  recentOrders: RecentOrder[];
  recentUsers: RecentUser[];
}

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  _count: { orders: number };
}

interface OrderItem {
  id: string;
  productId: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  product: { id: string; name: string; images: string[]; slug: string };
}

interface Order {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  paymentMethod: string | null;
  paymentStatus: string | null;
  user: { id: string; name: string; email: string };
  address: {
    fullName: string;
    line1: string;
    city: string;
    country: string;
    postalCode: string;
  };
  items: OrderItem[];
}

interface OrdersResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
}

interface InventoryVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  product: {
    id: string;
    name: string;
    slug: string;
    images: string[];
  };
}

interface PromoCode {
  id: string;
  code: string;
  discount: number;
  isActive: boolean;
  createdAt: string;
}

interface BankDetails {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  qrCodeUrl: string | null;
  mobileBankingNote: string;
}

// ─── API helpers ──────────────────────────────────────────────────────────────

const API = axios.create({ baseURL: "/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const fetchProducts = () =>
  API.get("/products").then((r) => {
    const data = r.data;
    if (Array.isArray(data)) return data as Product[];
    if (Array.isArray(data?.products)) return data.products as Product[];
    return [] as Product[];
  });

const fetchCategories = () =>
  API.get<Category[]>("/categories", { params: { _t: Date.now() } }).then(
    (r) => r.data,
  );

const fetchStats = () => API.get<Stats>("/admin/stats").then((r) => r.data);

const deleteProduct = (id: string) =>
  API.delete(`/products/${id}`).then((r) => r.data);

const updateProduct = (
  id: string,
  data: Partial<Product & { shippingInfo?: string | null }>,
) => API.patch(`/products/${id}`, data).then((r) => r.data);

const createProduct = (formData: FormData) =>
  API.post("/products", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);

// Admin user API
const fetchAllUsers = () =>
  API.get<AdminUser[]>("/admin/users").then((r) => r.data);

const updateUserRole = (id: string, role: string) =>
  API.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data);

const deleteUser = (id: string) =>
  API.delete(`/admin/users/${id}`).then((r) => r.data);

// Orders API
const fetchAllOrders = (page: number, status?: string) =>
  API.get<OrdersResponse>("/orders/admin/all", {
    params: {
      page,
      limit: 20,
      ...(status && status !== "ALL" ? { status } : {}),
    },
  }).then((r) => r.data);

const updateOrderStatus = (id: string, status: string) =>
  API.patch(`/orders/admin/${id}/status`, { status }).then((r) => r.data);

const markPaymentPaid = (id: string) =>
  API.post(`/payments/admin/${id}/verify`, { approve: true }).then(
    (r) => r.data,
  );

// Inventory API
const fetchInventory = () =>
  API.get<InventoryVariant[]>("/admin/inventory").then((r) => r.data);

const updateStock = (id: string, stock: number) =>
  API.patch(`/admin/inventory/${id}`, { stock }).then((r) => r.data);

// Promo API
const fetchPromos = () => API.get<PromoCode[]>("/promo").then((r) => r.data);

const createPromo = (data: { code: string; discount: number }) =>
  API.post<PromoCode>("/promo", data).then((r) => r.data);

const bulkGeneratePromos = (data: { count: number; discount: number }) =>
  API.post<PromoCode[]>("/promo/bulk", data).then((r) => r.data);

const togglePromo = (id: string, isActive: boolean) =>
  API.patch(`/promo/${id}`, { isActive }).then((r) => r.data);

const deletePromo = (id: string) =>
  API.delete(`/promo/${id}`).then((r) => r.data);

// Bank / mobile banking details API
const fetchBankDetails = () =>
  API.get<BankDetails>("/payments/bank-details").then((r) => r.data);

const updateBankDetails = (
  data: Partial<{
    bankName: string;
    accountName: string;
    accountNumber: string;
    qrCodeUrl: string | null;
    mobileBankingNote: string;
  }>,
) => API.put("/payments/admin/bank-details", data).then((r) => r.data);

// Category API
const createCategory = (data: { name: string; slug: string; image?: string }) =>
  API.post("/categories", data).then((r) => r.data);

// Admin: update a category (e.g. change its image)
const updateCategory = (
  id: string,
  data: Partial<{ name: string; slug: string; image: string }>,
) => API.patch(`/categories/${id}`, data).then((r) => r.data);

const deleteCategory = (id: string) =>
  API.delete(`/categories/${id}`).then((r) => r.data);

// ─── Empty form state ─────────────────────────────────────────────────────────

const emptyForm = () => ({
  name: "",
  slug: "",
  description: "",
  price: "",
  salePrice: "",
  categoryId: "",
  brandId: "",
  shippingInfo: "",
  isNew: false,
  isFeatured: false,
  variants: [{ size: "XS", color: "#1a1a1a", stock: 0 }] as Variant[],
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  CONFIRMED: { bg: "var(--border-gold)", text: "var(--gold)" },
  SHIPPED: { bg: "rgba(80,160,200,0.12)", text: "#50a0c8" },
  DELIVERED: { bg: "rgba(80,180,100,0.12)", text: "#50b464" },
  PENDING: { bg: "rgba(138,128,112,0.12)", text: "var(--text-secondary)" },
  CANCELLED: { bg: "rgba(180,60,60,0.12)", text: "#b43c3c" },
  REFUNDED: { bg: "rgba(150,100,200,0.12)", text: "#9664c8" },
};

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_COLORS[status] ?? STATUS_COLORS.PENDING;
  return (
    <span
      style={{
        backgroundColor: s.bg,
        color: s.text,
        fontFamily: "var(--font-body)",
        fontSize: "8px",
        letterSpacing: "0.2em",
        padding: "3px 10px",
      }}
      className="uppercase"
    >
      {status}
    </span>
  );
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function SkeletonRows({
  count = 4,
  height = 64,
}: {
  count?: number;
  height?: number;
}) {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height,
            backgroundColor: "var(--surface-card)",
            animation: "pulse 2s infinite",
          }}
        />
      ))}
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  accent?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        backgroundColor: accent ? "var(--border-gold)" : "var(--surface-base)",
        border: `1px solid ${accent ? "var(--border-gold-strong)" : "var(--border-gold)"}`,
        padding: "24px",
      }}
    >
      <div className="flex items-start justify-between mb-4">
        <Icon size={16} strokeWidth={1.5} style={{ color: "var(--gold)" }} />
        <span
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-tertiary)",
            fontSize: "9px",
            letterSpacing: "0.25em",
          }}
          className="uppercase"
        >
          {label}
        </span>
      </div>
      <p
        style={{
          fontFamily: "var(--font-display)",
          color: "var(--text-primary)",
          fontSize: "36px",
          lineHeight: 1,
        }}
        className="font-light"
      >
        {value}
      </p>
    </motion.div>
  );
}

// ─── Product row ──────────────────────────────────────────────────────────────

function ProductRow({
  product,
  onEdit,
  onDelete,
  isDeleting,
}: {
  product: Product;
  onEdit: (p: Product) => void;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}) {
  const image = product.images?.[0] ?? "";
  const displayPrice = product.salePrice ?? product.price;

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ borderBottom: "1px solid var(--border-gold)" }}
    >
      <td className="py-4 pr-4">
        <div
          className="w-12 h-14 overflow-hidden flex-shrink-0"
          style={{ backgroundColor: "var(--surface-card)" }}
        >
          {image && (
            <img
              src={image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          )}
        </div>
      </td>
      <td className="py-4 pr-6">
        <p
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--text-primary)",
            fontSize: "15px",
          }}
          className="font-light leading-snug mb-0.5"
        >
          {product.name}
        </p>
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "10px",
            letterSpacing: "0.1em",
          }}
        >
          {product.slug}
        </p>
      </td>
      <td className="py-4 pr-6">
        <span
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "11px",
            border: "1px solid var(--border-gold)",
            padding: "3px 10px",
            letterSpacing: "0.08em",
          }}
        >
          {product.category?.name}
        </span>
      </td>
      <td className="py-4 pr-6">
        <div className="flex items-center gap-2">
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
                color: "var(--text-tertiary)",
                fontFamily: "var(--font-body)",
                fontSize: "12px",
                textDecoration: "line-through",
              }}
            >
              ${product.price.toLocaleString()}
            </span>
          )}
        </div>
      </td>
      <td className="py-4 pr-6">
        <div className="flex gap-2">
          {product.isNew && (
            <span
              style={{
                backgroundColor: "var(--border-gold)",
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "8px",
                letterSpacing: "0.2em",
                padding: "2px 8px",
              }}
              className="uppercase"
            >
              New
            </span>
          )}
          {product.isFeatured && (
            <span
              style={{
                backgroundColor: "var(--border-gold)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "8px",
                letterSpacing: "0.2em",
                padding: "2px 8px",
              }}
              className="uppercase"
            >
              Featured
            </span>
          )}
        </div>
      </td>
      <td className="py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onEdit(product)}
            style={{ color: "var(--text-secondary)" }}
            className="hover:text-[var(--gold)] transition-colors duration-200"
          >
            <Pencil size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onDelete(product.id)}
            disabled={isDeleting}
            style={{ color: "var(--text-secondary)" }}
            className="hover:text-red-400 transition-colors duration-200 disabled:opacity-40"
          >
            {isDeleting ? (
              <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
            ) : (
              <Trash2 size={14} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </td>
    </motion.tr>
  );
}

// ─── API: lookbook product assignment ────────────────────────────────────────

const fetchLookbookProducts = (lookbookId: string) =>
  API.get(`/lookbook/${lookbookId}/products`).then((r) =>
    Array.isArray(r.data) ? (r.data as { id: string }[]) : [],
  );

const setLookbookProducts = (lookbookId: string, productIds: string[]) =>
  API.put(`/lookbook/${lookbookId}/products`, { productIds }).then(
    (r) => r.data,
  );

// ─── LookbookProductPanel ─────────────────────────────────────────────────────

function LookbookProductPanel({
  look,
  allProducts,
  onClose,
}: {
  look: { id: string; title: string; season: string };
  allProducts: Product[];
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const { data: assigned = [], isLoading } = useQuery({
    queryKey: ["lookbook-products", look.id],
    queryFn: () => fetchLookbookProducts(look.id),
  });

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [initialised, setInitialised] = useState(false);

  if (!initialised && !isLoading && assigned.length >= 0) {
    setSelected(new Set(assigned.map((p) => p.id)));
    setInitialised(true);
  }

  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const filtered = allProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.name.toLowerCase().includes(search.toLowerCase()),
  );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    try {
      await setLookbookProducts(look.id, Array.from(selected));
      qc.invalidateQueries({ queryKey: ["lookbook-products", look.id] });
      qc.invalidateQueries({ queryKey: ["lookbook", look.id] });
      onClose();
    } catch (err: any) {
      setSaveError(err?.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    backgroundColor: "var(--surface-card)",
    border: "1px solid var(--border-gold)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: "12px",
    padding: "9px 14px",
    outline: "none",
  };

  return (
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
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 60 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
        className="fixed right-0 top-0 bottom-0 z-50 flex flex-col"
        style={{
          width: "min(560px, 100vw)",
          backgroundColor: "var(--surface-base)",
          borderLeft: "1px solid var(--border-gold)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-start justify-between px-8 py-6"
          style={{
            borderBottom: "1px solid var(--border-gold)",
            flexShrink: 0,
          }}
        >
          <div>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--gold)",
                fontSize: "9px",
                letterSpacing: "0.35em",
                marginBottom: 6,
              }}
              className="uppercase"
            >
              {look.season}
            </p>
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                fontSize: "20px",
              }}
              className="font-light"
            >
              {look.title}
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "10px",
                marginTop: 4,
              }}
            >
              {selected.size} product{selected.size !== 1 ? "s" : ""} selected
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ color: "var(--text-secondary)", marginTop: 4 }}
            className="hover:text-[var(--gold)] transition-colors duration-200"
          >
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>
        <div
          className="px-8 py-4"
          style={{
            flexShrink: 0,
            borderBottom: "1px solid var(--border-gold)",
          }}
        >
          <input
            style={inputStyle}
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex-1 overflow-y-auto px-8 py-4">
          {isLoading ? (
            <SkeletonRows count={5} height={56} />
          ) : filtered.length === 0 ? (
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-tertiary)",
                fontSize: "13px",
                paddingTop: 24,
              }}
            >
              No products match "{search}"
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {filtered.map((product) => {
                const isSelected = selected.has(product.id);
                return (
                  <button
                    key={product.id}
                    onClick={() => toggle(product.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 12px",
                      border: `1px solid ${isSelected ? "var(--border-gold-strong)" : "var(--border-gold)"}`,
                      backgroundColor: isSelected
                        ? "var(--border-gold)"
                        : "transparent",
                      transition: "all 0.15s ease",
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 46,
                        flexShrink: 0,
                        backgroundColor: "var(--surface-card)",
                        overflow: "hidden",
                      }}
                    >
                      {product.images?.[0] && (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-primary)",
                          fontSize: "13px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {product.name}
                      </p>
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-secondary)",
                          fontSize: "10px",
                          letterSpacing: "0.08em",
                        }}
                      >
                        {product.category?.name} · $
                        {product.salePrice ?? product.price}
                      </p>
                    </div>
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        flexShrink: 0,
                        border: `1px solid ${isSelected ? "var(--gold)" : "var(--border-gold-strong)"}`,
                        backgroundColor: isSelected
                          ? "var(--gold)"
                          : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.15s ease",
                      }}
                    >
                      {isSelected && (
                        <Check
                          size={10}
                          strokeWidth={2.5}
                          style={{ color: "var(--surface-base)" }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div
          className="px-8 py-6"
          style={{ borderTop: "1px solid var(--border-gold)", flexShrink: 0 }}
        >
          {saveError && (
            <div
              className="flex items-center gap-2 mb-4"
              style={{ color: "rgba(201,76,76,0.9)" }}
            >
              <AlertCircle size={13} strokeWidth={1.5} />
              <span
                style={{ fontFamily: "var(--font-body)", fontSize: "12px" }}
              >
                {saveError}
              </span>
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              style={{
                flex: 1,
                border: "1px solid var(--border-gold-strong)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "12px",
              }}
              className="uppercase hover:text-[var(--text-primary)] transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                flex: 2,
                backgroundColor: "var(--gold)",
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.25em",
                padding: "12px",
              }}
              className="uppercase font-medium flex items-center justify-center gap-2 disabled:opacity-60 hover:bg-[var(--gold)] transition-colors duration-200"
            >
              {saving ? (
                <>
                  <Loader2
                    size={12}
                    strokeWidth={1.5}
                    className="animate-spin"
                  />{" "}
                  Saving…
                </>
              ) : (
                <>
                  Save {selected.size} Product{selected.size !== 1 ? "s" : ""}
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}

// ─── LookbookManager ─────────────────────────────────────────────────────────

function LookbookManager({ allProducts }: { allProducts: Product[] }) {
  const { data: looks = [], isLoading } = useLookbook();
  const { mutate: createLook, isPending: creating } = useCreateLookbook();
  const { mutate: deleteLook } = useDeleteLookbook();
  const [form, setForm] = useState<{
    title: string;
    season: string;
    image: string;
  }>({ title: "", season: "AW25", image: "" });
  const [showForm, setShowForm] = useState(false);
  const [imageMode, setImageMode] = useState<"url" | "file">("url");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [editingProducts, setEditingProducts] = useState<{
    id: string;
    title: string;
    season: string;
  } | null>(null);

  const handleFile = (picked: FileList | null) => {
    if (!picked?.[0]) return;
    const f = picked[0];
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    let imageUrl = form.image;
    if (imageMode === "file") {
      if (!file) {
        setError("Please select an image file.");
        return;
      }
      setUploading(true);
      try {
        const fd = new FormData();
        fd.append("images", file);
        const res = await API.post("/upload", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = res.data?.url ?? res.data?.urls?.[0] ?? res.data?.[0];
        if (!imageUrl) throw new Error("No URL returned from upload");
      } catch (err: any) {
        setError(
          err?.response?.data?.message || err?.message || "Upload failed",
        );
        setUploading(false);
        return;
      }
      setUploading(false);
    }
    if (!imageUrl) {
      setError("Please provide an image URL.");
      return;
    }
    createLook(
      {
        title: form.title,
        season: form.season,
        image: imageUrl,
        orderIndex: (looks as any[]).length,
      },
      {
        onSuccess: () => {
          setForm({ title: "", season: "AW25", image: "" });
          setFile(null);
          setPreview("");
          setError("");
          setShowForm(false);
        },
        onError: (err: any) =>
          setError(err?.response?.data?.message || "Failed to save look"),
      },
    );
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    backgroundColor: "var(--surface-card)",
    border: "1px solid var(--border-gold)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: "13px",
    padding: "10px 14px",
    outline: "none",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "13px",
          }}
        >
          {(looks as any[]).length}{" "}
          {(looks as any[]).length === 1 ? "look" : "looks"}
        </p>
        <button
          onClick={() => {
            setShowForm((v) => !v);
            setError("");
          }}
          style={{
            backgroundColor: "var(--gold)",
            color: "var(--surface-base)",
            fontFamily: "var(--font-body)",
            fontSize: "10px",
            letterSpacing: "0.2em",
            padding: "10px 22px",
          }}
          className="uppercase flex items-center gap-2 hover:bg-[var(--gold)] transition-colors duration-300 font-medium"
        >
          <Plus size={13} strokeWidth={2} /> New Look
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="flex flex-col gap-4 mb-8 p-6"
          style={{ border: "1px solid var(--border-gold)" }}
        >
          <div>
            <label
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.25em",
              }}
              className="uppercase block mb-1.5"
            >
              Title
            </label>
            <input
              required
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              style={inputStyle}
            />
          </div>
          <div>
            <label
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.25em",
              }}
              className="uppercase block mb-1.5"
            >
              Season
            </label>
            <input
              required
              value={form.season}
              onChange={(e) =>
                setForm((f) => ({ ...f, season: e.target.value }))
              }
              style={inputStyle}
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "9px",
                  letterSpacing: "0.25em",
                }}
                className="uppercase"
              >
                Image
              </label>
              <div
                className="flex"
                style={{ border: "1px solid var(--border-gold)" }}
              >
                {(["url", "file"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setImageMode(mode);
                      setFile(null);
                      setPreview("");
                      setForm((f) => ({ ...f, image: "" }));
                      setError("");
                    }}
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: "9px",
                      letterSpacing: "0.2em",
                      padding: "5px 14px",
                      backgroundColor:
                        imageMode === mode ? "var(--gold)" : "transparent",
                      color:
                        imageMode === mode
                          ? "var(--surface-base)"
                          : "var(--text-secondary)",
                      transition: "all 0.2s",
                    }}
                    className="uppercase"
                  >
                    {mode === "url" ? "URL" : "Upload"}
                  </button>
                ))}
              </div>
            </div>
            {imageMode === "url" ? (
              <input
                value={form.image}
                onChange={(e) =>
                  setForm((f) => ({ ...f, image: e.target.value }))
                }
                placeholder="https://..."
                style={inputStyle}
              />
            ) : (
              <div>
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFile(e.dataTransfer.files);
                  }}
                  style={{
                    border: "1px dashed var(--border-gold-strong)",
                    padding: "28px",
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                  className="hover:border-[var(--border-gold-strong)] transition-colors duration-200"
                >
                  <Upload
                    size={20}
                    strokeWidth={1.5}
                    style={{ color: "var(--gold)", margin: "0 auto 8px" }}
                  />
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "11px",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {file ? file.name : "Drop an image or click to upload"}
                  </p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files)}
                  />
                </div>
                {preview && (
                  <div
                    className="relative mt-3 w-24 h-32 overflow-hidden"
                    style={{ backgroundColor: "var(--surface-card)" }}
                  >
                    <img src={preview} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setPreview("");
                      }}
                      style={{
                        position: "absolute",
                        top: 2,
                        right: 2,
                        backgroundColor: "var(--overlay-backdrop)",
                        color: "var(--text-primary)",
                        padding: 2,
                      }}
                    >
                      <X size={10} strokeWidth={2} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          {error && (
            <div
              className="flex items-center gap-2"
              style={{ color: "rgba(201,76,76,0.9)" }}
            >
              <AlertCircle size={14} strokeWidth={1.5} />
              <span
                style={{ fontFamily: "var(--font-body)", fontSize: "12px" }}
              >
                {error}
              </span>
            </div>
          )}
          <button
            type="submit"
            disabled={creating || uploading || (imageMode === "file" && !file)}
            style={{
              backgroundColor: "var(--gold)",
              color: "var(--surface-base)",
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              letterSpacing: "0.25em",
              padding: "14px",
            }}
            className="uppercase font-medium disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <Loader2 size={13} strokeWidth={1.5} className="animate-spin" />{" "}
                Uploading…
              </>
            ) : creating ? (
              <>
                <Loader2 size={13} strokeWidth={1.5} className="animate-spin" />{" "}
                Saving…
              </>
            ) : (
              "Save Look"
            )}
          </button>
        </form>
      )}

      <div className="flex flex-col gap-3">
        {(looks as any[]).map((look) => (
          <div
            key={look.id}
            className="flex items-center gap-4 p-4"
            style={{ border: "1px solid var(--border-gold)" }}
          >
            <div
              className="w-16 h-20 overflow-hidden flex-shrink-0"
              style={{ backgroundColor: "var(--surface-card)" }}
            >
              <img
                src={look.image}
                alt={look.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  fontSize: "16px",
                }}
                className="font-light"
              >
                {look.title}
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "10px",
                  letterSpacing: "0.15em",
                }}
              >
                {look.season}
              </p>
              {look.products && (
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-tertiary)",
                    fontSize: "10px",
                    marginTop: 3,
                  }}
                >
                  {look.products.length} product
                  {look.products.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() =>
                  setEditingProducts({
                    id: look.id,
                    title: look.title,
                    season: look.season,
                  })
                }
                style={{
                  color: "var(--text-secondary)",
                  fontFamily: "var(--font-body)",
                  fontSize: "9px",
                  letterSpacing: "0.18em",
                  border: "1px solid var(--border-gold)",
                  padding: "5px 12px",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
                className="uppercase hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200"
              >
                <Package size={11} strokeWidth={1.5} /> Products
              </button>
              <button
                onClick={() => deleteLook(look.id)}
                style={{ color: "var(--text-secondary)" }}
                className="hover:text-red-400 transition-colors duration-200"
              >
                <Trash2 size={14} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {editingProducts && (
          <LookbookProductPanel
            look={editingProducts}
            allProducts={allProducts}
            onClose={() => setEditingProducts(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Product form modal ───────────────────────────────────────────────────────

function ProductFormModal({
  open,
  onClose,
  editProduct,
  categories,
  brands,
}: {
  open: boolean;
  onClose: () => void;
  editProduct: Product | null;
  categories: Category[];
  brands: AdminBrand[];
}) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState(emptyForm());
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    // Always reset transient state when the modal opens
    setError("");
    setSuccess(false);
    if (editProduct) {
      setForm({
        name: editProduct.name,
        slug: editProduct.slug,
        description: editProduct.description,
        price: String(editProduct.price),
        salePrice: editProduct.salePrice ? String(editProduct.salePrice) : "",
        categoryId: editProduct.categoryId,
        brandId: editProduct.brandId ?? "",
        shippingInfo: editProduct.shippingInfo ?? "",
        isNew: editProduct.isNew,
        isFeatured: editProduct.isFeatured,
        variants: editProduct.variants,
      });
      setPreviews(editProduct.images ?? []);
      setFiles([]);
    } else {
      setForm(emptyForm());
      setPreviews([]);
      setFiles([]);
    }
  }, [open, editProduct]);

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["brands"] });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1200);
    },
    onError: (err: any) =>
      setError(err?.response?.data?.message || "Failed to save product"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      updateProduct(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["brands"] });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1200);
    },
    onError: (err: any) =>
      setError(err?.response?.data?.message || "Failed to update product"),
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleFiles = (picked: FileList | null) => {
    if (!picked) return;
    const arr = Array.from(picked);
    setFiles((f) => [...f, ...arr]);
  };

  const autoSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  const addVariant = () =>
    setForm((f) => ({
      ...f,
      variants: [...f.variants, { size: "M", color: "#1a1a1a", stock: 0 }],
    }));
  const removeVariant = (i: number) =>
    setForm((f) => ({
      ...f,
      variants: f.variants.filter((_, idx) => idx !== i),
    }));
  const updateVariant = (i: number, key: keyof Variant, value: any) =>
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, idx) =>
        idx === i ? { ...v, [key]: value } : v,
      ),
    }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (editProduct) {
      // If new images were added, upload them via multipart; otherwise PATCH JSON
      if (files.length > 0) {
        const fd = new FormData();
        fd.append("name", form.name);
        fd.append("slug", form.slug);
        fd.append("description", form.description);
        fd.append("price", form.price);
        if (form.salePrice) fd.append("salePrice", form.salePrice);
        fd.append("categoryId", form.categoryId);
        fd.append("brandId", form.brandId);
        fd.append("isNew", String(form.isNew));
        fd.append("isFeatured", String(form.isFeatured));
        if (form.shippingInfo) fd.append("shippingInfo", form.shippingInfo);
        fd.append("variants", JSON.stringify(form.variants));
        // Surviving existing image URLs (not replaced)
        fd.append("existingImages", JSON.stringify(previews));
        files.forEach((f) => fd.append("images", f));
        // Use a FormData-aware version of update
        API.patch(`/products/${editProduct.id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        })
          .then(() => {
            qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["brands"] });
            setSuccess(true);
            setTimeout(() => {
              setSuccess(false);
              onClose();
            }, 1200);
          })
          .catch((err: any) =>
            setError(
              err?.response?.data?.message || "Failed to update product",
            ),
          );
      } else {
        updateMutation.mutate({
          id: editProduct.id,
          data: {
            name: form.name,
            slug: form.slug,
            description: form.description,
            price: parseFloat(form.price),
            salePrice: form.salePrice ? parseFloat(form.salePrice) : null,
            categoryId: form.categoryId,
            brandId: form.brandId || null,
            isNew: form.isNew,
            isFeatured: form.isFeatured,
            shippingInfo: form.shippingInfo || null,
            images: previews, // surviving existing images
            variants: form.variants,
          },
        });
      }
    } else {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("slug", form.slug);
      fd.append("description", form.description);
      fd.append("price", form.price);
      if (form.salePrice) fd.append("salePrice", form.salePrice);
      fd.append("categoryId", form.categoryId);
        fd.append("brandId", form.brandId);
      fd.append("isNew", String(form.isNew));
      fd.append("isFeatured", String(form.isFeatured));
      if (form.shippingInfo) fd.append("shippingInfo", form.shippingInfo);
      fd.append("variants", JSON.stringify(form.variants));
      files.forEach((f) => fd.append("images", f));
      createMutation.mutate(fd);
    }
  };

  const label = (text: string) => (
    <span
      style={{
        fontFamily: "var(--font-body)",
        color: "var(--text-secondary)",
        fontSize: "9px",
        letterSpacing: "0.25em",
      }}
      className="uppercase block mb-1.5"
    >
      {text}
    </span>
  );

  const inputStyle: React.CSSProperties = {
    width: "100%",
    backgroundColor: "var(--surface-card)",
    border: "1px solid var(--border-gold)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: "13px",
    padding: "10px 14px",
    outline: "none",
    letterSpacing: "0.04em",
  };

  return (
    <AnimatePresence>
      {open && (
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
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 60 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed right-0 top-0 bottom-0 z-50 overflow-y-auto"
            style={{
              width: "min(620px, 100vw)",
              backgroundColor: "var(--surface-base)",
              borderLeft: "1px solid var(--border-gold)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between px-8 py-6"
              style={{ borderBottom: "1px solid var(--border-gold)" }}
            >
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  fontSize: "22px",
                }}
                className="font-light"
              >
                {editProduct ? "Edit Product" : "New Product"}
              </p>
              <button
                onClick={onClose}
                style={{ color: "var(--text-secondary)" }}
                className="hover:text-[var(--gold)] transition-colors duration-200"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="px-8 py-8 flex flex-col gap-6"
            >
              <div>
                {label("Product Name")}
                <input
                  style={inputStyle}
                  value={form.name}
                  required
                  onChange={(e) => {
                    const n = e.target.value;
                    setForm((f) => ({ ...f, name: n, slug: autoSlug(n) }));
                  }}
                  className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                />
              </div>
              <div>
                {label("Slug")}
                <input
                  style={inputStyle}
                  value={form.slug}
                  required
                  onChange={(e) =>
                    setForm((f) => ({ ...f, slug: e.target.value }))
                  }
                  className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                />
              </div>
              <div>
                {label("Description")}
                <textarea
                  style={{ ...inputStyle, minHeight: 90, resize: "vertical" }}
                  value={form.description}
                  required
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  {label("Price ($)")}
                  <input
                    style={inputStyle}
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    required
                    onChange={(e) =>
                      setForm((f) => ({ ...f, price: e.target.value }))
                    }
                    className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                  />
                </div>
                <div>
                  {label("Sale Price ($) — optional")}
                  <input
                    style={inputStyle}
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.salePrice}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, salePrice: e.target.value }))
                    }
                    className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                  />
                </div>
              </div>
              <div>
                {label("Category")}
                <div className="relative">
                  <select
                    style={{
                      ...inputStyle,
                      appearance: "none",
                      paddingRight: 32,
                    }}
                    value={form.categoryId}
                    required
                    onChange={(e) =>
                      setForm((f) => ({ ...f, categoryId: e.target.value }))
                    }
                    className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                  >
                    <option
                      value=""
                      style={{ backgroundColor: "var(--surface-card)" }}
                    >
                      Select category
                    </option>
                    {(Array.isArray(categories) ? categories : []).map((c) => (
                      <option
                        key={c.id}
                        value={c.id}
                        style={{ backgroundColor: "var(--surface-card)" }}
                      >
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={12}
                    strokeWidth={1.5}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--text-secondary)",
                      pointerEvents: "none",
                    }}
                  />
                </div>
              </div>
              <div>
                {label("Brand — optional")}
                <div className="relative">
                  <select
                    style={{
                      ...inputStyle,
                      appearance: "none",
                      paddingRight: 32,
                    }}
                    value={form.brandId}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, brandId: e.target.value }))
                    }
                    className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                  >
                    <option
                      value=""
                      style={{ backgroundColor: "var(--surface-card)" }}
                    >
                      No brand
                    </option>
                    {(Array.isArray(brands) ? brands : []).map((b) => (
                      <option
                        key={b.id}
                        value={b.id}
                        style={{ backgroundColor: "var(--surface-card)" }}
                      >
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={12}
                    strokeWidth={1.5}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--text-secondary)",
                      pointerEvents: "none",
                    }}
                  />
                </div>
              </div>
              <div>
                {label("Shipping Info — optional")}
                <textarea
                  style={{ ...inputStyle, minHeight: 70, resize: "vertical" }}
                  placeholder="e.g. Free shipping over $500. Returns within 30 days."
                  value={form.shippingInfo}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, shippingInfo: e.target.value }))
                  }
                  className="focus:border-[var(--border-gold-strong)] transition-colors duration-200"
                />
              </div>
              <div className="flex gap-6">
                {(["isNew", "isFeatured"] as const).map((key) => (
                  <label
                    key={key}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, [key]: e.target.checked }))
                      }
                      style={{ accentColor: "var(--gold)" }}
                    />
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "11px",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {key === "isNew" ? "Mark as New" : "Featured"}
                    </span>
                  </label>
                ))}
              </div>
              <div>
                {label(
                  editProduct
                    ? "Product Images (existing — remove to replace)"
                    : "Product Images",
                )}
                {/* Existing images when editing */}
                {editProduct && previews.length > 0 && (
                  <div className="flex gap-2 mb-3 flex-wrap">
                    {previews.map((src, i) => (
                      <div
                        key={i}
                        className="relative w-16 h-20 overflow-hidden"
                        style={{ backgroundColor: "var(--surface-card)" }}
                      >
                        <img
                          src={src}
                          className="w-full h-full object-cover"
                          alt=""
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setPreviews((p) => p.filter((_, j) => j !== i))
                          }
                          style={{
                            position: "absolute",
                            top: 2,
                            right: 2,
                            backgroundColor: "var(--overlay-backdrop)",
                            color: "var(--text-primary)",
                            padding: 2,
                          }}
                        >
                          <X size={10} strokeWidth={2} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {/* Upload drop zone — for create always, for edit only if adding new images */}
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFiles(e.dataTransfer.files);
                  }}
                  style={{
                    border: "1px dashed var(--border-gold-strong)",
                    padding: "28px",
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                  className="hover:border-[var(--border-gold-strong)] transition-colors duration-200"
                >
                  <Upload
                    size={20}
                    strokeWidth={1.5}
                    style={{ color: "var(--gold)", margin: "0 auto 8px" }}
                  />
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "11px",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {editProduct
                      ? "Drop new images to add"
                      : "Drop images or click to upload"}
                  </p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                  />
                </div>
                {/* New file previews (for both create and edit) */}
                {files.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {files.map((_, i) => {
                      const src = URL.createObjectURL(files[i]);
                      return (
                        <div
                          key={i}
                          className="relative w-16 h-20 overflow-hidden"
                          style={{
                            backgroundColor: "var(--surface-card)",
                            border: "1px solid var(--border-gold-strong)",
                          }}
                        >
                          <img
                            src={src}
                            className="w-full h-full object-cover"
                            alt=""
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFiles((f) => f.filter((_, j) => j !== i))
                            }
                            style={{
                              position: "absolute",
                              top: 2,
                              right: 2,
                              backgroundColor: "var(--overlay-backdrop)",
                              color: "var(--text-primary)",
                              padding: 2,
                            }}
                          >
                            <X size={10} strokeWidth={2} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  {label("Variants (Size / Color / Stock)")}
                  <button
                    type="button"
                    onClick={addVariant}
                    style={{
                      color: "var(--gold)",
                      fontFamily: "var(--font-body)",
                      fontSize: "10px",
                      letterSpacing: "0.15em",
                    }}
                    className="uppercase flex items-center gap-1 hover:opacity-70 transition-opacity duration-200"
                  >
                    <Plus size={10} strokeWidth={2} /> Add
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {form.variants.map((v, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        style={{
                          ...inputStyle,
                          width: 60,
                          padding: "8px 10px",
                          flex: "0 0 60px",
                        }}
                        placeholder="Size"
                        value={v.size}
                        onChange={(e) =>
                          updateVariant(i, "size", e.target.value)
                        }
                      />
                      <input
                        type="color"
                        value={v.color}
                        onChange={(e) =>
                          updateVariant(i, "color", e.target.value)
                        }
                        style={{
                          width: 32,
                          height: 32,
                          border: "1px solid var(--border-gold-strong)",
                          backgroundColor: "var(--surface-card)",
                          cursor: "pointer",
                          padding: 2,
                          flexShrink: 0,
                        }}
                      />
                      <input
                        style={{
                          ...inputStyle,
                          width: 72,
                          padding: "8px 10px",
                          flex: "0 0 72px",
                        }}
                        type="number"
                        min="0"
                        placeholder="Stock"
                        value={v.stock}
                        onChange={(e) =>
                          updateVariant(
                            i,
                            "stock",
                            parseInt(e.target.value) || 0,
                          )
                        }
                      />
                      <button
                        type="button"
                        onClick={() => removeVariant(i)}
                        style={{ color: "var(--text-tertiary)" }}
                        className="hover:text-red-400 transition-colors duration-200 flex-shrink-0"
                      >
                        <X size={12} strokeWidth={2} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              {error && (
                <div
                  className="flex items-center gap-2"
                  style={{ color: "rgba(201,76,76,0.9)" }}
                >
                  <AlertCircle size={14} strokeWidth={1.5} />
                  <span
                    style={{ fontFamily: "var(--font-body)", fontSize: "12px" }}
                  >
                    {error}
                  </span>
                </div>
              )}
              <button
                type="submit"
                disabled={isPending || success}
                style={{
                  backgroundColor: success ? "#2a4a2a" : "var(--gold)",
                  color: success ? "#c9f0c9" : "var(--surface-base)",
                  fontFamily: "var(--font-body)",
                  fontSize: "11px",
                  letterSpacing: "0.25em",
                  padding: "16px",
                  marginTop: 4,
                  transition: "background-color 0.3s",
                }}
                className="uppercase font-medium flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {success ? (
                  <>
                    <Check size={14} strokeWidth={2} /> Saved
                  </>
                ) : isPending ? (
                  <>
                    <Loader2
                      size={14}
                      strokeWidth={1.5}
                      className="animate-spin"
                    />{" "}
                    Saving…
                  </>
                ) : editProduct ? (
                  "Update Product"
                ) : (
                  "Create Product"
                )}
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Stats tab ────────────────────────────────────────────────────────────────

function StatsTab({ stats }: { stats: Stats | undefined }) {
  if (!stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              height: 120,
              backgroundColor: "var(--surface-card)",
              animation: "pulse 2s infinite",
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard label="Products" value={stats.totalProducts} icon={Package} />
        <StatCard
          label="Orders"
          value={stats.totalOrders}
          icon={ShoppingCart}
        />
        <StatCard
          label="Revenue"
          value={`$${stats.totalRevenue.toLocaleString()}`}
          icon={TrendingUp}
          accent
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          style={{ border: "1px solid var(--border-gold)" }}
        >
          <div
            className="flex items-center justify-between px-6 py-4"
            style={{ borderBottom: "1px solid var(--border-gold)" }}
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
              Recent Orders
            </p>
            <ShoppingCart
              size={13}
              strokeWidth={1.5}
              style={{ color: "var(--text-tertiary)" }}
            />
          </div>
          {!stats.recentOrders || stats.recentOrders.length === 0 ? (
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-tertiary)",
                fontSize: "12px",
                padding: "24px",
              }}
            >
              No orders yet.
            </p>
          ) : (
            <div className="flex flex-col">
              {stats.recentOrders.map((order, i) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between px-6 py-4"
                  style={{
                    borderBottom:
                      i < stats.recentOrders.length - 1
                        ? "1px solid var(--border-gold)"
                        : "none",
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-primary)",
                        fontSize: "13px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {order.user?.name ?? "Guest"}
                    </p>
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "10px",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {order.items.length} item
                      {order.items.length !== 1 ? "s" : ""} ·{" "}
                      {timeAgo(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                    <StatusBadge status={order.status} />
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--gold)",
                        fontSize: "13px",
                        minWidth: 52,
                        textAlign: "right",
                      }}
                    >
                      ${order.total.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          style={{ border: "1px solid var(--border-gold)" }}
        >
          <div
            className="flex items-center justify-between px-6 py-4"
            style={{ borderBottom: "1px solid var(--border-gold)" }}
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
              New Members
            </p>
            <Users
              size={13}
              strokeWidth={1.5}
              style={{ color: "var(--text-tertiary)" }}
            />
          </div>
          {!stats.recentUsers || stats.recentUsers.length === 0 ? (
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-tertiary)",
                fontSize: "12px",
                padding: "24px",
              }}
            >
              No users yet.
            </p>
          ) : (
            <div className="flex flex-col">
              {stats.recentUsers.map((user, i) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between px-6 py-4"
                  style={{
                    borderBottom:
                      i < stats.recentUsers.length - 1
                        ? "1px solid var(--border-gold)"
                        : "none",
                  }}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        flexShrink: 0,
                        backgroundColor: "var(--border-gold)",
                        border: "1px solid var(--border-gold-strong)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "var(--font-display)",
                        color: "var(--gold)",
                        fontSize: "12px",
                      }}
                    >
                      {(user.name ?? "?")[0].toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-primary)",
                          fontSize: "13px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {user.name}
                      </p>
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-secondary)",
                          fontSize: "10px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0 ml-4">
                    {user.role === "ADMIN" && (
                      <span
                        style={{
                          backgroundColor: "var(--border-gold)",
                          color: "var(--gold)",
                          fontFamily: "var(--font-body)",
                          fontSize: "8px",
                          letterSpacing: "0.2em",
                          padding: "2px 8px",
                        }}
                        className="uppercase"
                      >
                        Admin
                      </span>
                    )}
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-tertiary)",
                        fontSize: "10px",
                      }}
                    >
                      {timeAgo(user.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// ─── Users tab ────────────────────────────────────────────────────────────────

function UsersTab() {
  const qc = useQueryClient();
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: fetchAllUsers,
  });
  const [confirmDelete, setConfirmDelete] = useState<AdminUser | null>(null);
  const [roleLoading, setRoleLoading] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      updateUserRole(id, role),
    onMutate: ({ id }) => setRoleLoading(id),
    onSettled: () => {
      setRoleLoading(null);
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      setConfirmDelete(null);
    },
  });

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()),
  );

  const inputStyle: React.CSSProperties = {
    backgroundColor: "var(--surface-card)",
    border: "1px solid var(--border-gold)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: "12px",
    padding: "9px 14px",
    outline: "none",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "13px",
          }}
        >
          {users.length} {users.length === 1 ? "user" : "users"}
        </p>
        <input
          style={{ ...inputStyle, width: 240 }}
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <SkeletonRows count={5} height={60} />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Users size={40} strokeWidth={1} style={{ color: "var(--taupe)" }} />
          <p
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-secondary)",
              fontSize: "22px",
            }}
            className="font-light"
          >
            No users found
          </p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-gold)" }}>
                {["Member", "Email", "Orders", "Role", "Joined", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "9px",
                        letterSpacing: "0.25em",
                        textAlign: "left",
                        paddingBottom: 12,
                        paddingRight: 24,
                      }}
                      className="uppercase"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr
                  key={user.id}
                  style={{ borderBottom: "1px solid var(--border-gold)" }}
                >
                  <td className="py-4 pr-6">
                    <div className="flex items-center gap-3">
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          flexShrink: 0,
                          backgroundColor: "var(--border-gold)",
                          border: "1px solid var(--border-gold-strong)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "var(--font-display)",
                          color: "var(--gold)",
                          fontSize: "12px",
                        }}
                      >
                        {(user.name ?? "?")[0].toUpperCase()}
                      </div>
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-primary)",
                          fontSize: "13px",
                        }}
                      >
                        {user.name}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 pr-6">
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "12px",
                      }}
                    >
                      {user.email}
                    </p>
                  </td>
                  <td className="py-4 pr-6">
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "12px",
                      }}
                    >
                      {user._count?.orders ?? 0}
                    </p>
                  </td>
                  <td className="py-4 pr-6">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={user.role} />
                      {roleLoading === user.id ? (
                        <Loader2
                          size={12}
                          strokeWidth={1.5}
                          className="animate-spin"
                          style={{ color: "var(--text-secondary)" }}
                        />
                      ) : (
                        <button
                          onClick={() =>
                            roleMutation.mutate({
                              id: user.id,
                              role:
                                user.role === "ADMIN" ? "CUSTOMER" : "ADMIN",
                            })
                          }
                          style={{
                            color: "var(--text-tertiary)",
                            fontFamily: "var(--font-body)",
                            fontSize: "9px",
                            letterSpacing: "0.15em",
                          }}
                          className="uppercase hover:text-[var(--gold)] transition-colors duration-200"
                          title={
                            user.role === "ADMIN"
                              ? "Demote to Customer"
                              : "Promote to Admin"
                          }
                        >
                          <RefreshCw size={11} strokeWidth={1.5} />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-4 pr-6">
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-tertiary)",
                        fontSize: "11px",
                      }}
                    >
                      {timeAgo(user.createdAt)}
                    </p>
                  </td>
                  <td className="py-4">
                    <button
                      onClick={() => setConfirmDelete(user)}
                      style={{ color: "var(--text-secondary)" }}
                      className="hover:text-red-400 transition-colors duration-200"
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmDelete(null)}
              className="fixed inset-0 z-50"
              style={{ backgroundColor: "var(--overlay-backdrop)" }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                backgroundColor: "var(--surface-base)",
                border: "1px solid var(--border-gold)",
                padding: "40px",
                width: "min(440px, calc(100vw - 32px))",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  fontSize: "22px",
                }}
                className="font-light mb-3"
              >
                Delete user?
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                  lineHeight: 1.6,
                }}
                className="mb-8"
              >
                <span style={{ color: "var(--gold)" }}>
                  {confirmDelete.name}
                </span>{" "}
                and all their data will be permanently removed.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  style={{
                    flex: 1,
                    border: "1px solid var(--border-gold-strong)",
                    color: "var(--text-secondary)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    padding: "13px",
                  }}
                  className="uppercase hover:text-[var(--text-primary)] transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(confirmDelete.id)}
                  disabled={deleteMutation.isPending}
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(180,50,50,0.85)",
                    color: "var(--text-primary)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    padding: "13px",
                  }}
                  className="uppercase hover:bg-[rgba(180,50,50,1)] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Trash2 size={12} strokeWidth={1.5} />
                  )}{" "}
                  Delete
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Orders tab ───────────────────────────────────────────────────────────────

function OrdersTab() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-orders", page, statusFilter],
    queryFn: () => fetchAllOrders(page, statusFilter),
  });

  const orders = data?.orders ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateOrderStatus(id, status),
    onMutate: ({ id }) => setStatusLoading(id),
    onSettled: () => {
      setStatusLoading(null);
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    },
  });

  const [paymentLoading, setPaymentLoading] = useState<string | null>(null);
  const paymentMutation = useMutation({
    mutationFn: ({ id }: { id: string }) => markPaymentPaid(id),
    onMutate: ({ id }) => setPaymentLoading(id),
    onSettled: () => {
      setPaymentLoading(null);
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "13px",
          }}
        >
          {total} {total === 1 ? "order" : "orders"}
        </p>
        <div
          className="flex"
          style={{ border: "1px solid var(--border-gold)" }}
        >
          {["ALL", ...ORDER_STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatusFilter(s);
                setPage(1);
              }}
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "9px",
                letterSpacing: "0.18em",
                padding: "6px 14px",
                backgroundColor:
                  statusFilter === s ? "var(--gold)" : "transparent",
                color:
                  statusFilter === s
                    ? "var(--surface-base)"
                    : "var(--text-secondary)",
                transition: "all 0.2s",
                borderRight: "1px solid var(--border-gold)",
              }}
              className="uppercase"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonRows count={6} height={60} />
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <ShoppingCart
            size={40}
            strokeWidth={1}
            style={{ color: "var(--taupe)" }}
          />
          <p
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-secondary)",
              fontSize: "22px",
            }}
            className="font-light"
          >
            No orders
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-0">
          {orders.map((order) => (
            <div
              key={order.id}
              style={{ borderBottom: "1px solid var(--border-gold)" }}
            >
              {/* Row */}
              <div
                className="flex items-center gap-4 py-4 cursor-pointer"
                onClick={() =>
                  setExpandedId(expandedId === order.id ? null : order.id)
                }
              >
                <div style={{ flex: "0 0 180px" }}>
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-primary)",
                      fontSize: "12px",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {order.user?.name ?? "Guest"}
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-tertiary)",
                      fontSize: "10px",
                    }}
                  >
                    {order.user?.email}
                  </p>
                </div>
                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "10px",
                      letterSpacing: "0.05em",
                    }}
                  >
                    {order.items.length} item
                    {order.items.length !== 1 ? "s" : ""} ·{" "}
                    {timeAgo(order.createdAt)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--gold)",
                    fontSize: "14px",
                    minWidth: 72,
                    textAlign: "right",
                  }}
                >
                  ${order.total.toLocaleString()}
                </p>
                <ChevronDown
                  size={13}
                  strokeWidth={1.5}
                  style={{
                    color: "var(--text-tertiary)",
                    transition: "transform 0.2s",
                    transform:
                      expandedId === order.id
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                    flexShrink: 0,
                  }}
                />
              </div>

              {/* Expanded detail */}
              <AnimatePresence>
                {expandedId === order.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div
                      className="pb-6 px-0"
                      style={{ borderTop: "1px solid var(--border-gold)" }}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                        {/* Items */}
                        <div>
                          <p
                            style={{
                              fontFamily: "var(--font-body)",
                              color: "var(--text-tertiary)",
                              fontSize: "9px",
                              letterSpacing: "0.25em",
                              marginBottom: 10,
                            }}
                            className="uppercase"
                          >
                            Items
                          </p>
                          <div className="flex flex-col gap-2">
                            {order.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center gap-3"
                              >
                                <div
                                  style={{
                                    width: 32,
                                    height: 40,
                                    flexShrink: 0,
                                    backgroundColor: "var(--surface-card)",
                                    overflow: "hidden",
                                  }}
                                >
                                  {item.product?.images?.[0] && (
                                    <img
                                      src={item.product.images[0]}
                                      alt={item.product.name}
                                      style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                      }}
                                    />
                                  )}
                                </div>
                                <div style={{ flex: 1 }}>
                                  <p
                                    style={{
                                      fontFamily: "var(--font-body)",
                                      color: "var(--text-primary)",
                                      fontSize: "12px",
                                    }}
                                  >
                                    {item.product?.name}
                                  </p>
                                  <p
                                    style={{
                                      fontFamily: "var(--font-body)",
                                      color: "var(--text-secondary)",
                                      fontSize: "10px",
                                    }}
                                  >
                                    {item.size} · qty {item.quantity} · $
                                    {item.price}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Shipping + Status update */}
                        <div className="flex flex-col gap-4">
                          <div>
                            <p
                              style={{
                                fontFamily: "var(--font-body)",
                                color: "var(--text-tertiary)",
                                fontSize: "9px",
                                letterSpacing: "0.25em",
                                marginBottom: 6,
                              }}
                              className="uppercase"
                            >
                              Ship To
                            </p>
                            <p
                              style={{
                                fontFamily: "var(--font-body)",
                                color: "var(--text-secondary)",
                                fontSize: "12px",
                                lineHeight: 1.6,
                              }}
                            >
                              {order.address?.fullName}
                              <br />
                              {order.address?.line1}
                              <br />
                              {order.address?.city}, {order.address?.country}{" "}
                              {order.address?.postalCode}
                            </p>
                          </div>
                          {/* Payment Status */}
                          <div style={{ marginBottom: 16 }}>
                            <p
                              style={{
                                fontFamily: "var(--font-body)",
                                color: "var(--text-tertiary)",
                                fontSize: "9px",
                                letterSpacing: "0.25em",
                                marginBottom: 8,
                              }}
                              className="uppercase"
                            >
                              Payment Status
                            </p>
                            <div className="flex items-center gap-3 flex-wrap">
                              {/* Payment method badge */}
                              {order.paymentMethod && (
                                <span
                                  style={{
                                    fontFamily: "var(--font-body)",
                                    fontSize: "8px",
                                    letterSpacing: "0.18em",
                                    padding: "3px 8px",
                                    border: "1px solid var(--border-gold)",
                                    color: "var(--text-tertiary)",
                                  }}
                                  className="uppercase"
                                >
                                  {order.paymentMethod.replace("_", " ")}
                                </span>
                              )}
                              {/* Payment status badge */}
                              <span
                                style={{
                                  fontFamily: "var(--font-body)",
                                  fontSize: "8px",
                                  letterSpacing: "0.18em",
                                  padding: "3px 10px",
                                  backgroundColor:
                                    order.paymentStatus === "PAID"
                                      ? "rgba(80,180,100,0.12)"
                                      : order.paymentStatus === "FAILED"
                                        ? "rgba(180,60,60,0.12)"
                                        : order.paymentStatus ===
                                            "PENDING_VERIFICATION"
                                          ? "rgba(201,168,76,0.12)"
                                          : "rgba(138,128,112,0.12)",
                                  color:
                                    order.paymentStatus === "PAID"
                                      ? "#50b464"
                                      : order.paymentStatus === "FAILED"
                                        ? "#b43c3c"
                                        : order.paymentStatus ===
                                            "PENDING_VERIFICATION"
                                          ? "var(--gold)"
                                          : "var(--text-secondary)",
                                }}
                                className="uppercase"
                              >
                                {(order.paymentStatus ?? "UNPAID").replace(
                                  "_",
                                  " ",
                                )}
                              </span>
                              {/* Manual mark-as-paid — only for BANK_TRANSFER and not already PAID */}
                              {order.paymentMethod === "BANK_TRANSFER" &&
                                order.paymentStatus !== "PAID" && (
                                  <button
                                    disabled={paymentLoading === order.id}
                                    onClick={() =>
                                      paymentMutation.mutate({ id: order.id })
                                    }
                                    style={{
                                      fontFamily: "var(--font-body)",
                                      fontSize: "8px",
                                      letterSpacing: "0.18em",
                                      padding: "4px 10px",
                                      border:
                                        "1px solid var(--border-gold-strong)",
                                      backgroundColor: "var(--border-gold)",
                                      color: "var(--gold)",
                                      cursor: "pointer",
                                      transition: "all 0.15s",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 4,
                                    }}
                                    className="uppercase hover:opacity-80 disabled:opacity-50"
                                  >
                                    {paymentLoading === order.id ? (
                                      <Loader2
                                        size={10}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Check size={10} strokeWidth={2} />
                                    )}
                                    Mark as Paid
                                  </button>
                                )}
                              {/* Online payment — locked, auto-managed */}
                              {order.paymentMethod &&
                                ["ESEWA", "KHALTI", "FONEPAY"].includes(
                                  order.paymentMethod,
                                ) && (
                                  <span
                                    style={{
                                      fontFamily: "var(--font-body)",
                                      fontSize: "8px",
                                      letterSpacing: "0.12em",
                                      color: "var(--text-tertiary)",
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 3,
                                    }}
                                  >
                                    <Shield size={9} strokeWidth={1.5} />
                                    Auto-managed
                                  </span>
                                )}
                            </div>
                          </div>

                          <div>
                            <p
                              style={{
                                fontFamily: "var(--font-body)",
                                color: "var(--text-tertiary)",
                                fontSize: "9px",
                                letterSpacing: "0.25em",
                                marginBottom: 6,
                              }}
                              className="uppercase"
                            >
                              Update Status
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {ORDER_STATUSES.map((s) => (
                                <button
                                  key={s}
                                  disabled={
                                    s === order.status ||
                                    statusLoading === order.id
                                  }
                                  onClick={() =>
                                    statusMutation.mutate({
                                      id: order.id,
                                      status: s,
                                    })
                                  }
                                  style={{
                                    fontFamily: "var(--font-body)",
                                    fontSize: "8px",
                                    letterSpacing: "0.18em",
                                    padding: "4px 10px",
                                    border: `1px solid ${s === order.status ? "var(--border-gold-strong)" : "var(--border-gold)"}`,
                                    backgroundColor:
                                      s === order.status
                                        ? "var(--border-gold)"
                                        : "transparent",
                                    color:
                                      s === order.status
                                        ? "var(--gold)"
                                        : "var(--text-secondary)",
                                    cursor:
                                      s === order.status
                                        ? "default"
                                        : "pointer",
                                    transition: "all 0.15s",
                                  }}
                                  className="uppercase disabled:opacity-60"
                                >
                                  {statusLoading === order.id &&
                                  s !== order.status
                                    ? ""
                                    : s}
                                </button>
                              ))}
                              {statusLoading === order.id && (
                                <Loader2
                                  size={13}
                                  strokeWidth={1.5}
                                  className="animate-spin"
                                  style={{ color: "var(--text-secondary)" }}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-8">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{
              color: "var(--text-secondary)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.15em",
              border: "1px solid var(--border-gold)",
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
            className="uppercase disabled:opacity-30 hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200"
          >
            <ChevronLeft size={12} strokeWidth={1.5} /> Prev
          </button>
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-tertiary)",
              fontSize: "11px",
            }}
          >
            Page {page} of {totalPages}
          </p>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{
              color: "var(--text-secondary)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.15em",
              border: "1px solid var(--border-gold)",
              padding: "8px 16px",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
            className="uppercase disabled:opacity-30 hover:text-[var(--gold)] hover:border-[var(--border-gold-strong)] transition-all duration-200"
          >
            Next <ChevronRight size={12} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Inventory tab ────────────────────────────────────────────────────────────

function InventoryTab() {
  const qc = useQueryClient();
  const { data: variants = [], isLoading } = useQuery({
    queryKey: ["admin-inventory"],
    queryFn: fetchInventory,
  });
  const [editing, setEditing] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const stockMutation = useMutation({
    mutationFn: ({ id, stock }: { id: string; stock: number }) =>
      updateStock(id, stock),
    onMutate: ({ id }) => setSaving(id),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ["admin-inventory"] });
      setSaving(null);
      setEditing((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    onError: () => setSaving(null),
  });

  const lowStock = variants.filter((v) => v.stock <= 5);
  const [showLowOnly, setShowLowOnly] = useState(false);
  const displayed = showLowOnly ? lowStock : variants;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "13px",
          }}
        >
          {variants.length} variant{variants.length !== 1 ? "s" : ""}
          {lowStock.length > 0 && (
            <span style={{ color: "rgba(201,76,76,0.8)", marginLeft: 10 }}>
              · {lowStock.length} low stock
            </span>
          )}
        </p>
        <button
          onClick={() => setShowLowOnly((v) => !v)}
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "9px",
            letterSpacing: "0.2em",
            padding: "6px 16px",
            border: `1px solid ${showLowOnly ? "rgba(201,76,76,0.4)" : "var(--border-gold-strong)"}`,
            color: showLowOnly
              ? "rgba(201,76,76,0.9)"
              : "var(--text-secondary)",
            backgroundColor: showLowOnly
              ? "rgba(201,76,76,0.06)"
              : "transparent",
            transition: "all 0.2s",
          }}
          className="uppercase"
        >
          {showLowOnly ? "Show All" : "Low Stock Only"}
        </button>
      </div>

      {isLoading ? (
        <SkeletonRows count={6} height={60} />
      ) : displayed.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Boxes size={40} strokeWidth={1} style={{ color: "var(--taupe)" }} />
          <p
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-secondary)",
              fontSize: "22px",
            }}
            className="font-light"
          >
            No variants found
          </p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border-gold)" }}>
                {["Product", "Size", "Color", "Stock", ""].map((h) => (
                  <th
                    key={h}
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "9px",
                      letterSpacing: "0.25em",
                      textAlign: "left",
                      paddingBottom: 12,
                      paddingRight: 24,
                    }}
                    className="uppercase"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((variant) => {
                const editValue = editing[variant.id] ?? variant.stock;
                const isLow = variant.stock <= 5;
                const isDirty =
                  editing[variant.id] !== undefined &&
                  editing[variant.id] !== variant.stock;
                return (
                  <tr
                    key={variant.id}
                    style={{ borderBottom: "1px solid var(--border-gold)" }}
                  >
                    <td className="py-4 pr-6">
                      <div className="flex items-center gap-3">
                        <div
                          style={{
                            width: 32,
                            height: 40,
                            flexShrink: 0,
                            backgroundColor: "var(--surface-card)",
                            overflow: "hidden",
                          }}
                        >
                          {variant.product?.images?.[0] && (
                            <img
                              src={variant.product.images[0]}
                              alt={variant.product.name}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          )}
                        </div>
                        <p
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-primary)",
                            fontSize: "13px",
                          }}
                        >
                          {variant.product?.name}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 pr-6">
                      <p
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-secondary)",
                          fontSize: "12px",
                        }}
                      >
                        {variant.size}
                      </p>
                    </td>
                    <td className="py-4 pr-6">
                      <div className="flex items-center gap-2">
                        <div
                          style={{
                            width: 14,
                            height: 14,
                            backgroundColor: variant.color,
                            border: "1px solid rgba(255,255,255,0.1)",
                            flexShrink: 0,
                          }}
                        />
                        <p
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-secondary)",
                            fontSize: "11px",
                          }}
                        >
                          {variant.color}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 pr-6">
                      <input
                        type="number"
                        min="0"
                        value={editValue}
                        onChange={(e) =>
                          setEditing((prev) => ({
                            ...prev,
                            [variant.id]: parseInt(e.target.value) || 0,
                          }))
                        }
                        style={{
                          width: 72,
                          backgroundColor: "var(--surface-card)",
                          border: `1px solid ${isLow ? "rgba(201,76,76,0.35)" : "var(--border-gold)"}`,
                          color: isLow
                            ? "rgba(201,76,76,0.9)"
                            : "var(--text-primary)",
                          fontFamily: "var(--font-body)",
                          fontSize: "13px",
                          padding: "6px 10px",
                          outline: "none",
                        }}
                      />
                    </td>
                    <td className="py-4">
                      {isDirty && (
                        <button
                          onClick={() =>
                            stockMutation.mutate({
                              id: variant.id,
                              stock: editValue,
                            })
                          }
                          disabled={saving === variant.id}
                          style={{
                            backgroundColor: "var(--gold)",
                            color: "var(--surface-base)",
                            fontFamily: "var(--font-body)",
                            fontSize: "9px",
                            letterSpacing: "0.18em",
                            padding: "5px 14px",
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                          }}
                          className="uppercase disabled:opacity-60"
                        >
                          {saving === variant.id ? (
                            <Loader2
                              size={10}
                              strokeWidth={1.5}
                              className="animate-spin"
                            />
                          ) : (
                            <Check size={10} strokeWidth={2} />
                          )}
                          Save
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Categories tab ───────────────────────────────────────────────────────────

function CategoriesTab() {
  const qc = useQueryClient();
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", image: "" });
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);

  // ── Edit state ──────────────────────────────────────────────────────────
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editForm, setEditForm] = useState({ name: "", slug: "", image: "" });
  const [editImageMode, setEditImageMode] = useState<"url" | "file">("url");
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState<string>("");
  const [editError, setEditError] = useState("");
  const [editUploading, setEditUploading] = useState(false);
  const editFileRef = useRef<HTMLInputElement>(null);

  const autoSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      setForm({ name: "", slug: "", image: "" });
      setShowForm(false);
      setError("");
    },
    onError: (err: any) =>
      setError(err?.response?.data?.message || "Failed to create category"),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: Partial<{ name: string; slug: string; image: string }>;
    }) => updateCategory(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      setEditingCategory(null);
      setEditError("");
    },
    onError: (err: any) =>
      setEditError(err?.response?.data?.message || "Failed to update category"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      setConfirmDelete(null);
    },
    onError: (err: any) =>
      setError(err?.response?.data?.message || "Failed to delete category"),
  });

  const openEdit = (cat: Category) => {
    setEditingCategory(cat);
    setEditForm({ name: cat.name, slug: cat.slug, image: cat.image ?? "" });
    setEditImageMode("url");
    setEditFile(null);
    setEditPreview("");
    setEditError("");
    setShowForm(false); // close create form if open
  };

  const handleEditFile = (picked: FileList | null) => {
    if (!picked?.[0]) return;
    const f = picked[0];
    setEditFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setEditPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setEditError("");

    let imageUrl = editForm.image;

    if (editImageMode === "file") {
      if (!editFile) {
        setEditError("Please select an image file, or switch back to URL.");
        return;
      }
      setEditUploading(true);
      try {
        const fd = new FormData();
        fd.append("image", editFile);
        const res = await API.post("/upload", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        imageUrl = res.data?.url;
        if (!imageUrl) throw new Error("No URL returned from upload");
      } catch (err: any) {
        setEditError(
          err?.response?.data?.message || err?.message || "Upload failed",
        );
        setEditUploading(false);
        return;
      }
      setEditUploading(false);
    }

    updateMutation.mutate({
      id: editingCategory.id,
      data: { name: editForm.name, slug: editForm.slug, image: imageUrl },
    });
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    backgroundColor: "var(--surface-card)",
    border: "1px solid var(--border-gold)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: "13px",
    padding: "10px 14px",
    outline: "none",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "13px",
          }}
        >
          {categories.length}{" "}
          {categories.length === 1 ? "category" : "categories"}
        </p>
        <button
          onClick={() => {
            setShowForm((v) => !v);
            setEditingCategory(null); // close edit form if open
            setError("");
          }}
          style={{
            backgroundColor: "var(--gold)",
            color: "var(--surface-base)",
            fontFamily: "var(--font-body)",
            fontSize: "10px",
            letterSpacing: "0.2em",
            padding: "10px 22px",
          }}
          className="uppercase flex items-center gap-2 hover:bg-[var(--gold)] transition-colors duration-300 font-medium"
        >
          <Plus size={13} strokeWidth={2} /> New Category
        </button>
      </div>

      {/* ── Create form ── */}
      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            createMutation.mutate(form);
          }}
          className="flex flex-col gap-4 mb-8 p-6"
          style={{ border: "1px solid var(--border-gold)" }}
        >
          <div>
            <label
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.25em",
              }}
              className="uppercase block mb-1.5"
            >
              Name
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => {
                const n = e.target.value;
                setForm((f) => ({ ...f, name: n, slug: autoSlug(n) }));
              }}
              style={inputStyle}
            />
          </div>
          <div>
            <label
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.25em",
              }}
              className="uppercase block mb-1.5"
            >
              Slug
            </label>
            <input
              required
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              style={inputStyle}
            />
          </div>
          <div>
            <label
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.25em",
              }}
              className="uppercase block mb-1.5"
            >
              Image URL — optional
            </label>
            <input
              value={form.image}
              onChange={(e) =>
                setForm((f) => ({ ...f, image: e.target.value }))
              }
              placeholder="https://..."
              style={inputStyle}
            />
          </div>
          {error && (
            <div
              className="flex items-center gap-2"
              style={{ color: "rgba(201,76,76,0.9)" }}
            >
              <AlertCircle size={14} strokeWidth={1.5} />
              <span
                style={{ fontFamily: "var(--font-body)", fontSize: "12px" }}
              >
                {error}
              </span>
            </div>
          )}
          <button
            type="submit"
            disabled={createMutation.isPending}
            style={{
              backgroundColor: "var(--gold)",
              color: "var(--surface-base)",
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              letterSpacing: "0.25em",
              padding: "14px",
            }}
            className="uppercase font-medium disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {createMutation.isPending ? (
              <>
                <Loader2 size={13} strokeWidth={1.5} className="animate-spin" />{" "}
                Saving…
              </>
            ) : (
              "Create Category"
            )}
          </button>
        </form>
      )}

      {/* ── Edit form ── */}
      {editingCategory && (
        <form
          onSubmit={handleEditSubmit}
          className="flex flex-col gap-4 mb-8 p-6"
          style={{ border: "1px solid var(--border-gold-strong)" }}
        >
          <div className="flex items-center justify-between">
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--gold)",
                fontSize: "10px",
                letterSpacing: "0.25em",
              }}
              className="uppercase"
            >
              Editing "{editingCategory.name}"
            </p>
            <button
              type="button"
              onClick={() => setEditingCategory(null)}
              style={{ color: "var(--text-secondary)" }}
              className="hover:text-[var(--gold)] transition-colors duration-200"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>

          <div>
            <label
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.25em",
              }}
              className="uppercase block mb-1.5"
            >
              Name
            </label>
            <input
              required
              value={editForm.name}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, name: e.target.value }))
              }
              style={inputStyle}
            />
          </div>
          <div>
            <label
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "9px",
                letterSpacing: "0.25em",
              }}
              className="uppercase block mb-1.5"
            >
              Slug
            </label>
            <input
              required
              value={editForm.slug}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, slug: e.target.value }))
              }
              style={inputStyle}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "9px",
                  letterSpacing: "0.25em",
                }}
                className="uppercase"
              >
                Image
              </label>
              <div
                className="flex"
                style={{ border: "1px solid var(--border-gold)" }}
              >
                {(["url", "file"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setEditImageMode(mode);
                      setEditFile(null);
                      setEditPreview("");
                      setEditError("");
                    }}
                    style={{
                      fontFamily: "var(--font-body)",
                      fontSize: "9px",
                      letterSpacing: "0.2em",
                      padding: "5px 14px",
                      backgroundColor:
                        editImageMode === mode ? "var(--gold)" : "transparent",
                      color:
                        editImageMode === mode
                          ? "var(--surface-base)"
                          : "var(--text-secondary)",
                      transition: "all 0.2s",
                    }}
                    className="uppercase"
                  >
                    {mode === "url" ? "URL" : "Upload"}
                  </button>
                ))}
              </div>
            </div>

            {editImageMode === "url" ? (
              <input
                value={editForm.image}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, image: e.target.value }))
                }
                placeholder="https://..."
                style={inputStyle}
              />
            ) : (
              <div>
                <div
                  onClick={() => editFileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleEditFile(e.dataTransfer.files);
                  }}
                  style={{
                    border: "1px dashed var(--border-gold-strong)",
                    padding: "28px",
                    cursor: "pointer",
                    textAlign: "center",
                  }}
                  className="hover:border-[var(--border-gold-strong)] transition-colors duration-200"
                >
                  <Upload
                    size={20}
                    strokeWidth={1.5}
                    style={{ color: "var(--gold)", margin: "0 auto 8px" }}
                  />
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "11px",
                      letterSpacing: "0.1em",
                    }}
                  >
                    {editFile
                      ? editFile.name
                      : "Drop an image or click to upload"}
                  </p>
                  <input
                    ref={editFileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleEditFile(e.target.files)}
                  />
                </div>
              </div>
            )}

            {/* Current / preview image */}
            {(editPreview || editForm.image) && (
              <div
                className="relative mt-3 w-24 h-32 overflow-hidden"
                style={{ backgroundColor: "var(--surface-card)" }}
              >
                <img
                  src={editPreview || editForm.image}
                  className="w-full h-full object-cover"
                  alt=""
                />
              </div>
            )}
          </div>

          {editError && (
            <div
              className="flex items-center gap-2"
              style={{ color: "rgba(201,76,76,0.9)" }}
            >
              <AlertCircle size={14} strokeWidth={1.5} />
              <span
                style={{ fontFamily: "var(--font-body)", fontSize: "12px" }}
              >
                {editError}
              </span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setEditingCategory(null)}
              style={{
                flex: 1,
                border: "1px solid var(--border-gold-strong)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "13px",
              }}
              className="uppercase hover:text-[var(--text-primary)] transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending || editUploading}
              style={{
                flex: 2,
                backgroundColor: "var(--gold)",
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                fontSize: "11px",
                letterSpacing: "0.25em",
                padding: "13px",
              }}
              className="uppercase font-medium disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {editUploading ? (
                <>
                  <Loader2
                    size={13}
                    strokeWidth={1.5}
                    className="animate-spin"
                  />{" "}
                  Uploading…
                </>
              ) : updateMutation.isPending ? (
                <>
                  <Loader2
                    size={13}
                    strokeWidth={1.5}
                    className="animate-spin"
                  />{" "}
                  Saving…
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <SkeletonRows count={4} height={72} />
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <LayoutGrid
            size={40}
            strokeWidth={1}
            style={{ color: "var(--taupe)" }}
          />
          <p
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-secondary)",
              fontSize: "22px",
            }}
            className="font-light"
          >
            No categories yet
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-4 p-4"
              style={{ border: "1px solid var(--border-gold)" }}
            >
              <div
                style={{
                  width: 48,
                  height: 60,
                  flexShrink: 0,
                  backgroundColor: "var(--surface-card)",
                  overflow: "hidden",
                }}
              >
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImagePlus
                      size={16}
                      strokeWidth={1}
                      style={{ color: "var(--text-tertiary)" }}
                    />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--text-primary)",
                    fontSize: "15px",
                  }}
                  className="font-light"
                >
                  {cat.name}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-secondary)",
                    fontSize: "10px",
                    letterSpacing: "0.08em",
                  }}
                >
                  {cat.slug}
                </p>
                {cat._count?.products !== undefined && (
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-tertiary)",
                      fontSize: "10px",
                      marginTop: 2,
                    }}
                  >
                    {cat._count.products} product
                    {cat._count.products !== 1 ? "s" : ""}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <button
                  onClick={() => openEdit(cat)}
                  style={{ color: "var(--text-secondary)" }}
                  className="hover:text-[var(--gold)] transition-colors duration-200"
                >
                  <Pencil size={14} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => setConfirmDelete(cat)}
                  style={{ color: "var(--text-secondary)" }}
                  className="hover:text-red-400 transition-colors duration-200"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmDelete(null)}
              className="fixed inset-0 z-50"
              style={{ backgroundColor: "var(--overlay-backdrop)" }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                backgroundColor: "var(--surface-base)",
                border: "1px solid var(--border-gold)",
                padding: "40px",
                width: "min(440px, calc(100vw - 32px))",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  fontSize: "22px",
                }}
                className="font-light mb-3"
              >
                Delete category?
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                  lineHeight: 1.6,
                }}
                className="mb-8"
              >
                <span style={{ color: "var(--gold)" }}>
                  {confirmDelete.name}
                </span>{" "}
                will be removed. Products in this category will be
                uncategorised.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  style={{
                    flex: 1,
                    border: "1px solid var(--border-gold-strong)",
                    color: "var(--text-secondary)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    padding: "13px",
                  }}
                  className="uppercase hover:text-[var(--text-primary)] transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(confirmDelete.id)}
                  disabled={deleteMutation.isPending}
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(180,50,50,0.85)",
                    color: "var(--text-primary)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    padding: "13px",
                  }}
                  className="uppercase hover:bg-[rgba(180,50,50,1)] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Trash2 size={12} strokeWidth={1.5} />
                  )}{" "}
                  Delete
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── PromoTab ─────────────────────────────────────────────────────────────────

function PromoTab() {
  const qc = useQueryClient();

  // Single promo form
  const [singleCode, setSingleCode] = useState("");
  const [singleDiscount, setSingleDiscount] = useState("10");
  const [singleError, setSingleError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Bulk form
  const [bulkCount, setBulkCount] = useState("5");
  const [bulkDiscount, setBulkDiscount] = useState("10");
  const [bulkError, setBulkError] = useState("");

  const { data: promos = [], isLoading } = useQuery({
    queryKey: ["promos"],
    queryFn: fetchPromos,
  });

  const createMutation = useMutation({
    mutationFn: createPromo,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["promos"] });
      setSingleCode("");
      setSingleDiscount("10");
      setSingleError("");
    },
    onError: (err: any) =>
      setSingleError(err?.response?.data?.message || "Failed to create promo"),
  });

  const bulkMutation = useMutation({
    mutationFn: bulkGeneratePromos,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["promos"] });
      setBulkCount("5");
      setBulkDiscount("10");
      setBulkError("");
    },
    onError: (err: any) =>
      setBulkError(err?.response?.data?.message || "Failed to generate promos"),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      togglePromo(id, isActive),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promos"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deletePromo,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promos"] }),
  });

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: "var(--surface-card)",
    border: "1px solid var(--border-gold)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: "12px",
    padding: "9px 14px",
    outline: "none",
    width: "100%",
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: "var(--font-body)",
    fontSize: "9px",
    letterSpacing: "0.25em",
    color: "var(--text-secondary)",
    display: "block",
    marginBottom: 6,
  };

  return (
    <div className="flex flex-col gap-10">
      {/* ── Two creator panels ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Single promo */}
        <div
          style={{
            border: "1px solid var(--border-gold)",
            padding: "28px",
            backgroundColor: "var(--surface-base)",
          }}
        >
          <div className="flex items-center gap-2 mb-6">
            <Ticket
              size={14}
              strokeWidth={1.5}
              style={{ color: "var(--gold)" }}
            />
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.25em",
                color: "var(--gold)",
              }}
              className="uppercase"
            >
              Single Promo Code
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label style={labelStyle} className="uppercase">
                Code
              </label>
              <input
                style={inputStyle}
                placeholder="e.g. SUMMER25"
                value={singleCode}
                onChange={(e) => setSingleCode(e.target.value.toUpperCase())}
              />
            </div>
            <div>
              <label style={labelStyle} className="uppercase">
                Discount (%)
              </label>
              <input
                style={inputStyle}
                type="number"
                min={1}
                max={100}
                value={singleDiscount}
                onChange={(e) => setSingleDiscount(e.target.value)}
              />
            </div>
            {singleError && (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "11px",
                  color: "#b43c3c",
                }}
              >
                {singleError}
              </p>
            )}
            <button
              onClick={() => {
                if (!singleCode.trim()) {
                  setSingleError("Code is required");
                  return;
                }
                createMutation.mutate({
                  code: singleCode.trim(),
                  discount: Number(singleDiscount),
                });
              }}
              disabled={createMutation.isPending}
              style={{
                backgroundColor: "var(--gold)",
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "11px 20px",
              }}
              className="uppercase flex items-center justify-center gap-2 hover:bg-[var(--gold)] transition-colors duration-200 disabled:opacity-60 font-medium"
            >
              {createMutation.isPending ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <Plus size={12} strokeWidth={2} />
              )}
              Create Code
            </button>
          </div>
        </div>

        {/* Bulk promo */}
        <div
          style={{
            border: "1px solid var(--border-gold)",
            padding: "28px",
            backgroundColor: "var(--surface-base)",
          }}
        >
          <div className="flex items-center gap-2 mb-6">
            <Zap size={14} strokeWidth={1.5} style={{ color: "var(--gold)" }} />
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.25em",
                color: "var(--gold)",
              }}
              className="uppercase"
            >
              Bulk Generate
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <div>
              <label style={labelStyle} className="uppercase">
                Number of Codes
              </label>
              <input
                style={inputStyle}
                type="number"
                min={1}
                max={100}
                value={bulkCount}
                onChange={(e) => setBulkCount(e.target.value)}
              />
            </div>
            <div>
              <label style={labelStyle} className="uppercase">
                Discount (%)
              </label>
              <input
                style={inputStyle}
                type="number"
                min={1}
                max={100}
                value={bulkDiscount}
                onChange={(e) => setBulkDiscount(e.target.value)}
              />
            </div>
            {bulkError && (
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "11px",
                  color: "#b43c3c",
                }}
              >
                {bulkError}
              </p>
            )}
            <button
              onClick={() =>
                bulkMutation.mutate({
                  count: Number(bulkCount),
                  discount: Number(bulkDiscount),
                })
              }
              disabled={bulkMutation.isPending}
              style={{
                border: "1px solid var(--border-gold-strong)",
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "11px 20px",
              }}
              className="uppercase flex items-center justify-center gap-2 hover:bg-[var(--border-gold)] transition-colors duration-200 disabled:opacity-60"
            >
              {bulkMutation.isPending ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <Zap size={12} strokeWidth={1.5} />
              )}
              Generate {bulkCount || "–"} Codes
            </button>
          </div>
        </div>
      </div>

      {/* ── Promo list ── */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-secondary)",
              fontSize: "13px",
            }}
          >
            {promos.length} {promos.length === 1 ? "code" : "codes"}
          </p>
        </div>

        {isLoading ? (
          <SkeletonRows count={4} height={52} />
        ) : promos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Ticket
              size={36}
              strokeWidth={1}
              style={{ color: "var(--taupe)" }}
            />
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-secondary)",
                fontSize: "20px",
              }}
              className="font-light"
            >
              No promo codes yet
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border-gold)" }}>
                  {["Code", "Discount", "Status", "Created", "Actions"].map(
                    (h) => (
                      <th
                        key={h}
                        style={{
                          fontFamily: "var(--font-body)",
                          color: "var(--text-secondary)",
                          fontSize: "9px",
                          letterSpacing: "0.25em",
                          textAlign: "left",
                          paddingBottom: 12,
                          paddingRight: 24,
                        }}
                        className="uppercase"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {promos.map((promo) => (
                    <motion.tr
                      key={promo.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        borderBottom: "1px solid var(--border-gold)",
                      }}
                    >
                      {/* Code */}
                      <td className="py-4 pr-6">
                        <div className="flex items-center gap-2">
                          <span
                            style={{
                              fontFamily: "var(--font-body)",
                              color: "var(--text-primary)",
                              fontSize: "13px",
                              letterSpacing: "0.12em",
                            }}
                          >
                            {promo.code}
                          </span>
                          <button
                            onClick={() => handleCopy(promo.code, promo.id)}
                            style={{
                              color:
                                copiedId === promo.id
                                  ? "var(--gold)"
                                  : "var(--text-tertiary)",
                            }}
                            className="hover:text-[var(--gold)] transition-colors duration-200"
                          >
                            {copiedId === promo.id ? (
                              <Check size={12} strokeWidth={2} />
                            ) : (
                              <Copy size={12} strokeWidth={1.5} />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Discount */}
                      <td className="py-4 pr-6">
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--gold)",
                            fontSize: "14px",
                          }}
                        >
                          {promo.discount}%
                        </span>
                      </td>

                      {/* Status toggle */}
                      <td className="py-4 pr-6">
                        <button
                          onClick={() =>
                            toggleMutation.mutate({
                              id: promo.id,
                              isActive: !promo.isActive,
                            })
                          }
                          style={{
                            backgroundColor: promo.isActive
                              ? "rgba(80,180,100,0.12)"
                              : "rgba(138,128,112,0.1)",
                            color: promo.isActive
                              ? "#50b464"
                              : "var(--text-secondary)",
                            fontFamily: "var(--font-body)",
                            fontSize: "8px",
                            letterSpacing: "0.2em",
                            padding: "3px 10px",
                          }}
                          className="uppercase hover:opacity-70 transition-opacity duration-200"
                        >
                          {promo.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      {/* Created */}
                      <td className="py-4 pr-6">
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-tertiary)",
                            fontSize: "11px",
                          }}
                        >
                          {timeAgo(promo.createdAt)}
                        </span>
                      </td>

                      {/* Delete */}
                      <td className="py-4">
                        <button
                          onClick={() => deleteMutation.mutate(promo.id)}
                          disabled={deleteMutation.isPending}
                          style={{ color: "var(--text-secondary)" }}
                          className="hover:text-red-400 transition-colors duration-200 disabled:opacity-40"
                        >
                          {deleteMutation.isPending ? (
                            <Loader2
                              size={14}
                              strokeWidth={1.5}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={14} strokeWidth={1.5} />
                          )}
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Payment Settings Tab (bank / mobile banking details) ────────────────────

function PaymentSettingsTab() {
  const qc = useQueryClient();

  const { data: details, isLoading } = useQuery({
    queryKey: ["bank-details"],
    queryFn: fetchBankDetails,
  });

  const [form, setForm] = useState({
    bankName: "",
    accountName: "",
    accountNumber: "",
    qrCodeUrl: "",
    mobileBankingNote: "",
  });
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Populate the form once, when the saved details first arrive.
  useEffect(() => {
    if (details && !hydrated) {
      setForm({
        bankName: details.bankName ?? "",
        accountName: details.accountName ?? "",
        accountNumber: details.accountNumber ?? "",
        qrCodeUrl: details.qrCodeUrl ?? "",
        mobileBankingNote: details.mobileBankingNote ?? "",
      });
      setHydrated(true);
    }
  }, [details, hydrated]);

  const updateMutation = useMutation({
    mutationFn: updateBankDetails,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bank-details"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
    onError: (err: any) =>
      setError(err?.response?.data?.message || "Failed to save changes"),
  });

  const handleQrUpload = async () => {
    if (!qrFile) return;
    setUploadingQr(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("images", qrFile);
      const res = await API.post("/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = res.data?.url ?? res.data?.urls?.[0] ?? res.data?.[0];
      if (!url) throw new Error("No URL returned from upload");
      setForm((f) => ({ ...f, qrCodeUrl: url }));
      setQrFile(null);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || err?.message || "QR upload failed",
      );
    } finally {
      setUploadingQr(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (
      !form.bankName.trim() ||
      !form.accountName.trim() ||
      !form.accountNumber.trim()
    ) {
      setError("Bank name, account name, and account number are required.");
      return;
    }
    updateMutation.mutate(form);
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: "var(--surface-card)",
    border: "1px solid var(--border-gold)",
    color: "var(--text-primary)",
    fontFamily: "var(--font-body)",
    fontSize: "12px",
    padding: "9px 14px",
    outline: "none",
    width: "100%",
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: "var(--font-body)",
    fontSize: "9px",
    letterSpacing: "0.25em",
    color: "var(--text-secondary)",
    display: "block",
    marginBottom: 6,
  };

  if (isLoading) {
    return <SkeletonRows count={4} height={48} />;
  }

  return (
    <div
      style={{
        border: "1px solid var(--border-gold)",
        padding: "28px",
        backgroundColor: "var(--surface-base)",
        maxWidth: 560,
      }}
    >
      <div className="flex items-center gap-2 mb-6">
        <Landmark
          size={14}
          strokeWidth={1.5}
          style={{ color: "var(--gold)" }}
        />
        <p
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "10px",
            letterSpacing: "0.25em",
            color: "var(--gold)",
          }}
          className="uppercase"
        >
          Bank / Mobile Banking Details
        </p>
      </div>

      <p
        style={{
          fontFamily: "var(--font-body)",
          fontSize: "12px",
          color: "var(--text-secondary)",
          lineHeight: 1.6,
          marginBottom: 20,
        }}
      >
        This is what customers see when they choose "Bank / Mobile Banking" at
        checkout.
      </p>

      <form onSubmit={handleSave} className="flex flex-col gap-4">
        <div>
          <label style={labelStyle}>Bank Name</label>
          <input
            style={inputStyle}
            value={form.bankName}
            onChange={(e) =>
              setForm((f) => ({ ...f, bankName: e.target.value }))
            }
            placeholder="e.g. Nepal Bank Ltd"
          />
        </div>

        <div>
          <label style={labelStyle}>Account Name</label>
          <input
            style={inputStyle}
            value={form.accountName}
            onChange={(e) =>
              setForm((f) => ({ ...f, accountName: e.target.value }))
            }
            placeholder="e.g. Velour Pvt. Ltd."
          />
        </div>

        <div>
          <label style={labelStyle}>Account Number</label>
          <input
            style={inputStyle}
            value={form.accountNumber}
            onChange={(e) =>
              setForm((f) => ({ ...f, accountNumber: e.target.value }))
            }
            placeholder="e.g. 0123456789012345"
          />
        </div>

        <div>
          <label style={labelStyle}>Mobile Banking Note</label>
          <textarea
            style={{ ...inputStyle, minHeight: 72, resize: "vertical" }}
            value={form.mobileBankingNote}
            onChange={(e) =>
              setForm((f) => ({ ...f, mobileBankingNote: e.target.value }))
            }
            placeholder="e.g. You can also transfer via mobile banking using the account number above."
          />
        </div>

        <div>
          <label style={labelStyle}>QR Code (optional)</label>
          {form.qrCodeUrl && (
            <img
              src={form.qrCodeUrl}
              alt="Bank QR code"
              style={{
                width: 96,
                height: 96,
                objectFit: "contain",
                border: "1px solid var(--border-gold)",
                marginBottom: 10,
                backgroundColor: "#fff",
              }}
            />
          )}
          <div className="flex gap-2">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setQrFile(e.target.files?.[0] ?? null)}
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-primary)",
                fontSize: "11px",
                flex: 1,
              }}
            />
            <button
              type="button"
              onClick={handleQrUpload}
              disabled={!qrFile || uploadingQr}
              style={{
                border: "1px solid var(--border-gold-strong)",
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.15em",
                padding: "8px 16px",
                whiteSpace: "nowrap",
              }}
              className="uppercase hover:bg-[var(--border-gold)] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploadingQr ? "Uploading…" : "Upload"}
            </button>
          </div>
        </div>

        {error && (
          <p
            style={{
              color: "#c97a4c",
              fontFamily: "var(--font-body)",
              fontSize: "11px",
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={updateMutation.isPending}
          style={{
            backgroundColor: "var(--gold)",
            color: "var(--surface-base)",
            fontFamily: "var(--font-body)",
            fontSize: "11px",
            letterSpacing: "0.2em",
            padding: "13px",
            marginTop: 8,
          }}
          className="uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {updateMutation.isPending ? (
            <Loader2 size={12} className="animate-spin" />
          ) : saved ? (
            <Check size={12} strokeWidth={2} />
          ) : null}
          {updateMutation.isPending
            ? "Saving…"
            : saved
              ? "Saved"
              : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

// ─── Main AdminPage ───────────────────────────────────────────────────────────

export function AdminPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<
    | "products"
    | "lookbook"
    | "orders"
    | "users"
    | "inventory"
    | "categories"
    | "brands"
    | "stats"
    | "promo"
    | "payment"
    | "hero"
  >("products");
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: brands = [] } = useQuery({
    queryKey: ["brands"],
    queryFn: fetchBrands,
  });

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchStats,
    enabled: tab === "stats",
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onMutate: (id) => setDeletingId(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["brands"] });
      setDeletingId(null);
      setConfirmDelete(null);
    },
    onError: () => setDeletingId(null),
  });

  const openEdit = useCallback((p: Product) => {
    setEditProduct(p);
    setFormOpen(true);
  }, []);
  const openNew = () => {
    setEditProduct(null);
    setFormOpen(true);
  };

  const TABS = [
    { id: "products", label: "Products", icon: Package },
    { id: "lookbook", label: "Lookbook", icon: Tag },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "users", label: "Users", icon: Users },
    { id: "inventory", label: "Inventory", icon: Boxes },
    { id: "categories", label: "Categories", icon: LayoutGrid },
    { id: "brands", label: "Brands", icon: Tag },
    { id: "stats", label: "Overview", icon: BarChart3 },
    { id: "promo", label: "Promos", icon: Ticket },
    { id: "payment", label: "Payment Settings", icon: Landmark },
    { id: "hero", label: "Hero Slides", icon: ImagePlus },
  ] as const;

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--surface-elevated)",
        color: "var(--text-primary)",
      }}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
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
            Velour
          </p>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              lineHeight: 1.1,
            }}
            className="text-5xl font-light"
          >
            Admin Panel
          </h1>
        </motion.div>

        {/* Tab bar — scrollable on mobile */}
        <div
          className="overflow-x-auto mb-10"
          style={{ borderBottom: "1px solid var(--border-gold)" }}
        >
          <div className="flex gap-0" style={{ minWidth: "max-content" }}>
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "10px",
                  letterSpacing: "0.25em",
                  color: tab === id ? "var(--gold)" : "var(--text-secondary)",
                  borderBottom:
                    tab === id ? "1px solid #c9a84c" : "1px solid transparent",
                  marginBottom: "-1px",
                  padding: "12px 20px 12px 0",
                  marginRight: 20,
                  whiteSpace: "nowrap",
                }}
                className="uppercase flex items-center gap-2 transition-colors duration-200 hover:text-[var(--gold)]"
              >
                <Icon size={12} strokeWidth={1.5} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Products tab */}
        {tab === "products" && (
          <>
            <div className="flex items-center justify-between mb-8">
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                }}
              >
                {products.length}{" "}
                {products.length === 1 ? "product" : "products"}
              </p>
              <button
                onClick={openNew}
                style={{
                  backgroundColor: "var(--gold)",
                  color: "var(--surface-base)",
                  fontFamily: "var(--font-body)",
                  fontSize: "10px",
                  letterSpacing: "0.2em",
                  padding: "10px 22px",
                }}
                className="uppercase flex items-center gap-2 hover:bg-[var(--gold)] transition-colors duration-300 font-medium"
              >
                <Plus size={13} strokeWidth={2} /> New Product
              </button>
            </div>
            {productsLoading ? (
              <SkeletonRows count={4} height={64} />
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Package
                  size={40}
                  strokeWidth={1}
                  style={{ color: "var(--taupe)" }}
                />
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
                <button
                  onClick={openNew}
                  style={{
                    border: "1px solid var(--border-gold-strong)",
                    color: "var(--gold)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    padding: "10px 24px",
                  }}
                  className="uppercase hover:bg-[var(--border-gold)] transition-colors duration-200"
                >
                  Add your first product
                </button>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr
                      style={{
                        borderBottom: "1px solid var(--border-gold)",
                      }}
                    >
                      {[
                        "Image",
                        "Product",
                        "Category",
                        "Price",
                        "Tags",
                        "Actions",
                      ].map((h) => (
                        <th
                          key={h}
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-secondary)",
                            fontSize: "9px",
                            letterSpacing: "0.25em",
                            textAlign: "left",
                            paddingBottom: 12,
                            paddingRight: 24,
                          }}
                          className="uppercase"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {products.map((p) => (
                        <ProductRow
                          key={p.id}
                          product={p}
                          onEdit={openEdit}
                          onDelete={(id) =>
                            setConfirmDelete(
                              products.find((pr) => pr.id === id) ?? null,
                            )
                          }
                          isDeleting={deletingId === p.id}
                        />
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === "lookbook" && <LookbookManager allProducts={products} />}
        {tab === "orders" && <OrdersTab />}
        {tab === "users" && <UsersTab />}
        {tab === "inventory" && <InventoryTab />}
        {tab === "categories" && <CategoriesTab />}
        {tab === "brands" && <BrandsTab />}
        {tab === "stats" && <StatsTab stats={stats} />}
        {tab === "promo" && <PromoTab />}
        {tab === "payment" && <PaymentSettingsTab />}
        {tab === "hero" && <HeroSlidesTab />}
      </div>

      {/* Product delete confirm */}
      <AnimatePresence>
        {confirmDelete && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmDelete(null)}
              className="fixed inset-0 z-50"
              style={{ backgroundColor: "var(--overlay-backdrop)" }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                backgroundColor: "var(--surface-base)",
                border: "1px solid var(--border-gold)",
                padding: "40px",
                width: "min(440px, calc(100vw - 32px))",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  fontSize: "22px",
                }}
                className="font-light mb-3"
              >
                Delete product?
              </p>
              <p
                style={{
                  fontFamily: "var(--font-body)",
                  color: "var(--text-secondary)",
                  fontSize: "13px",
                  lineHeight: 1.6,
                }}
                className="mb-8"
              >
                <span style={{ color: "var(--gold)" }}>
                  {confirmDelete.name}
                </span>{" "}
                will be permanently removed. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDelete(null)}
                  style={{
                    flex: 1,
                    border: "1px solid var(--border-gold-strong)",
                    color: "var(--text-secondary)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    padding: "13px",
                  }}
                  className="uppercase hover:text-[var(--text-primary)] transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteMutation.mutate(confirmDelete.id)}
                  disabled={deleteMutation.isPending}
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(180,50,50,0.85)",
                    color: "var(--text-primary)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    padding: "13px",
                  }}
                  className="uppercase hover:bg-[rgba(180,50,50,1)] transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <Trash2 size={12} strokeWidth={1.5} />
                  )}{" "}
                  Delete
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ProductFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditProduct(null);
        }}
        editProduct={editProduct}
        categories={categories}
        brands={brands}
      />
    </div>
  );
}
