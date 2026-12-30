import codoAvatarSrc from '../../assets/codo/codo-avatar.webp';
import codoBodyBlankSrc from '../../assets/codo/codo-body-blank.webp';
import codoBodySrc from '../../assets/codo/codo-body.webp';
import codoHandGestureSrc from '../../assets/codo/codo-hand-gesture.webp';
import codoHandWaveSrc from '../../assets/codo/codo-hand-wave.webp';
import { cn } from '../../lib/utils/cn';
import { CodoFace, type CodoExpression } from './CodoFace';
import './codo.css';

export type CodoMood = 'idle' | 'wave' | 'think' | 'cheer';
export type CodoReaction = 'greet' | 'celebrate' | 'curious' | 'hop' | 'peek';
export type { CodoExpression };
export type CodoSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'hero';

export interface CodoProps {
  mood?: CodoMood;
  reaction?: CodoReaction | null;
  expression?: CodoExpression;
  size?: CodoSize;
  showGlyphs?: boolean;
  interactive?: boolean;
  loading?: 'eager' | 'lazy';
  label?: string;
  className?: string;
}

function resolveExpression(
  expression: CodoExpression | undefined,
  reaction: CodoReaction | null,
  mood: CodoMood,
): CodoExpression {
  if (expression) return expression;
  if (reaction) return reaction;
  if (mood === 'think') return 'think';
  if (mood === 'cheer') return 'celebrate';
  return 'happy';
}

const AVATAR_SIZE_CLASSES: Record<'2xs' | 'xs' | 'sm', string> = {
  '2xs': 'h-6 w-6',
  xs: 'h-8 w-8',
  sm: 'h-11 w-11',
};

const RIG_SIZE_CLASSES: Record<'md' | 'lg' | 'hero', string> = {
  md: 'w-[86px] h-[71px]',
  lg: 'w-[144px] h-[118px]',
  hero: 'w-[188px] h-[154px]',
};

const GLYPH_SIZE_CLASSES: Record<'md' | 'lg' | 'hero', string> = {
  md: 'text-[9px]',
  lg: 'text-[11px]',
  hero: 'text-xs',
};

export function Codo({
  mood = 'idle',
  reaction = null,
  expression,
  size = 'md',
  showGlyphs = false,
  interactive = false,
  loading = 'eager',
  label,
  className,
}: CodoProps) {
  const isCompact = size === '2xs' || size === 'xs' || size === 'sm';
  const resolvedExpression = resolveExpression(expression, reaction, mood);
  const a11yProps = label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const);

  if (isCompact) {
    return (
      <span
        {...a11yProps}
        data-codo="avatar"
        data-mood={mood}
        data-reaction={reaction ?? undefined}
        data-expression={resolvedExpression}
        data-interactive={interactive ? 'true' : undefined}
        className={cn(
          'codo-stage shrink-0 align-middle',
          AVATAR_SIZE_CLASSES[size],
          className,
        )}
      >
        <span className="codo-backlight" aria-hidden="true" />
        <img
          src={codoAvatarSrc}
          alt=""
          aria-hidden="true"
          width={192}
          height={192}
          loading={loading}
          decoding="async"
          draggable={false}
          className="codo-avatar-img relative z-10 h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(39,62,65,0.2)]"
        />
      </span>
    );
  }

  return (
    <span
      {...a11yProps}
      dir="ltr"
      data-codo="rig"
      data-mood={mood}
      data-reaction={reaction ?? undefined}
      data-expression={resolvedExpression}
      data-interactive={interactive ? 'true' : undefined}
      className={cn('codo-stage shrink-0', RIG_SIZE_CLASSES[size], className)}
    >
      <span className="codo-backlight" aria-hidden="true" />
      <span className="codo-underglow" aria-hidden="true" />

      {showGlyphs && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          <span
            className={cn(
              'codo-glyph codo-glyph--a start-[6%] top-[4%]',
              GLYPH_SIZE_CLASSES[size],
            )}
          >
            &lt;/&gt;
          </span>
          <span
            className={cn(
              'codo-glyph codo-glyph--b end-[2%] top-[56%]',
              GLYPH_SIZE_CLASSES[size],
            )}
          >
            &#123;&#125;
          </span>
          <span
            className={cn(
              'codo-glyph codo-glyph--c end-[14%] top-[2%]',
              GLYPH_SIZE_CLASSES[size],
            )}
          >
            +
          </span>
        </span>
      )}

      <span className="codo-rig block">
        <span
          data-codo-part="body"
          className="codo-body-layer pointer-events-none absolute start-[6%] top-[2%] z-10 block w-[76%]"
        >
          {/* Default resting/moving face uses the 100% original codo-body.webp asset */}
          <img
            src={codoBodySrc}
            alt=""
            aria-hidden="true"
            width={640}
            height={564}
            loading={loading}
            decoding="async"
            draggable={false}
            className="block h-auto w-full object-contain"
          />
          {/* Blank glossy screen + live matching LED expression mounted only when reacting */}
          {resolvedExpression !== 'happy' && (
            <>
              <img
                src={codoBodyBlankSrc}
                alt=""
                aria-hidden="true"
                width={640}
                height={564}
                decoding="async"
                draggable={false}
                className="pointer-events-none absolute inset-0 block h-full w-full object-contain"
              />
              <CodoFace expression={resolvedExpression} />
            </>
          )}
        </span>
        <img
          src={codoHandGestureSrc}
          alt=""
          aria-hidden="true"
          width={240}
          height={217}
          loading={loading}
          decoding="async"
          draggable={false}
          data-codo-part="hand-gesture"
          className="codo-hand-gesture pointer-events-none absolute start-[1%] top-[63%] z-20 w-[23%] h-auto object-contain"
        />
        <img
          src={codoHandWaveSrc}
          alt=""
          aria-hidden="true"
          width={218}
          height={240}
          loading={loading}
          decoding="async"
          draggable={false}
          data-codo-part="hand-wave"
          className="codo-hand-wave pointer-events-none absolute start-[77%] top-[18%] z-20 w-[21%] h-auto object-contain"
        />
      </span>
    </span>
  );
}
