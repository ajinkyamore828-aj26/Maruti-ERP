import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  subtextColor?: string;
  icon?: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtext,
  subtextColor = 'text-neutral-500',
  icon: Icon,
  iconBgColor = 'bg-neutral-100',
  iconColor = 'text-neutral-600'
}) => {
  return (
    <div className="bg-white rounded-lg border border-[#E5E5E3] p-4 flex items-start justify-between shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all hover:border-neutral-300">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-neutral-500 truncate">{title}</p>
        <p className="text-2xl font-bold text-neutral-900 mt-1 tracking-tight">{value}</p>
        {subtext && (
          <p className={`text-xs mt-1 font-medium ${subtextColor}`}>
            {subtext}
          </p>
        )}
      </div>
      {Icon && (
        <div className={`p-2 rounded-md ${iconBgColor} ${iconColor} flex items-center justify-center shrink-0 ml-3`}>
          <Icon className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};
