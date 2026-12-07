import React from 'react';
import { FestivalThemeId } from '../utils/festivalTheme';

interface FestivalStageBackdropProps {
  theme: FestivalThemeId | null;
}

/**
 * Pure static crisp SVG atmospheric scenery anchored at the top edge of the app shell.
 * Zero requestAnimationFrame, zero idle GPU animations — 120Hz scroll-safe.
 */
export const FestivalStageBackdrop: React.FC<FestivalStageBackdropProps> = React.memo(
  ({ theme }) => {
    if (!theme) return null;

    if (theme === 'newyear') {
      return (
        <div
          aria-hidden="true"
          data-testid="festival-stage-backdrop-newyear"
          className="pointer-events-none absolute inset-x-0 top-0 h-[310px] z-[1] overflow-hidden select-none"
        >
          <svg
            viewBox="0 0 430 310"
            preserveAspectRatio="xMidYMin slice"
            fill="none"
            className="w-full h-full"
          >
            <defs>
              <radialGradient id="nyMoonGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE8B0" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#F5C468" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#F5C468" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="nyLanternGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFD27D" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#FF9466" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="nySkyFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0C0F24" stopOpacity="0.72" />
                <stop offset="70%" stopColor="#1B1C3D" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#191B3A" stopOpacity="0" />
              </linearGradient>
            </defs>

            <rect width="430" height="310" fill="url(#nySkyFade)" />

            {/* Glowing Crescent Moon in Upper Right Sky */}
            <circle cx="358" cy="64" r="54" fill="url(#nyMoonGlow)" />
            <path
              d="M366 42C354.5 43.2 346 53 347.2 64.5C348.4 76 358.2 84.5 369.7 83.3C373.8 82.9 377.5 81.2 380.4 78.7C377.4 79.7 374.1 80.1 370.8 79.6C360.8 78.2 353.8 68.9 355.2 58.9C356.1 52.3 360.4 46.8 366 43.8V42Z"
              fill="#FFE8AE"
            />

            {/* Delicate Constellation Lines */}
            <path
              d="M34 52L76 74L122 50L168 82M248 44L294 68L326 48"
              stroke="#F7D58B"
              strokeOpacity="0.16"
              strokeWidth="0.9"
              strokeDasharray="2 3"
            />

            {/* 4-Point Sparkling Celestial Stars */}
            {[
              { x: 34, y: 52, s: 5.5, c: '#FFE7AD' },
              { x: 122, y: 50, s: 4.5, c: '#D6DDFF' },
              { x: 248, y: 44, s: 5, c: '#FFE4A3' },
              { x: 312, y: 92, s: 4, c: '#FFB8CD' },
              { x: 64, y: 124, s: 3.5, c: '#FFE4A3' },
              { x: 392, y: 122, s: 4.5, c: '#D6DDFF' },
              { x: 196, y: 54, s: 4, c: '#FFE8B0' },
            ].map((st, idx) => (
              <path
                key={`st-${idx}`}
                d={`M${st.x} ${st.y - st.s} L${st.x + st.s * 0.28} ${st.y - st.s * 0.28} L${st.x + st.s} ${st.y} L${st.x + st.s * 0.28} ${st.y + st.s * 0.28} L${st.x} ${st.y + st.s} L${st.x - st.s * 0.28} ${st.y + st.s * 0.28} L${st.x - st.s} ${st.y} L${st.x - st.s * 0.28} ${st.y - st.s * 0.28} Z`}
                fill={st.c}
                fillOpacity="0.82"
              />
            ))}

            {/* Subtle Ambient Starburst Filigree in Sky */}
            <g opacity="0.22" stroke="#F8CE78" strokeWidth="1" strokeLinecap="round">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = 94 + Math.cos(rad) * 8;
                const y1 = 96 + Math.sin(rad) * 8;
                const x2 = 94 + Math.cos(rad) * 22;
                const y2 = 96 + Math.sin(rad) * 22;
                return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
              })}
            </g>

            {/* Fine Star Dots */}
            {[
              [18, 28],
              [76, 74],
              [168, 82],
              [218, 30],
              [294, 68],
              [326, 48],
              [404, 46],
              [144, 114],
              [274, 118],
              [34, 168],
              [396, 174],
            ].map(([cx, cy], idx) => (
              <circle
                key={`dot-${idx}`}
                cx={cx}
                cy={cy}
                r={idx % 3 === 0 ? 1.6 : 1.1}
                fill={idx % 2 === 0 ? '#FFE6AA' : '#C9D3FF'}
                fillOpacity="0.65"
              />
            ))}

            {/* Draped Warm Japanese Paper Lantern String Across Very Top */}
            <path
              d="M-10 8 Q108 32 215 14 Q322 32 440 8"
              stroke="#E6C27D"
              strokeOpacity="0.45"
              strokeWidth="1.1"
            />
            {[
              { x: 52, y: 20, tint: '#F6BA64' },
              { x: 136, y: 22, tint: '#FF90AC' },
              { x: 215, y: 15, tint: '#F8CE78' },
              { x: 294, y: 22, tint: '#FF90AC' },
              { x: 378, y: 20, tint: '#F6BA64' },
            ].map((lt, idx) => (
              <g key={`lt-${idx}`}>
                <circle cx={lt.x} cy={lt.y + 8} r="16" fill="url(#nyLanternGlow)" />
                <line
                  x1={lt.x}
                  y1={lt.y}
                  x2={lt.x}
                  y2={lt.y + 4}
                  stroke="#E8C27A"
                  strokeWidth="1"
                />
                <rect
                  x={lt.x - 4.5}
                  y={lt.y + 4}
                  width="9"
                  height="11"
                  rx="4.2"
                  fill={lt.tint}
                  fillOpacity="0.88"
                  stroke="#FFF3D2"
                  strokeOpacity="0.6"
                  strokeWidth="0.7"
                />
                <line
                  x1={lt.x}
                  y1={lt.y + 15}
                  x2={lt.x}
                  y2={lt.y + 19}
                  stroke="#E8C27A"
                  strokeOpacity="0.7"
                  strokeWidth="0.9"
                />
              </g>
            ))}
          </svg>
        </div>
      );
    }

    if (theme === 'anniversary') {
      return (
        <div
          aria-hidden="true"
          data-testid="festival-stage-backdrop-anniversary"
          className="pointer-events-none absolute inset-x-0 top-0 h-[250px] z-[1] overflow-hidden select-none"
        >
          <svg
            viewBox="0 0 430 250"
            preserveAspectRatio="xMidYMin slice"
            fill="none"
            className="w-full h-full"
          >
            {/* Parisian Art-Deco Double Champagne-Gold Arch Frame */}
            <path
              d="M14 230 V42 C14 20 30 10 54 10 H376 C400 10 416 20 416 42 V230"
              stroke="#D8AE62"
              strokeOpacity="0.34"
              strokeWidth="1.2"
            />
            <path
              d="M21 215 V46 C21 28 34 17 56 17 H374 C396 17 409 28 409 46 V215"
              stroke="#E3C180"
              strokeOpacity="0.22"
              strokeWidth="0.8"
              strokeDasharray="4 3"
            />
            {/* Top Center Diamond Filigree Crest */}
            <path
              d="M215 4 L222 13 L215 22 L208 13 Z"
              fill="#E5B968"
              fillOpacity="0.45"
            />
            <circle cx="192" cy="13" r="2" fill="#D9A754" fillOpacity="0.45" />
            <circle cx="238" cy="13" r="2" fill="#D9A754" fillOpacity="0.45" />

            {/* Pressed Botanical Rose Leaves Left & Right Corners */}
            <g stroke="#C99B4E" strokeOpacity="0.36" strokeWidth="1.2" strokeLinecap="round">
              <path d="M18 68 C32 46 54 32 82 22" />
              <path d="M38 48 C48 44 56 46 58 54 C48 56 42 54 38 48 Z" fill="#F2D7A4" fillOpacity="0.25" />
              <path d="M56 34 C66 28 74 30 76 38 C66 40 60 38 56 34 Z" fill="#F4B6C4" fillOpacity="0.25" />
              <path d="M412 68 C398 46 376 32 348 22" />
              <path d="M392 48 C382 44 374 46 372 54 C382 56 388 54 392 48 Z" fill="#F2D7A4" fillOpacity="0.25" />
              <path d="M374 34 C364 28 356 30 354 38 C364 40 370 38 374 34 Z" fill="#F4B6C4" fillOpacity="0.25" />
            </g>
          </svg>
        </div>
      );
    }

    if (theme === 'birthday') {
      return (
        <div
          aria-hidden="true"
          data-testid="festival-stage-backdrop-birthday"
          className="pointer-events-none absolute inset-x-0 top-0 h-[210px] z-[1] overflow-hidden select-none"
        >
          <svg
            viewBox="0 0 430 210"
            preserveAspectRatio="xMidYMin slice"
            fill="none"
            className="w-full h-full"
          >
            {/* Hand-Drawn Patisserie Party Bunting String */}
            <path
              d="M-8 6 Q110 42 215 16 Q320 42 438 6"
              stroke="#D9A06C"
              strokeOpacity="0.55"
              strokeWidth="1.3"
            />
            {[
              { x: 24, y: 15, c: '#FF8DA6' },
              { x: 64, y: 24, c: '#F8CA6E' },
              { x: 106, y: 28, c: '#95D5B8' },
              { x: 148, y: 26, c: '#FFB396' },
              { x: 190, y: 20, c: '#C7B4EE' },
              { x: 240, y: 20, c: '#FF8DA6' },
              { x: 282, y: 26, c: '#F8CA6E' },
              { x: 324, y: 28, c: '#95D5B8' },
              { x: 366, y: 24, c: '#FFB396' },
              { x: 406, y: 15, c: '#C7B4EE' },
            ].map((flag, idx) => (
              <polygon
                key={`flg-${idx}`}
                points={`${flag.x - 12},${flag.y} ${flag.x + 12},${flag.y} ${flag.x},${flag.y + 18}`}
                fill={flag.c}
                fillOpacity="0.76"
                stroke="#FFFDF8"
                strokeWidth="0.8"
              />
            ))}

            {/* Playful Confetti Dots & Twirled Ribbons */}
            <circle cx="38" cy="72" r="3" fill="#FF8DA6" fillOpacity="0.45" />
            <circle cx="394" cy="68" r="3.5" fill="#F8CA6E" fillOpacity="0.52" />
            <path
              d="M20 96 C26 90 32 102 38 96"
              stroke="#95D5B8"
              strokeOpacity="0.55"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M388 92 C394 86 400 98 406 92"
              stroke="#FF8DA6"
              strokeOpacity="0.52"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
    }

    // Milestone: Kyoto Blooming Sakura Bough Arching from Top-Right
    return (
      <div
        aria-hidden="true"
        data-testid="festival-stage-backdrop-milestone"
        className="pointer-events-none absolute inset-x-0 top-0 h-[240px] z-[1] overflow-hidden select-none"
      >
        <svg
          viewBox="0 0 430 240"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
          className="w-full h-full"
        >
          {/* Traditional Japanese Circular Crest Watermark */}
          <circle
            cx="374"
            cy="58"
            r="46"
            stroke="#E8A2B8"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />
          <circle
            cx="374"
            cy="58"
            r="38"
            stroke="#E8B874"
            strokeOpacity="0.18"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />

          {/* Ink-Wash Sakura Branch */}
          <path
            d="M438 14 C388 30 344 46 286 44 C252 43 224 54 198 68"
            stroke="#A5727B"
            strokeOpacity="0.44"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M342 38 C322 58 306 74 282 88"
            stroke="#A5727B"
            strokeOpacity="0.34"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Layered 5-Petal Cherry Blossoms */}
          {[
            { cx: 386, cy: 26, r: 10 },
            { cx: 334, cy: 40, r: 12 },
            { cx: 288, cy: 48, r: 9 },
            { cx: 304, cy: 76, r: 10 },
            { cx: 236, cy: 56, r: 8.5 },
            { cx: 204, cy: 68, r: 7.5 },
          ].map((b, idx) => (
            <g key={`sak-${idx}`} transform={`translate(${b.cx} ${b.cy})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy={-b.r * 0.56}
                  rx={b.r * 0.36}
                  ry={b.r * 0.54}
                  transform={`rotate(${deg})`}
                  fill={idx % 2 === 0 ? '#FFB7CB' : '#FFD4E1'}
                  fillOpacity="0.72"
                />
              ))}
              <circle cx="0" cy="0" r={b.r * 0.2} fill="#F2B864" fillOpacity="0.85" />
            </g>
          ))}

          {/* Drifting Loose Petals on Left Breeze */}
          <ellipse
            cx="54"
            cy="42"
            rx="5"
            ry="2.6"
            transform="rotate(-28 54 42)"
            fill="#FFA7C0"
            fillOpacity="0.52"
          />
          <ellipse
            cx="118"
            cy="26"
            rx="4"
            ry="2.2"
            transform="rotate(22 118 26)"
            fill="#FFC8D9"
            fillOpacity="0.6"
          />
          <ellipse
            cx="32"
            cy="92"
            rx="4.5"
            ry="2.3"
            transform="rotate(40 32 92)"
            fill="#FFB7CB"
            fillOpacity="0.46"
          />
        </svg>
      </div>
    );
  }
);
