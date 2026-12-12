import { ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import { ReactNode } from 'react';
import {
  AnimatedTeddyBear,
  PandaPlushToy,
  PinwheelToy,
  PlushBunnyToy,
  RubberDuckToy,
  ToyRocket,
} from './AnimatedToys';

export type StepButtonVariant =
  | 'candy-3d'
  | 'wax-ribbon'
  | 'lavender-glow'
  | 'stamp-letter'
  | 'cinema-gold'
  | 'heart-cushion';

export type StepToyKind = 'teddy' | 'pink-teddy' | 'bunny' | 'duck' | 'panda' | 'pinwheel' | 'rocket' | 'none';

function StepToyBadge({ toy }: { toy: StepToyKind }) {
  if (toy === 'none') return null;
  if (toy === 'teddy') return <AnimatedTeddyBear palette="honey" mood="cheer" size={34} />;
  if (toy === 'pink-teddy') return <AnimatedTeddyBear palette="strawberry" mood="happy" size={34} />;
  if (toy === 'bunny') return <PlushBunnyToy size={32} />;
  if (toy === 'duck') return <RubberDuckToy size={30} />;
  if (toy === 'panda') return <PandaPlushToy size={32} />;
  if (toy === 'pinwheel') return <PinwheelToy size={30} />;
  return <ToyRocket size={30} />;
}

interface StepMoveButtonProps {
  variant?: StepButtonVariant;
  toy?: StepToyKind;
  label: string;
  sublabel?: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function StepMoveButton({
  variant = 'candy-3d',
  toy = 'none',
  label,
  sublabel,
  icon,
  onClick,
  disabled = false,
  fullWidth = false,
}: StepMoveButtonProps) {
  const widthClass = fullWidth ? 'w-full' : '';
  const hasToy = toy !== 'none';

  if (variant === 'wax-ribbon') {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`group relative overflow-hidden inline-flex items-center justify-center gap-3 px-6 py-3 rounded-full bg-gradient-to-r from-[#9F1239] via-[#E11D48] to-[#9333EA] text-white shadow-lg shadow-rose-500/30 ring-2 ring-amber-200/80 dark:ring-amber-300/40 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 ${widthClass}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/25 blur-sm animate-shimmer-sweep"
        />
        <span
          className={`${
            hasToy ? 'w-9 h-9 bg-white/95 shadow-sm' : 'w-7 h-7 bg-white/20'
          } rounded-full flex items-center justify-center shrink-0`}
        >
          {hasToy ? <StepToyBadge toy={toy} /> : icon || <Sparkles className="w-4 h-4" aria-hidden="true" />}
        </span>
        <span className="text-left leading-tight">
          <span className="block text-sm font-semibold">{label}</span>
          {sublabel && <span className="block text-[10px] opacity-85">{sublabel}</span>}
        </span>
        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1 shrink-0" />
      </button>
    );
  }

  if (variant === 'lavender-glow') {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`group relative inline-flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#C026D3] to-[#E11D48] text-white shadow-[0_10px_25px_-6px_rgba(147,51,234,0.5)] ring-4 ring-purple-200/60 dark:ring-purple-800/40 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 ${widthClass}`}
      >
        {(hasToy || icon) && (
          <span
            className={`${
              hasToy ? 'w-9 h-9 bg-white/95 shadow-sm' : 'w-7 h-7 bg-white/20'
            } rounded-xl flex items-center justify-center shrink-0`}
          >
            {hasToy ? <StepToyBadge toy={toy} /> : icon}
          </span>
        )}
        <span className="text-sm font-semibold">{label}</span>
        <span className="w-7 h-7 rounded-full bg-white text-[#7E22CE] flex items-center justify-center transition-transform group-hover:translate-x-1 shrink-0">
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </button>
    );
  }

  if (variant === 'stamp-letter') {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`group p-1.5 rounded-2xl bg-gradient-to-r from-[#FB7185] via-[#F43F5E] to-[#A855F7] shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50 ${widthClass}`}
      >
        <span className="flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl border-2 border-dashed border-white/75 text-white text-sm font-semibold">
          {hasToy && (
            <span className="w-8 h-8 rounded-lg bg-white/95 flex items-center justify-center shrink-0">
              <StepToyBadge toy={toy} />
            </span>
          )}
          {icon}
          <span>{label}</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </span>
      </button>
    );
  }

  if (variant === 'cinema-gold') {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`group relative overflow-hidden inline-flex items-center justify-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#2E1065] via-[#881337] to-[#BE123C] text-amber-50 border-2 border-amber-300/75 shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 ${widthClass}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-amber-200/20 blur-sm animate-shimmer-sweep"
        />
        <span
          className={`${
            hasToy ? 'w-9 h-9 bg-amber-100' : 'w-8 h-8 bg-amber-300 text-[#4C0519]'
          } rounded-full flex items-center justify-center shrink-0 shadow`}
        >
          {hasToy ? <StepToyBadge toy={toy} /> : icon || <ChevronRight className="w-4 h-4" aria-hidden="true" />}
        </span>
        <span className="text-left leading-tight">
          <span className="block text-sm font-semibold">{label}</span>
          {sublabel && <span className="block text-[10px] text-amber-200/90">{sublabel}</span>}
        </span>
        <ArrowRight className="w-4 h-4 text-amber-200 transition-transform group-hover:translate-x-1 shrink-0" />
      </button>
    );
  }

  if (variant === 'heart-cushion') {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={`group inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-b from-[#FF4D79] to-[#BE123C] text-white border-2 border-pink-200 shadow-[0_6px_0_#881337] hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_#881337] transition-all disabled:opacity-50 ${widthClass}`}
      >
        {hasToy && (
          <span className="w-9 h-9 rounded-full bg-white/95 flex items-center justify-center shrink-0 shadow-sm">
            <StepToyBadge toy={toy} />
          </span>
        )}
        <span className="animate-heart-pulse inline-flex">{icon}</span>
        <span className="text-sm font-semibold">{label}</span>
        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </button>
    );
  }

  // Default: 'candy-3d' tactile push button
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`group inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#E11D48] via-[#EC4899] to-[#9333EA] text-white border-b-4 border-[#881337] shadow-lg hover:brightness-105 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-50 ${widthClass}`}
    >
      {hasToy && (
        <span className="w-9 h-9 rounded-xl bg-white/95 flex items-center justify-center shrink-0 shadow-sm">
          <StepToyBadge toy={toy} />
        </span>
      )}
      {icon}
      <span className="text-sm font-semibold">{label}</span>
      <span className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center transition-transform group-hover:translate-x-1">
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </span>
    </button>
  );
}
