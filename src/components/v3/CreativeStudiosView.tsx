import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Heart,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { LetterFontId, LetterFrameId, PhotoItem, ToolType } from '../../types/v3';
import {
  compressImageFile,
  downloadCanvasAsPng,
  renderCardToPngAndDownload,
} from '../../utils/canvasExport';
import { v3Audio } from '../../utils/v3audio';
import { OPENING_RITUAL_OPTIONS, OpeningRitual } from './InteractiveRituals';
import {
  FramedLetterCard,
  LetterStylePickers,
  getLetterFontMeta,
  getLetterFrameMeta,
} from './LetterStyling';

interface CreativeStudiosViewProps {
  tool: Exclude<ToolType, 'birthday'>;
  authToken: string | null;
  initialData?: Record<string, unknown>;
  onCreated: (res: { id: string; slug: string; title: string; recipientName: string }) => void;
  onOpenSlug: (slug: string) => void;
}

const LETTER_TEMPLATES = [
  {
    name: 'Midnight Confession',
    bgHex: '#FFF1F2',
    accentHex: '#BE123C',
    body: 'Even in the busiest rooms, my mind always drifts back to the quiet way you make everything feel like home.\n\nThank you for loving me with so much patience and laughter.',
  },
  {
    name: 'Soft Lavender Promise',
    bgHex: '#F5F3FF',
    accentHex: '#7E22CE',
    body: 'No matter how fast the seasons move, I promise to always choose kindness, gentle listening, and small Sunday mornings with you.',
  },
  {
    name: 'Morning Sunshine Note',
    bgHex: '#FFF9FB',
    accentHex: '#DB2777',
    body: 'I wrote this just to remind you while you drink your morning coffee: you are deeply appreciated, endlessly admired, and loved more than words fit on paper.',
  },
];

const SURPRISE_PROMPTS = [
  'Pack a small weekend bag—our secret getaway starts Friday at 5 PM! 🚗❤️',
  'Look under your favorite pillow tonight—I left a handwritten note waiting for you. 💌',
  '100 reasons I adore you, starting with the way your eyes light up when you laugh. ✨',
  'Dinner at our favorite cozy spot tonight at 7:30—dress comfy and bring your smile! 🍷',
  '5 Favorite Moments Surprise Box: Tap through all 5 memories I saved just for you! 📸🎁',
];

export function CreativeStudiosView({
  tool,
  authToken,
  initialData,
  onCreated,
  onOpenSlug,
}: CreativeStudiosViewProps) {
  const [recipientName, setRecipientName] = useState(
    String(initialData?.recipientName || 'Ananya')
  );
  const [senderName, setSenderName] = useState(
    String(initialData?.senderName || 'Aarav')
  );
  const [title, setTitle] = useState(
    String(initialData?.title || 'Crafted With All My Love')
  );
  const [message, setMessage] = useState(
    String(initialData?.message || LETTER_TEMPLATES[0].body)
  );
  const [themeIndex, setThemeIndex] = useState(0);
  const [letterFont, setLetterFont] = useState<LetterFontId>(
    (initialData?.letterFont as LetterFontId) || 'script'
  );
  const [letterFrame, setLetterFrame] = useState<LetterFrameId>(
    (initialData?.letterFrame as LetterFrameId) || 'blush-lace'
  );
  const [openingRitual, setOpeningRitual] = useState<OpeningRitual>(
    tool === 'surprise' ? 'gift-box' : 'wax-seal'
  );

  // Heart Animation Maker state
  const animCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heartColor, setHeartColor] = useState('#E11D48');
  const [heartEffect, setHeartEffect] = useState<'rise' | 'pulse' | 'spiral'>('rise');
  const [heartSize, setHeartSize] = useState(22);

  // Love Story Maker state
  const [partnerOne, setPartnerOne] = useState('Aarav');
  const [partnerTwo, setPartnerTwo] = useState('Ananya');
  const [chapters, setChapters] = useState([
    { date: 'Feb 14, 2024', title: 'First Coffee Together', detail: 'Two hours flew by like ten minutes.' },
    { date: 'Aug 09, 2024', title: 'Rainy Evening Walk', detail: 'Sharing one umbrella and laughing the whole way.' },
    { date: 'Today', title: 'Our Favorite Chapter', detail: 'Still choosing each other every single day.' },
  ]);

  // Memory Collage & Card Photo state
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [collageLayout, setCollageLayout] = useState<'grid' | 'polaroid'>('polaroid');

  // Share state
  const [saving, setSaving] = useState(false);
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Live HTML5 Canvas Heart Animation Loop
  useEffect(() => {
    if (tool !== 'animation') return;
    const canvas = animCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const particles = Array.from({ length: 28 }).map((_, i) => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      speed: 0.7 + Math.random() * 1.4,
      angle: (i / 28) * Math.PI * 2,
      scale: 0.6 + Math.random() * 0.7,
    }));

    const drawHeart = (x: number, y: number, size: number, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = heartColor;
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.6, s * 0.6, 0, s * 1.6);
      ctx.bezierCurveTo(s * 1.6, s * 0.6, s, -s * 0.4, 0, s * 0.4);
      ctx.fill();
      ctx.restore();
    };

    let tick = 0;
    const render = () => {
      tick += 0.03;
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#1D0B16');
      grad.addColorStop(1, '#241030');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, idx) => {
        if (heartEffect === 'rise') {
          p.y -= p.speed;
          p.x += Math.sin(tick + idx) * 0.5;
          if (p.y < -30) p.y = canvas.height + 20;
          drawHeart(p.x, p.y, heartSize * p.scale, 0.8);
        } else if (heartEffect === 'pulse') {
          const pulse = 1 + Math.sin(tick * 2) * 0.16;
          drawHeart(canvas.width / 2, canvas.height / 2 - 20, heartSize * 3.5 * pulse, 0.9);
          drawHeart(p.x, p.y, heartSize * 0.65, 0.45);
        } else {
          p.angle += 0.02;
          const r = 45 + (idx % 6) * 24;
          const sx = canvas.width / 2 + Math.cos(p.angle) * r;
          const sy = canvas.height / 2 + Math.sin(p.angle) * r * 0.75;
          drawHeart(sx, sy, heartSize * p.scale, 0.85);
        }
      });

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = 'italic 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`For ${recipientName || 'My Love'}`, canvas.width / 2, canvas.height - 26);

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [tool, heartColor, heartEffect, heartSize, recipientName]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 5 - photos.length);
    const loaded = await Promise.all(
      files.map(async (f, i) => ({
        id: `m-${Date.now()}-${i}`,
        dataUrl: await compressImageFile(f, 640),
        caption: f.name.replace(/\.[^/.]+$/, ''),
      }))
    );
    setPhotos((prev) => [...prev, ...loaded]);
  };

  const moveStudioPhoto = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= photos.length) return;
    setPhotos((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleDownloadCollage = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFF5F8';
    ctx.fillRect(0, 0, 1200, 1200);
    ctx.fillStyle = '#BE123C';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title || 'Our Memories', 600, 95);

    const imgs = await Promise.all(
      photos.slice(0, 4).map(
        (ph) =>
          new Promise<HTMLImageElement>((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.src = ph.dataUrl;
          })
      )
    );

    const coords = [
      [110, 160],
      [630, 160],
      [110, 640],
      [630, 640],
    ];
    imgs.forEach((img, idx) => {
      const [x, y] = coords[idx];
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x - 12, y - 12, 464, 420);
      ctx.drawImage(img, x, y, 440, 340);
      ctx.fillStyle = '#5C3A48';
      ctx.font = '24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(photos[idx]?.caption || '', x + 220, y + 382);
    });

    ctx.fillStyle = '#9333EA';
    ctx.font = '22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('V3LOVECRAFT — Crafted with Love, Made for Memories', 600, 1145);
    downloadCanvasAsPng(canvas, 'v3lovecraft-memory-collage.png');
  };

  const handleSaveShareable = async () => {
    setSaving(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) headers.Authorization = `Bearer ${authToken}`;

      const payload =
        tool === 'story'
          ? { title, recipientName: partnerTwo, senderName: partnerOne, chapters, message, openingRitual, letterFont, letterFrame }
          : tool === 'memory'
            ? { title, recipientName, senderName, photos: photos.slice(0, 5), message, openingRitual, letterFont, letterFrame }
            : tool === 'animation'
              ? { title, recipientName, senderName, heartColor, heartEffect, heartSize, message, openingRitual }
              : { title, recipientName, senderName, message, photos: photos.slice(0, 5), openingRitual, letterFont, letterFrame };

      const res = await fetch('/api/creations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type: tool,
          title,
          recipientName: tool === 'story' ? `${partnerOne} & ${partnerTwo}` : recipientName,
          payload,
          photoCount: photos.length,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSavedSlug(data.slug);
        v3Audio.playCelebration();
        onCreated({
          id: data.id,
          slug: data.slug,
          title,
          recipientName: tool === 'story' ? `${partnerOne} & ${partnerTwo}` : recipientName,
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = savedSlug ? `${window.location.origin}/?surprise=${savedSlug}` : '';
  const activeFrame = getLetterFrameMeta(letterFrame);
  const activeFont = getLetterFontMeta(letterFont);

  const headings: Record<Exclude<ToolType, 'birthday'>, string> = {
    letter: 'Love Letter Creator ❤️',
    card: 'Love Card Creator 💌',
    animation: 'Heart Animation Maker 💖',
    story: 'Love Story Maker 🌹',
    memory: 'Memory Collage Creator 📸',
    surprise: 'Surprise Generator 🎁',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-24 space-y-6">
      <div>
        <p className="text-xs font-medium text-[#BE123C] dark:text-rose-300">
          100% Free Studio · Unlimited Downloads &amp; Sharing
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          {headings[tool]}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <section className="lg:col-span-5 rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 space-y-5">
          {tool === 'story' ? (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium">Partner 1 Name</label>
                <input
                  type="text"
                  value={partnerOne}
                  onChange={(e) => setPartnerOne(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium">Partner 2 Name</label>
                <input
                  type="text"
                  value={partnerTwo}
                  onChange={(e) => setPartnerTwo(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium">To (Recipient)</label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium">From (Your Name)</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-xs font-medium">Title / Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
            />
          </div>

          {(tool === 'letter' || tool === 'card') && (
            <div className="space-y-2">
              <p className="text-xs font-medium">Romantic Template Message</p>
              <div className="flex flex-wrap gap-2">
                {LETTER_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={tpl.name}
                    type="button"
                    onClick={() => {
                      setThemeIndex(idx);
                      setMessage(tpl.body);
                      if (idx === 1) setLetterFrame('lavender-dream');
                      else if (idx === 2) setLetterFrame('sunbeam-daisy');
                      else setLetterFrame('blush-lace');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                      themeIndex === idx
                        ? 'bg-[#BE123C] text-white border-[#BE123C]'
                        : 'border-rose-200 dark:border-rose-900'
                    }`}
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tool !== 'animation' && tool !== 'memory' && (
            <div className="pt-2 border-t border-rose-100 dark:border-rose-950">
              <LetterStylePickers
                fontId={letterFont}
                frameId={letterFrame}
                onChangeFont={setLetterFont}
                onChangeFrame={setLetterFrame}
              />
            </div>
          )}

          {tool === 'surprise' && (
            <button
              type="button"
              onClick={() => {
                const pick = SURPRISE_PROMPTS[Math.floor(Math.random() * SURPRISE_PROMPTS.length)];
                setMessage(pick);
              }}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/50 text-xs font-semibold text-[#7E22CE] dark:text-purple-200"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Secret Romantic Idea</span>
            </button>
          )}

          {tool === 'animation' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Heart Color</span>
                <input
                  type="color"
                  value={heartColor}
                  onChange={(e) => setHeartColor(e.target.value)}
                  className="w-10 h-9 rounded cursor-pointer"
                />
              </div>
              <div className="space-y-1.5">
                <span className="block text-xs font-medium">Heart Size ({heartSize}px)</span>
                <input
                  type="range"
                  min={12}
                  max={38}
                  value={heartSize}
                  onChange={(e) => setHeartSize(Number(e.target.value))}
                  className="w-full accent-[#E11D48]"
                />
              </div>
              <div className="space-y-1.5">
                <span className="block text-xs font-medium">Animation Effect</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'rise', label: 'Floating Rise' },
                    { id: 'pulse', label: 'Heartbeat Glow' },
                    { id: 'spiral', label: 'Love Spiral' },
                  ].map((eff) => (
                    <button
                      key={eff.id}
                      type="button"
                      onClick={() => setHeartEffect(eff.id as 'rise' | 'pulse' | 'spiral')}
                      className={`py-2 px-2 rounded-xl text-xs font-medium border ${
                        heartEffect === eff.id
                          ? 'bg-[#BE123C] text-white border-[#BE123C]'
                          : 'border-rose-200 dark:border-rose-900'
                      }`}
                    >
                      {eff.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tool === 'story' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium">Story Chapters</span>
                <button
                  type="button"
                  onClick={() =>
                    setChapters((c) => [
                      ...c,
                      { date: 'Next Chapter', title: 'New Milestone', detail: 'Another cherished memory.' },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#BE123C]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Chapter</span>
                </button>
              </div>
              {chapters.map((ch, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-rose-200 dark:border-rose-900 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ch.date}
                      onChange={(e) =>
                        setChapters((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, date: e.target.value } : item))
                        )
                      }
                      className="w-28 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-transparent text-xs font-mono-num"
                    />
                    <input
                      type="text"
                      value={ch.title}
                      onChange={(e) =>
                        setChapters((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                        )
                      }
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setChapters((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove chapter"
                      className="text-[#BE123C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={ch.detail}
                    onChange={(e) =>
                      setChapters((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, detail: e.target.value } : item))
                      )
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {(tool === 'card' || tool === 'memory' || tool === 'surprise') && (
            <div className="space-y-3 pt-2 border-t border-rose-100 dark:border-rose-950">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold block">
                    {tool === 'surprise' ? 'Surprise Photos (Up to 5)' : `Photos (${photos.length}/5)`}
                  </span>
                  <span className="text-[11px] text-[#715562] dark:text-rose-300/75">
                    {photos.length}/5 added · Edit captions or reorder
                  </span>
                </div>
                {photos.length < 5 && (
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-medium text-[#BE123C] dark:text-rose-200 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Add Photos ({photos.length}/5)</span>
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

              {photos.length > 0 && (
                <div className="space-y-2">
                  {photos.map((ph, idx) => (
                    <div
                      key={ph.id}
                      className="flex items-center gap-2.5 p-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/30 dark:bg-rose-950/20"
                    >
                      <img
                        src={ph.dataUrl}
                        alt={ph.caption || `Photo ${idx + 1}`}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <input
                        type="text"
                        value={ph.caption}
                        onChange={(e) =>
                          setPhotos((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, caption: e.target.value } : item))
                          )
                        }
                        placeholder={`Photo ${idx + 1} caption...`}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => moveStudioPhoto(idx, -1)}
                        aria-label="Move photo up"
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStudioPhoto(idx, 1)}
                        aria-label="Move photo down"
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove photo"
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-[#BE123C]"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {tool === 'memory' && (
                <div className="flex gap-2">
                  {['polaroid', 'grid'].map((lay) => (
                    <button
                      key={lay}
                      type="button"
                      onClick={() => setCollageLayout(lay as 'polaroid' | 'grid')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                        collageLayout === lay
                          ? 'bg-[#BE123C] text-white border-[#BE123C]'
                          : 'border-rose-200 dark:border-rose-900'
                      }`}
                    >
                      {lay === 'polaroid' ? 'Polaroid Collage' : 'Romantic Grid'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {tool !== 'animation' && (
            <div className="space-y-1">
              <label className="block text-xs font-medium">Message</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm leading-relaxed"
              />
            </div>
          )}

          <div className="space-y-2 pt-2 border-t border-rose-100 dark:border-rose-950">
            <p className="text-xs font-medium">Recipient Opening Ritual (Interactive)</p>
            <div className="flex flex-wrap gap-1.5">
              {OPENING_RITUAL_OPTIONS.map((rit) => (
                <button
                  key={rit.id}
                  type="button"
                  onClick={() => setOpeningRitual(rit.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                    openingRitual === rit.id
                      ? 'bg-[#9333EA] text-white border-[#9333EA]'
                      : 'border-rose-200 dark:border-rose-900'
                  }`}
                >
                  {rit.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Live Preview & Free Actions Column */}
        <section className="lg:col-span-7 space-y-4">
          {tool === 'animation' ? (
            <div className="rounded-3xl overflow-hidden border border-rose-200 dark:border-rose-900 shadow-lg">
              <canvas ref={animCanvasRef} width={720} height={440} className="w-full h-auto block" />
            </div>
          ) : tool === 'memory' ? (
            <div className="rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 sm:p-8 space-y-5 shadow-md">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold">{title}</h2>
                <Heart className="w-5 h-5 text-[#E11D48] fill-[#E11D48]" />
              </div>
              {photos.length === 0 ? (
                <p className="text-sm text-[#5C3A48] dark:text-rose-200/75 py-12 text-center">
                  Upload photos on the left to build your romantic collage.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {photos.map((ph, idx) => (
                    <figure
                      key={ph.id}
                      className={`rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/30 p-3 ${
                        collageLayout === 'polaroid'
                          ? idx % 2 === 0
                            ? '-rotate-1'
                            : 'rotate-1'
                          : ''
                      }`}
                    >
                      <img src={ph.dataUrl} alt={ph.caption} className="w-full h-44 object-cover rounded-xl" />
                      <input
                        type="text"
                        value={ph.caption}
                        onChange={(e) =>
                          setPhotos((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, caption: e.target.value } : item))
                          )
                        }
                        className="w-full mt-2 px-2 py-1 text-xs text-center bg-transparent focus:outline-none"
                      />
                    </figure>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <FramedLetterCard
              frameId={letterFrame}
              fontId={letterFont}
              eyebrow={`V3LOVECRAFT · For ${tool === 'story' ? `${partnerOne} & ${partnerTwo}` : recipientName}`}
              title={title}
              body={message}
              signature={`Forever yours, ${tool === 'story' ? `${partnerOne} & ${partnerTwo}` : senderName}`}
              extraContent={
                <>
                  {photos.length === 1 && (
                    <figure className="space-y-1.5">
                      <img
                        src={photos[0].dataUrl}
                        alt={photos[0].caption || 'Surprise photo'}
                        className="w-full max-h-60 object-cover rounded-2xl border border-rose-200"
                      />
                      {photos[0].caption && (
                        <figcaption className="text-xs text-center opacity-80">
                          {photos[0].caption}
                        </figcaption>
                      )}
                    </figure>
                  )}
                  {photos.length > 1 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {photos.map((ph, idx) => (
                        <figure
                          key={ph.id}
                          className={`rounded-2xl border border-rose-200 bg-white/85 p-2 shadow-xs text-[#1F1219] ${
                            idx === 0 && photos.length === 5 ? 'sm:col-span-2' : ''
                          }`}
                        >
                          <img
                            src={ph.dataUrl}
                            alt={ph.caption || `Surprise photo ${idx + 1}`}
                            className="w-full h-36 object-cover rounded-xl"
                          />
                          {ph.caption && (
                            <figcaption className="text-[11px] text-center pt-1.5 text-[#5C3A48] truncate">
                              {ph.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  )}
                  {tool === 'story' && (
                    <div className="space-y-3 pt-2 border-t border-current/15">
                      {chapters.map((ch, idx) => (
                        <div key={idx} className="space-y-0.5">
                          <div className="text-xs font-mono-num opacity-75">{ch.date}</div>
                          <div className="font-display text-base font-semibold">{ch.title}</div>
                          <div className="text-xs opacity-85">{ch.detail}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              }
            />
          )}

          {/* Free Download & Share Action Strip */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (tool === 'animation' && animCanvasRef.current) {
                  downloadCanvasAsPng(animCanvasRef.current, 'v3lovecraft-hearts.png');
                } else if (tool === 'memory') {
                  void handleDownloadCollage();
                } else {
                  renderCardToPngAndDownload({
                    filename: `v3lovecraft-${tool}.png`,
                    title,
                    recipient: tool === 'story' ? `${partnerOne} & ${partnerTwo}` : recipientName,
                    sender: tool === 'story' ? `${partnerOne} & ${partnerTwo}` : senderName,
                    body: message,
                    accentHex: activeFrame.accentHex,
                    bgHex: activeFrame.bgHex,
                    textHex: activeFrame.textHex,
                    fontFamily: activeFont.canvasFont,
                  });
                }
              }}
              className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1D0F18] text-xs font-semibold"
            >
              <Download className="w-4 h-4 text-[#BE123C]" />
              <span>Download Free PNG</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(`${title}\n\n${message}\n\n— ${senderName}`);
                setCopiedText(true);
                window.setTimeout(() => setCopiedText(false), 1800);
              }}
              className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#1D0F18] text-xs font-medium"
            >
              {copiedText ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedText ? 'Message Copied!' : 'Copy Message'}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveShareable()}
              className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs font-semibold"
            >
              <Share2 className="w-4 h-4" />
              <span>{saving ? 'Generating Link...' : 'Save & Generate Share Link'}</span>
            </button>
          </div>

          {savedSlug && (
            <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/40 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#BE123C] dark:text-rose-300">
                  Unique Share Link Created (100% Free)
                </p>
                <p className="text-xs font-mono-num truncate">{shareUrl}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.share({
                        title,
                        text: `I crafted a V3LOVECRAFT surprise for you: ${title}`,
                        url: shareUrl,
                      }).catch(() => {
                        // ignore user cancel
                      });
                    }}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#9333EA] text-white text-xs font-medium"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(shareUrl);
                    setCopiedLink(true);
                    window.setTimeout(() => setCopiedLink(false), 1800);
                  }}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#1D0F18] border border-rose-200 dark:border-rose-800 text-xs font-medium"
                >
                  {copiedLink ? 'Copied!' : 'Copy URL'}
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`I made this for you on V3LOVECRAFT: ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] inline-flex items-center px-3 py-1.5 rounded-xl bg-[#16A34A] text-white text-xs font-medium"
                >
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => onOpenSlug(savedSlug)}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#BE123C] text-white text-xs font-medium"
                >
                  Open Link
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
