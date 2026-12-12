import {
  Cake,
  Camera,
  CheckCircle2,
  Copy,
  Download,
  Film,
  Heart,
  HelpCircle,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
  Upload,
} from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import { compressImageFile } from '../../utils/canvasExport';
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

/* ============================================================================
 * STEP 3: CHOOSE THE CORRECT ANSWER QUIZ GAME
 * Default: "Which day did we first talk?" -> A. September 6 (Right), B. Sept 8, C. Sept 9
 * ========================================================================== */
interface FirstTalkQuizStageProps {
  question?: string;
  options?: string[];
  correctIndex?: number;
  recipientName: string;
  onComplete: () => void;
}

export function FirstTalkQuizStage({
  question,
  options,
  correctIndex = 0,
  recipientName,
  onComplete,
}: FirstTalkQuizStageProps) {
  const quizQ = question?.trim() || 'Which day did we first talk?';
  const quizOpts =
    options && options.length === 3 && options.every((o) => o.trim().length > 0)
      ? options
      : ['September 6', 'September 8', 'September 9'];
  const letters = ['A', 'B', 'C'];

  const [wrongPicked, setWrongPicked] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState('');

  const teasingHints = [
    'Wrong answer! 😂 Think a little closer to the real memory!',
    'Nope, not that day! 😜 One more guess!',
  ];

  const handleSelect = (idx: number) => {
    if (solved) return;
    if (idx === correctIndex) {
      setSolved(true);
      setFeedback(`Spot on, ${recipientName}! You remembered our special day! 💖🎉`);
      v3Audio.playCelebration();
    } else {
      v3Audio.playTone(185, 0.24, 'triangle', 0.09, 0);
      if (!wrongPicked.includes(idx)) {
        setWrongPicked((prev) => [...prev, idx]);
      }
      setFeedback(teasingHints[wrongPicked.length % teasingHints.length]);
    }
  };

  return (
    <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white/95 dark:bg-[#1D0F18]/95 p-6 sm:p-9 space-y-6 shadow-xl">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9333EA] dark:text-purple-300">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          <span>Step 3 of 9 · Memory Quiz Game 🎯</span>
        </span>
        <div className="flex items-end justify-center gap-3 pt-1">
          <PlushBunnyToy size={50} />
          <AnimatedTeddyBear
            palette="honey"
            mood={solved ? 'cheer' : wrongPicked.length > 0 ? 'tease' : 'happy'}
            size={74}
          />
          <RubberDuckToy size={48} />
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1219] dark:text-white">
          {quizQ}
        </h2>
        <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
          Pick the right date to unlock the Birthday Cake Cutting! 🎂
        </p>
      </div>

      <div className="space-y-3 max-w-md mx-auto">
        {quizOpts.map((opt, idx) => {
          const isRightSolved = solved && idx === correctIndex;
          const isWrong = wrongPicked.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelect(idx)}
              disabled={solved && idx !== correctIndex}
              className={`w-full text-left p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all ${
                isRightSolved
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 shadow-md scale-[1.01]'
                  : isWrong
                    ? 'border-rose-400 bg-rose-50/80 dark:bg-rose-950/50 text-[#BE123C] dark:text-rose-200 opacity-80'
                    : 'border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24121D] hover:border-[#E11D48] hover:bg-rose-50/50 dark:hover:bg-rose-950/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono-num text-sm font-bold shrink-0 ${
                    isRightSolved
                      ? 'bg-emerald-500 text-white'
                      : isWrong
                        ? 'bg-[#E11D48] text-white'
                        : 'bg-gradient-to-br from-[#BE123C] to-[#9333EA] text-white'
                  }`}
                >
                  {letters[idx]}
                </span>
                <span className="font-display text-lg font-medium">{opt}</span>
              </div>
              {isRightSolved && <Trophy className="w-5 h-5 text-emerald-600 shrink-0" />}
              {isWrong && <span className="text-base">😜</span>}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          className={`max-w-md mx-auto p-3.5 rounded-2xl text-center text-xs sm:text-sm font-semibold ${
            solved
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-[#BE123C] dark:text-rose-200'
          }`}
        >
          {feedback}
        </div>
      )}

      {solved && (
        <div className="flex justify-center pt-1">
          <StepMoveButton
            variant="candy-3d"
            label="Step 4: Cut the Birthday Cake 🎂"
            icon={<Cake className="w-4 h-4" aria-hidden="true" />}
            onClick={onComplete}
          />
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * STEP 5: TRUTH OR DARE PRANK STAGE
 * Truth -> "This was a prank 😂"
 * Dare  -> Upload your favourite photo -> preview + "This was a prank 😂"
 * ========================================================================== */
interface TruthOrDareStageProps {
  recipientName: string;
  onDarePhotoUploaded?: (dataUrl: string) => void;
  onComplete: () => void;
}

export function TruthOrDareStage({
  recipientName,
  onDarePhotoUploaded,
  onComplete,
}: TruthOrDareStageProps) {
  const [choice, setChoice] = useState<'none' | 'truth' | 'dare'>('none');
  const [darePhoto, setDarePhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickTruth = () => {
    setChoice('truth');
    v3Audio.playTone(587.33, 0.16, 'triangle', 0.09, 0);
    v3Audio.playTone(783.99, 0.22, 'sine', 0.08, 0.12);
  };

  const pickDare = () => {
    setChoice('dare');
    v3Audio.playTone(440, 0.14, 'triangle', 0.08, 0);
  };

  const handleUploadFavourite = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file, 720);
      setDarePhoto(dataUrl);
      onDarePhotoUploaded?.(dataUrl);
      v3Audio.playCelebration();
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white/95 dark:bg-[#1D0F18]/95 p-6 sm:p-9 space-y-6 shadow-xl text-center">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9333EA] dark:text-purple-300">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Step 5 of 9 · Truth or Dare 😈😇</span>
        </span>
        <GameToyBuddiesRow
          mood={choice === 'none' ? 'happy' : 'tease'}
          label="Teddy & plush toys are watching your choice!"
        />
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1219] dark:text-white">
          Cake is Cut, {recipientName}! Truth or Dare?
        </h2>
        <p className="text-xs sm:text-sm text-[#5C3A48] dark:text-rose-200/80">
          Tap one card below before moving to the next surprise!
        </p>
      </div>

      {choice === 'none' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
          <button
            type="button"
            onClick={pickTruth}
            className="p-6 rounded-3xl border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/60 dark:to-rose-950/50 hover:border-[#9333EA] transition-all space-y-2 shadow-sm hover:-translate-y-0.5"
          >
            <div className="text-4xl">😇</div>
            <div className="font-display text-2xl font-semibold text-[#7E22CE] dark:text-purple-200">
              TRUTH
            </div>
            <div className="text-xs text-[#5C3A48] dark:text-rose-200/80">
              Answer one super honest secret!
            </div>
          </button>

          <button
            type="button"
            onClick={pickDare}
            className="p-6 rounded-3xl border-2 border-rose-200 dark:border-rose-800 bg-gradient-to-br from-rose-50 to-amber-50 dark:from-rose-950/60 dark:to-amber-950/40 hover:border-[#E11D48] transition-all space-y-2 shadow-sm hover:-translate-y-0.5"
          >
            <div className="text-4xl">😈</div>
            <div className="font-display text-2xl font-semibold text-[#BE123C] dark:text-rose-200">
              DARE
            </div>
            <div className="text-xs text-[#5C3A48] dark:text-rose-200/80">
              Take on a cute photo challenge!
            </div>
          </button>
        </div>
      )}

      {choice === 'truth' && (
        <div className="max-w-md mx-auto p-6 sm:p-8 rounded-3xl border-2 border-[#E11D48] bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-rose-950/70 dark:to-purple-950/60 space-y-4 shadow-md">
          <div className="flex items-end justify-center gap-3">
            <AnimatedTeddyBear palette="strawberry" mood="tease" size={80} />
            <PandaPlushToy size={58} />
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#BE123C] dark:text-rose-200">
            Haha! This was a prank! 😂
          </h3>
          <p className="text-sm text-[#4B2F3B] dark:text-rose-100">
            Gotcha, {recipientName}! There was no scary secret question — just wanted to make you laugh! 😜
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <StepMoveButton
              variant="lavender-glow"
              toy="panda"
              label="Step 6: Next Surprise Game 😜"
              icon={<Sparkles className="w-4 h-4" aria-hidden="true" />}
              onClick={onComplete}
            />
            <button
              type="button"
              onClick={() => setChoice('dare')}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-700 text-xs font-medium"
            >
              Try Dare Too 📸
            </button>
          </div>
        </div>
      )}

      {choice === 'dare' && (
        <div className="max-w-md mx-auto p-6 rounded-3xl border-2 border-[#E11D48]/70 bg-gradient-to-br from-rose-50 to-purple-50 dark:from-rose-950/60 dark:to-purple-950/50 space-y-5 shadow-md">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BE123C] dark:text-rose-300">
              <Camera className="w-4 h-4" />
              <span>Your Birthday Dare</span>
            </div>
            <h3 className="font-display text-2xl font-semibold">
              Upload Your Favourite Photo! 📸💖
            </h3>
            <p className="text-xs text-[#5C3A48] dark:text-rose-200/80">
              Pick one favourite picture of yourself or us to complete this dare!
            </p>
          </div>

          {!darePhoto ? (
            <div className="space-y-3">
              <label className="min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold cursor-pointer shadow-md">
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'Uploading Photo...' : 'Upload Your Favourite Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadFavourite}
                  className="sr-only"
                />
              </label>
              <div>
                <button
                  type="button"
                  onClick={() => setChoice('truth')}
                  className="text-xs text-[#715562] dark:text-rose-300/75 underline"
                >
                  Or switch to Truth instead 😇
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <figure className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1D0F18] p-3 shadow-sm">
                <img
                  src={darePhoto}
                  alt="Your favourite uploaded photo"
                  className="w-full max-h-64 object-cover rounded-xl"
                />
              </figure>
              <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-[#24121D] border border-pink-300 dark:border-rose-700">
                <p className="font-display text-lg font-semibold text-[#BE123C] dark:text-rose-200">
                  Haha! This was a prank too! 😂✨
                </p>
                <p className="text-xs text-[#5C3A48] dark:text-rose-200/80 mt-0.5">
                  (Okay seriously though—that favourite photo is super cute! 💖)
                </p>
              </div>
              <div className="flex justify-center">
                <StepMoveButton
                  variant="lavender-glow"
                  label="Step 6: Next Surprise Game 😜"
                  icon={<Sparkles className="w-4 h-4" aria-hidden="true" />}
                  onClick={onComplete}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * STEP 6: FUNNY GAME TO IRRITATE HER -> FINISHES BY SAYING "SORRY 🤭"
 * ========================================================================== */
interface IrritateAndSorryStageProps {
  recipientName: string;
  senderName: string;
  onComplete: () => void;
}

export function IrritateAndSorryStage({
  recipientName,
  senderName,
  onComplete,
}: IrritateAndSorryStageProps) {
  const [phase, setPhase] = useState<'chase' | 'fake-load' | 'tease-question' | 'sorry'>('chase');
  const [catches, setCatches] = useState(0);
  const [btnOffset, setBtnOffset] = useState({ x: 0, y: 0 });
  const [loadPct, setLoadPct] = useState(99);
  const [loadTaps, setLoadTaps] = useState(0);
  const [angryOffset, setAngryOffset] = useState({ x: 0, y: 0 });
  const [angryDodges, setAngryDodges] = useState(0);

  const chaseTaunts = [
    'Tap Me to Unlock Photos! 📸',
    'Oops missed! Too slow 😂',
    'Haha over here! 😜',
    'Wait—left! No, right! 🏃‍♀️',
    'Almost!! One more tap! 🤭',
  ];

  const handleChaseTap = () => {
    v3Audio.playTone(360 + catches * 45, 0.09, 'triangle', 0.08, 0);
    if (catches < 4) {
      setCatches((c) => c + 1);
      setBtnOffset({
        x: Math.round((Math.random() - 0.5) * 180),
        y: Math.round((Math.random() - 0.5) * 95),
      });
    } else {
      setPhase('fake-load');
    }
  };

  const handleSpeedUp = () => {
    v3Audio.playTone(280 + loadTaps * 40, 0.1, 'sine', 0.07, 0);
    const nextTaps = loadTaps + 1;
    setLoadTaps(nextTaps);
    if (nextTaps === 1) setLoadPct(98);
    else if (nextTaps === 2) setLoadPct(99);
    else if (nextTaps === 3) setLoadPct(97);
    else if (nextTaps === 4) setLoadPct(99);
    else {
      setPhase('tease-question');
    }
  };

  const dodgeAngry = () => {
    v3Audio.playTone(310 + angryDodges * 30, 0.08, 'triangle', 0.07, 0);
    const next = angryDodges + 1;
    setAngryDodges(next);
    setAngryOffset({
      x: Math.round((Math.random() - 0.5) * 185),
      y: Math.round((Math.random() - 0.5) * 85),
    });
    if (next >= 5) {
      v3Audio.playCelebration();
      setPhase('sorry');
    }
  };

  const finishWithSorry = () => {
    v3Audio.playCelebration();
    setPhase('sorry');
  };

  return (
    <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white/95 dark:bg-[#1D0F18]/95 p-6 sm:p-9 space-y-6 shadow-xl text-center">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9333EA] dark:text-purple-300">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Step 6 of 9 · Patience Challenge 😜</span>
        </span>
      </div>

      {phase === 'chase' && (
        <div className="space-y-4">
          <div className="flex items-end justify-center gap-3">
            <PinwheelToy size={46} />
            <AnimatedTeddyBear palette="lavender" mood="tease" size={74} />
            <ToyRocket size={46} />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">
            Quick! Catch the Button to Open Your Photos! 😂
          </h2>
          <p className="text-xs font-mono-num text-[#BE123C] dark:text-rose-300">
            Catches: {catches} / 5
          </p>
          <div className="relative min-h-[170px] rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/30 flex items-center justify-center overflow-hidden p-4">
            <button
              type="button"
              onClick={handleChaseTap}
              style={{ transform: `translate(${btnOffset.x}px, ${btnOffset.y}px)` }}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs sm:text-sm font-semibold shadow-md transition-transform duration-150"
            >
              <span>🧸</span>
              <span>{chaseTaunts[catches]}</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'fake-load' && (
        <div className="space-y-5 max-w-md mx-auto py-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">
            Almost There... Loading Photos! ⏳
          </h2>
          <div className="w-full h-5 rounded-full bg-rose-100 dark:bg-rose-950 overflow-hidden border border-rose-200 dark:border-rose-800">
            <div
              className="h-full bg-gradient-to-r from-[#BE123C] to-[#9333EA] transition-all duration-300"
              style={{ width: `${loadPct}%` }}
            />
          </div>
          <p className="text-sm font-mono-num font-semibold text-[#BE123C] dark:text-rose-300">
            {loadPct}% — {loadTaps === 0 ? 'Stuck at 99% 😂 Tap below to push it!' : loadTaps < 3 ? 'Oops it went backwards!! 😜 Keep tapping!' : 'Almost unstuck... 1 or 2 more taps!'}
          </p>
          <button
            type="button"
            onClick={handleSpeedUp}
            className="min-h-[46px] px-7 py-2.5 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold shadow-md active:scale-95"
          >
            Push to 100% ⚡ ({loadTaps}/5)
          </button>
        </div>
      )}

      {phase === 'tease-question' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">
            Be Honest {recipientName}: Are You Irritated Right Now? 😜
          </h2>
          <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
            Try pressing &ldquo;Yes, Irritated!&rdquo; if you dare 😂
          </p>
          <div className="relative min-h-[155px] flex flex-wrap items-center justify-center gap-4 py-6 overflow-hidden">
            <button
              type="button"
              onClick={finishWithSorry}
              style={{ transform: `scale(${Math.min(1.35, 1 + angryDodges * 0.08)})` }}
              className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold shadow-md transition-transform z-10"
            >
              No, I&apos;m Smiling 🥰
            </button>
            <button
              type="button"
              onMouseEnter={dodgeAngry}
              onClick={dodgeAngry}
              onTouchStart={(e) => {
                e.preventDefault();
                dodgeAngry();
              }}
              style={{ transform: `translate(${angryOffset.x}px, ${angryOffset.y}px)` }}
              className="min-h-[42px] px-5 py-2 rounded-2xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-[#24121D] text-xs font-medium transition-transform duration-150"
            >
              {angryDodges === 0 ? 'Yes, Irritated! 😤' : 'Haha Missed! 🤭'}
            </button>
          </div>
        </div>
      )}

      {phase === 'sorry' && (
        <div className="max-w-md mx-auto p-6 sm:p-8 rounded-3xl border-2 border-pink-300 dark:border-rose-700 bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 dark:from-rose-950/70 dark:to-purple-950/60 space-y-4 shadow-md">
          <div className="flex items-end justify-center gap-2">
            <PlushBunnyToy size={52} />
            <AnimatedTeddyBear palette="honey" mood="sorry" size={92} />
            <RubberDuckToy size={48} />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#BE123C] dark:text-rose-200">
            Okay Okay... SORRY! 🤭💖
          </h2>
          <p className="text-sm leading-relaxed text-[#4B2F3B] dark:text-rose-100">
            {senderName} and the teddy squad just wanted to irritate you a tiny bit for fun! Forgive me? 🥺❤️
            Your 3 real memorable photos are ready right now!
          </p>
          <div className="flex justify-center pt-1">
            <StepMoveButton
              variant="heart-cushion"
              toy="pink-teddy"
              label="Forgiven! Open 3 Memorable Photos 📸"
              icon={<Heart className="w-4 h-4 fill-white" aria-hidden="true" />}
              onClick={onComplete}
            />
          </div>
        </div>
      )}
    </section>
  );
}

/* ============================================================================
 * STEP 9: SPECIAL 30-MINUTE VIDEO FINALE STAGE
 * Supports uploaded server MP4/WebM/MOV (/api/videos/...) + YouTube / Google Drive / Vimeo / direct links
 * ========================================================================== */
function getEmbedInfo(rawUrl: string): { kind: 'video' | 'iframe' | 'none'; src: string } {
  const url = rawUrl.trim();
  if (!url) return { kind: 'none', src: '' };

  if (url.startsWith('/api/videos/') || /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) {
    return { kind: 'video', src: url };
  }

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return { kind: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
  }

  // Google Drive
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return { kind: 'iframe', src: `https://drive.google.com/file/d/${driveMatch[1]}/preview` };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  // Fallback direct HTML5 video attempt
  return { kind: 'video', src: url };
}

interface SpecialVideoStageProps {
  recipientName: string;
  senderName: string;
  finalMessage: string;
  videoUrl?: string;
  videoTitle?: string;
  shareUrl: string;
  onDownloadKeepsake: () => void;
  onReplay: () => void;
}

export function SpecialVideoStage({
  recipientName,
  senderName,
  finalMessage,
  videoUrl,
  videoTitle,
  shareUrl,
  onDownloadKeepsake,
  onReplay,
}: SpecialVideoStageProps) {
  const [copied, setCopied] = useState(false);
  const embed = getEmbedInfo(videoUrl || '');

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 sm:p-8 space-y-5 shadow-xl">
        <div className="text-center space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9333EA] dark:text-purple-300">
            <Film className="w-4 h-4" aria-hidden="true" />
            <span>Step 9 of 9 · 30-Minute Surprise Video 🎬❤️</span>
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1219] dark:text-white">
            {videoTitle?.trim() || `A Special Video for ${recipientName}`}
          </h2>
          <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
            Grab some popcorn, sit back, and press play on {senderName}&apos;s surprise film! 🍿💖
          </p>
        </div>

        {embed.kind === 'iframe' ? (
          <div className="aspect-video w-full rounded-2xl overflow-hidden border border-rose-200 dark:border-rose-800 bg-black shadow-md">
            <iframe
              src={embed.src}
              title={videoTitle || 'Birthday Surprise Video'}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        ) : embed.kind === 'video' ? (
          <div className="rounded-2xl overflow-hidden border border-rose-200 dark:border-rose-800 bg-black shadow-md">
            <video
              src={embed.src}
              controls
              playsInline
              preload="metadata"
              className="w-full max-h-[460px] mx-auto block"
            />
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-rose-200 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/30 p-8 text-center space-y-2">
            <Film className="w-10 h-10 mx-auto text-[#BE123C] dark:text-rose-300" />
            <p className="font-display text-xl font-semibold">
              30-Minute Video Slot Ready 🎬
            </p>
            <p className="text-xs text-[#5C3A48] dark:text-rose-200/80 max-w-md mx-auto">
              Upload a 30-minute MP4/MOV video or paste a YouTube / Google Drive link in the Birthday Creator to play your full video right here.
            </p>
          </div>
        )}
      </section>

      {/* Final Keepsake Footer */}
      <div className="rounded-3xl bg-gradient-to-r from-[#BE123C] via-[#DB2777] to-[#9333EA] text-white p-7 sm:p-9 text-center space-y-5 shadow-xl">
        <p className="text-xs uppercase tracking-wider opacity-85">
          Happy Birthday, {recipientName}!
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-semibold">
          {finalMessage || 'You are deeply loved today and always! ❤️'}
        </h3>
        <p className="font-display italic text-lg opacity-95">
          Crafted forever for you by {senderName} ❤️
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onDownloadKeepsake}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#BE123C] text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>Download Letter PNG</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void navigator.clipboard.writeText(shareUrl);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            }}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium"
          >
            {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Look at this birthday surprise from V3LOVECRAFT: ${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium"
          >
            <Share2 className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={onReplay}
            className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay Surprise</span>
          </button>
        </div>
      </div>
    </div>
  );
}
