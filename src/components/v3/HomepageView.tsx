import {
  ArrowRight,
  BookHeart,
  Cake,
  Camera,
  Gift,
  Heart,
  Instagram,
  Mail,
  Music,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { AppSection, LanguageCode, MusicTrack, TemplateItem } from '../../types/v3';
import { t } from '../../utils/i18n';
import { ArtworkRenderer, V3_ARTWORKS } from './ArtworkRenderer';

interface HomepageViewProps {
  language: LanguageCode;
  isPlayingHeroMusic: boolean;
  onToggleHeroMusic: () => void;
  activeTrack?: MusicTrack;
  onNavigate: (section: AppSection) => void;
  featuredTemplates: TemplateItem[];
  onUseTemplate: (tpl: TemplateItem) => void;
  onPreviewTemplate: (tpl: TemplateItem) => void;
  announcement: string;
}

const FLOATING_HEARTS = [
  { left: '6%', delay: '0s', size: 18, color: '#F472B6' },
  { left: '16%', delay: '1.3s', size: 14, color: '#E11D48' },
  { left: '28%', delay: '2.4s', size: 22, color: '#C084FC' },
  { left: '46%', delay: '0.8s', size: 16, color: '#FB7185' },
  { left: '64%', delay: '1.9s', size: 20, color: '#9333EA' },
  { left: '79%', delay: '0.5s', size: 15, color: '#EC4899' },
  { left: '91%', delay: '2.7s', size: 19, color: '#BE123C' },
];

export function HomepageView({
  language,
  isPlayingHeroMusic,
  onToggleHeroMusic,
  activeTrack,
  onNavigate,
  featuredTemplates,
  onUseTemplate,
  onPreviewTemplate,
  announcement,
}: HomepageViewProps) {
  const studios: Array<{
    id: AppSection;
    title: string;
    desc: string;
    icon: typeof Cake;
    accent: string;
  }> = [
    {
      id: 'birthday',
      title: 'Birthday Surprise Website',
      desc: '9-step flow: password lock, candle blow-out, quiz game, cake cutting, Truth/Dare, teasing game, 3 photos, framed letter & 30m video.',
      icon: Cake,
      accent: 'text-[#E11D48] bg-rose-50 dark:bg-rose-950/60',
    },
    {
      id: 'letter',
      title: 'Love Letter Creator',
      desc: 'Romantic templates, names, emojis, downloadable letter images & WhatsApp sharing.',
      icon: Heart,
      accent: 'text-[#BE123C] bg-pink-50 dark:bg-pink-950/60',
    },
    {
      id: 'card',
      title: 'Love Card Creator',
      desc: 'Custom greeting cards with uploaded photos, heartfelt notes & instant PNG download.',
      icon: Mail,
      accent: 'text-[#9333EA] bg-purple-50 dark:bg-purple-950/60',
    },
    {
      id: 'animation',
      title: 'Heart Animation Maker',
      desc: 'Customize glowing colors, heart sizes, particle effects & export animated keepsakes.',
      icon: Sparkles,
      accent: 'text-[#DB2777] bg-rose-50 dark:bg-rose-950/60',
    },
    {
      id: 'story',
      title: 'Love Story Maker',
      desc: 'Add two names, key relationship chapters & generate a romantic timeline story.',
      icon: BookHeart,
      accent: 'text-[#BE123C] bg-rose-50 dark:bg-rose-950/60',
    },
    {
      id: 'memory',
      title: 'Memory Collage Creator',
      desc: 'Upload photos, arrange collages with dates, captions & glowing heart overlays.',
      icon: Camera,
      accent: 'text-[#7E22CE] bg-purple-50 dark:bg-purple-950/60',
    },
    {
      id: 'surprise',
      title: 'Surprise Generator',
      desc: 'Craft secret scratch-to-reveal love messages & personalized mystery boxes.',
      icon: Gift,
      accent: 'text-[#E11D48] bg-pink-50 dark:bg-pink-950/60',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Announcement strip if configured */}
      {announcement && (
        <div className="bg-gradient-to-r from-[#BE123C] via-[#DB2777] to-[#9333EA] text-white text-xs sm:text-sm py-2 px-4 text-center font-medium">
          {announcement}
        </div>
      )}

      {/* Hero with Animated Glowing Hearts Background */}
      <section className="relative overflow-hidden border-b border-rose-200/70 dark:border-rose-950 bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FB] to-[#FAF5FF] dark:from-[#1B0C16] dark:via-[#150A12] dark:to-[#170C1F]">
        {/* Floating glowing hearts */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {FLOATING_HEARTS.map((h, i) => (
            <div
              key={i}
              className="absolute bottom-0 animate-float-heart opacity-60"
              style={{ left: h.left, animationDelay: h.delay }}
            >
              <Heart
                style={{ width: h.size, height: h.size, color: h.color, fill: h.color }}
              />
            </div>
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-medium text-[#BE123C] dark:text-rose-300">
              {t(language, 'freeBadge')}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-[#1F1219] dark:text-white [text-wrap:balance]">
              {t(language, 'heroTitle')}
            </h1>

            <p className="font-display italic text-xl sm:text-2xl font-medium text-[#8B5CF6] dark:text-[#C4B5FD]">
              mommy This website for You
            </p>

            <p className="text-base sm:text-lg text-[#5C3A48] dark:text-rose-200/85 max-w-xl leading-relaxed">
              {t(language, 'heroSubtitle')} Design interactive birthday surprises, love letters,
              heart animations, and photo collages—free for everyone, with zero paywalls.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('birthday')}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#BE123C] via-[#E11D48] to-[#9333EA] hover:opacity-95 active:scale-[0.99] text-white text-sm font-semibold shadow-md shadow-rose-500/20 transition-all whitespace-nowrap shrink-0"
              >
                <span>{t(language, 'startCreating')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('templates')}
                className="min-h-[46px] px-5 py-3 rounded-2xl border border-rose-200 dark:border-rose-800 bg-white/90 dark:bg-[#24121D] hover:bg-rose-50 dark:hover:bg-rose-950/60 text-sm font-medium text-[#1F1219] dark:text-rose-100 transition-colors whitespace-nowrap shrink-0"
              >
                {t(language, 'exploreTemplates')}
              </button>

              <button
                type="button"
                onClick={onToggleHeroMusic}
                className="min-h-[46px] inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-purple-200 dark:border-purple-900 bg-purple-50/70 dark:bg-purple-950/40 hover:bg-purple-100/80 dark:hover:bg-purple-900/50 text-xs font-medium text-[#6B21A8] dark:text-purple-200 transition-colors whitespace-nowrap shrink-0"
              >
                {isPlayingHeroMusic ? (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
                <Music className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isPlayingHeroMusic
                    ? `${t(language, 'pauseMusic')} · ${activeTrack?.title || 'Rose Waltz'}`
                    : t(language, 'playMusic')}
                </span>
              </button>
            </div>

            <div className="pt-1">
              <a
                href="https://www.instagram.com/v3_pirate_2003/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C3A48] dark:text-rose-200/80 hover:text-[#BE123C] dark:hover:text-rose-300 transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#E11D48]" aria-hidden="true" />
                <span>Owner Instagram: @v3_pirate_2003</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full h-full min-h-[290px] rounded-3xl overflow-hidden border border-rose-200/80 dark:border-rose-900/60 shadow-lg bg-white dark:bg-[#24121D]">
              <img
                src={V3_ARTWORKS.hero_romance}
                alt="Rose quartz heart, crimson velvet ribbon, and soft purple petals"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Free Forever 4-column Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 p-6 rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-white/80 dark:bg-[#1D0F18]/80 backdrop-blur-md">
          <div>
            <div className="font-mono-num text-2xl font-semibold text-[#BE123C] dark:text-rose-300">
              100% Free
            </div>
            <div className="text-xs sm:text-sm text-[#5C3A48] dark:text-rose-200/80 mt-0.5">
              Zero subscriptions or locked items
            </div>
          </div>
          <div>
            <div className="font-mono-num text-2xl font-semibold text-[#9333EA] dark:text-purple-300">
              100+
            </div>
            <div className="text-xs sm:text-sm text-[#5C3A48] dark:text-rose-200/80 mt-0.5">
              Templates in 10 categories
            </div>
          </div>
          <div>
            <div className="font-mono-num text-2xl font-semibold text-[#E11D48] dark:text-rose-300">
              7 Studios
            </div>
            <div className="text-xs sm:text-sm text-[#5C3A48] dark:text-rose-200/80 mt-0.5">
              Letters, cards, cakes &amp; stories
            </div>
          </div>
          <div>
            <div className="font-mono-num text-2xl font-semibold text-[#1F1219] dark:text-white">
              Instant Link
            </div>
            <div className="text-xs sm:text-sm text-[#5C3A48] dark:text-rose-200/80 mt-0.5">
              Share on WhatsApp or download PNG
            </div>
          </div>
        </div>
      </section>

      {/* All 7 Creative Studios */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1219] dark:text-white">
              {t(language, 'toolsHeading')}
            </h2>
            <p className="text-sm text-[#5C3A48] dark:text-rose-200/80">
              Every tool works right away with no mandatory sign-in and unlimited free downloads.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {studios.map((studio) => {
            const Icon = studio.icon;
            return (
              <button
                key={studio.id}
                type="button"
                onClick={() => onNavigate(studio.id)}
                className="group text-left rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-white/90 dark:bg-[#1D0F18]/90 hover:border-[#E11D48] dark:hover:border-rose-400 p-5 space-y-3 shadow-xs hover:shadow-md transition-all"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${studio.accent}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-medium text-[#1F1219] dark:text-white group-hover:text-[#BE123C] dark:group-hover:text-rose-300 transition-colors">
                    {studio.title}
                  </h3>
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75 leading-relaxed">
                    {studio.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#BE123C] dark:text-rose-300 pt-1">
                  <span>Open Studio</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Templates Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1219] dark:text-white">
              {t(language, 'templatesHeading')}
            </h2>
            <p className="text-sm text-[#5C3A48] dark:text-rose-200/80">
              Preview any design live or click Make It to customize it for free.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('templates')}
            className="text-sm font-semibold text-[#BE123C] dark:text-rose-300 hover:underline underline-offset-4 self-start sm:self-auto"
          >
            Browse all 100 templates
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredTemplates.slice(0, 6).map((tpl) => (
            <article
              key={tpl.id}
              className="rounded-2xl border border-rose-200/80 dark:border-rose-900/60 bg-white dark:bg-[#1D0F18] overflow-hidden flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ArtworkRenderer
                    artworkKey={tpl.artwork_key}
                    alt={tpl.title}
                    accentColor={tpl.accent_color}
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <div className="text-xs text-[#715562] dark:text-rose-300/75">
                    {tpl.category} · Free Template
                  </div>
                  <h3 className="font-display text-lg font-medium text-[#1F1219] dark:text-white">
                    {tpl.title}
                  </h3>
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75 line-clamp-2">
                    {tpl.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-rose-100 dark:border-rose-950 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="flex-1 min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs font-medium hover:opacity-95 transition-opacity"
                >
                  Make It
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewTemplate(tpl)}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-xs font-medium transition-colors"
                >
                  Live Sample
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
