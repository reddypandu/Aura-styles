import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, Menu, X, MessageCircle, Bell } from 'lucide-react';
import InstagramIcon from './InstagramIcon';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';
import { toast } from 'react-hot-toast';
import BrandLogo from './BrandLogo';
import { STORE_INFO, STORE_CATEGORIES } from '../data/catalogFallback';

const Navbar = () => {
  const { user } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Admin notification state
  const [isAdmin, setIsAdmin] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  useEffect(() => {
    let channel;
    let pollInterval;

    const loadAdminAndNotifications = async () => {
      if (!user || !isSupabaseConfigured) {
        setIsAdmin(false);
        setNotifications([]);
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profile?.role !== 'admin') {
        setIsAdmin(false);
        setNotifications([]);
        return;
      }

      setIsAdmin(true);

      const fetchNotifications = async () => {
        const { data } = await supabase
          .from('admin_notifications')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(15);
        if (data) setNotifications(data);
      };

      await fetchNotifications();

      channel = supabase
        .channel('admin-order-notifications')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'admin_notifications' },
          (payload) => {
            const newNotif = payload.new;
            setNotifications((prev) => [newNotif, ...prev].slice(0, 15));
            toast.success(`${newNotif.title}: ${newNotif.message}`, { duration: 6000 });
          }
        )
        .subscribe();

      // Fallback refresh every 20s in case Realtime isn't enabled on the table yet
      pollInterval = setInterval(fetchNotifications, 20000);
    };

    loadAdminAndNotifications();

    return () => {
      if (channel) supabase.removeChannel(channel);
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [user]);

  const markAllRead = async () => {
    if (!isSupabaseConfigured || unreadCount === 0) return;
    const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
    await supabase.from('admin_notifications').update({ is_read: true }).in('id', unreadIds);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchOpen(false);
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Top Boutique Announcement Bar */}
      <div className="bg-[#191614] text-[#DFC484] text-[10px] tracking-[0.2em] uppercase py-2 px-4 border-b border-[#B89146]/30">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="hidden sm:inline font-medium">{STORE_INFO.location}</span>
          <span className="mx-auto sm:mx-0 font-semibold text-[#FAF8F5]">
            {STORE_INFO.tagline}
          </span>
          <div className="hidden md:flex items-center gap-4">
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3 h-3" />
              <span>WhatsApp: {STORE_INFO.whatsapp}</span>
            </a>
            <span className="text-[#B89146]/50">|</span>
            <a
              href={STORE_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white inline-flex items-center gap-1.5"
            >
              <InstagramIcon className="w-3 h-3" />
              <span>{STORE_INFO.instagramHandle}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E8E1D3]">
        <div className="container mx-auto px-3 sm:px-4 py-3">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Brand Logo */}
            <Link to="/" className="min-w-0 shrink-0" onClick={() => setIsMenuOpen(false)}>
              <BrandLogo size="md" showTagline />
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-8">
              <Link
                to="/products"
                className={`text-xs uppercase tracking-[0.18em] font-medium hover:text-[#B89146] ${
                  location.pathname === '/products' && !location.search
                    ? 'text-[#B89146] font-semibold'
                    : 'text-[#191614]'
                }`}
              >
                Collection
              </Link>
              {STORE_CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  className={`text-xs uppercase tracking-[0.18em] font-medium hover:text-[#B89146] ${
                    location.search.includes(`category=${cat}`)
                      ? 'text-[#B89146] font-semibold'
                      : 'text-[#191614]'
                  }`}
                >
                  {cat}
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4 shrink-0">
              {/* Toggle Search Desktop */}
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="hidden md:flex items-center justify-center p-2 text-[#191614] hover:text-[#B89146]"
                aria-label="Toggle search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Admin Notification Bell */}
              {isAdmin && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((prev) => !prev)}
                    className="relative p-2 text-[#191614] hover:text-[#B89146]"
                    aria-label="Admin order notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white border border-[#DFD5C5] shadow-2xl z-[60]">
                      <div className="p-4 border-b border-[#EDE6DA] flex items-center justify-between bg-[#191614] text-[#FAF8F5]">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC484]">
                          Order Alerts ({unreadCount})
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="text-[10px] uppercase tracking-wider text-[#FAF8F5] hover:text-[#DFC484]"
                          >
                            Mark Read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-[#EDE6DA]">
                        {notifications.length === 0 ? (
                          <p className="p-6 text-center text-xs text-[#786F66]">
                            No order notifications yet.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                setNotifOpen(false);
                                navigate('/dashboard?tab=admin-orders');
                              }}
                              className={`w-full text-left p-4 hover:bg-[#FAF8F5] transition-colors ${
                                !n.is_read ? 'bg-[#FAF8F5]' : 'bg-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="text-[11px] font-semibold text-[#191614]">
                                  {n.title}
                                </span>
                                {!n.is_read && (
                                  <span className="w-2 h-2 rounded-full bg-[#B89146] shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-[#5C534A] leading-snug">{n.message}</p>
                              <p className="text-[10px] text-[#8A8177] mt-1">
                                {new Date(n.created_at).toLocaleString()}
                              </p>
                            </button>
                          ))
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/dashboard?tab=admin-orders');
                        }}
                        className="w-full py-3 bg-[#FAF8F5] border-t border-[#EDE6DA] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8C6A2B] hover:text-[#191614]"
                      >
                        View All Incoming Orders
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Shopping Bag */}
              <Link
                to="/cart"
                className="relative p-2 text-[#191614] hover:text-[#B89146] inline-flex items-center"
                aria-label="Shopping Bag"
                onClick={() => setIsMenuOpen(false)}
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#B89146] text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Account */}
              {user ? (
                <Link
                  to="/dashboard"
                  className="flex items-center"
                  title="My Account"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <div className="w-8 h-8 rounded-full bg-[#191614] border border-[#B89146] text-[#DFC484] flex items-center justify-center font-editorial font-semibold text-sm uppercase hover:bg-[#B89146] hover:text-white transition-colors">
                    {user?.email?.[0] || 'A'}
                  </div>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="hidden sm:inline-block bg-[#191614] text-[#FAF8F5] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.18em] border border-[#191614] hover:bg-[#B89146] hover:border-[#B89146] transition-colors"
                >
                  Sign In
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                type="button"
                className="lg:hidden text-[#191614] p-2 -mr-1 hover:text-[#B89146] shrink-0"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-label="Toggle menu"
                aria-expanded={isMenuOpen}
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Expandable Desktop Search */}
          {searchOpen && (
            <form onSubmit={handleSearch} className="hidden md:flex mt-3 pt-3 border-t border-[#EDE6DA]">
              <div className="relative w-full max-w-xl mx-auto flex">
                <input
                  type="text"
                  autoFocus
                  placeholder="Search sarees, kurtas, linen co-ords, totes..."
                  className="w-full pl-10 pr-4 py-2.5 bg-[#FAF8F5] border border-[#DFD5C5] focus:border-[#B89146] focus:outline-none text-xs tracking-wide text-[#191614]"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3.5 top-3 text-[#8C6A2B] w-4 h-4" />
                <button
                  type="submit"
                  className="bg-[#191614] text-[#FAF8F5] px-6 text-[11px] uppercase tracking-[0.18em] hover:bg-[#B89146]"
                >
                  Search
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Mobile Menu Drawer */}
        {isMenuOpen && (
          <div className="lg:hidden bg-[#FAF8F5] border-t border-[#E8E1D3] py-6 px-4 space-y-5 max-h-[calc(100vh-105px)] overflow-y-auto shadow-lg">
            <form onSubmit={handleSearch} className="relative flex">
              <input
                type="text"
                placeholder="Search boutique collection..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#DFD5C5] focus:border-[#B89146] focus:outline-none text-xs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3.5 top-3 text-[#8C6A2B] w-4 h-4" />
              <button
                type="submit"
                className="bg-[#191614] text-[#FAF8F5] px-4 text-[10px] font-semibold uppercase tracking-[0.16em]"
              >
                Go
              </button>
            </form>

            <div className="space-y-3 pt-1">
              <Link
                to="/products"
                className="block font-editorial text-2xl text-[#191614] hover:text-[#B89146]"
                onClick={() => setIsMenuOpen(false)}
              >
                All Collections
              </Link>
              {STORE_CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  className="block font-editorial text-2xl text-[#191614] hover:text-[#B89146]"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {cat}
                </Link>
              ))}
              <Link
                to="/cart"
                className="block font-editorial text-2xl text-[#191614] hover:text-[#B89146]"
                onClick={() => setIsMenuOpen(false)}
              >
                Shopping Bag {cartCount > 0 ? `(${cartCount})` : ''}
              </Link>

              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="block font-editorial text-2xl text-[#8C6A2B]"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    My Boutique Account
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/dashboard?tab=admin-orders"
                      className="block font-editorial text-2xl text-[#8C6A2B]"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Incoming Orders {unreadCount > 0 ? `(${unreadCount} New)` : ''}
                    </Link>
                  )}
                </>
              ) : (
                <div className="flex gap-3 pt-2">
                  <Link
                    to="/login"
                    className="flex-1 text-center bg-[#191614] text-[#FAF8F5] py-3 text-xs font-semibold uppercase tracking-[0.18em]"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="flex-1 text-center border border-[#B89146] text-[#191614] py-3 text-xs font-semibold uppercase tracking-[0.18em]"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#E8E1D3] text-[11px] uppercase tracking-[0.15em] text-[#786F66] space-y-2.5">
              <a
                href={STORE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[#191614]"
              >
                <MessageCircle className="w-4 h-4 text-[#B89146]" />
                <span>WhatsApp: {STORE_INFO.whatsapp}</span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-[#191614]"
              >
                <InstagramIcon className="w-4 h-4 text-[#B89146]" />
                <span>{STORE_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
