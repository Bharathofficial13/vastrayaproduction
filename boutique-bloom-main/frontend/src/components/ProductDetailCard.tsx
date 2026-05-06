import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Heart, ShoppingBag } from "lucide-react";

// ... (Interfaces remain the same)

const ProductDetailCard = ({
  product,
  onClose,
  onOrderNow,
  isLiked = false,
  onLike,
}: ProductDetailCardProps) => {
  const hasColors = product.colors && product.colors.length > 0;
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [currentImageIdx, setCurrentImageIdx] = useState(0);

  const selectedColor = hasColors ? product.colors[selectedColorIdx] : null;

  const images: string[] =
    selectedColor?.images?.length
      ? selectedColor.images
      : product.images.length
      ? product.images
      : ["https://placehold.co/600x750/f5f5f5/888?text=No+Image"];

  const price =
    selectedColor?.price != null ? selectedColor.price : product.basePrice;

  const nextImage = () => setCurrentImageIdx((i) => (i + 1) % images.length);
  const prevImage = () =>
    setCurrentImageIdx((i) => (i - 1 + images.length) % images.length);

  const selectColor = (idx: number) => {
    setSelectedColorIdx(idx);
    setCurrentImageIdx(0);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-background w-full h-[100dvh] sm:w-[75vw] sm:h-[85vh] sm:max-w-7xl overflow-hidden sm:rounded-3xl shadow-2xl flex flex-col sm:flex-row relative"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button - Sticky on Mobile, Absolute on Desktop */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 p-2 sm:p-3 bg-background/60 backdrop-blur-xl rounded-full border border-border shadow-xl active:scale-90"
          >
            <X size={24} className="text-foreground" />
          </button>

          {/* 
              MAIN SCROLL CONTAINER 
              Mobile: Image and Details scroll together (Block flow)
              Desktop: flex-row ensures side-by-side behavior
          */}
          <div className="flex-1 overflow-y-auto sm:overflow-hidden flex flex-col sm:flex-row scrollbar-hide">
            
            {/* ── IMAGE GALLERY ── */}
            <div className="w-full h-[50vh] sm:h-full sm:w-[55%] relative flex-shrink-0 bg-muted overflow-hidden">
              <div className="w-full h-full relative">
                {onLike && (
                  <button
                    onClick={(e) => onLike(e, product._id)}
                    className="absolute top-4 left-4 sm:top-6 sm:left-6 z-40 p-3 bg-background/80 backdrop-blur-md rounded-full border border-border shadow-lg"
                  >
                    <Heart
                      size={20}
                      className={isLiked ? "fill-red-500 text-red-500" : "text-foreground"}
                    />
                  </button>
                )}

                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${selectedColorIdx}-${currentImageIdx}`}
                    src={images[currentImageIdx]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </AnimatePresence>

                {images.length > 1 && (
                  <>
                    <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/20 backdrop-blur-md rounded-full text-white">
                      <ChevronLeft size={24} />
                    </button>
                    <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/20 backdrop-blur-md rounded-full text-white">
                      <ChevronRight size={24} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* ── DETAILS AREA ── */}
            {/* sm:overflow-y-auto keeps desktop details scrollable while the image stays put */}
            <div className="flex-1 flex flex-col min-h-0 bg-background sm:overflow-y-auto">
              <div className="px-6 py-8 sm:p-12 space-y-8">
                {/* Header */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{product.category}</span>
                    {product.isNewArrival && (
                      <span className="bg-black text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase">New</span>
                    )}
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-[1.1]">{product.name}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                     <div className="flex text-amber-500">★★★★★</div>
                     <span>{product.likes} people love this</span>
                  </div>
                </div>

                <div className="text-4xl font-black text-foreground">
                  ₹{price.toLocaleString("en-IN")}
                </div>

                <p className="text-base text-muted-foreground leading-relaxed max-w-prose">
                  {product.description}
                </p>

                {hasColors && (
                  <div className="space-y-4">
                    <p className="text-sm font-bold uppercase tracking-widest flex justify-between">
                      <span>Color</span>
                      <span className="text-muted-foreground">{selectedColor?.name}</span>
                    </p>
                    <div className="flex gap-4 flex-wrap">
                      {product.colors.map((color, i) => (
                        <button
                          key={i}
                          onClick={() => selectColor(i)}
                          className={`p-1 rounded-full border-2 transition-all ${i === selectedColorIdx ? "border-primary scale-110 shadow-lg" : "border-transparent"}`}
                        >
                          <div className="w-10 h-10 rounded-full border border-black/5" style={{ backgroundColor: color.hex }} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-px bg-border border border-border rounded-2xl overflow-hidden">
                  <div className="bg-muted/30 p-4">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Status</p>
                    <p className="text-sm font-semibold text-green-600">In Stock</p>
                  </div>
                  <div className="bg-muted/30 p-4">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Delivery</p>
                    <p className="text-sm font-semibold">Express</p>
                  </div>
                </div>
                
                {/* Mobile spacer for button */}
                <div className="h-24 sm:hidden" />
              </div>

              {/* ACTION BAR - Sticky only on Desktop, Static on Mobile within the scroll flow OR sticky at the bottom */}
              <div className="p-6 sm:p-10 bg-background/80 backdrop-blur-md border-t border-border sticky bottom-0 sm:mt-auto">
                <button
                  onClick={() => onOrderNow(product, selectedColor?.name || "Default", price)}
                  className="group w-full h-16 bg-primary text-primary-foreground rounded-2xl font-bold text-lg flex items-center justify-center gap-3 shadow-2xl active:scale-[0.98] transition-all"
                >
                  <ShoppingBag size={22} />
                  <span>Confirm Order — ₹{price.toLocaleString("en-IN")}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ProductDetailCard;