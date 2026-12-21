import { useRef, useState } from "react";
import axios from "axios";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Trash2,
  AlertCircle,
  Upload,
  Loader2,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Film,
  X,
} from "lucide-react";

// Same base URL + auth pattern as the rest of the admin
const API = axios.create({ baseURL: "/api" });
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

interface AdminHeroSlide {
  id: string;
  type: "image" | "video";
  url: string;
  posterUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
}

const fetchSlides = () =>
  API.get<AdminHeroSlide[]>("/hero-slides/admin", {
    params: { _t: Date.now() },
  }).then((r) => r.data);

const VIDEO_EXT = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i;
const guessType = (url: string): "image" | "video" =>
  VIDEO_EXT.test(url) || url.includes("/video/upload/") ? "video" : "image";

const labelStyle: React.CSSProperties = {
  fontFamily: "var(--font-body)",
  color: "var(--text-secondary)",
  fontSize: "9px",
  letterSpacing: "0.25em",
};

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

const emptyForm = {
  type: "image" as "image" | "video",
  url: "",
  posterUrl: "",
  isActive: true,
};

/** Admin tab: manage the home-page hero slideshow (images and videos). */
export function HeroSlidesTab() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const { data: slides = [], isLoading } = useQuery({
    queryKey: ["hero-slides-admin"],
    queryFn: fetchSlides,
  });

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["hero-slides-admin"] });
    qc.invalidateQueries({ queryKey: ["hero-slides"] });
  };
  const fail = (fallback: string) => (err: any) =>
    setError(err?.response?.data?.message || fallback);

  const createMutation = useMutation({
    mutationFn: (data: typeof form) =>
      API.post("/hero-slides", data).then((r) => r.data),
    onSuccess: () => {
      refresh();
      setForm(emptyForm);
      setShowForm(false);
      setError("");
    },
    onError: fail("Failed to add slide"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<AdminHeroSlide>) =>
      API.patch(`/hero-slides/${id}`, data).then((r) => r.data),
    onSuccess: refresh,
    onError: fail("Failed to update slide"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      API.delete(`/hero-slides/${id}`).then((r) => r.data),
    onSuccess: refresh,
    onError: fail("Failed to delete slide"),
  });

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) =>
      API.put("/hero-slides/reorder", { ids }).then((r) => r.data),
    onSuccess: refresh,
    onError: fail("Failed to reorder slides"),
  });

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= slides.length) return;
    const ids = slides.map((s) => s.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorderMutation.mutate(ids);
  };

  const handleFile = async (file: File) => {
    setError("");
    setUploading(true);
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await API.post("/upload/media", fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) =>
          setProgress(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
      });
      setForm((f) => ({
        ...f,
        url: res.data.url,
        type: res.data.type,
        posterUrl: res.data.posterUrl ?? "",
      }));
    } catch (err: any) {
      setError(err?.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "12px",
          }}
        >
          {slides.length} {slides.length === 1 ? "slide" : "slides"}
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
          <Plus size={13} strokeWidth={2} /> Add Slide
        </button>
      </div>
      <p
        style={{
          fontFamily: "var(--font-body)",
          color: "var(--text-tertiary)",
          fontSize: "12px",
          lineHeight: 1.6,
        }}
        className="mb-8"
      >
        Slides play in this order on the home page hero. With no active slides,
        the hero falls back to your featured product images. Tip: keep videos
        short (10–20 s), 1080p MP4, no audio, ideally under 10 MB.
      </p>

      {showForm && (
        <div
          className="flex flex-col gap-4 mb-8 p-6"
          style={{ border: "1px solid var(--border-gold)" }}
        >
          <div>
            <label style={labelStyle} className="uppercase block mb-1.5">
              Upload an image or video
            </label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/mp4,video/webm,video/quicktime"
              disabled={uploading}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
              style={{ display: "none" }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              style={{
                border: "1px dashed var(--border-gold-strong)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "12px",
                padding: "18px",
                width: "100%",
              }}
              className="flex items-center justify-center gap-2 hover:border-[var(--gold)] transition-colors duration-200 disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Uploading…{" "}
                  {progress}%
                </>
              ) : (
                <>
                  <Upload size={14} strokeWidth={1.5} /> Choose file (max 60 MB)
                </>
              )}
            </button>
          </div>

          <div>
            <label style={labelStyle} className="uppercase block mb-1.5">
              …or paste a URL
            </label>
            <input
              value={form.url}
              onChange={(e) => {
                const url = e.target.value;
                setForm((f) => ({ ...f, url, type: guessType(url) }));
              }}
              placeholder="https://…/clip.mp4 or https://…/photo.jpg"
              style={inputStyle}
            />
          </div>

          <div className="flex gap-4 flex-wrap">
            <div style={{ minWidth: 140 }}>
              <label style={labelStyle} className="uppercase block mb-1.5">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    type: e.target.value as "image" | "video",
                  }))
                }
                style={inputStyle}
              >
                <option
                  value="image"
                  style={{ backgroundColor: "var(--surface-card)" }}
                >
                  Image
                </option>
                <option
                  value="video"
                  style={{ backgroundColor: "var(--surface-card)" }}
                >
                  Video
                </option>
              </select>
            </div>
            {form.type === "video" && (
              <div className="flex-1" style={{ minWidth: 240 }}>
                <label style={labelStyle} className="uppercase block mb-1.5">
                  Poster image URL — shown while loading (auto for uploads)
                </label>
                <input
                  value={form.posterUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, posterUrl: e.target.value }))
                  }
                  placeholder="https://…/poster.jpg"
                  style={inputStyle}
                />
              </div>
            )}
          </div>

          {form.url && (
            <div
              style={{ border: "1px solid var(--border-gold)", maxWidth: 360 }}
            >
              {form.type === "video" ? (
                <video
                  src={form.url}
                  poster={form.posterUrl || undefined}
                  muted
                  playsInline
                  controls
                  className="w-full"
                />
              ) : (
                <img src={form.url} alt="Preview" className="w-full" />
              )}
            </div>
          )}

          <label
            className="flex items-center gap-2 cursor-pointer"
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-secondary)",
              fontSize: "12px",
            }}
          >
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm((f) => ({ ...f, isActive: e.target.checked }))
              }
            />
            Show on the home page
          </label>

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

          <div className="flex gap-3">
            <button
              type="button"
              disabled={!form.url || uploading || createMutation.isPending}
              onClick={() => {
                setError("");
                createMutation.mutate({
                  ...form,
                  posterUrl: form.type === "video" ? form.posterUrl : "",
                });
              }}
              style={{
                backgroundColor: "var(--gold)",
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "12px 22px",
              }}
              className="uppercase font-medium disabled:opacity-50"
            >
              {createMutation.isPending ? "Saving…" : "Save Slide"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm);
                setError("");
              }}
              style={{
                border: "1px solid var(--border-gold)",
                color: "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "10px",
                letterSpacing: "0.2em",
                padding: "12px 22px",
              }}
              className="uppercase flex items-center gap-1"
            >
              <X size={12} /> Cancel
            </button>
          </div>
        </div>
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
      ) : slides.length === 0 ? (
        <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
          No slides yet. The hero is showing your featured product images.
        </p>
      ) : (
        <div className="flex flex-col">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              className="flex items-center gap-4 py-4"
              style={{
                borderBottom: "1px solid var(--border-gold)",
                opacity: slide.isActive ? 1 : 0.5,
              }}
            >
              <div className="flex flex-col">
                <button
                  onClick={() => move(i, -1)}
                  disabled={i === 0 || reorderMutation.isPending}
                  aria-label="Move up"
                  style={{ color: "var(--text-secondary)" }}
                  className="disabled:opacity-25 hover:text-[var(--gold)]"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  onClick={() => move(i, 1)}
                  disabled={
                    i === slides.length - 1 || reorderMutation.isPending
                  }
                  aria-label="Move down"
                  style={{ color: "var(--text-secondary)" }}
                  className="disabled:opacity-25 hover:text-[var(--gold)]"
                >
                  <ChevronDown size={16} />
                </button>
              </div>

              <div
                className="relative shrink-0 overflow-hidden"
                style={{
                  width: 120,
                  height: 68,
                  backgroundColor: "var(--surface-card)",
                  border: "1px solid var(--border-gold)",
                }}
              >
                {slide.type === "video" ? (
                  <video
                    src={slide.url}
                    poster={slide.posterUrl ?? undefined}
                    muted
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={slide.url}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-primary)",
                    fontSize: "13px",
                  }}
                  className="flex items-center gap-2"
                >
                  {slide.type === "video" && (
                    <Film
                      size={13}
                      strokeWidth={1.5}
                      style={{ color: "var(--gold)" }}
                    />
                  )}
                  Slide {i + 1} · {slide.type === "video" ? "Video" : "Image"}
                  {!slide.isActive && " · hidden"}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-body)",
                    color: "var(--text-tertiary)",
                    fontSize: "11px",
                  }}
                  className="truncate"
                >
                  {slide.url}
                </p>
              </div>

              <button
                onClick={() =>
                  updateMutation.mutate({
                    id: slide.id,
                    isActive: !slide.isActive,
                  })
                }
                aria-label={slide.isActive ? "Hide slide" : "Show slide"}
                style={{ color: "var(--text-secondary)" }}
                className="hover:text-[var(--gold)] transition-colors duration-200"
              >
                {slide.isActive ? (
                  <Eye size={16} strokeWidth={1.5} />
                ) : (
                  <EyeOff size={16} strokeWidth={1.5} />
                )}
              </button>
              <button
                onClick={() => {
                  if (window.confirm("Delete this slide?"))
                    deleteMutation.mutate(slide.id);
                }}
                aria-label="Delete slide"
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
