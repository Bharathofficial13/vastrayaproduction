import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Trash2, LogOut, Save, X, ArrowLeft,
  ImagePlus, Loader2, Edit, Tag, Package, ToggleLeft, ToggleRight,
  Palette, ChevronDown, ChevronUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { adminProductApi, adminCategoryApi, type AdminCategory } from "@/services/api";

// ─── Types ────────────────────────────────────────────────────────────────────
interface ColorVariant {
  id: string; // temp client id
  name: string;
  hex: string;
  price: string;
  existingImages: string[];
  existingS3Keys: string[];
  removeExisting: string[];
  newFiles: File[];
  newPreviews: string[];
}

interface BackendProduct {
  _id: string;
  name: string;
  description: string;
  basePrice: number;
  category: string;
  images: string[];
  colors: Array<{
    name: string; hex: string; price?: number; images: string[]; s3Keys?: string[];
  }>;
  likes: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isAutoBestSeller?: boolean;
  createdAt: string;
}

const ADMIN_KEY      = "vastradhya_admin";
const HERO_SLIDES_KEY = "vastradhya_hero_slides";
const uid = () => Math.random().toString(36).slice(2, 9);

// ═══════════════════════════════════════════════════════════════════════════════
//  Login
// ═══════════════════════════════════════════════════════════════════════════════
const AdminLogin = ({ onLogin }: { onLogin: () => void }) => {
  const [pw, setPw] = useState("");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = import.meta.env.VITE_ADMIN_PASSWORD || "vastradhya2026";
    if (pw === expected) { localStorage.setItem(ADMIN_KEY, "true"); onLogin(); toast.success("Welcome, Admin!"); }
    else toast.error("Invalid password");
  };
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-card p-8 shadow-lg max-w-sm w-full">
        <h1 className="font-display text-2xl font-semibold mb-6 text-center">Admin Login</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="password" placeholder="Enter admin password"
            className="w-full border-b border-border bg-transparent py-3 font-body text-sm focus:outline-none focus:border-foreground transition-colors"
            value={pw} onChange={(e) => setPw(e.target.value)} required />
          <button type="submit" className="btn-hero w-full">Login</button>
        </form>
        <Link to="/" className="block text-center mt-4 font-body text-xs text-muted-foreground hover:text-foreground">← Back to site</Link>
      </motion.div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  Hero Slides Manager
// ═══════════════════════════════════════════════════════════════════════════════
interface HeroSlide { image: string; designer: string; offer: string; description: string; }
const defaultSlide: HeroSlide = { image: "", designer: "Designed by AR Shakir", offer: "70% off Cotton Sarees", description: "Limited edition." };

const HeroSlidesManager = () => {
  const [slides, setSlides]   = useState<HeroSlide[]>([]);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [draft, setDraft]     = useState<HeroSlide>(defaultSlide);

  useEffect(() => {
    try { const s = localStorage.getItem(HERO_SLIDES_KEY); if (s) setSlides(JSON.parse(s)); } catch {}
  }, []);

  const persist = (s: HeroSlide[]) => { setSlides(s); localStorage.setItem(HERO_SLIDES_KEY, JSON.stringify(s)); };
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => setDraft((d) => ({ ...d, image: ev.target?.result as string }));
    r.readAsDataURL(f);
  };
  const save = () => {
    if (!draft.image) { toast.error("Upload a model image"); return; }
    const updated = editIdx === -1 ? [...slides, draft] : slides.map((s, i) => i === editIdx ? draft : s);
    persist(updated); toast.success(editIdx === -1 ? "Slide added" : "Slide updated"); setEditIdx(null);
  };

  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-semibold flex items-center gap-2">
          <ImagePlus size={18} /> Hero Slides
          <span className="font-body text-xs text-muted-foreground font-normal">({slides.length || "default"})</span>
        </h2>
        <div className="flex gap-2">
          {slides.length > 0 && (
            <button onClick={() => { localStorage.removeItem(HERO_SLIDES_KEY); setSlides([]); toast.success("Reset"); }}
              className="px-3 py-1.5 border border-border font-body text-xs text-muted-foreground hover:text-foreground">Reset</button>
          )}
          <button onClick={() => { setDraft(defaultSlide); setEditIdx(-1); }} className="btn-hero flex items-center gap-1.5 text-xs">
            <Plus size={13} /> Add Slide
          </button>
        </div>
      </div>
      <div className="space-y-3 mb-4">
        {slides.map((s, i) => (
          <div key={i} className="flex items-center gap-4 border border-border p-3">
            {s.image && <img src={s.image} alt="hero" className="w-14 h-14 object-cover flex-shrink-0" />}
            <div className="flex-1 min-w-0">
              <p className="font-body text-sm font-medium truncate">{s.offer}</p>
              <p className="font-body text-xs text-muted-foreground truncate">{s.designer}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setDraft({ ...s }); setEditIdx(i); }} className="px-3 py-1.5 border border-border font-body text-xs hover:bg-muted">Edit</button>
              <button onClick={() => persist(slides.filter((_, j) => j !== i))} className="p-1.5 text-destructive hover:bg-destructive/10 rounded-sm"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {!slides.length && <p className="font-body text-xs text-muted-foreground">Using default images. Add a slide to override.</p>}
      </div>
      {editIdx !== null && (
        <div className="border border-border p-5 space-y-4 bg-card rounded-sm">
          <p className="font-display text-sm font-semibold">{editIdx === -1 ? "New Slide" : `Edit Slide ${editIdx + 1}`}</p>
          {draft.image && <img src={draft.image} alt="preview" className="w-24 h-28 object-cover" />}
          <input type="file" accept="image/*" onChange={onFile} className="font-body text-xs" />
          {(["designer", "offer", "description"] as const).map((f) => (
            <input key={f} type="text" placeholder={f}
              className="w-full border-b border-border bg-transparent py-2 font-body text-sm focus:outline-none focus:border-foreground"
              value={draft[f]} onChange={(e) => setDraft({ ...draft, [f]: e.target.value })} />
          ))}
          <div className="flex gap-3">
            <button onClick={save} className="btn-hero flex items-center gap-1.5 text-xs"><Save size={13} /> Save</button>
            <button onClick={() => setEditIdx(null)} className="px-4 py-2 border border-border font-body text-xs hover:bg-muted">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  Category Manager
// ═══════════════════════════════════════════════════════════════════════════════
const CategoryManager = ({
  categories, onAdd, onDelete,
}: { categories: AdminCategory[]; onAdd: (n: string) => Promise<void>; onDelete: (id: string) => Promise<void>; }) => {
  const [newCat, setNewCat] = useState("");
  const [adding, setAdding] = useState(false);
  const add = async () => {
    const t = newCat.trim(); if (!t) return;
    setAdding(true); await onAdd(t); setNewCat(""); setAdding(false);
  };
  return (
    <div className="mb-10">
      <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4"><Tag size={18} /> Categories</h2>
      <div className="flex flex-wrap gap-2 items-center mb-3">
        {categories.map((cat) => (
          <span key={cat._id} className="flex items-center gap-1.5 px-3 py-1.5 border border-border font-body text-xs">
            {cat.name}
            <button onClick={() => onDelete(cat._id)} className="text-muted-foreground hover:text-destructive transition-colors"><X size={12} /></button>
          </span>
        ))}
      </div>
      <div className="flex gap-2 max-w-xs">
        <input type="text" placeholder="New category name…"
          className="flex-1 border-b border-border bg-transparent py-2 font-body text-sm focus:outline-none focus:border-foreground"
          value={newCat} onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <button onClick={add} disabled={adding || !newCat.trim()} className="btn-hero flex items-center gap-1 text-xs disabled:opacity-50">
          {adding ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />} Add
        </button>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  Color Variant Card (inside ProductForm)
// ═══════════════════════════════════════════════════════════════════════════════
const ColorCard = ({
  color, idx, onChange, onRemove,
}: {
  color: ColorVariant;
  idx: number;
  onChange: (updated: ColorVariant) => void;
  onRemove: () => void;
}) => {
  const [expanded, setExpanded] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);

  const keepImages = color.existingImages.filter((u) => !color.removeExisting.includes(u));

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []); if (!files.length) return;
    const newPreviews = [...color.newPreviews];
    files.forEach((f) => {
      const r = new FileReader();
      r.onload = (ev) => onChange({ ...color, newFiles: [...color.newFiles, f], newPreviews: [...color.newPreviews, ev.target?.result as string] });
      r.readAsDataURL(f);
    });
    if (fileRef.current) fileRef.current.value = "";
  };

  const removeNewFile = (i: number) => {
    const nf = [...color.newFiles]; nf.splice(i, 1);
    const np = [...color.newPreviews]; np.splice(i, 1);
    onChange({ ...color, newFiles: nf, newPreviews: np });
  };

  const removeExisting = (url: string) =>
    onChange({ ...color, removeExisting: [...color.removeExisting, url] });

  const inputCls = "w-full border-b border-border bg-transparent py-2 font-body text-sm focus:outline-none focus:border-foreground transition-colors";

  return (
    <div className="border border-border rounded-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-3 bg-muted/40 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="w-6 h-6 rounded-full border border-border flex-shrink-0" style={{ backgroundColor: color.hex }} />
        <span className="font-body text-sm font-medium flex-1 truncate">
          {color.name || `Color ${idx + 1}`}
          {color.price && <span className="text-muted-foreground ml-2 font-normal">₹{color.price}</span>}
        </span>
        <button onClick={(e) => { e.stopPropagation(); onRemove(); }} className="p-1 text-destructive hover:bg-destructive/10 rounded-sm">
          <Trash2 size={13} />
        </button>
        {expanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
      </div>

      {/* Body */}
      {expanded && (
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Color name *" className={inputCls}
              value={color.name} onChange={(e) => onChange({ ...color, name: e.target.value })} />
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <label className="font-body text-xs text-muted-foreground">Hex</label>
              <input type="color" className="w-8 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                value={color.hex} onChange={(e) => onChange({ ...color, hex: e.target.value })} />
              <input type="text" className="flex-1 font-body text-xs bg-transparent focus:outline-none uppercase"
                value={color.hex} onChange={(e) => onChange({ ...color, hex: e.target.value })} maxLength={7} />
            </div>
          </div>

          <input type="number" placeholder="Price for this color (₹) — leave blank to use base price"
            className={inputCls} value={color.price} min={0}
            onChange={(e) => onChange({ ...color, price: e.target.value })} />

          {/* Existing images */}
          {keepImages.length > 0 && (
            <div>
              <p className="font-body text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Current Images</p>
              <div className="flex gap-2 flex-wrap">
                {keepImages.map((url, i) => (
                  <div key={i} className="relative w-14 h-14 group rounded-sm overflow-hidden">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeExisting(url)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Trash2 size={12} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New image uploads */}
          <div>
            <p className="font-body text-[10px] uppercase tracking-widest text-muted-foreground mb-2">Upload Images for This Color</p>
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={onFileChange} className="font-body text-xs" />
            {color.newPreviews.length > 0 && (
              <div className="flex gap-2 flex-wrap mt-2">
                {color.newPreviews.map((src, i) => (
                  <div key={i} className="relative w-14 h-14 group rounded-sm overflow-hidden">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeNewFile(i)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <X size={12} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  Product Form Modal
// ═══════════════════════════════════════════════════════════════════════════════
interface ProductFormProps {
  product: BackendProduct | null;
  categories: AdminCategory[];
  onSave: (formData: FormData) => Promise<void>;
  onClose: () => void;
  saving: boolean;
}

const ProductForm = ({ product, categories, onSave, onClose, saving }: ProductFormProps) => {
  const [name,         setName]         = useState(product?.name || "");
  const [description,  setDescription]  = useState(product?.description || "");
  const [basePrice,    setBasePrice]    = useState(product?.basePrice?.toString() || "");
  const [category,     setCategory]     = useState(product?.category || categories[0]?.name || "");
  const [isNewArrival, setIsNewArrival] = useState(product?.isNewArrival || false);
  const [isBestSeller, setIsBestSeller] = useState(product?.isBestSeller || false);

  // Base images
  const [newBaseFiles,    setNewBaseFiles]    = useState<File[]>([]);
  const [newBasePreviews, setNewBasePreviews] = useState<string[]>([]);
  const [removeBaseImages, setRemoveBaseImages] = useState<string[]>([]);
  const baseFileRef = useRef<HTMLInputElement>(null);

  // Colors
  const [colors, setColors] = useState<ColorVariant[]>(() =>
    (product?.colors || []).map((c) => ({
      id: uid(),
      name: c.name,
      hex: c.hex,
      price: c.price?.toString() || "",
      existingImages: c.images || [],
      existingS3Keys: c.s3Keys || [],
      removeExisting: [],
      newFiles: [],
      newPreviews: [],
    }))
  );

  const existingBase = (product?.images || []).filter((u) => !removeBaseImages.includes(u));

  const onBaseFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []); if (!files.length) return;
    files.forEach((f) => {
      setNewBaseFiles((prev) => [...prev, f]);
      const r = new FileReader();
      r.onload = (ev) => setNewBasePreviews((prev) => [...prev, ev.target?.result as string]);
      r.readAsDataURL(f);
    });
    if (baseFileRef.current) baseFileRef.current.value = "";
  };

  const removeNewBase = (i: number) => {
    setNewBaseFiles((p) => p.filter((_, j) => j !== i));
    setNewBasePreviews((p) => p.filter((_, j) => j !== i));
  };

  const addColor = () =>
    setColors((prev) => [...prev, { id: uid(), name: "", hex: "#8B7355", price: "", existingImages: [], existingS3Keys: [], removeExisting: [], newFiles: [], newPreviews: [] }]);

  const updateColor = (id: string, updated: ColorVariant) =>
    setColors((prev) => prev.map((c) => c.id === id ? updated : c));

  const removeColor = (id: string) =>
    setColors((prev) => prev.filter((c) => c.id !== id));

  const handleSubmit = async () => {
    if (!name.trim() || !basePrice || !category) {
      toast.error("Name, price and category are required"); return;
    }
    if (colors.some((c) => !c.name.trim())) {
      toast.error("Each color must have a name"); return;
    }

    const fd = new FormData();
    fd.append("name",        name.trim());
    fd.append("description", description.trim());
    fd.append("basePrice",   basePrice);
    fd.append("category",    category);
    fd.append("isNewArrival", String(isNewArrival));
    fd.append("isBestSeller", String(isBestSeller));

    if (removeBaseImages.length) fd.append("removeImages", JSON.stringify(removeBaseImages));
    newBaseFiles.forEach((f) => fd.append("images", f));

    // Build colorsData metadata
    const colorsData = colors.map((c) => ({
      name: c.name.trim(),
      hex:  c.hex,
      price: c.price !== "" ? parseFloat(c.price) : undefined,
      keepImages:  c.existingImages.filter((u) => !c.removeExisting.includes(u)),
      keepS3Keys:  c.existingS3Keys.filter((_, i) => !c.removeExisting.includes(c.existingImages[i])),
    }));
    fd.append("colorsData", JSON.stringify(colorsData));

    // Append color image files with indexed field names
    colors.forEach((c, idx) => {
      c.newFiles.forEach((f) => fd.append(`colorImages_${idx}`, f));
    });

    await onSave(fd);
  };

  const inputCls = "w-full border-b border-border bg-transparent py-2.5 font-body text-sm focus:outline-none focus:border-foreground transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }}
        className="bg-card w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-sm shadow-2xl p-5 md:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-xl font-semibold">{product ? "Edit" : "Add"} Product</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>

        <div className="space-y-5">
          {/* ─── Basic info ─── */}
          <input type="text" placeholder="Product Name *" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />

          <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)}>
            {categories.map((c) => <option key={c._id} value={c.name}>{c.name}</option>)}
            {!categories.length && <option value="">No categories — add one first</option>}
          </select>

          <textarea placeholder="Description" rows={2} className={`${inputCls} resize-none`} value={description} onChange={(e) => setDescription(e.target.value)} />

          <input type="number" placeholder="Base Price (₹) *" className={inputCls} value={basePrice} onChange={(e) => setBasePrice(e.target.value)} min={0} />

          {/* Toggles */}
          <div className="flex gap-6">
            {([["New Arrival", isNewArrival, setIsNewArrival], ["Best Seller", isBestSeller, setIsBestSeller]] as [string, boolean, (v: boolean) => void][]).map(([label, val, setter]) => (
              <button key={label} type="button" onClick={() => setter(!val)} className="flex items-center gap-2 font-body text-sm">
                {val ? <ToggleRight size={22} className="text-foreground" /> : <ToggleLeft size={22} className="text-muted-foreground" />}
                {label}
              </button>
            ))}
          </div>

          {/* ─── Base / default images ─── */}
          <div className="border border-border rounded-sm p-4 space-y-3">
            <p className="font-body text-xs uppercase tracking-widest text-muted-foreground font-semibold">
              Default / Cover Images
            </p>
            <p className="font-body text-[10px] text-muted-foreground">
              These appear when no color is selected or colors have no images.
            </p>

            {existingBase.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {existingBase.map((url, i) => (
                  <div key={i} className="relative w-14 h-14 group rounded-sm overflow-hidden">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => setRemoveBaseImages((p) => [...p, url])}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <Trash2 size={12} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input ref={baseFileRef} type="file" accept="image/*" multiple onChange={onBaseFileChange} className="font-body text-xs" />
            {newBasePreviews.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {newBasePreviews.map((src, i) => (
                  <div key={i} className="relative w-14 h-14 group rounded-sm overflow-hidden">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button onClick={() => removeNewBase(i)}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <X size={12} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ─── Color Variants ─── */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-body text-xs uppercase tracking-widest text-muted-foreground font-semibold flex items-center gap-1.5">
                  <Palette size={12} /> Color Variants
                </p>
                <p className="font-body text-[10px] text-muted-foreground mt-0.5">
                  Each color can have its own images and price.
                </p>
              </div>
              <button onClick={addColor} className="flex items-center gap-1 px-3 py-1.5 border border-border font-body text-xs hover:bg-muted transition-colors rounded-sm">
                <Plus size={12} /> Add Color
              </button>
            </div>

            {colors.length === 0 && (
              <p className="font-body text-xs text-muted-foreground italic text-center py-4 border border-dashed border-border rounded-sm">
                No color variants — product will show default images
              </p>
            )}

            <div className="space-y-2">
              {colors.map((color, idx) => (
                <ColorCard
                  key={color.id}
                  color={color}
                  idx={idx}
                  onChange={(updated) => updateColor(color.id, updated)}
                  onRemove={() => removeColor(color.id)}
                />
              ))}
            </div>
          </div>

          <button onClick={handleSubmit} disabled={saving}
            className="btn-hero w-full flex items-center justify-center gap-2">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? "Saving…" : product ? "Update Product" : "Add Product"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
//  Main Admin Dashboard
// ═══════════════════════════════════════════════════════════════════════════════
const Admin = () => {
  const [isLoggedIn,     setIsLoggedIn]     = useState(false);
  const [products,       setProducts]       = useState<BackendProduct[]>([]);
  const [categories,     setCategories]     = useState<AdminCategory[]>([]);
  const [loading,        setLoading]        = useState(true);
  const [editingProduct, setEditingProduct] = useState<BackendProduct | null>(null);
  const [showForm,       setShowForm]       = useState(false);
  const [saving,         setSaving]         = useState(false);
  const [activeTab,      setActiveTab]      = useState<"products" | "hero">("products");

  useEffect(() => {
    const loggedIn = localStorage.getItem(ADMIN_KEY) === "true";
    setIsLoggedIn(loggedIn);
    if (loggedIn) loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([adminProductApi.getAll(), adminCategoryApi.getAll()]);
      setProducts(pRes.data);
      setCategories(cRes.data);
    } catch (err: any) {
      toast.error("Failed to load: " + (err?.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (fd: FormData) => {
    setSaving(true);
    try {
      if (editingProduct) {
        await adminProductApi.update(editingProduct._id, fd);
        toast.success("Product updated!");
      } else {
        await adminProductApi.create(fd);
        toast.success("Product created!");
      }
      setShowForm(false); setEditingProduct(null);
      await loadAll();
    } catch (err: any) {
      toast.error("Save failed: " + (err?.response?.data?.error || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This also removes its S3 images.`)) return;
    try {
      await adminProductApi.delete(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success("Product deleted");
    } catch (err: any) {
      toast.error("Delete failed: " + (err?.response?.data?.error || err.message));
    }
  };

  const handleAddCategory = async (name: string) => {
    try {
      const res = await adminCategoryApi.create(name);
      setCategories((prev) => [...prev, res.data.category]);
      toast.success(`Category "${name}" added`);
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to add category");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const cat = categories.find((c) => c._id === id);
    if (!confirm(`Delete category "${cat?.name}"?`)) return;
    try {
      await adminCategoryApi.delete(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      toast.success("Category removed");
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to delete category");
    }
  };

  const handleLogin  = () => { setIsLoggedIn(true); loadAll(); };
  const handleLogout = () => { localStorage.removeItem(ADMIN_KEY); setIsLoggedIn(false); };

  if (!isLoggedIn) return <AdminLogin onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-40">
        <div className="container mx-auto px-4 md:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 hover:bg-muted rounded-full transition-colors"><ArrowLeft size={18} /></Link>
            <h1 className="font-display text-lg font-semibold">Admin Panel</h1>
            <span className="hidden md:flex gap-1 ml-4">
              {(["products", "hero"] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 font-body text-xs rounded-sm transition-colors capitalize ${activeTab === tab ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
                  {tab === "products" ? "Products & Categories" : "Hero Slides"}
                </button>
              ))}
            </span>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-foreground">
            <LogOut size={16} /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
        {/* Mobile tabs */}
        <div className="md:hidden flex border-t border-border">
          {(["products", "hero"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 font-body text-xs transition-colors ${activeTab === tab ? "bg-foreground text-background" : "text-muted-foreground"}`}>
              {tab === "products" ? "Products" : "Hero Slides"}
            </button>
          ))}
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-32"><Loader2 className="animate-spin text-olive" size={36} /></div>
        ) : (
          <>
            {activeTab === "hero" && <HeroSlidesManager />}
            {activeTab === "products" && (
              <>
                <CategoryManager categories={categories} onAdd={handleAddCategory} onDelete={handleDeleteCategory} />
                <hr className="border-border mb-8" />

                {/* Products header */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                    <Package size={18} /> Products
                    <span className="font-body text-xs text-muted-foreground font-normal">({products.length})</span>
                  </h2>
                  <button onClick={() => { setEditingProduct(null); setShowForm(true); }} className="btn-hero flex items-center gap-1.5 text-xs">
                    <Plus size={14} /> Add Product
                  </button>
                </div>

                {/* Product list */}
                <div className="space-y-3">
                  {products.map((p) => (
                    <motion.div key={p._id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 md:gap-4 border border-border p-3 hover:bg-muted/30 transition-colors">
                      {/* Thumbnail */}
                      <div className="w-14 h-14 md:w-16 md:h-16 flex-shrink-0 bg-muted overflow-hidden rounded-sm">
                        {p.images?.[0] || p.colors?.[0]?.images?.[0]
                          ? <img src={p.images?.[0] || p.colors?.[0]?.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center text-muted-foreground"><Package size={20} /></div>
                        }
                      </div>
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-body text-sm font-medium truncate">{p.name}</p>
                        <p className="font-body text-xs text-muted-foreground">
                          {p.category} · ₹{p.basePrice}
                          {p.colors?.length > 0 && <span className="ml-1.5 text-foreground/60">· {p.colors.length} color{p.colors.length !== 1 ? "s" : ""}</span>}
                          <span className="ml-1.5">· ❤️ {p.likes}</span>
                        </p>
                        {/* Color swatches preview */}
                        {p.colors?.length > 0 && (
                          <div className="flex gap-1 mt-1.5">
                            {p.colors.slice(0, 6).map((c, i) => (
                              <div key={i} title={c.name} className="w-4 h-4 rounded-full border border-border/50" style={{ backgroundColor: c.hex }} />
                            ))}
                            {p.colors.length > 6 && <span className="font-body text-[10px] text-muted-foreground">+{p.colors.length - 6}</span>}
                          </div>
                        )}
                        <div className="flex gap-1.5 mt-1 flex-wrap">
                          {p.isNewArrival && <span className="px-2 py-0.5 bg-blue-100 text-blue-700 font-body text-[10px] uppercase tracking-wide rounded-sm">New</span>}
                          {(p.isBestSeller || p.isAutoBestSeller) && <span className="px-2 py-0.5 bg-amber-100 text-amber-700 font-body text-[10px] uppercase tracking-wide rounded-sm">Best Seller</span>}
                        </div>
                      </div>
                      {/* Actions */}
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => { setEditingProduct(p); setShowForm(true); }}
                          className="p-2 border border-border hover:bg-muted transition-colors rounded-sm" title="Edit">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDelete(p._id, p.name)}
                          className="p-2 border border-border text-destructive hover:bg-destructive/10 transition-colors rounded-sm" title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  {!products.length && (
                    <div className="text-center py-16 text-muted-foreground">
                      <Package size={40} className="mx-auto mb-3 opacity-30" />
                      <p className="font-body text-sm">No products yet.</p>
                      <button onClick={() => setShowForm(true)} className="btn-hero mt-4">Add your first product</button>
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <ProductForm
            product={editingProduct}
            categories={categories}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditingProduct(null); }}
            saving={saving}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;