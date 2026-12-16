import { useId } from 'react';
import { cn } from '../../lib/utils/cn';
import { AVATAR_PRESETS, ILLUSTRATION_TOKENS, type AvatarKey } from './avatarPresets';
import { isSoftClayAvatarKey, SOFT_CLAY_AVATARS_BY_ID } from './softClayAvatars';
import { SoftClayAvatarSvg } from './SoftClayAvatarSvg';

export interface ClayAvatarProps {
  avatarKey?: string;
  showCrown?: boolean;
  className?: string;
}

export function ClayAvatar({
  avatarKey = 'omar',
  showCrown,
  className = 'w-14 h-14',
}: ClayAvatarProps) {
  const uid = useId().replace(/:/g, '_');

  if (isSoftClayAvatarKey(avatarKey)) {
    return (
      <SoftClayAvatarSvg
        avatar={SOFT_CLAY_AVATARS_BY_ID[avatarKey]}
        showCrown={showCrown}
        className={className}
      />
    );
  }

  const key = (avatarKey in AVATAR_PRESETS ? avatarKey : 'omar') as AvatarKey;
  const a = AVATAR_PRESETS[key];
  const crown = showCrown ?? a.crown ?? false;

  return (
    <svg viewBox="0 0 100 100" className={cn('shrink-0 select-none', className)} aria-hidden="true">
      <defs>
        <radialGradient id={`skin_${uid}`} cx="42%" cy="35%" r="60%">
          <stop offset="0%" stopColor={ILLUSTRATION_TOKENS.skinHighlight} />
          <stop offset="45%" stopColor={a.skin} />
          <stop offset="100%" stopColor={a.skinShade} />
        </radialGradient>
        <radialGradient id={`body_${uid}`} cx="40%" cy="25%" r="75%">
          <stop offset="0%" stopColor={a.outfit} />
          <stop offset="100%" stopColor={ILLUSTRATION_TOKENS.shadeDark} stopOpacity="0.35" />
        </radialGradient>
      </defs>

      <path d="M18 98 C18 76, 32 70, 50 70 C68 70, 82 76, 82 98 Z" fill={a.outfit} />
      <path
        d="M18 98 C18 76, 32 70, 50 70 C68 70, 82 76, 82 98 Z"
        fill={`url(#body_${uid})`}
        opacity="0.45"
      />

      {a.collar === 'tie' ? (
        <polygon points="46,72 54,72 52,92 48,92" fill={a.accent} />
      ) : a.collar === 'vest' ? (
        <path d="M42 72 L50 86 L58 72 Z" fill={a.accent} />
      ) : (
        <path
          d="M40 72 Q50 80 60 72"
          fill="none"
          stroke={a.accent}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      <rect x="43" y="61" width="14" height="13" rx="6" fill={a.skinShade} />
      <circle cx="25" cy="48" r="6" fill={a.skinShade} />
      <circle cx="75" cy="48" r="6" fill={a.skinShade} />
      <ellipse cx="50" cy="46" rx="24" ry="23" fill={`url(#skin_${uid})`} />
      <ellipse cx="43" cy="33" rx="8" ry="4" fill={ILLUSTRATION_TOKENS.specular} opacity="0.35" />
      <ellipse
        cx="36"
        cy="52"
        rx="4.5"
        ry="2.6"
        fill={ILLUSTRATION_TOKENS.cheekBlush}
        opacity="0.35"
      />
      <ellipse
        cx="64"
        cy="52"
        rx="4.5"
        ry="2.6"
        fill={ILLUSTRATION_TOKENS.cheekBlush}
        opacity="0.35"
      />
      <circle cx="41" cy="46" r="3.2" fill={ILLUSTRATION_TOKENS.eyeInk} />
      <circle cx="59" cy="46" r="3.2" fill={ILLUSTRATION_TOKENS.eyeInk} />
      <circle cx="40" cy="44.8" r="1" fill={ILLUSTRATION_TOKENS.specular} />
      <circle cx="58" cy="44.8" r="1" fill={ILLUSTRATION_TOKENS.specular} />
      <circle cx="50" cy="50.5" r="2.2" fill={a.skinShade} opacity="0.7" />
      <path
        d="M44 56 Q50 61 56 56"
        fill="none"
        stroke={ILLUSTRATION_TOKENS.mouthInk}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {a.hairStyle === 'parted' && (
        <path
          d="M24 44 C22 22, 40 14, 52 16 C68 14, 78 24, 76 44 C73 30, 62 24, 50 28 C38 24, 28 30, 24 44 Z"
          fill={a.hair}
        />
      )}
      {a.hairStyle === 'bun' && (
        <>
          <circle cx="50" cy="14" r="10" fill={a.hair} />
          <path
            d="M23 46 C22 22, 36 16, 50 16 C64 16, 78 22, 77 46 C72 30, 60 28, 50 28 C40 28, 28 30, 23 46 Z"
            fill={a.hair}
          />
        </>
      )}
      {a.hairStyle === 'curly' && (
        <>
          <circle cx="32" cy="24" r="11" fill={a.hair} />
          <circle cx="50" cy="19" r="12" fill={a.hair} />
          <circle cx="68" cy="24" r="11" fill={a.hair} />
          <circle cx="26" cy="35" r="8" fill={a.hair} />
          <circle cx="74" cy="35" r="8" fill={a.hair} />
        </>
      )}
      {a.hairStyle === 'bob' && (
        <path
          d="M20 52 C19 24, 34 15, 50 15 C66 15, 81 24, 80 52 C76 58, 70 58, 70 46 C70 32, 62 27, 50 27 C38 27, 30 32, 30 46 C30 58, 24 58, 20 52 Z"
          fill={a.hair}
        />
      )}
      {a.hairStyle === 'beanie' && (
        <>
          <path d="M24 36 C26 16, 74 16, 76 36 Z" fill={ILLUSTRATION_TOKENS.beanieMain} />
          <rect x="22" y="31" width="56" height="8" rx="4" fill={ILLUSTRATION_TOKENS.beanieBand} />
        </>
      )}
      {a.hairStyle === 'short' && (
        <path
          d="M26 42 C25 22, 38 16, 50 16 C62 16, 75 22, 74 42 C68 28, 32 28, 26 42 Z"
          fill={a.hair}
        />
      )}
      {a.hairStyle === 'long' && (
        <path
          d="M20 59 C15 24 30 13 50 14 C73 13 84 27 80 61 L72 73 L69 45 C67 31 60 26 50 27 C39 26 31 32 30 46 L29 73 Z"
          fill={a.hair}
        />
      )}
      {a.hairStyle === 'hijab' && (
        <path
          d="M19 52 C17 16 34 9 50 9 C68 9 83 19 81 52 L88 71 Q69 83 50 76 Q31 84 12 71 Z M28 48 C28 27 37 19 50 19 C64 19 72 28 72 48 L68 59 Q50 67 32 59 Z"
          fill={a.hair}
          fillRule="evenodd"
        />
      )}
      {a.hairStyle === 'braids' && (
        <>
          <path
            d="M22 47 C20 22 34 14 50 14 C68 14 80 24 78 48 L73 69 L65 49 C62 31 57 26 50 27 C41 26 35 33 34 49 L29 69 Z"
            fill={a.hair}
          />
          <path d="M25 47 Q16 59 25 72 Q18 82 29 91 Q37 81 30 72 Q38 60 32 49 Z" fill={a.hair} />
          <path d="M75 47 Q84 59 75 72 Q82 82 71 91 Q63 81 70 72 Q62 60 68 49 Z" fill={a.hair} />
        </>
      )}
      {a.hairStyle === 'spiky' && (
        <path
          d="M24 43 L20 29 L34 34 L33 18 L45 29 L53 13 L59 29 L74 20 L68 36 L80 34 L76 47 C69 34 61 30 50 30 C39 30 30 35 24 43 Z"
          fill={a.hair}
        />
      )}
      {a.hairStyle === 'afro' && (
        <>
          <circle cx="31" cy="29" r="12" fill={a.hair} />
          <circle cx="43" cy="19" r="13" fill={a.hair} />
          <circle cx="58" cy="18" r="13" fill={a.hair} />
          <circle cx="70" cy="29" r="12" fill={a.hair} />
          <circle cx="25" cy="39" r="9" fill={a.hair} />
          <circle cx="75" cy="39" r="9" fill={a.hair} />
        </>
      )}
      {a.hairStyle === 'cap' && (
        <>
          <path d="M24 39 C25 18 38 13 52 14 C67 14 76 23 76 40 Z" fill={a.hair} />
          <path d="M23 37 Q51 31 78 39 Q69 47 28 45 Z" fill={a.outfit} />
        </>
      )}

      {crown && (
        <path
          className="crown-float"
          d="M36 16 L40 6 L50 12 L60 6 L64 16 Z"
          fill={ILLUSTRATION_TOKENS.crownFill}
          stroke={ILLUSTRATION_TOKENS.crownStroke}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
