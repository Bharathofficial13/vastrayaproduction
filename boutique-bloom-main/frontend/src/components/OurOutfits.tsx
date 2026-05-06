import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Eye, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { productApi } from "@/services/api";
import OrderModal from "@/components/OrderModal";
import ProductDetailCard, { type BackendProduct } from "@/components/ProductDetailCard";

const OurOutfits = () => {
  const [products,        setProducts]        = useState<BackendProduct[]>([]);
  const [loading,         setLoading]         = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<BackendProduct | null>(null);
  const [likedProducts,   setLikedProducts]   = useState<Set<string>>(
    () => new Set(JSON.parse(localStorage.getItem("liked_products") || "[]"))
  );
  const [orderModal, setOrderModal] = useState({ open: false, productName: "", color: "", price: 0 });

  useEffect(() => {
    (async () => {
      try {
        const res = await productApi.getAll();
        setProducts(res.data.slice(0, 6));
      } catch { setProducts([]); }
      finally { setLoading(false); }
    })();
  }, []);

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
      const res = await productApi.getAll();
      setProducts(res.data.slice(0, 6));
    } catch { /* noop */ }
  };

  const handleOrderNow = (product: BackendProduct, color: string, price: number) => {
    setSelectedProduct(null);
    setOrderModal({ open: true, productName: product.name, color, price });
  };

  const getCoverImage = (p: BackendProduct) =>
    p.colors?.[0]?.images?.[0] || p.images?.[0] || "https://placehold.co/400x500/f5f5f5/888?text=No+Image";

  const getPrice = (p: BackendProduct) =>
    p.colors?.[0]?.price ?? p.basePrice;

  if (loading) {
    return (
      <section className="py-20 md:py-32 bg-background" id="products">
        <div className="flex justify-center items-center py-32">
          <Loader2 className="animate-spin text-olive" size={32} />
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 md:py-32 bg-background" id="products">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-10 md:mb-12">
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="section-heading font-display italic">Our Outfits</motion.h2>
          <Link to="/products" className="font-body text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4">
            View All
          </Link>
        </div>

        {/* Desktop: 3-col */}
        <div className="hidden md:grid grid-cols-3 gap-4 md:gap-8">
          {products.map((product, i) => (
            <motion.div key={product._id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="group cursor-pointer" onClick={() => setSelectedProduct(product)}>
              <div className="relative overflow-hidden mb-3 rounded-sm bg-muted">
                {product.isNewArrival && (
                  <span className="absolute top-3 left-3 z-10 bg-foreground text-background px-3 py-1 font-body text-[9px] tracking-widest uppercase">New</span>
                )}
                {!product.isNewArrival && (product.isBestSeller || product.isAutoBestSeller) && (
                  <span className="absolute top-3 left-3 z-10 bg-amber-100 text-amber-800 px-3 py-1 font-body text-[9px] tracking-widest uppercase">Best Seller</span>
                )}
                <button className="absolute top-3 right-3 z-10 p-1.5 bg-card/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => handleLike(e, product._id)} aria-label="Like">
                  <Heart size={13} className={likedProducts.has(product._id) ? "fill-red-500 text-red-500" : ""} />
                </button>
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-foreground/0 group-hover:bg-foreground/20 transition-colors">
                  <Eye size={22} className="text-card opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <img src={getCoverImage(product)} alt={product.name}
                  className="w-full h-72 md:h-80 object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                {/* Color swatches */}
                {product.colors?.length > 0 && (
                  <div className="absolute bottom-3 left-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {product.colors.slice(0, 5).map((c, ci) => (
                      <div key={ci} title={c.name} className="w-5 h-5 rounded-full border-2 border-white shadow-md" style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                )}
              </div>
              <p className="font-body text-[10px] italic text-muted-foreground">{product.category}</p>
              <div className="flex items-start justify-between gap-2 mt-0.5">
                <div>
                  <p className="font-body text-sm font-medium">{product.name}</p>
                  <p className="font-body text-[10px] text-muted-foreground mt-0.5">❤️ {product.likes}</p>
                </div>
                <p className="font-body text-sm font-semibold flex-shrink-0">₹{getPrice(product).toLocaleString("en-IN")}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile: 2-col compact */}
        <div className="md:hidden grid grid-cols-2 gap-2.5">
          {products.slice(0, 4).map((product, i) => (
            <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              className="cursor-pointer group" onClick={() => setSelectedProduct(product)}>
              <div className="relative overflow-hidden mb-1.5 rounded-sm bg-muted">
                <img src={getCoverImage(product)} alt={product.name}
                  className="w-full aspect-[3/4] object-cover transition-transform duration-400 group-hover:scale-105" loading="lazy" />
                {product.isNewArrival && (
                  <span className="absolute top-2 left-2 bg-foreground text-background px-1.5 py-0.5 font-body text-[8px] tracking-widest uppercase">New</span>
                )}
                {product.colors?.length > 0 && (
                  <div className="absolute bottom-2 left-2 flex gap-1">
                    {product.colors.slice(0, 3).map((c, ci) => (
                      <div key={ci} className="w-3.5 h-3.5 rounded-full border border-white/70 shadow-sm" style={{ backgroundColor: c.hex }} />
                    ))}
                    {product.colors.length > 3 && <span className="font-body text-[8px] text-white bg-black/40 rounded-full px-1">+{product.colors.length - 3}</span>}
                  </div>
                )}
              </div>
              <p className="font-body text-[9px] text-muted-foreground truncate italic">{product.category}</p>
              <div className="flex items-center justify-between">
                <p className="font-body text-xs font-medium truncate">{product.name}</p>
                <p className="font-body text-xs font-semibold flex-shrink-0 ml-1">₹{getPrice(product).toLocaleString("en-IN")}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {!products.length && (
          <p className="text-center font-body text-muted-foreground py-20">No products yet. Check back soon.</p>
        )}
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
    </section>
  );
};

export default OurOutfits;