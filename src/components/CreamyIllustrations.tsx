import React, { useEffect, useState } from 'react';
import {
  IllustrationScene,
  MemoryFilterStyle,
  PolaroidFrameStyle,
} from '../types/creamy';
import { resolveMediaUrl } from '../utils/cloudSync';
import { resolveMemoryFilterMeta } from '../utils/creamyLogic';

export const PartnerAvatarSVG: React.FC<{
  role: 'A' | 'B';
  size?: number;
  avatarUrl?: string;
  className?: string;
}> = ({ role, size = 52, avatarUrl, className = '' }) => {
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
  }, [avatarUrl]);

  if (avatarUrl && !loadError) {
    return (
      <img
        src={resolveMediaUrl(avatarUrl)}
        alt={`伴侣 ${role} 头像`}
        width={size}
        height={size}
        decoding="async"
        style={{ width: size, height: size }}
        className={`rounded-full object-cover shrink-0 select-none ${className}`}
        onError={() => setLoadError(true)}
      />
    );
  }

  if (role === 'A') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="40" cy="40" r="40" fill="#FFECCC" />
        <circle cx="40" cy="42" r="24" fill="#FFFDF8" />
        {/* Warm cocoa hair */}
        <path
          d="M16 36C16 21 27 13 40 13C53 13 64 21 64 36C60 29 52 25 40 25C28 25 20 29 16 36Z"
          fill="#4A3E3D"
        />
        <path d="M22 25C28 19 36 22 42 26C35 26 27 28 22 25Z" fill="#6A5D44" />
        {/* Eyes & Blush */}
        <circle cx="31" cy="43" r="3" fill="#4A3E3D" />
        <circle cx="49" cy="43" r="3" fill="#4A3E3D" />
        <circle cx="25" cy="48" r="4.5" fill="#FF8A9E" fillOpacity="0.45" />
        <circle cx="55" cy="48" r="4.5" fill="#FF8A9E" fillOpacity="0.45" />
        {/* Gentle smile */}
        <path
          d="M35 50C37 53 43 53 45 50"
          stroke="#4A3E3D"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Cozy scarf */}
        <path d="M22 64C27 59 53 59 58 64L62 76H18L22 64Z" fill="#FF8A9E" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="40" fill="#FFF0EF" />
      {/* Soft waves hair back */}
      <path d="M14 42C14 23 25 14 40 14C55 14 66 23 66 42V64H14V42Z" fill="#554244" />
      <circle cx="40" cy="43" r="23" fill="#FFFDF8" />
      {/* Bangs */}
      <path
        d="M17 38C19 23 29 16 40 16C51 16 61 23 63 38C56 30 48 27 40 27C32 27 24 30 17 38Z"
        fill="#554244"
      />
      {/* Strawberry hairpin */}
      <circle cx="57" cy="28" r="5" fill="#FF6584" />
      <circle cx="56" cy="27" r="1" fill="#FFFDF8" />
      {/* Eyes & Blush */}
      <circle cx="31" cy="44" r="3" fill="#4A3E3D" />
      <circle cx="49" cy="44" r="3" fill="#4A3E3D" />
      <circle cx="25" cy="49" r="5" fill="#FF8A9E" fillOpacity="0.55" />
      <circle cx="55" cy="49" r="5" fill="#FF8A9E" fillOpacity="0.55" />
      {/* Sweet smile */}
      <path
        d="M35 50.5C37.5 53.5 42.5 53.5 45 50.5"
        stroke="#4A3E3D"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Apricot collar */}
      <path d="M23 65C28 60 52 60 57 65L61 76H19L23 65Z" fill="#FFECCC" />
    </svg>
  );
};


export const PolaroidSceneIllustration: React.FC<{ scene: IllustrationScene }> = ({
  scene,
}) => {
  switch (scene) {
    case 'cafe_date':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="400" height="280" fill="#FFF5F7" />
          {/* Sunlit window beam */}
          <path d="M0 0L240 0L360 280L90 280L0 0Z" fill="#FFECCC" fillOpacity="0.45" />
          {/* Cafe table */}
          <ellipse cx="200" cy="220" rx="165" ry="52" fill="#FFFDF8" stroke="#F5E8E0" strokeWidth="3" />
          {/* Left Latte Cup */}
          <ellipse cx="135" cy="205" rx="44" ry="16" fill="#FDE2B3" />
          <rect x="98" y="152" width="74" height="50" rx="22" fill="#FFFFFF" stroke="#F5E8E0" strokeWidth="2.5" />
          <path d="M172 165C184 165 186 188 172 188" stroke="#F5E8E0" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="135" cy="156" rx="33" ry="12" fill="#FF8A9E" fillOpacity="0.75" />
          {/* Heart latte art */}
          <path
            d="M135 161C135 161 126 155 126 151C126 148.5 128.5 147 131 147C133 147 135 149 135 149C135 149 137 147 139 147C141.5 147 144 148.5 144 151C144 155 135 161 135 161Z"
            fill="#FFFDF8"
          />
          {/* Right Latte Cup */}
          <ellipse cx="265" cy="205" rx="44" ry="16" fill="#FDE2B3" />
          <rect x="228" y="152" width="74" height="50" rx="22" fill="#FFFFFF" stroke="#F5E8E0" strokeWidth="2.5" />
          <path d="M302 165C314 165 316 188 302 188" stroke="#F5E8E0" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="265" cy="156" rx="33" ry="12" fill="#FFA3B3" />
          <path
            d="M265 161C265 161 256 155 256 151C256 148.5 258.5 147 261 147C263 147 265 149 265 149C265 149 267 147 269 147C271.5 147 274 148.5 274 151C274 155 265 161 265 161Z"
            fill="#FFFDF8"
          />
          {/* Floating central heart steam */}
          <path
            d="M200 112C200 112 178 96 178 82C178 73 185 67 192 67C196 67 200 71 200 71C200 71 204 67 208 67C215 67 222 73 222 82C222 96 200 112 200 112Z"
            fill="#FF6584"
            fillOpacity="0.85"
          />
          <circle cx="155" cy="95" r="5" fill="#FF8A9E" fillOpacity="0.5" />
          <circle cx="245" cy="88" r="6" fill="#FFECCC" />
        </svg>
      );

    case 'sunset_beach':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFECCC" />
              <stop offset="55%" stopColor="#FF8A9E" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFF5F7" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#sunsetSky)" />
          {/* Warm setting sun */}
          <circle cx="200" cy="135" r="46" fill="#FFFDF8" fillOpacity="0.9" />
          <circle cx="200" cy="135" r="34" fill="#FF6584" fillOpacity="0.45" />
          {/* Gentle pastel sea waves */}
          <path d="M0 165C95 155 165 175 260 165C325 158 365 166 400 162V280H0V165Z" fill="#FFA3B3" fillOpacity="0.45" />
          <path d="M0 198C110 185 210 212 310 196C355 190 380 195 400 192V280H0V198Z" fill="#FFECCC" />
          {/* Shimmering reflection lines */}
          <rect x="170" y="174" width="60" height="4" rx="2" fill="#FFFDF8" />
          <rect x="182" y="184" width="36" height="3.5" rx="1.75" fill="#FFFDF8" />
          {/* Couple holding hands silhouette in cocoa brown */}
          <circle cx="184" cy="212" r="10" fill="#4A3E3D" />
          <path d="M172 248C172 232 178 224 184 224C190 224 196 232 196 248" fill="#4A3E3D" />
          <circle cx="216" cy="216" r="9.5" fill="#554244" />
          <path d="M204 248C204 234 210 226 216 226C222 226 228 234 228 248" fill="#554244" />
          <path
            d="M200 198C200 198 193 192 193 188C193 185.5 195 184 197 184C198.5 184 200 185.5 200 185.5C200 185.5 201.5 184 203 184C205 184 207 185.5 207 188C207 192 200 198 200 198Z"
            fill="#FF6584"
          />
        </svg>
      );

    case 'picnic_cake':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="400" height="280" fill="#FFFDF8" />
          {/* Checkered picnic cloth */}
          <rect y="170" width="400" height="110" fill="#FFECCC" fillOpacity="0.65" />
          <line x1="0" y1="205" x2="400" y2="205" stroke="#FDE2B3" strokeWidth="2" />
          <line x1="0" y1="242" x2="400" y2="242" stroke="#FDE2B3" strokeWidth="2" />
          {/* Cake Plate */}
          <ellipse cx="200" cy="212" rx="108" ry="26" fill="#FFFFFF" stroke="#F5E8E0" strokeWidth="3" />
          {/* Two-tier Creamy Cake */}
          <rect x="128" y="138" width="144" height="68" rx="18" fill="#FFF5F7" stroke="#F5E8E0" strokeWidth="2.5" />
          {/* Whipped Cream Drips */}
          <path
            d="M128 152C140 165 152 165 164 152C176 165 188 165 200 152C212 165 224 165 236 152C248 165 260 165 272 152"
            stroke="#FF8A9E"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Strawberries on top */}
          <circle cx="156" cy="132" r="11" fill="#FF6584" />
          <circle cx="200" cy="129" r="13" fill="#FF6584" />
          <circle cx="244" cy="132" r="11" fill="#FF6584" />
          {/* 520 Candle */}
          <rect x="196" y="92" width="8" height="26" rx="4" fill="#FFECCC" stroke="#FDE2B3" strokeWidth="1.5" />
          <path d="M200 74C205 81 205 88 200 91C195 88 195 81 200 74Z" fill="#FF8A9E" />
          {/* Label 520 */}
          <text
            x="200"
            y="188"
            textAnchor="middle"
            fill="#9E3E51"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="20"
          >
            DAY 520
          </text>
        </svg>
      );

    case 'cinema_night':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="nightCinemaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B3355" />
              <stop offset="65%" stopColor="#5D4B6E" />
              <stop offset="100%" stopColor="#8C6B82" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#nightCinemaSky)" />
          {/* Twinkling stars & crescent moon */}
          <circle cx="68" cy="46" r="2.5" fill="#FFECCC" />
          <circle cx="128" cy="30" r="2" fill="#FFFDF8" />
          <circle cx="315" cy="42" r="2.5" fill="#FFECCC" />
          <circle cx="348" cy="64" r="14" fill="#FFECCC" />
          <circle cx="354" cy="59" r="12" fill="#463B5E" />
          {/* Outdoor cinema screen */}
          <rect
            x="92"
            y="38"
            width="216"
            height="122"
            rx="14"
            fill="#FFFDF8"
            stroke="#FFECCC"
            strokeWidth="4"
          />
          <rect x="104" y="48" width="192" height="102" rx="8" fill="#FFF5F7" />
          {/* Romantic heart & film reel on screen */}
          <path
            d="M200 124C200 124 172 104 172 86C172 75 181 68 190 68C195 68 200 73 200 73C200 73 205 68 210 68C219 68 228 75 228 86C228 104 200 124 200 124Z"
            fill="#FF6584"
          />
          {/* String lights */}
          <path
            d="M30 48Q115 76 200 44Q285 76 370 48"
            stroke="#FDE2B3"
            strokeWidth="1.5"
            fill="none"
          />
          <circle cx="72" cy="60" r="4" fill="#FFECCC" />
          <circle cx="145" cy="58" r="4" fill="#FF8A9E" />
          <circle cx="255" cy="58" r="4" fill="#FFECCC" />
          <circle cx="328" cy="60" r="4" fill="#FF8A9E" />
          {/* Lawn hill & cozy blanket */}
          <path d="M0 198Q200 172 400 198V280H0V198Z" fill="#4A3E56" />
          <ellipse cx="200" cy="242" rx="90" ry="22" fill="#FF8A9E" fillOpacity="0.45" />
          {/* Couple leaning together watching movie + popcorn bucket */}
          <circle cx="182" cy="208" r="13" fill="#4A3E3D" />
          <path d="M164 252C164 230 172 222 184 222C196 222 202 230 202 252" fill="#FFECCC" />
          <circle cx="212" cy="212" r="12.5" fill="#554244" />
          <path d="M196 252C196 232 203 224 214 224C225 224 232 232 232 252" fill="#FF8A9E" />
          {/* Popcorn bucket */}
          <rect x="242" y="224" width="22" height="26" rx="4" fill="#FFFDF8" stroke="#FF6584" strokeWidth="2" />
          <circle cx="248" cy="222" r="5" fill="#FFECCC" />
          <circle cx="255" cy="221" r="5.5" fill="#FDE2B3" />
        </svg>
      );

    case 'snow_fireworks':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="snowNightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2F3B59" />
              <stop offset="65%" stopColor="#526488" />
              <stop offset="100%" stopColor="#94A5C4" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#snowNightSky)" />
          {/* Pastel Fireworks Burst 1 (Left-Center) */}
          <circle cx="135" cy="86" r="6" fill="#FFECCC" />
          <line x1="135" y1="48" x2="135" y2="68" stroke="#FF8A9E" strokeWidth="3" strokeLinecap="round" />
          <line x1="135" y1="104" x2="135" y2="124" stroke="#FF8A9E" strokeWidth="3" strokeLinecap="round" />
          <line x1="97" y1="86" x2="117" y2="86" stroke="#FFECCC" strokeWidth="3" strokeLinecap="round" />
          <line x1="153" y1="86" x2="173" y2="86" stroke="#FFECCC" strokeWidth="3" strokeLinecap="round" />
          <line x1="108" y1="59" x2="122" y2="73" stroke="#FF6584" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="148" y1="99" x2="162" y2="113" stroke="#FF6584" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="162" y1="59" x2="148" y2="73" stroke="#FF6584" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="122" y1="99" x2="108" y2="113" stroke="#FF6584" strokeWidth="2.8" strokeLinecap="round" />
          {/* Pastel Fireworks Burst 2 (Right) */}
          <circle cx="272" cy="68" r="5" fill="#FFFDF8" />
          <line x1="272" y1="38" x2="272" y2="54" stroke="#FFECCC" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="272" y1="82" x2="272" y2="98" stroke="#FFECCC" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="242" y1="68" x2="258" y2="68" stroke="#FF8A9E" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="286" y1="68" x2="302" y2="68" stroke="#FF8A9E" strokeWidth="2.5" strokeLinecap="round" />
          {/* Falling snowflakes */}
          <circle cx="62" cy="54" r="3" fill="#FFFDF8" fillOpacity="0.85" />
          <circle cx="88" cy="138" r="3.5" fill="#FFFDF8" fillOpacity="0.8" />
          <circle cx="210" cy="48" r="3" fill="#FFFDF8" fillOpacity="0.9" />
          <circle cx="226" cy="126" r="4" fill="#FFFDF8" fillOpacity="0.85" />
          <circle cx="338" cy="108" r="3.5" fill="#FFFDF8" fillOpacity="0.85" />
          {/* Snowy ground & cute snowman with scarf */}
          <path d="M0 196Q130 180 260 196T400 190V280H0V196Z" fill="#FFFDF8" />
          <path d="M0 218Q200 202 400 220V280H0V218Z" fill="#FFF5F7" />
          {/* Snowman */}
          <circle cx="200" cy="214" r="28" fill="#FFFFFF" stroke="#F5E8E0" strokeWidth="2.5" />
          <circle cx="200" cy="174" r="20" fill="#FFFFFF" stroke="#F5E8E0" strokeWidth="2.5" />
          <rect x="184" y="188" width="32" height="8" rx="4" fill="#FF6584" />
          <rect x="204" y="192" width="8" height="18" rx="4" fill="#FF8A9E" />
          <circle cx="193" cy="171" r="2.2" fill="#4A3E3D" />
          <circle cx="207" cy="171" r="2.2" fill="#4A3E3D" />
          <circle cx="189" cy="176" r="3.5" fill="#FF8A9E" fillOpacity="0.6" />
          <circle cx="211" cy="176" r="3.5" fill="#FF8A9E" fillOpacity="0.6" />
        </svg>
      );

    case 'sakura_train':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="400" height="280" fill="#FFF6F8" />
          {/* Soft spring sky & distant sea horizon */}
          <rect y="168" width="400" height="44" fill="#CBE4F9" fillOpacity="0.65" />
          {/* Fluffy clouds */}
          <ellipse cx="95" cy="64" rx="42" ry="18" fill="#FFFDF8" />
          <ellipse cx="122" cy="68" rx="32" ry="14" fill="#FFFDF8" />
          <ellipse cx="305" cy="56" rx="46" ry="18" fill="#FFFDF8" />
          {/* Cream & Mint Vintage Coastal Train */}
          <rect
            x="48"
            y="118"
            width="304"
            height="86"
            rx="22"
            fill="#FFFDF8"
            stroke="#E8D5CE"
            strokeWidth="3"
          />
          <path
            d="M48 164H352V182C352 194 342 204 330 204H70C58 204 48 194 48 182V164Z"
            fill="#9BD6C2"
          />
          <line x1="48" y1="164" x2="352" y2="164" stroke="#FFECCC" strokeWidth="5" />
          {/* Train Windows */}
          <rect x="74" y="130" width="48" height="26" rx="7" fill="#FFF0F4" stroke="#F2D5DD" strokeWidth="2" />
          <rect x="138" y="130" width="54" height="26" rx="7" fill="#FFF0F4" stroke="#F2D5DD" strokeWidth="2" />
          <rect x="208" y="130" width="54" height="26" rx="7" fill="#FFF0F4" stroke="#F2D5DD" strokeWidth="2" />
          <rect x="278" y="130" width="48" height="26" rx="7" fill="#FFF0F4" stroke="#F2D5DD" strokeWidth="2" />
          {/* Embankment & Rails */}
          <rect y="204" width="400" height="76" fill="#FDE2B3" fillOpacity="0.55" />
          <line x1="0" y1="210" x2="400" y2="210" stroke="#8C7B7A" strokeWidth="3" />
          {/* Blooming Sakura Branch Top Left & Floating Petals */}
          <circle cx="42" cy="36" r="36" fill="#FFB8C9" fillOpacity="0.65" />
          <circle cx="82" cy="24" r="28" fill="#FF8A9E" fillOpacity="0.55" />
          <ellipse cx="165" cy="76" rx="7" ry="4" transform="rotate(-22 165 76)" fill="#FF8A9E" />
          <ellipse cx="238" cy="92" rx="6" ry="3.5" transform="rotate(18 238 92)" fill="#FFA3B3" />
          <ellipse cx="290" cy="84" rx="7" ry="4" transform="rotate(-15 290 84)" fill="#FF8A9E" />
          <ellipse cx="120" cy="102" rx="5.5" ry="3" transform="rotate(28 120 102)" fill="#FFB8C9" />
        </svg>
      );

    case 'camping_starlight':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="campSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#354458" />
              <stop offset="65%" stopColor="#5A6E7F" />
              <stop offset="100%" stopColor="#92A8B3" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#campSky)" />
          {/* Stars & Milky Way */}
          <circle cx="76" cy="48" r="2.5" fill="#FFECCC" />
          <circle cx="148" cy="34" r="3" fill="#FFFDF8" />
          <circle cx="232" cy="52" r="2" fill="#FFECCC" />
          <circle cx="318" cy="40" r="2.8" fill="#FFFDF8" />
          {/* Soft pine trees silhouette */}
          <path d="M55 110L25 190H85L55 110Z" fill="#465C56" />
          <path d="M92 128L66 190H118L92 128Z" fill="#557068" />
          <path d="M335 114L305 190H365L335 114Z" fill="#465C56" />
          {/* Grassy meadow */}
          <path d="M0 185Q200 172 400 186V280H0V185Z" fill="#6D8B74" />
          {/* Creamy A-Frame Glamping Tent */}
          <path
            d="M196 102L118 208H274L196 102Z"
            fill="#FFFDF8"
            stroke="#FDE2B3"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Warm glowing tent entrance */}
          <path d="M196 142L164 208H228L196 142Z" fill="#FFECCC" />
          <path
            d="M196 178C196 178 184 168 184 160C184 155 188 152 192 152C194 152 196 155 196 155C196 155 198 152 200 152C204 152 208 155 208 160C208 168 196 178 196 178Z"
            fill="#FF8A9E"
          />
          {/* Cozy campfire in front */}
          <rect x="284" y="232" width="36" height="7" rx="3.5" transform="rotate(-12 284 232)" fill="#7A5C58" />
          <rect x="284" y="226" width="36" height="7" rx="3.5" transform="rotate(14 284 226)" fill="#8C6D68" />
          <path d="M302 196C312 208 312 222 302 228C292 222 292 208 302 196Z" fill="#FF8A9E" />
          <path d="M302 206C307 214 307 222 302 226C297 222 297 214 302 206Z" fill="#FFECCC" />
        </svg>
      );

    case 'bookshop_rain':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="400" height="280" fill="#FDF6EC" />
          {/* Arched Rain Window */}
          <path
            d="M72 192V96C72 56 108 28 152 28C196 28 232 56 232 96V192H72Z"
            fill="#DCEAF5"
            stroke="#E5D3C5"
            strokeWidth="5"
          />
          <line x1="152" y1="28" x2="152" y2="192" stroke="#E5D3C5" strokeWidth="4" />
          <line x1="72" y1="116" x2="232" y2="116" stroke="#E5D3C5" strokeWidth="4" />
          {/* Gentle diagonal rain streaks outside window */}
          <line x1="108" y1="58" x2="98" y2="78" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="132" y1="78" x2="122" y2="98" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="186" y1="62" x2="176" y2="82" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="118" y1="138" x2="108" y2="158" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
          <line x1="194" y1="134" x2="184" y2="154" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
          {/* Warm vintage desk lamp on right */}
          <rect x="304" y="130" width="8" height="62" rx="4" fill="#C9A88F" />
          <ellipse cx="308" cy="192" rx="24" ry="6" fill="#C9A88F" />
          <path d="M276 134L292 94H324L340 134H276Z" fill="#FFECCC" stroke="#F2C98A" strokeWidth="2.5" />
          {/* Warm lamp light cone */}
          <path d="M282 134L250 220H366L334 134H282Z" fill="#FFECCC" fillOpacity="0.32" />
          {/* Wooden Window Sill & Stacked Books */}
          <rect y="192" width="400" height="88" fill="#F4E5D6" />
          <rect x="92" y="198" width="96" height="16" rx="5" fill="#FF8A9E" />
          <rect x="100" y="182" width="82" height="16" rx="5" fill="#9BD6C2" />
          {/* Open Handbook & Steaming Tea Mug */}
          <rect x="212" y="180" width="42" height="36" rx="10" fill="#FFFDF8" stroke="#E5D3C5" strokeWidth="2" />
          <path
            d="M233 168C233 168 225 160 225 154C225 150 228 148 230 148C232 148 233 150 233 150C233 150 234 148 236 148C238 148 241 150 241 154C241 160 233 168 233 168Z"
            fill="#FF6584"
          />
        </svg>
      );

    case 'ferris_wheel':
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="twilightFerris" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5D5E0" />
              <stop offset="55%" stopColor="#FFECCC" />
              <stop offset="100%" stopColor="#FFF5F7" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#twilightFerris)" />
          {/* Ferris Wheel Support Legs */}
          <line x1="200" y1="138" x2="146" y2="264" stroke="#C799A6" strokeWidth="5" strokeLinecap="round" />
          <line x1="200" y1="138" x2="254" y2="264" stroke="#C799A6" strokeWidth="5" strokeLinecap="round" />
          {/* Outer & Inner Wheel Rings */}
          <circle cx="200" cy="138" r="84" stroke="#FFFDF8" strokeWidth="5" />
          <circle cx="200" cy="138" r="84" stroke="#FF8A9E" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="200" cy="138" r="52" stroke="#FFFDF8" strokeWidth="2.5" />
          {/* Spokes */}
          <line x1="200" y1="54" x2="200" y2="222" stroke="#FFFDF8" strokeWidth="2" />
          <line x1="116" y1="138" x2="284" y2="138" stroke="#FFFDF8" strokeWidth="2" />
          <line x1="141" y1="79" x2="259" y2="197" stroke="#FFFDF8" strokeWidth="2" />
          <line x1="259" y1="79" x2="141" y2="197" stroke="#FFFDF8" strokeWidth="2" />
          {/* Pastel Gondola Cabins */}
          <rect x="188" y="42" width="24" height="20" rx="8" fill="#FF6584" stroke="#FFFDF8" strokeWidth="2" />
          <rect x="188" y="214" width="24" height="20" rx="8" fill="#9BD6C2" stroke="#FFFDF8" strokeWidth="2" />
          <rect x="104" y="128" width="24" height="20" rx="8" fill="#FFECCC" stroke="#FFFDF8" strokeWidth="2" />
          <rect x="272" y="128" width="24" height="20" rx="8" fill="#FF8A9E" stroke="#FFFDF8" strokeWidth="2" />
          <rect x="129" y="69" width="22" height="18" rx="7" fill="#9BD6C2" stroke="#FFFDF8" strokeWidth="2" />
          <rect x="249" y="69" width="22" height="18" rx="7" fill="#FFECCC" stroke="#FFFDF8" strokeWidth="2" />
          {/* Center Hub Heart */}
          <circle cx="200" cy="138" r="16" fill="#FFFDF8" stroke="#FF8A9E" strokeWidth="2.5" />
          <path
            d="M200 145C200 145 192 139 192 134C192 131.5 194 130 196.5 130C198 130 200 132 200 132C200 132 202 130 203.5 130C206 130 208 131.5 208 134C208 139 200 145 200 145Z"
            fill="#FF6584"
          />
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="400" height="280" fill="#FFF0EF" />
          <circle cx="200" cy="140" r="88" fill="#FFFDF8" stroke="#F5E8E0" strokeWidth="2.5" />
          {/* Matching couple mugs */}
          <rect x="142" y="118" width="48" height="54" rx="14" fill="#FFECCC" stroke="#FDE2B3" strokeWidth="2" />
          <rect x="208" y="118" width="48" height="54" rx="14" fill="#FF8A9E" fillOpacity="0.8" />
          <path
            d="M200 104C200 104 185 92 185 82C185 76 190 72 195 72C198 72 200 75 200 75C200 75 202 72 205 72C210 72 215 76 215 82C215 92 200 104 200 104Z"
            fill="#FF6584"
          />
        </svg>
      );
  }
};


export const POLAROID_FRAME_CATALOG: Array<{
  id: PolaroidFrameStyle;
  shortLabel: string;
  name: string;
}> = [
  { id: 'classic_cream', shortLabel: '留白', name: '纯粹留白' },
  { id: 'washi_tape', shortLabel: '胶带', name: '手绘胶带' },
  { id: 'doodle_sketch', shortLabel: '涂鸦', name: '涂鸦边框' },
  { id: 'date_stamp', shortLabel: '印章', name: '纪念邮戳' },
  { id: 'lace_ribbon', shortLabel: '蝴蝶结', name: '蕾丝丝带' },
  { id: 'film_diary', shortLabel: '画报', name: '胶片杂志' },
  { id: 'cherry_blossom', shortLabel: '樱花', name: '樱花微风' },
  { id: 'starry_sparkle', shortLabel: '星月', name: '星月夜曲' },
  { id: 'film_sprocket', shortLabel: '胶卷', name: '复古胶卷' },
  { id: 'love_ticket', shortLabel: '票根', name: '心动票根' },
  { id: 'cat_ears', shortLabel: '猫耳', name: '萌宠猫耳' },
  { id: 'botanical_leaf', shortLabel: '森系', name: '森系绿意' },
  { id: 'magazine_cover', shortLabel: '封面', name: '时尚封面' },
  { id: 'gingham_picnic', shortLabel: '格纹', name: '奶油格纹' },
  { id: 'wax_seal', shortLabel: '火漆', name: '火漆信封' },
  { id: 'music_player', shortLabel: '唱片', name: '心动歌单' },
  { id: 'seaside_shell', shortLabel: '海风', name: '橘子海贝' },
  { id: 'postcard_airmail', shortLabel: '邮简', name: '航空明信片' },
];

/**
 * Hand-Drawn Magazine Decorative Frame Overlay for Polaroid Photos
 * Supports Washi tape corners, doodle borders, vintage date stamps, lace ribbons, and film strips.
 */
export const PolaroidFrameOverlay: React.FC<{
  frameStyle?: PolaroidFrameStyle;
  dateText?: string;
  compact?: boolean;
}> = ({ frameStyle = 'classic_cream', dateText = '2026.11.03', compact = false }) => {
  if (!frameStyle || frameStyle === 'classic_cream') {
    return null;
  }

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      data-testid={`polaroid-frame-overlay-${frameStyle}`}
    >
      {frameStyle === 'washi_tape' && (
        <g>
          {/* Top-Left Strawberry Polka-Dot Washi Tape */}
          <g transform="translate(-14, 18) rotate(-32)">
            <rect
              x="0"
              y="0"
              width="116"
              height="28"
              rx="3"
              fill="#FF9EB0"
              fillOpacity="0.82"
              stroke="#FFFDF8"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <circle cx="20" cy="10" r="3" fill="#FFFDF8" fillOpacity="0.85" />
            <circle cx="42" cy="18" r="3" fill="#FFFDF8" fillOpacity="0.85" />
            <circle cx="64" cy="9" r="3" fill="#FFFDF8" fillOpacity="0.85" />
            <circle cx="86" cy="18" r="3" fill="#FFFDF8" fillOpacity="0.85" />
            <circle cx="102" cy="10" r="2.5" fill="#FFFDF8" fillOpacity="0.85" />
          </g>

          {/* Bottom-Right Creamy Apricot Checkered Washi Tape */}
          <g transform="translate(306, 278) rotate(-34)">
            <rect
              x="0"
              y="0"
              width="116"
              height="28"
              rx="3"
              fill="#FFE09E"
              fillOpacity="0.86"
              stroke="#FFFDF8"
              strokeWidth="1.5"
            />
            <line x1="0" y1="14" x2="116" y2="14" stroke="#F5B963" strokeWidth="1.2" strokeOpacity="0.55" />
            <line x1="24" y1="0" x2="24" y2="28" stroke="#F5B963" strokeWidth="1.2" strokeOpacity="0.55" />
            <line x1="52" y1="0" x2="52" y2="28" stroke="#F5B963" strokeWidth="1.2" strokeOpacity="0.55" />
            <line x1="80" y1="0" x2="80" y2="28" stroke="#F5B963" strokeWidth="1.2" strokeOpacity="0.55" />
          </g>

          {/* Subtle inner hand-drawn cream frame */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="12"
            stroke="#FFFDF8"
            strokeWidth="2"
            strokeOpacity="0.78"
          />
        </g>
      )}

      {frameStyle === 'doodle_sketch' && (
        <g>
          {/* Hand-drawn dashed doodle border */}
          <rect
            x="12"
            y="12"
            width="376"
            height="276"
            rx="16"
            stroke="#FFFDF8"
            strokeWidth="3"
            strokeDasharray="10 7"
            strokeLinecap="round"
          />
          <rect
            x="16"
            y="16"
            width="368"
            height="268"
            rx="14"
            stroke="#FF8A9E"
            strokeWidth="1.8"
            strokeDasharray="6 9"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          {/* Top-left doodle heart */}
          <path
            d="M34 42C34 42 22 33 22 25C22 20 26 17 30 17C32.5 17 34 19.5 34 19.5C34 19.5 35.5 17 38 17C42 17 46 20 46 25C46 33 34 42 34 42Z"
            fill="#FF6584"
            stroke="#FFFDF8"
            strokeWidth="2"
          />
          {/* Top-right sparkle star */}
          <path
            d="M366 18L369 27L378 30L369 33L366 42L363 33L354 30L363 27L366 18Z"
            fill="#FFECCC"
            stroke="#FFFDF8"
            strokeWidth="1.5"
          />
          {/* Bottom-left little daisy flower */}
          <g transform="translate(34, 266)">
            <circle cx="0" cy="-7" r="4.5" fill="#FFFDF8" />
            <circle cx="7" cy="0" r="4.5" fill="#FFFDF8" />
            <circle cx="0" cy="7" r="4.5" fill="#FFFDF8" />
            <circle cx="-7" cy="0" r="4.5" fill="#FFFDF8" />
            <circle cx="0" cy="0" r="4.2" fill="#FFCA68" />
          </g>
          {/* Bottom-right twin hearts */}
          <path
            d="M364 274C364 274 355 267 355 261C355 257.5 358 255 361 255C362.8 255 364 257 364 257C364 257 365.2 255 367 255C370 255 373 257.5 373 261C373 267 364 274 364 274Z"
            fill="#FF8A9E"
            stroke="#FFFDF8"
            strokeWidth="1.8"
          />
        </g>
      )}

      {frameStyle === 'date_stamp' && (
        <g>
          {/* Subtle vintage frame border */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="12"
            stroke="#FFFDF8"
            strokeWidth="2"
            strokeOpacity="0.85"
          />
          {/* Vintage Postmark Cancellation Waves & Circular Ink Stamp at Bottom-Right */}
          <g transform={compact ? 'translate(232, 202) scale(0.92)' : 'translate(226, 198)'}>
            {/* Cancellation wavy lines */}
            <path
              d="M4 34Q18 28 32 34T60 34"
              stroke="#9E3E51"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.78"
            />
            <path
              d="M0 44Q14 38 28 44T56 44"
              stroke="#9E3E51"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.78"
            />
            <path
              d="M6 54Q20 48 34 54T62 54"
              stroke="#9E3E51"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.78"
            />

            {/* Stamp backing badge */}
            <rect
              x="54"
              y="16"
              width="106"
              height="62"
              rx="12"
              fill="#FFFDF8"
              fillOpacity="0.92"
              stroke="#D96B82"
              strokeWidth="2"
              strokeDasharray="4 2"
            />
            <text
              x="107"
              y="38"
              textAnchor="middle"
              fill="#9E3E51"
              fontFamily="Plus Jakarta Sans, monospace"
              fontWeight="700"
              fontSize="11"
              letterSpacing="1.2"
            >
              SWEET · STAMP
            </text>
            <line
              x1="66"
              y1="45"
              x2="148"
              y2="45"
              stroke="#F2C6D0"
              strokeWidth="1.2"
            />
            <text
              x="107"
              y="63"
              textAnchor="middle"
              fill="#7A3E4B"
              fontFamily="JetBrains Mono, Plus Jakarta Sans, monospace"
              fontWeight="700"
              fontSize="13"
            >
              {dateText}
            </text>
          </g>
        </g>
      )}

      {frameStyle === 'lace_ribbon' && (
        <g>
          {/* Scalloped Lace Inner Frame */}
          <rect
            x="12"
            y="12"
            width="376"
            height="276"
            rx="16"
            stroke="#FFFDF8"
            strokeWidth="3.5"
          />
          <rect
            x="18"
            y="18"
            width="364"
            height="264"
            rx="12"
            stroke="#FFD6DF"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          {/* Top-Center Hand-Drawn Strawberry Ribbon Bow */}
          <g transform="translate(200, 16)">
            <path
              d="M0 4C-14 -10 -30 -6 -28 6C-26 16 -10 12 0 4Z"
              fill="#FF8A9E"
              stroke="#FFFDF8"
              strokeWidth="2"
            />
            <path
              d="M0 4C14 -10 30 -6 28 6C26 16 10 12 0 4Z"
              fill="#FF8A9E"
              stroke="#FFFDF8"
              strokeWidth="2"
            />
            <path
              d="M-3 6L-16 24L-8 22L-1 10"
              fill="#FF6584"
            />
            <path
              d="M3 6L16 24L8 22L1 10"
              fill="#FF6584"
            />
            <circle cx="0" cy="4" r="5" fill="#FFECCC" stroke="#FFFDF8" strokeWidth="1.8" />
          </g>
        </g>
      )}

      {frameStyle === 'film_diary' && (
        <g>
          {/* Editorial Magazine Border & Corner Brackets */}
          <rect
            x="14"
            y="14"
            width="372"
            height="272"
            rx="8"
            stroke="#FFFDF8"
            strokeWidth="2"
            strokeOpacity="0.9"
          />
          {/* Corner editorial viewfinder brackets */}
          <path d="M24 42V24H42" stroke="#FFECCC" strokeWidth="3" strokeLinecap="round" />
          <path d="M376 42V24H358" stroke="#FFECCC" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 258V276H42" stroke="#FFECCC" strokeWidth="3" strokeLinecap="round" />
          <path d="M376 258V276H358" stroke="#FFECCC" strokeWidth="3" strokeLinecap="round" />
          {/* Editorial Magazine Header Watermark Stamp */}
          <text
            x="200"
            y="34"
            textAnchor="middle"
            fill="#FFFDF8"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="11"
            letterSpacing="3"
          >
            CREAMY JOURNAL · {dateText}
          </text>
        </g>
      )}

      {frameStyle === 'cherry_blossom' && (
        <g>
          {/* Airy Soft Blush Inner Frame */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="16"
            stroke="#FFFDF8"
            strokeWidth="2.5"
            strokeOpacity="0.88"
          />
          <rect
            x="15"
            y="15"
            width="370"
            height="270"
            rx="13"
            stroke="#FFC5D3"
            strokeWidth="1.4"
            strokeOpacity="0.8"
          />
          {/* Top-Left 5-Petal Cherry Blossom */}
          <g transform="translate(34, 34)">
            <ellipse cx="0" cy="-11" rx="5.5" ry="9" fill="#FFB7C8" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="10.5" cy="-3.5" rx="5.5" ry="9" transform="rotate(72)" fill="#FFC8D6" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="6.5" cy="9" rx="5.5" ry="9" transform="rotate(144)" fill="#FFB7C8" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="-6.5" cy="9" rx="5.5" ry="9" transform="rotate(216)" fill="#FFC8D6" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="-10.5" cy="-3.5" rx="5.5" ry="9" transform="rotate(288)" fill="#FFB7C8" stroke="#FFFDF8" strokeWidth="1.3" />
            <circle cx="0" cy="0" r="4" fill="#FFE6A8" stroke="#FFFDF8" strokeWidth="1.2" />
          </g>
          {/* Floating Petals */}
          <path d="M68 24C74 20 80 25 76 31C72 34 65 30 68 24Z" fill="#FFD1DC" stroke="#FFFDF8" strokeWidth="1" />
          <path d="M350 48C356 44 362 50 358 55C353 58 347 54 350 48Z" fill="#FFD1DC" stroke="#FFFDF8" strokeWidth="1" />
          {/* Bottom-Right Smaller Sakura */}
          <g transform="translate(364, 264) scale(0.86)">
            <ellipse cx="0" cy="-11" rx="5.5" ry="9" fill="#FFC8D6" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="10.5" cy="-3.5" rx="5.5" ry="9" transform="rotate(72)" fill="#FFB7C8" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="6.5" cy="9" rx="5.5" ry="9" transform="rotate(144)" fill="#FFC8D6" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="-6.5" cy="9" rx="5.5" ry="9" transform="rotate(216)" fill="#FFB7C8" stroke="#FFFDF8" strokeWidth="1.3" />
            <ellipse cx="-10.5" cy="-3.5" rx="5.5" ry="9" transform="rotate(288)" fill="#FFC8D6" stroke="#FFFDF8" strokeWidth="1.3" />
            <circle cx="0" cy="0" r="4" fill="#FFE6A8" stroke="#FFFDF8" strokeWidth="1.2" />
          </g>
          <path d="M324 272C330 268 336 273 332 279C328 282 321 278 324 272Z" fill="#FFB7C8" stroke="#FFFDF8" strokeWidth="1" />
        </g>
      )}

      {frameStyle === 'starry_sparkle' && (
        <g>
          {/* Champagne Gold Double Hairline Border */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="14"
            stroke="#FFF4CC"
            strokeWidth="2"
            strokeOpacity="0.92"
          />
          <rect
            x="16"
            y="16"
            width="368"
            height="268"
            rx="10"
            stroke="#FFE08C"
            strokeWidth="1"
            strokeDasharray="4 6"
            strokeOpacity="0.8"
          />
          {/* Top-Right Crescent Moon & Twinkle Star */}
          <path
            d="M362 24C353 25 347 33 349 42C351 50 359 55 367 52C360 51 355 46 355 39C355 32 358 27 362 24Z"
            fill="#FFE69A"
            stroke="#FFFDF8"
            strokeWidth="1.4"
          />
          <path
            d="M334 25L336.5 31.5L343 34L336.5 36.5L334 43L331.5 36.5L325 34L331.5 31.5L334 25Z"
            fill="#FFFDF8"
          />
          {/* Bottom-Left Sparkle Cluster */}
          <path
            d="M32 248L35 257L44 260L35 263L32 272L29 263L20 260L29 257L32 248Z"
            fill="#FFE69A"
            stroke="#FFFDF8"
            strokeWidth="1.2"
          />
          <circle cx="52" cy="270" r="2.6" fill="#FFFDF8" />
          <circle cx="28" cy="30" r="2.4" fill="#FFE69A" />
          <circle cx="44" cy="24" r="1.8" fill="#FFFDF8" />
        </g>
      )}

      {frameStyle === 'film_sprocket' && (
        <g>
          {/* Top & Bottom 35mm Vintage Film Sprocket Strips */}
          <rect x="0" y="0" width="400" height="28" fill="#3A282D" fillOpacity="0.82" />
          <rect x="0" y="272" width="400" height="28" fill="#3A282D" fillOpacity="0.82" />
          {[16, 48, 80, 112, 144, 176, 208, 240, 272, 304, 336, 368].map((px) => (
            <g key={px}>
              <rect x={px} y="7" width="16" height="12" rx="2.5" fill="#FFFDF8" fillOpacity="0.88" />
              <rect x={px} y="281" width="16" height="12" rx="2.5" fill="#FFFDF8" fillOpacity="0.88" />
            </g>
          ))}
          {/* Film Frame Edge Code */}
          {!compact && (
            <text
              x="200"
              y="265"
              textAnchor="middle"
              fill="#FFD584"
              fillOpacity="0.95"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fontSize="10"
              letterSpacing="2.2"
            >
              CREAMY 400 · {dateText}
            </text>
          )}
        </g>
      )}

      {frameStyle === 'love_ticket' && (
        <g>
          {/* Vintage Admit-Two Couple Ticket Border */}
          <path
            d="M22 10H378A12 12 0 0 0 390 22V278A12 12 0 0 0 378 290H22A12 12 0 0 0 10 278V22A12 12 0 0 0 22 10Z"
            stroke="#FFFDF8"
            strokeWidth="2.5"
          />
          <path
            d="M26 16H374A10 10 0 0 0 384 26V274A10 10 0 0 0 374 284H26A10 10 0 0 0 16 274V26A10 10 0 0 0 26 16Z"
            stroke="#F4A8B8"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {/* Bottom-Left Compact Ticket Stub Badge */}
          <g transform={compact ? 'translate(22, 242) scale(0.88)' : 'translate(24, 240)'}>
            <rect
              x="0"
              y="0"
              width="124"
              height="34"
              rx="8"
              fill="#FFFDF8"
              fillOpacity="0.92"
              stroke="#E78FA2"
              strokeWidth="1.5"
            />
            <line x1="88" y1="5" x2="88" y2="29" stroke="#F4C7D2" strokeWidth="1.2" strokeDasharray="3 2" />
            <text
              x="44"
              y="21"
              textAnchor="middle"
              fill="#9E3E51"
              fontFamily="Plus Jakarta Sans, monospace"
              fontWeight="700"
              fontSize="10"
              letterSpacing="1"
            >
              ADMIT TWO
            </text>
            <path
              d="M106 23C106 23 99 18 99 13.5C99 11 101 9.5 103 9.5C104.5 9.5 106 11 106 11C106 11 107.5 9.5 109 9.5C111 9.5 113 11 113 13.5C113 18 106 23 106 23Z"
              fill="#FF7B93"
            />
          </g>
        </g>
      )}

      {frameStyle === 'cat_ears' && (
        <g>
          {/* Soft Rounded Border */}
          <rect
            x="10"
            y="14"
            width="380"
            height="276"
            rx="20"
            stroke="#FFFDF8"
            strokeWidth="2.8"
          />
          {/* Left Creamy Cat Ear */}
          <path
            d="M36 22L52 2L72 18Z"
            fill="#FFFDF8"
            stroke="#F4B6C2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M44 18L53 7L64 16Z" fill="#FF9EB0" />
          {/* Right Creamy Cat Ear */}
          <path
            d="M328 18L348 2L364 22Z"
            fill="#FFFDF8"
            stroke="#F4B6C2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M336 16L347 7L356 18Z" fill="#FF9EB0" />
          {/* Cute Bottom-Right Paw Print */}
          <g transform="translate(362, 266)" fill="#FFFDF8" fillOpacity="0.9">
            <ellipse cx="0" cy="4" rx="7" ry="5.5" stroke="#FF9EB0" strokeWidth="1.2" />
            <circle cx="-7" cy="-4" r="2.6" stroke="#FF9EB0" strokeWidth="1.1" />
            <circle cx="0" cy="-7" r="2.7" stroke="#FF9EB0" strokeWidth="1.1" />
            <circle cx="7" cy="-4" r="2.6" stroke="#FF9EB0" strokeWidth="1.1" />
          </g>
        </g>
      )}

      {frameStyle === 'botanical_leaf' && (
        <g>
          {/* Sage Cream Border */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="14"
            stroke="#FFFDF8"
            strokeWidth="2.4"
            strokeOpacity="0.9"
          />
          {/* Top-Right Fresh Sage Vine Leaves */}
          <g transform="translate(352, 28)">
            <path d="M22 -8Q4 4 -12 20" stroke="#7BAE8F" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="12" cy="-2" rx="9" ry="4.5" transform="rotate(-35 12 -2)" fill="#A8D5BA" stroke="#FFFDF8" strokeWidth="1.2" />
            <ellipse cx="0" cy="10" rx="8.5" ry="4" transform="rotate(-15 0 10)" fill="#8FC5A5" stroke="#FFFDF8" strokeWidth="1.2" />
            <ellipse cx="-10" cy="2" rx="7.5" ry="3.8" transform="rotate(35 -10 2)" fill="#BCE2CA" stroke="#FFFDF8" strokeWidth="1.2" />
            <circle cx="-13" cy="20" r="3.2" fill="#FFFDF8" />
            <circle cx="-13" cy="20" r="1.4" fill="#FFD166" />
          </g>
          {/* Bottom-Left Fresh Vine Accent */}
          <g transform="translate(36, 268)">
            <path d="M-16 10Q0 0 20 -12" stroke="#7BAE8F" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="-4" cy="2" rx="8.5" ry="4" transform="rotate(-25 -4 2)" fill="#A8D5BA" stroke="#FFFDF8" strokeWidth="1.2" />
            <ellipse cx="10" cy="-6" rx="8" ry="3.8" transform="rotate(20 10 -6)" fill="#8FC5A5" stroke="#FFFDF8" strokeWidth="1.2" />
            <circle cx="20" cy="-12" r="3" fill="#FFFDF8" />
            <circle cx="20" cy="-12" r="1.3" fill="#FFD166" />
          </g>
        </g>
      )}

      {frameStyle === 'magazine_cover' && (
        <g>
          {/* Editorial Fashion Magazine Hairline Rules & Masthead */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="4"
            stroke="#FFFDF8"
            strokeWidth="1.5"
            strokeOpacity="0.88"
          />
          <line x1="22" y1="42" x2="378" y2="42" stroke="#FFFDF8" strokeWidth="1" strokeOpacity="0.72" />
          <text
            x="200"
            y="33"
            textAnchor="middle"
            fill="#FFFDF8"
            fontFamily="Georgia, Times New Roman, serif"
            fontWeight="700"
            fontSize={compact ? '16' : '18'}
            letterSpacing="5"
          >
            VOGUE LOVE
          </text>
          {!compact && (
            <>
              <text
                x="26"
                y="272"
                fill="#FFFDF8"
                fillOpacity="0.9"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fontSize="9"
                letterSpacing="2"
              >
                SPECIAL ISSUE · {dateText}
              </text>
              {/* Clean Editorial Issue Barcode Motif */}
              <g transform="translate(338, 256)" fill="#FFFDF8" fillOpacity="0.88">
                <rect x="0" y="0" width="2" height="18" />
                <rect x="4" y="0" width="1.2" height="18" />
                <rect x="7.5" y="0" width="3" height="18" />
                <rect x="12.5" y="0" width="1.5" height="18" />
                <rect x="16" y="0" width="2.5" height="18" />
                <rect x="20.5" y="0" width="1.2" height="18" />
                <rect x="24" y="0" width="3" height="18" />
                <rect x="29" y="0" width="1.8" height="18" />
              </g>
            </>
          )}
        </g>
      )}

      {frameStyle === 'gingham_picnic' && (
        <g>
          {/* Warm Butter-Pink Checkered Corner Tabs & Cream Stitch Frame */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="14"
            stroke="#FFFDF8"
            strokeWidth="3"
          />
          <rect
            x="16"
            y="16"
            width="368"
            height="268"
            rx="10"
            stroke="#FFC7D4"
            strokeWidth="1.6"
            strokeDasharray="4 4"
          />
          {/* Top-Right Gingham Ribbon Patch */}
          <g transform="translate(314, -4) rotate(28)">
            <rect x="0" y="0" width="96" height="24" rx="4" fill="#FFCAD7" fillOpacity="0.85" stroke="#FFFDF8" strokeWidth="1.4" />
            <line x1="0" y1="8" x2="96" y2="8" stroke="#FFFDF8" strokeWidth="3" strokeOpacity="0.45" />
            <line x1="0" y1="16" x2="96" y2="16" stroke="#FF8FA7" strokeWidth="1.5" strokeOpacity="0.45" />
            <line x1="20" y1="0" x2="20" y2="24" stroke="#FFFDF8" strokeWidth="3" strokeOpacity="0.45" />
            <line x1="48" y1="0" x2="48" y2="24" stroke="#FF8FA7" strokeWidth="1.5" strokeOpacity="0.45" />
            <line x1="74" y1="0" x2="74" y2="24" stroke="#FFFDF8" strokeWidth="3" strokeOpacity="0.45" />
          </g>
          {/* Bottom-Left Matching Gingham Patch */}
          <g transform="translate(-14, 272) rotate(28)">
            <rect x="0" y="0" width="96" height="24" rx="4" fill="#FFE0B5" fillOpacity="0.88" stroke="#FFFDF8" strokeWidth="1.4" />
            <line x1="0" y1="10" x2="96" y2="10" stroke="#FFFDF8" strokeWidth="3" strokeOpacity="0.5" />
            <line x1="26" y1="0" x2="26" y2="24" stroke="#FFFDF8" strokeWidth="3" strokeOpacity="0.5" />
            <line x1="56" y1="0" x2="56" y2="24" stroke="#F4B266" strokeWidth="1.5" strokeOpacity="0.45" />
          </g>
        </g>
      )}

      {frameStyle === 'wax_seal' && (
        <g>
          {/* Vintage Stationery Double Rule Border */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="10"
            stroke="#FFFDF8"
            strokeWidth="2.4"
            strokeOpacity="0.92"
          />
          <rect
            x="16"
            y="16"
            width="368"
            height="268"
            rx="7"
            stroke="#F2D8C8"
            strokeWidth="1.1"
            strokeOpacity="0.85"
          />
          {/* Bottom-Right Burgundy Rose Wax Seal Stamp */}
          <g transform={compact ? 'translate(356, 256) scale(0.84)' : 'translate(352, 252)'}>
            <circle cx="0" cy="0" r="24" fill="#B83E58" fillOpacity="0.92" stroke="#FFFDF8" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="18" fill="#CF4D68" stroke="#F6BAC6" strokeWidth="1.1" />
            <path
              d="M0 9C0 9 -9 2.5 -9 -3.2C-9 -6.5 -6.2 -9 -3.2 -9C-1.2 -9 0 -7 0 -7C0 -7 1.2 -9 3.2 -9C6.2 -9 9 -6.5 9 -3.2C9 2.5 0 9 0 9Z"
              fill="#FFFDF8"
              fillOpacity="0.95"
            />
            <circle cx="-13" cy="-12" r="2" fill="#FFE6A8" fillOpacity="0.9" />
            <circle cx="15" cy="11" r="1.6" fill="#FFE6A8" fillOpacity="0.9" />
          </g>
        </g>
      )}

      {frameStyle === 'music_player' && (
        <g>
          {/* Subtle Album Art Hairline Frame */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="14"
            stroke="#FFFDF8"
            strokeWidth="2"
            strokeOpacity="0.82"
          />
          {/* Bottom Frosted Mini Music Bar */}
          <g transform="translate(22, 246)">
            <rect
              x="0"
              y="0"
              width="356"
              height="32"
              rx="16"
              fill="#3B282D"
              fillOpacity="0.56"
              stroke="#FFFDF8"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            {/* Spinning Vinyl Dot */}
            <circle cx="20" cy="16" r="8" fill="#1F1618" stroke="#FFD0DC" strokeWidth="1.4" />
            <circle cx="20" cy="16" r="2.4" fill="#FF8A9E" />
            {/* Track Progress Line */}
            <rect x="40" y="14.5" width="236" height="3" rx="1.5" fill="#FFFDF8" fillOpacity="0.3" />
            <rect x="40" y="14.5" width="142" height="3" rx="1.5" fill="#FF9EB0" />
            <circle cx="182" cy="16" r="4.2" fill="#FFFDF8" />
            {/* Sound Wave Bars & Play Icon */}
            <rect x="292" y="11" width="2.5" height="10" rx="1.2" fill="#FFD6DF" />
            <rect x="297" y="8" width="2.5" height="16" rx="1.2" fill="#FFFDF8" />
            <rect x="302" y="12" width="2.5" height="8" rx="1.2" fill="#FFD6DF" />
            <path d="M324 10.5L334 16L324 21.5Z" fill="#FFFDF8" />
          </g>
        </g>
      )}

      {frameStyle === 'seaside_shell' && (
        <g>
          {/* Sea-Mist Cream Border */}
          <rect
            x="10"
            y="10"
            width="380"
            height="280"
            rx="16"
            stroke="#FFFDF8"
            strokeWidth="2.4"
            strokeOpacity="0.92"
          />
          <rect
            x="16"
            y="16"
            width="368"
            height="268"
            rx="12"
            stroke="#B6E2EE"
            strokeWidth="1.4"
            strokeOpacity="0.82"
          />
          {/* Top-Left Minimal Scallop Shell */}
          <g transform="translate(34, 34)">
            <path
              d="M-14 4C-14 -8 0 -14 0 -14C0 -14 14 -8 14 4L6 10H-6Z"
              fill="#FFE4C4"
              stroke="#FFFDF8"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <line x1="0" y1="-13" x2="0" y2="9" stroke="#E5B68A" strokeWidth="1" />
            <line x1="0" y1="-12" x2="-7" y2="9" stroke="#E5B68A" strokeWidth="1" />
            <line x1="0" y1="-12" x2="7" y2="9" stroke="#E5B68A" strokeWidth="1" />
          </g>
          {/* Bottom-Right Pastel Starfish */}
          <g transform="translate(362, 262) rotate(-14)">
            <path
              d="M0 -14L3.8 -4.5L14 -4L6 2.5L8.8 12.5L0 6.8L-8.8 12.5L-6 2.5L-14 -4L-3.8 -4.5Z"
              fill="#FFB8A2"
              stroke="#FFFDF8"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
          <circle cx="332" cy="272" r="3" fill="#BCE7F2" stroke="#FFFDF8" strokeWidth="1" />
        </g>
      )}

      {frameStyle === 'postcard_airmail' && (
        <g>
          {/* Classic Airmail Alternating Rose & Sky Edge Border */}
          <rect
            x="8"
            y="8"
            width="384"
            height="284"
            rx="8"
            stroke="#FFFDF8"
            strokeWidth="5"
          />
          <rect
            x="8"
            y="8"
            width="384"
            height="284"
            rx="8"
            stroke="#FF8A9E"
            strokeWidth="3.2"
            strokeDasharray="12 18"
          />
          <rect
            x="8"
            y="8"
            width="384"
            height="284"
            rx="8"
            stroke="#7EC4DC"
            strokeWidth="3.2"
            strokeDasharray="12 18"
            strokeDashoffset="15"
          />
          {/* Top-Right Perforated Postage Corner Box */}
          <g transform={compact ? 'translate(332, 20) scale(0.88)' : 'translate(328, 20)'}>
            <rect
              x="0"
              y="0"
              width="48"
              height="56"
              rx="4"
              fill="#FFFDF8"
              fillOpacity="0.92"
              stroke="#D96B82"
              strokeWidth="1.4"
              strokeDasharray="3 2.5"
            />
            <path
              d="M24 34C24 34 15 27.5 15 21.5C15 18 17.8 15.5 20.8 15.5C22.8 15.5 24 17.5 24 17.5C24 17.5 25.2 15.5 27.2 15.5C30.2 15.5 33 18 33 21.5C33 27.5 24 34 24 34Z"
              fill="#FF8A9E"
            />
            <text
              x="24"
              y="47"
              textAnchor="middle"
              fill="#9E3E51"
              fontFamily="Plus Jakarta Sans, monospace"
              fontWeight="700"
              fontSize="8"
              letterSpacing="1"
            >
              AIR MAIL
            </text>
          </g>
        </g>
      )}
    </svg>
  );
};

/**
 * Mini Visual Swatch Thumbnail for the Polaroid Decorative Frame Picker
 */
export const PolaroidFrameSwatchIcon: React.FC<{
  frameStyle: PolaroidFrameStyle;
}> = ({ frameStyle }) => (
  <svg
    viewBox="0 0 48 38"
    className="w-9 h-7 rounded-md overflow-hidden shrink-0"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="48" height="38" rx="6" fill="#FFF5F7" />
    <rect x="4" y="4" width="40" height="30" rx="4" fill="#FFE8EE" />
    {frameStyle === 'classic_cream' && (
      <rect x="5" y="5" width="38" height="28" rx="3" stroke="#FFFDF8" strokeWidth="2" />
    )}
    {frameStyle === 'washi_tape' && (
      <>
        <path d="M2 12L14 2" stroke="#FF8A9E" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M34 36L46 26" stroke="#FFD678" strokeWidth="4.5" strokeLinecap="round" />
      </>
    )}
    {frameStyle === 'doodle_sketch' && (
      <>
        <rect
          x="6"
          y="6"
          width="36"
          height="26"
          rx="4"
          stroke="#FF6584"
          strokeWidth="1.8"
          strokeDasharray="3 2.5"
        />
        <circle cx="11" cy="11" r="2.5" fill="#FF6584" />
        <circle cx="37" cy="27" r="2.5" fill="#FFB84D" />
      </>
    )}
    {frameStyle === 'date_stamp' && (
      <>
        <rect
          x="18"
          y="18"
          width="24"
          height="13"
          rx="3"
          fill="#FFFDF8"
          stroke="#D96B82"
          strokeWidth="1.4"
        />
        <line x1="22" y1="24.5" x2="38" y2="24.5" stroke="#9E3E51" strokeWidth="1.6" strokeLinecap="round" />
      </>
    )}
    {frameStyle === 'lace_ribbon' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#FFFDF8" strokeWidth="2" strokeDasharray="2 2" />
        <circle cx="20" cy="7" r="3" fill="#FF6584" />
        <circle cx="28" cy="7" r="3" fill="#FF6584" />
        <circle cx="24" cy="7" r="2" fill="#FFECCC" />
      </>
    )}
    {frameStyle === 'film_diary' && (
      <>
        <path d="M8 13V8H13" stroke="#9E3E51" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M40 13V8H35" stroke="#9E3E51" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M8 25V30H13" stroke="#9E3E51" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M40 25V30H35" stroke="#9E3E51" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
    {frameStyle === 'cherry_blossom' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#FFC0CF" strokeWidth="1.6" />
        <circle cx="11" cy="11" r="3.5" fill="#FF9EB4" />
        <circle cx="11" cy="11" r="1.3" fill="#FFE6A8" />
        <circle cx="37" cy="27" r="3" fill="#FFB5C7" />
      </>
    )}
    {frameStyle === 'starry_sparkle' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#F3CA7A" strokeWidth="1.5" strokeDasharray="3 2" />
        <path d="M36 9C33 10 32 13 33 15.5C34 17.5 36.5 18 38 17C35 16.5 34.5 12 36 9Z" fill="#FFB84D" />
        <circle cx="12" cy="26" r="2.2" fill="#FFD166" />
      </>
    )}
    {frameStyle === 'film_sprocket' && (
      <>
        <rect x="4" y="4" width="40" height="6" fill="#4A353B" />
        <rect x="4" y="28" width="40" height="6" fill="#4A353B" />
        <rect x="9" y="5.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
        <rect x="18" y="5.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
        <rect x="27" y="5.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
        <rect x="35" y="5.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
        <rect x="9" y="29.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
        <rect x="18" y="29.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
        <rect x="27" y="29.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
        <rect x="35" y="29.5" width="4" height="3" rx="0.8" fill="#FFFDF8" />
      </>
    )}
    {frameStyle === 'love_ticket' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#E78FA2" strokeWidth="1.5" strokeDasharray="2.5 2" />
        <rect x="9" y="23" width="16" height="6" rx="2" fill="#FFFDF8" stroke="#E78FA2" strokeWidth="1" />
        <circle cx="21" cy="26" r="1.4" fill="#FF7B93" />
      </>
    )}
    {frameStyle === 'cat_ears' && (
      <>
        <rect x="6" y="8" width="36" height="24" rx="5" stroke="#FFFDF8" strokeWidth="1.8" />
        <path d="M10 9L14 3L19 9Z" fill="#FF9EB0" stroke="#FFFDF8" strokeWidth="1" />
        <path d="M29 9L34 3L38 9Z" fill="#FF9EB0" stroke="#FFFDF8" strokeWidth="1" />
      </>
    )}
    {frameStyle === 'botanical_leaf' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#B6DEC6" strokeWidth="1.6" />
        <ellipse cx="35" cy="11" rx="4.5" ry="2.2" transform="rotate(-30 35 11)" fill="#8FC5A5" />
        <ellipse cx="13" cy="27" rx="4.5" ry="2.2" transform="rotate(-25 13 27)" fill="#A8D5BA" />
      </>
    )}
    {frameStyle === 'magazine_cover' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="2" stroke="#FFFDF8" strokeWidth="1.4" />
        <line x1="12" y1="11" x2="36" y2="11" stroke="#9E3E51" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="10" y1="14" x2="38" y2="14" stroke="#D96B82" strokeWidth="0.9" />
        <rect x="31" y="25" width="7" height="4" fill="#9E3E51" fillOpacity="0.7" />
      </>
    )}
    {frameStyle === 'gingham_picnic' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#FFC7D4" strokeWidth="1.6" strokeDasharray="2.5 2" />
        <path d="M32 4L44 14" stroke="#FFAEC0" strokeWidth="4" strokeLinecap="round" />
        <path d="M4 24L16 34" stroke="#FFD699" strokeWidth="4" strokeLinecap="round" />
      </>
    )}
    {frameStyle === 'wax_seal' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="3" stroke="#FFFDF8" strokeWidth="1.6" />
        <circle cx="35" cy="25" r="5" fill="#B83E58" stroke="#FFFDF8" strokeWidth="1" />
        <circle cx="35" cy="25" r="1.8" fill="#FFFDF8" />
      </>
    )}
    {frameStyle === 'music_player' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#FFFDF8" strokeWidth="1.4" />
        <rect x="9" y="23" width="30" height="6" rx="3" fill="#4A353B" fillOpacity="0.75" />
        <circle cx="13" cy="26" r="1.8" fill="#FF8A9E" />
        <rect x="17" y="25.3" width="12" height="1.4" rx="0.7" fill="#FFFDF8" />
      </>
    )}
    {frameStyle === 'seaside_shell' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="4" stroke="#BCE4F0" strokeWidth="1.6" />
        <circle cx="12" cy="11" r="3" fill="#FFE0B5" stroke="#FFFDF8" strokeWidth="0.9" />
        <circle cx="36" cy="26" r="2.8" fill="#FFB8A2" stroke="#FFFDF8" strokeWidth="0.9" />
      </>
    )}
    {frameStyle === 'postcard_airmail' && (
      <>
        <rect x="6" y="6" width="36" height="26" rx="3" stroke="#FF8A9E" strokeWidth="1.8" strokeDasharray="4 4" />
        <rect x="6" y="6" width="36" height="26" rx="3" stroke="#7EC4DC" strokeWidth="1.8" strokeDasharray="4 4" strokeDashoffset="4" />
        <rect x="30" y="9" width="8" height="10" rx="1.5" fill="#FFFDF8" stroke="#D96B82" strokeWidth="0.9" />
      </>
    )}
  </svg>
);

/**
 * Hardware-accelerated CSSgram-inspired dual blend-mode color grading overlay.
 * Must be placed inside an `isolate overflow-hidden` photo container so blend
 * modes composite cleanly against photo pixels without affecting surroundings.
 */
export const PolaroidFilterLayers: React.FC<{
  filterStyle?: MemoryFilterStyle;
}> = ({ filterStyle }) => {
  const meta = resolveMemoryFilterMeta(filterStyle);
  return (
    <>
      {meta.underlayBg && (
        <span
          aria-hidden="true"
          style={{
            background: meta.underlayBg,
            mixBlendMode: meta.underlayBlend,
            opacity: meta.underlayOpacity ?? 1,
          }}
          className="pointer-events-none absolute inset-0"
        />
      )}
      {meta.overlayBg && (
        <span
          aria-hidden="true"
          style={{
            background: meta.overlayBg,
            mixBlendMode: meta.overlayBlend,
            opacity: meta.overlayOpacity ?? 1,
          }}
          className="pointer-events-none absolute inset-0"
        />
      )}
      <span
        aria-hidden="true"
        style={{ boxShadow: meta.vignetteShadow }}
        className="pointer-events-none absolute inset-0"
      />
    </>
  );
};

/**
 * Miniature swatch preview for filter picker — uses the user's real photo
 * (when available) so every CSSgram editorial grade is previewed live.
 */
export const PolaroidFilterSwatchThumb: React.FC<{
  filterStyle: MemoryFilterStyle;
  previewSrc?: string;
  sizeClass?: string;
}> = ({ filterStyle, previewSrc, sizeClass = 'w-9 h-9' }) => {
  const meta = resolveMemoryFilterMeta(filterStyle);
  return (
    <span
      aria-hidden="true"
      style={!previewSrc ? { background: meta.swatchBg } : undefined}
      className={`relative ${sizeClass} rounded-xl isolate overflow-hidden border border-white shadow-xs shrink-0 block bg-[#FFF5F7]`}
    >
      {previewSrc && (
        <img
          src={previewSrc}
          alt=""
          referrerPolicy="no-referrer"
          style={meta.cssFilter !== 'none' ? { filter: meta.cssFilter } : undefined}
          className="w-full h-full object-cover"
        />
      )}
      <PolaroidFilterLayers filterStyle={filterStyle} />
    </span>
  );
};

