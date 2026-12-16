import { BadgeCheck } from 'lucide-react';
import type { Service } from '../../types';
import { formatPrice } from '../../utils/utils';

interface ServiceCardProps {
  service: Service;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 rounded-3xl shadow-xl text-[#111827] dark:text-white flex flex-col items-start">
      <div className="p-3 bg-red-500/10 text-red-600 rounded-2xl mb-4">
        <BadgeCheck size={24} />
      </div>
      <h3 className="text-xl font-bold mb-2">{service.name}</h3>
      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{service.description}</p>
      <p className="mt-4 font-bold text-[#111827] dark:text-white">
        {formatPrice(service.priceRWF)} <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">RWF</span>
      </p>
    </div>
  );
}