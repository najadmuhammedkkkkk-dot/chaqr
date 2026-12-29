import React, { useState } from 'react';
import { IllustrationKey, MenuItem } from '../types';

interface ItemArtworkProps {
  item: MenuItem;
  className?: string;
}

const renderIllustration = (key?: IllustrationKey) => {
  switch (key) {
    case 'black-tea':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="142" rx="58" ry="12" fill="#E6D5B8" />
          <path d="M84 72h72l-6 58c-2 10-14 14-30 14s-28-4-30-14l-6-58z" fill="#3B2418" />
          <path d="M87 82h66l-5 44c-2 8-12 11-28 11s-26-3-28-11l-5-44z" fill="#8C4A27" opacity="0.72" />
          <ellipse cx="120" cy="72" rx="36" ry="8" fill="#6B4226" />
          <circle cx="152" cy="64" r="16" fill="#D9C66B" stroke="#6F8F45" strokeWidth="2.5" />
          <path d="M152 52v24M140 64h24" stroke="#F7EFE0" strokeWidth="1.5" opacity="0.85" />
          <path d="M104 48c0-8 8-10 8-18M124 44c0-8 8-10 8-18" stroke="#6F8F45" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'milk-tea':
    case 'ginger-tea':
    case 'cardamom-tea':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="144" rx="64" ry="13" fill="#E6D5B8" />
          <path d="M78 72h76v32c0 22-17 38-38 38s-38-16-38-38V72z" fill="#FFFFFF" stroke="#3B2418" strokeWidth="3" />
          <path d="M154 84h14c9 0 15 6 15 14s-6 14-15 14h-14" fill="none" stroke="#3B2418" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="116" cy="72" rx="38" ry="8.5" fill="#B87C4C" />
          <ellipse cx="116" cy="72" rx="28" ry="5" fill="#C99364" />
          {key === 'ginger-tea' ? (
            <g transform="translate(52, 126)">
              <ellipse cx="0" cy="10" rx="14" ry="8" fill="#D2A76A" />
              <ellipse cx="12" cy="6" rx="9" ry="6" fill="#C29354" />
              <circle cx="28" cy="12" r="5" fill="#6F8F45" />
            </g>
          ) : (
            <g transform="translate(168, 128)">
              <ellipse cx="0" cy="8" rx="9" ry="5" fill="#6F8F45" transform="rotate(-18)" />
              <ellipse cx="14" cy="11" rx="8" ry="4.5" fill="#82A356" transform="rotate(14)" />
            </g>
          )}
          <path d="M100 50c0-8 7-10 7-17M120 46c0-8 7-10 7-17" stroke="#6F8F45" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'boost':
    case 'horlicks':
    case 'black-coffee':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="145" rx="60" ry="12" fill="#E6D5B8" />
          <rect
            x="82"
            y="64"
            width="68"
            height="74"
            rx="14"
            fill={key === 'boost' ? '#6B4226' : key === 'horlicks' ? '#C79B63' : '#3B2418'}
          />
          <path d="M150 78h13c8 0 14 7 14 15v8c0 8-6 15-14 15h-13" fill="none" stroke="#3B2418" strokeWidth="3.5" />
          <ellipse
            cx="116"
            cy="64"
            rx="34"
            ry="8"
            fill={key === 'boost' ? '#D6A679' : key === 'horlicks' ? '#EFE2C9' : '#22140D'}
          />
          {key !== 'black-coffee' && (
            <ellipse cx="116" cy="63" rx="22" ry="4.5" fill="#F5E9D0" opacity="0.85" />
          )}
          <path d="M102 44c0-7 6-9 6-15M122 42c0-7 6-9 6-15" stroke="#6B4226" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'vada':
    case 'parippu-vada':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="134" rx="82" ry="20" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth="2" />
          <g transform="translate(94, 102)">
            <ellipse cx="0" cy="0" rx="34" ry="22" fill="#C97E32" stroke="#6B4226" strokeWidth="2" />
            {key === 'vada' && <ellipse cx="0" cy="-2" rx="10" ry="6" fill="#F7EFE0" />}
          </g>
          <g transform="translate(144, 110)">
            <ellipse cx="0" cy="0" rx="34" ry="22" fill="#D68C3B" stroke="#6B4226" strokeWidth="2" />
            {key === 'vada' && <ellipse cx="0" cy="-2" rx="10" ry="6" fill="#F7EFE0" />}
          </g>
          <ellipse cx="176" cy="78" rx="22" ry="11" fill="#FAF4E8" stroke="#6F8F45" strokeWidth="2" />
          <ellipse cx="176" cy="76" rx="16" ry="7" fill="#EAE6D9" />
          <circle cx="172" cy="75" r="2.5" fill="#6F8F45" />
        </svg>
      );
    case 'pazhampori':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="136" rx="84" ry="20" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth="2" />
          <path d="M62 114c22-28 74-30 106-12 6 4 8 12 2 18-22 20-76 22-104 8-7-4-8-9-4-14z" fill="#E3A634" stroke="#8C581A" strokeWidth="2" />
          <path d="M84 128c22-24 72-24 98-8 5 4 6 11 1 16-20 18-72 20-96 6-6-3-6-9-3-14z" fill="#ECA936" stroke="#8C581A" strokeWidth="2" />
          <path d="M96 96c8-6 14-8 22-8" stroke="#6F8F45" strokeWidth="3" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'unniyappam':
    case 'bonda':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="136" rx="80" ry="20" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth="2" />
          <circle cx="96" cy="112" r="20" fill={key === 'bonda' ? '#D48A37' : '#5D3219'} />
          <circle cx="138" cy="108" r="20" fill={key === 'bonda' ? '#C47B2B' : '#6B3A1E'} />
          <circle cx="118" cy="124" r="21" fill={key === 'bonda' ? '#E09742' : '#4D2812'} />
          {key === 'unniyappam' && (
            <>
              <circle cx="92" cy="106" r="2" fill="#F5E9D0" />
              <circle cx="134" cy="102" r="2" fill="#F5E9D0" />
              <circle cx="118" cy="120" r="2" fill="#F5E9D0" />
            </>
          )}
        </svg>
      );
    case 'puffs':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="136" rx="82" ry="18" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth="2" />
          <path d="M68 122L122 72l52 48-54 14-52-12z" fill="#DBA158" stroke="#7A491D" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M84 118l38-34 36 32" fill="none" stroke="#F4D39E" strokeWidth="2" />
          <circle cx="120" cy="108" r="6" fill="#6F8F45" opacity="0.65" />
        </svg>
      );
    case 'sandwich':
    case 'omelette':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="138" rx="82" ry="18" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth="2" />
          {key === 'sandwich' ? (
            <g>
              <path d="M70 116l50-44 52 44H70z" fill="#D9A361" stroke="#6B4226" strokeWidth="2" strokeLinejoin="round" />
              <path d="M74 116h94v12H74z" fill="#6F8F45" />
              <path d="M74 126h94v10H74z" fill="#E8C27A" stroke="#6B4226" strokeWidth="2" />
            </g>
          ) : (
            <g>
              <rect x="76" y="76" width="88" height="58" rx="8" fill="#D59A52" stroke="#6B4226" strokeWidth="2.5" />
              <rect x="84" y="84" width="72" height="42" rx="4" fill="#E8BE67" />
              <circle cx="106" cy="100" r="3" fill="#6F8F45" />
              <circle cx="132" cy="112" r="3" fill="#6F8F45" />
              <circle cx="124" cy="96" r="2.5" fill="#B5442D" />
            </g>
          )}
        </svg>
      );
    case 'water-bottle':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="150" rx="40" ry="9" fill="#E6D5B8" />
          <rect x="108" y="34" width="24" height="12" rx="3" fill="#6F8F45" />
          <path d="M106 46h28l8 18v76c0 6-5 10-12 10h-20c-7 0-12-4-12-10V64l8-18z" fill="#E6F2F5" stroke="#3B2418" strokeWidth="2.5" />
          <rect x="98" y="86" width="44" height="24" fill="#6F8F45" opacity="0.22" />
          <path d="M104 76h32M104 122h32" stroke="#3B2418" strokeWidth="1.5" opacity="0.25" />
        </svg>
      );
    case 'cake-slice':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="138" rx="76" ry="16" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth="2" />
          <path d="M74 124L142 74l30 34v20H74v-4z" fill="#E8BA73" stroke="#6B4226" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M74 124L142 74l30 34-98 16z" fill="#6B4226" opacity="0.85" />
          <path d="M74 110h98" stroke="#FAF4E8" strokeWidth="3" opacity="0.8" />
        </svg>
      );
    case 'biscuit-combo':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="136" rx="78" ry="17" fill="#FFFFFF" stroke="#E2D3B8" strokeWidth="2" />
          <circle cx="96" cy="116" r="24" fill="#D59A54" stroke="#6B4226" strokeWidth="2" />
          <circle cx="136" cy="112" r="24" fill="#DFAA68" stroke="#6B4226" strokeWidth="2" />
          <circle cx="90" cy="110" r="2" fill="#6B4226" />
          <circle cx="102" cy="118" r="2" fill="#6B4226" />
          <circle cx="132" cy="108" r="2" fill="#6B4226" />
          <circle cx="144" cy="116" r="2" fill="#6B4226" />
        </svg>
      );
    case 'lime-drink':
    default:
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F7EFE0" />
          <ellipse cx="120" cy="148" rx="46" ry="10" fill="#E6D5B8" />
          <path d="M90 52h60l-8 92c-1 6-10 9-22 9s-21-3-22-9l-8-92z" fill="#FFFFFF" stroke="#3B2418" strokeWidth="2.5" />
          <path d="M93 74h54l-6 68c-1 4-8 6-21 6s-20-2-21-6l-6-68z" fill="#CFE2A9" opacity="0.85" />
          <rect x="102" y="80" width="14" height="14" rx="3" fill="#FFFFFF" opacity="0.65" transform="rotate(12 109 87)" />
          <rect x="122" y="88" width="14" height="14" rx="3" fill="#FFFFFF" opacity="0.65" transform="rotate(-10 129 95)" />
          <circle cx="142" cy="60" r="12" fill="#9BC05A" stroke="#6F8F45" strokeWidth="2" />
        </svg>
      );
  }
};

export const ItemArtwork: React.FC<ItemArtworkProps> = ({ item, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#FAF4E8] ${className}`}>
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F7EFE0] ${className}`}>
      {renderIllustration(item.illustration)}
    </div>
  );
};
