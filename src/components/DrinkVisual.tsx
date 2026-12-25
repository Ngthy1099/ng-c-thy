import React, { useState } from 'react';
import type { Drink } from '../types';

interface DrinkVisualProps {
  drink: Drink;
  className?: string;
  aspectClass?: string;
}

export const DrinkVisual: React.FC<DrinkVisualProps> = ({
  drink,
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [imgError, setImgError] = useState(false);

  if (drink.image && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#f5ede3] ${aspectClass} ${className}`}>
        <img
          src={drink.image}
          alt={drink.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const { topColor, midColor, bottomColor, hasPearls, hasFoam, hasFruit } = drink.theme;
  const gradId = `cup-grad-${drink.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#f7efe6] ${aspectClass} ${className}`}
      aria-label={drink.name}
    >
      {/* Soft pastel surface backdrop */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${topColor} 0%, ${midColor}33 55%, #f2e4d8 100%)`,
        }}
      />
      {/* Wooden coaster shadow */}
      <svg
        viewBox="0 0 200 150"
        className="relative h-full w-full max-w-[240px] transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        role="img"
        aria-label={drink.name}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hasFoam ? topColor : midColor} />
            <stop offset={hasFoam ? '24%' : '5%'} stopColor={midColor} />
            <stop offset="100%" stopColor={bottomColor} />
          </linearGradient>
          <clipPath id={`${gradId}-clip`}>
            <path d="M68 42 L132 42 L124 116 C123 121 119 124 114 124 L86 124 C81 124 77 121 76 116 Z" />
          </clipPath>
        </defs>

        {/* Wooden saucer */}
        <ellipse cx="100" cy="127" rx="46" ry="8" fill="#c7a587" />
        <ellipse cx="100" cy="125" rx="44" ry="6.5" fill="#d9bda2" />

        {/* Straw */}
        <path
          d="M111 42 L121 16 L127 18 L117 42 Z"
          fill="#8c6244"
          opacity="0.88"
        />

        {/* Glass liquid layers */}
        <g clipPath={`url(#${gradId}-clip)`}>
          <rect x="64" y="40" width="72" height="88" fill={`url(#${gradId})`} />

          {hasFoam && (
            <path
              d="M64 40 L136 40 L136 56 Q118 63 100 57 Q82 51 64 58 Z"
              fill={topColor}
              opacity="0.96"
            />
          )}

          {hasFruit && (
            <>
              <circle cx="88" cy="76" r="11" fill="#f7b2a6" opacity="0.65" />
              <circle cx="112" cy="92" r="9" fill="#f6c789" opacity="0.7" />
            </>
          )}

          {/* Subtle ice cubes */}
          <rect x="78" y="64" width="15" height="15" rx="3" fill="#ffffff" opacity="0.28" transform="rotate(-12 85 71)" />
          <rect x="103" y="68" width="14" height="14" rx="3" fill="#ffffff" opacity="0.24" transform="rotate(14 110 75)" />

          {hasPearls && (
            <g fill="#3d2419" opacity="0.92">
              <circle cx="84" cy="116" r="4.5" />
              <circle cx="94" cy="118" r="4.8" />
              <circle cx="105" cy="117" r="4.6" />
              <circle cx="115" cy="115" r="4.4" />
              <circle cx="89" cy="109" r="4.2" />
              <circle cx="101" cy="110" r="4.4" />
              <circle cx="111" cy="108" r="4" />
            </g>
          )}
        </g>

        {/* Glass outline and reflection */}
        <path
          d="M68 42 L132 42 L124 116 C123 121 119 124 114 124 L86 124 C81 124 77 121 76 116 Z"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          opacity="0.75"
        />
        <path
          d="M74 49 L80 112"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
    </div>
  );
};
