import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import type { FC } from 'react';

interface SolutionCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  whatsappMessage: string;
  whatsappNumber?: string;
}

const SolutionCard: FC<SolutionCardProps> = ({
  icon: Icon,
  title,
  description,
  whatsappMessage,
  whatsappNumber,
}) => {
  const WHATSAPP_NUMBER = whatsappNumber || '250780188958';

  const handleWhatsApp = () => {
    const encodedMessage = encodeURIComponent(whatsappMessage);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className="group h-full"
    >
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-slate-200 dark:border-slate-700 hover:border-red-500 h-full flex flex-col justify-between">
        <div>
          <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-red-600/30">
            <Icon className="text-white" size={28} />
          </div>
          <h3 className="text-xl font-bold text-[#111827] dark:text-white mb-3">{title}</h3>
          <p className="text-slate-600 dark:text-slate-300 mb-6 text-sm leading-relaxed">{description}</p>
        </div>
        <button
          onClick={handleWhatsApp}
          className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white py-3.5 rounded-xl font-bold transition-all shadow-md cursor-pointer"
        >
          Get Help →
        </button>
      </div>
    </motion.div>
  );
};

export default SolutionCard;