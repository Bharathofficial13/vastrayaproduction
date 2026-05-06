import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Loader2 } from "lucide-react";
import emailjs from "@emailjs/browser";
import { toast } from "sonner";

const ContactSection = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    subject: "",
    productInterest: "",
    message: "",
    agree: false,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const templateParams = {
      from_name: formData.fullName,
      from_email: formData.email,
      subject: formData.subject,
      product_interest: formData.productInterest,
      message: formData.message,
    };

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID || "YOUR_SERVICE_ID",
        import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE_ID || "YOUR_TEMPLATE_ID",
        templateParams,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "YOUR_PUBLIC_KEY"
      );
      toast.success("Message sent successfully! We'll get back to you soon.");
      setFormData({ fullName: "", email: "", subject: "", productInterest: "", message: "", agree: false });
    } catch (error) {
      console.error("EmailJS Error:", error);
      toast.error("Failed to send. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border-b border-border bg-transparent py-3 font-body text-sm focus:outline-none focus:border-foreground transition-colors";

  return (
    <section className="py-20 md:py-32 bg-background" id="contact">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
          {/* Left info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-heading mb-4">Contact Us</h2>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mb-4">
              We always love hearing from our customers! Please do not hesitate to contact us should you have any questions regarding our products and sizing recommendations or inquiries about your current order.
            </p>
            <p className="font-body text-sm text-muted-foreground leading-relaxed mb-4">
              Contact our customer care team through the contact form, email us at{" "}
              <a href="mailto:hello@vastradhya.com" className="underline underline-offset-2 text-foreground">
                hello@vastradhya.com
              </a>{" "}
              or live chat with us via our chat widget.
            </p>
            <p className="font-body text-sm text-muted-foreground">
              We will aim to respond to you within 1-2 business days.
            </p>
          </motion.div>

          {/* Right form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
          >
            <h3 className="font-display text-lg font-semibold mb-6 flex items-center gap-2">
              ✉️ Write Us
            </h3>
            <p className="font-body text-sm font-medium mb-6">Your Information</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="text"
                placeholder="Full Name"
                className={inputClass}
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                required
                maxLength={100}
              />
              <input
                type="email"
                placeholder="Email"
                className={inputClass}
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                maxLength={255}
              />
              <input
                type="text"
                placeholder="Subject"
                className={inputClass}
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                maxLength={200}
              />
              <input
                type="text"
                placeholder="Product Interested In"
                className={inputClass}
                value={formData.productInterest}
                onChange={(e) => setFormData({ ...formData, productInterest: e.target.value })}
                maxLength={200}
              />
              <textarea
                placeholder="Message"
                rows={3}
                className={`${inputClass} resize-none`}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                maxLength={1000}
              />

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.agree}
                  onChange={(e) => setFormData({ ...formData, agree: e.target.checked })}
                  className="mt-1 accent-foreground"
                  required
                />
                <span className="font-body text-xs text-muted-foreground">
                  I have read and understood the Contact Us Privacy and Policy.
                </span>
              </label>

              <div className="flex justify-end">
                <button type="submit" disabled={loading} className="btn-hero flex items-center gap-2">
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  {loading ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
