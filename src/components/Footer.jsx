import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, MessageCircle, Mail } from 'lucide-react';
import InstagramIcon from './InstagramIcon';
import { toast } from 'react-hot-toast';
import BrandLogo from './BrandLogo';
import { STORE_INFO, STORE_CATEGORIES } from '../data/catalogFallback';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Welcome to the Aura Styles Insider List');
    setEmail('');
  };

  return (
    <footer className="bg-[#191614] text-[#FAF8F5] pt-16 pb-10 mt-auto border-t border-[#B89146]/40">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Info */}
          <div className="space-y-5">
            <BrandLogo size="md" light showTagline />
            <p className="text-[#B8AFA3] text-xs leading-relaxed">
              Curated luxury couture, traditional weaves, and contemporary wardrobe essentials designed
              to celebrate everyday grace and timeless elegance.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 border border-[#B89146]/40 flex items-center justify-center text-[#DFC484] hover:bg-[#B89146] hover:text-[#191614] transition-colors"
                aria-label="Instagram"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={STORE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 border border-[#B89146]/40 flex items-center justify-center text-[#DFC484] hover:bg-[#B89146] hover:text-[#191614] transition-colors"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.26em] mb-6 text-[#DFC484]">
              Collections
            </h4>
            <ul className="space-y-3 text-xs text-[#C8BFB2]">
              <li>
                <Link to="/products" className="hover:text-[#DFC484]">
                  All Arrivals
                </Link>
              </li>
              {STORE_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="hover:text-[#DFC484]"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Boutique Location & Contact */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.26em] mb-6 text-[#DFC484]">
              Visit & Connect
            </h4>
            <ul className="space-y-4 text-xs text-[#C8BFB2]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B89146] shrink-0 mt-0.5" />
                <span>{STORE_INFO.location}</span>
              </li>
              <li>
                <a
                  href={STORE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 hover:text-[#DFC484]"
                >
                  <MessageCircle className="w-4 h-4 text-[#B89146] shrink-0" />
                  <span>WhatsApp: {STORE_INFO.whatsapp}</span>
                </a>
              </li>
              <li>
                <a
                  href={STORE_INFO.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 hover:text-[#DFC484]"
                >
                  <InstagramIcon className="w-4 h-4 text-[#B89146] shrink-0" />
                  <span>{STORE_INFO.instagramHandle}</span>
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#B89146] shrink-0" />
                <span>aurastyles.official3@gmail.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.26em] mb-6 text-[#DFC484]">
              Private Atelier List
            </h4>
            <p className="text-xs text-[#B8AFA3] mb-4 leading-relaxed">
              Receive early invitations to festive drops, new weaves, and exclusive boutique edits.
            </p>
            <form onSubmit={handleSubscribe} className="flex border border-[#B89146]/50 p-1 bg-[#24201D]">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="bg-transparent text-[#FAF8F5] px-3 py-2 focus:outline-none w-full text-xs placeholder-[#8A8177]"
              />
              <button
                type="submit"
                className="bg-[#B89146] text-[#191614] px-4 py-2 hover:bg-[#DFC484] transition-colors text-[10px] font-semibold uppercase tracking-[0.2em] shrink-0"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-[#2E2924] mt-14 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-[#8A8177]">
          <p>
            © {new Date().getFullYear()} {STORE_INFO.name} — {STORE_INFO.tagline}.
          </p>
          <div className="flex space-x-6">
            <Link to="/products" className="hover:text-[#DFC484]">
              Shop
            </Link>
            <Link to="/cart" className="hover:text-[#DFC484]">
              Bag
            </Link>
            <Link to="/dashboard" className="hover:text-[#DFC484]">
              Account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
