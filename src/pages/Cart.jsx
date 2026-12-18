import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { STORE_INFO } from '../data/catalogFallback';
import { toast } from 'react-hot-toast';
import {
  Trash2,
  ShoppingBag,
  Plus,
  Minus,
  ArrowRight,
  ChevronRight,
  MessageCircle,
  AlertCircle,
  X,
} from 'lucide-react';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  const navigate = useNavigate();
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);

  const hasRazorpayKey = Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID);
  const shippingCost = cartTotal >= 2999 || cartTotal === 0 ? 0 : 149;
  const grandTotal = cartTotal + shippingCost;

  const whatsappBagUrl = `${STORE_INFO.whatsappUrl}?text=${encodeURIComponent(
    `Hello Aura Styles! I would like to place an order:\n${cartItems
      .map(
        (item) =>
          `• ${item.name} (Size: ${item.size || 'M'}) × ${item.quantity} — ₹${(
            Number(item.price) * item.quantity
          ).toLocaleString()}`
      )
      .join('\n')}\nShipping: ${
      shippingCost === 0 ? 'Complimentary' : `₹${shippingCost}`
    }\nTotal Amount: ₹${grandTotal.toLocaleString()}`
  )}`;

  const handleProceedClick = () => {
    if (hasRazorpayKey) {
      navigate('/checkout');
      return;
    }

    toast('Online payment is not available right now. Redirecting to WhatsApp...', {
      icon: '💬',
    });
    setShowWhatsappModal(true);
    window.open(whatsappBagUrl, '_blank', 'noopener,noreferrer');
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-28 text-center">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 bg-white border border-[#E8E1D3]">
          <ShoppingBag className="w-8 h-8 text-[#B89146]" />
        </div>
        <h2 className="font-editorial text-4xl font-semibold text-[#191614] mb-4">
          Your Shopping Bag is Empty
        </h2>
        <p className="text-[#786F66] mb-10 max-w-md mx-auto text-sm leading-relaxed">
          Explore our curated collection of handloom silks, contemporary co-ords, and festive ensembles.
        </p>
        <Link
          to="/products"
          className="bg-[#191614] text-[#FAF8F5] px-10 py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] transition-all inline-flex items-center gap-3"
        >
          <span>Explore Collection</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <nav className="flex items-center space-x-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#786F66] mb-8">
        <Link to="/" className="hover:text-[#191614]">
          Aura Styles
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-[#B89146]" />
        <span className="text-[#191614] font-semibold">Shopping Bag</span>
      </nav>

      <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614] mb-12">
        Your Shopping Bag
      </h1>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Bag Items */}
        <div className="lg:w-2/3 space-y-5">
          {cartItems.map((item) => {
            const itemKey = item.cartKey || `${item.id}__${item.size || 'M'}`;
            return (
              <div
                key={itemKey}
                className="bg-white p-6 border border-[#E8E1D3] flex flex-col sm:flex-row items-center gap-6 hover:border-[#B89146] transition-colors"
              >
                <Link
                  to={`/product/${item.id}`}
                  className="w-28 h-36 bg-[#F5F1EA] border border-[#E8E1D3] overflow-hidden shrink-0"
                >
                  <img
                    src={item.image_url || '/images/hero-editorial.jpg'}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-grow text-center sm:text-left space-y-1.5">
                  <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-[0.2em]">
                    {item.category} {item.size ? `• Size ${item.size}` : ''}
                  </p>
                  <Link to={`/product/${item.id}`} className="hover:text-[#B89146]">
                    <h3 className="font-editorial text-2xl font-semibold text-[#191614]">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-sm font-semibold text-[#191614]">
                    ₹{Number(item.price).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-5">
                  <div className="flex items-center border border-[#DFD5C5] bg-[#FAF8F5]">
                    <button
                      onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                      className="p-2.5 text-[#191614] hover:text-[#B89146]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 font-semibold text-sm text-[#191614]">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                      className="p-2.5 text-[#191614] hover:text-[#B89146]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(itemKey)}
                    className="p-2.5 text-[#8A8177] hover:text-red-600 transition-colors"
                    title="Remove Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:w-1/3">
          <div className="bg-[#191614] p-8 text-[#FAF8F5] border border-[#B89146]/40 sticky top-28">
            <h3 className="font-editorial text-3xl font-semibold mb-8 text-[#DFC484]">
              Order Summary
            </h3>

            <div className="space-y-4 mb-8 text-xs">
              <div className="flex justify-between text-[#C8BFB2]">
                <span>Subtotal</span>
                <span className="text-white font-semibold">₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#C8BFB2]">
                <span>Boutique Shipping</span>
                <span className="text-[#DFC484] font-semibold">
                  {shippingCost === 0 ? 'Complimentary' : `₹${shippingCost}`}
                </span>
              </div>
              {shippingCost > 0 && (
                <p className="text-[11px] text-[#8A8177]">
                  Add ₹{(2999 - cartTotal).toLocaleString()} more for complimentary shipping.
                </p>
              )}
            </div>

            <div className="border-t border-[#2E2924] pt-6 mb-6">
              <div className="flex justify-between items-baseline">
                <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B8AFA3]">
                  Total
                </span>
                <span className="font-editorial text-3xl font-semibold text-[#DFC484]">
                  ₹{grandTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {!hasRazorpayKey && (
              <div className="mb-5 p-3.5 bg-[#24201D] border border-[#B89146]/40 flex items-start gap-2.5 text-[11px] text-[#C8BFB2] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-[#DFC484] shrink-0 mt-0.5" />
                <span>
                  Online card/Razorpay payment is unavailable right now. Click below to order directly via WhatsApp.
                </span>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={handleProceedClick}
                className="w-full bg-[#B89146] text-[#191614] py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#DFC484] transition-all flex items-center justify-center gap-3"
              >
                <span>{hasRazorpayKey ? 'Proceed to Checkout' : 'Proceed via WhatsApp'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full border border-[#B89146]/60 text-[#DFC484] py-3.5 font-semibold uppercase text-[11px] tracking-[0.18em] hover:bg-[#24201D] transition-all flex items-center justify-center gap-2.5"
              >
                <span>Checkout / Cash on Delivery</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Redirection Notice Modal */}
      {showWhatsappModal && (
        <div className="fixed inset-0 bg-[#191614]/70 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white border border-[#B89146] max-w-md w-full p-8 relative shadow-2xl">
            <button
              onClick={() => setShowWhatsappModal(false)}
              className="absolute top-4 right-4 text-[#786F66] hover:text-[#191614]"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8C6A2B] mb-2">
              Payment Notice
            </p>
            <h3 className="font-editorial text-3xl font-semibold text-[#191614] mb-3">
              Order via WhatsApp
            </h3>
            <p className="text-xs text-[#5C534A] leading-relaxed mb-6">
              Online payment (Razorpay) is not available right now. Please complete your order via
              WhatsApp with our Mendipathar studio ({STORE_INFO.whatsapp}) — your bag items and
              total (₹{grandTotal.toLocaleString()}) are pre-filled!
            </p>

            <div className="space-y-3">
              <a
                href={whatsappBagUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-[#191614] text-[#DFC484] py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] hover:text-white transition-all flex items-center justify-center gap-2.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open WhatsApp Order</span>
              </a>
              <button
                onClick={() => {
                  setShowWhatsappModal(false);
                  navigate('/checkout');
                }}
                className="w-full border border-[#DFD5C5] text-[#191614] py-3.5 font-semibold uppercase text-[11px] tracking-[0.18em] hover:border-[#B89146] transition-all"
              >
                Or Continue to Cash on Delivery
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
