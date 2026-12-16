import { Link } from 'react-router-dom';
import { Star, TrendingUp, MessageCircle, ArrowUpRight, Zap, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { Product } from '../../types';
import { generateWhatsAppLink } from '../../utils/whatsapp';
import { formatPrice, getSafeImageUrl } from '../../utils/utils';
import { useEffect, useState, type FC } from 'react';

interface ProductCardProps {
  product: Product;
}

const ProductCard: FC<ProductCardProps> = ({ product }) => {
  const whatsappUrl = generateWhatsAppLink(product.name, product.priceRWF);
  const fallbackImage = getSafeImageUrl(undefined, product.name || 'Marketplace', '#ef4444');
  const [imageSrc, setImageSrc] = useState(() => getSafeImageUrl(product.thumbnail, product.name || 'Marketplace', '#ef4444'));

  useEffect(() => {
    setImageSrc(getSafeImageUrl(product.thumbnail, product.name || 'Marketplace', '#ef4444'));
  }, [product.name, product.thumbnail]);

  const handleImageError = () => {
    setImageSrc((current) => {
      if (current === fallbackImage) {
        return current;
      }
      return fallbackImage;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="group relative h-full overflow-hidden"
    >
      <div className="relative flex h-[32rem] flex-col overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition-transform duration-300 hover:-translate-y-1.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900">
        {/* Gradient Accent Top */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-500/10 to-transparent rounded-full blur-2xl pointer-events-none" />
        
        {/* Badges */}
        <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-20 flex flex-wrap gap-2">
          {product.isFeatured && (
            <motion.span 
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-500/30 inline-flex items-center gap-1"
            >
              <Zap size={10} className="hidden sm:block" />
              Featured
            </motion.span>
          )}
          {product.isNew && (
            <span className="px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-red-700 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-600/30">
              New
            </span>
          )}
        </div>

        {/* Trending Label */}
        {product.isFeatured && (
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-lg bg-white shadow-sm backdrop-blur-sm border border-slate-200">
            <TrendingUp size={12} className="text-[#DC2626] animate-pulse-subtle" />
            <span className="text-[9px] sm:text-[10px] font-bold text-[#DC2626]">Trending</span>
          </div>
        )}

        {/* Image Container */}
        <div className="relative h-52 w-full shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            onError={handleImageError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* CTA Overlay on Hover */}
          <Link
            to={`/product/${product.id}`}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0"
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-[#DC2626] text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-red-600/20"
            >
              View Details <ArrowUpRight size={16} />
            </motion.div>
          </Link>
        </div>

        {/* Content */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col p-4 sm:p-5">
          {/* Platform & Rating */}
          <div className="flex items-center justify-between mb-2 sm:mb-3 gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap">
              {product.platform}
            </span>
            {product.rating && (
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                <Star size={13} className="text-amber-500" fill="currentColor" />
                <span className="text-amber-700 dark:text-amber-300 font-bold text-[10px] sm:text-xs">
                  {product.rating}
                </span>
              </div>
            )}
          </div>

          {/* Title */}
          <Link to={`/product/${product.id}`}>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-2 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-2 min-h-[2.5rem]">
              {product.name}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-3 sm:mb-4 line-clamp-2 min-h-[2rem]">
            {product.description}
          </p>

          <p className="mb-3 flex items-center gap-1.5 truncate text-xs font-semibold text-slate-600 dark:text-slate-300" title={product.stats}>
            <Users size={14} className="shrink-0 text-[#DC2626]" />
            <span className="truncate">{product.stats}</span>
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:gap-4 sm:pt-4 dark:border-slate-800">
            <div>
              <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none mb-1">Price</p>
              <p className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {formatPrice(product.priceRWF)} <span className="text-[9px] sm:text-xs font-bold opacity-60">RWF</span>
              </p>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 bg-[#0cf862] hover:bg-[#07c24c] text-white rounded-2xl shadow-lg shadow-emerald-500/20 transition-all hover:scale-125 active:scale-90 will-change-transform"
              aria-label={`Buy ${product.name} for ${formatPrice(product.priceRWF)} RWF on WhatsApp`}
              onClick={(e) => e.stopPropagation()}
            >
              <MessageCircle size={20} className="sm:w-6 sm:h-6" />
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;