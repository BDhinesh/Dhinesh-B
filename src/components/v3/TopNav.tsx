import { Clock, Globe, Heart, Instagram, Menu, Moon, Sun, User, X } from 'lucide-react';
import { useState } from 'react';
import { AppSection, AuthUser, LanguageCode } from '../../types/v3';
import { LANGUAGES } from '../../utils/i18n';
import { PWAInstallButton } from './PWAControls';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  authUser: AuthUser | null;
  onOpenAuthModal: () => void;
  recentCount: number;
  onOpenLegalModal: (page: 'about' | 'contact' | 'privacy' | 'terms') => void;
}

export function TopNav({
  activeSection,
  onNavigate,
  language,
  onChangeLanguage,
  darkMode,
  onToggleDarkMode,
  authUser,
  onOpenAuthModal,
  recentCount,
  onOpenLegalModal,
}: TopNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const go = (section: AppSection) => {
    setDrawerOpen(false);
    onNavigate(section);
  };

  return (
    <>
      <header className="sticky top-0 z-40 pt-safe border-b border-rose-200/80 dark:border-rose-950/80 bg-white/85 dark:bg-[#190D15]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Hamburger + Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-rose-200/70 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-[#1F1219] dark:text-rose-100 transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => go('home')}
              className="inline-flex items-center gap-2 font-display text-lg sm:text-xl font-semibold tracking-tight text-[#BE123C] dark:text-rose-300 whitespace-nowrap shrink-0"
            >
              <Heart className="w-5 h-5 fill-[#E11D48] text-[#E11D48] shrink-0" aria-hidden="true" />
              <span>V3LOVECRAFT</span>
            </button>
          </div>

          {/* Center Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5C3A48] dark:text-rose-200/80">
            {[
              { id: 'home', label: 'Home' },
              { id: 'birthday', label: 'Birthday Creator' },
              { id: 'templates', label: '100+ Templates' },
              { id: 'music', label: 'Music' },
              { id: 'reminders', label: 'Reminders' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id as AppSection)}
                className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  activeSection === item.id
                    ? 'text-[#BE123C] dark:text-rose-300 border-[#E11D48]'
                    : 'border-transparent hover:text-[#BE123C] dark:hover:text-rose-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right: Install PWA, Language, Recent Projects, Theme, User Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton variant="header" />

            <div className="hidden sm:flex items-center gap-1 px-2.5 min-h-[38px] rounded-xl border border-rose-200/70 dark:border-rose-900/60 bg-white/70 dark:bg-[#24121D]">
              <Globe className="w-3.5 h-3.5 text-[#9333EA] dark:text-purple-300 shrink-0" aria-hidden="true" />
              <select
                aria-label="Language"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                className="bg-transparent text-xs font-medium text-[#1F1219] dark:text-rose-100 focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="text-[#1F1219] bg-white">
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => go('creations')}
              title="Recently Created Projects"
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200/70 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-xs font-medium text-[#1F1219] dark:text-rose-100 whitespace-nowrap shrink-0 transition-colors"
            >
              <Clock className="w-3.5 h-3.5 text-[#E11D48]" aria-hidden="true" />
              <span className="hidden md:inline">Recent</span>
              <span className="font-mono-num text-[11px] text-[#BE123C] dark:text-rose-300">
                ({recentCount})
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-xl border border-rose-200/70 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/60 text-[#1F1219] dark:text-rose-100 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-[#9333EA]" />}
            </button>

            <button
              type="button"
              onClick={() => (authUser ? go('dashboard') : onOpenAuthModal())}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#9333EA] hover:opacity-95 text-white text-xs font-medium whitespace-nowrap shrink-0 shadow-sm transition-opacity"
            >
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{authUser ? authUser.name.split(' ')[0] : 'Sign In'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Hamburger Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full bg-white dark:bg-[#190D15] border-r border-rose-200 dark:border-rose-900/70 flex flex-col justify-between overflow-y-auto p-6 pt-safe pb-safe">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-semibold text-[#BE123C] dark:text-rose-300">
                  V3LOVECRAFT
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="min-w-[38px] min-h-[38px] inline-flex items-center justify-center rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/60"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-[#715562] dark:text-rose-300/70 px-2 pb-1">
                  Creative Studios (100% Free)
                </p>
                {[
                  { id: 'home', label: 'Home & Explore' },
                  { id: 'birthday', label: 'Birthday Surprise Website' },
                  { id: 'letter', label: 'Love Letter Creator' },
                  { id: 'card', label: 'Love Card Creator' },
                  { id: 'animation', label: 'Heart Animation Maker' },
                  { id: 'story', label: 'Love Story Maker' },
                  { id: 'memory', label: 'Memory Collage Creator' },
                  { id: 'surprise', label: 'Surprise Generator' },
                  { id: 'templates', label: '100+ Template Gallery' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.id as AppSection)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      activeSection === item.id
                        ? 'bg-rose-50 dark:bg-rose-950/70 text-[#BE123C] dark:text-rose-200'
                        : 'hover:bg-rose-50/70 dark:hover:bg-rose-950/40'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1 pt-4 border-t border-rose-100 dark:border-rose-900/60">
                <p className="text-xs font-medium text-[#715562] dark:text-rose-300/70 px-2 pb-1">
                  Personal Space
                </p>
                {[
                  { id: 'music', label: 'Music Library' },
                  { id: 'reminders', label: 'Special-Day Reminders' },
                  { id: 'creations', label: 'My Recent Creations' },
                  { id: 'dashboard', label: 'Personal Dashboard' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => go(item.id as AppSection)}
                    className="w-full text-left px-3 py-2 rounded-xl text-sm hover:bg-rose-50/70 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="sm:hidden pt-4 border-t border-rose-100 dark:border-rose-900/60">
                <label className="block text-xs text-[#715562] dark:text-rose-300/70 mb-1.5 px-2">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                  className="w-full px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#24121D] text-sm"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-6 border-t border-rose-100 dark:border-rose-900/60 space-y-3 text-xs">
              <PWAInstallButton variant="drawer" />
              <a
                href="https://www.instagram.com/v3_pirate_2003/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2 font-medium text-[#BE123C] dark:text-rose-300 hover:underline"
              >
                <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                <span>@v3_pirate_2003</span>
              </a>
              <div className="flex flex-wrap gap-3 px-2 text-[#715562] dark:text-rose-300/80">
                <button type="button" onClick={() => { setDrawerOpen(false); onOpenLegalModal('about'); }} className="hover:underline">About</button>
                <button type="button" onClick={() => { setDrawerOpen(false); onOpenLegalModal('contact'); }} className="hover:underline">Contact</button>
                <button type="button" onClick={() => { setDrawerOpen(false); onOpenLegalModal('privacy'); }} className="hover:underline">Privacy</button>
                <button type="button" onClick={() => { setDrawerOpen(false); onOpenLegalModal('terms'); }} className="hover:underline">Terms</button>
              </div>
              <button
                type="button"
                onClick={() => go('admin')}
                className="w-full text-left px-2 py-1.5 text-[#715562] dark:text-rose-300/60 hover:text-[#BE123C] transition-colors"
              >
                Owner Admin Portal
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
