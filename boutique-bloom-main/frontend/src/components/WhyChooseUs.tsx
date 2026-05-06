import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, RotateCcw, Truck, ChevronLeft, ChevronRight } from "lucide-react";

const reasons = [
  {
    icon: Shield,
    title: "Secure Payment",
    description: "Shop with confidence using our secure payment gateway. Your transactions are encrypted and protected.",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Get your orders delivered quickly with our reliable shipping partners. Free shipping on orders above $100.",
  },
  {
    icon: RotateCcw,
    title: "Return Cashback",
    description: "Not satisfied? Return within 7 days and get a full cashback. Hassle-free return policy guaranteed.",
  },
];

const WhyChooseUs = () => {
  const [mobileIdx, setMobileIdx] = useState(0);

  const nextMobile = () => setMobileIdx((i) => (i + 1) % reasons.length);
  const prevMobile = () => setMobileIdx((i) => (i - 1 + reasons.length) % reasons.length);

  return (
    <section className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4 md:px-8 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="section-heading mb-4"
        >
          Why Choose Us?
        </motion.h2>
        <p className="font-serif text-base text-muted-foreground max-w-lg mx-auto mb-16">
          We are committed to delivering exceptional quality, secure shopping, and a delightful experience with every order.
        </p>

        {/* Desktop grid */}
        <div className="hidden md:grid grid-cols-3 gap-12">
          {reasons.map((reason, i) => (
            <motion.div
              key={reason.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center"
            >
              <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center bg-muted rounded-full">
                <reason.icon size={22} className="text-foreground" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-3">
                {reason.title}
              </h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">
                {reason.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Mobile carousel */}
        <div className="md:hidden">
          <motion.div
            key={mobileIdx}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-center px-4"
          >
            <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center bg-muted rounded-full">
              {(() => {
                const Icon = reasons[mobileIdx].icon;
                return <Icon size={22} className="text-foreground" />;
              })()}
            </div>
            <h3 className="font-display text-lg font-semibold mb-3">
              {reasons[mobileIdx].title}
            </h3>
            <p className="font-body text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
              {reasons[mobileIdx].description}
            </p>
          </motion.div>

          <div className="flex items-center justify-center gap-4 mt-8">
            <button onClick={prevMobile} className="p-2 border border-border rounded-full">
              <ChevronLeft size={16} />
            </button>
            <div className="flex gap-1.5">
              {reasons.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setMobileIdx(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === mobileIdx ? "bg-foreground" : "bg-foreground/20"}`}
                />
              ))}
            </div>
            <button onClick={nextMobile} className="p-2 border border-border rounded-full">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
