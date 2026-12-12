import {
  Camera,
  Copy,
  Download,
  Film,
  Flame,
  Lock,
  Mail,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BirthdayPayload, MusicTrack, ToolType } from '../../types/v3';
import { renderCardToPngAndDownload } from '../../utils/canvasExport';
import { v3Audio } from '../../utils/v3audio';
import {
  AnimatedTeddyBear,
  PlushBunnyToy,
  RubberDuckToy,
  ToySkipParadeOverlay,
} from './AnimatedToys';
import {
  FirstTalkQuizStage,
  IrritateAndSorryStage,
  SpecialVideoStage,
  TruthOrDareStage,
} from './BirthdayGameStages';
import { FunnyGameId, SingleFunnyGameStage } from './FunnySurpriseGames';
import { InteractiveOpeningRitual, OpeningRitual } from './InteractiveRituals';
import { FramedLetterCard, getLetterFontMeta, getLetterFrameMeta } from './LetterStyling';
import { RealisticCakeCutStage, RealisticCandleStage } from './RealisticCakeScenes';
import { StepMoveButton } from './StepMoveButton';

interface BirthdayExperienceViewProps {
  slug?: string;
  initialLocked?: boolean;
  initialPreviewPasscode?: string;
  initialTitle?: string;
  initialRecipient?: string;
  initialType?: ToolType;
  initialPayload?: Record<string, unknown> | null;
  musicTracks: MusicTrack[];
  onCraftOwn: () => void;
}

type BirthdayStage =
  | 'welcome'
  | 'candles'
  | 'quiz'
  | 'cut-cake'
  | 'truth-dare'
  | 'irritate-game'
  | 'photos'
  | 'letter'
  | 'video';

type NonBdayStep =
  | { kind: 'message' }
  | { kind: 'chapters' }
  | { kind: 'photos' }
  | { kind: 'game'; gameId: FunnyGameId; round: number; subtitle: string }
  | { kind: 'finale' };

const CAKE_THEME_MAP: Record<string, { sponge: string; frosting: string; drip: string }> = {
  'Strawberry Princess': { sponge: '#FBCFE8', frosting: '#FFF1F2', drip: '#F472B6' },
  'Chocolate Cake': { sponge: '#5C3317', frosting: '#3B1E0B', drip: '#78350F' },
  'Red Velvet': { sponge: '#9F1239', frosting: '#FFFDF9', drip: '#E11D48' },
  'Birthday Special': { sponge: '#DDD6FE', frosting: '#FDF4FF', drip: '#A855F7' },
};

const BIRTHDAY_STEP_NUM: Record<BirthdayStage, number> = {
  welcome: 1,
  candles: 2,
  quiz: 3,
  'cut-cake': 4,
  'truth-dare': 5,
  'irritate-game': 6,
  photos: 7,
  letter: 8,
  video: 9,
};

export function BirthdayExperienceView({
  slug,
  initialLocked = false,
  initialPreviewPasscode,
  initialTitle = 'A Special Surprise',
  initialRecipient = 'You',
  initialType = 'birthday',
  initialPayload = null,
  musicTracks,
  onCraftOwn,
}: BirthdayExperienceViewProps) {
  const [locked, setLocked] = useState(initialLocked);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [payload, setPayload] = useState<Record<string, unknown> | null>(initialPayload);

  // 9-Step Birthday Experience state
  const [stage, setStage] = useState<BirthdayStage>('welcome');
  const [candlesLit, setCandlesLit] = useState([true, true, true, true, true]);
  const [cakeSliced, setCakeSliced] = useState(false);
  const [dareUploadedPhoto, setDareUploadedPhoto] = useState<string | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [scratchOpened, setScratchOpened] = useState(false);
  const [nonBdayStepIdx, setNonBdayStepIdx] = useState(0);
  const [paradeState, setParadeState] = useState<{ visible: boolean; caption: string }>({
    visible: false,
    caption: 'Skipping to next surprise! 🧸✨',
  });

  const advanceWithToyParade = (nextStage: BirthdayStage, caption: string) => {
    setStage(nextStage);
    setParadeState({ visible: true, caption });
  };

  const bday = payload as unknown as BirthdayPayload | null;
  const recipientName = bday?.recipientName || initialRecipient;

  const [countdownText, setCountdownText] = useState('');
  useEffect(() => {
    if (!bday?.timerEnabled || !bday?.birthdayDateTime) return;
    const update = () => {
      const diff = new Date(bday.birthdayDateTime).getTime() - Date.now();
      if (diff <= 0) {
        setCountdownText('Celebration Day Has Arrived!');
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdownText(
        `${d}d · ${String(h).padStart(2, '0')}h · ${String(m).padStart(2, '0')}m · ${String(s).padStart(2, '0')}s`
      );
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [bday?.timerEnabled, bday?.birthdayDateTime]);

  useEffect(() => {
    return () => v3Audio.stop();
  }, []);

  const handleUnlock = async () => {
    setUnlockError('');
    if (!slug && initialPreviewPasscode) {
      if (passcodeInput.trim() === initialPreviewPasscode.trim()) {
        setLocked(false);
      } else {
        setUnlockError('Incorrect password. Please try again.');
      }
      return;
    }
    if (!slug) return;
    try {
      const res = await fetch(`/api/creations/${slug}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUnlockError(data.error || 'Incorrect password.');
        return;
      }
      setPayload(data.payload);
      setLocked(false);
    } catch {
      setUnlockError('Could not verify password right now.');
    }
  };

  const startBirthdayMusic = () => {
    if (!bday?.musicEnabled) return;
    const trk = musicTracks.find((m) => m.id === bday.musicTrackId) ?? musicTracks[0];
    if (trk || bday.customAudioDataUrl) {
      v3Audio.setMuted(false);
      v3Audio.playTrack(trk, bday.customAudioDataUrl);
      setMusicPlaying(true);
    }
  };

  const toggleMusic = () => {
    if (musicPlaying) {
      v3Audio.stop();
      setMusicPlaying(false);
    } else {
      startBirthdayMusic();
    }
  };

  // Step 2: Blow Out Candles -> advances to Step 3 (First Talk Quiz)
  const blowCandle = (idx: number) => {
    setCandlesLit((prev) => {
      if (!prev[idx]) return prev;
      const next = prev.map((v, i) => (i === idx ? false : v));
      const rem = next.filter(Boolean).length;
      v3Audio.playCandleBlow(rem);
      if (rem === 0) {
        window.setTimeout(() => setStage('quiz'), 1450);
      }
      return next;
    });
  };

  const blowAllCandles = () => {
    const litIndices = candlesLit
      .map((lit, i) => (lit ? i : -1))
      .filter((i) => i >= 0);
    if (litIndices.length === 0) {
      setStage('quiz');
      return;
    }
    litIndices.forEach((candleIdx, step) => {
      window.setTimeout(() => {
        setCandlesLit((prev) => {
          if (!prev[candleIdx]) return prev;
          const next = prev.map((v, i) => (i === candleIdx ? false : v));
          const rem = next.filter(Boolean).length;
          v3Audio.playCandleBlow(rem);
          if (rem === 0) {
            window.setTimeout(() => setStage('quiz'), 1550);
          }
          return next;
        });
      }, step * 110);
    });
  };

  // Step 4: Cut Cake -> advances to Step 5 (Truth or Dare)
  const handleCutCake = () => {
    if (cakeSliced) return;
    setCakeSliced(true);
    v3Audio.playCakeCut();
    window.setTimeout(() => setStage('truth-dare'), 1200);
  };

  const handleReplayBirthday = () => {
    setStage('welcome');
    setCandlesLit([true, true, true, true, true]);
    setCakeSliced(false);
    setActivePhotoIndex(0);
  };

  const shareUrl = slug ? `${window.location.origin}/?surprise=${slug}` : window.location.href;

  // STEP 1: Password Option Gate
  if (locked) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-b from-[#FFF5F8] to-[#FAF5FF] dark:from-[#180B13] dark:to-[#130A1A]">
        <div className="w-full max-w-md rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-8 text-center space-y-5 shadow-lg">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/70 text-[#BE123C] dark:text-rose-300 flex items-center justify-center">
            <Lock className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#9333EA] dark:text-purple-300">
              {initialType === 'birthday'
                ? `Step 1 of 9 · Password Lock for ${initialRecipient}`
                : `Private Surprise for ${initialRecipient}`}
            </p>
            <h1 className="font-display text-2xl font-semibold">{initialTitle}</h1>
            <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
              Enter the secret password shared with you to begin your birthday surprise.
            </p>
            {!slug && initialPreviewPasscode && (
              <p className="text-[11px] font-mono-num text-[#9333EA] dark:text-purple-300">
                Preview Hint: {initialPreviewPasscode}
              </p>
            )}
          </div>
          {unlockError && (
            <p className="text-xs text-[#BE123C] dark:text-rose-300">{unlockError}</p>
          )}
          <input
            type="password"
            value={passcodeInput}
            onChange={(e) => setPasscodeInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleUnlock();
            }}
            placeholder="Enter secret password"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-transparent text-center text-sm"
          />
          <StepMoveButton
            variant="wax-ribbon"
            fullWidth
            label="Unlock & Start Surprise 🔐"
            sublabel="Tap to begin your 9-step birthday journey"
            icon={<Lock className="w-4 h-4" aria-hidden="true" />}
            onClick={() => void handleUnlock()}
          />
        </div>
      </div>
    );
  }

  // Generic Non-Birthday Shared View (Love Letter, Card, Story, Memory, Surprise, Animation)
  if (initialType !== 'birthday' && payload) {
    const p = payload as Record<string, unknown>;
    const title = String(p.title || p.headline || initialTitle);
    const sender = String(p.senderName || p.partnerTwo || 'Someone Special');
    const body = String(p.message || p.body || p.secretMessage || '');
    const photos = Array.isArray(p.photos)
      ? (p.photos as Array<{ dataUrl: string; caption?: string }>)
      : [];
    const chapters = Array.isArray(p.chapters)
      ? (p.chapters as Array<{ date: string; title: string; detail: string }>)
      : [];

    const ritual =
      (p.openingRitual as OpeningRitual | undefined) ||
      (initialType === 'surprise' ? 'gift-box' : undefined);
    const needsRitual = Boolean(ritual && !scratchOpened);

    const nonBdaySteps: NonBdayStep[] = [
      { kind: 'message' },
      {
        kind: 'game',
        gameId: 'runaway',
        round: 1,
        subtitle:
          chapters.length > 0
            ? 'Before reading the story chapters, beat Funny Game #1! 😜'
            : photos.length > 0
              ? 'Warm-up laugh! Play Funny Game #1 before the next surprise 😜'
              : 'Surprise opened! Play Funny Game #1 to continue the fun 😜',
      },
      ...(chapters.length > 0 ? ([{ kind: 'chapters' }] as NonBdayStep[]) : []),
      {
        kind: 'game',
        gameId: 'arcade',
        round: 2,
        subtitle:
          photos.length > 0
            ? 'Catch the flying kisses in 15s to unlock your photo memories! 😘'
            : 'Round 2! Catch the flying kisses and dodge the broccoli 😘',
      },
      ...(photos.length > 0 ? ([{ kind: 'photos' }] as NonBdayStep[]) : []),
      {
        kind: 'game',
        gameId: 'wheel',
        round: 3,
        subtitle: 'Time to spin the Funny Dare Wheel! 🎡',
      },
      {
        kind: 'game',
        gameId: 'memory',
        round: 4,
        subtitle: 'Final funny challenge before your keepsake finale! 🃏',
      },
      { kind: 'finale' },
    ];

    const safeStepIdx = Math.min(nonBdayStepIdx, nonBdaySteps.length - 1);
    const currentStep = nonBdaySteps[safeStepIdx];
    const goNextNonBday = () => {
      const nextIdx = Math.min(nonBdayStepIdx + 1, nonBdaySteps.length - 1);
      setNonBdayStepIdx(nextIdx);
      const nextItem = nonBdaySteps[nextIdx];
      if (nextItem?.kind === 'game' && (nextItem.round === 1 || nextItem.round === 3)) {
        setParadeState({
          visible: true,
          caption: `Toy Parade! Starting Funny Game #${nextItem.round} 🧸🎮`,
        });
      }
    };

    const nextStepLabel = (idx: number): string => {
      const next = nonBdaySteps[idx + 1];
      if (!next) return 'Finish';
      if (next.kind === 'chapters') return 'Read Our Story Chapters 📖';
      if (next.kind === 'photos') return `Open ${photos.length} Surprise Photos 📸`;
      if (next.kind === 'finale') return 'Reveal Final Keepsake 💖';
      if (next.kind === 'game') return `Play Funny Game #${next.round}`;
      return 'Continue';
    };

    return (
      <div className="min-h-screen bg-gradient-to-b from-[#FFF5F8] to-[#FAF5FF] dark:from-[#160A11] dark:to-[#130A1A] px-4 py-8 sm:py-10">
        <ToySkipParadeOverlay
          visible={paradeState.visible}
          caption={paradeState.caption}
          onDismiss={() => setParadeState((prev) => ({ ...prev, visible: false }))}
        />
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="font-display font-semibold text-[#BE123C] dark:text-rose-300">
                V3LOVECRAFT
              </span>
              {!needsRitual && (
                <span className="text-[11px] font-mono-num px-2.5 py-0.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-white/80 dark:bg-[#24121D] text-[#715562] dark:text-rose-200">
                  Part {safeStepIdx + 1} / {nonBdaySteps.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!needsRitual && (
                <button
                  type="button"
                  onClick={() => {
                    setScratchOpened(false);
                    setNonBdayStepIdx(0);
                    setActivePhotoIndex(0);
                  }}
                  className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay</span>
                </button>
              )}
              <button
                type="button"
                onClick={onCraftOwn}
                className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#BE123C] text-white text-xs font-medium"
              >
                Craft Your Own Free
              </button>
            </div>
          </div>

          {needsRitual && ritual ? (
            <InteractiveOpeningRitual
              ritual={ritual}
              recipientName={recipientName}
              senderName={sender}
              title={title}
              onComplete={() => {
                setScratchOpened(true);
                setNonBdayStepIdx(0);
              }}
            />
          ) : currentStep.kind === 'message' ? (
            <FramedLetterCard
              frameId={String(p.letterFrame || 'blush-lace')}
              fontId={String(p.letterFont || 'serif')}
              eyebrow={`For ${recipientName} · Crafted with Love`}
              title={title}
              body={body}
              signature={`From ${sender}`}
              footerActions={
                <StepMoveButton
                  variant="lavender-glow"
                  label={nextStepLabel(safeStepIdx)}
                  icon={<Sparkles className="w-4 h-4" aria-hidden="true" />}
                  onClick={goNextNonBday}
                />
              }
            />
          ) : currentStep.kind === 'chapters' ? (
            <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-7 sm:p-10 space-y-6 shadow-lg">
              <p className="text-xs font-medium text-[#9333EA] dark:text-purple-300">
                Our Story Chapters · {chapters.length} Moments
              </p>
              <div className="space-y-4">
                {chapters.map((ch, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border border-rose-100 dark:border-rose-900/70 bg-rose-50/40 dark:bg-rose-950/20 space-y-1"
                  >
                    <div className="text-xs font-mono-num text-[#9333EA] dark:text-purple-300">
                      {ch.date}
                    </div>
                    <h2 className="font-display text-xl font-medium">{ch.title}</h2>
                    <p className="text-sm text-[#5C3A48] dark:text-rose-200/80">{ch.detail}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-center pt-2">
                <StepMoveButton
                  variant="stamp-letter"
                  label={nextStepLabel(safeStepIdx)}
                  onClick={goNextNonBday}
                />
              </div>
            </section>
          ) : currentStep.kind === 'photos' ? (
            <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 sm:p-8 space-y-5 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#9333EA] dark:text-purple-300">
                  Surprise Photos ({Math.min(activePhotoIndex + 1, photos.length)} / {photos.length})
                </span>
                {photos.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {photos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        className={`w-7 h-7 rounded-full text-xs font-mono-num transition-colors ${
                          activePhotoIndex === idx
                            ? 'bg-[#E11D48] text-white'
                            : 'border border-rose-200 dark:border-rose-800 text-[#5C3A48] dark:text-rose-200'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {photos[activePhotoIndex] && (
                <figure className="rounded-2xl overflow-hidden border border-rose-200 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/30 p-3">
                  <img
                    src={photos[activePhotoIndex].dataUrl}
                    alt={photos[activePhotoIndex].caption || 'Surprise memory'}
                    className="w-full max-h-80 object-cover rounded-xl"
                  />
                  {photos[activePhotoIndex].caption && (
                    <figcaption className="text-sm font-medium text-center pt-3 text-[#4B2F3B] dark:text-rose-100">
                      {photos[activePhotoIndex].caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {photos.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {photos.map((ph, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`rounded-xl overflow-hidden border-2 transition-all ${
                        activePhotoIndex === idx
                          ? 'border-[#E11D48] scale-[1.03]'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={ph.dataUrl}
                        alt={ph.caption || `Photo ${idx + 1}`}
                        className="w-full h-14 object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="flex justify-center pt-2">
                <StepMoveButton
                  variant="heart-cushion"
                  label={nextStepLabel(safeStepIdx)}
                  icon={<Camera className="w-4 h-4" aria-hidden="true" />}
                  onClick={goNextNonBday}
                />
              </div>
            </section>
          ) : currentStep.kind === 'game' ? (
            <SingleFunnyGameStage
              gameId={currentStep.gameId}
              roundNumber={currentStep.round}
              recipientName={recipientName}
              senderName={sender}
              subtitle={currentStep.subtitle}
              continueLabel={nextStepLabel(safeStepIdx)}
              onContinue={goNextNonBday}
            />
          ) : (
            <div className="rounded-3xl bg-gradient-to-r from-[#BE123C] via-[#DB2777] to-[#9333EA] text-white p-8 sm:p-10 text-center space-y-5 shadow-xl">
              <p className="text-xs uppercase tracking-wider opacity-85">
                Surprise Complete · For {recipientName}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">{title}</h2>
              <p className="font-display italic text-xl opacity-95">With love, {sender} ❤️</p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const fr = getLetterFrameMeta(String(p.letterFrame || 'blush-lace'));
                    const fn = getLetterFontMeta(String(p.letterFont || 'serif'));
                    renderCardToPngAndDownload({
                      filename: `v3lovecraft-${initialType}.png`,
                      title,
                      recipient: recipientName,
                      sender,
                      body,
                      accentHex: fr.accentHex,
                      bgHex: fr.bgHex,
                      textHex: fr.textHex,
                      fontFamily: fn.canvasFont,
                    });
                  }}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#BE123C] text-xs font-semibold"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Free Image</span>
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
                  <Copy className="w-4 h-4" />
                  <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Look at this special surprise from V3LOVECRAFT: ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-medium"
                >
                  <Share2 className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // FULL 9-STEP BIRTHDAY CELEBRATION FLOW:
  // 1. Password option (locked gate -> Welcome card)
  // 2. Cake candle off animation
  // 3. Quiz game ("Which day did we first talk?" -> A. September 6)
  // 4. Cake cutting
  // 5. Truth / Dare (Truth -> "This was a prank😂", Dare -> upload your favourite photo)
  // 6. Funny game to irritate her -> finishes with "Sorry 🤭"
  // 7. 3 Memorable Photos
  // 8. Birthday Letter (cute frame + font)
  // 9. One 30-Minute Video
  const cakeColors =
    bday?.cakeStyle === 'Custom Cake Design'
      ? {
          sponge: bday.customCakeColor || '#FBCFE8',
          frosting: bday.customFrostingColor || '#FFF1F2',
          drip: '#E11D48',
        }
      : CAKE_THEME_MAP[bday?.cakeStyle || 'Strawberry Princess'] ??
        CAKE_THEME_MAP['Strawberry Princess'];

  const bondLabel =
    bday?.bond === 'Custom Relationship'
      ? bday.customBondLabel || 'Special Someone'
      : bday?.bond || 'Bestie';

  const currentBdayStepNum = BIRTHDAY_STEP_NUM[stage];
  const featuredThreePhotos = (bday?.photos || []).slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FB] to-[#F5F3FF] dark:from-[#180B13] dark:via-[#140911] dark:to-[#160B21] flex flex-col">
      <ToySkipParadeOverlay
        visible={paradeState.visible}
        caption={paradeState.caption}
        onDismiss={() => setParadeState((prev) => ({ ...prev, visible: false }))}
      />
      <header className="sticky top-0 z-30 border-b border-rose-200/70 dark:border-rose-950 bg-white/85 dark:bg-[#190D15]/85 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display font-semibold text-sm sm:text-base text-[#BE123C] dark:text-rose-300 truncate">
              For {recipientName} {bday?.nickname ? `(${bday.nickname})` : ''}
            </span>
            <span className="inline-flex text-[11px] font-mono-num px-2 py-0.5 rounded-lg border border-rose-200 dark:border-rose-800 text-[#715562] dark:text-rose-200 shrink-0">
              Step {currentBdayStepNum} / 9
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {bday?.musicEnabled && (
              <button
                type="button"
                onClick={toggleMusic}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
              >
                {musicPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{musicPlaying ? 'Pause Music' : 'Play Music'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReplayBirthday}
              className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
            <button
              type="button"
              onClick={onCraftOwn}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs font-medium"
            >
              Make Your Own
            </button>
          </div>
        </div>
        {/* Compact 9-Step Progress Strip */}
        <div className="border-t border-rose-100/80 dark:border-rose-950/80 overflow-x-auto">
          <div className="max-w-4xl mx-auto px-4 py-2 flex items-center justify-between gap-1.5 min-w-[600px]">
            {[
              { num: 1, label: 'Password' },
              { num: 2, label: 'Candles' },
              { num: 3, label: 'Quiz' },
              { num: 4, label: 'Cake Cut' },
              { num: 5, label: 'Truth/Dare' },
              { num: 6, label: 'Tease' },
              { num: 7, label: '3 Photos' },
              { num: 8, label: 'Letter' },
              { num: 9, label: '30m Video' },
            ].map((item) => {
              const active = currentBdayStepNum === item.num;
              const done = currentBdayStepNum > item.num;
              return (
                <div
                  key={item.num}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium whitespace-nowrap ${
                    active
                      ? 'bg-[#BE123C] text-white'
                      : done
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'text-[#715562] dark:text-rose-300/65'
                  }`}
                >
                  <span className="font-mono-num">{item.num}.</span>
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl">
          {/* STEP 1 (Unlocked Welcome): Floating Hearts, Balloons & Start */}
          {stage === 'welcome' && (
            <div className="relative overflow-hidden rounded-3xl border border-rose-200 dark:border-rose-900 bg-white/95 dark:bg-[#1D0F18]/95 p-8 sm:p-12 text-center space-y-6 shadow-xl">
              <div className="flex justify-center gap-4" aria-hidden="true">
                {['#E11D48', '#EC4899', '#9333EA'].map((c, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center animate-float-heart"
                    style={{ animationDelay: `${idx * 0.4}s` }}
                  >
                    <div
                      className="w-10 h-12 rounded-[50%_50%_46%_46%]"
                      style={{ backgroundColor: c }}
                    />
                    <div className="w-px h-6 bg-rose-300" />
                  </div>
                ))}
              </div>

              <p className="text-xs font-medium text-[#9333EA] dark:text-purple-300">
                Step 1 of 9 · From your {bondLabel}, {bday?.senderName || 'Someone Who Loves You'}
              </p>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#1F1219] dark:text-white [text-wrap:balance]">
                Happy Birthday, {recipientName}!
              </h1>

              {bday?.nickname && (
                <p className="font-display italic text-xl text-[#BE123C] dark:text-rose-300">
                  Dear {bday.nickname} ❤️
                </p>
              )}

              <p className="text-sm sm:text-base text-[#5C3A48] dark:text-rose-200/80 max-w-md mx-auto">
                {bday?.greeting || 'A 9-step birthday celebration was handcrafted just for you.'}
              </p>

              {countdownText && (
                <div className="inline-block px-5 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 font-mono-num text-sm font-semibold text-[#BE123C] dark:text-rose-200">
                  {countdownText}
                </div>
              )}

              <div className="flex items-end justify-center gap-3 pt-1">
                <PlushBunnyToy size={54} />
                <AnimatedTeddyBear palette="honey" mood="love" size={76} />
                <AnimatedTeddyBear palette="strawberry" mood="cheer" size={72} />
                <RubberDuckToy size={50} />
              </div>

              <div className="flex justify-center">
                <StepMoveButton
                  variant="candy-3d"
                  label="Step 2: Blow Out Birthday Candles 🎂"
                  icon={<Flame className="w-4 h-4" aria-hidden="true" />}
                  onClick={() => {
                    startBirthdayMusic();
                    setStage('candles');
                  }}
                />
              </div>
            </div>
          )}

          {/* STEP 2: Cake Candle Off Animation */}
          {stage === 'candles' && (
            <RealisticCandleStage
              cakeStyle={bday?.cakeStyle || 'Strawberry Princess'}
              cakeColors={cakeColors}
              candlesLit={candlesLit}
              onBlowCandle={blowCandle}
              onBlowAll={blowAllCandles}
            />
          )}

          {/* STEP 3: Choose the Correct Answer Quiz Game ("Which day did we first talk?") */}
          {stage === 'quiz' && (
            <FirstTalkQuizStage
              question={bday?.quizQuestion}
              options={bday?.quizOptions}
              correctIndex={bday?.quizCorrectIndex ?? 0}
              recipientName={recipientName}
              onComplete={() => setStage('cut-cake')}
            />
          )}

          {/* STEP 4: Cake Cutting */}
          {stage === 'cut-cake' && (
            <RealisticCakeCutStage
              cakeStyle={bday?.cakeStyle || 'Birthday'}
              cakeColors={cakeColors}
              cakeSliced={cakeSliced}
              onCompleteSlice={handleCutCake}
            />
          )}

          {/* STEP 5: Truth / Dare Prank */}
          {stage === 'truth-dare' && (
            <TruthOrDareStage
              recipientName={recipientName}
              onDarePhotoUploaded={(dataUrl) => setDareUploadedPhoto(dataUrl)}
              onComplete={() =>
                advanceWithToyParade('irritate-game', 'Skipping to Tease & Sorry Toy Game 😜🐼')
              }
            />
          )}

          {/* STEP 6: Funny Game to Irritate Her -> Ends Saying "Sorry 🤭" */}
          {stage === 'irritate-game' && (
            <IrritateAndSorryStage
              recipientName={recipientName}
              senderName={bday?.senderName || 'Someone Special'}
              onComplete={() => setStage('photos')}
            />
          )}

          {/* STEP 7: 3 Memorable Photos */}
          {stage === 'photos' && (
            <section className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 sm:p-8 space-y-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#9333EA] dark:text-purple-300">
                    Step 7 of 9 · 3 Memorable Photos 📸
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-medium">
                    Our Cherished Memories
                  </h2>
                </div>
                {featuredThreePhotos.length > 0 && (
                  <span className="text-xs font-mono-num text-[#715562] dark:text-rose-300/75">
                    {featuredThreePhotos.length} Memorable{' '}
                    {featuredThreePhotos.length === 1 ? 'Photo' : 'Photos'}
                  </span>
                )}
              </div>

              {featuredThreePhotos.length > 0 ? (
                bday?.galleryAnimation === 'heart-frame' ? (
                  <div className="flex flex-col items-center space-y-3">
                    <img
                      src={featuredThreePhotos[Math.min(activePhotoIndex, featuredThreePhotos.length - 1)].dataUrl}
                      alt={
                        featuredThreePhotos[Math.min(activePhotoIndex, featuredThreePhotos.length - 1)]
                          .caption
                      }
                      className="w-72 h-72 object-cover rounded-full border-4 border-[#E11D48] shadow-md"
                    />
                    <p className="text-sm font-medium">
                      {
                        featuredThreePhotos[Math.min(activePhotoIndex, featuredThreePhotos.length - 1)]
                          .caption
                      }
                    </p>
                    <div className="flex gap-2">
                      {featuredThreePhotos.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`w-8 h-8 rounded-full text-xs font-mono-num ${
                            activePhotoIndex === idx
                              ? 'bg-[#E11D48] text-white'
                              : 'border border-rose-200 dark:border-rose-800'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {featuredThreePhotos.map((ph, idx) => (
                      <figure
                        key={ph.id}
                        className={`rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/30 p-3 transition-transform ${
                          bday?.galleryAnimation === 'polaroid'
                            ? idx % 2 === 0
                              ? '-rotate-1'
                              : 'rotate-1'
                            : ''
                        }`}
                      >
                        <img
                          src={ph.dataUrl}
                          alt={ph.caption}
                          className="w-full h-52 object-cover rounded-xl"
                        />
                        <figcaption className="text-xs text-center pt-2.5 font-medium">
                          {ph.caption || `Memory #${idx + 1}`}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )
              ) : (
                <div className="rounded-2xl border border-dashed border-rose-200 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/30 p-6 text-center space-y-1.5">
                  <p className="font-display text-lg font-medium">
                    3 Memorable Photos Frame 📸
                  </p>
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/80">
                    Upload 3 memorable photos in Birthday Creator Step 4 so they shine right here!
                  </p>
                </div>
              )}

              {dareUploadedPhoto && (
                <div className="pt-3 border-t border-rose-100 dark:border-rose-950 flex flex-col items-center space-y-2">
                  <span className="text-xs font-semibold text-[#BE123C] dark:text-rose-300">
                    + Bonus Photo You Uploaded in Step 5 Dare 💖
                  </span>
                  <img
                    src={dareUploadedPhoto}
                    alt="Uploaded dare favourite photo"
                    className="w-40 h-40 object-cover rounded-2xl border-2 border-[#E11D48] shadow-sm"
                  />
                </div>
              )}

              <div className="flex justify-center pt-2">
                <StepMoveButton
                  variant="stamp-letter"
                  label="Step 8: Open Birthday Letter 💌"
                  icon={<Mail className="w-4 h-4" aria-hidden="true" />}
                  onClick={() => setStage('letter')}
                />
              </div>
            </section>
          )}

          {/* STEP 8: Birthday Letter (with Cute Frame & Font) */}
          {stage === 'letter' && (
            <FramedLetterCard
              frameId={bday?.letterFrame || 'blush-lace'}
              fontId={bday?.letterFont || 'serif'}
              eyebrow={`Step 8 of 9 · Birthday Letter for ${recipientName}`}
              title={bday?.letterTitle || 'Happy Birthday!'}
              body={bday?.letterBody || ''}
              signature={`With love, ${bday?.senderName || 'Always'}`}
              footerActions={
                <StepMoveButton
                  variant="cinema-gold"
                  label="Step 9: Watch 30-Minute Video 🎬"
                  sublabel="Grab popcorn & press play!"
                  icon={<Film className="w-4 h-4" aria-hidden="true" />}
                  onClick={() => setStage('video')}
                />
              }
            />
          )}

          {/* STEP 9: One 30-Minute Video Finale */}
          {stage === 'video' && (
            <SpecialVideoStage
              recipientName={recipientName}
              senderName={bday?.senderName || 'Always'}
              finalMessage={
                bday?.finalSurpriseMessage || 'You are deeply loved today and always! ❤️'
              }
              videoUrl={bday?.videoUrl}
              videoTitle={bday?.videoTitle}
              shareUrl={shareUrl}
              onDownloadKeepsake={() => {
                const fr = getLetterFrameMeta(bday?.letterFrame || 'blush-lace');
                const fn = getLetterFontMeta(bday?.letterFont || 'serif');
                renderCardToPngAndDownload({
                  filename: `v3lovecraft-birthday-${recipientName}.png`,
                  title: bday?.letterTitle || `Happy Birthday ${recipientName}`,
                  recipient: recipientName,
                  sender: bday?.senderName || 'Always',
                  body: bday?.letterBody || '',
                  accentHex: fr.accentHex,
                  bgHex: fr.bgHex,
                  textHex: fr.textHex,
                  fontFamily: fn.canvasFont,
                });
              }}
              onReplay={handleReplayBirthday}
            />
          )}
        </div>
      </main>
    </div>
  );
}
