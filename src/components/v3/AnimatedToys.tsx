import { useEffect } from 'react';

export type TeddyMood = 'happy' | 'cheer' | 'tease' | 'sorry' | 'love';
export type TeddyPalette = 'honey' | 'strawberry' | 'lavender';

interface TeddyBearProps {
  palette?: TeddyPalette;
  mood?: TeddyMood;
  size?: number;
  className?: string;
}

const TEDDY_COLORS: Record<
  TeddyPalette,
  { fur: string; furDark: string; snout: string; cheek: string; bow: string }
> = {
  honey: {
    fur: '#D99B66',
    furDark: '#B97842',
    snout: '#FBE5CE',
    cheek: '#FB7185',
    bow: '#E11D48',
  },
  strawberry: {
    fur: '#F9A8D4',
    furDark: '#F472B6',
    snout: '#FFF1F2',
    cheek: '#E11D48',
    bow: '#9333EA',
  },
  lavender: {
    fur: '#C4B5FD',
    furDark: '#A78BFA',
    snout: '#FAF5FF',
    cheek: '#EC4899',
    bow: '#DB2777',
  },
};

export function AnimatedTeddyBear({
  palette = 'honey',
  mood = 'happy',
  size = 86,
  className = '',
}: TeddyBearProps) {
  const c = TEDDY_COLORS[palette];
  const isCheering = mood === 'cheer' || mood === 'love';
  const isSorry = mood === 'sorry';
  const isTease = mood === 'tease';

  return (
    <div
      className={`inline-flex flex-col items-center select-none ${
        isCheering ? 'animate-toy-hop' : isTease ? 'animate-toy-wiggle' : 'animate-toy-hop'
      } ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-sm">
        {/* Left & Right Ears */}
        <circle cx="30" cy="30" r="15" fill={c.fur} stroke={c.furDark} strokeWidth="2.5" />
        <circle cx="30" cy="30" r="8" fill={c.snout} />
        <circle cx="90" cy="30" r="15" fill={c.fur} stroke={c.furDark} strokeWidth="2.5" />
        <circle cx="90" cy="30" r="8" fill={c.snout} />

        {/* Body */}
        <ellipse cx="60" cy="88" rx="28" ry="24" fill={c.fur} stroke={c.furDark} strokeWidth="2.5" />
        <ellipse cx="60" cy="90" rx="17" ry="15" fill={c.snout} />

        {/* Left Arm */}
        <g
          className={isCheering || isSorry ? 'animate-toy-wave' : ''}
          style={{ transformOrigin: '34px 78px' }}
        >
          <ellipse
            cx={isCheering ? 24 : 26}
            cy={isCheering ? 68 : 84}
            rx="10"
            ry="15"
            transform={`rotate(${isCheering ? -42 : 24} 26 80)`}
            fill={c.fur}
            stroke={c.furDark}
            strokeWidth="2.5"
          />
        </g>

        {/* Right Arm */}
        <g
          className={isTease || isCheering ? 'animate-toy-wave' : ''}
          style={{ transformOrigin: '86px 78px', animationDelay: '0.25s' }}
        >
          <ellipse
            cx={isCheering ? 96 : 94}
            cy={isCheering ? 68 : 84}
            rx="10"
            ry="15"
            transform={`rotate(${isCheering ? 42 : -24} 94 80)`}
            fill={c.fur}
            stroke={c.furDark}
            strokeWidth="2.5"
          />
        </g>

        {/* Feet */}
        <ellipse cx="42" cy="108" rx="12" ry="8" fill={c.fur} stroke={c.furDark} strokeWidth="2.2" />
        <ellipse cx="42" cy="108" rx="6.5" ry="4" fill={c.snout} />
        <ellipse cx="78" cy="108" rx="12" ry="8" fill={c.fur} stroke={c.furDark} strokeWidth="2.2" />
        <ellipse cx="78" cy="108" rx="6.5" ry="4" fill={c.snout} />

        {/* Head */}
        <circle cx="60" cy="50" r="29" fill={c.fur} stroke={c.furDark} strokeWidth="2.5" />

        {/* Rosy Cheeks */}
        <ellipse cx="40" cy="55" rx="6" ry="3.8" fill={c.cheek} opacity="0.55" />
        <ellipse cx="80" cy="55" rx="6" ry="3.8" fill={c.cheek} opacity="0.55" />

        {/* Snout */}
        <ellipse cx="60" cy="56" rx="14" ry="11" fill={c.snout} />
        <ellipse cx="60" cy="52" rx="5.2" ry="3.6" fill="#3B2314" />

        {/* Eyes & Mouth */}
        {isSorry ? (
          <>
            <path d="M42 44 Q46 40 50 44" stroke="#2D1B12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M70 44 Q74 40 78 44" stroke="#2D1B12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M55 61 Q60 58 65 61" stroke="#3B2314" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </>
        ) : isTease ? (
          <>
            <circle cx="46" cy="45" r="3.4" fill="#2D1B12" />
            <circle cx="47.2" cy="43.8" r="1.1" fill="#FFFFFF" />
            <path d="M70 45 L77 43" stroke="#2D1B12" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M54 59 Q60 65 66 59" stroke="#3B2314" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <ellipse cx="63" cy="63.5" rx="3" ry="3.6" fill="#FB7185" />
          </>
        ) : (
          <>
            <circle cx="46" cy="45" r="3.6" fill="#2D1B12" />
            <circle cx="47.3" cy="43.7" r="1.2" fill="#FFFFFF" />
            <circle cx="74" cy="45" r="3.6" fill="#2D1B12" />
            <circle cx="75.3" cy="43.7" r="1.2" fill="#FFFFFF" />
            <path d="M54 58 Q60 64 66 58" stroke="#3B2314" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </>
        )}

        {/* Cute Bowtie */}
        <path d="M50 75 L60 80 L50 85 Z" fill={c.bow} />
        <path d="M70 75 L60 80 L70 85 Z" fill={c.bow} />
        <circle cx="60" cy="80" r="3.5" fill="#FDF2F8" stroke={c.bow} strokeWidth="1.5" />

        {/* Holding heart if love/sorry */}
        {(mood === 'love' || isSorry) && (
          <path
            d="M60 95 C60 95 51 89 51 84 C51 81 54 79 57 81 C58.5 82 60 84 60 84 C60 84 61.5 82 63 81 C66 79 69 81 69 84 C69 89 60 95 60 95 Z"
            fill="#E11D48"
            className="animate-heart-pulse"
            style={{ transformOrigin: '60px 88px' }}
          />
        )}
      </svg>
    </div>
  );
}

export function PlushBunnyToy({ size = 68, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center animate-toy-hop select-none ${className}`}
      style={{ width: size, height: size, animationDelay: '0.35s' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 110" className="w-full h-full drop-shadow-sm">
        {/* Long Bunny Ears */}
        <ellipse cx="38" cy="24" rx="8.5" ry="22" transform="rotate(-10 38 24)" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="2.2" />
        <ellipse cx="38" cy="24" rx="4.5" ry="15" transform="rotate(-10 38 24)" fill="#FBCFE8" />
        <ellipse cx="62" cy="24" rx="8.5" ry="22" transform="rotate(10 62 24)" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="2.2" />
        <ellipse cx="62" cy="24" rx="4.5" ry="15" transform="rotate(10 62 24)" fill="#FBCFE8" />

        {/* Body & Head */}
        <ellipse cx="50" cy="84" rx="22" ry="19" fill="#FAF5FF" stroke="#C4B5FD" strokeWidth="2.2" />
        <ellipse cx="50" cy="85" rx="12" ry="11" fill="#FCE7F3" />
        <circle cx="50" cy="54" r="23" fill="#FAF5FF" stroke="#C4B5FD" strokeWidth="2.2" />

        {/* Cheeks & Face */}
        <ellipse cx="35" cy="58" rx="4.5" ry="3" fill="#F472B6" opacity="0.55" />
        <ellipse cx="65" cy="58" rx="4.5" ry="3" fill="#F472B6" opacity="0.55" />
        <circle cx="41" cy="51" r="2.8" fill="#3B0764" />
        <circle cx="59" cy="51" r="2.8" fill="#3B0764" />
        <polygon points="47,56 53,56 50,59" fill="#EC4899" />
        <path d="M46 61 Q50 65 54 61" stroke="#6B21A8" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function RubberDuckToy({ size = 62, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center animate-toy-wiggle select-none ${className}`}
      style={{ width: size, height: size, animationDelay: '0.2s' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
        <ellipse cx="52" cy="68" rx="28" ry="20" fill="#FDE047" stroke="#EAB308" strokeWidth="2.2" />
        <path d="M25 60 Q14 50 26 54" fill="#FDE047" stroke="#EAB308" strokeWidth="2" />
        <circle cx="58" cy="38" r="19" fill="#FDE047" stroke="#EAB308" strokeWidth="2.2" />
        {/* Tuft */}
        <path d="M55 19 Q58 10 64 18" fill="none" stroke="#EAB308" strokeWidth="3" strokeLinecap="round" />
        {/* Beak */}
        <ellipse cx="77" cy="41" rx="9" ry="5" fill="#FB923C" stroke="#EA580C" strokeWidth="1.6" />
        {/* Wing */}
        <ellipse cx="48" cy="68" rx="13" ry="8" transform="rotate(-10 48 68)" fill="#FEF08A" stroke="#EAB308" strokeWidth="1.8" />
        {/* Eye & blush */}
        <circle cx="62" cy="34" r="2.8" fill="#1E293B" />
        <circle cx="63" cy="33" r="1" fill="#FFFFFF" />
        <circle cx="55" cy="42" r="3.5" fill="#FB7185" opacity="0.5" />
      </svg>
    </div>
  );
}

export function PandaPlushToy({ size = 66, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center animate-toy-hop select-none ${className}`}
      style={{ width: size, height: size, animationDelay: '0.55s' }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm">
        <circle cx="27" cy="27" r="11" fill="#1F2937" />
        <circle cx="73" cy="27" r="11" fill="#1F2937" />
        <ellipse cx="50" cy="77" rx="24" ry="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="32" cy="73" rx="8" ry="11" fill="#1F2937" />
        <ellipse cx="68" cy="73" rx="8" ry="11" fill="#1F2937" />
        <circle cx="50" cy="44" r="25" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="39" cy="43" rx="7" ry="9" transform="rotate(-18 39 43)" fill="#1F2937" />
        <ellipse cx="61" cy="43" rx="7" ry="9" transform="rotate(18 61 43)" fill="#1F2937" />
        <circle cx="40" cy="42" r="2.3" fill="#FFFFFF" />
        <circle cx="60" cy="42" r="2.3" fill="#FFFFFF" />
        <ellipse cx="50" cy="51" rx="4" ry="2.5" fill="#1F2937" />
        <path d="M46 56 Q50 60 54 56" stroke="#1F2937" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <circle cx="33" cy="52" r="4" fill="#FB7185" opacity="0.55" />
        <circle cx="67" cy="52" r="4" fill="#FB7185" opacity="0.55" />
      </svg>
    </div>
  );
}

export function PinwheelToy({ size = 56, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`inline-flex flex-col items-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 90" className="w-full h-full drop-shadow-sm">
        <rect x="38" y="38" width="4" height="46" rx="2" fill="#D97706" />
        <g className="animate-toy-spin" style={{ transformOrigin: '40px 36px' }}>
          <path d="M40 36 L40 10 Q56 16 52 30 Z" fill="#F43F5E" />
          <path d="M40 36 L66 36 Q60 52 46 48 Z" fill="#A855F7" />
          <path d="M40 36 L40 62 Q24 56 28 42 Z" fill="#FBBF24" />
          <path d="M40 36 L14 36 Q20 20 34 24 Z" fill="#EC4899" />
        </g>
        <circle cx="40" cy="36" r="5" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2" />
      </svg>
    </div>
  );
}

export function ToyRocket({ size = 56, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center animate-toy-hop select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 90 90" className="w-full h-full drop-shadow-sm">
        <path d="M36 68 L45 84 L54 68 Z" fill="#FB923C" />
        <path d="M27 52 L17 66 L31 62 Z" fill="#9333EA" />
        <path d="M63 52 L73 66 L59 62 Z" fill="#9333EA" />
        <path d="M45 10 C60 22 64 46 57 66 L33 66 C26 46 30 22 45 10 Z" fill="#FFF1F2" stroke="#E11D48" strokeWidth="2.4" />
        <path d="M45 10 C53 16 57 24 58 29 L32 29 C33 24 37 16 45 10 Z" fill="#E11D48" />
        <circle cx="45" cy="43" r="8" fill="#C4B5FD" stroke="#7E22CE" strokeWidth="2" />
      </svg>
    </div>
  );
}

/* ==================== STEP-SKIP ANIMATED TOY PARADE OVERLAY ==================== */
interface ToySkipParadeOverlayProps {
  visible: boolean;
  caption: string;
  onDismiss?: () => void;
}

export function ToySkipParadeOverlay({
  visible,
  caption,
  onDismiss,
}: ToySkipParadeOverlayProps) {
  useEffect(() => {
    if (!visible || !onDismiss) return;
    const t = window.setTimeout(onDismiss, 950);
    return () => window.clearTimeout(t);
  }, [visible, onDismiss, caption]);

  if (!visible) return null;

  return (
    <div
      onClick={onDismiss}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/55 dark:bg-[#140710]/65 backdrop-blur-sm px-4 cursor-pointer"
    >
      <div className="animate-toy-parade flex flex-col items-center gap-3 rounded-3xl border-2 border-rose-200 dark:border-rose-800 bg-white/95 dark:bg-[#1D0F18]/95 px-8 py-6 shadow-2xl">
        <div className="flex items-end justify-center gap-2 sm:gap-3">
          <PinwheelToy size={46} />
          <PlushBunnyToy size={58} />
          <AnimatedTeddyBear palette="honey" mood="cheer" size={78} />
          <RubberDuckToy size={54} />
          <PandaPlushToy size={58} />
        </div>
        <p className="font-display text-base sm:text-lg font-semibold text-[#BE123C] dark:text-rose-200 text-center">
          {caption}
        </p>
      </div>
    </div>
  );
}

/* ==================== COMPACT TOY BUDDY ROW FOR GAMES ==================== */
export function GameToyBuddiesRow({
  mood = 'happy',
  label,
}: {
  mood?: TeddyMood;
  label?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 pt-1">
      <div className="flex items-end justify-center gap-2 sm:gap-3">
        <RubberDuckToy size={42} />
        <PlushBunnyToy size={48} />
        <AnimatedTeddyBear palette="strawberry" mood={mood} size={60} />
        <PandaPlushToy size={48} />
        <ToyRocket size={42} />
      </div>
      {label && (
        <span className="text-[11px] font-medium text-[#715562] dark:text-rose-200/80">
          {label}
        </span>
      )}
    </div>
  );
}
