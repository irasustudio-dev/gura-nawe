import { Link } from 'react-router-dom';
import { ShoppingBag, Instagram, Facebook, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useMarketplaceData } from '../../utils/marketplaceStore';
import Logo from '../shared/Logo';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { store } = useMarketplaceData();

  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 pt-16 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand */}
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm">
              <Logo className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white uppercase">
              {store.name}
            </span>
          </Link>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
            Buy or sell trusted YouTube, Facebook, Instagram, and TikTok accounts in Rwanda.
          </p>
          <div className="flex items-center gap-3">
            <a
              href={store.socialLinks.instagram}
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-red-600 hover:text-white dark:hover:bg-red-600 transition-all shadow-sm"
              title="Instagram"
            >
              <Instagram size={20} />
            </a>
            <a
              href={store.socialLinks.facebook}
              target="_blank"
              rel="noreferrer"
              className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-red-600 hover:text-white dark:hover:bg-red-600 transition-all shadow-sm"
              title="Facebook"
            >
              <Facebook size={20} />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-slate-900 dark:text-white font-bold mb-6">Marketplace</h4>
          <ul className="space-y-4">
            <li>
              <Link to="/marketplace?cat=youtube" className="text-slate-600 dark:text-slate-300 hover:text-[#DC2626] transition-colors">
                YouTube Channels
              </Link>
            </li>
            <li>
              <Link to="/marketplace?cat=tiktok" className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                TikTok Accounts
              </Link>
            </li>
            <li>
              <Link to="/marketplace?cat=instagram" className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                Instagram Accounts
              </Link>
            </li>
            <li>
              <Link to="/services" className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                Growth Services
              </Link>
            </li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-slate-900 dark:text-white font-bold mb-6">Company</h4>
          <ul className="space-y-4">
            <li>
              <Link to="/about" className="text-slate-600 dark:text-slate-300 hover:text-[#DC2626] transition-colors">
                About Us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                Contact Support
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                Privacy
              </Link>
            </li>
            <li>
                <Link to="/contact" className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                Terms
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-4">
          <h4 className="text-slate-900 dark:text-white font-bold mb-6">Contact Us</h4>
          <div className="flex items-start gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-all shrink-0">
              <Phone size={16} />
            </div>
            <div className="text-slate-500 dark:text-slate-400">
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Phone</p>
              <a href={`tel:${store.phone}`} className="text-sm font-medium hover:text-red-600 transition-colors">{store.phone}</a>
            </div>
          </div>
          <div className="flex items-start gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-all shrink-0">
              <Mail size={16} />
            </div>
            <div className="text-slate-500 dark:text-slate-400">
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Email</p>
              <a href={`mailto:${store.email}`} className="text-sm font-medium hover:text-red-600 transition-colors">{store.email}</a>
            </div>
          </div>
          <div className="flex items-start gap-3 group">
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:bg-red-600 group-hover:text-white transition-all shrink-0">
              <MapPin size={16} />
            </div>
            <div className="text-slate-500 dark:text-slate-400">
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Location</p>
              <p className="text-sm font-medium">{store.address}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          © {currentYear} GURA NAWE. All rights reserved.
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 italic">
          Premium marketplace for digital creators and modern brands.
        </p>
      </div>
    </footer>
  );
}
