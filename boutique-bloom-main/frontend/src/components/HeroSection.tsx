import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Gift, ShoppingCart, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import heroModel1 from "@/assets/hero-model-1.png";
import heroModel2 from "@/assets/hero-model-2.png";

/* ─────────────────────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────────────────────── */
const HERO_SLIDES_KEY = "vastradhya_hero_slides";

const defaultSlides = [
  {
    image: heroModel1,
    designer: "Designed by AR Shakir",
    offer: "70 % offer only on Cotton Sarees",
    description: "Linear gold plated, red wined sarees only few left",
  },
  {
    image: heroModel2,
    designer: "Exclusive Collection",
    offer: "50% off on Silk Sarees",
    description: "Handcrafted traditional silk sarees with gold embroidery",
  },
];

const testimonials = [
  {
    name: "yaddi men fashion",
    text: "From they fine john he give of rich he. They age and draw mrs like. Improving end distrusts may instantly was household applauded incommode.",
    rating: 5,
    reviews: 156,
  },
  {
    name: "Ananya R.",
    text: "Beautiful collection and great customer service. Fabric quality is absolutely top-notch.",
    rating: 5,
    reviews: 89,
  },
  {
    name: "Deepa K.",
    text: "The fabric quality is premium and the colors are vibrant. Highly recommended!",
    rating: 5,
    reviews: 234,
  },
];

const RIGHT_ICONS = [
  { Icon: Heart,        label: "Wishlist" },
  { Icon: Gift,         label: "Gift" },
  { Icon: ShoppingCart, label: "Cart" },
];

const SOCIALS = ["in", "pi", "fb"];

/* ─────────────────────────────────────────────────────────────────────────────
   STAR RATING
───────────────────────────────────────────────────────────────────────────── */
const Stars = ({ count }: { count: number }) => (
  <span className="text-[#c9a84c]" aria-label={`${count} stars`}>
    {"★".repeat(count)}
  </span>
);

/* ─────────────────────────────────────────────────────────────────────────────
   SLIDE DOTS
───────────────────────────────────────────────────────────────────────────── */
const SlideDots = ({
  total,
  current,
  onPrev,
  onNext,
  onDot,
}: {
  total: number;
  current: number;
  onPrev: () => void;
  onNext: () => void;
  onDot: (i: number) => void;
}) => (
  <div className="flex items-center gap-2">
    <button
      onClick={onPrev}
      aria-label="Previous slide"
      className="p-1.5 text-muted-foreground hover:text-foreground transition-colors touch-manipulation"
    >
      <ChevronLeft size={15} />
    </button>

    {Array.from({ length: total }).map((_, i) => (
      <button
        key={i}
        onClick={() => onDot(i)}
        aria-label={`Go to slide ${i + 1}`}
        className={`h-[5px] rounded-full transition-all duration-300 touch-manipulation ${
          i === current ? "w-5 bg-foreground" : "w-[5px] bg-foreground/30"
        }`}
      />
    ))}

    <button
      onClick={onNext}
      aria-label="Next slide"
      className="p-1.5 text-muted-foreground hover:text-foreground transition-colors touch-manipulation"
    >
      <ChevronRight size={15} />
    </button>
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────────────────────── */
const HeroSection = () => {
  const [currentSlide, setCurrentSlide]             = useState(0);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [slides, setSlides]                         = useState(defaultSlides);
  const [selectedSize, setSelectedSize]             = useState<"medium" | "large">("medium");
  // Touch swipe state
  const [touchStartX, setTouchStartX]               = useState<number | null>(null);

  /* Load admin-overridden slides */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HERO_SLIDES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setSlides(parsed);
      }
    } catch (_) {}
  }, []);

  /* Auto-advance slides */
  useEffect(() => {
    const id = setInterval(() => setCurrentSlide(p => (p + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, [slides.length]);

  /* Auto-advance testimonials */
  useEffect(() => {
    const id = setInterval(() => setCurrentTestimonial(p => (p + 1) % testimonials.length), 4000);
    return () => clearInterval(id);
  }, []);

  const goPrev = useCallback(() => setCurrentSlide(p => (p - 1 + slides.length) % slides.length), [slides.length]);
  const goNext = useCallback(() => setCurrentSlide(p => (p + 1) % slides.length), [slides.length]);

  /* Touch swipe handlers */
  const handleTouchStart = (e: React.TouchEvent) => setTouchStartX(e.touches[0].clientX);
  const handleTouchEnd   = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const delta = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) delta > 0 ? goNext() : goPrev();
    setTouchStartX(null);
  };

  const slide       = slides[currentSlide];
  const testimonial = testimonials[currentTestimonial];

  return (
    <section className="relative bg-background overflow-hidden">

      {/* ═══════════════════════════════════════════════════════════════════
          SHARED FIXED SIDEBARS  (hidden on mobile — keeps layout clean)
      ═══════════════════════════════════════════════════════════════════ */}

      {/* Left label strip */}
      {/* <div className="hidden md:flex flex-col items-center gap-10 fixed left-3 top-1/2 -translate-y-1/2 z-40">
        {["team", "packaging", "manufacturing"].map(lbl => (
          <span
            key={lbl}
            className="font-body text-[9px] tracking-[0.28em] uppercase text-muted-foreground -rotate-90 origin-center whitespace-nowrap"
          >
            {lbl}
          </span>
        ))}
      </div> */}

      {/* Right icon strip */}
      <div className="hidden md:flex flex-col gap-5 fixed right-4 top-1/2 -translate-y-1/2 z-40">
        {RIGHT_ICONS.map(({ Icon, label }) => (
          <button
            key={label}
            aria-label={label}
            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Icon size={18} strokeWidth={1.4} />
          </button>
        ))}
      </div>

      {/* Bottom-left social links */}
      <div className="hidden md:flex flex-col gap-3 fixed left-4 bottom-8 z-40">
        {SOCIALS.map(s => (
          <a
            key={s}
            href="#"
            className="font-body text-[9px] tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
          >
            {s}
          </a>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          DESKTOP  (md+)
          ───────────────────────────────────────────────────────────────
          z-stack:
            0  → vertical watermark
            10 → static "vastradhya" title
            20 → model image (slides)
            30 → offer copy, testimonial
            40 → fixed sidebars
      ═══════════════════════════════════════════════════════════════════ */}
      <div className="hidden md:block">

        {/* Vertical watermark — right edge, letters top→bottom */}
        <div
          aria-hidden
          className="pointer-events-none select-none absolute right-0 top-0 bottom-0 flex items-center z-0 overflow-hidden"
        >
          <span
            className="font-display font-black text-foreground/[0.055]"
            style={{
              writingMode: "vertical-rl",
              fontSize: "clamp(6rem, 13vw, 12rem)",
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            vastra
          </span>
        </div>

        <div
          className="relative container mx-auto px-20"
          style={{ minHeight: "100vh", paddingTop: "4rem" }}
        >
          {/* Designer tag — above the title */}
          <div className="absolute z-30" style={{ top: "5.2rem", left: "5rem" }}>
            <motion.p
              key={`designer-${currentSlide}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-body text-[11px] tracking-[0.3em] uppercase text-muted-foreground"
            >
              {slide.designer}
            </motion.p>
          </div>

          {/* Static brand title — z-10, model floats in front */}
          <div className="relative z-10" style={{ paddingTop: "3rem" }}>
            <h1
              className="font-display font-black tracking-tight leading-[0.88] text-foreground select-none"
              style={{ fontSize: "clamp(4.8rem, 10vw, 9.2rem)" }}
            >
              vastradhya
            </h1>
          </div>

          {/* Model image — absolute, z-20 */}
          <div
            className="absolute z-20 pointer-events-none"
            style={{ top: "4rem", left: "28%", right: "15%", bottom: 0 }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={`model-${currentSlide}`}
                src={slide.image}
                alt="Fashion model"
                className="w-full h-full object-contain object-top"
                style={{ maxHeight: "92vh" }}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.65, type: "spring", bounce: 0.18 }}
              />
            </AnimatePresence>
          </div>

          {/* Left content column — z-30 */}
          <div
            className="relative z-30 flex flex-col gap-7 mt-10"
            style={{ width: "clamp(230px, 27%, 290px)" }}
          >
            <motion.div
              key={`offer-${currentSlide}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <p className="font-body text-[13px] font-semibold leading-snug mb-1.5">
                {slide.offer}
              </p>
              <p className="font-body text-[11px] text-muted-foreground leading-relaxed">
                {slide.description}
              </p>
            </motion.div>

            <div className="flex flex-col gap-2.5">
              <span className="font-body text-[10px] tracking-[0.28em] uppercase text-muted-foreground">
                sizes
              </span>
              <div className="flex gap-7">
                {(["medium", "large"] as const).map(size => (
                  <label key={size} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="size-desktop"
                      checked={selectedSize === size}
                      onChange={() => setSelectedSize(size)}
                      className="accent-foreground w-3.5 h-3.5"
                    />
                    <span className="font-body text-[13px]">{size}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t border-border/40" />

            <Link to="/products" className="btn-hero text-xs text-center w-full">
              VIEW MORE
            </Link>
          </div>

          {/* Testimonial card — bottom-right, z-30 */}
          <div className="absolute z-30" style={{ right: 0, bottom: "3.5rem", width: "256px" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-card shadow-md p-5 rounded-sm"
              >
                <h3 className="font-display text-[15px] font-semibold mb-1">
                  {testimonial.name}
                </h3>
                <div className="flex items-center gap-2 mb-2.5">
                  <Stars count={testimonial.rating} />
                  <span className="font-body text-[11px] text-muted-foreground">
                    {testimonial.reviews} reviews
                  </span>
                </div>
                <p className="font-body text-[11px] text-muted-foreground leading-relaxed">
                  {testimonial.text}
                </p>
                <button className="font-body text-[11px] mt-3 underline underline-offset-4 hover:text-foreground transition-colors">
                  View Gallery
                </button>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slide dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-40">
            <SlideDots
              total={slides.length}
              current={currentSlide}
              onPrev={goPrev}
              onNext={goNext}
              onDot={i => setCurrentSlide(i)}
            />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════
          MOBILE  (< md)
          ───────────────────────────────────────────────────────────────
          Layout:
          ┌────────────────────────────────────┐
          │  designer tag                       │  ← sticky top, z-20
          │  "vastradhya" ghost behind model    │  ← z-5, translucent
          │                                     │
          │       [ MODEL IMAGE ]               │  ← z-10, full-bleed
          │                                     │
          │  offer text                         │  ← z-20
          │  sizes (tappable radio)             │
          │  icon row (wishlist/gift/cart)      │
          │  VIEW MORE button                   │
          ├────────────────────────────────────┤
          │  testimonial card (below fold)      │
          │  slide dots + social links          │
          └────────────────────────────────────┘
      ═══════════════════════════════════════════════════════════════════ */}
      <div
        className="md:hidden flex flex-col"
        style={{ minHeight: "100svh", paddingTop: "4rem" /* navbar height */ }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >

        {/* ── Image + title overlay ──────────────────────────────────────── */}
        <div className="relative flex-shrink-0" style={{ height: "56vw", minHeight: 260, maxHeight: 380 }}>

          {/* Ghost title behind model */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center pointer-events-none z-5 select-none"
          >
            <span
              className="font-display font-black tracking-tight leading-none text-foreground/[0.06]"
              style={{ fontSize: "clamp(2.8rem, 14vw, 5rem)" }}
            >
              vastradhya
            </span>
          </div>

          {/* Model image */}
          <AnimatePresence mode="wait">
            <motion.img
              key={`mob-model-${currentSlide}`}
              src={slide.image}
              alt="Fashion model"
              className="absolute inset-0 w-full h-full object-cover object-top z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            />
          </AnimatePresence>

          {/* Subtle bottom fade so content below reads clearly */}
          <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-background to-transparent z-20 pointer-events-none" />
        </div>

        {/* ── Brand title (always visible below image) ──────────────────── */}
        <div className="px-5 pt-3 pb-0">
          <h2
            className="font-display font-black tracking-tight leading-none text-foreground"
            style={{ fontSize: "clamp(2.6rem, 11vw, 4.2rem)" }}
          >
            vastradhya
          </h2>
        </div>

        {/* ── Designer tag ──────────────────────────────────────────────── */}
        <div className="px-5 mt-1.5">
          <motion.p
            key={`mob-designer-${currentSlide}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-body text-[9px] tracking-[0.3em] uppercase text-muted-foreground"
          >
            {slide.designer}
          </motion.p>
        </div>

        {/* ── Offer & description ───────────────────────────────────────── */}
        <div className="px-5 mt-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={`mob-offer-${currentSlide}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <p className="font-body text-[13px] font-semibold leading-snug mb-1">
                {slide.offer}
              </p>
              <p className="font-body text-[11px] text-muted-foreground leading-relaxed">
                {slide.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Sizes ─────────────────────────────────────────────────────── */}
        <div className="px-5 mt-5 flex flex-col gap-2">
          <span className="font-body text-[10px] tracking-[0.28em] uppercase text-muted-foreground">
            sizes
          </span>
          <div className="flex gap-6">
            {(["medium", "large"] as const).map(size => (
              <label
                key={size}
                className="flex items-center gap-2 cursor-pointer touch-manipulation"
              >
                <input
                  type="radio"
                  name="size-mobile"
                  checked={selectedSize === size}
                  onChange={() => setSelectedSize(size)}
                  className="accent-foreground w-4 h-4"
                />
                <span className="font-body text-sm">{size}</span>
              </label>
            ))}
          </div>
        </div>

        {/* ── Mobile action icons row ────────────────────────────────────── */}
        <div className="px-5 mt-5 flex items-center gap-5">
          {RIGHT_ICONS.map(({ Icon, label }) => (
            <button
              key={label}
              aria-label={label}
              className="
                flex items-center gap-1.5 py-2 px-3
                border border-border rounded-sm
                text-muted-foreground hover:text-foreground
                active:bg-muted transition-colors touch-manipulation
              "
            >
              <Icon size={16} strokeWidth={1.4} />
              <span className="font-body text-[11px]">{label}</span>
            </button>
          ))}
        </div>

        {/* ── Divider ───────────────────────────────────────────────────── */}
        <div className="mx-5 mt-5 border-t border-border/40" />

        {/* ── CTA ───────────────────────────────────────────────────────── */}
        <div className="px-5 mt-5">
          <Link
            to="/products"
            className="btn-hero text-xs text-center block w-full py-3"
          >
            VIEW MORE
          </Link>
        </div>

        {/* ── Testimonial card ──────────────────────────────────────────── */}
        <div className="mx-5 mt-6 bg-card shadow-sm rounded-sm p-4 border border-border/30">
          <AnimatePresence mode="wait">
            <motion.div
              key={`mob-t-${currentTestimonial}`}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="font-display text-[14px] font-semibold mb-1">
                {testimonial.name}
              </h3>
              <div className="flex items-center gap-2 mb-2">
                <Stars count={testimonial.rating} />
                <span className="font-body text-[11px] text-muted-foreground">
                  {testimonial.reviews} reviews
                </span>
              </div>
              <p className="font-body text-[11px] text-muted-foreground leading-relaxed line-clamp-3">
                {testimonial.text}
              </p>
              <button className="font-body text-[11px] mt-2 underline underline-offset-4 hover:text-foreground transition-colors">
                View Gallery
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Bottom row: slide dots + socials ──────────────────────────── */}
        <div className="px-5 mt-5 mb-6 flex items-center justify-between">
          <SlideDots
            total={slides.length}
            current={currentSlide}
            onPrev={goPrev}
            onNext={goNext}
            onDot={i => setCurrentSlide(i)}
          />

          <div className="flex gap-4">
            {SOCIALS.map(s => (
              <a
                key={s}
                href="#"
                className="font-body text-[9px] tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
              >
                {s}
              </a>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};

export default HeroSection;