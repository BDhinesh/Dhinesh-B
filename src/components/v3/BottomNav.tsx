import { CalendarHeart, Home, Music2 } from 'lucide-react';
import { AppSection, LanguageCode } from '../../types/v3';
import { t } from '../../utils/i18n';

interface BottomNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  language: LanguageCode;
}

export function BottomNav({ activeSection, onNavigate, language }: BottomNavProps) {
  const isHome =
    activeSection === 'home' ||
    activeSection === 'templates' ||
    activeSection === 'birthday' ||
    activeSection === 'letter' ||
    activeSection === 'card' ||
    activeSection === 'animation' ||
    activeSection === 'story' ||
    activeSection === 'memory' ||
    activeSection === 'surprise';

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-white/95 dark:bg-[#190D15]/95 backdrop-blur-md border-t border-rose-200 dark:border-rose-950"
    >
      <div className="h-16 grid grid-cols-3 items-center">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            isHome ? 'text-[#E11D48] dark:text-rose-300' : 'text-[#6B4A58] dark:text-rose-200/70'
          }`}
        >
          <Home className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5">{t(language, 'navHome')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('music')}
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeSection === 'music' ? 'text-[#E11D48] dark:text-rose-300' : 'text-[#6B4A58] dark:text-rose-200/70'
          }`}
        >
          <Music2 className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5">{t(language, 'navMusic')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeSection === 'reminders' ? 'text-[#E11D48] dark:text-rose-300' : 'text-[#6B4A58] dark:text-rose-200/70'
          }`}
        >
          <CalendarHeart className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium mt-0.5">{t(language, 'navReminders')}</span>
        </button>
      </div>
    </nav>
  );
}
