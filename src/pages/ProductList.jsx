import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { supabase, isSupabaseConfigured } from '../supabase/supabaseClient';
import { FALLBACK_PRODUCTS, STORE_CATEGORIES, STORE_INFO } from '../data/catalogFallback';
import { Filter, Search, MessageCircle } from 'lucide-react';

const ProductList = () => {
  const { category: routeCategory } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('featured');
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryFilter = searchParams.get('category') || routeCategory || '';
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);

      if (!isSupabaseConfigured) {
        let filtered = [...FALLBACK_PRODUCTS];
        if (categoryFilter) {
          filtered = filtered.filter(
            (p) => p.category.toLowerCase() === categoryFilter.toLowerCase()
          );
        }
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              (p.description && p.description.toLowerCase().includes(q)) ||
              (p.fabric && p.fabric.toLowerCase().includes(q))
          );
        }
        setProducts(filtered);
        setLoading(false);
        return;
      }

      let query = supabase.from('products').select('*');
      if (categoryFilter) {
        query = query.eq('category', categoryFilter);
      }
      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching products:', error);
        setProducts(FALLBACK_PRODUCTS);
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [categoryFilter, searchQuery]);

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-asc') {
      return list.sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === 'price-desc') {
      return list.sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [products, sortBy]);

  const handleCategoryChange = (category) => {
    if (category === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', category);
    }
    setSearchParams(searchParams);
  };

  const categories = ['All', ...STORE_CATEGORIES];

  return (
    <div className="container mx-auto px-4 py-14">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-8 border-b border-[#E8E1D3] gap-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8C6A2B] mb-2">
            Aura Styles Catalogue
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#191614]">
            {searchQuery
              ? `Search: "${searchQuery}"`
              : categoryFilter
              ? `${categoryFilter} Collection`
              : 'All Collections'}
          </h1>
          <p className="text-xs text-[#786F66] mt-2">
            Showing {sortedProducts.length} curated {sortedProducts.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="Search garments..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs text-[#191614]"
              onChange={(e) => {
                if (e.target.value) {
                  searchParams.set('search', e.target.value);
                } else {
                  searchParams.delete('search');
                }
                setSearchParams(searchParams);
              }}
              value={searchQuery}
            />
            <Search className="absolute left-3.5 top-3.5 text-[#8C6A2B] w-4 h-4" />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3 bg-white border border-[#DFD5C5] focus:border-[#B89146] outline-none text-xs uppercase tracking-wider text-[#191614]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Filters */}
        <aside className="lg:w-64 shrink-0 space-y-8">
          <div className="bg-white border border-[#E8E1D3] p-6">
            <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-[#EDE6DA]">
              <Filter className="w-4 h-4 text-[#B89146]" />
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#191614]">
                Categories
              </h3>
            </div>
            <div className="space-y-1.5">
              {categories.map((cat) => {
                const isActive =
                  (cat === 'All' && !categoryFilter) ||
                  categoryFilter.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    onClick={() => handleCategoryChange(cat)}
                    className={`w-full text-left px-4 py-2.5 text-xs uppercase tracking-[0.15em] transition-all ${
                      isActive
                        ? 'bg-[#191614] text-[#DFC484] font-semibold'
                        : 'text-[#5C534A] hover:bg-[#FAF8F5] hover:text-[#191614]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#191614] p-7 text-[#FAF8F5] border border-[#B89146]/40 space-y-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DFC484]">
              Boutique Concierge
            </p>
            <h4 className="font-editorial text-2xl font-semibold leading-snug">
              Need help choosing your size?
            </h4>
            <p className="text-xs text-[#B8AFA3] leading-relaxed">
              Message our Mendipathar stylists directly for garment measurements and custom pairing.
            </p>
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFC484] hover:text-white pt-1"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-grow">
          {loading ? (
            <LoadingSpinner />
          ) : sortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-white border border-[#E8E1D3] px-6">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5 bg-[#FAF8F5] border border-[#E8E1D3]">
                <Search className="w-5 h-5 text-[#B89146]" />
              </div>
              <h3 className="font-editorial text-3xl font-semibold text-[#191614] mb-2">
                No Matching Pieces
              </h3>
              <p className="text-xs text-[#786F66] mb-8">
                Try clearing your filters or exploring another Aura Styles collection.
              </p>
              <button
                onClick={() => setSearchParams({})}
                className="bg-[#191614] text-[#FAF8F5] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#B89146] transition-colors"
              >
                Show All Pieces
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
