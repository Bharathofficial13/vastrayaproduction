import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Loader2 } from "lucide-react";
import emailjs from "@emailjs/browser";
import { toast } from "sonner";

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
  selectedColor?: string;
  selectedPrice?: number;
}

const OrderModal = ({ isOpen, onClose, productName = "", selectedColor = "", selectedPrice }: OrderModalProps) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    whatsapp: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const templateParams = {
      from_name: formData.name,
      from_email: formData.email,
      mobile: formData.mobile,
      whatsapp: formData.whatsapp,
      product_name: productName,
      selected_color: selectedColor,
      price: selectedPrice ? `$${selectedPrice}` : "N/A",
      notes: formData.notes,
    };

    try {
      // Replace with your EmailJS credentials
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID || "YOUR_SERVICE_ID",
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "YOUR_TEMPLATE_ID",
        templateParams,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "YOUR_PUBLIC_KEY"
      );
      toast.success("Order request sent successfully! We'll contact you soon.");
      setFormData({ name: "", email: "", mobile: "", whatsapp: "", notes: "" });
      onClose();
    } catch (error) {
      console.error("EmailJS Error:", error);
      toast.error("Failed to send. Please try again or contact us directly.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border-b border-border bg-transparent py-3 font-body text-sm focus:outline-none focus:border-foreground transition-colors";

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="bg-card w-full max-w-md max-h-[90vh] overflow-y-auto rounded-sm shadow-2xl p-6 md:p-8"
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-xl font-semibold">Order Now</h3>
              <button onClick={onClose} className="p-1" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {/* Auto-filled product info */}
            {productName && (
              <div className="bg-muted p-3 rounded-sm mb-6">
                <p className="font-body text-xs text-muted-foreground uppercase tracking-widest">Product</p>
                <p className="font-body text-sm font-medium">{productName}</p>
                {selectedColor && (
                  <p className="font-body text-xs text-muted-foreground mt-1">Color: {selectedColor}</p>
                )}
                {selectedPrice && (
                  <p className="font-body text-sm font-semibold mt-1">${selectedPrice}</p>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Full Name *"
                className={inputClass}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Email *"
                className={inputClass}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
              <input
                type="tel"
                placeholder="Mobile Number *"
                className={inputClass}
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                required
              />
              <input
                type="tel"
                placeholder="WhatsApp Number"
                className={inputClass}
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              />
              <textarea
                placeholder="Additional Notes"
                rows={3}
                className={`${inputClass} resize-none`}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />

              <button
                type="submit"
                disabled={loading}
                className="btn-hero w-full flex items-center justify-center gap-2 mt-4"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={14} />}
                {loading ? "Sending..." : "Submit Order"}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OrderModal;
