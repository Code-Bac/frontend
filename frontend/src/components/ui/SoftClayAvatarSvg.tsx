import { memo, useId } from 'react';
import { cn } from '../../lib/utils/cn';
import { ILLUSTRATION_TOKENS } from './avatarPresets';
import { SOFT_CLAY_SKIN_TONES, type SoftClayAvatarSpec } from './softClayAvatars';

export interface SoftClayAvatarSvgProps {
  avatar: SoftClayAvatarSpec;
  showCrown?: boolean;
  className?: string;
}

export const SoftClayAvatarSvg = memo(function SoftClayAvatarSvg({
  avatar,
  showCrown = false,
  className = 'w-14 h-14',
}: SoftClayAvatarSvgProps) {
  const uid = `${useId().replace(/:/g, '_')}-${avatar.id}`;
  const skin = SOFT_CLAY_SKIN_TONES[avatar.skin] ?? SOFT_CLAY_SKIN_TONES.lightWheat;
  const hCol = avatar.hairColor ?? ['#4A3228', '#301F18', '#1C110C'];
  const oCol = avatar.outfitColor;
  const accent = avatar.accentColor || '#FFFFFF';
  const hijab = avatar.hijab;
  const hat = avatar.hat;
  const hasHijab = Boolean(hijab);
  const browColor = hasHijab ? '#3A2820' : hCol[1];

  const renderBackHair = () => {
    if (hasHijab) {
      return (
        <path
          d="M 27 56 C 26 30 40 20 60 20 C 80 20 94 30 93 56 C 94 74 98 86 95 96 C 85 103 35 103 25 96 C 22 86 26 74 27 56 Z"
          fill={`url(#hijab-back-${uid})`}
        />
      );
    }

    switch (avatar.hairStyle) {
      case 'high-bun':
        return (
          <g>
            <circle cx="60" cy="21" r="11.5" fill={`url(#hair-${uid})`} />
            <ellipse
              cx="56.5"
              cy="17.5"
              rx="4.5"
              ry="2.2"
              fill="#FFFFFF"
              opacity="0.18"
              transform="rotate(-20 56.5 17.5)"
            />
            <path
              d="M 33 58 C 33 34 45 25 60 25 C 75 25 87 34 87 58 Z"
              fill={`url(#hair-dark-${uid})`}
            />
          </g>
        );
      case 'double-buns':
        return (
          <g>
            <circle cx="36" cy="28" r="9.5" fill={`url(#hair-${uid})`} />
            <circle cx="84" cy="28" r="9.5" fill={`url(#hair-${uid})`} />
            <ellipse
              cx="33.5"
              cy="25"
              rx="3.2"
              ry="1.6"
              fill="#FFFFFF"
              opacity="0.16"
              transform="rotate(-25 33.5 25)"
            />
            <ellipse
              cx="81.5"
              cy="25"
              rx="3.2"
              ry="1.6"
              fill="#FFFFFF"
              opacity="0.16"
              transform="rotate(-25 81.5 25)"
            />
          </g>
        );
      case 'ponytail-bangs':
        return (
          <g>
            <path
              d="M 74 34 C 90 34 98 48 95 68 C 93 78 86 84 82 78 C 80 74 84 62 79 52 Z"
              fill={`url(#hair-dark-${uid})`}
            />
            <path
              d="M 76 37 C 87 39 93 50 91 65"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.15"
            />
          </g>
        );
      case 'bob':
        return (
          <path
            d="M 29 54 C 29 29 42 22 60 22 C 78 22 91 29 91 54 C 92 71 88 83 80 86 C 74 88 46 88 40 86 C 32 83 28 71 29 54 Z"
            fill={`url(#hair-dark-${uid})`}
          />
        );
      case 'wavy-bob':
        return (
          <path
            d="M 28 54 C 28 29 42 22 60 22 C 78 22 92 29 92 54 C 95 66 91 74 93 82 C 94 89 86 94 79 92 L 41 92 C 34 94 26 89 27 82 C 29 74 25 66 28 54 Z"
            fill={`url(#hair-dark-${uid})`}
          />
        );
      case 'long-wavy':
        return (
          <path
            d="M 28 54 C 28 28 42 21 60 21 C 78 21 92 28 92 54 C 95 69 91 80 94 94 C 95 101 88 106 80 105 L 40 105 C 32 106 25 101 26 94 C 29 80 25 69 28 54 Z"
            fill={`url(#hair-dark-${uid})`}
          />
        );
      case 'braids':
        return (
          <g>
            <path
              d="M 30 52 C 30 28 43 22 60 22 C 77 22 90 28 90 52 Z"
              fill={`url(#hair-dark-${uid})`}
            />
            <g fill={`url(#hair-${uid})`}>
              <ellipse cx="35" cy="70" rx="5.5" ry="6" />
              <ellipse cx="34" cy="79" rx="5.2" ry="5.8" />
              <ellipse cx="33.5" cy="88" rx="4.8" ry="5.5" />
              <ellipse cx="33.5" cy="96" rx="4.2" ry="4.8" />
              <rect x="30.5" y="99" width="6" height="2.4" rx="1.2" fill={oCol[0]} />
              <path d="M 31 101.5 Q 33.5 109 36 101.5 Z" fill={hCol[1]} />
            </g>
            <g fill={`url(#hair-${uid})`}>
              <ellipse cx="85" cy="70" rx="5.5" ry="6" />
              <ellipse cx="86" cy="79" rx="5.2" ry="5.8" />
              <ellipse cx="86.5" cy="88" rx="4.8" ry="5.5" />
              <ellipse cx="86.5" cy="96" rx="4.2" ry="4.8" />
              <rect x="83.5" y="99" width="6" height="2.4" rx="1.2" fill={oCol[0]} />
              <path d="M 84 101.5 Q 86.5 109 89 101.5 Z" fill={hCol[1]} />
            </g>
          </g>
        );
      case 'female-curly':
        return (
          <g fill={`url(#hair-dark-${uid})`}>
            <circle cx="32" cy="44" r="11" />
            <circle cx="28" cy="57" r="11" />
            <circle cx="30" cy="70" r="10.5" />
            <circle cx="35" cy="81" r="9.5" />
            <circle cx="88" cy="44" r="11" />
            <circle cx="92" cy="57" r="11" />
            <circle cx="90" cy="70" r="10.5" />
            <circle cx="85" cy="81" r="9.5" />
            <circle cx="44" cy="30" r="11.5" />
            <circle cx="60" cy="26" r="12" />
            <circle cx="76" cy="30" r="11.5" />
          </g>
        );
      case 'afro-natural':
        return (
          <g fill={`url(#hair-${uid})`}>
            <circle cx="60" cy="44" r="34" fill={`url(#hair-dark-${uid})`} />
            <circle cx="33" cy="42" r="12" />
            <circle cx="30" cy="55" r="11" />
            <circle cx="87" cy="42" r="12" />
            <circle cx="90" cy="55" r="11" />
            <circle cx="42" cy="28" r="12.5" />
            <circle cx="60" cy="23" r="13.5" />
            <circle cx="78" cy="28" r="12.5" />
            <path
              d="M 45 21 Q 60 15 75 21"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.14"
            />
          </g>
        );
      default:
        return null;
    }
  };

  const renderOutfit = () => (
    <g clipPath={`url(#clip-body-${uid})`}>
      <path d="M 24 114 C 25 94 38 86 60 86 C 82 86 95 94 96 114 Z" fill={`url(#outfit-${uid})`} />

      <path
        d="M 31 104 C 33 94 42 90 50 89"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.16"
      />

      {avatar.outfitStyle === 'crewneck' && (
        <path
          d="M 48 86 Q 60 95 72 86"
          fill="none"
          stroke={oCol[2]}
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.45"
        />
      )}

      {avatar.outfitStyle === 'crewneck-tee' && (
        <g>
          <path d="M 48 85 Q 60 95 72 85 L 70 84 Q 60 91 50 84 Z" fill={accent} />
          <path
            d="M 47 86 Q 60 97 73 86"
            fill="none"
            stroke={oCol[2]}
            strokeWidth="2.5"
            opacity="0.4"
          />
        </g>
      )}

      {avatar.outfitStyle === 'gold-trim' && (
        <path
          d="M 48 86 Q 60 95 72 86"
          fill="none"
          stroke={accent}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}

      {avatar.outfitStyle === 'blazer' && (
        <g>
          <path d="M 49 86 L 60 106 L 71 86 Z" fill={accent} />
          <path d="M 48 86 L 55 104 L 46 99 Z" fill={oCol[2]} opacity="0.65" />
          <path d="M 72 86 L 65 104 L 74 99 Z" fill={oCol[2]} opacity="0.65" />
          <path d="M 52 86 L 60 93 L 68 86" fill="none" stroke="#CBD5E1" strokeWidth="1.2" />
        </g>
      )}

      {avatar.outfitStyle === 'hoodie' && (
        <g>
          <path
            d="M 42 87 C 46 95 54 97 60 97 C 66 97 74 95 78 87"
            fill="none"
            stroke={oCol[2]}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path d="M 53 96 L 52 108" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <path d="M 67 96 L 68 108" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="52" cy="108.5" r="1.4" fill={accent} />
          <circle cx="68" cy="108.5" r="1.4" fill={accent} />
        </g>
      )}

      {avatar.outfitStyle === 'cardigan' && (
        <g>
          <path d="M 48 86 L 60 112 L 72 86 Z" fill={accent} />
          <path
            d="M 48 86 L 60 112 L 72 86"
            fill="none"
            stroke={oCol[2]}
            strokeWidth="2.5"
            strokeLinejoin="round"
            opacity="0.5"
          />
        </g>
      )}

      {avatar.outfitStyle === 'polo' && (
        <g>
          <path d="M 50 86 L 56 94 L 60 90 L 64 94 L 70 86" fill={accent} opacity="0.9" />
          <line
            x1="60"
            y1="90"
            x2="60"
            y2="102"
            stroke={oCol[2]}
            strokeWidth="1.8"
            opacity="0.45"
          />
          <circle cx="60" cy="95" r="1.1" fill={accent} />
          <circle cx="60" cy="99.5" r="1.1" fill={accent} />
        </g>
      )}

      {avatar.outfitStyle === 'turtleneck' && (
        <rect
          x="49"
          y="80"
          width="22"
          height="12"
          rx="5"
          fill={`url(#outfit-${uid})`}
          stroke={oCol[2]}
          strokeWidth="1"
          strokeOpacity="0.3"
        />
      )}

      {avatar.outfitStyle === 'striped' && (
        <g stroke={accent} strokeWidth="3.2" opacity="0.88">
          <line x1="24" y1="95" x2="96" y2="95" />
          <line x1="24" y1="103" x2="96" y2="103" />
          <line x1="24" y1="111" x2="96" y2="111" />
        </g>
      )}

      {avatar.outfitStyle === 'varsity' && (
        <g>
          <path
            d="M 46 86 Q 60 95 74 86"
            fill="none"
            stroke={accent}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <line x1="60" y1="92" x2="60" y2="114" stroke={accent} strokeWidth="2.2" opacity="0.85" />
        </g>
      )}

      {avatar.outfitStyle === 'henley' && (
        <g>
          <path
            d="M 48 86 Q 60 94 72 86"
            fill="none"
            stroke={oCol[2]}
            strokeWidth="2.5"
            opacity="0.5"
          />
          <line x1="60" y1="91" x2="60" y2="104" stroke={oCol[2]} strokeWidth="2" opacity="0.45" />
          <circle cx="60" cy="95" r="1.2" fill={accent} />
          <circle cx="60" cy="100" r="1.2" fill={accent} />
        </g>
      )}
    </g>
  );

  const renderFrontHairAndHeadwear = () => {
    if (hijab) {
      return (
        <g>
          <path
            d="M 35 49 C 38 35 48 29 60 29 C 72 29 82 35 85 49 C 78 40 69 37 60 37 C 51 37 42 40 35 49 Z"
            fill={hijab.undercap}
          />
          <path
            d="M 60 20 C 41 20 28 31 27 51 C 26 67 28 84 36 93 C 44 100 54 102 62 102 C 72 102 82 99 88 92 C 94 84 94 67 93 51 C 92 31 79 20 60 20 Z M 60 34 C 73 34 82 44 82 57 C 82 71 73 82 60 82 C 47 82 38 71 38 57 C 38 44 47 34 60 34 Z"
            fill={`url(#hijab-${uid})`}
            fillRule="evenodd"
          />
          <path
            d="M 36 80 C 44 91 58 95 75 91 C 83 89 88 84 91 77"
            fill="none"
            stroke={hijab.colors[2]}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M 41 87 C 52 96 68 97 82 91"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.22"
          />
          <path
            d="M 43 28 C 51 23 64 23 73 27"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.22"
          />
        </g>
      );
    }

    if (hat?.type === 'cap') {
      return (
        <g>
          <path d="M 33 49 C 32 54 34 57 36 56 L 37 48 Z" fill={hCol[1]} />
          <path d="M 87 49 C 88 54 86 57 84 56 L 83 48 Z" fill={hCol[1]} />
          <path
            d="M 32 47 C 33 28 45 21 60 21 C 75 21 87 28 88 47 C 78 43 42 43 32 47 Z"
            fill={`url(#hat-${uid})`}
          />
          <ellipse cx="60" cy="21.5" rx="3.2" ry="1.8" fill={hat.colors[2]} />
          <path
            d="M 31 46 C 44 40 76 40 89 46 C 85 51 74 51 60 50 C 46 51 35 51 31 46 Z"
            fill={hat.colors[2]}
          />
          <path
            d="M 43 29 C 52 25 65 25 74 28"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.22"
          />
        </g>
      );
    }

    if (hat?.type === 'beanie') {
      return (
        <g>
          <path d="M 34 48 C 33 54 35 58 37 56 L 38 47 Z" fill={hCol[1]} />
          <path d="M 86 48 C 87 54 85 58 83 56 L 82 47 Z" fill={hCol[1]} />
          <path d="M 32 46 C 33 26 45 19 60 19 C 75 19 87 26 88 46 Z" fill={`url(#hat-${uid})`} />
          <path
            d="M 46 23 C 45 31 44 37 44 42"
            stroke={hat.colors[2]}
            strokeWidth="1.5"
            opacity="0.25"
            fill="none"
          />
          <path
            d="M 60 20 L 60 41"
            stroke={hat.colors[2]}
            strokeWidth="1.5"
            opacity="0.25"
            fill="none"
          />
          <path
            d="M 74 23 C 75 31 76 37 76 42"
            stroke={hat.colors[2]}
            strokeWidth="1.5"
            opacity="0.25"
            fill="none"
          />
          <rect x="30.5" y="40" width="59" height="10" rx="5" fill={`url(#hat-cuff-${uid})`} />
          <path
            d="M 42 27 C 50 23 62 23 70 26"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.2"
          />
        </g>
      );
    }

    switch (avatar.hairStyle) {
      case 'side-part':
        return (
          <g>
            <path
              d="M 33 52 C 32 32 44 23 60 23 C 77 23 88 32 87 52 C 85 45 81 39 74 37 C 66 35 55 37 46 42 C 40 45 36 48 33 52 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 44 30 C 54 26 67 26 75 30"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.18"
            />
          </g>
        );
      case 'male-curly':
        return (
          <g fill={`url(#hair-${uid})`}>
            <circle cx="38" cy="40" r="8.5" />
            <circle cx="46" cy="31" r="9.5" />
            <circle cx="58" cy="27" r="10.5" />
            <circle cx="71" cy="30" r="9.8" />
            <circle cx="81" cy="39" r="8.8" />
            <circle cx="43" cy="38" r="7.5" />
            <circle cx="54" cy="35" r="8" />
            <circle cx="66" cy="35" r="8" />
            <circle cx="76" cy="40" r="7.2" />
            <path
              d="M 48 25 C 56 22 65 22 71 25"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.16"
            />
          </g>
        );
      case 'tousled':
        return (
          <g>
            <path
              d="M 33 52 C 32 31 44 23 60 23 C 76 23 88 31 87 52 C 84 44 79 40 73 41 C 68 42 65 38 59 41 C 53 44 48 39 42 43 C 38 45 35 48 33 52 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 45 29 C 55 26 66 26 74 29"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              opacity="0.17"
            />
          </g>
        );
      case 'wavy-short':
        return (
          <g>
            <path
              d="M 33 51 C 32 31 44 22 60 22 C 76 22 88 31 87 51 C 84 43 78 38 71 38 C 63 38 56 41 48 40 C 41 39 36 44 33 51 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 45 28 C 55 25 66 25 74 28"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              opacity="0.18"
            />
          </g>
        );
      case 'fade':
        return (
          <g>
            <path
              d="M 36 45 C 36 30 46 24 60 24 C 74 24 84 30 84 45 C 80 39 72 36 60 36 C 48 36 40 39 36 45 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 47 29 C 55 27 65 27 72 29"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
              opacity="0.14"
            />
          </g>
        );
      case 'swept-wavy':
        return (
          <g>
            <path
              d="M 33 52 C 31 32 43 22 60 22 C 77 22 89 32 87 52 C 84 44 79 38 71 37 C 61 36 53 43 43 43 C 38 43 35 47 33 52 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 44 29 C 54 25 67 25 76 29"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.28"
            />
          </g>
        );
      case 'swept-back':
        return (
          <g>
            <path
              d="M 33 50 C 33 29 45 21 60 21 C 75 21 87 29 87 50 C 83 41 75 35 60 35 C 45 35 37 41 33 50 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 46 27 C 55 24 66 24 74 27"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
              opacity="0.2"
            />
          </g>
        );
      case 'fluffy':
        return (
          <g>
            <path
              d="M 31 53 C 29 31 42 21 60 21 C 78 21 91 31 89 53 C 85 45 80 41 74 42 C 68 43 63 39 57 42 C 51 45 45 40 39 44 C 35 46 33 49 31 53 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 44 28 C 54 24 66 24 75 28"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.18"
            />
          </g>
        );
      case 'short-coils':
        return (
          <g fill={`url(#hair-${uid})`}>
            <path d="M 35 47 C 35 30 46 24 60 24 C 74 24 85 30 85 47 C 79 40 71 37 60 37 C 49 37 41 40 35 47 Z" />
            <circle cx="43" cy="30" r="5" />
            <circle cx="52" cy="27" r="5.2" />
            <circle cx="60" cy="26" r="5.4" />
            <circle cx="68" cy="27" r="5.2" />
            <circle cx="77" cy="30" r="5" />
          </g>
        );
      case 'middle-part':
        return (
          <g>
            <path
              d="M 33 53 C 32 32 44 23 60 23 C 76 23 88 32 87 53 C 83 45 77 39 68 38 C 63 38 61 36 60 34 C 59 36 57 38 52 38 C 43 39 37 45 33 53 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 44 29 C 50 26 55 26 58 28"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.18"
            />
            <path
              d="M 62 28 C 65 26 70 26 76 29"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.18"
            />
          </g>
        );
      case 'quiff':
        return (
          <g>
            <path
              d="M 34 50 C 33 34 42 26 52 24 C 60 18 75 19 82 28 C 86 33 88 41 86 50 C 82 41 75 37 64 36 C 53 35 41 39 34 50 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 54 24 C 63 22 72 24 78 29"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              opacity="0.2"
            />
          </g>
        );
      case 'high-bun':
      case 'double-buns':
      case 'ponytail-bangs':
        return (
          <g>
            <path
              d="M 33 53 C 33 32 44 25 60 25 C 76 25 87 32 87 53 C 83 44 77 39 67 38 C 58 37 49 41 41 44 C 37 46 35 49 33 53 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 45 31 C 54 28 66 28 75 31"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              opacity="0.18"
            />
          </g>
        );
      case 'bob':
      case 'wavy-bob':
      case 'long-wavy':
      case 'braids':
        return (
          <g>
            <path
              d="M 32 55 C 32 31 44 24 60 24 C 76 24 88 31 88 55 C 84 45 77 39 68 38 C 63 38 61 36 60 34 C 59 36 57 38 52 38 C 43 39 36 45 32 55 Z"
              fill={`url(#hair-${uid})`}
            />
            <path
              d="M 44 30 C 50 27 55 27 58 29"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              opacity="0.22"
            />
            <path
              d="M 62 29 C 65 27 70 27 76 30"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
              opacity="0.22"
            />
          </g>
        );
      case 'female-curly':
        return (
          <g fill={`url(#hair-${uid})`}>
            <circle cx="42" cy="36" r="8.5" />
            <circle cx="53" cy="31" r="9.5" />
            <circle cx="67" cy="31" r="9.5" />
            <circle cx="78" cy="36" r="8.5" />
            <circle cx="35" cy="45" r="7" />
            <circle cx="85" cy="45" r="7" />
            <path
              d="M 48 27 C 56 24 65 24 72 27"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
              opacity="0.16"
            />
          </g>
        );
      case 'afro-natural':
        return (
          <g fill={`url(#hair-${uid})`}>
            <path d="M 35 46 C 37 32 47 26 60 26 C 73 26 83 32 85 46 C 78 39 70 36 60 36 C 50 36 42 39 35 46 Z" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderGlasses = () => {
    if (!avatar.glasses) return null;
    const isGold = avatar.glasses === 'round-gold';
    const isRect = avatar.glasses === 'rect-dark' || avatar.glasses === 'rect-thin';
    const strokeCol = isGold ? '#D4A037' : '#262930';
    const strokeW = avatar.glasses === 'rect-thin' ? 1.8 : 2.2;

    if (isRect) {
      return (
        <g stroke={strokeCol} strokeWidth={strokeW} fill="rgba(255,255,255,0.16)">
          <rect x="40" y="51" width="16.5" height="12" rx="3.5" />
          <rect x="63.5" y="51" width="16.5" height="12" rx="3.5" />
          <path d="M 56.5 56 Q 60 54.5 63.5 56" fill="none" />
          <line x1="35" y1="55" x2="40" y2="55.5" />
          <line x1="80" y1="55.5" x2="85" y2="55" />
        </g>
      );
    }

    return (
      <g stroke={strokeCol} strokeWidth={strokeW} fill="rgba(255,255,255,0.16)">
        <circle cx="48.5" cy="57" r="8.2" />
        <circle cx="71.5" cy="57" r="8.2" />
        <path d="M 56.7 56.5 Q 60 54.5 63.3 56.5" fill="none" />
        <line x1="35" y1="55.5" x2="40.3" y2="56.5" />
        <line x1="79.7" y1="56.5" x2="85" y2="55.5" />
      </g>
    );
  };

  const renderHeadphones = () => {
    if (!avatar.headphones) return null;
    const { band, cup, cupDark } = avatar.headphones;
    return (
      <g>
        <path
          d="M 31 55 C 30 24 44 17 60 17 C 76 17 90 24 89 55"
          fill="none"
          stroke={band}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 42 22 C 51 18 69 18 78 22"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.3"
        />
        <rect
          x="26"
          y="49"
          width="9"
          height="19"
          rx="4.5"
          fill={cup}
          stroke={cupDark}
          strokeWidth="1.2"
        />
        <rect x="28" y="53" width="2.2" height="8" rx="1.1" fill="#FFFFFF" opacity="0.35" />
        <rect
          x="85"
          y="49"
          width="9"
          height="19"
          rx="4.5"
          fill={cup}
          stroke={cupDark}
          strokeWidth="1.2"
        />
        <rect x="87" y="53" width="2.2" height="8" rx="1.1" fill="#FFFFFF" opacity="0.35" />
      </g>
    );
  };

  const renderSmile = () => {
    if (avatar.smile === 'grin') {
      return (
        <path
          d="M 53.5 67.5 Q 60 73.5 66.5 67.5"
          fill="none"
          stroke="#4A2C22"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
      );
    }
    if (avatar.smile === 'gentle') {
      return (
        <path
          d="M 55 68.5 Q 60 71.8 65 68.5"
          fill="none"
          stroke="#4A2C22"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      );
    }
    return (
      <path
        d="M 54 68 Q 60 72.5 66 68"
        fill="none"
        stroke="#4A2C22"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    );
  };

  return (
    <svg
      viewBox="0 0 120 120"
      className={cn('shrink-0 select-none', className)}
      aria-hidden="true"
      data-avatar-id={avatar.id}
    >
      <defs>
        <radialGradient id={`skin-${uid}`} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor={skin.highlight} />
          <stop offset="58%" stopColor={skin.mid} />
          <stop offset="100%" stopColor={skin.shadow} />
        </radialGradient>

        <linearGradient id={`neck-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={skin.shadow} />
          <stop offset="100%" stopColor={skin.mid} />
        </linearGradient>

        <linearGradient id={`outfit-${uid}`} x1="20%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={oCol[0]} />
          <stop offset="55%" stopColor={oCol[1]} />
          <stop offset="100%" stopColor={oCol[2]} />
        </linearGradient>

        <radialGradient id={`hair-${uid}`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor={hCol[0]} />
          <stop offset="55%" stopColor={hCol[1]} />
          <stop offset="100%" stopColor={hCol[2]} />
        </radialGradient>
        <linearGradient id={`hair-dark-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={hCol[1]} />
          <stop offset="100%" stopColor={hCol[2]} />
        </linearGradient>

        {hijab && (
          <>
            <radialGradient id={`hijab-${uid}`} cx="38%" cy="28%" r="72%">
              <stop offset="0%" stopColor={hijab.colors[0]} />
              <stop offset="58%" stopColor={hijab.colors[1]} />
              <stop offset="100%" stopColor={hijab.colors[2]} />
            </radialGradient>
            <linearGradient id={`hijab-back-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={hijab.colors[1]} />
              <stop offset="100%" stopColor={hijab.colors[2]} />
            </linearGradient>
          </>
        )}

        {hat && (
          <>
            <radialGradient id={`hat-${uid}`} cx="38%" cy="30%" r="70%">
              <stop offset="0%" stopColor={hat.colors[0]} />
              <stop offset="60%" stopColor={hat.colors[1]} />
              <stop offset="100%" stopColor={hat.colors[2]} />
            </radialGradient>
            <linearGradient id={`hat-cuff-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={hat.colors[0]} />
              <stop offset="100%" stopColor={hat.colors[2]} />
            </linearGradient>
          </>
        )}

        <clipPath id={`clip-body-${uid}`}>
          <rect x="0" y="0" width="120" height="114" rx="16" />
        </clipPath>
      </defs>

      {renderBackHair()}
      {renderOutfit()}

      <rect x="52" y="75" width="16" height="15" rx="6" fill={`url(#neck-${uid})`} />
      <ellipse cx="60" cy="83.5" rx="9" ry="3.2" fill="#2A160C" opacity="0.22" />

      {!hasHijab && (
        <g>
          <circle cx="34" cy="60" r="6" fill={`url(#skin-${uid})`} />
          <circle cx="34.5" cy="60.5" r="2.7" fill={skin.earInner} opacity="0.45" />
          <circle cx="86" cy="60" r="6" fill={`url(#skin-${uid})`} />
          <circle cx="85.5" cy="60.5" r="2.7" fill={skin.earInner} opacity="0.45" />
          {avatar.earrings === 'gold-studs' && (
            <>
              <circle
                cx="33.5"
                cy="64.5"
                r="1.9"
                fill="#FBBF24"
                stroke="#B45309"
                strokeWidth="0.6"
              />
              <circle
                cx="86.5"
                cy="64.5"
                r="1.9"
                fill="#FBBF24"
                stroke="#B45309"
                strokeWidth="0.6"
              />
            </>
          )}
        </g>
      )}

      <ellipse cx="60" cy="56" rx="26" ry="27" fill={`url(#skin-${uid})`} />

      {avatar.beard && (
        <path
          d="M 35 61 C 36 74 47 83 60 83 C 73 83 84 74 85 61 C 82 69 73 75 60 75 C 47 75 38 69 35 61 Z"
          fill={hCol[1]}
          opacity="0.28"
        />
      )}

      <g>
        <path
          d="M 45.5 49.5 Q 50 47.2 54.5 49.2"
          fill="none"
          stroke={browColor}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M 65.5 49.2 Q 70 47.2 74.5 49.5"
          fill="none"
          stroke={browColor}
          strokeWidth="2.1"
          strokeLinecap="round"
          opacity="0.85"
        />

        <circle cx="50" cy="57" r="3.4" fill="#1E1B18" />
        <circle cx="48.8" cy="55.7" r="1.3" fill="#FFFFFF" />
        <circle cx="51.1" cy="58.2" r="0.6" fill="#FFFFFF" opacity="0.85" />

        <circle cx="70" cy="57" r="3.4" fill="#1E1B18" />
        <circle cx="68.8" cy="55.7" r="1.3" fill="#FFFFFF" />
        <circle cx="71.1" cy="58.2" r="0.6" fill="#FFFFFF" opacity="0.85" />

        <ellipse cx="42.5" cy="64" rx="4.5" ry="2.6" fill={skin.blush} opacity="0.35" />
        <ellipse cx="77.5" cy="64" rx="4.5" ry="2.6" fill={skin.blush} opacity="0.35" />

        {renderSmile()}
      </g>

      {renderFrontHairAndHeadwear()}
      {renderGlasses()}
      {renderHeadphones()}

      {showCrown && (
        <path
          className="crown-float"
          d="M44 17 L48 6 L60 13 L72 6 L76 17 Z"
          fill={ILLUSTRATION_TOKENS.crownFill}
          stroke={ILLUSTRATION_TOKENS.crownStroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
});
