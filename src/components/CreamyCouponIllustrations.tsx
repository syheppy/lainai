import React from 'react';
import {
  CouponCoverMode,
  CouponEdgeStampId,
  CouponTicketTheme,
  MenuIllustration,
} from '../types/creamy';
import { resolveMediaUrl } from '../utils/cloudSync';

export const MenuFoodIllustration: React.FC<{ type: MenuIllustration }> = ({ type }) => {
  switch (type) {
    case 'praise_card':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF5F7" />
          {/* Card Base */}
          <rect
            x="26"
            y="20"
            width="108"
            height="80"
            rx="14"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="2"
          />
          <rect
            x="32"
            y="26"
            width="96"
            height="68"
            rx="10"
            stroke="#FFECCC"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          {/* Rosette Ribbon & Star */}
          <circle cx="80" cy="54" r="20" fill="#FFECCC" stroke="#FDE2B3" strokeWidth="2" />
          <path
            d="M72 70L68 86L80 80L92 86L88 70"
            fill="#FF8A9E"
          />
          <path
            d="M80 41L83.8 48.8L92.4 50L86.2 56L87.6 64.5L80 60.5L72.4 64.5L73.8 56L67.6 50L76.2 48.8L80 41Z"
            fill="#FF6584"
          />
          {/* Sparkles */}
          <circle cx="48" cy="42" r="3" fill="#FF8A9E" />
          <circle cx="112" cy="44" r="3.5" fill="#FDE2B3" />
          <circle cx="52" cy="74" r="2.5" fill="#FF6584" />
        </svg>
      );

    case 'kiss_card':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF0EF" />
          {/* Tilted Romantic Voucher */}
          <g transform="rotate(-3 80 60)">
            <rect
              x="26"
              y="22"
              width="108"
              height="76"
              rx="16"
              fill="#FFFDF8"
              stroke="#FF8A9E"
              strokeWidth="2"
            />
            {/* Soft Lip / Kiss Mark */}
            <path
              d="M58 58C64 49 74 49 80 55C86 49 96 49 102 58C94 61 86 61 80 61C74 61 66 61 58 58Z"
              fill="#FF6584"
            />
            <path
              d="M60 59C68 70 92 70 100 59C91 63 69 63 60 59Z"
              fill="#FF8A9E"
            />
            {/* Floating Hearts */}
            <path
              d="M112 42C112 42 106 37 106 33.5C106 31.5 107.6 30 109.5 30C110.8 30 112 31.2 112 31.2C112 31.2 113.2 30 114.5 30C116.4 30 118 31.5 118 33.5C118 37 112 42 112 42Z"
              fill="#FF6584"
            />
            <circle cx="48" cy="45" r="4" fill="#FFECCC" />
          </g>
        </svg>
      );

    case 'hug_card':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFFDF8" />
          <rect
            x="22"
            y="18"
            width="116"
            height="84"
            rx="16"
            fill="#FFECCC"
            fillOpacity="0.45"
            stroke="#FDE2B3"
            strokeWidth="2"
          />
          {/* Left Mochi Cloud Hugging */}
          <circle cx="66" cy="66" r="24" fill="#FFFDF8" stroke="#F5E8E0" strokeWidth="2" />
          <circle cx="59" cy="62" r="2.3" fill="#4A3E3D" />
          <circle cx="71" cy="62" r="2.3" fill="#4A3E3D" />
          <circle cx="54" cy="66" r="4" fill="#FF8A9E" fillOpacity="0.55" />
          {/* Right Mochi Cloud Hugging */}
          <circle cx="96" cy="66" r="24" fill="#FFF5F7" stroke="#FF8A9E" strokeWidth="2" />
          <circle cx="91" cy="62" r="2.3" fill="#4A3E3D" />
          <circle cx="103" cy="62" r="2.3" fill="#4A3E3D" />
          <circle cx="107" cy="66" r="4" fill="#FF8A9E" fillOpacity="0.55" />
          {/* Hugging Arms */}
          <path
            d="M58 74C70 80 90 80 102 74"
            stroke="#FF6584"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Center Heart */}
          <path
            d="M81 42C81 42 72 35 72 29.5C72 26.5 74.5 24.5 77.2 24.5C79.2 24.5 81 26.5 81 26.5C81 26.5 82.8 24.5 84.8 24.5C87.5 24.5 90 26.5 90 29.5C90 35 81 42 81 42Z"
            fill="#FF6584"
          />
        </svg>
      );

    case 'coquetry_coupon':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF5F7" />
          {/* Cute Bunny Ears on Coupon */}
          <ellipse
            cx="65"
            cy="28"
            rx="8"
            ry="18"
            transform="rotate(-12 65 28)"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="2"
          />
          <ellipse
            cx="95"
            cy="28"
            rx="8"
            ry="18"
            transform="rotate(12 95 28)"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="2"
          />
          {/* Ticket Body */}
          <rect
            x="28"
            y="36"
            width="104"
            height="62"
            rx="14"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="2"
          />
          {/* Cute winking expression */}
          <path
            d="M62 63C64.5 60 68.5 60 71 63"
            stroke="#4A3E3D"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="94" cy="62" r="3" fill="#4A3E3D" />
          <ellipse cx="56" cy="68" rx="5.5" ry="3.5" fill="#FF8A9E" fillOpacity="0.6" />
          <ellipse cx="104" cy="68" rx="5.5" ry="3.5" fill="#FF8A9E" fillOpacity="0.6" />
          <path
            d="M75 68C77 71 80 71 80 68C80 71 83 71 85 68"
            stroke="#4A3E3D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Ribbon Bow */}
          <path d="M72 36L80 41L72 46V36Z" fill="#FF6584" />
          <path d="M88 36L80 41L88 46V36Z" fill="#FF6584" />
          <circle cx="80" cy="41" r="3" fill="#FFECCC" />
        </svg>
      );

    case 'mood_bucket':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFFDF8" />
          {/* Fluffy clouds & hearts in bucket */}
          <circle cx="64" cy="46" r="15" fill="#FFF5F7" stroke="#FF8A9E" strokeWidth="1.8" />
          <circle cx="80" cy="40" r="17" fill="#FFECCC" stroke="#FDE2B3" strokeWidth="1.8" />
          <circle cx="96" cy="46" r="15" fill="#FFF5F7" stroke="#FF8A9E" strokeWidth="1.8" />
          {/* Cozy Bucket */}
          <path
            d="M44 52H116L106 98C105 102 101 104 97 104H63C59 104 55 102 54 98L44 52Z"
            fill="#FF8A9E"
            fillOpacity="0.28"
            stroke="#FF8A9E"
            strokeWidth="2.2"
          />
          <rect x="40" y="47" width="80" height="9" rx="4.5" fill="#FFFDF8" stroke="#FF8A9E" strokeWidth="2" />
          {/* Heart label on bucket */}
          <circle cx="80" cy="78" r="14" fill="#FFFDF8" />
          <path
            d="M80 85C80 85 71 79 71 74C71 71.5 73 69.5 75.5 69.5C77.5 69.5 80 72 80 72C80 72 82.5 69.5 84.5 69.5C87 69.5 89 71.5 89 74C89 79 80 85 80 85Z"
            fill="#FF6584"
          />
        </svg>
      );

    case 'no_angry_coupon':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFECCC" fillOpacity="0.45" />
          <rect
            x="26"
            y="22"
            width="108"
            height="76"
            rx="16"
            fill="#FFFDF8"
            stroke="#FDE2B3"
            strokeWidth="2.2"
          />
          {/* Warm Sun */}
          <circle cx="66" cy="56" r="16" fill="#FFECCC" stroke="#FF8A9E" strokeWidth="2" />
          {/* Soft Puffy Cloud */}
          <path
            d="M72 74H106C112 74 116 70 116 64C116 59 112 55 107 55C105 47 98 42 90 42C81 42 74 48 73 57C68 58 65 62 65 66C65 71 68 74 72 74Z"
            fill="#FFF5F7"
            stroke="#FF8A9E"
            strokeWidth="2"
          />
          {/* Heart Wax Seal */}
          <circle cx="52" cy="74" r="10" fill="#FF6584" />
          <path
            d="M52 78.5C52 78.5 47.5 75 47.5 72.5C47.5 71 48.7 70 50 70C51 70 52 71 52 71C52 71 53 70 54 70C55.3 70 56.5 71 56.5 72.5C56.5 75 52 78.5 52 78.5Z"
            fill="#FFFDF8"
          />
        </svg>
      );

    case 'mood_recycler':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF0EF" />
          {/* Cute pastel mailbox / recycler */}
          <path
            d="M48 52C48 36 62 24 80 24C98 24 112 36 112 52V92H48V52Z"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="2.2"
          />
          <rect x="60" y="44" width="40" height="10" rx="5" fill="#FFECCC" stroke="#FDE2B3" strokeWidth="1.8" />
          {/* Floating out sweet hearts */}
          <path
            d="M80 82C80 82 68 73 68 65.5C68 61.5 71.2 59 75 59C77.5 59 80 61.8 80 61.8C80 61.8 82.5 59 85 59C88.8 59 92 61.5 92 65.5C92 73 80 82 80 82Z"
            fill="#FF6584"
          />
          <circle cx="40" cy="40" r="4" fill="#FF8A9E" />
          <circle cx="122" cy="46" r="5" fill="#FFECCC" />
        </svg>
      );

    case 'favor_coupon':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF5F7" />
          <rect
            x="24"
            y="22"
            width="112"
            height="76"
            rx="16"
            fill="#FFFDF8"
            stroke="#FF6584"
            strokeWidth="2"
          />
          {/* Cute Crown */}
          <path
            d="M54 72L60 44L80 58L100 44L106 72H54Z"
            fill="#FFECCC"
            stroke="#FF8A9E"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="40" r="3.5" fill="#FF6584" />
          <circle cx="80" cy="36" r="4.5" fill="#FF6584" />
          <circle cx="100" cy="40" r="3.5" fill="#FF6584" />
          {/* Center Jewel Heart */}
          <circle cx="80" cy="63" r="4" fill="#FF6584" />
        </svg>
      );

    case 'lullaby_coupon':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFFDF8" />
          <circle cx="80" cy="60" r="42" fill="#FFF5F7" stroke="#F5E8E0" strokeWidth="2" />
          {/* Crescent Moon */}
          <path
            d="M90 36C76 38 66 50 68 65C70 78 82 87 95 85C87 91 75 91 66 84C55 75 54 58 63 46C70 37 80 34 90 36Z"
            fill="#FFECCC"
            stroke="#FDE2B3"
            strokeWidth="2"
          />
          {/* Sleeping Cloud & Heart */}
          <ellipse cx="94" cy="74" rx="20" ry="11" fill="#FFFFFF" stroke="#FF8A9E" strokeWidth="1.8" />
          <circle cx="96" cy="48" r="3" fill="#FF8A9E" />
          <circle cx="108" cy="58" r="2.5" fill="#FF6584" />
        </svg>
      );

    case 'massage_coupon':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF7F0" />
          <rect
            x="24"
            y="20"
            width="112"
            height="80"
            rx="16"
            fill="#FFFDF9"
            stroke="#F4C7B8"
            strokeWidth="2"
          />
          {/* Cozy Spa Pillow & Warm Steam */}
          <rect
            x="44"
            y="58"
            width="72"
            height="28"
            rx="14"
            fill="#FFECCC"
            stroke="#F4B393"
            strokeWidth="2"
          />
          <path
            d="M62 48C60 43 64 39 62 34"
            stroke="#FF8A9E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M80 46C78 41 82 37 80 32"
            stroke="#FF6584"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M98 48C96 43 100 39 98 34"
            stroke="#FF8A9E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M80 77C80 77 72 71 72 66.5C72 64 74 62.5 76.2 62.5C78 62.5 80 64.5 80 64.5C80 64.5 82 62.5 83.8 62.5C86 62.5 88 64 88 66.5C88 71 80 77 80 77Z"
            fill="#FF6584"
          />
        </svg>
      );

    case 'date_voucher':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#F4FBF7" />
          <g transform="rotate(-2 80 60)">
            <rect
              x="24"
              y="24"
              width="112"
              height="72"
              rx="14"
              fill="#FFFDF8"
              stroke="#8CC7B0"
              strokeWidth="2"
            />
            <line
              x1="106"
              y1="26"
              x2="106"
              y2="94"
              stroke="#B8E0D0"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            {/* Cinema / Date Ticket Star & Heart */}
            <circle cx="66" cy="60" r="20" fill="#E8F6F0" stroke="#8CC7B0" strokeWidth="1.8" />
            <path
              d="M66 68C66 68 56 61 56 55.5C56 52.5 58.4 50.5 61.2 50.5C63.4 50.5 66 53 66 53C66 53 68.6 50.5 70.8 50.5C73.6 50.5 76 52.5 76 55.5C76 61 66 68 66 68Z"
              fill="#FF6584"
            />
            <circle cx="120" cy="52" r="4" fill="#FFECCC" />
            <circle cx="120" cy="68" r="4" fill="#FF8A9E" />
          </g>
        </svg>
      );

    case 'sweet_treat':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#F8F4FF" />
          <circle cx="80" cy="62" r="40" fill="#FFFDF8" stroke="#D9CEF0" strokeWidth="2" />
          {/* Boba Milk Tea & Strawberry Dessert Cup */}
          <path
            d="M62 48H98L93 88C92.5 91.5 89.5 94 86 94H74C70.5 94 67.5 91.5 67 88L62 48Z"
            fill="#FFECCC"
            stroke="#D68C9E"
            strokeWidth="2"
          />
          <path
            d="M58 48C58 40 68 35 80 35C92 35 102 40 102 48H58Z"
            fill="#FFF5F7"
            stroke="#FF8A9E"
            strokeWidth="2"
          />
          <line x1="85" y1="24" x2="79" y2="54" stroke="#FF6584" strokeWidth="4" strokeLinecap="round" />
          {/* Boba Pearls */}
          <circle cx="73" cy="85" r="3" fill="#5D4348" />
          <circle cx="80" cy="87" r="3" fill="#5D4348" />
          <circle cx="87" cy="85" r="3" fill="#5D4348" />
          <circle cx="77" cy="79" r="2.8" fill="#5D4348" />
        </svg>
      );

    case 'milk_tea_toast':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF6F0" />
          <circle cx="80" cy="62" r="42" fill="#FFFDF9" stroke="#F4DFD4" strokeWidth="2" />
          {/* Left Cup (tilted right) */}
          <g transform="rotate(8 62 68)">
            <path
              d="M46 50H76L72 88C71.5 91 69 93 66 93H56C53 93 50.5 91 50 88L46 50Z"
              fill="#FFECCC"
              stroke="#E59880"
              strokeWidth="2"
            />
            <rect x="43" y="46" width="36" height="6" rx="3" fill="#FFF5F7" stroke="#FF8A9E" strokeWidth="1.8" />
            <line x1="56" y1="32" x2="60" y2="52" stroke="#FF6584" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="56" cy="85" r="2.6" fill="#5D4348" />
            <circle cx="63" cy="86" r="2.6" fill="#5D4348" />
            <circle cx="67" cy="82" r="2.4" fill="#5D4348" />
          </g>
          {/* Right Cup (tilted left) */}
          <g transform="rotate(-8 98 68)">
            <path
              d="M84 50H114L110 88C109.5 91 107 93 104 93H94C91 93 88.5 91 88 88L84 50Z"
              fill="#FFF0F3"
              stroke="#FF8A9E"
              strokeWidth="2"
            />
            <rect x="81" y="46" width="36" height="6" rx="3" fill="#FFFDF9" stroke="#FF8A9E" strokeWidth="1.8" />
            <line x1="104" y1="32" x2="100" y2="52" stroke="#F4A27E" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="94" cy="85" r="2.6" fill="#9E3E51" />
            <circle cx="101" cy="86" r="2.6" fill="#9E3E51" />
            <circle cx="97" cy="80" r="2.4" fill="#9E3E51" />
          </g>
          {/* Clink Heart & Sparkles */}
          <path
            d="M80 39C80 39 73 34 73 29.8C73 27.5 74.8 26 77 26C78.6 26 80 27.8 80 27.8C80 27.8 81.4 26 83 26C85.2 26 87 27.5 87 29.8C87 34 80 39 80 39Z"
            fill="#FF6584"
          />
          <path d="M74 43L71 40M86 43L89 40" stroke="#FF8A9E" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'movie_popcorn':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF4F6" />
          {/* Fluffy Popcorn Puffs */}
          <circle cx="64" cy="44" r="10" fill="#FFECCC" stroke="#F2C98A" strokeWidth="1.8" />
          <circle cx="80" cy="39" r="12" fill="#FFF4DC" stroke="#F2C98A" strokeWidth="1.8" />
          <circle cx="96" cy="44" r="10" fill="#FFECCC" stroke="#F2C98A" strokeWidth="1.8" />
          <circle cx="72" cy="47" r="9" fill="#FFFDF8" stroke="#F2C98A" strokeWidth="1.6" />
          <circle cx="88" cy="47" r="9" fill="#FFFDF8" stroke="#F2C98A" strokeWidth="1.6" />
          {/* Striped Popcorn Bucket */}
          <path
            d="M52 48H108L100 94C99.5 97 97 99 94 99H66C63 99 60.5 97 60 94L52 48Z"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="2.2"
          />
          <path d="M65 49L69 98" stroke="#FF8A9E" strokeWidth="5" strokeOpacity="0.45" />
          <path d="M80 49V98" stroke="#FF8A9E" strokeWidth="5" strokeOpacity="0.45" />
          <path d="M95 49L91 98" stroke="#FF8A9E" strokeWidth="5" strokeOpacity="0.45" />
          {/* Cute Heart Emblem on Bucket */}
          <circle cx="80" cy="73" r="12" fill="#FFFDF9" stroke="#F5C6D2" strokeWidth="1.6" />
          <path
            d="M80 79C80 79 73 74 73 70.2C73 68 74.8 66.5 76.8 66.5C78.4 66.5 80 68.2 80 68.2C80 68.2 81.6 66.5 83.2 66.5C85.2 66.5 87 68 87 70.2C87 74 80 79 80 79Z"
            fill="#FF6584"
          />
        </svg>
      );

    case 'hair_blowdry':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF5F8" />
          <circle cx="80" cy="60" r="42" fill="#FFFDF9" stroke="#F3DCE2" strokeWidth="2" />
          {/* Retro Pastel Hair Dryer Body */}
          <rect
            x="44"
            y="42"
            width="46"
            height="28"
            rx="14"
            fill="#FF8A9E"
            fillOpacity="0.3"
            stroke="#FF8A9E"
            strokeWidth="2.2"
          />
          {/* Nozzle */}
          <path
            d="M90 47L100 44V68L90 65V47Z"
            fill="#FFECCC"
            stroke="#FF8A9E"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Handle */}
          <path
            d="M58 70L52 92C51.5 94.5 53.5 96.5 56 96.5H63C65 96.5 66.8 95 67.2 93L71 70H58Z"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="2"
          />
          {/* Heart detail on dryer */}
          <circle cx="64" cy="56" r="7" fill="#FFFDF9" />
          <circle cx="64" cy="56" r="3.5" fill="#FF6584" />
          {/* Warm Breeze Waves & Tiny Hearts */}
          <path d="M106 49C112 47 116 51 122 49" stroke="#FF8A9E" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M108 57C115 55 119 59 126 57" stroke="#F4A27E" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M106 65C112 63 116 67 122 65" stroke="#FF8A9E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'dish_washing':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#F2FBF7" />
          {/* Gleaming Ceramic Plate */}
          <circle cx="78" cy="64" r="34" fill="#FFFDF9" stroke="#8CC7B0" strokeWidth="2.2" />
          <circle cx="78" cy="64" r="22" fill="#F4FBF7" stroke="#B8E0D0" strokeWidth="1.8" strokeDasharray="4 3" />
          {/* Cute Foam Bubbles */}
          <circle cx="106" cy="42" r="11" fill="#FFFDF9" stroke="#FF8A9E" strokeWidth="1.8" />
          <circle cx="116" cy="54" r="7.5" fill="#FFF5F7" stroke="#FF8A9E" strokeWidth="1.6" />
          <circle cx="52" cy="40" r="8" fill="#FFFDF9" stroke="#8CC7B0" strokeWidth="1.6" />
          {/* Heart Sponge */}
          <path
            d="M78 72C78 72 68 65 68 59.5C68 56.5 70.4 54.5 73.2 54.5C75.4 54.5 78 57 78 57C78 57 80.6 54.5 82.8 54.5C85.6 54.5 88 56.5 88 59.5C88 65 78 72 78 72Z"
            fill="#FF8A9E"
          />
          {/* Sparkle */}
          <path d="M44 76V84M40 80H48" stroke="#F2B880" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'midnight_ramen':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF8EE" />
          {/* Chopsticks */}
          <line x1="48" y1="36" x2="116" y2="30" stroke="#D99B66" strokeWidth="3" strokeLinecap="round" />
          <line x1="48" y1="41" x2="116" y2="38" stroke="#D99B66" strokeWidth="3" strokeLinecap="round" />
          {/* Soft-boiled Egg & Narutomaki peeking out */}
          <ellipse cx="66" cy="54" rx="12" ry="9" fill="#FFFDF9" stroke="#E5C59E" strokeWidth="1.8" />
          <circle cx="66" cy="54" r="5" fill="#FFA852" />
          <circle cx="94" cy="54" r="10" fill="#FFFDF9" stroke="#FF8A9E" strokeWidth="1.8" />
          <path d="M91 54C91 51.5 93.5 50 95.5 51.5C97.5 53 96 56.5 93 56" stroke="#FF6584" strokeWidth="1.8" strokeLinecap="round" />
          {/* Warm Ceramic Ramen Bowl */}
          <path
            d="M38 56H122C120 80 104 94 80 94C56 94 40 80 38 56Z"
            fill="#FF8A9E"
            fillOpacity="0.28"
            stroke="#FF8A9E"
            strokeWidth="2.2"
          />
          <rect x="64" y="94" width="32" height="6" rx="3" fill="#FFFDF9" stroke="#FF8A9E" strokeWidth="1.8" />
          <path
            d="M80 82C80 82 73 77 73 73.2C73 71 74.8 69.5 76.8 69.5C78.4 69.5 80 71.2 80 71.2C80 71.2 81.6 69.5 83.2 69.5C85.2 69.5 87 71 87 73.2C87 77 80 82 80 82Z"
            fill="#FF6584"
          />
        </svg>
      );

    case 'back_scratch':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#F7F3FF" />
          {/* Cozy Cloud Pillow */}
          <rect
            x="34"
            y="42"
            width="92"
            height="54"
            rx="22"
            fill="#FFFDF9"
            stroke="#C9B8F0"
            strokeWidth="2.2"
          />
          {/* Cute Cat Paw Massage / Scratcher Wand */}
          <line x1="56" y1="84" x2="86" y2="54" stroke="#F4B393" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="91" cy="49" r="11" fill="#FFF0F3" stroke="#FF8A9E" strokeWidth="2" />
          <circle cx="91" cy="51" r="4.5" fill="#FF8A9E" />
          <circle cx="85" cy="44" r="2.2" fill="#FF8A9E" />
          <circle cx="91" cy="42" r="2.2" fill="#FF8A9E" />
          <circle cx="97" cy="44" r="2.2" fill="#FF8A9E" />
          {/* Sleepy Heart */}
          <circle cx="62" cy="58" r="4" fill="#FFECCC" />
        </svg>
      );

    case 'photo_boyfriend':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF5F7" />
          {/* Vintage Pastel Camera */}
          <rect x="54" y="32" width="22" height="10" rx="4" fill="#FFECCC" stroke="#F2B880" strokeWidth="1.8" />
          <rect
            x="38"
            y="40"
            width="84"
            height="56"
            rx="16"
            fill="#FFFDF9"
            stroke="#FF8A9E"
            strokeWidth="2.2"
          />
          <line x1="39" y1="56" x2="121" y2="56" stroke="#F5DCE2" strokeWidth="2" />
          {/* Camera Lens with Heart Reflection */}
          <circle cx="80" cy="70" r="18" fill="#FFF0F3" stroke="#FF8A9E" strokeWidth="2.2" />
          <circle cx="80" cy="70" r="12" fill="#FFFDF9" stroke="#F5C6D2" strokeWidth="1.6" />
          <path
            d="M80 76C80 76 73.5 71.5 73.5 68C73.5 66 75 64.5 77 64.5C78.5 64.5 80 66 80 66C80 66 81.5 64.5 83 64.5C85 64.5 86.5 66 86.5 68C86.5 71.5 80 76 80 76Z"
            fill="#FF6584"
          />
          <circle cx="106" cy="48" r="3.5" fill="#FFECCC" stroke="#FF8A9E" strokeWidth="1.5" />
        </svg>
      );

    case 'flower_surprise':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF6F8" />
          {/* Bouquet Blooms */}
          <circle cx="66" cy="44" r="13" fill="#FFF0F3" stroke="#FF8A9E" strokeWidth="2" />
          <circle cx="94" cy="44" r="13" fill="#FFECCC" stroke="#F4B393" strokeWidth="2" />
          <circle cx="80" cy="38" r="15" fill="#FF8A9E" fillOpacity="0.35" stroke="#FF6584" strokeWidth="2" />
          <circle cx="80" cy="38" r="5" fill="#FFFDF9" />
          {/* Wrapping Paper Cone */}
          <path
            d="M50 50L80 98L110 50H50Z"
            fill="#FFFDF8"
            stroke="#E5B89B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Ribbon Bow */}
          <path d="M70 74L80 79L70 84V74Z" fill="#FF6584" />
          <path d="M90 74L80 79L90 84V74Z" fill="#FF6584" />
          <circle cx="80" cy="79" r="3.5" fill="#FFECCC" />
        </svg>
      );

    case 'game_companion':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#F3F8FF" />
          {/* Cute Pastel Gamepad */}
          <path
            d="M48 48H112C120 48 126 55 124 64L120 84C118.5 91 111 94 105 89L96 80H64L55 89C49 94 41.5 91 40 84L36 64C34 55 40 48 48 48Z"
            fill="#FFFDF9"
            stroke="#FF8A9E"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* D-Pad */}
          <path d="M56 60V70M51 65H61" stroke="#9E3E51" strokeWidth="3" strokeLinecap="round" />
          {/* Action Buttons */}
          <circle cx="104" cy="61" r="3" fill="#FF6584" />
          <circle cx="110" cy="66" r="3" fill="#F4A27E" />
          <circle cx="98" cy="66" r="3" fill="#76C8A2" />
          <circle cx="104" cy="71" r="3" fill="#A992E0" />
          {/* Center Heart */}
          <path
            d="M80 69C80 69 74 64.5 74 61C74 59 75.5 57.5 77.5 57.5C78.8 57.5 80 59 80 59C80 59 81.2 57.5 82.5 57.5C84.5 57.5 86 59 86 61C86 64.5 80 69 80 69Z"
            fill="#FF8A9E"
          />
        </svg>
      );

    case 'shopping_cart':
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFF5F7" />
          {/* Ribbon Gift Bag / Wish Box */}
          <path
            d="M66 44C66 35 72 29 80 29C88 29 94 35 94 44"
            stroke="#FF6584"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect
            x="48"
            y="42"
            width="64"
            height="54"
            rx="12"
            fill="#FFFDF9"
            stroke="#FF8A9E"
            strokeWidth="2.2"
          />
          <rect x="44" y="42" width="72" height="12" rx="6" fill="#FFECCC" stroke="#F4B393" strokeWidth="2" />
          {/* Heart Tag on Gift Bag */}
          <path
            d="M80 82C80 82 69 74 69 67.5C69 64 71.8 61.5 75.2 61.5C77.6 61.5 80 64.2 80 64.2C80 64.2 82.4 61.5 84.8 61.5C88.2 61.5 91 64 91 67.5C91 74 80 82 80 82Z"
            fill="#FF6584"
          />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 160 120" className="w-full h-full" fill="none">
          <rect width="160" height="120" rx="16" fill="#FFECCC" fillOpacity="0.55" />
          <rect x="30" y="28" width="100" height="64" rx="14" fill="#FFFDF8" stroke="#FDE2B3" strokeWidth="2" />
          <path
            d="M80 72C80 72 67 62 67 55C67 51 70 48.5 73.5 48.5C76.5 48.5 80 52 80 52C80 52 83.5 48.5 86.5 48.5C90 48.5 93 51 93 55C93 62 80 72 80 72Z"
            fill="#FF6584"
          />
        </svg>
      );
  }
};

export const CouponEdgeStampIcon: React.FC<{
  type: CouponEdgeStampId;
  className?: string;
}> = ({ type, className = 'w-5 h-5' }) => {
  switch (type) {
    case 'balloon':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* Hand-drawn floating pastel balloon */}
          <ellipse
            cx="18"
            cy="14.5"
            rx="8.5"
            ry="10"
            fill="#FFD9E2"
            stroke="#E5738A"
            strokeWidth="1.8"
          />
          <path
            d="M14.5 9.5C13 11 12.5 13 12.8 15"
            stroke="#FFFDF9"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M16.5 24.5L18 26.5L19.5 24.5H16.5Z" fill="#E5738A" />
          <path
            d="M18 26.5C19.5 28.5 16.5 30.5 18.2 33"
            stroke="#C97A8A"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'cat_paw':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* Puffy cat paw with pink toe beans */}
          <circle
            cx="18"
            cy="18"
            r="12"
            fill="#FFFDF9"
            stroke="#E5989B"
            strokeWidth="1.7"
          />
          <ellipse cx="18" cy="21" rx="5.2" ry="4.2" fill="#FF8A9E" />
          <circle cx="11.5" cy="14.5" r="2.2" fill="#FF8A9E" />
          <circle cx="15.8" cy="12" r="2.3" fill="#FF8A9E" />
          <circle cx="20.5" cy="12" r="2.3" fill="#FF8A9E" />
          <circle cx="24.5" cy="14.5" r="2.2" fill="#FF8A9E" />
        </svg>
      );

    case 'star':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* Rounded hand-drawn wishing star */}
          <path
            d="M18 6.5L21.2 13.2L28.5 14.3L23.2 19.4L24.5 26.7L18 23.2L11.5 26.7L12.8 19.4L7.5 14.3L14.8 13.2L18 6.5Z"
            fill="#FFE8A3"
            stroke="#D99B52"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16.5" r="1" fill="#8C5A2B" />
          <circle cx="20" cy="16.5" r="1" fill="#8C5A2B" />
          <path
            d="M16.8 19C17.5 19.8 18.5 19.8 19.2 19"
            stroke="#8C5A2B"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'milk_tea':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* Mini boba milk tea cup */}
          <line
            x1="21"
            y1="6"
            x2="18.5"
            y2="15"
            stroke="#FF6584"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M11.5 14H24.5L22.8 27.5C22.6 28.8 21.5 29.8 20.2 29.8H15.8C14.5 29.8 13.4 28.8 13.2 27.5L11.5 14Z"
            fill="#FFECCC"
            stroke="#C97A63"
            strokeWidth="1.7"
          />
          <path
            d="M10.5 14C10.5 10.5 13.8 8.5 18 8.5C22.2 8.5 25.5 10.5 25.5 14H10.5Z"
            fill="#FFF5F7"
            stroke="#E5738A"
            strokeWidth="1.7"
          />
          <circle cx="15.5" cy="26" r="1.4" fill="#5D4348" />
          <circle cx="18.2" cy="26.5" r="1.4" fill="#5D4348" />
          <circle cx="20.6" cy="25.8" r="1.4" fill="#5D4348" />
        </svg>
      );

    case 'sakura':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* 5-petal sakura flower */}
          <circle cx="18" cy="11" r="4.8" fill="#FFD9E2" stroke="#E5738A" strokeWidth="1.5" />
          <circle cx="24.5" cy="15.8" r="4.8" fill="#FFD9E2" stroke="#E5738A" strokeWidth="1.5" />
          <circle cx="22" cy="23.5" r="4.8" fill="#FFD9E2" stroke="#E5738A" strokeWidth="1.5" />
          <circle cx="14" cy="23.5" r="4.8" fill="#FFD9E2" stroke="#E5738A" strokeWidth="1.5" />
          <circle cx="11.5" cy="15.8" r="4.8" fill="#FFD9E2" stroke="#E5738A" strokeWidth="1.5" />
          <circle cx="18" cy="18" r="3.6" fill="#FFECCC" stroke="#E59880" strokeWidth="1.4" />
        </svg>
      );

    case 'clover':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* 4-leaf lucky clover */}
          <circle cx="14.2" cy="13.8" r="4.8" fill="#C8F0DC" stroke="#5EA884" strokeWidth="1.6" />
          <circle cx="21.8" cy="13.8" r="4.8" fill="#C8F0DC" stroke="#5EA884" strokeWidth="1.6" />
          <circle cx="14.2" cy="21" r="4.8" fill="#C8F0DC" stroke="#5EA884" strokeWidth="1.6" />
          <circle cx="21.8" cy="21" r="4.8" fill="#C8F0DC" stroke="#5EA884" strokeWidth="1.6" />
          <path
            d="M18 22C18 25.5 19.5 28 21.5 29.5"
            stroke="#5EA884"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="18" cy="17.4" r="2.2" fill="#FFFDF9" />
        </svg>
      );

    case 'strawberry':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* Sweet plump strawberry */}
          <path
            d="M18 28.5C12.5 28.5 9.5 22 10.5 15.5C11.2 11.8 14.2 10.5 18 10.5C21.8 10.5 24.8 11.8 25.5 15.5C26.5 22 23.5 28.5 18 28.5Z"
            fill="#FF8A9E"
            stroke="#D94E6A"
            strokeWidth="1.7"
          />
          <path
            d="M13.5 10.5L18 13L22.5 10.5L19.5 8L18 10.2L16.5 8L13.5 10.5Z"
            fill="#76C8A2"
            stroke="#4A9B76"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="15.5" cy="17" r="1" fill="#FFFDF9" />
          <circle cx="20.5" cy="17" r="1" fill="#FFFDF9" />
          <circle cx="18" cy="21" r="1" fill="#FFFDF9" />
          <circle cx="15" cy="23" r="0.9" fill="#FFFDF9" />
          <circle cx="21" cy="23" r="0.9" fill="#FFFDF9" />
        </svg>
      );

    case 'ribbon':
    default:
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          {/* Hand-drawn ribbon bow */}
          <path
            d="M8.5 13.5C8.5 10.5 13 11 18 15.5C13 19.5 8.5 20 8.5 17V13.5Z"
            fill="#FFB2C2"
            stroke="#D95372"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 13.5C27.5 10.5 23 11 18 15.5C23 19.5 27.5 20 27.5 17V13.5Z"
            fill="#FFB2C2"
            stroke="#D95372"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M16 17.5L13 26.5L16.5 24.8L18 27.5"
            stroke="#D95372"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 17.5L23 26.5L19.5 24.8L18 27.5"
            stroke="#D95372"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="18"
            cy="15.8"
            r="2.8"
            fill="#FFECCC"
            stroke="#D95372"
            strokeWidth="1.6"
          />
        </svg>
      );
  }
};

export const CouponEdgeDecorations: React.FC<{
  stamps?: CouponEdgeStampId[];
  size?: 'sm' | 'md';
}> = ({ stamps = [], size = 'md' }) => {
  if (!stamps || stamps.length === 0) return null;

  // Up to 4 edge positions around the coupon's perimeter
  const edgePositions = [
    'top-2 left-2 -rotate-12',
    'bottom-2 right-2 rotate-12',
    'bottom-2 left-2 rotate-6',
    'top-2 right-2 -rotate-6',
  ];

  const badgeSize =
    size === 'sm' ? 'w-6 h-6 p-0.5' : 'w-8 h-8 p-1';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div
      aria-label="礼券边缘手绘装饰印章"
      data-testid="coupon-edge-decorations"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10"
    >
      {stamps.slice(0, 4).map((stampId, idx) => (
        <span
          key={`${stampId}-${idx}`}
          data-testid={`coupon-stamped-edge-${stampId}`}
          className={`absolute ${edgePositions[idx % edgePositions.length]} ${badgeSize} rounded-full bg-[#FFFDF9]/92 border border-dashed border-[#F3B8C6] shadow-2xs flex items-center justify-center`}
        >
          <CouponEdgeStampIcon type={stampId} className={iconSize} />
        </span>
      ))}
    </div>
  );
};

export const CouponCoverArt: React.FC<{
  illustration: MenuIllustration;
  coverMode?: CouponCoverMode;
  customCoverUrl?: string;
  customCoverEmoji?: string;
  ticketTheme?: CouponTicketTheme;
  edgeStamps?: CouponEdgeStampId[];
  stampText?: string;
}> = ({
  illustration,
  coverMode = 'illustration',
  customCoverUrl,
  customCoverEmoji,
  ticketTheme = 'rose',
  edgeStamps,
  stampText,
}) => {
  const bgMap: Record<CouponTicketTheme, string> = {
    rose: 'radial-gradient(circle at 50% 35%, #FFFDF9 0%, #FFF0F4 100%)',
    peach: 'radial-gradient(circle at 50% 35%, #FFFDF9 0%, #FFF2E5 100%)',
    matcha: 'radial-gradient(circle at 50% 35%, #FFFDF9 0%, #ECFAF2 100%)',
    caramel: 'radial-gradient(circle at 50% 35%, #FFFDF9 0%, #FBF2E3 100%)',
    lavender: 'radial-gradient(circle at 50% 35%, #FFFDF9 0%, #F4EEFF 100%)',
  };

  const stampStyleMap: Record<
    CouponTicketTheme,
    { bg: string; border: string; text: string }
  > = {
    rose: { bg: '#FFF0F3', border: '#F5B8C6', text: '#9E3E51' },
    peach: { bg: '#FFF3E8', border: '#F5C6A5', text: '#9C4D2B' },
    matcha: { bg: '#EBF8F0', border: '#A7DEC0', text: '#2E6B4E' },
    caramel: { bg: '#FBF3E4', border: '#E4C79B', text: '#7C5329' },
    lavender: { bg: '#F3EEFF', border: '#C9B8F0', text: '#5B428F' },
  };

  const stampColors = stampStyleMap[ticketTheme] || stampStyleMap.rose;

  return (
    <div
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{ background: bgMap[ticketTheme] || bgMap.rose }}
    >
      {coverMode === 'photo' && customCoverUrl ? (
        <img
          src={resolveMediaUrl(customCoverUrl)}
          alt="礼券封面照片"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      ) : coverMode === 'emoji' && customCoverEmoji ? (
        <div className="relative w-full h-full flex flex-col items-center justify-center select-none">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center border-2 border-dashed shadow-xs"
            style={{
              backgroundColor: '#FFFDF8',
              borderColor: stampColors.border,
            }}
          >
            <span className="text-3xl leading-none">{customCoverEmoji}</span>
          </div>
        </div>
      ) : (
        <MenuFoodIllustration type={illustration} />
      )}

      {edgeStamps && edgeStamps.length > 0 && (
        <CouponEdgeDecorations stamps={edgeStamps} size="sm" />
      )}

      {stampText && stampText.trim() && (
        <span
          style={{
            backgroundColor: stampColors.bg,
            borderColor: stampColors.border,
            color: stampColors.text,
          }}
          className="absolute top-2 right-2 px-2 py-0.5 rounded-md border border-dashed text-[0.625rem] font-bold tracking-wider rotate-3 shadow-2xs z-20"
        >
          {stampText.trim()}
        </span>
      )}
    </div>
  );
};

