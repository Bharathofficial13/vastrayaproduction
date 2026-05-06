import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";

// 1. IMPORT YOUR VIDEOS HERE
import video1 from "@/assets/placeholder-video-1.mp4";
import video2 from "@/assets/video2.mp4"
import video3 from "@/assets/video3.mp4"
// Import others similarly as you add them to your folder:
// import video2 from "@/assets/placeholder-video-2.mp4";

const arrivals = [
  { id: "1", video: video1, title: "Silk Saree Collection" },
  { id: "2", video: video2, title: "Cotton Elegance" }, // Using video1 as placeholder
  { id: "3", video: video3, title: "Summer Line" },

];

const NewArrivals = () => {
  const [centerIdx, setCenterIdx] = useState(1);
  const total = arrivals.length;

  const scrollToIdx = (idx: number) => setCenterIdx(idx);

  useEffect(() => {
    const interval = setInterval(() => {
      setCenterIdx((prev) => (prev + 1) % total);
    }, 4000);
    return () => clearInterval(interval);
  }, [total]);

  const getPosition = (i: number) => {
    const diff = (i - centerIdx + total) % total;
    if (diff === 0) return "center";
    if (diff === 1) return "right";
    if (diff === total - 1) return "left";
    return "hidden";
  };

  const variants = {
    center: { x: "0%", scale: 1, zIndex: 30, opacity: 1, filter: "blur(0px)" },
    right: { x: "40%", scale: 0.85, zIndex: 20, opacity: 0.6, filter: "blur(6px)" },
    left: { x: "-40%", scale: 0.85, zIndex: 20, opacity: 0.6, filter: "blur(6px)" },
    hidden: { scale: 0.5, opacity: 0, zIndex: 10 }
  };

  return (
    <section className="py-20 md:py-32 bg-background overflow-hidden">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row items-center gap-12">
          
          {/* LEFT CONTENT */}
          <div className="w-full md:w-1/3 flex flex-col order-2 md:order-1">
            <Link to="/products" className="btn-outline-dark w-fit mb-8">
              Explore more <ArrowRight size={16} />
            </Link>
            
            <h2 className="section-heading font-display italic mb-4">New Arrivals</h2>
            <p className="font-serif text-base text-muted-foreground mb-10 max-w-sm">
              Discover our latest collection crafted with the finest fabrics.
              Elegant designs that blend tradition with modern aesthetics.
            </p>

            {/* DOTS UNDER TEXT */}
            <div className="flex gap-2">
              {arrivals.map((_, i) => (
                <button
                  key={i}
                  onClick={() => scrollToIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === centerIdx ? "bg-foreground w-8" : "bg-foreground/20 w-3"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* RIGHT CAROUSEL */}
          <div className="w-full md:w-2/3 relative h-[450px] md:h-[550px] flex items-center justify-center order-1 md:order-2">
            {arrivals.map((item, i) => {
              const position = getPosition(i);
              const isCenter = position === "center";

              return (
                <motion.div
                  key={item.id}
                  className="absolute w-[70vw] sm:w-[300px] md:w-[340px] h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl"
                  variants={variants}
                  animate={position}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => scrollToIdx(i)}
                >
                  <video
                    src={item.video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  
                  {isCenter && (
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }}
                      className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent text-white"
                    >
                      <p className="font-body font-medium">{item.title}</p>
                      <div className="flex items-center gap-2 mt-1 opacity-70">
                        <Play size={12} fill="currentColor" />
                        <span className="text-xs uppercase tracking-tighter">Now Playing</span>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;