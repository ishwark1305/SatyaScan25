
import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', hover = true }) => {
  return (
    <div className={`glass rounded-3xl p-6 transition-all duration-300 ${hover ? 'hover:scale-[1.01] hover:bg-white/5' : ''} ${className}`}>
      {children}
    </div>
  );
};
