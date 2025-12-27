
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, title, className = "" }) => {
  return (
    <div className={`bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm ${className}`}>
      {title && <h3 className="text-slate-400 text-sm font-medium mb-4">{title}</h3>}
      {children}
    </div>
  );
};
