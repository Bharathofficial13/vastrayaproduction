import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Grid3X3, List, Heart, ArrowLeft, Loader2, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { productApi, categoryApi } from "@/services/api";
import OrderModal from "@/components/OrderModal";
import ProductDetailCard, { type BackendProduct } from "@/components/ProductDetailCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const AllProducts = () => {
  const [view,            setView]            = useState<"grid" | "list">("grid");
  const [categories,      setCategories]      = useState<string[]>([]);
  const [activeCategory,  setActiveCategory]  = useState("All");
  const [products,        setProducts]        = useState<BackendProduct[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<BackendProduct | null>(null);
  const [loading,         setLoading]         = useState(true);
  const [showFilters,     setShowFilters]     = useState(false);
  const [likedProducts,   setLikedProducts]   = useState<Set<string>>(
    () => new Set(JSON.parse(localStorage.getItem("liked_products") || "[]"))
  );
  const [orderModal, setOrderModal] = useState({ open: false, productName: "", color: "", price: 0 });

  useEffect(() => {
    categoryApi.getAll().then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchProducts(); }, [activeCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = activeCategory === "All"
        ? await productApi.getAll()
        : await productApi.getByCategory(activeCategory);
      setProducts(res.data);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  };

  const persistLikes = (set: Set<string>) =>
    localStorage.setItem("liked_products", JSON.stringify([...set]));

  const handleLike = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const isLiked = likedProducts.has(id);
    try {
      if (isLiked) {
        await productApi.unlike(id);
        setLikedProducts((prev) => { const n = new Set(prev); n.delete(id); persistLikes(n); return n; });
      } else {
        await productApi.toggleLike(id);
        setLikedProducts((prev) => { const n = new Set(prev).add(id); persistLikes(n); return n; });
      }
      const res = activeCategory === "All" ? await productApi.getAll() : await productApi.getByCategory(activeCategory);
      setProducts(res.data);
    } catch { /* noop */ }
  };

  const handleOrderNow = (product: BackendProduct, color: string, price: number) => {
    setSelectedProduct(null);
    setOrderModal({ open: true, productName: product.name, color, price });
  };

  const allCategories = ["All", ...categories];

  // Get first image for a product (color-first, then base)
  const getCoverImage = (p: BackendProduct) =>
    p.colors?.[0]?.images?.[0] || p.images?.[0] || "https://placehold.co/400x500/f5f5f5/888?text=No+Image";

  // Get display price
  const getPrice = (p: BackendProduct) =>
    p.colors?.[0]?.price ?? p.basePrice;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-20">
        <div className="container mx-auto px-3 md:px-8">

          {/* ── Header ── */}
          <div className="flex items-center gap-3 mb-6 pt-2">
            <Link to="/" className="p-2 hover:bg-muted rounded-full transition-colors"><ArrowLeft size={18} /></Link>
            <h1 className="font-display text-2xl md:text-4xl font-medium">All Products</h1>
            <span className="ml-auto font-body text-xs text-muted-foreground">{products.length} items</span>
          </div>

          {/* ── Filter bar ── */}
          <div className="flex items-center justify-between gap-3 mb-5">
            {/* Mobile: filter toggle */}
            <button
              className="md:hidden flex items-center gap-1.5 px-3 py-2 border border-border font-body text-xs hover:bg-muted transition-colors rounded-sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={13} /> Filters
            </button>

            {/* Desktop: inline category pills */}
            <div className="hidden md:flex flex-wrap gap-2">
              {allCategories.map((cat) => (
                <button key={cat} onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 font-body text-[11px] tracking-widest uppercase border transition-all ${
                    activeCategory === cat
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                  }`}>
                  {cat}
                </button>
              ))}
            </div>

            {/* View toggle */}
            <div className="flex gap-1 ml-auto md:ml-0 border border-border rounded-sm overflow-hidden">
              <button onClick={() => setView("grid")}
                className={`p-2 transition-colors ${view === "grid" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"}`}>
                <Grid3X3 size={15} />
              </button>
              <button onClick={() => setView("list")}
                className={`p-2 transition-colors ${view === "list" ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"}`}>
                <List size={15} />
              </button>
            </div>
          </div>

          {/* Mobile filter drawer */}
          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden mb-4">
              <div className="flex flex-wrap gap-2 pb-3 border-b border-border">
                {allCategories.map((cat) => (
                  <button key={cat} onClick={() => { setActiveCategory(cat); setShowFilters(false); }}
                    className={`px-3 py-1.5 font-body text-[11px] tracking-widest uppercase border transition-all ${
                      activeCategory === cat
                        ? "bg-foreground text-background border-foreground"
                        : "border-border text-muted-foreground"
                    }`}>
                    {cat}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── Loading ── */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="animate-spin text-olive" size={32} />
            </div>
          ) : view === "grid" ? (

            /* ── Grid View ── */
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 md:gap-5">
              {products.map((product, i) => (
                <motion.div key={product._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }} className="group cursor-pointer"
                  onClick={() => setSelectedProduct(product)}>

                  {/* Image container */}
                  <div className="relative overflow-hidden mb-2 rounded-sm bg-muted">
                    {/* Badge */}
                    {product.isNewArrival && (
                      <span className="absolute top-2 left-2 z-10 bg-foreground text-background px-2 py-0.5 font-body text-[9px] tracking-widest uppercase">New</span>
                    )}
                    {!product.isNewArrival && (product.isBestSeller || product.isAutoBestSeller) && (
                      <span className="absolute top-2 left-2 z-10 bg-amber-100 text-amber-800 px-2 py-0.5 font-body text-[9px] tracking-widest uppercase">Best Seller</span>
                    )}

                    {/* Like button */}
                    <button
                      className="absolute top-2 right-2 z-10 p-1.5 bg-card/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                      onClick={(e) => handleLike(e, product._id)} aria-label="Like">
                      <Heart size={12} className={likedProducts.has(product._id) ? "fill-red-500 text-red-500" : ""} />
                    </button>

                    <img
                      src={getCoverImage(product)}
                      alt={product.name}
                      className="w-full aspect-[3/4] object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Color swatches overlay at bottom */}
                    {product.colors?.length > 0 && (
                      <div className="absolute bottom-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {product.colors.slice(0, 4).map((c, ci) => (
                          <div key={ci} title={c.name}
                            className="w-4 h-4 rounded-full border border-white/60 shadow-sm"
                            style={{ backgroundColor: c.hex }} />
                        ))}
                        {product.colors.length > 4 && (
                          <div className="w-4 h-4 rounded-full bg-card/80 border border-white/60 flex items-center justify-center">
                            <span className="font-body text-[8px]">+{product.colors.length - 4}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div>
                    <p className="font-body text-[10px] italic text-muted-foreground truncate">{product.category}</p>
                    <p className="font-body text-xs font-medium truncate leading-snug">{product.name}</p>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className="font-body text-xs font-semibold">₹{getPrice(product).toLocaleString("en-IN")}</p>
                      <p className="font-body text-[10px] text-muted-foreground">❤️ {product.likes}</p>
                    </div>
                    {product.colors?.length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {product.colors.slice(0, 5).map((c, ci) => (
                          <div key={ci} title={c.name} className="w-3 h-3 rounded-full border border-border/40" style={{ backgroundColor: c.hex }} />
                        ))}
                        {product.colors.length > 5 && <span className="font-body text-[9px] text-muted-foreground">+{product.colors.length - 5}</span>}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (

            /* ── List View ── */
            <div className="flex flex-col gap-3">
              {products.map((product, i) => (
                <motion.div key={product._id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex gap-3 md:gap-5 border border-border p-3 group cursor-pointer hover:bg-muted/40 transition-colors rounded-sm"
                  onClick={() => setSelectedProduct(product)}>

                  <img src={getCoverImage(product)} alt={product.name}
                    className="w-20 h-28 md:w-28 md:h-36 object-cover flex-shrink-0 rounded-sm bg-muted" loading="lazy" />

                  <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
                    <div>
                      <p className="font-body text-[10px] italic text-muted-foreground">{product.category}</p>
                      <p className="font-body text-sm font-medium leading-snug">{product.name}</p>
                      {product.description && (
                        <p className="font-body text-xs text-muted-foreground mt-1 line-clamp-2 hidden sm:block">{product.description}</p>
                      )}
                      {product.colors?.length > 0 && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {product.colors.slice(0, 6).map((c, ci) => (
                            <div key={ci} title={c.name} className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: c.hex }} />
                          ))}
                          {product.colors.length > 6 && <span className="font-body text-[10px] text-muted-foreground self-center">+{product.colors.length - 6} more</span>}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-baseline gap-2">
                        <p className="font-body text-sm font-bold">₹{getPrice(product).toLocaleString("en-IN")}</p>
                        {product.colors?.length > 0 && <span className="font-body text-[10px] text-muted-foreground">{product.colors.length} colors</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="font-body text-[10px] text-muted-foreground">❤️ {product.likes}</p>
                        <button onClick={(e) => handleLike(e, product._id)} aria-label="Like"
                          className="p-1.5 hover:bg-muted rounded-full transition-colors">
                          <Heart size={13} className={likedProducts.has(product._id) ? "fill-red-500 text-red-500" : ""} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && !products.length && (
            <div className="text-center py-20">
              <p className="font-body text-muted-foreground">No products in this category.</p>
              <button onClick={() => setActiveCategory("All")} className="mt-4 underline font-body text-sm">View all products</button>
            </div>
          )}
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailCard
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onOrderNow={handleOrderNow}
          isLiked={likedProducts.has(selectedProduct._id)}
          onLike={handleLike}
        />
      )}

      <OrderModal
        isOpen={orderModal.open}
        onClose={() => setOrderModal({ ...orderModal, open: false })}
        productName={orderModal.productName}
        selectedColor={orderModal.color}
        selectedPrice={orderModal.price}
      />
      <Footer />
    </div>
  );
};

export default AllProducts;