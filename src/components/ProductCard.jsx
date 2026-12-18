import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { toast } from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : product.category === 'Accessories'
      ? ['Free Size']
      : ['S', 'M', 'L', 'XL'];
  const [selectedSize, setSelectedSize] = useState(sizes[0]);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, selectedSize, 1);
    toast.success(`${product.name} (${selectedSize}) added to bag`);
  };

  return (
    <div className="bg-white group border border-[#E8E1D3] hover:border-[#B89146] transition-all duration-300 flex flex-col">
      <Link
        to={`/product/${product.id}`}
        className="block relative aspect-[3/4] overflow-hidden bg-[#F5F1EA]"
      >
        <img
          src={product.image_url || '/images/hero-editorial.jpg'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />

        {/* Subtle Hover Eye Pill */}
        <div className="absolute inset-0 bg-[#191614]/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white/95 border border-[#B89146] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#191614] inline-flex items-center gap-2 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <Eye className="w-3.5 h-3.5 text-[#B89146]" />
            Quick View
          </span>
        </div>

        {/* Category & Low Stock Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="bg-white/95 text-[#8C6A2B] border border-[#E8E1D3] text-[9px] font-semibold px-2.5 py-1 uppercase tracking-[0.2em]">
            {product.category}
          </span>
          {product.stock > 0 && product.stock <= 5 && (
            <span className="bg-[#191614] text-[#DFC484] text-[9px] font-semibold px-2.5 py-1 uppercase tracking-[0.18em]">
              Only {product.stock} Left
            </span>
          )}
        </div>
      </Link>

      <div className="p-5 flex flex-col flex-grow justify-between gap-4">
        <div>
          {product.fabric && (
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#8C6A2B] font-medium mb-1">
              {product.fabric}
            </p>
          )}
          <div className="flex justify-between items-start gap-3">
            <Link to={`/product/${product.id}`} className="hover:text-[#B89146]">
              <h3 className="font-editorial text-xl font-semibold text-[#191614] leading-snug line-clamp-1">
                {product.name}
              </h3>
            </Link>
            <span className="font-semibold text-sm text-[#191614] whitespace-nowrap pt-0.5">
              ₹{Number(product.price).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Size selector */}
        <div className="flex items-center flex-wrap gap-1.5">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={`px-2 py-1 text-[10px] font-medium uppercase tracking-wider border transition-colors ${
                selectedSize === size
                  ? 'bg-[#191614] text-[#DFC484] border-[#191614]'
                  : 'bg-[#FAF8F5] text-[#5C534A] border-[#E8E1D3] hover:border-[#B89146]'
              }`}
            >
              {size}
            </button>
          ))}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`w-full py-3 px-4 text-[11px] font-semibold uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2 transition-all ${
            product.stock === 0
              ? 'bg-[#F3EFE8] text-[#A99F94] cursor-not-allowed border border-[#E8E1D3]'
              : 'bg-[#191614] text-[#FAF8F5] border border-[#191614] hover:bg-[#B89146] hover:border-[#B89146] hover:text-white'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{product.stock === 0 ? 'Sold Out' : 'Add to Bag'}</span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
