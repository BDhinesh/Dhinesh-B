import { Mic, MicOff, Wind } from 'lucide-react';
import { PointerEvent, useEffect, useRef, useState } from 'react';
import { v3Audio } from '../../utils/v3audio';
import { REAL_CAKE_IMAGES } from './ArtworkRenderer';

export interface CakeTheme {
  sponge: string;
  frosting: string;
  drip: string;
}

interface RealisticCandleStageProps {
  cakeStyle: string;
  cakeColors: CakeTheme;
  candlesLit: boolean[];
  onBlowCandle: (idx: number) => void;
  onBlowAll: () => void;
}

export function RealisticCandleStage({
  cakeStyle,
  cakeColors,
  candlesLit,
  onBlowCandle,
  onBlowAll,
}: RealisticCandleStageProps) {
  const litCount = candlesLit.filter(Boolean).length;
  const [recentSmoke, setRecentSmoke] = useState<boolean[]>([false, false, false, false, false]);
  const prevLitRef = useRef<boolean[]>(candlesLit);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const [breathLevel, setBreathLevel] = useState(0);
  const micCleanupRef = useRef<(() => void) | null>(null);
  const candlesLitRef = useRef(candlesLit);
  candlesLitRef.current = candlesLit;

  const realCakePhoto = REAL_CAKE_IMAGES[cakeStyle];

  useEffect(() => {
    const prev = prevLitRef.current;
    const newlyOut = candlesLit.map((lit, idx) => prev[idx] && !lit);
    prevLitRef.current = candlesLit;
    if (newlyOut.some(Boolean)) {
      setRecentSmoke((curr) => curr.map((s, i) => (newlyOut[i] ? true : s)));
    }
  }, [candlesLit]);

  useEffect(() => {
    if (litCount === 0 && micCleanupRef.current) {
      micCleanupRef.current();
      micCleanupRef.current = null;
      setMicActive(false);
    }
  }, [litCount]);

  useEffect(() => {
    return () => {
      if (micCleanupRef.current) {
        micCleanupRef.current();
      }
    };
  }, []);

  const toggleMicrophoneBlow = async () => {
    if (micActive) {
      if (micCleanupRef.current) micCleanupRef.current();
      micCleanupRef.current = null;
      setMicActive(false);
      setBreathLevel(0);
      return;
    }

    setMicError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone is not supported in this browser—tap any candle instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let rafId = 0;
      let lastBlowTime = 0;

      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i += 1) sum += dataArray[i];
        const avg = sum / dataArray.length;
        setBreathLevel(Math.min(100, Math.round((avg / 90) * 100)));

        const now = Date.now();
        if (avg > 44 && now - lastBlowTime > 420) {
          const nextLit = candlesLitRef.current.findIndex(Boolean);
          if (nextLit >= 0) {
            lastBlowTime = now;
            onBlowCandle(nextLit);
          }
        }
        rafId = requestAnimationFrame(tick);
      };

      tick();
      setMicActive(true);

      micCleanupRef.current = () => {
        cancelAnimationFrame(rafId);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close().catch(() => {});
      };
    } catch {
      setMicError('Microphone permission denied—tap candles or use the button below.');
    }
  };

  const glowOpacity = Math.max(0.08, (litCount / Math.max(1, candlesLit.length)) * 0.56);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-rose-900/90 bg-gradient-to-b from-[#170812] via-[#220B19] to-[#12060D] text-white p-6 sm:p-10 text-center space-y-6 shadow-2xl">
      {/* Dynamic candlelight ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: glowOpacity,
          background:
            'radial-gradient(circle at 50% 42%, rgba(251, 191, 36, 0.55) 0%, rgba(244, 63, 94, 0.22) 38%, transparent 72%)',
        }}
      />

      <div className="relative z-10 space-y-2">
        <p className="text-xs text-rose-200/80">
          {cakeStyle} · {litCount} {litCount === 1 ? 'candle' : 'candles'} glowing
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold">
          Make a wish &amp; blow out the candles!
        </h2>
        <p className="text-xs text-rose-200/70">
          Tap each flame directly—or turn on your mic and blow gently!
        </p>
      </div>

      {/* Interactive Candles + Real Cake Showcase */}
      <div className="relative z-10 pt-2 pb-1 flex flex-col items-center select-none">
        {/* 5 Candles standing cleanly on top of the cake */}
        <div className="flex items-end justify-center gap-3.5 sm:gap-5 -mb-5 z-20">
          {candlesLit.map((lit, idx) => {
            const showSmoke = !lit && recentSmoke[idx];
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onBlowCandle(idx)}
                aria-label={`Blow candle ${idx + 1}`}
                className="group relative min-w-[36px] flex flex-col items-center cursor-pointer focus:outline-none"
              >
                <div className="relative h-14 w-10 flex items-end justify-center">
                  {lit ? (
                    <div
                      className="relative flex items-end justify-center animate-candle"
                      style={{ animationDelay: `${idx * 0.19}s` }}
                    >
                      <div className="absolute -bottom-1 w-9 h-11 rounded-full bg-amber-400/40 blur-md" />
                      <svg viewBox="0 0 32 48" className="w-7 h-10 drop-shadow-[0_0_12px_rgba(251,191,36,0.92)]" aria-hidden="true">
                        <defs>
                          <linearGradient id={`flame-outer-${idx}`} x1="0%" y1="100%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor="#EA580C" />
                            <stop offset="55%" stopColor="#FBBF24" />
                            <stop offset="100%" stopColor="#FEF08A" />
                          </linearGradient>
                          <linearGradient id={`flame-core-${idx}`} x1="0%" y1="100%" x2="0%" y2="0%">
                            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.85" />
                            <stop offset="35%" stopColor="#FEF9C3" />
                            <stop offset="100%" stopColor="#FFFFFF" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M16 2 C22 14 28 24 28 33 C28 40 22.8 46 16 46 C9.2 46 4 40 4 33 C4 24 10 14 16 2 Z"
                          fill={`url(#flame-outer-${idx})`}
                        />
                        <path
                          d="M16 14 C19.5 22 22 28 22 34 C22 39 19.3 43 16 43 C12.7 43 10 39 10 34 C10 28 12.5 22 16 14 Z"
                          fill={`url(#flame-core-${idx})`}
                        />
                      </svg>
                    </div>
                  ) : (
                    <>
                      {showSmoke && (
                        <div className="pointer-events-none absolute bottom-1 flex flex-col items-center">
                          <svg viewBox="0 0 32 56" className="w-8 h-14 animate-smoke-wisp" aria-hidden="true">
                            <path
                              d="M16 54 C12 43 22 34 15 22 C9 12 20 5 16 0"
                              fill="none"
                              stroke="rgba(226, 232, 240, 0.62)"
                              strokeWidth="2.8"
                              strokeLinecap="round"
                            />
                            <path
                              d="M18 52 C22 40 12 31 19 18"
                              fill="none"
                              stroke="rgba(248, 250, 252, 0.38)"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      )}
                      {showSmoke && (
                        <span className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-orange-400 animate-ember-cool" />
                      )}
                    </>
                  )}
                </div>

                <div className="w-0.5 h-2.5 bg-neutral-700 rounded-full" />

                <div className="relative w-4 h-12 rounded-t-md bg-gradient-to-b from-rose-100 via-pink-200 to-rose-300 border border-rose-300/80 shadow-md overflow-hidden">
                  <div
                    className="absolute inset-0 opacity-45"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(135deg, #FB7185 0px, #FB7185 3px, transparent 3px, transparent 8px)',
                    }}
                  />
                  <div className="absolute top-0 left-0.5 w-1 h-3 rounded-b-full bg-white/85" />
                  <div className="absolute top-0 right-1 w-1 h-2 rounded-b-full bg-white/75" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Real Bakery Cake Photo OR Rich Custom Cake SVG */}
        {realCakePhoto ? (
          <div className="relative w-full max-w-[350px] aspect-[4/3] rounded-3xl overflow-hidden border border-rose-300/35 shadow-2xl">
            <img
              src={realCakePhoto}
              alt={cakeStyle}
              className="w-full h-full object-cover"
            />
            {/* Atmospheric candlelight sheen cast from the 5 flames */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: Math.max(0.15, litCount / 5),
                background:
                  'radial-gradient(ellipse at 50% 10%, rgba(253, 224, 71, 0.28) 0%, rgba(0, 0, 0, 0.22) 70%)',
              }}
            />
          </div>
        ) : (
          <svg viewBox="0 0 360 185" className="w-full max-w-[340px] h-auto drop-shadow-2xl" aria-hidden="true">
            <defs>
              <linearGradient id="stand-metal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FBCFE8" />
                <stop offset="50%" stopColor="#FFF1F2" />
                <stop offset="100%" stopColor="#F9A8D4" />
              </linearGradient>
              <linearGradient id="tier-shadow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(0,0,0,0.16)" />
                <stop offset="25%" stopColor="rgba(255,255,255,0.14)" />
                <stop offset="75%" stopColor="rgba(0,0,0,0.03)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.24)" />
              </linearGradient>
            </defs>
            <rect x="92" y="16" width="176" height="58" rx="14" fill={cakeColors.sponge} stroke={cakeColors.drip} strokeWidth="2" />
            <rect x="92" y="16" width="176" height="58" rx="14" fill="url(#tier-shadow)" />
            <path
              d="M92 28 C92 18 102 14 114 14 L246 14 C258 14 268 18 268 28 L268 34 C258 34 256 46 248 46 C240 46 238 33 228 33 C218 33 216 50 206 50 C196 50 194 34 182 34 C170 34 168 48 158 48 C148 48 145 33 135 33 C124 33 122 45 112 45 C102 45 100 34 92 34 Z"
              fill={cakeColors.frosting}
            />
            {[116, 152, 180, 208, 244].map((cx, i) => (
              <g key={i}>
                <circle cx={cx} cy="15" r="6" fill={cakeColors.frosting} stroke={cakeColors.drip} strokeWidth="1" />
                <circle cx={cx} cy="12" r="3.2" fill="#E11D48" />
              </g>
            ))}
            <rect x="52" y="72" width="256" height="72" rx="16" fill={cakeColors.sponge} stroke={cakeColors.drip} strokeWidth="2" />
            <rect x="52" y="72" width="256" height="72" rx="16" fill="url(#tier-shadow)" />
            <path
              d="M52 84 C52 74 64 70 76 70 L284 70 C296 70 308 74 308 84 L308 92 C298 92 294 108 282 108 C270 108 268 90 256 90 C244 90 242 112 228 112 C214 112 212 91 198 91 C184 91 180 110 166 110 C152 110 150 92 136 92 C122 92 118 109 104 109 C90 109 88 92 74 92 C62 92 58 92 52 92 Z"
              fill={cakeColors.frosting}
            />
            {Array.from({ length: 15 }).map((_, i) => (
              <circle key={i} cx={68 + i * 16} cy="142" r="4.5" fill={cakeColors.frosting} />
            ))}
            <rect x="34" y="144" width="292" height="12" rx="6" fill="url(#stand-metal)" />
            <path d="M156 156 L204 156 L216 176 L144 176 Z" fill="url(#stand-metal)" opacity="0.88" />
            <ellipse cx="180" cy="177" rx="68" ry="6" fill="url(#stand-metal)" />
          </svg>
        )}
      </div>

      {micError && <p className="relative z-10 text-xs text-rose-200">{micError}</p>}

      {micActive && (
        <div className="relative z-10 max-w-xs mx-auto space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-rose-200/85">
            <span className="inline-flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-amber-300" />
              Listening for your breath...
            </span>
            <span className="font-mono-num">{breathLevel}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-300 to-rose-400 transition-all duration-75"
              style={{ width: `${breathLevel}%` }}
            />
          </div>
        </div>
      )}

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => void toggleMicrophoneBlow()}
          className={`min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
            micActive
              ? 'border-amber-300 bg-amber-400/20 text-amber-200'
              : 'border-rose-300/40 bg-white/10 hover:bg-white/15 text-rose-100'
          }`}
        >
          {micActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span>{micActive ? 'Stop Mic Sensor' : 'Blow with Microphone'}</span>
        </button>

        <button
          type="button"
          onClick={onBlowAll}
          className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-[#1F1219] text-sm font-semibold shadow-md hover:bg-rose-50 transition-colors"
        >
          <Wind className="w-4 h-4 text-[#BE123C]" />
          <span>Blow Out All Candles</span>
        </button>
      </div>
    </div>
  );
}

interface RealisticCakeCutStageProps {
  cakeStyle: string;
  cakeColors: CakeTheme;
  cakeSliced: boolean;
  onCompleteSlice: () => void;
}

function CakeToppings({ cakeStyle, cx }: { cakeStyle: string; cx: number }) {
  if (cakeStyle === 'Chocolate Cake') {
    return (
      <g>
        {/* Belgian chocolate curl + cocoa dusted truffle + gold leaf */}
        <ellipse cx={cx} cy="83" rx="10" ry="7" fill="#3B1E0B" stroke="#78350F" strokeWidth="1" />
        <path d={`M${cx - 8} 82 Q${cx} 73 ${cx + 8} 82`} fill="none" stroke="#92400E" strokeWidth="2.5" />
        <polygon points={`${cx + 5},76 ${cx + 9},74 ${cx + 8},79`} fill="#FDE047" />
      </g>
    );
  }
  if (cakeStyle === 'Red Velvet') {
    return (
      <g>
        {/* Whipped cream cheese rosette + dark glazed cherry */}
        <path d={`M${cx - 10} 87 Q${cx} 79 ${cx + 10} 87 Z`} fill="#FFFDF9" />
        <circle cx={cx} cy="80" r="5.5" fill="#7F1D1D" />
        <circle cx={cx - 1.5} cy="78.5" r="1.5" fill="#FCA5A5" opacity="0.65" />
        <path d={`M${cx} 75 Q${cx + 4} 67 ${cx + 7} 66`} fill="none" stroke="#3F6212" strokeWidth="1.2" />
      </g>
    );
  }
  if (cakeStyle === 'Birthday Special') {
    return (
      <g>
        {/* Pastel French Macaron */}
        <rect x={cx - 10} y="75" width="20" height="5" rx="2.5" fill="#DDD6FE" />
        <rect x={cx - 9} y="80" width="18" height="3" fill="#FFFDF9" />
        <rect x={cx - 10} y="83" width="20" height="5" rx="2.5" fill="#FBCFE8" />
        <circle cx={cx + 14} cy="85" r="2.2" fill="#FDE047" />
      </g>
    );
  }
  // Strawberry Princess or Custom
  return (
    <g>
      {/* Fresh halved strawberry with leaves & sugar blossom */}
      <path d={`M${cx} 73 C${cx - 7} 76 ${cx - 6} 87 ${cx} 87 C${cx + 6} 87 ${cx + 7} 76 ${cx} 73 Z`} fill="#DC2626" />
      <path d={`M${cx - 4} 75 L${cx} 72 L${cx + 4} 75`} fill="#15803D" />
      <circle cx={cx - 1.5} cy="79" r="0.7" fill="#FEF08A" />
      <circle cx={cx + 1.8} cy="81" r="0.7" fill="#FEF08A" />
      <circle cx={cx} cy="83.5" r="0.7" fill="#FEF08A" />
    </g>
  );
}

export function RealisticCakeCutStage({
  cakeStyle,
  cakeColors,
  cakeSliced,
  onCompleteSlice,
}: RealisticCakeCutStageProps) {
  const [cutProgress, setCutProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const animatingRef = useRef(false);

  const realCakePhoto = REAL_CAKE_IMAGES[cakeStyle];

  useEffect(() => {
    if (!cakeSliced) {
      completedRef.current = false;
      animatingRef.current = false;
      setCutProgress(0);
    }
  }, [cakeSliced]);

  const finishSlice = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setCutProgress(100);
    v3Audio.playCakeCut();
    onCompleteSlice();
  };

  const animateFullSlice = () => {
    if (animatingRef.current || completedRef.current) return;
    animatingRef.current = true;
    let p = cutProgress;
    const step = () => {
      p = Math.min(100, p + 5.5);
      setCutProgress(p);
      if (p < 100) {
        requestAnimationFrame(step);
      } else {
        finishSlice();
      }
    };
    requestAnimationFrame(step);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (completedRef.current || animatingRef.current) return;
    setDragging(true);
    startYRef.current = e.clientY - (cutProgress / 100) * 110;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging || startYRef.current === null || completedRef.current) return;
    const delta = Math.max(0, e.clientY - startYRef.current);
    const pct = Math.min(100, Math.round((delta / 110) * 100));
    setCutProgress(pct);
    if (pct >= 96) {
      setDragging(false);
      finishSlice();
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
    if (cutProgress >= 55 && !completedRef.current) {
      animateFullSlice();
    }
  };

  const splitOffset = cutProgress >= 100 || cakeSliced ? 44 : Math.max(0, (cutProgress - 50) * 0.35);
  const knifeY = -36 + (cutProgress / 100) * 92;

  const isChocolate = cakeStyle === 'Chocolate Cake';
  const isRedVelvet = cakeStyle === 'Red Velvet';
  const isPrincess = cakeStyle === 'Strawberry Princess';
  const isSpecial = cakeStyle === 'Birthday Special';

  const outerWallColor = isRedVelvet
    ? '#FFFDF7'
    : isChocolate
      ? '#3B1E0B'
      : isPrincess
        ? '#FDE8EF'
        : isSpecial
          ? '#EDE9FE'
          : cakeColors.sponge;

  const fillingSecondary = isChocolate ? '#78350F' : isSpecial ? '#C084FC' : '#E11D48';

  return (
    <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 sm:p-10 text-center space-y-6 shadow-xl">
      <div className="space-y-2">
        {realCakePhoto && (
          <img
            src={realCakePhoto}
            alt={cakeStyle}
            className="w-16 h-16 mx-auto rounded-2xl object-cover border border-rose-200 dark:border-rose-800 shadow-sm"
          />
        )}
        <p className="text-xs font-medium text-[#9333EA] dark:text-purple-300">
          {cakeStyle} · Interactive Slice
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold">
          Time to Cut the Cake!
        </h2>
        <p className="text-xs text-[#5C3A48] dark:text-rose-200/80">
          Swipe down across the cake with the knife—or tap the Slice button below.
        </p>
      </div>

      {/* Interactive Knife & Flavor-Authentic Layered Cake Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative mx-auto w-full max-w-[390px] h-64 flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing"
      >
        {(cutProgress >= 95 || cakeSliced) && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-30" aria-hidden="true">
            {[
              { tx: '-42px', ty: '-48px', c: '#F472B6' },
              { tx: '48px', ty: '-52px', c: '#FBBF24' },
              { tx: '-24px', ty: '-66px', c: '#FFF1F2' },
              { tx: '30px', ty: '-36px', c: '#E11D48' },
              { tx: '64px', ty: '-22px', c: '#A855F7' },
              { tx: '-56px', ty: '-18px', c: '#FDE68A' },
            ].map((b, i) => (
              <span
                key={i}
                className="absolute w-2.5 h-2.5 rounded-full animate-crumb-pop"
                style={
                  {
                    backgroundColor: b.c,
                    '--tx': b.tx,
                    '--ty': b.ty,
                  } as Record<string, string>
                }
              />
            ))}
          </div>
        )}

        <svg viewBox="0 0 380 230" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="blade-steel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="55%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id="plate-rim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FCE7F3" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FBCFE8" />
            </linearGradient>
            <linearGradient id="wall-shading" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(0,0,0,0.12)" />
              <stop offset="30%" stopColor="rgba(255,255,255,0.14)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.16)" />
            </linearGradient>
          </defs>

          {/* Porcelain Pedestal Plate */}
          <ellipse cx="185" cy="194" rx="135" ry="18" fill="url(#plate-rim)" stroke="#F9A8D4" strokeWidth="1.5" />
          <ellipse cx="185" cy="191" rx="108" ry="11" fill="#FFF1F2" opacity="0.6" />

          {/* Left Main Cake Block */}
          <g>
            <path
              d="M78 96 L186 96 L186 184 L78 184 C72 184 68 178 68 170 L68 108 C68 100 72 96 78 96 Z"
              fill={outerWallColor}
              stroke={cakeColors.drip}
              strokeWidth="1.8"
            />
            <path
              d="M78 96 L186 96 L186 184 L78 184 C72 184 68 178 68 170 L68 108 C68 100 72 96 78 96 Z"
              fill="url(#wall-shading)"
            />

            {/* Flavor-specific Left Wall Details */}
            {isPrincess && (
              <>
                <rect x="68" y="160" width="118" height="10" fill="#F9A8D4" />
                <ellipse cx="122" cy="165" rx="7" ry="4.5" fill="#F472B6" />
                <ellipse cx="136" cy="165" rx="7" ry="4.5" fill="#F472B6" />
                <circle cx="129" cy="165" r="3" fill="#FBCFE8" />
              </>
            )}
            {isRedVelvet && (
              <>
                {[78, 92, 106, 120, 134, 148, 162].map((cx, i) => (
                  <circle key={i} cx={cx} cy={179 - (i % 3) * 3} r="3.5" fill="#9F1239" opacity="0.9" />
                ))}
              </>
            )}
            {isSpecial && (
              <>
                <path
                  d="M68 134 Q88 150 108 134 Q128 150 148 134 Q168 150 186 136"
                  fill="none"
                  stroke="#F472B6"
                  strokeWidth="3.5"
                />
                {[84, 118, 152].map((cx, i) => (
                  <circle key={i} cx={cx} cy="158" r="2.2" fill="#FDE047" />
                ))}
              </>
            )}

            {/* Revealed multi-layer sponge & cream cross-section along left cut edge */}
            <g opacity={cutProgress > 15 ? 1 : 0.2}>
              <rect x="172" y="98" width="14" height="84" fill={cakeColors.sponge} />
              <rect x="172" y="120" width="14" height="8" fill={cakeColors.frosting} />
              <rect x="172" y="144" width="14" height="7" fill={fillingSecondary} opacity="0.88" />
              <rect x="172" y="151" width="14" height="7" fill={cakeColors.frosting} />
            </g>

            {/* Top frosting / ganache drip on left block */}
            <path
              d="M68 106 C68 94 76 88 88 88 L186 88 L186 106 C172 106 168 124 156 124 C144 124 140 105 128 105 C116 105 112 126 100 126 C88 126 84 106 68 106 Z"
              fill={isChocolate ? '#291507' : cakeColors.frosting}
            />
            <CakeToppings cakeStyle={cakeStyle} cx={106} />
            <CakeToppings cakeStyle={cakeStyle} cx={146} />
          </g>

          {/* Dashed cut guide before cutting */}
          {cutProgress < 20 && (
            <line
              x1="186"
              y1="62"
              x2="186"
              y2="186"
              stroke="#E11D48"
              strokeWidth="2"
              strokeDasharray="5 5"
              opacity="0.7"
            />
          )}

          {/* Separated Right Slice */}
          <g
            style={{
              transform: `translate(${splitOffset}px, ${splitOffset * 0.22}px) rotate(${splitOffset * 0.14}deg)`,
              transformOrigin: '240px 180px',
              transition: dragging ? 'none' : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <path
              d="M186 96 L284 96 C292 96 296 100 296 108 L296 170 C296 178 292 184 284 184 L186 184 Z"
              fill={outerWallColor}
              stroke={cakeColors.drip}
              strokeWidth="1.8"
            />
            <path
              d="M186 96 L284 96 C292 96 296 100 296 108 L296 170 C296 178 292 184 284 184 L186 184 Z"
              fill="url(#wall-shading)"
            />

            {isPrincess && <rect x="186" y="160" width="110" height="10" fill="#F9A8D4" />}
            {isRedVelvet && (
              <>
                {[206, 220, 234, 248, 262, 276].map((cx, i) => (
                  <circle key={i} cx={cx} cy={179 - (i % 3) * 3} r="3.5" fill="#9F1239" opacity="0.9" />
                ))}
              </>
            )}
            {isSpecial && (
              <path
                d="M186 136 Q208 150 230 134 Q252 150 274 134 Q286 142 296 134"
                fill="none"
                stroke="#F472B6"
                strokeWidth="3.5"
              />
            )}

            {/* Exposed layered sponge + cream cross-section on slice */}
            <g opacity={cutProgress > 25 ? 1 : 0}>
              <rect x="186" y="98" width="24" height="84" fill={cakeColors.sponge} />
              <rect x="186" y="120" width="24" height="8" fill={cakeColors.frosting} />
              <rect x="186" y="144" width="24" height="7" fill={fillingSecondary} opacity="0.88" />
              <rect x="186" y="151" width="24" height="7" fill={cakeColors.frosting} />
              {isSpecial && (
                <>
                  <circle cx="195" cy="110" r="1.8" fill="#EC4899" />
                  <circle cx="203" cy="134" r="1.8" fill="#3B82F6" />
                  <circle cx="194" cy="168" r="1.8" fill="#F59E0B" />
                </>
              )}
              <line x1="186" y1="96" x2="186" y2="184" stroke={cakeColors.drip} strokeWidth="1.5" />
            </g>

            {/* Top frosting / ganache drip on slice */}
            <path
              d="M186 88 L276 88 C288 88 296 94 296 106 C282 106 276 122 264 122 C252 122 248 105 236 105 C224 105 220 120 208 120 C198 120 194 106 186 106 Z"
              fill={isChocolate ? '#291507' : cakeColors.frosting}
            />
            <CakeToppings cakeStyle={cakeStyle} cx={232} />
            <CakeToppings cakeStyle={cakeStyle} cx={268} />
          </g>

          {/* Realistic Silver Cake Knife */}
          <g
            style={{
              transform: `translateY(${knifeY}px) rotate(-14deg)`,
              transformOrigin: '190px 55px',
              opacity: cutProgress >= 100 || cakeSliced ? 0 : 1,
              transition: dragging ? 'none' : 'transform 0.2s ease-out, opacity 0.35s ease',
            }}
          >
            <path
              d="M182 54 L274 22 C280 20 284 25 278 30 L186 68 Z"
              fill="url(#blade-steel)"
              stroke="#64748B"
              strokeWidth="1"
            />
            <rect x="274" y="15" width="46" height="11" rx="5.5" transform="rotate(-19 274 15)" fill="#9F1239" />
            <circle cx="310" cy="7" r="2.2" fill="#FDE68A" />
          </g>
        </svg>
      </div>

      {/* Live slice progress bar */}
      <div className="max-w-xs mx-auto space-y-1">
        <div className="h-1.5 rounded-full bg-rose-100 dark:bg-rose-950 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#E11D48] to-[#9333EA] transition-all duration-100"
            style={{ width: `${cutProgress}%` }}
          />
        </div>
        <p className="text-[11px] font-mono-num text-[#715562] dark:text-rose-300/75">
          {cutProgress >= 100 || cakeSliced ? 'Sliced! Opening your letter...' : `Drag down to slice (${cutProgress}%)`}
        </p>
      </div>

      <button
        type="button"
        onClick={animateFullSlice}
        disabled={cakeSliced || cutProgress >= 100}
        className="min-h-[46px] px-8 py-3 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold shadow-md disabled:opacity-70"
      >
        {cakeSliced || cutProgress >= 100 ? 'Opening Your Letter...' : 'Slice the Cake 🍰'}
      </button>
    </div>
  );
}
