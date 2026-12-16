import { ShoppingBag, MessageCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="relative w-full min-h-screen pt-32 pb-16 bg-white dark:bg-slate-950 text-[#111827] dark:text-white flex items-center overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          <div className="w-full lg:col-span-7 flex flex-col items-start text-left">
            <div className="mb-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-900 border border-red-500/30 text-red-700 dark:text-red-400 text-xs font-bold uppercase tracking-wider shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-red-600" />
                Trusted Social Media Account Marketplace
              </div>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#111827] dark:text-white leading-[1.15] mb-6">
              Buy and sell trusted <br />
              <span className="text-[#DC2626]">
                social media accounts
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mb-8 leading-relaxed">
              Browse trusted YouTube, Facebook, Instagram, and TikTok accounts, or list your own for sale.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
              <Link to="/marketplace" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto flex items-center justify-center gap-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white px-8 py-4 rounded-2xl font-bold text-base shadow-lg transition-all cursor-pointer">
                  <ShoppingBag size={20} /> Browse Accounts <ArrowRight size={18} className="ml-1" />
                </button>
              </Link>
              <a
                href="https://wa.me/250780188958?text=Hello%20Gura%20Nawe"
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-3 bg-slate-50 dark:bg-slate-900 text-[#111827] dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 px-8 py-4 rounded-2xl font-bold text-base border border-slate-200 dark:border-slate-800 transition-all"
              >
                <MessageCircle size={20} className="text-[#0cf862]" /> Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="w-full lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <img 
                src="/hero-banner.png"
                alt="Social media accounts available to buy and sell"
                className="w-full h-full scale-105 object-cover animate-float"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                <span className="font-bold text-base">Trusted Accounts for Sale</span>
                <p className="text-xs text-slate-300">YouTube, Facebook, Instagram, and TikTok listings.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}