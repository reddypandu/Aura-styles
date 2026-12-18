import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, MessageCircle, Scissors, MapPin } from 'lucide-react';
import InstagramIcon from '../components/InstagramIcon';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';
import { FALLBACK_PRODUCTS, STORE_INFO } from '../data/catalogFallback';

const CATEGORY_CARDS = [
  {
    name: 'Women',
    subtitle: 'Tailored Co-ords & Contemporary Grace',
    image: '/images/products/ivory-linen-coord.jpg',
  },
  {
    name: 'Ethnic',
    subtitle: 'Zari Anarkalis & Heritage Muga Silks',
    image: '/images/products/muga-silk-saree.jpg',
  },
  {
    name: 'Men',
    subtitle: 'Festive Nehru Jackets & Fine Linen',
    image: '/images/products/charcoal-nehru-jacket.jpg',
  },
  // {
  //   name: 'Accessories',
  //   subtitle: 'Signature Totes & Finishing Touches',
  //   image: '/images/products/signature-tote.jpg',
  // },
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      setLoading(true);
      if (!isSupabaseConfigured) {
        setFeaturedProducts(FALLBACK_PRODUCTS.slice(0, 4));
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(4);

      if (error || !data || data.length === 0) {
        setFeaturedProducts(FALLBACK_PRODUCTS.slice(0, 4));
      } else {
        setFeaturedProducts(data);
      }
      setLoading(false);
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <div className="bg-[#FAF8F5]">
      <Hero />

      {/* Curated Collections */}
      <section className="container mx-auto px-4 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8C6A2B] mb-2">
              Curated Wardrobe
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
              Shop by Collection
            </h2>
          </div>
          <Link
            to="/products"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-[#191614] hover:text-[#B89146] inline-flex items-center gap-2 group"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group relative bg-white border border-[#E8E1D3] hover:border-[#B89146] overflow-hidden transition-all"
            >
              <div className="aspect-[3/4] overflow-hidden bg-[#F5F1EA]">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-5 bg-white border-t border-[#E8E1D3]">
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-2xl font-semibold text-[#191614] group-hover:text-[#B89146]">
                    {cat.name}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-[#B89146] group-hover:translate-x-1 transition-transform" />
                </div>
                <p className="text-xs text-[#786F66] mt-1">{cat.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Arrivals */}
      <section className="bg-white py-20 border-y border-[#E8E1D3]">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8C6A2B] mb-2">
                Handpicked Pieces
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
                Signature Arrivals
              </h2>
            </div>
            <Link
              to="/products"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-[#191614] hover:text-[#B89146] inline-flex items-center gap-2 group"
            >
              <span>Shop All Pieces</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Atelier Values */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#E8E1D3] p-8">
            <Sparkles className="w-6 h-6 text-[#B89146] mb-4" />
            <h3 className="font-editorial text-2xl font-semibold text-[#191614] mb-2">
              Finest Handpicked Fabrics
            </h3>
            <p className="text-xs text-[#6A6056] leading-relaxed">
              From breathable European flax linen to luminous Chanderi and Muga-inspired weaves, every
              garment is chosen for comfort and lasting beauty.
            </p>
          </div>
          <div className="bg-white border border-[#E8E1D3] p-8">
            <Scissors className="w-6 h-6 text-[#B89146] mb-4" />
            <h3 className="font-editorial text-2xl font-semibold text-[#191614] mb-2">
              Graceful Tailoring
            </h3>
            <p className="text-xs text-[#6A6056] leading-relaxed">
              Thoughtful silhouettes crafted to flatter across sizes, with refined finishing touches and
              personal fit assistance on WhatsApp.
            </p>
          </div>
          <div className="bg-white border border-[#E8E1D3] p-8">
            <ShieldCheck className="w-6 h-6 text-[#B89146] mb-4" />
            <h3 className="font-editorial text-2xl font-semibold text-[#191614] mb-2">
              Boutique Concierge
            </h3>
            <p className="text-xs text-[#6A6056] leading-relaxed">
              Dedicated customer support from our Mendipathar studio with cash on delivery, UPI, and
              seamless exchange support.
            </p>
          </div>
        </div>
      </section>

      {/* Boutique Visit & WhatsApp Concierge Banner */}
      <section className="container mx-auto px-4 pb-20">
        <div className="bg-[#191614] text-[#FAF8F5] border border-[#B89146]/40 p-10 md:p-16">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#DFC484]">
              {STORE_INFO.tagline}
            </p>
            <h2 className="font-editorial text-4xl md:text-5xl font-semibold leading-tight">
              Personal Styling &amp; Custom Orders
            </h2>
            <p className="text-sm text-[#C8BFB2] max-w-xl mx-auto leading-relaxed">
              Looking for sizing advice, festive pairings, or custom boutique requests? Connect directly
              with our studio in {STORE_INFO.location}.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <a
                href={STORE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="bg-[#B89146] text-[#191614] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#DFC484] transition-colors inline-flex items-center gap-2.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp {STORE_INFO.whatsapp}</span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="border border-[#B89146]/60 text-[#DFC484] px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#B89146] hover:text-[#191614] transition-colors inline-flex items-center gap-2.5"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>{STORE_INFO.instagramHandle}</span>
              </a>
            </div>
            <p className="text-[11px] text-[#8A8177] uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 pt-2">
              <MapPin className="w-3.5 h-3.5 text-[#B89146]" />
              <span>{STORE_INFO.location}</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
