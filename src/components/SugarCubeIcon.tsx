import React from 'react';

export const SugarCubeIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect
      x="3.5"
      y="5.5"
      width="15"
      height="15"
      rx="4.5"
      fill="#FFFDF8"
      stroke="#FF8A9E"
      strokeWidth="2"
    />
    <path
      d="M7.5 13C7.5 11.5 9 10 11 10C13 10 14.5 11.5 14.5 13C14.5 15.2 11 17.5 11 17.5C11 17.5 7.5 15.2 7.5 13Z"
      fill="#FF8A9E"
    />
    <rect
      x="14"
      y="3.5"
      width="6.5"
      height="6.5"
      rx="2"
      fill="#FFE4EA"
      stroke="#FF8A9E"
      strokeWidth="1.5"
    />
  </svg>
);
