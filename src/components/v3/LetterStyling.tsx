import { Check, Frame, Sparkles, Type } from 'lucide-react';
import { ReactNode } from 'react';
import { LetterFontId, LetterFrameId } from '../../types/v3';

export interface LetterFontOption {
  id: LetterFontId;
  label: string;
  sample: string;
  titleClass: string;
  bodyClass: string;
  canvasFont: string;
}

export const LETTER_FONT_OPTIONS: LetterFontOption[] = [
  {
    id: 'serif',
    label: 'Romantic Serif',
    sample: 'Warm & Timeless',
    titleClass: 'font-display',
    bodyClass: 'font-display text-base sm:text-[17px]',
    canvasFont: 'Georgia, serif',
  },
  {
    id: 'script',
    label: 'Love Script',
    sample: 'Sweet Calligraphy',
    titleClass: 'font-letter-script',
    bodyClass: 'font-letter-script text-xl sm:text-[22px] leading-relaxed',
    canvasFont: '"Dancing Script", Georgia, cursive',
  },
  {
    id: 'handwritten',
    label: 'Cute Diary Note',
    sample: 'Cozy Handwriting',
    titleClass: 'font-letter-handwritten',
    bodyClass: 'font-letter-handwritten text-xl sm:text-[23px] leading-relaxed',
    canvasFont: '"Caveat", Georgia, cursive',
  },
  {
    id: 'elegant',
    label: 'Parisian Cursive',
    sample: 'Royal Elegance',
    titleClass: 'font-letter-elegant tracking-wide',
    bodyClass: 'font-letter-script text-xl leading-relaxed',
    canvasFont: '"Great Vibes", Georgia, cursive',
  },
  {
    id: 'playful',
    label: 'Cute Kawaii Soft',
    sample: 'Bubbly & Sweet',
    titleClass: 'font-letter-playful',
    bodyClass: 'font-letter-playful text-base font-medium',
    canvasFont: '"Quicksand", "Plus Jakarta Sans", sans-serif',
  },
  {
    id: 'italic',
    label: 'Poetic Italic',
    sample: 'Dreamy Verse',
    titleClass: 'font-display italic',
    bodyClass: 'font-display italic text-base sm:text-[17px]',
    canvasFont: 'italic Georgia, serif',
  },
  {
    id: 'vintage',
    label: 'Vintage Love',
    sample: 'Classic Poetry',
    titleClass: 'font-letter-vintage',
    bodyClass: 'font-letter-vintage text-base leading-relaxed',
    canvasFont: '"Playfair Display", Georgia, serif',
  },
  {
    id: 'sans',
    label: 'Clean Modern',
    sample: 'Crisp & Clear',
    titleClass: 'font-sans-ui',
    bodyClass: 'font-sans-ui text-sm sm:text-base',
    canvasFont: '"Plus Jakarta Sans", sans-serif',
  },
];

export interface LetterFrameOption {
  id: LetterFrameId;
  name: string;
  tag: string;
  emoji: string;
  outerBgClass: string;
  innerBgClass: string;
  borderClass: string;
  innerBorderClass: string;
  textClass: string;
  accentClass: string;
  swatchClass: string;
  bgHex: string;
  accentHex: string;
  textHex: string;
}

export const LETTER_FRAME_OPTIONS: LetterFrameOption[] = [
  {
    id: 'blush-lace',
    name: 'Blush Lace Hearts',
    tag: 'Sweet & Romantic',
    emoji: '🩷',
    outerBgClass: 'bg-gradient-to-br from-[#FFE4EE] via-[#FFF5F8] to-[#FBCFE8]',
    innerBgClass: 'bg-white/95',
    borderClass: 'border-2 border-[#F472B6] shadow-xl',
    innerBorderClass: 'border-2 border-dashed border-[#FB7185]/60',
    textClass: 'text-[#311422]',
    accentClass: 'text-[#BE123C]',
    swatchClass: 'bg-gradient-to-br from-pink-100 to-rose-200 border-pink-400',
    bgHex: '#FFF1F6',
    accentHex: '#BE123C',
    textHex: '#311422',
  },
  {
    id: 'lavender-dream',
    name: 'Lavender Ribbon Bow',
    tag: 'Dreamy & Cute',
    emoji: '🎀',
    outerBgClass: 'bg-gradient-to-br from-[#EDE9FE] via-[#FAF5FF] to-[#FCE7F3]',
    innerBgClass: 'bg-white/95',
    borderClass: 'border-2 border-[#A78BFA] shadow-xl',
    innerBorderClass: 'border-2 border-dotted border-[#8B5CF6]/65',
    textClass: 'text-[#28163A]',
    accentClass: 'text-[#7E22CE]',
    swatchClass: 'bg-gradient-to-br from-violet-100 to-purple-200 border-violet-400',
    bgHex: '#F5F3FF',
    accentHex: '#7E22CE',
    textHex: '#28163A',
  },
  {
    id: 'cherry-blossom',
    name: 'Sakura Blossom',
    tag: 'Floral & Soft',
    emoji: '🌸',
    outerBgClass: 'bg-gradient-to-br from-[#FFE8F0] via-[#FFF9FB] to-[#FFE4E6]',
    innerBgClass: 'bg-[#FFFDFD]/95',
    borderClass: 'border-2 border-[#FDA4AF] shadow-xl',
    innerBorderClass: 'border border-[#F43F5E]/40',
    textClass: 'text-[#3A1624]',
    accentClass: 'text-[#E11D48]',
    swatchClass: 'bg-gradient-to-br from-rose-50 to-pink-200 border-rose-300',
    bgHex: '#FFF5F8',
    accentHex: '#E11D48',
    textHex: '#3A1624',
  },
  {
    id: 'berry-kawaii',
    name: 'Berry Polka Cutie',
    tag: 'Playful Kawaii',
    emoji: '🍓',
    outerBgClass: 'bg-[#FFE4EC] letter-pattern-dots',
    innerBgClass: 'bg-white/95',
    borderClass: 'border-4 border-[#FB7185] shadow-xl',
    innerBorderClass: 'border-2 border-dashed border-[#F43F5E]/55',
    textClass: 'text-[#3B1323]',
    accentClass: 'text-[#DB2777]',
    swatchClass: 'bg-pink-100 border-rose-400',
    bgHex: '#FFF0F5',
    accentHex: '#DB2777',
    textHex: '#3B1323',
  },
  {
    id: 'vintage-wax',
    name: 'Vintage Wax & Gold',
    tag: 'Classic Keepsake',
    emoji: '💌',
    outerBgClass: 'bg-gradient-to-br from-[#FEF3C7] via-[#FFFBEB] to-[#FDE68A]/55',
    innerBgClass: 'bg-[#FFFDF7]/95',
    borderClass: 'border-2 border-[#D97706]/55 shadow-xl',
    innerBorderClass: 'border border-[#B45309]/40',
    textClass: 'text-[#3B2613]',
    accentClass: 'text-[#9F1239]',
    swatchClass: 'bg-gradient-to-br from-amber-50 to-amber-200 border-amber-400',
    bgHex: '#FFFBEB',
    accentHex: '#9F1239',
    textHex: '#3B2613',
  },
  {
    id: 'starry-velvet',
    name: 'Starry Velvet Night',
    tag: 'Magical Glow',
    emoji: '🌙',
    outerBgClass: 'bg-gradient-to-br from-[#231032] via-[#311342] to-[#3B0F2E] letter-pattern-stars',
    innerBgClass: 'bg-[#1D0C29]/90',
    borderClass: 'border-2 border-[#C084FC]/60 shadow-2xl',
    innerBorderClass: 'border border-[#FDE047]/40',
    textClass: 'text-[#FDF4FF]',
    accentClass: 'text-[#F9A8D4]',
    swatchClass: 'bg-gradient-to-br from-[#2E1065] to-[#4C0519] border-purple-400 text-white',
    bgHex: '#231032',
    accentHex: '#F472B6',
    textHex: '#FDF4FF',
  },
  {
    id: 'gold-botanical',
    name: 'Golden Rose Garden',
    tag: 'Lovely & Elegant',
    emoji: '🌹',
    outerBgClass: 'bg-gradient-to-br from-[#FFF1F2] via-[#FFFDF9] to-[#FEF3C7]/60',
    innerBgClass: 'bg-white/95',
    borderClass: 'border-2 border-[#E11D48]/45 shadow-xl',
    innerBorderClass: 'border-2 border-[#F59E0B]/40',
    textClass: 'text-[#2D141F]',
    accentClass: 'text-[#BE123C]',
    swatchClass: 'bg-gradient-to-br from-rose-100 to-amber-100 border-rose-300',
    bgHex: '#FFF9F5',
    accentHex: '#BE123C',
    textHex: '#2D141F',
  },
  {
    id: 'sunbeam-daisy',
    name: 'Cozy Daisy Sunshine',
    tag: 'Warm & Cheerful',
    emoji: '🌼',
    outerBgClass: 'bg-gradient-to-br from-[#FEF9C3] via-[#FFFDF2] to-[#FCE7F3]',
    innerBgClass: 'bg-white/95',
    borderClass: 'border-2 border-[#FBBF24] shadow-xl',
    innerBorderClass: 'border-2 border-dotted border-[#F472B6]/65',
    textClass: 'text-[#3A2218]',
    accentClass: 'text-[#E11D48]',
    swatchClass: 'bg-gradient-to-br from-yellow-100 to-pink-100 border-amber-400',
    bgHex: '#FEFCE8',
    accentHex: '#E11D48',
    textHex: '#3A2218',
  },
];

export function getLetterFontMeta(fontId?: string): LetterFontOption {
  return LETTER_FONT_OPTIONS.find((f) => f.id === fontId) ?? LETTER_FONT_OPTIONS[0];
}

export function getLetterFrameMeta(frameId?: string): LetterFrameOption {
  return LETTER_FRAME_OPTIONS.find((f) => f.id === frameId) ?? LETTER_FRAME_OPTIONS[0];
}

interface FrameCornersProps {
  frameId: LetterFrameId;
}

function FrameCornerOrnaments({ frameId }: FrameCornersProps) {
  if (frameId === 'lavender-dream') {
    return (
      <>
        <span aria-hidden="true" className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#8B5CF6] text-white text-xs shadow-sm">
          🎀
        </span>
        <span aria-hidden="true" className="absolute top-2.5 left-3 text-sm opacity-85">💜</span>
        <span aria-hidden="true" className="absolute top-2.5 right-3 text-sm opacity-85">✨</span>
        <span aria-hidden="true" className="absolute bottom-2.5 left-3 text-sm opacity-85">✨</span>
        <span aria-hidden="true" className="absolute bottom-2.5 right-3 text-sm opacity-85">💜</span>
      </>
    );
  }
  if (frameId === 'cherry-blossom') {
    return (
      <>
        <span aria-hidden="true" className="absolute top-2 left-2.5 text-base">🌸</span>
        <span aria-hidden="true" className="absolute top-2 right-2.5 text-base">🌸</span>
        <span aria-hidden="true" className="absolute bottom-2 left-2.5 text-sm opacity-90">🌷</span>
        <span aria-hidden="true" className="absolute bottom-2 right-2.5 text-base">🌸</span>
      </>
    );
  }
  if (frameId === 'berry-kawaii') {
    return (
      <>
        <span aria-hidden="true" className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#FB7185] text-white text-xs shadow-sm">
          🍓💖🍓
        </span>
        <span aria-hidden="true" className="absolute top-2.5 left-3 text-sm">🩷</span>
        <span aria-hidden="true" className="absolute top-2.5 right-3 text-sm">🩷</span>
        <span aria-hidden="true" className="absolute bottom-2.5 left-3 text-sm">✨</span>
        <span aria-hidden="true" className="absolute bottom-2.5 right-3 text-sm">✨</span>
      </>
    );
  }
  if (frameId === 'vintage-wax') {
    return (
      <>
        <span aria-hidden="true" className="absolute top-2 left-3 text-xs text-[#B45309] font-serif">❦</span>
        <span aria-hidden="true" className="absolute top-2 right-3 text-xs text-[#B45309] font-serif">❦</span>
        <span aria-hidden="true" className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gradient-to-br from-[#BE123C] to-[#881337] text-rose-100 flex items-center justify-center text-xs shadow-md border border-amber-200/70">
          ♥
        </span>
      </>
    );
  }
  if (frameId === 'starry-velvet') {
    return (
      <>
        <span aria-hidden="true" className="absolute top-2.5 left-3 text-sm">🌙</span>
        <span aria-hidden="true" className="absolute top-2.5 right-3 text-sm">✨</span>
        <span aria-hidden="true" className="absolute bottom-2.5 left-3 text-sm">⭐</span>
        <span aria-hidden="true" className="absolute bottom-2.5 right-3 text-sm">💫</span>
      </>
    );
  }
  if (frameId === 'gold-botanical') {
    return (
      <>
        <span aria-hidden="true" className="absolute top-2 left-2.5 text-base">🌹</span>
        <span aria-hidden="true" className="absolute top-2 right-2.5 text-base">🌿</span>
        <span aria-hidden="true" className="absolute bottom-2 left-2.5 text-base">🌿</span>
        <span aria-hidden="true" className="absolute bottom-2 right-2.5 text-base">🌹</span>
      </>
    );
  }
  if (frameId === 'sunbeam-daisy') {
    return (
      <>
        <span aria-hidden="true" className="absolute top-2 left-2.5 text-base">🌼</span>
        <span aria-hidden="true" className="absolute top-2 right-2.5 text-base">🌼</span>
        <span aria-hidden="true" className="absolute bottom-2 left-2.5 text-sm">💛</span>
        <span aria-hidden="true" className="absolute bottom-2 right-2.5 text-base">🌼</span>
      </>
    );
  }
  // blush-lace default
  return (
    <>
      <span aria-hidden="true" className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-white border border-pink-300 text-xs shadow-xs">
        💗 💌 💗
      </span>
      <span aria-hidden="true" className="absolute top-2.5 left-3 text-sm">🩷</span>
      <span aria-hidden="true" className="absolute top-2.5 right-3 text-sm">🩷</span>
      <span aria-hidden="true" className="absolute bottom-2.5 left-3 text-sm">🌸</span>
      <span aria-hidden="true" className="absolute bottom-2.5 right-3 text-sm">🌸</span>
    </>
  );
}

interface FramedLetterCardProps {
  frameId?: string;
  fontId?: string;
  eyebrow: string;
  title: string;
  body: string;
  signature: string;
  extraContent?: ReactNode;
  footerActions?: ReactNode;
  compact?: boolean;
}

export function FramedLetterCard({
  frameId,
  fontId,
  eyebrow,
  title,
  body,
  signature,
  extraContent,
  footerActions,
  compact = false,
}: FramedLetterCardProps) {
  const frame = getLetterFrameMeta(frameId);
  const font = getLetterFontMeta(fontId);

  return (
    <article
      className={`relative rounded-[28px] p-4 sm:p-5 transition-all ${frame.outerBgClass} ${frame.borderClass}`}
    >
      <FrameCornerOrnaments frameId={frame.id} />

      <div
        className={`relative rounded-[20px] ${frame.innerBgClass} ${frame.innerBorderClass} ${
          compact ? 'p-5 sm:p-6 space-y-3.5' : 'p-6 sm:p-9 space-y-5'
        } ${frame.textClass}`}
      >
        <p className={`text-xs font-semibold tracking-wide ${frame.accentClass}`}>
          {frame.emoji} {eyebrow}
        </p>

        <h2
          className={`${font.titleClass} ${
            compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
          } font-semibold leading-snug`}
        >
          {title}
        </h2>

        {extraContent}

        {body && (
          <p className={`${font.bodyClass} whitespace-pre-line opacity-95`}>{body}</p>
        )}

        <div className="pt-4 border-t border-current/15 flex flex-wrap items-center justify-between gap-4">
          <p className={`${font.titleClass} italic text-xl sm:text-2xl font-medium ${frame.accentClass}`}>
            {signature}
          </p>
          {footerActions}
        </div>
      </div>
    </article>
  );
}

interface LetterStylePickersProps {
  fontId: LetterFontId;
  frameId: LetterFrameId;
  onChangeFont: (font: LetterFontId) => void;
  onChangeFrame: (frame: LetterFrameId) => void;
}

export function LetterStylePickers({
  fontId,
  frameId,
  onChangeFont,
  onChangeFrame,
}: LetterStylePickersProps) {
  return (
    <div className="space-y-5">
      {/* 8 Letter Fonts */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <Type className="w-3.5 h-3.5 text-[#BE123C]" aria-hidden="true" />
            <span>Choose Letter Font ({LETTER_FONT_OPTIONS.length} Styles)</span>
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LETTER_FONT_OPTIONS.map((f) => {
            const active = fontId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onChangeFont(f.id)}
                className={`text-left p-2.5 rounded-2xl border transition-all ${
                  active
                    ? 'border-[#E11D48] bg-rose-50/80 dark:bg-rose-950/60 ring-2 ring-[#E11D48]/25 shadow-xs'
                    : 'border-rose-200 dark:border-rose-900 hover:border-rose-400 bg-white dark:bg-[#24121D]'
                }`}
              >
                <div className={`${f.titleClass} text-base font-semibold leading-tight truncate`}>
                  {f.label}
                </div>
                <div className="text-[11px] text-[#715562] dark:text-rose-300/75 mt-0.5 truncate">
                  {f.sample}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 8 Cute & Lovely Letter Frames */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            <Frame className="w-3.5 h-3.5 text-[#9333EA]" aria-hidden="true" />
            <span>Cute &amp; Lovely Letter Frames ({LETTER_FRAME_OPTIONS.length} Designs)</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#9333EA] dark:text-purple-300 font-medium">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>Live Style</span>
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {LETTER_FRAME_OPTIONS.map((fr) => {
            const active = frameId === fr.id;
            return (
              <button
                key={fr.id}
                type="button"
                onClick={() => onChangeFrame(fr.id)}
                className={`relative text-left p-2 rounded-2xl border transition-all ${
                  active
                    ? 'border-[#9333EA] bg-purple-50/70 dark:bg-purple-950/50 ring-2 ring-[#9333EA]/25 shadow-xs'
                    : 'border-rose-200 dark:border-rose-900 hover:border-purple-400 bg-white dark:bg-[#24121D]'
                }`}
              >
                <div
                  className={`h-11 rounded-xl border ${fr.swatchClass} flex items-center justify-center relative overflow-hidden mb-1.5`}
                >
                  <div className="w-[78%] h-[68%] rounded-lg border border-dashed border-current/35 flex items-center justify-center text-base">
                    {fr.emoji}
                  </div>
                  {active && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#9333EA] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold leading-tight truncate">{fr.name}</div>
                <div className="text-[10px] text-[#715562] dark:text-rose-300/75 truncate">
                  {fr.tag}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
