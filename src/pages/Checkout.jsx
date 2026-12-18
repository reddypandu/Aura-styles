import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';
import { STORE_INFO } from '../data/catalogFallback';
import { toast } from 'react-hot-toast';
import {
  CreditCard,
  MapPin,
  Phone,
  User,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  Truck,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderMethod, setPlacedOrderMethod] = useState('Cash on Delivery');
  const [placedOrderWhatsappUrl, setPlacedOrderWhatsappUrl] = useState(STORE_INFO.whatsappUrl);
  const [razorpayUnavailableMsg, setRazorpayUnavailableMsg] = useState(false);

  const hasRazorpayKey = Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID);
  const [paymentMethod, setPaymentMethod] = useState(hasRazorpayKey ? 'razorpay' : 'cod');

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    city: '',
    zip: '',
  });

  const shippingCost = cartTotal >= 2999 || cartTotal === 0 ? 0 : 149;
  const grandTotal = cartTotal + shippingCost;

  const whatsappCheckoutUrl = `${STORE_INFO.whatsappUrl}?text=${encodeURIComponent(
    `Hello Aura Styles! I would like to place an order:\n\nItems:\n${cartItems
      .map(
        (item) =>
          `• ${item.name} (Size: ${item.size || 'M'}) × ${item.quantity} — ₹${(
            Number(item.price) * item.quantity
          ).toLocaleString()}`
      )
      .join('\n')}\n\nTotal: ₹${grandTotal.toLocaleString()}\n\nCustomer: ${
      formData.name || 'Guest'
    }\nPhone: ${formData.phone || '-'}\nAddress: ${formData.address || '-'}, ${
      formData.city || '-'
    } ${formData.zip || ''}`
  )}`;

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const saveOrderToSupabase = async ({ status, method, transactionId }) => {
    if (!isSupabaseConfigured || !user) return;

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          user_id: user.id,
          total: grandTotal,
          status,
          shipping_address: `${formData.name}, ${formData.address}, ${formData.city}, ${formData.zip}. Contact: ${formData.phone}`,
          payment_method: method,
          transaction_id: transactionId,
        },
      ])
      .select()
      .single();

    if (orderError) throw orderError;

    const uuidItems = cartItems.filter((item) => UUID_REGEX.test(item.id));
    if (uuidItems.length > 0) {
      const orderItems = uuidItems.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        quantity: item.quantity,
        price: item.price,
        size: item.size || 'M',
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to place your order');
      navigate('/login');
      return;
    }

    if (paymentMethod === 'razorpay' && !hasRazorpayKey) {
      setRazorpayUnavailableMsg(true);
      toast.error('Online payment is not available right now. Please order via WhatsApp.');
      window.open(whatsappCheckoutUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setLoading(true);

    if (paymentMethod === 'cod' || paymentMethod === 'whatsapp_upi') {
      const label =
        paymentMethod === 'cod' ? 'Cash on Delivery' : 'Order via WhatsApp / UPI';
      try {
        await saveOrderToSupabase({
          status: paymentMethod === 'cod' ? 'confirmed' : 'pending_whatsapp',
          method: label,
          transactionId: `AURA-${Date.now().toString().slice(-6)}`,
        });

        setPlacedOrderMethod(label);
        setPlacedOrderWhatsappUrl(whatsappCheckoutUrl);
        clearCart();
        setOrderPlaced(true);
        toast.success('Order placed with Aura Styles');
        if (paymentMethod === 'whatsapp_upi') {
          window.open(whatsappCheckoutUrl, '_blank', 'noopener,noreferrer');
        }
      } catch (error) {
        console.error('Order saving error:', error);
        toast.error(error?.message || 'Could not save order. Please check Supabase setup.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Razorpay Online Payment (when VITE_RAZORPAY_KEY_ID is configured)
    const res = await loadRazorpay();
    if (!res) {
      toast.error('Unable to load Razorpay gateway');
      setLoading(false);
      return;
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: grandTotal * 100,
      currency: 'INR',
      name: STORE_INFO.name,
      description: STORE_INFO.tagline,
      handler: async function (response) {
        try {
          await saveOrderToSupabase({
            status: 'paid',
            method: 'Razorpay',
            transactionId: response.razorpay_payment_id,
          });

          setPlacedOrderMethod('Online Payment (Razorpay)');
          setPlacedOrderWhatsappUrl(whatsappCheckoutUrl);
          toast.success('Payment successful! Order confirmed.');
          clearCart();
          setOrderPlaced(true);
        } catch (error) {
          console.error('Order saving error:', error);
          toast.error('Payment succeeded, but saving order failed.');
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        name: formData.name,
        email: user.email,
        contact: formData.phone,
      },
      theme: {
        color: '#191614',
      },
      modal: {
        ondismiss: function () {
          setLoading(false);
        },
      },
    };

    const paymentObject = new window.Razorpay(options);
    paymentObject.open();
  };

  if (orderPlaced) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-xl">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-8 bg-white border border-[#B89146]">
          <CheckCircle2 className="w-10 h-10 text-[#B89146]" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8C6A2B] mb-2">
          Aura Styles • {placedOrderMethod}
        </p>
        <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614] mb-4">
          Thank You for Your Order
        </h2>
        <p className="text-[#6A6056] mb-10 text-sm leading-relaxed">
          Your order has been registered with our boutique in {STORE_INFO.location}. You can track
          its status in your account or message us on WhatsApp ({STORE_INFO.whatsapp}).
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-[#191614] text-[#FAF8F5] px-8 py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] transition-colors"
          >
            View My Orders
          </button>
          <a
            href={placedOrderWhatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="border border-[#B89146] bg-white text-[#191614] px-8 py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#FAF8F5] inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-[#B89146]" />
            <span>Confirm on WhatsApp</span>
          </a>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <button
        onClick={() => navigate('/cart')}
        className="flex items-center text-[#786F66] hover:text-[#191614] mb-8 font-semibold uppercase text-xs tracking-[0.2em] transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        <span>Return to Bag</span>
      </button>

      <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614] mb-12">
        Boutique Checkout
      </h1>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Checkout Form */}
        <div className="lg:w-2/3">
          <div className="bg-white p-8 sm:p-10 border border-[#E8E1D3]">
            <h3 className="font-editorial text-2xl font-semibold text-[#191614] mb-8 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#B89146]" />
              <span>Delivery Details</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A] mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="Your full name"
                      className="w-full pl-11 pr-4 py-3.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs"
                      value={formData.name}
                      onChange={handleChange}
                    />
                    <User className="absolute left-3.5 top-3.5 text-[#8C6A2B] w-4 h-4" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A] mb-2">
                    Phone / WhatsApp Number
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      name="phone"
                      required
                      placeholder="+91 98765 43210"
                      className="w-full pl-11 pr-4 py-3.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                    <Phone className="absolute left-3.5 top-3.5 text-[#8C6A2B] w-4 h-4" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A] mb-2">
                  Delivery Address
                </label>
                <textarea
                  name="address"
                  required
                  rows="3"
                  placeholder="House/Building, Street, Landmark"
                  className="w-full px-4 py-3.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs"
                  value={formData.address}
                  onChange={handleChange}
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A] mb-2">
                    City / Town
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    placeholder="e.g. Mendipathar / Guwahati"
                    className="w-full px-4 py-3.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A] mb-2">
                    PIN Code
                  </label>
                  <input
                    type="text"
                    name="zip"
                    required
                    placeholder="794112"
                    className="w-full px-4 py-3.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs"
                    value={formData.zip}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="pt-8 border-t border-[#E8E1D3]">
                <h3 className="font-editorial text-2xl font-semibold text-[#191614] mb-6 flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-[#B89146]" />
                  <span>Payment Method</span>
                </h3>

                <div className="space-y-3">
                  <label
                    className={`flex items-center justify-between p-5 border cursor-pointer transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-[#B89146] bg-[#FAF8F5]'
                        : 'border-[#E8E1D3] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => {
                          setPaymentMethod('cod');
                          setRazorpayUnavailableMsg(false);
                        }}
                        className="accent-[#B89146]"
                      />
                      <div>
                        <p className="font-semibold text-xs uppercase tracking-[0.15em] text-[#191614]">
                          Cash on Delivery
                        </p>
                        <p className="text-xs text-[#786F66] mt-0.5">
                          Pay in cash or UPI upon delivery
                        </p>
                      </div>
                    </div>
                    <Truck className="w-5 h-5 text-[#B89146]" />
                  </label>

                  <label
                    className={`flex items-center justify-between p-5 border cursor-pointer transition-colors ${
                      paymentMethod === 'whatsapp_upi'
                        ? 'border-[#B89146] bg-[#FAF8F5]'
                        : 'border-[#E8E1D3] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'whatsapp_upi'}
                        onChange={() => {
                          setPaymentMethod('whatsapp_upi');
                          setRazorpayUnavailableMsg(false);
                        }}
                        className="accent-[#B89146]"
                      />
                      <div>
                        <p className="font-semibold text-xs uppercase tracking-[0.15em] text-[#191614]">
                          Order via WhatsApp / UPI
                        </p>
                        <p className="text-xs text-[#786F66] mt-0.5">
                          Complete GPay / PhonePe / Paytm directly with {STORE_INFO.whatsapp}
                        </p>
                      </div>
                    </div>
                    <MessageCircle className="w-5 h-5 text-[#B89146]" />
                  </label>

                  <label
                    className={`flex items-center justify-between p-5 border cursor-pointer transition-colors ${
                      paymentMethod === 'razorpay'
                        ? 'border-[#B89146] bg-[#FAF8F5]'
                        : 'border-[#E8E1D3] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'razorpay'}
                        onChange={() => {
                          setPaymentMethod('razorpay');
                          if (!hasRazorpayKey) setRazorpayUnavailableMsg(true);
                        }}
                        className="accent-[#B89146]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-xs uppercase tracking-[0.15em] text-[#191614]">
                            Online Payment (Razorpay)
                          </p>
                          {!hasRazorpayKey && (
                            <span className="text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 bg-[#EDE6DA] text-[#8C6A2B]">
                              Unavailable Right Now
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#786F66] mt-0.5">
                          {hasRazorpayKey
                            ? 'UPI / Cards / Netbanking'
                            : 'This feature is not available right now — order via WhatsApp instead'}
                        </p>
                      </div>
                    </div>
                    <CreditCard className="w-5 h-5 text-[#B89146]" />
                  </label>
                </div>

                {(razorpayUnavailableMsg || (paymentMethod === 'razorpay' && !hasRazorpayKey)) && (
                  <div className="mt-4 p-5 bg-[#FAF8F5] border border-[#B89146] space-y-3">
                    <div className="flex items-start gap-2.5 text-xs text-[#191614]">
                      <AlertCircle className="w-4 h-4 text-[#B89146] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          Online Payment (Razorpay) is not available right now.
                        </p>
                        <p className="text-[#5C534A] mt-1">
                          Please order directly via WhatsApp with our Mendipathar boutique, or choose
                          Cash on Delivery above.
                        </p>
                      </div>
                    </div>
                    <a
                      href={whatsappCheckoutUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-[#191614] text-[#DFC484] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#B89146] hover:text-white transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Order via WhatsApp (₹{grandTotal.toLocaleString()})</span>
                    </a>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#191614] text-[#FAF8F5] py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] transition-all disabled:bg-[#EDE6DA] disabled:text-[#A99F94] disabled:cursor-not-allowed flex items-center justify-center gap-3 mt-4"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirming Order...</span>
                  </>
                ) : paymentMethod === 'razorpay' && !hasRazorpayKey ? (
                  <span>Pay ₹{grandTotal.toLocaleString()} (Redirects to WhatsApp)</span>
                ) : (
                  <span>
                    {paymentMethod === 'razorpay' ? 'Pay' : 'Place Order'} • ₹
                    {grandTotal.toLocaleString()}
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Bag Summary */}
        <div className="lg:w-1/3">
          <div className="bg-white p-8 border border-[#E8E1D3] sticky top-28">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8C6A2B] mb-6">
              Items in Your Bag
            </h3>
            <div className="space-y-4 mb-6">
              {cartItems.map((item) => {
                const itemKey = item.cartKey || `${item.id}__${item.size || 'M'}`;
                return (
                  <div key={itemKey} className="flex justify-between items-start gap-4 text-xs">
                    <div className="text-[#5C534A]">
                      <p className="font-medium text-[#191614]">{item.name}</p>
                      <p className="text-[11px] text-[#786F66]">
                        Size {item.size || 'M'} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-[#191614] whitespace-nowrap">
                      ₹{(Number(item.price) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#E8E1D3] pt-4 space-y-2 text-xs text-[#6A6056]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Complimentary' : `₹${shippingCost}`}</span>
              </div>
            </div>

            <div className="border-t border-[#E8E1D3] mt-4 pt-5 flex justify-between items-baseline">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#191614]">
                Total
              </span>
              <span className="font-editorial text-3xl font-semibold text-[#191614]">
                ₹{grandTotal.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
