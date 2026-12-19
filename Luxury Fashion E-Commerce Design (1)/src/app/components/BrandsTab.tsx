import { useState } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, AlertCircle } from "lucide-react";

// Same base URL + auth pattern as AdminPage
const API = axios.create({ baseURL: "/api" });
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export interface AdminBrand {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  _count?: { products: number };
}

export const fetchBrands = () =>
  API.get<AdminBrand[]>("/brands", { params: { _t: Date.now() } }).then(
    (r) => r.data,
  );

const autoSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

const inputStyle: React.CSSProperties = {
  width: "100%",
  backgroundColor: "transparent",
  border: "1px solid var(--border-gold)",
  color: "var(--text-primary)",
  fontFamily: "var(--font-body)",
  fontSize: "13px",
  padding: "10px 12px",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  fontFamily: "var(--font-body)",
  color: "var(--text-secondary)",
  fontSize: "9px",
  letterSpacing: "0.25em",
};

/** Admin tab: create and delete brands. Products keep existing if a brand is deleted. */
export function BrandsTab() {
  const qc = useQueryClient();
  const { data: brands = [], isLoading } = useQuery({
    queryKey: ["brands"],
    queryFn: fetchBrands,
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", logo: "" });
  const [error, setError] = useState("");

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["brands"] });
    qc.invalidateQueries({ queryKey: ["products"] });
  };

  const createMutation = useMutation({
    mutationFn: (data: typeof form) =>
      API.post("/brands", data).then((r) => r.data),
    onSuccess: () => {
      refresh();
      setForm({ name: "", slug: "", logo: "" });
      setShowForm(false);
      setError("");
    },
    onError: (err: any) =>
      setError(err?.response?.data?.message || "Failed to create brand"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => API.delete(`/brands/${id}`).then((r) => r.data),
    onSuccess: refresh,
    onError: (err: any) =>
      setError(err?.response?.data?.message || "Failed to delete brand"),
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "12px",
          }}
        >
          {brands.length} {brands.length === 1 ? "brand" : "brands"}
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
          className="uppercase flex items-center gap-2 font-medium"
        >
          <Plus size={13} strokeWidth={2} /> New Brand
        </button>
      </div>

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
            <label style={labelStyle} className="uppercase block mb-1.5">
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
            <label style={labelStyle} className="uppercase block mb-1.5">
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
            <label style={labelStyle} className="uppercase block mb-1.5">
              Logo URL — optional
            </label>
            <input
              value={form.logo}
              onChange={(e) => setForm((f) => ({ ...f, logo: e.target.value }))}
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
              <span style={{ fontFamily: "var(--font-body)", fontSize: "12px" }}>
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
              fontSize: "10px",
              letterSpacing: "0.2em",
              padding: "12px 22px",
            }}
            className="uppercase font-medium self-start disabled:opacity-50"
          >
            {createMutation.isPending ? "Saving…" : "Save Brand"}
          </button>
        </form>
      )}

      {!showForm && error && (
        <p
          style={{ color: "rgba(201,76,76,0.9)", fontSize: "12px" }}
          className="mb-4"
        >
          {error}
        </p>
      )}

      {isLoading ? (
        <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
          Loading…
        </p>
      ) : brands.length === 0 ? (
        <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
          No brands yet. Add one, then assign it to products in the Products tab.
        </p>
      ) : (
        <div className="flex flex-col">
          {brands.map((b) => (
            <div
              key={b.id}
              className="flex items-center gap-4 py-4"
              style={{ borderBottom: "1px solid var(--border-gold)" }}
            >
              {b.logo ? (
                <img
                  src={b.logo}
                  alt={b.name}
                  className="h-8 w-14 object-contain"
                />
              ) : (
                <div className="h-8 w-14" />
              )}
              <div className="flex-1">
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--text-primary)",
                    fontSize: "18px",
                  }}
                  className="font-light"
                >
                  {b.name}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-tertiary)",
                    fontSize: "11px",
                  }}
                >
                  /{b.slug} · {b._count?.products ?? 0} products
                </p>
              </div>
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      `Delete "${b.name}"? Its products stay in the store without a brand.`,
                    )
                  )
                    deleteMutation.mutate(b.id);
                }}
                aria-label={`Delete ${b.name}`}
                style={{ color: "var(--text-secondary)" }}
                className="hover:text-[rgba(201,76,76,0.9)] transition-colors duration-200"
              >
                <Trash2 size={15} strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
