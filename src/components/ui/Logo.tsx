import React from 'react';

interface LogoProps {
  variant?: 'full' | 'compact';
  dark?: boolean;
  customLogoUrl?: string;
  businessName?: string;
  subtitle?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  dark = false,
  customLogoUrl,
  businessName = 'Glow Beauty Store',
  subtitle = 'Beauty & Cosmetics Retail',
}) => {
  return (
    <div className="flex items-center gap-3 min-w-0">
      {customLogoUrl ? (
        <img
          src={customLogoUrl}
          alt={businessName}
          className="h-9 w-9 shrink-0 rounded-lg object-cover border border-[#E7DED1]"
        />
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 36 36"
          fill="none"
          className="h-9 w-9 shrink-0"
          aria-hidden="true"
        >
          <rect
            width="36"
            height="36"
            rx="9"
            fill={dark ? '#C6A46A' : '#302820'}
          />
          <path
            d="M18 6C18 6 10.5 14.2 10.5 20.2C10.5 24.5 13.86 28 18 28C22.14 28 25.5 24.5 25.5 20.2C25.5 14.2 18 6 18 6Z"
            fill={dark ? '#302820' : '#C6A46A'}
            fillOpacity={0.95}
          />
          <path
            d="M18 11.5C18 11.5 14 16.3 14 19.8C14 22.1 15.79 24 18 24C20.21 24 22 22.1 22 19.8C22 16.3 18 11.5 18 11.5Z"
            fill="#FAF7F0"
            fillOpacity="0.94"
          />
          <circle cx="18" cy="19.5" r="2" fill="#302820" />
        </svg>
      )}
      {variant === 'full' && (
        <div className="min-w-0 leading-tight">
          <div
            className={`truncate text-sm font-semibold tracking-tight ${
              dark ? 'text-[#FAF7F0]' : 'text-[#302820]'
            }`}
          >
            {businessName}
          </div>
          <div
            className={`truncate text-[11px] font-medium ${
              dark ? 'text-[#C6A46A]' : 'text-[#8A7B6B]'
            }`}
          >
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
