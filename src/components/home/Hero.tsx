import { motion } from 'motion/react';
import { ShoppingBag, MessageCircle, ArrowRight, ShieldCheck, Zap, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMarketplaceData } from '../../utils/marketplaceStore';
import { getSafeImageUrl } from '../../utils/utils';
import { useState } from 'react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.2 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
};

const heroTitle = 'Premium digital assets for ambitious brands';
const heroSubtitle = 'Discover curated creator assets, secure listings, and fast WhatsApp delivery.';

export default function Hero() {
  const { store } = useMarketplaceData();
  const heroImageUrl = 'https://images.unsplash.com/photo-1559027615-0f4b5ea4b7bb?q=80&w=1200&auto=format&fit=crop';
  const fallbackHeroImage = getSafeImageUrl(undefined, 'Premium digital marketplace', '#ef4444');
  const [heroImageSrc, setHeroImageSrc] = useState(() => getSafeImageUrl(heroImageUrl, 'Premium digital marketplace', '#ef4444'));

  const handleHeroImageError = () => {
    setHeroImageSrc((current) => (current === fallbackHeroImage ? current : fallbackHeroImage));
  };

  return (
    <section className="relative w-full min-h-[calc(100vh-4rem)] lg:min-h-screen pt-24 sm:pt-32 pb-16 sm:pb-24 overflow-hidden bg-slate-950 text-white flex items-center">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full">
            <motion.div variants={itemVariants} className="inline-flex mb-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-red-500/30 text-red-400 text-xs font-bold uppercase tracking-wider shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-red-600 animate-pulse" />
                Verified Premium Marketplace
              </div>
            </motion.div>

            <motion.div variants={itemVariants}>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.1] mb-6">
                {heroTitle.split(' ').slice(0, 2).join(' ')} <br />
                <span className="bg-gradient-to-r from-red-500 via-red-400 to-orange-500 text-transparent bg-clip-text">
                  {heroTitle.split(' ').slice(2).join(' ')}
                </span>
              </h1>
            </motion.div>

            <motion.p variants={itemVariants} className="text-base sm:text-lg text-slate-300 max-w-xl mb-8 leading-relaxed">
              {heroSubtitle}
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
              <Link to="/marketplace" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto flex items-center justify-center gap-3 bg-[#E11D48] hover:bg-[#DC2626] text-white px-8 py-4 rounded-2xl font-bold text-base shadow-lg shadow-[#E11D48]/20 transition-all cursor-pointer">
                  <ShoppingBag size={20} /> Browse Marketplace <ArrowRight size={18} className="ml-1" />
                </button>
              </Link>
              <a
                href="https://wa.me/250780188958?text=Hello%20Gura%20Nawe"
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto flex items-center justify-center gap-3 bg-slate-900 text-white hover:bg-slate-800 px-8 py-4 rounded-2xl font-bold text-base border border-slate-800 transition-all"
              >
                <MessageCircle size={20} className="text-[#0cf862]" /> Chat on WhatsApp
              </a>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }} className="relative w-full flex items-center justify-center">
            <div className="relative w-full max-w-lg aspect-square rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-900">
              <img src={heroImageSrc} alt="Hero" onError={handleHeroImageError} className="w-full h-full object-cover" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}