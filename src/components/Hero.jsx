import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, MapPin, MessageCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { STORE_INFO } from '../data/catalogFallback';

const HERO_SLIDES = [
  {
    id: 'men',
    label: "Men's Edit",
    title: 'Tailored Charcoal & Gold',
    image: '/images/products/charcoal-nehru-jacket.jpg',
    alt: "Aura Styles Men's Collection — Tailored Charcoal & Champagne-Gold Nehru Jacket Set",
    link: '/products?category=Men',
    cta: 'Shop Men',
  },
  {
    id: 'women',
    label: "Women's Edit",
    title: 'Ivory & Champagne Couture',
    image: '/images/hero-editorial.jpg',
    alt: "Aura Styles Women's Collection — Ivory and Champagne Gold Silk Ensemble",
    link: '/products?category=Women',
    cta: 'Shop Women',
  },
];

const Hero = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const current = HERO_SLIDES[activeSlide];

  return (
    <section className="relative bg-[#FAF8F5] border-b border-[#E8E1D3] overflow-hidden">
      {/* Subtle warm radial glow */}
      <div
        className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-25 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #DFC484 0%, transparent 70%)' }}
      />

      <div className="container mx-auto px-4 py-14 md:py-24 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:w-1/2 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 border border-[#B89146]/50 bg-white/80 px-4 py-1.5 mb-7 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8C6A2B]">
              <Sparkles className="w-3.5 h-3.5 text-[#B89146]" />
              <span>Atelier Collection 2026</span>
            </div>

            <h1 className="font-editorial text-5xl sm:text-6xl xl:text-7xl font-semibold text-[#191614] leading-[0.95] tracking-tight mb-6">
              Fashion. <br />
              <span className="italic font-normal text-[#B89146]">Grace.</span> <br />
              Elegance.
            </h1>

            <p className="text-sm sm:text-base text-[#5C534A] mb-9 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Welcome to <strong className="text-[#191614] font-semibold">Aura Styles</strong> — a curated
              clothing boutique offering timeless handloom silks, bespoke ethnic ensembles, and tailored
              contemporary silhouettes crafted with understated luxury.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-10">
              <Link
                to="/products"
                className="bg-[#191614] text-[#FAF8F5] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#B89146] hover:text-white transition-all inline-flex items-center justify-center gap-3 group"
              >
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              </Link>
              <a
                href={STORE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="border border-[#B89146] bg-white text-[#191614] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#191614] hover:text-[#DFC484] hover:border-[#191614] transition-all inline-flex items-center justify-center gap-2.5"
              >
                <MessageCircle className="w-4 h-4 text-[#B89146]" />
                <span>WhatsApp Stylist</span>
              </a>
            </div>

            <div className="pt-6 border-t border-[#E8E1D3] flex flex-wrap items-center justify-center lg:justify-start gap-6 text-[11px] uppercase tracking-[0.16em] text-[#786F66]">
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#B89146]" />
                {STORE_INFO.location}
              </span>
              <span className="hidden sm:inline text-[#D6CCB8]">•</span>
              <span>WhatsApp: {STORE_INFO.whatsapp}</span>
            </div>
          </motion.div>

          {/* Right Editorial Carousel (Men & Women) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="lg:w-1/2 w-full max-w-lg lg:max-w-none relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="relative p-3 bg-white border border-[#DFD5C5] shadow-[0_24px_60px_-20px_rgba(25,22,20,0.14)]">
              <div className="relative aspect-[3/4] overflow-hidden bg-[#EDE6DA]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.45, ease: 'easeInOut' }}
                    className="w-full h-full relative"
                  >
                    <Link to={current.link} className="block w-full h-full group">
                      <img
                        src={current.image}
                        alt={current.alt}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                      />
                    </Link>

                    {/* Top-left Slide Pill */}
                    {/* <div className="absolute top-4 left-4 bg-[#191614]/85 backdrop-blur-sm border border-[#B89146]/60 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#DFC484]">
                      0{activeSlide + 1} / {current.label}
                    </div> */}
                  </motion.div>
                </AnimatePresence>

                {/* Prev / Next Controls */}
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous lookbook slide"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 hover:bg-[#191614] text-[#191614] hover:text-[#DFC484] border border-[#DFD5C5] flex items-center justify-center transition-colors shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next lookbook slide"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/90 hover:bg-[#191614] text-[#191614] hover:text-[#DFC484] border border-[#DFD5C5] flex items-center justify-center transition-colors shadow-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Quick Switch Tabs Overlay */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-[#191614]/80 backdrop-blur-sm px-2.5 py-1.5 border border-[#B89146]/40">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${activeSlide === idx
                          ? 'bg-[#B89146] text-[#191614]'
                          : 'text-[#FAF8F5] hover:text-[#DFC484]'
                        }`}
                    >
                      {slide.id === 'men' ? 'Men' : 'Women'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Frame Footer */}
              <div className="pt-3 pb-1 px-2 flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.2em] text-[#786F66]">
                <span className="truncate">{current.title}</span>
                <Link
                  to={current.link}
                  className="text-[#8C6A2B] hover:text-[#191614] font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <span>{current.cta}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
