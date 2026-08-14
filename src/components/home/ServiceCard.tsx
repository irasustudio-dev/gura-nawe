import React from 'react';

interface ServiceCardProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}

export default function ServiceCard({ title = "Premium Service", description = "Professional digital asset support.", icon }: ServiceCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl text-white flex flex-col items-start">
      <div className="p-3 bg-red-500/10 text-red-500 rounded-2xl mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
    </div>
  );
}