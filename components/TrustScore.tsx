
import React, { useEffect, useState } from 'react';

interface TrustScoreProps {
  score: number;
  size?: number;
}

export const TrustScore: React.FC<TrustScoreProps> = ({ score, size }) => {
  // Dynamic size adjustment for mobile screens if not provided
  const [actualSize, setActualSize] = useState(size || 180);
  const [displayScore, setDisplayScore] = useState(0);
  const [isPulsing, setIsPulsing] = useState(false);
  
  useEffect(() => {
    const updateSize = () => {
      if (!size) {
        setActualSize(window.innerWidth < 480 ? 150 : 180);
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [size]);

  const radius = actualSize * 0.42;
  const strokeWidth = actualSize * 0.07;
  const center = actualSize / 2;
  const strokeDasharray = 2 * Math.PI * radius;
  
  useEffect(() => {
    // Reset before animation
    setDisplayScore(0);
    setIsPulsing(false);
    
    const duration = 1500;
    const startTime = performance.now();
    
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      
      setDisplayScore(Math.floor(easedProgress * score));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsPulsing(true);
      }
    };
    
    requestAnimationFrame(animate);
  }, [score]);

  const getColor = () => {
    if (score >= 80) return { primary: '#10b981', glow: 'rgba(16, 185, 129, 0.4)' };
    if (score >= 50) return { primary: '#f59e0b', glow: 'rgba(245, 158, 11, 0.4)' };
    return { primary: '#ef4444', glow: 'rgba(239, 68, 68, 0.4)' };
  };

  const colors = getColor();
  const offset = strokeDasharray - (displayScore / 100) * strokeDasharray;

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: actualSize, height: actualSize }}>
      {/* Background Glow Layer */}
      <div 
        className={`absolute rounded-full blur-3xl transition-all duration-1000 ${isPulsing ? 'scale-110 opacity-30' : 'scale-90 opacity-10'}`}
        style={{ 
          width: radius * 2, 
          height: radius * 2, 
          backgroundColor: colors.primary,
          filter: `blur(${actualSize / 4}px)` 
        }}
      />

      <svg className="transform -rotate-90 z-10" width={actualSize} height={actualSize}>
        <defs>
          <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.primary} />
            <stop offset="100%" stopColor={colors.primary} stopOpacity="0.7" />
          </linearGradient>
        </defs>
        
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="url(#score-gradient)"
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          style={{ 
            strokeDashoffset: offset,
            transition: 'stroke-dashoffset 0.1s linear',
            filter: 'url(#neon-glow)'
          }}
          strokeLinecap="round"
          className={isPulsing ? 'animate-pulse' : ''}
        />
      </svg>

      <div className="absolute z-20 flex flex-col items-center">
        <div className="flex items-baseline gap-0.5">
          <span 
            className="text-4xl md:text-5xl font-black tracking-tighter drop-shadow-sm transition-colors duration-500"
            style={{ color: colors.primary }}
          >
            {displayScore}
          </span>
          <span className="text-sm md:text-lg font-bold text-slate-500 opacity-60">%</span>
        </div>
        <div className="flex flex-col items-center -mt-1">
          <div className="h-0.5 w-6 md:w-8 bg-slate-800 rounded-full mb-1" />
          <span className="text-[8px] md:text-[10px] uppercase font-black tracking-[0.15em] md:tracking-[0.2em] text-slate-500 leading-none">
            Trust Index
          </span>
        </div>
      </div>
      
      {isPulsing && (
        <div 
          className="absolute border-2 rounded-full animate-ping opacity-10"
          style={{ 
            width: radius * 2.2, 
            height: radius * 2.2, 
            borderColor: colors.primary,
            animationDuration: '3s'
          }}
        />
      )}
    </div>
  );
};
