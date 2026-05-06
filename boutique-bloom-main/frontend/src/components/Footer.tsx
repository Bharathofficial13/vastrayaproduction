import { Instagram, Facebook, MessageCircle } from "lucide-react";
import logo from "@/assets/logo.png";

const Footer = () => {
  return (
    <footer className="bg-olive text-olive-foreground pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-8">
        {/* Newsletter */}
        <div className="mb-12">
          <h3 className="font-display text-lg font-semibold mb-4">
            Join Our Club, Get 15% Off For Your Birthday
          </h3>
          <div className="flex max-w-md">
            <input
              type="email"
              placeholder="Enter Your Email Address"
              className="flex-1 bg-transparent border border-olive-foreground/30 px-4 py-2.5 font-body text-sm placeholder:text-olive-foreground/50 focus:outline-none focus:border-olive-foreground"
            />
            <button className="px-4 py-2.5 border border-olive-foreground/30 border-l-0 hover:bg-olive-foreground/10 transition-colors">
              →
            </button>
          </div>
          <p className="font-body text-[10px] text-olive-foreground/60 mt-2 flex items-center gap-1">
            <input type="checkbox" className="accent-olive-foreground" />
            By submitting your email, you agree to receive advertising emails from Vastradhya.
          </p>
        </div>

        {/* Links grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="font-body text-sm font-semibold mb-4">About Vastradhya</h4>
            <ul className="space-y-2">
              {["Collection", "Sustainability", "Privacy Policy", "Support System", "Terms & Condition", "Copyright Notice"].map((link) => (
                <li key={link}>
                  <a href="#" className="font-body text-xs text-olive-foreground/70 hover:text-olive-foreground transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-body text-sm font-semibold mb-4">Help & Support</h4>
            <ul className="space-y-2">
              {["Orders & Shipping", "Returns & Refunds", "FAQs", "Contact Us"].map((link) => (
                <li key={link}>
                  <a href="#" className="font-body text-xs text-olive-foreground/70 hover:text-olive-foreground transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-body text-sm font-semibold mb-4">Join Up</h4>
            <ul className="space-y-2">
              {["Vastradhya Club", "Careers", "Visit Us"].map((link) => (
                <li key={link}>
                  <a href="#" className="font-body text-xs text-olive-foreground/70 hover:text-olive-foreground transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col md:flex-row items-center justify-between border-t border-olive-foreground/20 pt-6 gap-4">
          <div className="flex items-center gap-4">
            <a href="#" aria-label="Instagram"><Instagram size={18} /></a>
            <a href="#" aria-label="Facebook"><Facebook size={18} /></a>
          </div>
          <p className="font-body text-[10px] text-olive-foreground/60">
            © 2026 Vastradhya. All Rights Reserved.
          </p>
        </div>
      </div>

      {/* WhatsApp CTA */}
      <a
        href="https://wa.me/6374141955?text=Hello%20Vastradhya!%20I%20have%20a%20question%20about%20your%20products."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-olive p-3 rounded-full shadow-lg hover:scale-110 transition-transform"
        aria-label="WhatsApp"
      >
        <MessageCircle size={24} className="text-olive-foreground" />
      </a>
    </footer>
  );
};

export default Footer;
