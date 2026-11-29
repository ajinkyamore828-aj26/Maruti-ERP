import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  return (
    <nav className="flex items-center space-x-1.5 sm:space-x-2 text-xs text-[#5E6B78] py-2.5 sm:py-3 select-none overflow-x-auto no-scrollbar whitespace-nowrap" aria-label="Breadcrumb">
      <Link to="/" className="hover:text-[#10243A] transition-colors shrink-0">
        Home
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {isLast || !item.path ? (
              <span className="text-[#10243A] font-semibold truncate max-w-[200px] sm:max-w-md shrink-0">
                {item.label}
              </span>
            ) : (
              <Link to={item.path} className="hover:text-[#10243A] transition-colors truncate shrink-0">
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
