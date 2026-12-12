import { useEffect, useRef, useState } from 'react';
import { v3Audio } from '../../utils/v3audio';

export type OpeningRitual = 'none' | 'gift-box' | 'wax-seal' | 'balloons' | 'scratch-foil' | 'petals';

export const OPENING_RITUAL_OPTIONS: Array<{ id: OpeningRitual; label: string; desc: string }> = [
  { id: 'gift-box', label: 'Unwrap Gift Box', desc: 'Tap the ribboned surprise box to unwrap' },
  { id: 'wax-seal', label: 'Wax Seal Envelope', desc: 'Tap the embossed wax seal to unseal' },
  { id: 'balloons', label: 'Pop 5 Balloons', desc: 'Pop balloons to uncover romantic words' },
  { id: 'scratch-foil', label: 'Scratch-Off Foil', desc: 'Rub metallic foil to reveal your card' },
  { id: 'petals', label: 'Flower Petals', desc: 'Pluck 6 petals to open the keepsake' },
  { id: 'none', label: 'Mystery Envelope', desc: 'Direct open button reveal' },
];

interface RitualProps {
  ritual: OpeningRitual;
  recipientName: string;
  senderName: string;
  title: string;
  onComplete: () => void;
}

export function InteractiveOpeningRitual({
  ritual,
  recipientName,
  senderName,
  title,
  onComplete,
}: RitualProps) {
  if (ritual === 'gift-box') {
    return (
      <GiftBoxStep
        recipientName={recipientName}
        senderName={senderName}
        title={title}
        onComplete={onComplete}
      />
    );
  }
  if (ritual === 'wax-seal') {
    return (
      <WaxSealStep
        recipientName={recipientName}
        senderName={senderName}
        title={title}
        onComplete={onComplete}
      />
    );
  }
  if (ritual === 'balloons') {
    return <BalloonsStep recipientName={recipientName} onComplete={onComplete} />;
  }
  if (ritual === 'scratch-foil') {
    return <ScratchFoilStep recipientName={recipientName} title={title} onComplete={onComplete} />;
  }
  if (ritual === 'petals') {
    return <PetalsStep recipientName={recipientName} onComplete={onComplete} />;
  }

  return (
    <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-10 text-center space-y-5 shadow-xl">
      <p className="text-xs font-medium text-[#BE123C] dark:text-rose-300">
        For {recipientName} · From {senderName}
      </p>
      <h1 className="font-display text-3xl font-semibold">{title}</h1>
      <button
        type="button"
        onClick={() => {
          v3Audio.playCelebration();
          onComplete();
        }}
        className="min-h-[46px] px-7 py-3 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
      >
        Open Secret Surprise
      </button>
    </div>
  );
}

function WaxSealStep({
  recipientName,
  senderName,
  title,
  onComplete,
}: {
  recipientName: string;
  senderName: string;
  title: string;
  onComplete: () => void;
}) {
  const [cracked, setCracked] = useState(false);

  const handleOpen = () => {
    if (cracked) return;
    setCracked(true);
    v3Audio.playTone(196, 0.1, 'triangle', 0.12, 0);
    v3Audio.playTone(392, 0.4, 'sine', 0.08, 0.1);
    window.setTimeout(() => {
      v3Audio.playCelebration();
      onComplete();
    }, 620);
  };

  return (
    <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-8 sm:p-12 text-center space-y-6 shadow-xl">
      <p className="text-xs font-medium text-[#BE123C] dark:text-rose-300">
        Sealed Letter for {recipientName}
      </p>
      <h1 className="font-display text-3xl font-semibold">{title}</h1>

      <div className="relative mx-auto w-full max-w-sm aspect-[16/10] rounded-2xl border border-rose-200 dark:border-rose-800 bg-[#FFF5F8] dark:bg-[#26111D] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 360 220" className="absolute inset-0 w-full h-full" aria-hidden="true">
          <path d="M0 0 L180 120 L360 0 Z" fill="rgba(225,29,72,0.08)" stroke="rgba(225,29,72,0.25)" />
        </svg>

        <button
          type="button"
          onClick={handleOpen}
          aria-label="Break wax seal"
          className={`relative z-10 mt-5 w-20 h-20 rounded-full bg-gradient-to-br from-[#BE123C] to-[#881337] text-rose-100 font-display italic text-2xl shadow-lg border-2 border-rose-300/50 transition-all duration-300 ${
            cracked ? 'scale-110 opacity-0' : 'hover:scale-105 cursor-pointer'
          }`}
        >
          {(senderName || 'V3').slice(0, 2)}
        </button>
      </div>

      <button
        type="button"
        onClick={handleOpen}
        className="min-h-[44px] px-7 py-2.5 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
      >
        {cracked ? 'Unsealing...' : 'Break Wax Seal & Open'}
      </button>
    </div>
  );
}

function BalloonsStep({
  recipientName,
  onComplete,
}: {
  recipientName: string;
  onComplete: () => void;
}) {
  const words = ['Always', 'Cherished', 'Warmth', 'Laughter', 'Love'];
  const colors = ['#E11D48', '#EC4899', '#9333EA', '#DB2777', '#BE123C'];
  const [popped, setPopped] = useState([false, false, false, false, false]);

  const pop = (idx: number) => {
    if (popped[idx]) return;
    const next = popped.map((v, i) => (i === idx ? true : v));
    setPopped(next);
    v3Audio.playCandleBlow(4 - idx);
    if (next.every(Boolean)) {
      window.setTimeout(() => {
        v3Audio.playCelebration();
        onComplete();
      }, 650);
    }
  };

  return (
    <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-8 sm:p-12 text-center space-y-6 shadow-xl">
      <p className="text-xs font-medium text-[#9333EA] dark:text-purple-300">
        {popped.filter(Boolean).length} of 5 balloons popped
      </p>
      <h1 className="font-display text-3xl font-semibold">
        Pop all 5 balloons for {recipientName}!
      </h1>

      <div className="flex flex-wrap items-center justify-center gap-5 min-h-[150px] py-4">
        {words.map((word, idx) =>
          !popped[idx] ? (
            <button
              key={idx}
              type="button"
              onClick={() => pop(idx)}
              aria-label={`Pop balloon ${idx + 1}`}
              className="flex flex-col items-center hover:scale-105 transition-transform cursor-pointer"
            >
              <div
                className="w-16 h-20 rounded-[50%_50%_46%_46%] shadow-md"
                style={{ backgroundColor: colors[idx] }}
              />
              <div className="w-px h-8 bg-rose-300" />
            </button>
          ) : (
            <div key={idx} className="w-16 h-28 flex items-center justify-center">
              <span className="font-display italic text-lg text-[#BE123C] dark:text-rose-300">
                {word}
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}

function ScratchFoilStep({
  recipientName,
  title,
  onComplete,
}: {
  recipientName: string;
  title: string;
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const done = useRef(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#F9A8D4');
    grad.addColorStop(0.5, '#C084FC');
    grad.addColorStop(1, '#FB7185');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Scratch here to reveal your surprise ✨', canvas.width / 2, canvas.height / 2 + 6);
  }, []);

  const scratch = (xClient: number, yClient: number) => {
    const canvas = canvasRef.current;
    if (!canvas || done.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((xClient - rect.left) / rect.width) * canvas.width;
    const y = ((yClient - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let sampled = 0;
    for (let i = 3; i < data.length; i += 4 * 32) {
      sampled += 1;
      if (data[i] < 128) cleared += 1;
    }
    const percent = Math.round((cleared / Math.max(1, sampled)) * 100);
    setPct(percent);
    if (percent >= 48 && !done.current) {
      done.current = true;
      v3Audio.playCelebration();
      window.setTimeout(onComplete, 450);
    }
  };

  return (
    <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-8 sm:p-12 text-center space-y-6 shadow-xl">
      <p className="text-xs font-mono-num text-[#BE123C] dark:text-rose-300">
        {pct}% scratched · For {recipientName}
      </p>
      <h1 className="font-display text-3xl font-semibold">{title}</h1>

      <div className="relative mx-auto w-full max-w-md aspect-[16/10] rounded-2xl overflow-hidden border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center touch-none select-none">
        <span className="font-display italic text-2xl text-[#BE123C] dark:text-rose-200 px-6">
          A heartfelt surprise awaits underneath ❤️
        </span>
        <canvas
          ref={canvasRef}
          width={480}
          height={300}
          onPointerDown={(e) => {
            drawing.current = true;
            scratch(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (drawing.current) scratch(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            drawing.current = false;
          }}
          onPointerLeave={() => {
            drawing.current = false;
          }}
          className="absolute inset-0 w-full h-full cursor-crosshair"
        />
      </div>

      <button
        type="button"
        onClick={() => {
          v3Audio.playCelebration();
          onComplete();
        }}
        className="min-h-[42px] px-5 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
      >
        Reveal Now
      </button>
    </div>
  );
}

function PetalsStep({
  recipientName,
  onComplete,
}: {
  recipientName: string;
  onComplete: () => void;
}) {
  const words = ['Always', 'Grateful', 'Cherished', 'Bright', 'Kind', 'Yours'];
  const [plucked, setPlucked] = useState([false, false, false, false, false, false]);

  const pluck = (idx: number) => {
    if (plucked[idx]) return;
    const next = plucked.map((v, i) => (i === idx ? true : v));
    setPlucked(next);
    v3Audio.playCandleBlow(Math.max(0, 4 - idx));
    if (next.every(Boolean)) {
      window.setTimeout(() => {
        v3Audio.playCelebration();
        onComplete();
      }, 600);
    }
  };

  return (
    <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-8 sm:p-12 text-center space-y-6 shadow-xl">
      <p className="text-xs font-medium text-[#BE123C] dark:text-rose-300">
        {plucked.filter((p) => !p).length} petals remaining
      </p>
      <h1 className="font-display text-3xl font-semibold">
        Pluck each petal for {recipientName}
      </h1>

      <div className="relative w-64 h-64 mx-auto flex items-center justify-center">
        {words.map((w, idx) => {
          const angle = idx * 60;
          const gone = plucked[idx];
          return (
            <button
              key={idx}
              type="button"
              disabled={gone}
              onClick={() => pluck(idx)}
              style={{ transform: `rotate(${angle}deg) translateY(-68px)` }}
              className={`absolute w-14 h-24 rounded-full border border-rose-300 bg-rose-50 dark:bg-rose-950/70 flex items-center justify-center transition-all duration-300 ${
                gone ? 'opacity-0 scale-75 pointer-events-none' : 'hover:bg-rose-100 cursor-pointer'
              }`}
            >
              <span style={{ transform: `rotate(${-angle}deg)` }} className="text-[11px] font-medium text-[#BE123C] dark:text-rose-200">
                {w}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            const first = plucked.findIndex((p) => !p);
            if (first >= 0) pluck(first);
            else onComplete();
          }}
          className="relative z-10 w-20 h-20 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#E11D48] text-white font-display italic text-lg shadow-md"
        >
          Bloom
        </button>
      </div>
    </div>
  );
}

function GiftBoxStep({
  recipientName,
  senderName,
  title,
  onComplete,
}: {
  recipientName: string;
  senderName: string;
  title: string;
  onComplete: () => void;
}) {
  const [taps, setTaps] = useState(0);

  const handleTap = () => {
    const next = taps + 1;
    setTaps(next);
    if (next === 1) {
      v3Audio.playTone(440, 0.2, 'sine', 0.09, 0);
    } else if (next === 2) {
      v3Audio.playTone(554.37, 0.25, 'sine', 0.1, 0);
    } else {
      v3Audio.playCelebration();
      window.setTimeout(onComplete, 480);
    }
  };

  return (
    <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-8 sm:p-12 text-center space-y-6 shadow-xl">
      <p className="text-xs font-medium text-[#9333EA] dark:text-purple-300">
        Surprise Gift for {recipientName} · From {senderName}
      </p>
      <h1 className="font-display text-3xl font-semibold">{title}</h1>

      <div className="py-4 flex flex-col items-center space-y-3">
        <button
          type="button"
          onClick={handleTap}
          aria-label="Tap to unwrap gift box"
          className={`relative w-44 h-40 rounded-3xl bg-gradient-to-br from-[#E11D48] via-[#EC4899] to-[#9333EA] shadow-xl flex items-center justify-center transition-all duration-300 cursor-pointer ${
            taps === 1
              ? 'scale-105 -rotate-2'
              : taps === 2
                ? 'scale-110 rotate-2'
                : taps >= 3
                  ? 'scale-125 opacity-0'
                  : 'hover:scale-105'
          }`}
        >
          {/* Ribbon cross */}
          <div
            className={`absolute inset-y-0 w-7 bg-amber-300/90 transition-opacity duration-300 ${
              taps >= 2 ? 'opacity-20' : 'opacity-100'
            }`}
          />
          <div
            className={`absolute inset-x-0 h-7 bg-amber-300/90 transition-opacity duration-300 ${
              taps >= 1 ? 'opacity-20' : 'opacity-100'
            }`}
          />
          <span className="relative z-10 text-4xl select-none" aria-hidden="true">
            🎁
          </span>
        </button>

        <p className="text-xs font-mono-num text-[#715562] dark:text-rose-300/80">
          {taps === 0
            ? 'Tap 3 times to untie the ribbon & open!'
            : taps === 1
              ? 'Ribbon untied! Tap 2 more times ✨'
              : taps === 2
                ? 'One last tap to open your 5-photo surprise! 💖'
                : 'Unwrapping your surprise...'}
        </p>
      </div>

      <button
        type="button"
        onClick={handleTap}
        className="min-h-[44px] px-7 py-2.5 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
      >
        {taps === 0 ? 'Tap to Unwrap Surprise' : taps < 3 ? `Keep Opening (${taps}/3)` : 'Opening...'}
      </button>
    </div>
  );
}

