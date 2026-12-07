import React from 'react';
import xiaoyuAvatarUrl from '../assets/xiaoyu_avatar.jpg';

export const DeepSeekAvatarSVG: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 52, className = '' }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative rounded-full overflow-hidden shrink-0 bg-[#FFF5F7] select-none flex items-center justify-center ${className}`}
    >
      <img
        src={xiaoyuAvatarUrl}
        alt="小鱼"
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover rounded-full"
        onError={(e) => {
          // If image fails, fallback to subtle initial
          (e.currentTarget as HTMLElement).style.display = 'none';
        }}
      />
    </div>
  );
};

export const XiaoyuAvatar = DeepSeekAvatarSVG;

