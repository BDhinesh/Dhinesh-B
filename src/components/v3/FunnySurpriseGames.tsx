import {
  CheckCircle2,
  Gamepad2,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { v3Audio } from '../../utils/v3audio';
import {
  AnimatedTeddyBear,
  GameToyBuddiesRow,
  PandaPlushToy,
  PinwheelToy,
  PlushBunnyToy,
  RubberDuckToy,
  ToyRocket,
} from './AnimatedToys';
import { StepMoveButton } from './StepMoveButton';

export type FunnyGameId = 'runaway' | 'arcade' | 'wheel' | 'memory';

export const FUNNY_GAME_META: Record<
  FunnyGameId,
  { title: string; emoji: string; badge: string; desc: string }
> = {
  runaway: {
    title: "Runaway 'No' Prank",
    emoji: '😜',
    badge: 'Funny Game #1',
    desc: 'Try tapping No if you can catch it!',
  },
  arcade: {
    title: 'Catch the Kisses',
    emoji: '😘',
    badge: 'Funny Game #2',
    desc: '15-second fast tap arcade — dodge the broccoli!',
  },
  wheel: {
    title: 'Funny Dare Wheel',
    emoji: '🎡',
    badge: 'Funny Game #3',
    desc: 'Spin the wheel for a hilarious surprise dare!',
  },
  memory: {
    title: 'Funny Pair Flip',
    emoji: '🃏',
    badge: 'Funny Game #4',
    desc: 'Match all 6 silly inside-joke pairs!',
  },
};

interface SingleFunnyGameStageProps {
  gameId: FunnyGameId;
  roundNumber: number;
  recipientName: string;
  senderName: string;
  subtitle?: string;
  continueLabel: string;
  onContinue: () => void;
}

export function SingleFunnyGameStage({
  gameId,
  roundNumber,
  recipientName,
  senderName,
  subtitle,
  continueLabel,
  onContinue,
}: SingleFunnyGameStageProps) {
  const [roundCompleted, setRoundCompleted] = useState(false);
  const meta = FUNNY_GAME_META[gameId];

  useEffect(() => {
    setRoundCompleted(false);
  }, [gameId, roundNumber]);

  return (
    <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white/95 dark:bg-[#1D0F18]/95 p-5 sm:p-8 space-y-6 shadow-xl">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9333EA] dark:text-purple-300">
          <Gamepad2 className="w-4 h-4" aria-hidden="true" />
          <span>
            Funny Mini-Game {roundNumber} of 4 · {meta.title} {meta.emoji}
          </span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1219] dark:text-white">
          {meta.title} {meta.emoji}
        </h2>
        <p className="text-xs sm:text-sm text-[#5C3A48] dark:text-rose-200/80 max-w-md mx-auto">
          {subtitle || meta.desc}
        </p>
        <GameToyBuddiesRow mood={roundCompleted ? 'cheer' : 'happy'} />
      </div>

      <div className="rounded-2xl border border-rose-200/80 dark:border-rose-900/70 bg-gradient-to-b from-[#FFF9FB] to-[#FAF5FF] dark:from-[#160A11] dark:to-[#150B20] p-5 sm:p-7">
        {gameId === 'runaway' && (
          <RunawayPrankGame
            recipientName={recipientName}
            senderName={senderName}
            onRoundFinish={() => setRoundCompleted(true)}
          />
        )}
        {gameId === 'arcade' && (
          <CatchKissesGame
            recipientName={recipientName}
            onRoundFinish={() => setRoundCompleted(true)}
          />
        )}
        {gameId === 'wheel' && (
          <FunnyWheelGame
            recipientName={recipientName}
            senderName={senderName}
            onRoundFinish={() => setRoundCompleted(true)}
          />
        )}
        {gameId === 'memory' && (
          <MemoryFlipGame
            recipientName={recipientName}
            onRoundFinish={() => setRoundCompleted(true)}
          />
        )}
      </div>

      <div className="flex flex-col items-center gap-2 pt-1">
        <StepMoveButton
          variant={roundCompleted ? 'heart-cushion' : 'candy-3d'}
          toy={roundCompleted ? 'teddy' : 'bunny'}
          label={continueLabel}
          icon={roundCompleted ? <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> : undefined}
          onClick={onContinue}
        />
        {!roundCompleted && (
          <span className="text-[11px] text-[#715562] dark:text-rose-300/70">
            Play this round or tap above whenever you&apos;re ready for the next part
          </span>
        )}
      </div>
    </section>
  );
}

/* ==================== GAME 1: RUNAWAY 'NO' PRANK ==================== */
function RunawayPrankGame({
  recipientName,
  senderName,
  onRoundFinish,
}: {
  recipientName: string;
  senderName: string;
  onRoundFinish?: () => void;
}) {
  const questions = [
    `Be honest ${recipientName}: Is ${senderName} the funniest person you know? 😜`,
    `Will you owe ${senderName} a free treat or coffee next time you meet? ☕🍕`,
    `Did this surprise make you smile at least 1000%? 💖`,
  ];

  const excuses = [
    'Nice try! 😜',
    'Too slow!',
    'Error 404: No not found 😂',
    'Oops, slipped away!',
    'Button locked to YES! 💘',
    'I am speed 🏃💨',
  ];

  const [qIdx, setQIdx] = useState(0);
  const [dodges, setDodges] = useState(0);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [won, setWon] = useState(false);

  const dodgeNo = () => {
    v3Audio.playTone(320 + dodges * 25, 0.08, 'triangle', 0.07, 0);
    setDodges((d) => d + 1);
    setNoPos({
      x: Math.round((Math.random() - 0.5) * 190),
      y: Math.round((Math.random() - 0.5) * 105),
    });
  };

  const handleYes = () => {
    v3Audio.playTone(587.33, 0.18, 'sine', 0.08, 0);
    if (qIdx < questions.length - 1) {
      setQIdx((q) => q + 1);
      setNoPos({ x: 0, y: 0 });
      setDodges(0);
    } else {
      v3Audio.playCelebration();
      setWon(true);
      onRoundFinish?.();
    }
  };

  if (won) {
    return (
      <div className="text-center space-y-4 py-4">
        <Trophy className="w-12 h-12 mx-auto text-amber-500" aria-hidden="true" />
        <h3 className="font-display text-2xl font-semibold">
          Screenshot This Proof! 😂🏆
        </h3>
        <p className="text-sm text-[#5C3A48] dark:text-rose-200/85 max-w-md mx-auto">
          Officially certified: <strong>{recipientName}</strong> agreed 100% that{' '}
          <strong>{senderName}</strong> is hilarious, owes a treat, and loved the surprise!
        </p>
        <button
          type="button"
          onClick={() => {
            setQIdx(0);
            setDodges(0);
            setNoPos({ x: 0, y: 0 });
            setWon(false);
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24121D] text-xs font-medium"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Play Prank Again</span>
        </button>
      </div>
    );
  }

  return (
    <div className="text-center space-y-5">
      <div className="flex items-end justify-center gap-3">
        <AnimatedTeddyBear palette="strawberry" mood={dodges > 0 ? 'tease' : 'happy'} size={66} />
        <RubberDuckToy size={44} />
      </div>
      <p className="text-xs font-mono-num text-[#9333EA] dark:text-purple-300">
        Question {qIdx + 1} of {questions.length} · Dodges: {dodges}
      </p>
      <h3 className="font-display text-xl sm:text-2xl font-semibold max-w-lg mx-auto">
        {questions[qIdx]}
      </h3>

      <div className="relative min-h-[150px] flex flex-wrap items-center justify-center gap-4 py-6 overflow-hidden">
        <button
          type="button"
          onClick={handleYes}
          style={{ transform: `scale(${Math.min(1.38, 1 + dodges * 0.07)})` }}
          className="min-h-[46px] px-7 py-2.5 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold shadow-md transition-transform z-10"
        >
          YES! 😍
        </button>

        <button
          type="button"
          onMouseEnter={dodgeNo}
          onClick={dodgeNo}
          onTouchStart={(e) => {
            e.preventDefault();
            dodgeNo();
          }}
          style={{ transform: `translate(${noPos.x}px, ${noPos.y}px)` }}
          className="min-h-[42px] px-5 py-2 rounded-2xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-[#24121D] text-xs font-medium text-[#5C3A48] dark:text-rose-200 transition-transform duration-150"
        >
          {dodges === 0 ? 'No 🙄' : excuses[dodges % excuses.length]}
        </button>
      </div>
    </div>
  );
}

/* ==================== GAME 2: CATCH THE TOYS & KISSES ==================== */
type ArcadeItem = 'teddy' | 'bunny' | 'duck' | 'broccoli' | null;

function CatchKissesGame({
  recipientName,
  onRoundFinish,
}: {
  recipientName: string;
  onRoundFinish?: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [score, setScore] = useState(0);
  const [statusNote, setStatusNote] = useState('Catch Plush Teddies (+2), Bunnies & Ducks (+1) — avoid 🥦 (-2)!');
  const [cells, setCells] = useState<ArcadeItem[]>(Array(9).fill(null));
  const timerRef = useRef<number | null>(null);
  const spawnRef = useRef<number | null>(null);
  const finishCbRef = useRef(onRoundFinish);
  finishCbRef.current = onRoundFinish;

  const stopTimers = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    if (spawnRef.current !== null) window.clearInterval(spawnRef.current);
    timerRef.current = null;
    spawnRef.current = null;
  };

  useEffect(() => {
    return () => stopTimers();
  }, []);

  const startGame = () => {
    stopTimers();
    setScore(0);
    setTimeLeft(15);
    setFinished(false);
    setPlaying(true);
    setStatusNote('Go! Catch hopping Teddy Bears & Toys, dodge broccoli!');

    const spawnWave = () => {
      const next: ArcadeItem[] = Array(9).fill(null);
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i += 1) {
        const idx = Math.floor(Math.random() * 9);
        const r = Math.random();
        next[idx] = r < 0.34 ? 'bunny' : r < 0.62 ? 'duck' : r < 0.82 ? 'teddy' : 'broccoli';
      }
      setCells(next);
    };

    spawnWave();
    spawnRef.current = window.setInterval(spawnWave, 720);
    timerRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          stopTimers();
          setPlaying(false);
          setFinished(true);
          setCells(Array(9).fill(null));
          v3Audio.playCelebration();
          finishCbRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const hitCell = (idx: number) => {
    const item = cells[idx];
    if (!playing || !item) return;
    setCells((prev) => prev.map((v, i) => (i === idx ? null : v)));
    if (item === 'teddy') {
      setScore((s) => s + 3);
      setStatusNote('Gold Teddy Bonus! +3 🧸');
      v3Audio.playTone(880, 0.22, 'sine', 0.09, 0);
    } else if (item === 'bunny' || item === 'duck') {
      setScore((s) => s + 1);
      setStatusNote(item === 'bunny' ? 'Plush Bunny Caught! +1 🐰' : 'Squeak Duck Caught! +1 🐥');
      v3Audio.playTone(659.25, 0.14, 'sine', 0.08, 0);
    } else {
      setScore((s) => Math.max(0, s - 2));
      setStatusNote('Ew, broccoli! -2 🥦😂');
      v3Audio.playTone(170, 0.22, 'triangle', 0.09, 0);
    }
  };

  return (
    <div className="text-center space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
        <span className="px-3 py-1 rounded-xl bg-white dark:bg-[#24121D] border border-rose-200 dark:border-rose-800">
          Score: <strong className="text-[#BE123C] dark:text-rose-300">{score}</strong>
        </span>
        <span className="text-xs font-sans-ui font-medium text-[#5C3A48] dark:text-rose-200">
          {statusNote}
        </span>
        <span className="px-3 py-1 rounded-xl bg-white dark:bg-[#24121D] border border-rose-200 dark:border-rose-800">
          Time: <strong>{timeLeft}s</strong>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 max-w-[300px] mx-auto py-1">
        {cells.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => hitCell(idx)}
            disabled={!playing}
            aria-label={item ? `Tap ${item}` : 'Empty pad'}
            className={`h-22 rounded-2xl border flex items-center justify-center text-3xl transition-all select-none ${
              item
                ? 'border-[#E11D48] bg-white dark:bg-[#24121D] shadow-sm active:scale-95 cursor-pointer'
                : 'border-rose-200/70 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30'
            }`}
          >
            {item === 'teddy' ? (
              <AnimatedTeddyBear palette="honey" mood="cheer" size={56} />
            ) : item === 'bunny' ? (
              <PlushBunnyToy size={52} />
            ) : item === 'duck' ? (
              <RubberDuckToy size={50} />
            ) : item === 'broccoli' ? (
              '🥦'
            ) : (
              ''
            )}
          </button>
        ))}
      </div>

      {!playing && (
        <div className="space-y-2">
          {finished && (
            <p className="text-sm font-semibold text-[#BE123C] dark:text-rose-300">
              {score >= 15
                ? `Whoa ${recipientName}! Legendary Toy Catcher (${score} pts) 🏆`
                : score >= 7
                  ? `Awesome reflexes ${recipientName}! (${score} pts) 🧸💖`
                  : `Broccoli got in the way 😂 (${score} pts) — Try again!`}
            </p>
          )}
          <button
            type="button"
            onClick={startGame}
            className="min-h-[42px] inline-flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs font-semibold shadow-sm"
          >
            <Zap className="w-4 h-4" />
            <span>{finished ? 'Play Toy Catch Again (15s)' : 'Start 15-Second Toy Game'}</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ==================== GAME 3: FUNNY DARE WHEEL ==================== */
function FunnyWheelGame({
  recipientName,
  senderName,
  onRoundFinish,
}: {
  recipientName: string;
  senderName: string;
  onRoundFinish?: () => void;
}) {
  const dares = [
    `Send ${senderName} a silly selfie right now! 🤳`,
    `Do a 5-second victory dance! 💃`,
    `Free Pass: ${senderName} owes YOU ice cream! 🍨`,
    `Give an Oscar speech thanking ${senderName}! 🎭`,
    `Make your best evil villain laugh! 😈😂`,
    `Text ${senderName} "You are the best" in ALL CAPS! 💌`,
    `Confess 1 funny embarrassing secret! 🤣`,
    `Big Hug Voucher unlocked for ${recipientName}! 🤗`,
  ];
  const sliceColors = ['#E11D48', '#EC4899', '#9333EA', '#DB2777', '#BE123C', '#A855F7', '#F43F5E', '#7E22CE'];

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const finishCbRef = useRef(onRoundFinish);
  finishCbRef.current = onRoundFinish;

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    v3Audio.playTone(440, 0.12, 'triangle', 0.08, 0);
    const chosenIdx = Math.floor(Math.random() * dares.length);
    const sliceAngle = 360 / dares.length;
    const targetMod = (360 - (chosenIdx * sliceAngle + sliceAngle / 2) + 360) % 360;
    const currentMod = rotation % 360;
    const delta = 1440 + ((targetMod - currentMod + 360) % 360);
    setRotation((r) => r + delta);

    window.setTimeout(() => {
      setSpinning(false);
      setResult(dares[chosenIdx]);
      v3Audio.playCelebration();
      finishCbRef.current?.();
    }, 3100);
  };

  return (
    <div className="text-center space-y-5">
      <div className="flex items-center justify-center gap-3 sm:gap-5">
        <div className="hidden sm:flex">
          <AnimatedTeddyBear palette="honey" mood={spinning ? 'cheer' : 'happy'} size={66} />
        </div>
        <div className="relative w-60 h-60">
          <div
            aria-hidden="true"
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-[#1F1219] dark:border-t-white"
          />

        <svg
          viewBox="0 0 200 200"
          className="w-full h-full drop-shadow-lg"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: 'transform 3.1s cubic-bezier(0.12, 0.8, 0.2, 1)',
          }}
        >
          {dares.map((_, idx) => {
            const angle = (360 / dares.length) * idx - 90;
            const nextAngle = (360 / dares.length) * (idx + 1) - 90;
            const rad1 = (angle * Math.PI) / 180;
            const rad2 = (nextAngle * Math.PI) / 180;
            const x1 = 100 + 96 * Math.cos(rad1);
            const y1 = 100 + 96 * Math.sin(rad1);
            const x2 = 100 + 96 * Math.cos(rad2);
            const y2 = 100 + 96 * Math.sin(rad2);
            const midRad = (((angle + nextAngle) / 2) * Math.PI) / 180;
            const tx = 100 + 60 * Math.cos(midRad);
            const ty = 100 + 60 * Math.sin(midRad);
            return (
              <g key={idx}>
                <path
                  d={`M100,100 L${x1},${y1} A96,96 0 0,1 ${x2},${y2} Z`}
                  fill={sliceColors[idx]}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <text
                  x={tx}
                  y={ty}
                  fill="#FFFFFF"
                  fontSize="12"
                  fontWeight="700"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  #{idx + 1}
                </text>
              </g>
            );
          })}
          <circle cx="100" cy="100" r="18" fill="#FFFFFF" stroke="#E11D48" strokeWidth="3" />
        </svg>
        </div>
        <div className="hidden sm:flex">
          <PandaPlushToy size={64} />
        </div>
      </div>

      {result && (
        <div className="max-w-md mx-auto p-4 rounded-2xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-[#24121D] shadow-sm space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9333EA] dark:text-purple-300">
            Your Funny Dare!
          </p>
          <p className="font-display text-lg font-semibold text-[#1F1219] dark:text-white">
            {result}
          </p>
        </div>
      )}

      <button
        type="button"
        disabled={spinning}
        onClick={spin}
        className="min-h-[44px] inline-flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-60"
      >
        <Sparkles className="w-4 h-4" />
        <span>{spinning ? 'Spinning...' : result ? 'Spin Again!' : 'Spin the Funny Wheel'}</span>
      </button>
    </div>
  );
}

/* ==================== GAME 4: FUNNY TOY & TEDDY PAIR FLIP ==================== */
type ToyCardId = 'teddy' | 'pink-teddy' | 'bunny' | 'duck' | 'panda' | 'rocket';

interface MemoryCard {
  uid: number;
  pairId: ToyCardId;
  label: string;
  matched: boolean;
}

const MEMORY_PAIRS: Array<{ pairId: ToyCardId; label: string }> = [
  { pairId: 'teddy', label: 'Honey Teddy' },
  { pairId: 'pink-teddy', label: 'Berry Teddy' },
  { pairId: 'bunny', label: 'Plush Bunny' },
  { pairId: 'duck', label: 'Squeak Duck' },
  { pairId: 'panda', label: 'Panda Buddy' },
  { pairId: 'rocket', label: 'Toy Rocket' },
];

function renderToyCardArt(pairId: ToyCardId) {
  if (pairId === 'teddy') return <AnimatedTeddyBear palette="honey" mood="happy" size={40} />;
  if (pairId === 'pink-teddy') return <AnimatedTeddyBear palette="strawberry" mood="love" size={40} />;
  if (pairId === 'bunny') return <PlushBunnyToy size={38} />;
  if (pairId === 'duck') return <RubberDuckToy size={36} />;
  if (pairId === 'panda') return <PandaPlushToy size={38} />;
  return <ToyRocket size={36} />;
}

function createShuffledDeck(): MemoryCard[] {
  const deck = [...MEMORY_PAIRS, ...MEMORY_PAIRS].map((item, idx) => ({
    uid: idx,
    ...item,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function MemoryFlipGame({
  recipientName,
  onRoundFinish,
}: {
  recipientName: string;
  onRoundFinish?: () => void;
}) {
  const [cards, setCards] = useState<MemoryCard[]>(() => createShuffledDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const allMatched = cards.every((c) => c.matched);

  const resetDeck = () => {
    setCards(createShuffledDeck());
    setFlipped([]);
    setMoves(0);
    setLocked(false);
  };

  const handleFlip = (index: number) => {
    if (locked || flipped.includes(index) || cards[index].matched) return;
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);
    v3Audio.playTone(523.25, 0.09, 'sine', 0.06, 0);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstIdx, secondIdx] = nextFlipped;
      if (cards[firstIdx].pairId === cards[secondIdx].pairId) {
        v3Audio.playTone(783.99, 0.2, 'sine', 0.08, 0.05);
        setCards((prev) => {
          const updated = prev.map((c, i) =>
            i === firstIdx || i === secondIdx ? { ...c, matched: true } : c
          );
          if (updated.every((c) => c.matched)) {
            v3Audio.playCelebration();
            onRoundFinish?.();
          }
          return updated;
        });
        setFlipped([]);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  return (
    <div className="text-center space-y-4">
      <div className="flex items-center justify-between text-xs font-mono-num">
        <span>
          Matched: <strong>{cards.filter((c) => c.matched).length / 2} / 6</strong>
        </span>
        <span>
          Moves: <strong>{moves}</strong>
        </span>
        <button
          type="button"
          onClick={resetDeck}
          className="inline-flex items-center gap-1 text-[#BE123C] dark:text-rose-300 font-sans-ui font-medium hover:underline"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Shuffle</span>
        </button>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-w-md mx-auto">
        {cards.map((card, idx) => {
          const revealed = card.matched || flipped.includes(idx);
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`h-22 rounded-2xl border flex flex-col items-center justify-center p-1.5 transition-all select-none ${
                card.matched
                  ? 'border-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/40'
                  : revealed
                    ? 'border-[#E11D48] bg-white dark:bg-[#24121D] shadow-sm'
                    : 'border-rose-200 dark:border-rose-800 bg-gradient-to-br from-[#BE123C] to-[#9333EA] text-white cursor-pointer hover:opacity-95'
              }`}
            >
              {revealed ? (
                <>
                  {renderToyCardArt(card.pairId)}
                  <span className="text-[10px] font-medium mt-0.5 text-[#4B2F3B] dark:text-rose-100 leading-tight">
                    {card.label}
                  </span>
                </>
              ) : (
                <Heart className="w-5 h-5 fill-white/80 text-white" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {allMatched && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs sm:text-sm font-semibold text-[#BE123C] dark:text-rose-200 flex items-center justify-center gap-2">
          <PinwheelToy size={30} />
          <span>
            Genius Brain {recipientName}! Matched all 6 teddy &amp; toy pairs in {moves} moves! 🧠🧸
          </span>
        </div>
      )}
    </div>
  );
}
