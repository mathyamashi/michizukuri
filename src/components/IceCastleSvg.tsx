import React, { useId } from 'react';

interface IceCastleSvgProps {
  className?: string;
  celebrate?: boolean;
}

export const IceCastleSvg: React.FC<IceCastleSvgProps> = ({
  className = 'w-9 h-9',
  celebrate = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const wallLightId = `ice-wall-light-${uid}`;
  const wallShadeId = `ice-wall-shade-${uid}`;
  const spireLightId = `ice-spire-light-${uid}`;
  const spireDeepId = `ice-spire-deep-${uid}`;
  const baseGradId = `ice-base-${uid}`;

  return (
    <svg
      viewBox="0 0 56 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${celebrate ? 'animate-penguin-wiggle' : ''}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={wallLightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#E0F4FF" />
          <stop offset="100%" stopColor="#9EDDFC" />
        </linearGradient>
        <linearGradient id={wallShadeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8AD8FC" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={spireLightId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4FBFF" />
          <stop offset="60%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
        <linearGradient id={spireDeepId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id={baseGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E0F4FF" />
          <stop offset="100%" stopColor="#56C6FA" />
        </linearGradient>
      </defs>

      {/* Soft Frost Aura Behind Castle */}
      <ellipse cx="28" cy="30" rx="22" ry="16" fill="#BAE6FD" opacity="0.35" />

      {/* Left & Right Jutting Ice Crystal Shards at Base */}
      <polygon points="5,44 9.5,33 13,44" fill={`url(#${spireLightId})`} stroke="#1B3252" strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="9.5,33 11.2,44 13,44" fill={`url(#${spireDeepId})`} opacity="0.7" />
      <polygon points="43,44 46.5,32.5 51,44" fill={`url(#${spireDeepId})`} stroke="#1B3252" strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="43,44 46.5,32.5 46.5,44" fill={`url(#${spireLightId})`} />

      {/* === LEFT SIDE TOWER (3D Faceted) === */}
      <g>
        {/* Left Lit Face */}
        <polygon
          points="10,22 15,23 15,43 10,42"
          fill={`url(#${wallLightId})`}
        />
        {/* Right Shaded Face */}
        <polygon
          points="15,23 19.5,22 19.5,42 15,43"
          fill={`url(#${wallShadeId})`}
        />
        <polygon
          points="10,22 15,23 19.5,22 19.5,42 15,43 10,42"
          fill="none"
          stroke="#1B3252"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* 3D Pyramid Roof */}
        <polygon points="14.8,10.5 8.5,22 15,23.2" fill={`url(#${spireLightId})`} />
        <polygon points="14.8,10.5 15,23.2 21,22" fill={`url(#${spireDeepId})`} />
        <polygon
          points="14.8,10.5 8.5,22 15,23.2 21,22"
          fill="none"
          stroke="#1B3252"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="14.8" y1="11.2" x2="15" y2="22.8" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.85" />
        {/* Tiny Ice Window */}
        <path d="M11.6 28.5C11.6 27.2 13.6 27.2 13.6 28.5V31H11.6V28.5Z" fill="#0369A1" />
      </g>

      {/* === RIGHT SIDE TOWER (3D Faceted) === */}
      <g>
        {/* Left Lit Face */}
        <polygon
          points="36.5,22 41,23 41,43 36.5,42"
          fill={`url(#${wallLightId})`}
        />
        {/* Right Shaded Face */}
        <polygon
          points="41,23 46,22 46,42 41,43"
          fill={`url(#${wallShadeId})`}
        />
        <polygon
          points="36.5,22 41,23 46,22 46,42 41,43 36.5,42"
          fill="none"
          stroke="#1B3252"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* 3D Pyramid Roof */}
        <polygon points="41.2,10.5 35,22 41,23.2" fill={`url(#${spireLightId})`} />
        <polygon points="41.2,10.5 41,23.2 47.5,22" fill={`url(#${spireDeepId})`} />
        <polygon
          points="41.2,10.5 35,22 41,23.2 47.5,22"
          fill="none"
          stroke="#1B3252"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="41.2" y1="11.2" x2="41" y2="22.8" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.85" />
        {/* Tiny Ice Window */}
        <path d="M42.4 28.5C42.4 27.2 44.4 27.2 44.4 28.5V31H42.4V28.5Z" fill="#0369A1" />
      </g>

      {/* === CENTRAL TALL CRYSTAL KEEP === */}
      <g>
        {/* Coral Flag on Tallest Spire */}
        <line x1="28" y1="5.5" x2="28" y2="1.2" stroke="#1B3252" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M28 1.5L35 3.3L28 5.1Z"
          fill="#FF5A7A"
          stroke="#1B3252"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />

        {/* Keep Left-Front Lit Wall & Right Shaded Side Wall */}
        <polygon points="19.5,16.5 30,16.5 30,42 19.5,42" fill={`url(#${wallLightId})`} />
        <polygon points="30,16.5 36.5,15.5 36.5,41.5 30,42" fill={`url(#${wallShadeId})`} />
        {/* Diagonal Translucent Ice Sheen */}
        <polygon points="20.5,28 29,18 29,22.5 20.5,32.5" fill="#FFFFFF" opacity="0.65" />
        <polygon
          points="19.5,16.5 30,16.5 36.5,15.5 36.5,41.5 30,42 19.5,42"
          fill="none"
          stroke="#1B3252"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <line x1="30" y1="16.8" x2="30" y2="30" stroke="#38BDF8" strokeWidth="1" opacity="0.7" />

        {/* Central Spire 3D Pyramid */}
        <polygon points="28,4.8 17.5,17 28.5,18.2" fill={`url(#${spireLightId})`} />
        <polygon points="28,4.8 28.5,18.2 38.5,16.5" fill={`url(#${spireDeepId})`} />
        <polygon
          points="28,4.8 17.5,17 28.5,18.2 38.5,16.5"
          fill="none"
          stroke="#1B3252"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Crisp Crystal Ridge Highlight */}
        <line x1="28" y1="5.6" x2="28.4" y2="17.8" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />

        {/* Recessed Central Spire Window */}
        <path
          d="M23.5 23.8C23.5 21.8 26.8 21.8 26.8 23.8V27.2H23.5V23.8Z"
          fill="#0284C7"
          stroke="#1B3252"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M24.2 23.8C24.2 22.8 25.5 22.6 25.8 23.4" stroke="#BAE6FD" strokeWidth="0.9" strokeLinecap="round" />
      </g>

      {/* === FOREGROUND 3D GATEHOUSE & BATTLEMENTS === */}
      <g>
        {/* Front Battlement Wall + Right 3D Depth Wall */}
        <path
          d="M15.5 32H18.5V34H21.5V32H24.5V34H27.5V32H30.5V34H33.5V32H36.5V43.5H15.5Z"
          fill={`url(#${wallLightId})`}
        />
        <polygon
          points="36.5,32 40.5,31 40.5,42.5 36.5,43.5"
          fill={`url(#${wallShadeId})`}
        />
        {/* Crisp Snow/Frost Lip on Top of Battlements */}
        <path
          d="M15.5 32H18.5V34H21.5V32H24.5V34H27.5V32H30.5V34H33.5V32H36.5L40.5 31"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15.5 32H18.5V34H21.5V32H24.5V34H27.5V32H30.5V34H33.5V32H36.5L40.5 31V42.5L36.5 43.5H15.5Z"
          fill="none"
          stroke="#1B3252"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="36.5" y1="32.2" x2="36.5" y2="43.2" stroke="#1B3252" strokeWidth="1.2" opacity="0.55" />

        {/* Recessed 3D Ice Arch Gate */}
        <path
          d="M22.2 43.5V37.6C22.2 35.1 29.8 35.1 29.8 37.6V43.5Z"
          fill="#0369A1"
          stroke="#1B3252"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Inner Glacial Arch Depth Highlight */}
        <path
          d="M24 43.3V38.2C24 36.8 27.6 36.5 28.4 37.5"
          stroke="#38BDF8"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </g>

      {/* === 3D BEVELED ICE PLATFORM BASE === */}
      <polygon
        points="8,43.5 48,43.5 51,46 5,46"
        fill={`url(#${baseGradId})`}
        stroke="#1B3252"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon
        points="5,46 51,46 49,48.2 7,48.2"
        fill="#38BDF8"
        stroke="#1B3252"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line x1="9" y1="44.4" x2="46" y2="44.4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />

      {/* Crisp 4-Point Ice Crystal Sparkles */}
      <path d="M8.5 14L9.4 16.4L11.8 17.3L9.4 18.2L8.5 20.6L7.6 18.2L5.2 17.3L7.6 16.4Z" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="0.6" />
      <path d="M47.5 12L48.2 14L50.2 14.7L48.2 15.4L47.5 17.4L46.8 15.4L44.8 14.7L46.8 14Z" fill="#FFFFFF" stroke="#38BDF8" strokeWidth="0.6" />
    </svg>
  );
};
