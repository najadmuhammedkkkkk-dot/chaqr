import React from 'react';

interface BrandLogoProps {
  inverted?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  inverted = false,
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 36 : 28;
  const textClass =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-3xl'
        : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Minimal QR corner bracket + steaming tea cup mark */}
        <path
          d="M4 11V6C4 4.89543 4.89543 4 6 4H11"
          stroke={inverted ? '#F5E9D0' : '#3B2418'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M25 4H30C31.1046 4 32 4.89543 32 6V11"
          stroke={inverted ? '#F5E9D0' : '#3B2418'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M4 25V30C4 31.1046 4.89543 32 6 32H11"
          stroke={inverted ? '#F5E9D0' : '#3B2418'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M25 32H30C31.1046 32 32 31.1046 32 30V25"
          stroke={inverted ? '#F5E9D0' : '#3B2418'}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M11 16H23V20.5C23 23.8137 20.3137 26.5 17 26.5C13.6863 26.5 11 23.8137 11 20.5V16Z"
          fill={inverted ? '#F5E9D0' : '#3B2418'}
        />
        <path
          d="M23 17.5H24.5C25.6046 17.5 26.5 18.3954 26.5 19.5C26.5 20.6046 25.6046 21.5 24.5 21.5H23"
          stroke={inverted ? '#F5E9D0' : '#3B2418'}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M15 12.5C15 11.2 16 10.6 16 9.5"
          stroke="#6F8F45"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M19.5 12.5C19.5 11.2 20.5 10.6 20.5 9.5"
          stroke="#6F8F45"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display font-bold tracking-tight ${textClass} ${
          inverted ? 'text-[#F5E9D0]' : 'text-[#3B2418]'
        }`}
      >
        ChaQR
      </span>
    </span>
  );
};
