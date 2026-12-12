import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Copy,
  Film,
  HelpCircle,
  Lock,
  Music,
  Pause,
  Play,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, useEffect, useState } from 'react';
import {
  BirthdayPayload,
  BondType,
  CakeDesign,
  MusicTrack,
  PhotoItem,
} from '../../types/v3';
import { compressImageFile } from '../../utils/canvasExport';
import { v3Audio } from '../../utils/v3audio';
import { REAL_CAKE_IMAGES } from './ArtworkRenderer';
import { FramedLetterCard, LetterStylePickers } from './LetterStyling';
import { StepMoveButton } from './StepMoveButton';

interface BirthdayCreatorViewProps {
  initialPayload?: Partial<BirthdayPayload>;
  editingId?: string;
  musicTracks: MusicTrack[];
  maxPhotos: number;
  authToken: string | null;
  onCreated: (result: { id: string; slug: string; title: string; recipientName: string }) => void;
  onOpenSurpriseSlug: (slug: string) => void;
  onPreviewLocal: (payload: BirthdayPayload, previewPasscode?: string) => void;
}

const CAKES: Array<{ name: CakeDesign; palette: string; desc: string }> = [
  { name: 'Strawberry Princess', palette: 'bg-pink-200 border-pink-400', desc: 'Pastel cream, berries & satin bows' },
  { name: 'Chocolate Cake', palette: 'bg-amber-900 border-amber-700 text-white', desc: 'Rich dark ganache & gold sprinkles' },
  { name: 'Red Velvet', palette: 'bg-rose-800 border-rose-500 text-white', desc: 'Crimson sponge & ivory frosting' },
  { name: 'Birthday Special', palette: 'bg-purple-200 border-purple-400', desc: 'Confetti buttercream & rainbow candles' },
  { name: 'Custom Cake Design', palette: 'bg-gradient-to-r from-pink-200 to-purple-200 border-rose-400', desc: 'Choose your own cake & frosting colors' },
];

const BONDS: BondType[] = [
  'Best Friend',
  'Bestie',
  'Brother',
  'Sister',
  'Lover',
  'Mother',
  'Father',
  'Forever Friend',
  'Custom Relationship',
];

const EMOJI_PICKER = ['❤️', '🎂', '✨', '🌸', '🥂', '💖', '🎁', '🫶'];

export function BirthdayCreatorView({
  initialPayload,
  editingId,
  musicTracks,
  maxPhotos,
  authToken,
  onCreated,
  onOpenSurpriseSlug,
  onPreviewLocal,
}: BirthdayCreatorViewProps) {
  const [step, setStep] = useState(1);
  const [payload, setPayload] = useState<BirthdayPayload>(() => ({
    cakeStyle: initialPayload?.cakeStyle ?? 'Strawberry Princess',
    customCakeColor: initialPayload?.customCakeColor ?? '#FBCFE8',
    customFrostingColor: initialPayload?.customFrostingColor ?? '#FFF1F2',
    bond: initialPayload?.bond ?? 'Bestie',
    customBondLabel: initialPayload?.customBondLabel ?? '',
    recipientName: initialPayload?.recipientName ?? 'Ananya',
    nickname: initialPayload?.nickname ?? 'Sunshine',
    greeting: initialPayload?.greeting ?? 'Wishing the brightest soul the happiest birthday!',
    senderName: initialPayload?.senderName ?? 'Aarav',
    timerEnabled: initialPayload?.timerEnabled ?? true,
    birthdayDateTime:
      initialPayload?.birthdayDateTime ??
      new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 16),
    passcodeEnabled: initialPayload?.passcodeEnabled ?? true,
    letterTitle: initialPayload?.letterTitle ?? 'A Birthday Letter Just for You',
    letterBody:
      initialPayload?.letterBody ??
      'Happy Birthday! Thank you for filling every ordinary day with warmth, laughter, and unforgettable memories.\n\nMake the biggest wish when you blow out your candles today.',
    letterFont: initialPayload?.letterFont ?? 'serif',
    letterFrame: initialPayload?.letterFrame ?? 'blush-lace',
    quizQuestion: initialPayload?.quizQuestion ?? 'Which day did we first talk?',
    quizOptions: initialPayload?.quizOptions ?? ['September 6', 'September 8', 'September 9'],
    quizCorrectIndex: initialPayload?.quizCorrectIndex ?? 0,
    videoUrl: initialPayload?.videoUrl ?? '',
    videoTitle: initialPayload?.videoTitle ?? 'Our Special 30-Minute Surprise Video',
    musicEnabled: initialPayload?.musicEnabled ?? true,
    musicTrackId: initialPayload?.musicTrackId ?? (musicTracks[0]?.id || 'trk-birthday-chimes'),
    customAudioDataUrl: initialPayload?.customAudioDataUrl,
    customAudioName: initialPayload?.customAudioName,
    photos: initialPayload?.photos ?? [],
    galleryAnimation: initialPayload?.galleryAnimation ?? 'polaroid',
    finalSurpriseMessage:
      initialPayload?.finalSurpriseMessage ?? 'You are deeply loved today and always! ❤️',
  }));

  const [passcode, setPasscode] = useState('0609');
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoUploadPct, setVideoUploadPct] = useState(0);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [generatedSlug, setGeneratedSlug] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Live countdown tick
  const [countdownText, setCountdownText] = useState('');
  useEffect(() => {
    const update = () => {
      if (!payload.timerEnabled || !payload.birthdayDateTime) {
        setCountdownText('');
        return;
      }
      const diff = new Date(payload.birthdayDateTime).getTime() - Date.now();
      if (diff <= 0) {
        setCountdownText('It is Celebration Day!');
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdownText(`${d}d · ${String(h).padStart(2, '0')}h · ${String(m).padStart(2, '0')}m · ${String(s).padStart(2, '0')}s`);
    };
    update();
    const t = window.setInterval(update, 1000);
    return () => window.clearInterval(t);
  }, [payload.timerEnabled, payload.birthdayDateTime]);

  useEffect(() => {
    return () => v3Audio.stop();
  }, []);

  const update = <K extends keyof BirthdayPayload>(key: K, val: BirthdayPayload[K]) => {
    setPayload((prev) => ({ ...prev, [key]: val }));
  };

  const handleToggleMusicPreview = () => {
    if (isPlayingPreview) {
      v3Audio.stop();
      setIsPlayingPreview(false);
      return;
    }
    const track = musicTracks.find((t) => t.id === payload.musicTrackId) ?? musicTracks[0];
    if (track || payload.customAudioDataUrl) {
      v3Audio.setMuted(false);
      v3Audio.playTrack(track, payload.customAudioDataUrl);
      setIsPlayingPreview(true);
    }
  };

  const handleAudioUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      setError('Personal audio file must be under 3.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        update('customAudioDataUrl', reader.result);
        update('customAudioName', file.name);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remainingSlots = Math.max(0, maxPhotos - payload.photos.length);
    const toProcess = files.slice(0, remainingSlots);
    try {
      const compressed = await Promise.all(
        toProcess.map(async (file, idx) => ({
          id: `ph-${Date.now()}-${idx}`,
          dataUrl: await compressImageFile(file, 720),
          caption: file.name.replace(/\.[^/.]+$/, ''),
        }))
      );
      update('photos', [...payload.photos, ...compressed]);
      setError('');
    } catch {
      setError('Could not process one of the selected photos.');
    }
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= payload.photos.length) return;
    const copy = [...payload.photos];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    update('photos', copy);
  };

  const handleVideoFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const ext = (file.name.split('.').pop() || 'mp4').toLowerCase();
    setVideoUploading(true);
    setVideoUploadPct(0);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload-video');
    xhr.setRequestHeader('x-file-ext', ext);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setVideoUploadPct(Math.round((ev.loaded / ev.total) * 100));
      }
    };
    xhr.onload = () => {
      setVideoUploading(false);
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.url) {
          update('videoUrl', data.url);
          if (!payload.videoTitle) {
            update('videoTitle', file.name.replace(/\.[^/.]+$/, ''));
          }
        } else {
          setError(data.error || 'Video upload failed.');
        }
      } catch {
        setError('Could not process uploaded video response.');
      }
    };
    xhr.onerror = () => {
      setVideoUploading(false);
      setError('Network error while uploading video.');
    };
    xhr.send(file);
  };

  const handleGenerate = async () => {
    setError('');
    if (!payload.recipientName.trim()) {
      setError('Please enter the recipient’s name.');
      setStep(1);
      return;
    }
    if (payload.passcodeEnabled && passcode.trim().length < 2) {
      setError('Please enter a secret password (at least 2 characters) in Step 1 or disable Password Lock.');
      setStep(1);
      return;
    }

    setSaving(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const res = await fetch('/api/creations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          id: editingId,
          type: 'birthday',
          title: `${payload.recipientName}'s Birthday Surprise`,
          recipientName: payload.recipientName,
          payload,
          passcode: payload.passcodeEnabled ? passcode.trim() : '',
          photoCount: payload.photos.length,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save surprise.');
        return;
      }
      setGeneratedSlug(data.slug);
      onCreated({
        id: data.id,
        slug: data.slug,
        title: `${payload.recipientName}'s Birthday Surprise`,
        recipientName: payload.recipientName,
      });
      setStep(5);
    } catch {
      setError('Network error while saving your birthday surprise.');
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = generatedSlug
    ? `${window.location.origin}/?surprise=${generatedSlug}`
    : '';

  const copyShareUrl = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#BE123C] dark:text-rose-300">
            100% Free Birthday Website Builder
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1219] dark:text-white mt-1">
            Personalize Birthday Surprise
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onPreviewLocal(payload, payload.passcodeEnabled ? passcode.trim() : undefined)}
          className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1D0F18] text-xs font-medium self-start sm:self-auto"
        >
          Live Preview 9 Steps
        </button>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-1.5 bg-white dark:bg-[#1D0F18] p-1.5 rounded-2xl border border-rose-200/80 dark:border-rose-900/60">
        {[
          { num: 1, label: 'Password & Name' },
          { num: 2, label: 'Cake & Timer' },
          { num: 3, label: 'Letter, Quiz & Music' },
          { num: 4, label: 'Photos & 30m Video' },
          { num: 5, label: 'Share Link' },
        ].map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => (s.num < 5 || generatedSlug ? setStep(s.num) : undefined)}
            className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-medium transition-colors truncate ${
              step === s.num
                ? 'bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white'
                : 'text-[#5C3A48] dark:text-rose-200/75 hover:bg-rose-50 dark:hover:bg-rose-950/50'
            }`}
          >
            <span className="font-mono-num mr-1">{s.num}.</span>
            <span className="hidden sm:inline">{s.label}</span>
          </button>
        ))}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800 text-xs text-[#9F1239] dark:text-rose-200">
          {error}
        </div>
      )}

      {/* Step Content */}
      <div className="rounded-3xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-[#1D0F18] p-6 sm:p-8 space-y-6 shadow-xs">
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-medium">1. Choose Bond &amp; Recipient</h2>
              <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                Select your relationship and add cute nicknames for the greeting screen.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium">Bond Selection</p>
              <div className="flex flex-wrap gap-2">
                {BONDS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => update('bond', b)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      payload.bond === b
                        ? 'bg-[#BE123C] text-white border-[#BE123C]'
                        : 'border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/60'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              {payload.bond === 'Custom Relationship' && (
                <input
                  type="text"
                  value={payload.customBondLabel}
                  onChange={(e) => update('customBondLabel', e.target.value)}
                  placeholder="Enter custom bond (e.g., Soulmate, Twin)"
                  className="mt-2 w-full sm:w-80 min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Friend / Recipient Name</label>
                <input
                  type="text"
                  value={payload.recipientName}
                  onChange={(e) => update('recipientName', e.target.value)}
                  placeholder="Ananya"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Cute Nickname</label>
                <input
                  type="text"
                  value={payload.nickname}
                  onChange={(e) => update('nickname', e.target.value)}
                  placeholder="Sunshine / Pookie"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Your Name (From)</label>
                <input
                  type="text"
                  value={payload.senderName}
                  onChange={(e) => update('senderName', e.target.value)}
                  placeholder="Aarav"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Personalised Welcome Greeting</label>
                <input
                  type="text"
                  value={payload.greeting}
                  onChange={(e) => update('greeting', e.target.value)}
                  placeholder="Happy Birthday to my favorite person!"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
            </div>

            {/* Step 1 Password Option */}
            <div className="pt-4 border-t border-rose-100 dark:border-rose-950 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-[#9333EA]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">Step 1: Password Option 🔐</p>
                    <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                      Ask for a secret password as the very first step before starting the surprise.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => update('passcodeEnabled', !payload.passcodeEnabled)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-medium ${
                    payload.passcodeEnabled
                      ? 'bg-[#9333EA] text-white'
                      : 'border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {payload.passcodeEnabled ? 'Password On' : 'No Password'}
                </button>
              </div>
              {payload.passcodeEnabled && (
                <input
                  type="text"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter secret password (e.g., 0609 or sunshine)"
                  className="w-full sm:w-80 min-h-[42px] px-3.5 py-2 rounded-xl border border-purple-300 dark:border-purple-800 bg-transparent text-sm"
                />
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-medium">2. Cake Selection &amp; Birthday Timer</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CAKES.map((cake) => {
                const selected = payload.cakeStyle === cake.name;
                const realImg = REAL_CAKE_IMAGES[cake.name];
                return (
                  <button
                    key={cake.name}
                    type="button"
                    onClick={() => update('cakeStyle', cake.name)}
                    className={`group text-left rounded-2xl border overflow-hidden transition-all ${
                      selected
                        ? 'border-[#E11D48] bg-rose-50/70 dark:bg-rose-950/60 ring-2 ring-[#E11D48]/35 shadow-md'
                        : 'border-rose-200 dark:border-rose-900 hover:border-rose-400 bg-white dark:bg-[#1D0F18]'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-rose-50 dark:bg-rose-950/40 relative">
                      {realImg ? (
                        <img
                          src={realImg}
                          alt={cake.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-4 bg-gradient-to-br from-rose-50 via-pink-50 to-purple-100 dark:from-[#26111D] dark:to-[#1E102C]">
                          <svg viewBox="0 0 180 120" className="w-36 h-24 drop-shadow-md" aria-hidden="true">
                            <rect x="44" y="20" width="92" height="32" rx="8" fill={payload.customCakeColor} stroke="#E11D48" strokeWidth="1.5" />
                            <path
                              d="M44 28 C44 20 50 18 58 18 L122 18 C130 18 136 20 136 28 L136 33 C128 33 124 41 116 41 C108 41 105 32 97 32 C89 32 85 42 77 42 C69 42 66 32 58 32 C51 32 48 33 44 33 Z"
                              fill={payload.customFrostingColor}
                            />
                            <rect x="26" y="52" width="128" height="40" rx="10" fill={payload.customCakeColor} stroke="#E11D48" strokeWidth="1.5" />
                            <path
                              d="M26 60 C26 52 34 50 44 50 L136 50 C146 50 154 52 154 60 L154 66 C144 66 139 76 128 76 C117 76 114 65 103 65 C92 65 89 77 78 77 C67 77 63 65 52 65 C41 65 36 66 26 66 Z"
                              fill={payload.customFrostingColor}
                            />
                            <rect x="18" y="92" width="144" height="8" rx="4" fill="#FBCFE8" />
                          </svg>
                        </div>
                      )}
                      {selected && (
                        <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#E11D48] text-white flex items-center justify-center shadow">
                          <Check className="w-4 h-4" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="text-sm font-semibold">{cake.name}</div>
                      <div className="text-xs text-[#5C3A48] dark:text-rose-200/75 mt-0.5">
                        {cake.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {payload.cakeStyle === 'Custom Cake Design' && (
              <div className="flex flex-wrap items-center gap-6 p-4 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/30">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <span>Cake Base Color</span>
                  <input
                    type="color"
                    value={payload.customCakeColor}
                    onChange={(e) => update('customCakeColor', e.target.value)}
                    className="w-9 h-9 rounded cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <span>Frosting Color</span>
                  <input
                    type="color"
                    value={payload.customFrostingColor}
                    onChange={(e) => update('customFrostingColor', e.target.value)}
                    className="w-9 h-9 rounded cursor-pointer"
                  />
                </label>
              </div>
            )}

            <div className="pt-4 border-t border-rose-100 dark:border-rose-950 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Live Birthday Countdown Timer</p>
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                    Display a real-time countdown on the recipient’s welcome screen.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => update('timerEnabled', !payload.timerEnabled)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                    payload.timerEnabled
                      ? 'bg-[#BE123C] text-white'
                      : 'border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {payload.timerEnabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              {payload.timerEnabled && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <input
                    type="datetime-local"
                    value={payload.birthdayDateTime}
                    onChange={(e) => update('birthdayDateTime', e.target.value)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                  />
                  {countdownText && (
                    <div className="px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-xs font-mono-num text-[#6B21A8] dark:text-purple-200">
                      Preview: {countdownText}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-medium">3. Personal Letter &amp; Free Music</h2>

            <div className="space-y-5">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Letter Title</label>
                <input
                  type="text"
                  value={payload.letterTitle}
                  onChange={(e) => update('letterTitle', e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>

              <LetterStylePickers
                fontId={payload.letterFont}
                frameId={payload.letterFrame ?? 'blush-lace'}
                onChangeFont={(font) => update('letterFont', font)}
                onChangeFrame={(frame) => update('letterFrame', frame)}
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#5C3A48] dark:text-rose-200/75 mr-1">Add Emoji:</span>
                {EMOJI_PICKER.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => update('letterBody', `${payload.letterBody} ${em}`)}
                    className="w-9 h-9 rounded-lg border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-base"
                  >
                    {em}
                  </button>
                ))}
              </div>

              <textarea
                rows={5}
                value={payload.letterBody}
                onChange={(e) => update('letterBody', e.target.value)}
                placeholder="Write your birthday letter..."
                className="w-full p-3.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm leading-relaxed"
              />

              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-[#715562] dark:text-rose-300/80">
                  Live Framed Letter Preview
                </p>
                <FramedLetterCard
                  compact
                  frameId={payload.letterFrame ?? 'blush-lace'}
                  fontId={payload.letterFont}
                  eyebrow={`Birthday Letter · For ${payload.recipientName || 'You'}`}
                  title={payload.letterTitle || 'Happy Birthday!'}
                  body={payload.letterBody}
                  signature={`With love, ${payload.senderName || 'Always'}`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium">Final Surprise Message</label>
                <input
                  type="text"
                  value={payload.finalSurpriseMessage}
                  onChange={(e) => update('finalSurpriseMessage', e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>

              {/* Step 3 Quiz Question Editor */}
              <div className="pt-4 border-t border-rose-100 dark:border-rose-950 space-y-3">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#9333EA]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">Step 3: Choose the Correct Answer Quiz Game 🎯</p>
                    <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                      Pre-set with &ldquo;Which day did we first talk?&rdquo; and Option A (September 6) as the right answer.
                    </p>
                  </div>
                </div>
                <input
                  type="text"
                  value={payload.quizQuestion ?? 'Which day did we first talk?'}
                  onChange={(e) => update('quizQuestion', e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['A', 'B', 'C'] as const).map((ltr, idx) => {
                    const opts = payload.quizOptions ?? ['September 6', 'September 8', 'September 9'];
                    const isCorrect = (payload.quizCorrectIndex ?? 0) === idx;
                    return (
                      <div key={ltr} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold">Option {ltr}</span>
                          <button
                            type="button"
                            onClick={() => update('quizCorrectIndex', idx)}
                            className={`px-2 py-0.5 rounded-md font-medium ${
                              isCorrect
                                ? 'bg-emerald-600 text-white'
                                : 'border border-rose-200 dark:border-rose-800 text-[#715562] dark:text-rose-300'
                            }`}
                          >
                            {isCorrect ? 'Right Answer ✓' : 'Set Right'}
                          </button>
                        </div>
                        <input
                          type="text"
                          value={opts[idx] ?? ''}
                          onChange={(e) => {
                            const next = [...opts];
                            next[idx] = e.target.value;
                            update('quizOptions', next);
                          }}
                          className="w-full min-h-[38px] px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-rose-100 dark:border-rose-950 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Background Music (100% Free)</p>
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                    Select a built-in romantic melody or upload your own audio track.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => update('musicEnabled', !payload.musicEnabled)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-medium ${
                    payload.musicEnabled
                      ? 'bg-[#9333EA] text-white'
                      : 'border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {payload.musicEnabled ? 'Music On' : 'Muted'}
                </button>
              </div>

              {payload.musicEnabled && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {musicTracks.map((trk) => {
                      const active = !payload.customAudioDataUrl && payload.musicTrackId === trk.id;
                      return (
                        <button
                          key={trk.id}
                          type="button"
                          onClick={() => {
                            update('customAudioDataUrl', undefined);
                            update('customAudioName', undefined);
                            update('musicTrackId', trk.id);
                          }}
                          className={`text-left p-3 rounded-xl border flex items-center justify-between gap-2 ${
                            active
                              ? 'border-[#9333EA] bg-purple-50/70 dark:bg-purple-950/50'
                              : 'border-rose-200 dark:border-rose-900'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{trk.title}</div>
                            <div className="text-[11px] text-[#5C3A48] dark:text-rose-200/75">
                              {trk.mood} · Free Track
                            </div>
                          </div>
                          <Music className="w-4 h-4 text-[#9333EA] shrink-0" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleToggleMusicPreview}
                      className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/60 dark:bg-purple-950/40 text-xs font-medium"
                    >
                      {isPlayingPreview ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isPlayingPreview ? 'Pause Preview' : 'Preview Selected Music'}</span>
                    </button>

                    <label className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-medium cursor-pointer">
                      <Upload className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {payload.customAudioName
                          ? `Uploaded: ${payload.customAudioName}`
                          : 'Upload Personal MP3/Audio'}
                      </span>
                      <input type="file" accept="audio/*" onChange={handleAudioUpload} className="sr-only" />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-medium">4. 3 Memorable Photos &amp; 30-Minute Video</h2>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                  Upload your <strong>3 memorable photos</strong> (up to {maxPhotos} allowed) for Step 7—100% free.
                </p>
                {payload.photos.length < maxPhotos && (
                  <label className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-[#BE123C] dark:text-rose-200 cursor-pointer">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>Upload Photos ({payload.photos.length}/{maxPhotos})</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">Gallery Animation:</span>
                {[
                  { id: 'polaroid', label: 'Polaroid Stack' },
                  { id: 'fade', label: 'Gentle Fade' },
                  { id: 'heart-frame', label: 'Heart Frame' },
                ].map((anim) => (
                  <button
                    key={anim.id}
                    type="button"
                    onClick={() => update('galleryAnimation', anim.id as BirthdayPayload['galleryAnimation'])}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                      payload.galleryAnimation === anim.id
                        ? 'bg-[#BE123C] text-white border-[#BE123C]'
                        : 'border-rose-200 dark:border-rose-900'
                    }`}
                  >
                    {anim.label}
                  </button>
                ))}
              </div>

              {payload.photos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {payload.photos.map((ph: PhotoItem, idx: number) => (
                    <div
                      key={ph.id}
                      className="flex items-center gap-3 p-2.5 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/30 dark:bg-rose-950/20"
                    >
                      <img
                        src={ph.dataUrl}
                        alt={ph.caption || 'Uploaded photo'}
                        className="w-16 h-16 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <input
                          type="text"
                          value={ph.caption}
                          onChange={(e) => {
                            const next = payload.photos.map((p, i) =>
                              i === idx ? { ...p, caption: e.target.value } : p
                            );
                            update('photos', next);
                          }}
                          placeholder="Add photo caption..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] text-xs"
                        />
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => movePhoto(idx, -1)}
                            aria-label="Move photo up"
                            className="p-1.5 rounded border border-rose-200 dark:border-rose-900"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => movePhoto(idx, 1)}
                            aria-label="Move photo down"
                            className="p-1.5 rounded border border-rose-200 dark:border-rose-900"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              update(
                                'photos',
                                payload.photos.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove photo"
                            className="p-1.5 rounded border border-rose-200 dark:border-rose-900 text-[#BE123C] ml-auto"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Step 9: 30-Minute Video Upload or Link */}
            <div className="pt-4 border-t border-rose-100 dark:border-rose-950 space-y-3">
              <div className="flex items-center gap-2.5">
                <Film className="w-4 h-4 text-[#BE123C]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Step 9: One 30-Minute Surprise Video 🎬</p>
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
                    Upload a full MP4/MOV/WebM video file (up to 600 MB) OR paste a YouTube / Google Drive link.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium">Video Title</label>
                  <input
                    type="text"
                    value={payload.videoTitle ?? ''}
                    onChange={(e) => update('videoTitle', e.target.value)}
                    placeholder="Our Special 30-Minute Surprise Video"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium">Video URL (YouTube, Drive, or MP4)</label>
                  <input
                    type="url"
                    value={payload.videoUrl ?? ''}
                    onChange={(e) => update('videoUrl', e.target.value)}
                    placeholder="https://youtube.com/... or upload file below"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-[#BE123C] dark:text-rose-200 cursor-pointer">
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {videoUploading
                      ? `Uploading Video (${videoUploadPct}%)...`
                      : payload.videoUrl?.startsWith('/api/videos/')
                        ? 'Replace Uploaded Video File'
                        : 'Upload 30-Minute Video File'}
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/*"
                    onChange={handleVideoFileUpload}
                    disabled={videoUploading}
                    className="sr-only"
                  />
                </label>
                {payload.videoUrl && (
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    ✓ Video attached and ready for Step 9!
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {step === 5 && generatedSlug && (
          <div className="text-center space-y-6 py-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#BE123C] to-[#9333EA] text-white flex items-center justify-center">
              <Check className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl font-semibold">
                Birthday Surprise Link Ready!
              </h2>
              <p className="text-sm text-[#5C3A48] dark:text-rose-200/80 max-w-md mx-auto">
                Share this unique private link with {payload.recipientName}. No app download required.
              </p>
            </div>

            <div className="max-w-lg mx-auto p-3 rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/40 flex items-center justify-between gap-3">
              <span className="font-mono-num text-xs truncate">{shareUrl}</span>
              <button
                type="button"
                onClick={() => void copyShareUrl()}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#BE123C] text-white text-xs font-medium shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenSurpriseSlug(generatedSlug)}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
              >
                Open Birthday Experience
              </button>
              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    void navigator.share({
                      title: `${payload.recipientName}'s Birthday Surprise`,
                      text: `I crafted a V3LOVECRAFT birthday surprise for you!`,
                      url: shareUrl,
                    }).catch(() => {
                      // ignore user cancel
                    });
                  }}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24121D] text-sm font-medium"
                >
                  <Share2 className="w-4 h-4 text-[#BE123C]" aria-hidden="true" />
                  <span>Share (iOS / Android)</span>
                </button>
              )}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `I made a special birthday surprise for you on V3LOVECRAFT! Open it here: ${shareUrl}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24121D] text-sm font-medium"
              >
                <Share2 className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
                <span>Share via WhatsApp</span>
              </a>
            </div>
          </div>
        )}

        {/* Footer Step Controls */}
        {step < 5 && (
          <div className="pt-6 border-t border-rose-100 dark:border-rose-950 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border-2 border-rose-200 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-100/70 disabled:opacity-40 text-sm font-semibold text-[#5C3A48] dark:text-rose-200 transition-all"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            {step < 4 ? (
              <StepMoveButton
                variant="lavender-glow"
                label={`Next Step (${step + 1}/4)`}
                onClick={() => setStep((s) => Math.min(4, s + 1))}
              />
            ) : (
              <StepMoveButton
                variant="wax-ribbon"
                disabled={saving}
                label={saving ? 'Creating Link...' : 'Create Birthday Website Free'}
                sublabel="Generates your 9-step private link"
                onClick={() => void handleGenerate()}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
