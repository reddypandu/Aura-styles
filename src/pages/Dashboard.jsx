import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';
import LoadingSpinner from '../components/LoadingSpinner';
import { STORE_CATEGORIES } from '../data/catalogFallback';
import {
  Package,
  ChevronRight,
  Plus,
  Users,
  LogOut,
  Edit,
  Trash2,
  Save,
  X,
  Search,
  ShieldCheck,
  ShieldAlert,
  UserMinus,
  ChevronLeft,
  Bell,
  CheckCheck,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const ORDER_STATUSES = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'paid', 'cancelled'];

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'orders';
  const setActiveTab = (tab) => {
    if (tab === 'orders') {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    category: 'Women',
    description: '',
    image_url: '',
    stock: '',
    fabric: '',
    sizesInput: 'S, M, L, XL',
  });

  const [allUsers, setAllUsers] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  const [viewingUser, setViewingUser] = useState(null);
  const [userSearchQuery, setUserSearchQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const fetchAdminOrdersAndNotifs = async () => {
    if (!isSupabaseConfigured) return;
    const [{ data: incomingOrders }, { data: notifs }] = await Promise.all([
      supabase
        .from('orders')
        .select(`*, order_items (*, products (*))`)
        .order('created_at', { ascending: false }),
      supabase
        .from('admin_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(25),
    ]);
    setAllOrders(incomingOrders || []);
    setNotifications(notifs || []);
    setActiveTab('admin-orders');
  };

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      setLoading(true);

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      const adminFlag = profile?.role === 'admin';
      if (adminFlag) {
        setIsAdmin(true);
      }

      const { data: userOrders } = await supabase
        .from('orders')
        .select(`*, order_items (*, products (*))`)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setOrders(userOrders || []);

      if (adminFlag) {
        const [{ data: incomingOrders }, { data: notifs }] = await Promise.all([
          supabase
            .from('orders')
            .select(`*, order_items (*, products (*))`)
            .order('created_at', { ascending: false }),
          supabase
            .from('admin_notifications')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(25),
        ]);
        setAllOrders(incomingOrders || []);
        setNotifications(notifs || []);
      }

      setLoading(false);
    };

    fetchUserData();
  }, [user]);

  const markAllNotificationsRead = async () => {
    const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
    if (unreadIds.length === 0) return;

    const { error } = await supabase
      .from('admin_notifications')
      .update({ is_read: true })
      .in('id', unreadIds);

    if (!error) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      toast.success('All notifications marked as read');
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      toast.error('Could not update order status');
    } else {
      toast.success(`Order status updated to ${newStatus}`);
      setAllOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    }
  };

  const fetchAllUsers = async () => {
    const { data } = await supabase.from('profiles').select('*');
    setAllUsers(data || []);
    setActiveTab('admin-users');
  };

  const fetchInventory = async () => {
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    setInventory(data || []);
    setActiveTab('admin-inventory');
  };

  const handleEditClick = (product) => {
    setEditingId(product.id);
    setEditForm(product);
  };

  const handleUpdateProduct = async () => {
    const payload = {
      name: editForm.name,
      price: Number(editForm.price),
      category: editForm.category,
      description: editForm.description,
      image_url: editForm.image_url,
      stock: Number(editForm.stock),
      fabric: editForm.fabric || null,
    };

    const { error } = await supabase.from('products').update(payload).eq('id', editingId);

    if (error) {
      toast.error('Could not update garment');
    } else {
      toast.success('Garment updated');
      setEditingId(null);
      fetchInventory();
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Remove this piece from Aura Styles inventory?')) return;

    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      toast.error('Delete failed');
    } else {
      toast.success('Piece removed');
      fetchInventory();
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);

    if (error) {
      toast.error('Role update failed');
    } else {
      toast.success(`User role updated to ${newRole}`);
      if (viewingUser) setViewingUser({ ...viewingUser, role: newRole });
      fetchAllUsers();
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Permanently remove user profile?')) return;

    const { error } = await supabase.from('profiles').delete().eq('id', userId);

    if (error) {
      toast.error('Delete failed');
    } else {
      toast.success('User profile removed');
      setViewingUser(null);
      fetchAllUsers();
    }
  };

  const openUserDetail = async (targetUser) => {
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select(`*, order_items (*, products (*))`)
      .eq('user_id', targetUser.id)
      .order('created_at', { ascending: false });

    setViewingUser({ ...targetUser, orders: data || [] });
    setLoading(false);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const parsedSizes = newProduct.sizesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: newProduct.name,
      price: Number(newProduct.price),
      category: newProduct.category,
      description: newProduct.description,
      image_url: newProduct.image_url,
      stock: Number(newProduct.stock),
      fabric: newProduct.fabric || null,
      sizes: parsedSizes.length > 0 ? parsedSizes : ['S', 'M', 'L', 'XL'],
    };

    const { error } = await supabase.from('products').insert([payload]);
    if (error) {
      console.error('Add Product Error:', error);
      toast.error(`Failed: ${error.message}`);
    } else {
      toast.success('Garment added to Aura Styles');
      setNewProduct({
        name: '',
        price: '',
        category: 'Women',
        description: '',
        image_url: '',
        stock: '',
        fabric: '',
        sizesInput: 'S, M, L, XL',
      });
      if (activeTab === 'admin-inventory') fetchInventory();
    }
  };

  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar Navigation */}
        <aside className="lg:w-1/4">
          <div className="border border-[#DFD5C5] p-8 sticky top-28 bg-white">
            <div className="w-20 h-20 rounded-full bg-[#191614] border-2 border-[#B89146] text-[#DFC484] flex items-center justify-center mb-5 mx-auto font-editorial text-3xl font-semibold uppercase">
              {user?.email?.[0]}
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-center mb-1 truncate text-[#191614]">
              {user?.email?.split('@')[0]}
            </h2>
            <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-[0.25em] text-center mb-8">
              {isAdmin ? 'Boutique Admin' : 'Boutique Member'}
            </p>

            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab('orders')}
                className={`w-full flex items-center justify-between px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all ${
                  activeTab === 'orders'
                    ? 'bg-[#191614] text-[#DFC484] border-[#191614]'
                    : 'border-transparent text-[#5C534A] hover:border-[#DFD5C5] hover:text-[#191614]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Package className="w-4 h-4" />
                  <span>My Orders</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {isAdmin && (
                <>
                  <div className="pt-5 pb-2 px-4 border-t border-[#EDE6DA] mt-4">
                    <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-[0.25em]">
                      Boutique Studio
                    </p>
                  </div>
                  <button
                    onClick={fetchAdminOrdersAndNotifs}
                    className={`w-full flex items-center justify-between px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all ${
                      activeTab === 'admin-orders'
                        ? 'bg-[#191614] text-[#DFC484] border-[#191614]'
                        : 'border-transparent text-[#5C534A] hover:border-[#DFD5C5] hover:text-[#191614]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Bell className="w-4 h-4" />
                      <span>Incoming Orders</span>
                    </div>
                    {unreadCount > 0 ? (
                      <span className="bg-red-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                        {unreadCount}
                      </span>
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={fetchInventory}
                    className={`w-full flex items-center justify-between px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all ${
                      activeTab === 'admin-inventory'
                        ? 'bg-[#191614] text-[#DFC484] border-[#191614]'
                        : 'border-transparent text-[#5C534A] hover:border-[#DFD5C5] hover:text-[#191614]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Package className="w-4 h-4" />
                      <span>Inventory</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setActiveTab('admin-products')}
                    className={`w-full flex items-center justify-between px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all ${
                      activeTab === 'admin-products'
                        ? 'bg-[#191614] text-[#DFC484] border-[#191614]'
                        : 'border-transparent text-[#5C534A] hover:border-[#DFD5C5] hover:text-[#191614]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Plus className="w-4 h-4" />
                      <span>Add Garment</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={fetchAllUsers}
                    className={`w-full flex items-center justify-between px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all ${
                      activeTab === 'admin-users'
                        ? 'bg-[#191614] text-[#DFC484] border-[#191614]'
                        : 'border-transparent text-[#5C534A] hover:border-[#DFD5C5] hover:text-[#191614]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Users className="w-4 h-4" />
                      <span>Customers</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}

              <button
                onClick={signOut}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] border border-transparent text-[#8A8177] hover:text-[#191614] hover:border-[#DFD5C5] transition-all mt-6"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="lg:w-3/4">
          {activeTab === 'orders' && (
            <div className="space-y-8">
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
                My Orders
              </h1>
              {orders.length === 0 ? (
                <div className="border border-[#E8E1D3] bg-white p-16 text-center">
                  <p className="text-[#786F66] text-xs uppercase tracking-[0.2em]">
                    You haven&apos;t placed any boutique orders yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <OrderCard key={order.id} order={order} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'admin-orders' && isAdmin && (
            <div className="space-y-8">
              <div className="flex flex-wrap justify-between items-end gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8C6A2B] mb-1">
                    Admin Order Feed
                  </p>
                  <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
                    Incoming Orders
                  </h1>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-2 bg-[#191614] text-[#DFC484] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#B89146] hover:text-white transition-colors"
                  >
                    <CheckCheck className="w-4 h-4" />
                    <span>Mark {unreadCount} Read</span>
                  </button>
                )}
              </div>

              {/* Recent Notification Alerts */}
              {notifications.length > 0 && (
                <div className="bg-white border border-[#E8E1D3] divide-y divide-[#EDE6DA]">
                  <div className="px-6 py-3.5 bg-[#FAF8F5] flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8C6A2B]">
                      Recent Order Notifications
                    </span>
                    <span className="text-[11px] text-[#786F66]">
                      {unreadCount} unread
                    </span>
                  </div>
                  {notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className={`px-6 py-4 flex items-center justify-between gap-4 ${
                        !n.is_read ? 'bg-[#FAF8F5]' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <Bell
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            !n.is_read ? 'text-[#B89146]' : 'text-[#A99F94]'
                          }`}
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#191614]">{n.message}</p>
                          <p className="text-[11px] text-[#786F66]">
                            {new Date(n.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      {!n.is_read && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 bg-[#B89146] text-white shrink-0">
                          New
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* All Customer Orders */}
              {allOrders.length === 0 ? (
                <div className="border border-[#E8E1D3] bg-white p-16 text-center">
                  <p className="text-[#786F66] text-xs uppercase tracking-[0.2em]">
                    No customer orders placed yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {allOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      isAdminView
                      onStatusChange={handleOrderStatusChange}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'admin-products' && (
            <div className="space-y-8">
              <div className="flex justify-between items-end">
                <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
                  Add New Garment
                </h1>
                <button
                  onClick={fetchInventory}
                  className="text-xs font-semibold uppercase tracking-[0.18em] border-b border-[#B89146] pb-1 text-[#8C6A2B] hover:text-[#191614]"
                >
                  Back to Inventory
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="bg-white border border-[#E8E1D3] p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                      Garment Name
                    </label>
                    <input
                      required
                      placeholder="e.g. Ivory Silk Anarkali"
                      className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                      Price (INR)
                    </label>
                    <input
                      required
                      type="number"
                      placeholder="3999"
                      className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                      Collection
                    </label>
                    <select
                      className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    >
                      {STORE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                      Stock Units
                    </label>
                    <input
                      required
                      type="number"
                      placeholder="15"
                      className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                      Fabric
                    </label>
                    <input
                      placeholder="e.g. Pure Chanderi Silk"
                      className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                      value={newProduct.fabric}
                      onChange={(e) => setNewProduct({ ...newProduct, fabric: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                      Available Sizes (comma separated)
                    </label>
                    <input
                      placeholder="XS, S, M, L, XL"
                      className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                      value={newProduct.sizesInput}
                      onChange={(e) => setNewProduct({ ...newProduct, sizesInput: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                      Image URL or Path
                    </label>
                    <input
                      required
                      placeholder="/images/products/champagne-anarkali.jpg"
                      className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                      value={newProduct.image_url}
                      onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C534A]">
                    Description
                  </label>
                  <textarea
                    required
                    rows="3"
                    placeholder="Describe silhouette, embroidery, and styling..."
                    className="w-full border border-[#DFD5C5] bg-[#FAF8F5] p-3.5 text-xs focus:border-[#B89146] outline-none"
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  className="bg-[#191614] text-[#FAF8F5] w-full py-4 font-semibold uppercase text-xs tracking-[0.2em] hover:bg-[#B89146] transition-colors"
                >
                  Publish to Aura Styles
                </button>
              </form>
            </div>
          )}

          {activeTab === 'admin-inventory' && (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
                  Boutique Inventory
                </h1>
                <div className="flex gap-3 w-full md:w-auto">
                  <div className="relative flex-grow">
                    <input
                      type="text"
                      placeholder="Search garments..."
                      className="w-full border border-[#DFD5C5] bg-white p-3 pl-10 text-xs outline-none focus:border-[#B89146]"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Search className="absolute left-3 top-3.5 w-4 h-4 text-[#8C6A2B]" />
                  </div>
                  <button
                    onClick={() => setActiveTab('admin-products')}
                    className="bg-[#191614] text-[#FAF8F5] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] flex items-center gap-2 hover:bg-[#B89146] shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Piece</span>
                  </button>
                </div>
              </div>

              <div className="border border-[#E8E1D3] bg-white overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#191614] text-[#DFC484] text-[10px] font-semibold uppercase tracking-[0.2em]">
                      <th className="p-5">Garment</th>
                      <th className="p-5">Details</th>
                      <th className="p-5">Stock</th>
                      <th className="p-5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDE6DA]">
                    {inventory
                      .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAF8F5] transition-colors">
                          <td className="p-5 align-top">
                            <div className="flex gap-4">
                              <div className="w-16 h-20 bg-[#F5F1EA] border border-[#E8E1D3] shrink-0 overflow-hidden">
                                <img
                                  src={p.image_url}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="space-y-1">
                                {editingId === p.id ? (
                                  <input
                                    className="border border-[#DFD5C5] p-2 text-xs w-full outline-none"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                  />
                                ) : (
                                  <p className="font-editorial text-lg font-semibold text-[#191614]">
                                    {p.name}
                                  </p>
                                )}
                                <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-[0.18em]">
                                  {p.category}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-5 align-top max-w-xs">
                            {editingId === p.id ? (
                              <div className="space-y-3">
                                <div className="flex gap-2 items-center">
                                  <span className="text-xs text-[#786F66]">₹</span>
                                  <input
                                    type="number"
                                    className="border border-[#DFD5C5] p-2 text-xs w-28 outline-none"
                                    value={editForm.price}
                                    onChange={(e) =>
                                      setEditForm({ ...editForm, price: e.target.value })
                                    }
                                  />
                                </div>
                                <textarea
                                  className="border border-[#DFD5C5] p-2 text-xs w-full h-20 outline-none"
                                  value={editForm.description}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, description: e.target.value })
                                  }
                                />
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <p className="font-semibold text-sm text-[#191614]">
                                  ₹{Number(p.price).toLocaleString()}
                                </p>
                                <p className="text-xs text-[#786F66] line-clamp-2">{p.description}</p>
                              </div>
                            )}
                          </td>
                          <td className="p-5 align-top">
                            {editingId === p.id ? (
                              <input
                                type="number"
                                className="border border-[#DFD5C5] p-2 text-xs w-20 outline-none"
                                value={editForm.stock}
                                onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                              />
                            ) : (
                              <span className="inline-flex items-center px-3 py-1 bg-[#FAF8F5] border border-[#DFD5C5] text-[#191614] text-[10px] font-semibold uppercase tracking-wider">
                                {p.stock} Units
                              </span>
                            )}
                          </td>
                          <td className="p-5 align-top">
                            <div className="flex gap-2">
                              {editingId === p.id ? (
                                <>
                                  <button
                                    onClick={handleUpdateProduct}
                                    className="p-2 bg-[#191614] text-[#DFC484] hover:bg-[#B89146] hover:text-white"
                                    title="Save Changes"
                                  >
                                    <Save className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setEditingId(null)}
                                    className="p-2 border border-[#DFD5C5] hover:bg-[#FAF8F5]"
                                    title="Cancel"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleEditClick(p)}
                                    className="p-2 border border-[#DFD5C5] hover:border-[#191614] hover:bg-[#191614] hover:text-[#DFC484]"
                                    title="Edit Garment"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="p-2 border border-[#DFD5C5] hover:bg-red-600 hover:text-white hover:border-red-600"
                                    title="Delete Garment"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    {inventory.length === 0 && (
                      <tr>
                        <td colSpan="4" className="p-16 text-center text-xs text-[#786F66]">
                          No garments in inventory yet. Click &ldquo;Add Piece&rdquo; to publish one.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'admin-users' && (
            <div className="space-y-8">
              {!viewingUser ? (
                <>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
                      Customer Registry
                    </h1>
                    <div className="relative w-full md:w-80">
                      <input
                        type="text"
                        placeholder="Search by email..."
                        className="w-full border border-[#DFD5C5] bg-white p-3 pl-10 text-xs outline-none focus:border-[#B89146]"
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                      />
                      <Search className="absolute left-3 top-3.5 w-4 h-4 text-[#8C6A2B]" />
                    </div>
                  </div>

                  <div className="border border-[#E8E1D3] divide-y divide-[#EDE6DA] bg-white">
                    {allUsers
                      .filter((u) => u.email?.toLowerCase().includes(userSearchQuery.toLowerCase()))
                      .map((u) => (
                        <div
                          key={u.id}
                          className="p-6 hover:bg-[#FAF8F5] transition-all group cursor-pointer"
                          onClick={() => openUserDetail(u)}
                        >
                          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex items-center gap-5">
                              <div className="w-12 h-12 rounded-full bg-[#191614] text-[#DFC484] flex items-center justify-center font-editorial font-semibold text-xl uppercase">
                                {u.email?.[0] || 'U'}
                              </div>
                              <div>
                                <div className="flex items-center gap-3">
                                  <p className="font-semibold text-sm text-[#191614]">{u.email}</p>
                                  <span
                                    className={`px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                      u.role === 'admin'
                                        ? 'bg-[#191614] text-[#DFC484]'
                                        : 'border border-[#DFD5C5] text-[#5C534A]'
                                    }`}
                                  >
                                    {u.role}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#786F66] mt-0.5">
                                  ID: {u.id.slice(0, 18)}...
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-[#8C6A2B]">
                              <span>View Profile</span>
                              <ChevronRight className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </>
              ) : (
                <div className="space-y-8">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <button
                      onClick={() => setViewingUser(null)}
                      className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#5C534A] hover:text-[#191614]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Back to Customers</span>
                    </button>
                    <div className="flex gap-3">
                      {viewingUser.role === 'client' ? (
                        <button
                          onClick={() => handleUpdateUserRole(viewingUser.id, 'admin')}
                          className="flex items-center gap-2 px-5 py-2.5 border border-[#191614] text-xs font-semibold uppercase tracking-wider hover:bg-[#191614] hover:text-[#DFC484] transition-all"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Make Admin</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateUserRole(viewingUser.id, 'client')}
                          className="flex items-center gap-2 px-5 py-2.5 border border-[#191614] text-xs font-semibold uppercase tracking-wider hover:bg-[#191614] hover:text-[#DFC484] transition-all"
                        >
                          <ShieldAlert className="w-4 h-4" />
                          <span>Set as Client</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteUser(viewingUser.id)}
                        className="flex items-center gap-2 px-5 py-2.5 border border-red-500 text-red-600 text-xs font-semibold uppercase tracking-wider hover:bg-red-600 hover:text-white transition-all"
                      >
                        <UserMinus className="w-4 h-4" />
                        <span>Remove Profile</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                      <div className="border border-[#E8E1D3] p-8 bg-white text-center">
                        <div className="w-20 h-20 rounded-full bg-[#191614] text-[#DFC484] flex items-center justify-center mb-5 mx-auto font-editorial text-3xl font-semibold uppercase">
                          {viewingUser.email?.[0]}
                        </div>
                        <h2 className="font-editorial text-2xl font-semibold mb-1 break-all">
                          {viewingUser.email?.split('@')[0]}
                        </h2>
                        <p className="text-xs text-[#786F66] mb-6">{viewingUser.email}</p>

                        <div className="pt-6 border-t border-[#EDE6DA] text-left space-y-3 text-xs">
                          <div>
                            <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-widest">
                              Role
                            </p>
                            <p className="font-semibold uppercase">{viewingUser.role}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-widest">
                              User ID
                            </p>
                            <p className="text-[11px] text-[#5C534A] break-all">{viewingUser.id}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                      <h3 className="font-editorial text-3xl font-semibold text-[#191614]">
                        Order History
                      </h3>
                      {viewingUser.orders.length === 0 ? (
                        <div className="border border-[#E8E1D3] bg-white p-14 text-center text-xs text-[#786F66]">
                          No orders placed by this customer yet.
                        </div>
                      ) : (
                        viewingUser.orders.map((o) => <OrderCard key={o.id} order={o} />)
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const OrderCard = ({ order, isAdminView = false, onStatusChange }) => (
  <div className="border border-[#E8E1D3] overflow-hidden bg-white">
    <div className="bg-[#191614] text-[#FAF8F5] p-5 flex flex-wrap justify-between items-center gap-4">
      <div className="flex gap-8">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#B8AFA3]">Date</p>
          <p className="text-xs font-semibold">
            {new Date(order.created_at).toLocaleDateString()}
          </p>
        </div>
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#B8AFA3]">Total</p>
          <p className="text-xs font-semibold text-[#DFC484]">
            ₹{Number(order.total).toLocaleString()}
          </p>
        </div>
      </div>
      {isAdminView && onStatusChange ? (
        <select
          value={order.status || 'pending'}
          onChange={(e) => onStatusChange(order.id, e.target.value)}
          className="bg-[#B89146] text-[#191614] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] outline-none cursor-pointer"
        >
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      ) : (
        <div className="bg-[#B89146] text-[#191614] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]">
          {order.status}
        </div>
      )}
    </div>

    <div className="p-6 space-y-5">
      {order.order_items?.map((item) => (
        <div key={item.id} className="flex items-center gap-4">
          <div className="w-14 h-18 bg-[#F5F1EA] border border-[#E8E1D3] overflow-hidden shrink-0">
            <img
              src={item.products?.image_url || '/images/hero-editorial.jpg'}
              alt={item.products?.name || 'Garment'}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h4 className="font-editorial text-lg font-semibold text-[#191614]">
              {item.products?.name || 'Aura Styles Garment'}
            </h4>
            <p className="text-xs text-[#786F66]">
              Size: {item.size || 'M'} • Qty: {item.quantity} • ₹
              {Number(item.price).toLocaleString()}
            </p>
          </div>
        </div>
      ))}

      {(order.shipping_address || order.transaction_id) && (
        <div className="pt-5 border-t border-[#EDE6DA] grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {order.shipping_address && (
            <div>
              <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-[0.18em] mb-1">
                Delivery Address
              </p>
              <p className="text-[#5C534A] leading-relaxed">{order.shipping_address}</p>
            </div>
          )}
          <div className="space-y-2">
            {order.payment_method && (
              <div>
                <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-[0.18em]">
                  Payment Method
                </p>
                <p className="text-[#191614] font-medium">{order.payment_method}</p>
              </div>
            )}
            {order.transaction_id && (
              <div>
                <p className="text-[10px] font-semibold text-[#8C6A2B] uppercase tracking-[0.18em]">
                  Reference ID
                </p>
                <p className="text-[#5C534A] break-all">{order.transaction_id}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  </div>
);

export default Dashboard;
