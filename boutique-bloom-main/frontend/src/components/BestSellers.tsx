import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Heart, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { productApi } from "@/services/api";
import OrderModal from "@/components/OrderModal";
import ProductDetailCard, { type BackendProduct } from "@/components/ProductDetailCard";

const BestSellers = () => {
  const [products,        setProducts]        = useState<BackendProduct[]>([]);
  const [loading,         setLoading]         = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<BackendProduct | null>(null);
  const [likedProducts,   setLikedProducts]   = useState<Set<string>>(
    () => new Set(JSON.parse(localStorage.getItem("liked_products") || "[]"))
  );
  const [orderModal, setOrderModal] = useState({ open: false, productName: "", color: "", price: 0 });

  useEffect(() => { fetchBestSellers(); }, []);

  const fetchBestSellers = async () => {
    try {
      setLoading(true);
      const res = await productApi.getBestSellers();
      setProducts(res.data);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  };

  const handleLike = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const isLiked = likedProducts.has(id);
    try {
      if (isLiked) {
        await productApi.unlike(id);
        setLikedProducts((prev) => { const n = new Set(prev); n.delete(id); return n; });
      } else {
        await productApi.toggleLike(id);
        setLikedProducts((prev) => new Set(prev).add(id));
      }
      fetchBestSellers();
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
      <div className="py-32 flex justify-center items-center">
        <Loader2 className="animate-spin text-olive" size={32} />
      </div>
    );
  }

  return (
    <section className="py-20 md:py-32 bg-cream" id="story">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-10 md:mb-12">
          <h2 className="section-heading">Best Sellers</h2>
          <Link to="/products" className="font-body text-sm underline underline-offset-4">View All</Link>
        </div>

        {/* Desktop 3-col */}
        <div className="hidden md:grid grid-cols-3 gap-8">
          {products.slice(0, 3).map((product) => (
            <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} className="group cursor-pointer" onClick={() => setSelectedProduct(product)}>
              <div className="relative overflow-hidden mb-4 rounded-sm bg-muted">
                <img src={getCoverImage(product)} alt={product.name}
                  className="w-full h-96 object-cover transition-transform duration-500 group-hover:scale-105" />
                <button className="absolute top-4 right-4 p-2 bg-card/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => handleLike(e, product._id)}>
                  <Heart size={16} className={likedProducts.has(product._id) ? "fill-red-500 text-red-500" : ""} />
                </button>
                {/* Color swatches */}
                {product.colors?.length > 0 && (
                  <div className="absolute bottom-4 left-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {product.colors.slice(0, 5).map((c, ci) => (
                      <div key={ci} title={c.name} className="w-5 h-5 rounded-full border-2 border-white shadow-md" style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-body text-xs italic text-muted-foreground">{product.category}</p>
                  <p className="font-body text-sm font-medium">{product.name}</p>
                  <p className="font-body text-xs text-muted-foreground mt-1">❤️ {product.likes} likes</p>
                  {product.colors?.length > 0 && (
                    <div className="flex gap-1 mt-1.5">
                      {product.colors.slice(0, 5).map((c, ci) => (
                        <div key={ci} title={c.name} className="w-3.5 h-3.5 rounded-full border border-border" style={{ backgroundColor: c.hex }} />
                      ))}
                    </div>
                  )}
                </div>
                <p className="font-body text-sm font-semibold">₹{getPrice(product).toLocaleString("en-IN")}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile 2-col */}
        <div className="md:hidden grid grid-cols-2 gap-3">
          {products.slice(0, 4).map((product, i) => (
            <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.07 }}
              className="cursor-pointer group" onClick={() => setSelectedProduct(product)}>
              <div className="relative overflow-hidden mb-2 rounded-sm bg-muted">
                <img src={getCoverImage(product)} alt={product.name}
                  className="w-full aspect-[3/4] object-cover transition-transform duration-400 group-hover:scale-105" loading="lazy" />
                {product.colors?.length > 0 && (
                  <div className="absolute bottom-2 left-2 flex gap-1">
                    {product.colors.slice(0, 3).map((c, ci) => (
                      <div key={ci} className="w-3 h-3 rounded-full border border-white/70 shadow-sm" style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                )}
              </div>
              <p className="font-body text-[9px] text-muted-foreground truncate italic">{product.category}</p>
              <div className="flex items-center justify-between">
                <p className="font-body text-xs font-medium truncate">{product.name}</p>
                <p className="font-body text-xs font-semibold ml-1">₹{getPrice(product).toLocaleString("en-IN")}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {!products.length && (
          <p className="text-center font-body text-muted-foreground py-12">No best sellers yet.</p>
        )}
      </div>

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

export default BestSellers;