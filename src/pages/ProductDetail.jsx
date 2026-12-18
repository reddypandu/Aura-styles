import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';
import { useCart } from '../context/CartContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { FALLBACK_PRODUCTS, STORE_INFO } from '../data/catalogFallback';
import {
  ArrowLeft,
  Sparkles,
  Truck,
  RefreshCcw,
  Minus,
  Plus,
  ShoppingBag,
  MessageCircle,
  Ruler,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('M');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);

      const fallbackMatch = FALLBACK_PRODUCTS.find((item) => item.id === id);
      if (!isSupabaseConfigured || fallbackMatch) {
        const found = fallbackMatch || null;
        setProduct(found);
        if (found?.sizes?.length) setSelectedSize(found.sizes[0]);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.from('products').select('*').eq('id', id).single();

      if (error) {
        console.error('Error fetching product:', error);
        setProduct(null);
      } else {
        setProduct(data);
        if (Array.isArray(data?.sizes) && data.sizes.length > 0) {
          setSelectedSize(data.sizes[0]);
        } else if (data?.category === 'Accessories') {
          setSelectedSize('Free Size');
        } else {
          setSelectedSize('M');
        }
      }
      setLoading(false);
    };

    fetchProduct();
  }, [id]);

  if (loading) return <LoadingSpinner fullPage />;

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="font-editorial text-4xl font-semibold text-[#191614] mb-4">
          Piece Not Found
        </h2>
        <Link
          to="/products"
          className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8C6A2B] hover:text-[#191614]"
        >
          Return to Collection
        </Link>
      </div>
    );
  }

  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : product.category === 'Accessories'
      ? ['Free Size']
      : ['S', 'M', 'L', 'XL'];

  const handleAddToCart = () => {
    addToCart(product, selectedSize, quantity);
    toast.success(`${quantity} × ${product.name} (${selectedSize}) added to bag`);
  };

  const whatsappInquiry = `${STORE_INFO.whatsappUrl}?text=${encodeURIComponent(
    `Hello Aura Styles! I would like to inquire about "${product.name}" in size ${selectedSize} (₹${Number(
      product.price
    ).toLocaleString()}).`
  )}`;

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <Link
        to="/products"
        className="inline-flex items-center text-[#786F66] hover:text-[#191614] mb-10 transition-colors group text-xs font-semibold uppercase tracking-[0.2em]"
      >
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        <span>Back to Collection</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        {/* Garment Gallery */}
        <div className="bg-white p-4 border border-[#E8E1D3] shadow-[0_20px_50px_-24px_rgba(25,22,20,0.16)]">
          <div className="aspect-[3/4] overflow-hidden bg-[#F5F1EA]">
            <img
              src={product.image_url || '/images/hero-editorial.jpg'}
              alt={product.name}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>

        {/* Garment Details */}
        <div className="space-y-8">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="bg-[#191614] text-[#DFC484] text-[10px] font-semibold px-3.5 py-1 uppercase tracking-[0.2em]">
                {product.category}
              </span>
              {product.fabric && (
                <span className="border border-[#DFD5C5] bg-white text-[#8C6A2B] text-[10px] font-semibold px-3.5 py-1 uppercase tracking-[0.18em]">
                  {product.fabric}
                </span>
              )}
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614] leading-tight mb-4">
              {product.name}
            </h1>

            <p className="text-2xl font-semibold text-[#191614] mb-6">
              ₹{Number(product.price).toLocaleString()}
              <span className="text-xs font-normal text-[#786F66] ml-2">Inclusive of all taxes</span>
            </p>

            <p className="text-sm text-[#5C534A] leading-relaxed border-t border-[#E8E1D3] pt-6">
              {product.description}
            </p>
          </div>

          {/* Size Picker */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#191614]">
                Select Size: <span className="text-[#8C6A2B]">{selectedSize}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide((prev) => !prev)}
                className="text-[11px] font-medium text-[#8C6A2B] hover:text-[#191614] inline-flex items-center gap-1.5 underline underline-offset-4"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size Guide</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-[52px] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border transition-all ${
                    selectedSize === size
                      ? 'bg-[#191614] text-[#DFC484] border-[#191614]'
                      : 'bg-white text-[#191614] border-[#DFD5C5] hover:border-[#B89146]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            {showSizeGuide && (
              <div className="bg-white border border-[#E8E1D3] p-4 text-xs text-[#5C534A] space-y-2">
                <p className="font-semibold text-[#191614] uppercase tracking-wider text-[10px]">
                  Standard Boutique Fit Guide (Inches)
                </p>
                <div className="grid grid-cols-4 gap-2 text-[11px] pt-1">
                  <span className="font-semibold">Size</span>
                  <span className="font-semibold">Chest/Bust</span>
                  <span className="font-semibold">Waist</span>
                  <span className="font-semibold">Hip</span>
                  <span>S</span><span>36&quot;</span><span>30&quot;</span><span>38&quot;</span>
                  <span>M</span><span>38&quot;</span><span>32&quot;</span><span>40&quot;</span>
                  <span>L</span><span>40&quot;</span><span>34&quot;</span><span>42&quot;</span>
                  <span>XL</span><span>42&quot;</span><span>36&quot;</span><span>44&quot;</span>
                </div>
              </div>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="flex items-center justify-between border border-[#DFD5C5] bg-white px-2">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 text-[#191614] hover:text-[#B89146]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-6 font-semibold text-sm text-[#191614]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 text-[#191614] hover:text-[#B89146]"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-grow bg-[#191614] text-[#FAF8F5] py-4 px-8 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] hover:text-white transition-all disabled:bg-[#EDE6DA] disabled:text-[#A99F94] disabled:cursor-not-allowed inline-flex items-center justify-center gap-2.5"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.stock === 0 ? 'Sold Out' : 'Add to Bag'}</span>
              </button>
            </div>

            <a
              href={whatsappInquiry}
              target="_blank"
              rel="noreferrer"
              className="w-full border border-[#B89146] bg-white text-[#191614] py-3.5 px-6 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#FAF8F5] transition-all inline-flex items-center justify-center gap-2.5"
            >
              <MessageCircle className="w-4 h-4 text-[#B89146]" />
              <span>Ask Stylist / Order on WhatsApp ({STORE_INFO.whatsapp})</span>
            </a>
          </div>

          {/* Boutique Promises */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#E8E1D3] bg-white">
            <div className="flex flex-col items-center p-5 border-b sm:border-b-0 sm:border-r border-[#E8E1D3] text-center">
              <Sparkles className="w-5 h-5 text-[#B89146] mb-2" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#191614]">
                Curated Quality
              </p>
            </div>
            <div className="flex flex-col items-center p-5 border-b sm:border-b-0 sm:border-r border-[#E8E1D3] text-center">
              <Truck className="w-5 h-5 text-[#B89146] mb-2" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#191614]">
                Free Shipping ₹2,999+
              </p>
            </div>
            <div className="flex flex-col items-center p-5 text-center">
              <RefreshCcw className="w-5 h-5 text-[#B89146] mb-2" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#191614]">
                7-Day Exchange
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
