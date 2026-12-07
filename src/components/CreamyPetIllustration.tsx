import React from 'react';
import {
  PetAccessory,
  PetActionType,
  PetGrowthStage,
  PetSpeciesId,
} from '../types/creamy';

export const MochiPetIllustration: React.FC<{
  accessory: PetAccessory;
  lastAction: PetActionType;
  speciesId?: PetSpeciesId;
  stage?: PetGrowthStage;
}> = ({
  accessory,
  lastAction,
  speciesId = 'mochi_bunny',
  stage = 'youth',
}) => {
  const palette = {
    mochi_bunny: {
      body: '#FFFFFF',
      earOuter: '#FFFDF8',
      earInner: '#FFD9DD',
      eggFill: '#FFFDF8',
      eggSpot: '#FF8A9E',
      stroke: '#F5E8E0',
    },
    caramel_kitty: {
      body: '#FFF8EE',
      earOuter: '#E6B98A',
      earInner: '#FFCCD5',
      eggFill: '#FFF6E8',
      eggSpot: '#E6B98A',
      stroke: '#EEDCC8',
    },
    creamy_bear: {
      body: '#FFF3DC',
      earOuter: '#E5B887',
      earInner: '#FFECCC',
      eggFill: '#FFF5E4',
      eggSpot: '#D9A066',
      stroke: '#EDD8BE',
    },
    strawberry_capybara: {
      body: '#E8C3A9',
      earOuter: '#C69676',
      earInner: '#F4B6C2',
      eggFill: '#FDF1EA',
      eggSpot: '#FF6584',
      stroke: '#D7B095',
    },
  }[speciesId];

  // Stage 0: Mysterious Heart Egg (神秘心动蛋)
  if (stage === 'egg') {
    return (
      <svg
        viewBox="0 0 260 220"
        data-testid="pet-egg-svg"
        className="w-56 h-48 mx-auto select-none transition-transform duration-300 hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Soft Warm Aura */}
        <circle
          cx="130"
          cy="116"
          r="76"
          fill="#FFECCC"
          fillOpacity="0.45"
        />
        <circle
          cx="130"
          cy="116"
          r="58"
          fill="#FFF0F3"
          fillOpacity="0.7"
        />

        {/* Cozy Woven Incubator Nest Back */}
        <ellipse
          cx="130"
          cy="170"
          rx="78"
          ry="24"
          fill="#F7D9A8"
          stroke="#E5B976"
          strokeWidth="2.5"
        />
        <ellipse
          cx="130"
          cy="166"
          rx="66"
          ry="17"
          fill="#FFF5F7"
        />

        {/* The Egg Body */}
        <g transform="translate(0, -4)">
          <path
            d="M130 42C96 42 78 86 78 124C78 158 100 176 130 176C160 176 182 158 182 124C182 86 164 42 130 42Z"
            fill={palette.eggFill}
            stroke="#FF8A9E"
            strokeWidth="3"
          />

          {/* Decorative Pastel Spots on Egg */}
          <circle
            cx="104"
            cy="88"
            r="9"
            fill={palette.eggSpot}
            fillOpacity="0.45"
          />
          <circle
            cx="154"
            cy="96"
            r="7"
            fill="#FFECCC"
            stroke="#FDE2B3"
            strokeWidth="1.5"
          />
          <circle
            cx="96"
            cy="126"
            r="6.5"
            fill="#FFD9DD"
          />
          <circle
            cx="158"
            cy="132"
            r="10"
            fill={palette.eggSpot}
            fillOpacity="0.35"
          />

          {/* Cute Hatch Crack Lines */}
          <path
            d="M108 106L120 114L130 104L142 115L154 107"
            stroke="#9E3E51"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Glowing Heartbeat Center */}
          <path
            d="M130 142C130 142 114 130 114 121C114 115.5 118.5 112 123 112C126.5 112 130 115.5 130 115.5C130 115.5 133.5 112 137 112C141.5 112 146 115.5 146 121C146 130 130 142 130 142Z"
            fill="#FF6584"
          />

          {/* Little Sprout or Accessory on Top of Egg */}
          {accessory === 'star_crown' ? (
            <path
              d="M112 46L117 30L130 40L143 30L148 46H112Z"
              fill="#FFECCC"
              stroke="#FF8A9E"
              strokeWidth="2"
            />
          ) : (
            <g>
              <path
                d="M130 42V28"
                stroke="#6A5D44"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <ellipse
                cx="123"
                cy="27"
                rx="7"
                ry="4"
                transform="rotate(-20 123 27)"
                fill="#88D49E"
              />
              <ellipse
                cx="137"
                cy="27"
                rx="7"
                ry="4"
                transform="rotate(20 137 27)"
                fill="#88D49E"
              />
            </g>
          )}
        </g>

        {/* Cozy Nest Front Rim Ribbon */}
        <path
          d="M62 168C84 186 176 186 198 168L190 184C168 198 92 198 70 184L62 168Z"
          fill="#FFECCC"
          stroke="#FDE2B3"
          strokeWidth="2"
        />
        {/* Bow on Nest */}
        <path d="M118 176L130 183L118 190V176Z" fill="#FF8A9E" />
        <path d="M142 176L130 183L142 190V176Z" fill="#FF8A9E" />
        <circle cx="130" cy="183" r="4" fill="#FFFDF8" />

        {/* Floating Warmth Hearts */}
        <path
          d="M68 78C68 78 59 71 59 65C59 61.5 62 59 65 59C66.8 59 68 60.8 68 60.8C68 60.8 69.2 59 71 59C74 59 77 61.5 77 65C77 71 68 78 68 78Z"
          fill="#FF8A9E"
        />
        <path
          d="M196 66C196 66 186 58 186 51C186 47 189.5 44 193 44C194.8 44 196 46 196 46C196 46 197.2 44 199 44C202.5 44 206 47 206 51C206 58 196 66 196 66Z"
          fill="#FF6584"
        />
      </svg>
    );
  }

  const stageScale =
    stage === 'baby'
      ? 0.82
      : stage === 'toddler'
      ? 0.89
      : stage === 'youth'
      ? 0.95
      : stage === 'bloom'
      ? 1.0
      : 1.05;

  return (
    <svg
      viewBox="0 0 260 220"
      data-testid={`pet-species-svg-${speciesId}`}
      className="w-48 h-42 mx-auto select-none transition-transform duration-200 hover:scale-105"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Bloom & Adult Stage Aura */}
      {(stage === 'bloom' || stage === 'adult') && (
        <circle
          cx="130"
          cy="118"
          r="82"
          fill={stage === 'bloom' ? '#FDE4EA' : '#FFECCC'}
          fillOpacity="0.45"
        />
      )}

      {/* Adult Stage Radiant Halo */}
      {stage === 'adult' && (
        <ellipse
          cx="130"
          cy="42"
          rx="34"
          ry="7"
          stroke="#F7C578"
          strokeWidth="3"
          fill="#FFFDF8"
          fillOpacity="0.6"
        />
      )}

      {/* Bloom Stage Floating Sakura Petals */}
      {stage === 'bloom' && (
        <g>
          <ellipse
            cx="62"
            cy="78"
            rx="6"
            ry="3.5"
            transform="rotate(-25 62 78)"
            fill="#F497A9"
          />
          <ellipse
            cx="198"
            cy="88"
            rx="6"
            ry="3.5"
            transform="rotate(30 198 88)"
            fill="#F497A9"
          />
          <ellipse
            cx="70"
            cy="148"
            rx="5"
            ry="3"
            transform="rotate(15 70 148)"
            fill="#F9BCC8"
          />
        </g>
      )}

      {/* Cozy plush rug shadow */}
      <ellipse
        cx="130"
        cy="188"
        rx="82"
        ry="18"
        fill="#FFECCC"
        stroke="#FDE2B3"
        strokeWidth="2"
      />

      <g
        transform={`translate(130, 130) scale(${stageScale}) translate(-130, -130)`}
      >
        {/* Species-specific Ears & Tail */}
        {speciesId === 'mochi_bunny' && (
          <>
            <ellipse
              cx="74"
              cy="122"
              rx="20"
              ry="42"
              transform="rotate(18 74 122)"
              fill={palette.earOuter}
              stroke={palette.stroke}
              strokeWidth="3"
            />
            <ellipse
              cx="74"
              cy="124"
              rx="10"
              ry="26"
              transform="rotate(18 74 124)"
              fill={palette.earInner}
            />
            <ellipse
              cx="186"
              cy="122"
              rx="20"
              ry="42"
              transform="rotate(-18 186 122)"
              fill={palette.earOuter}
              stroke={palette.stroke}
              strokeWidth="3"
            />
            <ellipse
              cx="186"
              cy="124"
              rx="10"
              ry="26"
              transform="rotate(-18 186 124)"
              fill={palette.earInner}
            />
          </>
        )}

        {speciesId === 'caramel_kitty' && (
          <>
            {/* Fluffy Caramel Cat Tail */}
            <path
              d="M178 162C206 158 214 132 198 118C188 110 180 124 186 136"
              stroke={palette.earOuter}
              strokeWidth="14"
              strokeLinecap="round"
            />
            {/* Pointed Cat Ears */}
            <path
              d="M78 88L68 48L106 68Z"
              fill={palette.earOuter}
              stroke={palette.stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M80 82L74 56L100 70Z" fill={palette.earInner} />
            <path
              d="M182 88L192 48L154 68Z"
              fill={palette.earOuter}
              stroke={palette.stroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M180 82L186 56L160 70Z" fill={palette.earInner} />
          </>
        )}

        {speciesId === 'creamy_bear' && (
          <>
            <circle
              cx="84"
              cy="72"
              r="20"
              fill={palette.earOuter}
              stroke={palette.stroke}
              strokeWidth="3"
            />
            <circle cx="84" cy="72" r="10" fill={palette.earInner} />
            <circle
              cx="176"
              cy="72"
              r="20"
              fill={palette.earOuter}
              stroke={palette.stroke}
              strokeWidth="3"
            />
            <circle cx="176" cy="72" r="10" fill={palette.earInner} />
          </>
        )}

        {speciesId === 'strawberry_capybara' && (
          <>
            <ellipse
              cx="84"
              cy="76"
              rx="14"
              ry="10"
              transform="rotate(-20 84 76)"
              fill={palette.earOuter}
            />
            <ellipse
              cx="176"
              cy="76"
              rx="14"
              ry="10"
              transform="rotate(20 176 76)"
              fill={palette.earOuter}
            />
          </>
        )}

        {/* Main Plush Body */}
        <rect
          x="72"
          y="68"
          width="116"
          height="112"
          rx="56"
          fill={palette.body}
          stroke={palette.stroke}
          strokeWidth="3"
        />

        {/* Caramel Kitty Forehead Patch */}
        {speciesId === 'caramel_kitty' && (
          <path
            d="M108 70C118 86 142 86 152 70"
            fill={palette.earOuter}
            fillOpacity="0.55"
          />
        )}

        {/* Cute Paws */}
        <ellipse
          cx="102"
          cy="176"
          rx="14"
          ry="9"
          fill="#FFFDF8"
          stroke={palette.stroke}
          strokeWidth="2.5"
        />
        <ellipse
          cx="158"
          cy="176"
          rx="14"
          ry="9"
          fill="#FFFDF8"
          stroke={palette.stroke}
          strokeWidth="2.5"
        />

        {/* Eyes depending on action */}
        {lastAction === 'sleep' ? (
          <>
            <path
              d="M100 118C104 123 112 123 116 118"
              stroke="#4A3E3D"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M144 118C148 123 156 123 160 118"
              stroke="#4A3E3D"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="108" cy="116" r="5.5" fill="#4A3E3D" />
            <circle cx="106" cy="114" r="2" fill="#FFFDF8" />
            <circle cx="152" cy="116" r="5.5" fill="#4A3E3D" />
            <circle cx="150" cy="114" r="2" fill="#FFFDF8" />
          </>
        )}

        {/* Rosy Cheeks */}
        <ellipse
          cx="92"
          cy="126"
          rx="9"
          ry="5.5"
          fill="#FF8A9E"
          fillOpacity="0.6"
        />
        <ellipse
          cx="168"
          cy="126"
          rx="9"
          ry="5.5"
          fill="#FF8A9E"
          fillOpacity="0.6"
        />

        {/* Bear / Capybara Snout Detail */}
        {speciesId === 'creamy_bear' && (
          <ellipse cx="130" cy="126" rx="14" ry="10" fill="#FFFDF8" />
        )}
        {speciesId === 'strawberry_capybara' && (
          <rect
            x="114"
            y="116"
            width="32"
            height="22"
            rx="10"
            fill="#D4A68A"
          />
        )}

        {/* Whiskers & Mouth */}
        <path
          d="M123 125C125.5 129 130 129 130 125C130 129 134.5 129 137 125"
          stroke="#4A3E3D"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Baby Stage Cracked Eggshell Hat when no hat accessory */}
        {stage === 'baby' && accessory === 'none' && (
          <path
            d="M96 76C98 54 114 46 130 46C146 46 162 54 164 76L152 68L140 76L130 66L120 76L108 68L96 76Z"
            fill="#FFFDF8"
            stroke="#F5E8E0"
            strokeWidth="2.5"
          />
        )}

        {/* Toddler Stage Cute Clover Sprout */}
        {stage === 'toddler' && accessory === 'none' && (
          <g>
            <path
              d="M130 68V52"
              stroke="#6A5D44"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="123"
              cy="51"
              rx="7"
              ry="4"
              transform="rotate(-20 123 51)"
              fill="#88D49E"
            />
            <ellipse
              cx="137"
              cy="51"
              rx="7"
              ry="4"
              transform="rotate(20 137 51)"
              fill="#88D49E"
            />
          </g>
        )}

        {/* Youth Stage Golden Bell Collar */}
        {stage === 'youth' && accessory === 'none' && (
          <g>
            <path
              d="M104 142C116 148 144 148 156 142"
              stroke="#F08A9D"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle
              cx="130"
              cy="149"
              r="6"
              fill="#FFE39F"
              stroke="#E5A952"
              strokeWidth="1.8"
            />
          </g>
        )}

        {/* Bloom & Adult Stage Sakura Collar Ribbon */}
        {(stage === 'bloom' || stage === 'adult') && accessory === 'none' && (
          <g>
            <path
              d="M98 142C114 152 146 152 162 142L156 158C140 164 120 164 104 158L98 142Z"
              fill="#FCE4EA"
              stroke="#F08A9D"
              strokeWidth="2"
            />
            <circle cx="130" cy="151" r="4.5" fill="#E06D85" />
          </g>
        )}

        {/* Capybara Signature Little Strawberry on Head when accessory is none */}
        {speciesId === 'strawberry_capybara' && accessory === 'none' && (
          <g>
            <circle cx="130" cy="60" r="10" fill="#FF6584" />
            <path
              d="M124 50C128 47 132 47 136 50"
              stroke="#529471"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Accessories */}
        {accessory === 'strawberry_beret' && (
          <g>
            <ellipse
              cx="130"
              cy="68"
              rx="38"
              ry="15"
              fill="#FF8A9E"
              stroke="#FF6584"
              strokeWidth="2"
            />
            <path
              d="M126 52C128 46 132 46 134 52"
              stroke="#6A5D44"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="118" cy="66" r="2.5" fill="#FFFDF8" />
            <circle cx="130" cy="63" r="2.5" fill="#FFFDF8" />
            <circle cx="142" cy="67" r="2.5" fill="#FFFDF8" />
          </g>
        )}

        {accessory === 'apricot_bib' && (
          <g>
            <path
              d="M100 142C112 150 148 150 160 142L154 164C138 170 122 170 106 164L100 142Z"
              fill="#FFECCC"
              stroke="#FDE2B3"
              strokeWidth="2"
            />
            <circle cx="130" cy="155" r="4" fill="#FF6584" />
          </g>
        )}

        {accessory === 'peach_ribbon' && (
          <g>
            <path d="M116 144L130 152L116 160V144Z" fill="#FF6584" />
            <path d="M144 144L130 152L144 160V144Z" fill="#FF6584" />
            <circle cx="130" cy="152" r="4.5" fill="#FFECCC" />
          </g>
        )}

        {accessory === 'star_crown' && (
          <g>
            <path
              d="M106 68L112 46L130 58L148 46L154 68H106Z"
              fill="#FFECCC"
              stroke="#FF8A9E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="112" cy="43" r="3" fill="#FF6584" />
            <circle cx="130" cy="39" r="4" fill="#FF6584" />
            <circle cx="148" cy="43" r="3" fill="#FF6584" />
          </g>
        )}
      </g>

      {/* Bath Bubbles Effect when lastAction === 'bath' */}
      {lastAction === 'bath' && (
        <g>
          <circle
            cx="66"
            cy="112"
            r="10"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="1.5"
          />
          <circle
            cx="78"
            cy="92"
            r="6"
            fill="#FFFDF8"
            stroke="#FDE2B3"
            strokeWidth="1.5"
          />
          <circle
            cx="196"
            cy="116"
            r="9"
            fill="#FFFDF8"
            stroke="#FF8A9E"
            strokeWidth="1.5"
          />
        </g>
      )}

      {/* Floating Heart */}
      <path
        d="M196 62C196 62 184 53 184 45C184 40 188 37 192 37C194.5 37 196 39.5 196 39.5C196 39.5 197.5 37 200 37C204 37 208 40 208 45C208 53 196 62 196 62Z"
        fill="#FF6584"
      />
    </svg>
  );
};

