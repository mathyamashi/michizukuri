import React from 'react';

interface PenguinSvgProps {
  className?: string;
  wiggle?: boolean;
}

export const PenguinSvg: React.FC<PenguinSvgProps> = ({ className = 'w-10 h-10', wiggle = false }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${wiggle ? 'animate-penguin-wiggle' : ''}`}
      aria-hidden="true"
    >
      {/* Soft Ground Shadow */}
      <ellipse cx="32" cy="57.5" rx="14" ry="3" fill="#B8DCF8" opacity="0.7" />

      {/* Cute Rounded Orange Feet */}
      <ellipse
        cx="23.5"
        cy="54.5"
        rx="5.5"
        ry="3"
        fill="#FF9F1C"
        stroke="#1B3252"
        strokeWidth="2"
      />
      <ellipse
        cx="40.5"
        cy="54.5"
        rx="5.5"
        ry="3"
        fill="#FF9F1C"
        stroke="#1B3252"
        strokeWidth="2"
      />

      {/* Left Chubby Flipper */}
      <path
        d="M15 31C9.5 34.5 8 41.5 11.5 44.5C14 46.5 18 43.5 19.5 38"
        fill="#3B82F6"
        stroke="#1B3252"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right Chubby Flipper */}
      <path
        d="M49 31C54.5 34.5 56 41.5 52.5 44.5C50 46.5 46 43.5 44.5 38"
        fill="#3B82F6"
        stroke="#1B3252"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Chubby Main Body */}
      <path
        d="M32 9.5C20.5 9.5 14.5 17.5 14.5 31.5C14.5 44.5 19 54 32 54C45 54 49.5 44.5 49.5 31.5C49.5 17.5 43.5 9.5 32 9.5Z"
        fill="#3B82F6"
        stroke="#1B3252"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Heart-Arch White Face & Belly */}
      <path
        d="M32 19.5C29.8 16.5 24 16.5 21.5 20.5C19.5 23.8 20.5 27.5 22.8 29.5C19.8 33.5 19 41.5 21.8 47.5C24.2 52 28 53 32 53C36 53 39.8 52 42.2 47.5C45 41.5 44.2 33.5 41.2 29.5C43.5 27.5 44.5 23.8 42.5 20.5C40 16.5 34.2 16.5 32 19.5Z"
        fill="#FFFFFF"
        stroke="#1B3252"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      {/* Rosy Blush Cheeks */}
      <ellipse cx="22.8" cy="27.2" rx="3" ry="1.8" fill="#FF8FAB" opacity="0.85" />
      <ellipse cx="41.2" cy="27.2" rx="3" ry="1.8" fill="#FF8FAB" opacity="0.85" />

      {/* Big Sparkling Eyes */}
      <circle cx="26.2" cy="23.5" r="2.7" fill="#1B3252" />
      <circle cx="37.8" cy="23.5" r="2.7" fill="#1B3252" />
      {/* Primary Eye Catchlights */}
      <circle cx="27.1" cy="22.5" r="1.05" fill="#FFFFFF" />
      <circle cx="38.7" cy="22.5" r="1.05" fill="#FFFFFF" />
      {/* Secondary Tiny Sparkles */}
      <circle cx="25.3" cy="24.5" r="0.5" fill="#FFFFFF" />
      <circle cx="36.9" cy="24.5" r="0.5" fill="#FFFFFF" />

      {/* Cute Rounded Golden Beak */}
      <path
        d="M28.5 25.5C30.5 24.4 33.5 24.4 35.5 25.5C36 26.2 33.8 29.8 32 29.8C30.2 29.8 28 26.2 28.5 25.5Z"
        fill="#FFB703"
        stroke="#1B3252"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      {/* Cute Coral-Pink Ribbon Bow on Head */}
      <g transform="rotate(-7 32 9.6)">
        {/* Left Ribbon Loop */}
        <path
          d="M30.5 9.2C25.5 3.6 19.5 4.6 20.4 9.8C21.1 13.8 26.7 13.6 30.8 10.2Z"
          fill="#FF5A7A"
          stroke="#1B3252"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Right Ribbon Loop */}
        <path
          d="M33.5 9.2C38.5 3.6 44.5 4.6 43.6 9.8C42.9 13.8 37.3 13.6 33.2 10.2Z"
          fill="#FF5A7A"
          stroke="#1B3252"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Soft Inner Crease & Highlights */}
        <path
          d="M23.5 8.1C25.4 8.5 27.2 9.1 28.6 9.6"
          stroke="#FFC2D1"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M40.5 8.1C38.6 8.5 36.8 9.1 35.4 9.6"
          stroke="#FFC2D1"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Center Knot */}
        <ellipse
          cx="32"
          cy="9.6"
          rx="2.9"
          ry="2.6"
          fill="#FF477E"
          stroke="#1B3252"
          strokeWidth="1.8"
        />
        <circle cx="31.1" cy="8.7" r="0.85" fill="#FFFFFF" opacity="0.85" />
      </g>
    </svg>
  );
};
