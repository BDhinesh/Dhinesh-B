import { Check, Copy, Download, ExternalLink, Monitor, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'drawer';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [platformTab, setPlatformTab] = useState<'ios' | 'android' | 'desktop'>(() =>
    isIOS ? 'ios' : isAndroid ? 'android' : 'android'
  );
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) {
        setShowGuide(true);
      }
      return;
    }
    setPlatformTab(isIOS ? 'ios' : isAndroid ? 'android' : 'desktop');
    setShowGuide(true);
  };

  const label = isInstallable
    ? variant === 'drawer'
      ? 'Install App Now'
      : 'Install App'
    : variant === 'drawer'
      ? 'Install App (iOS & Android)'
      : 'Install App';

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  return (
    <>
      {variant === 'drawer' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#9333EA] text-white text-xs font-semibold shadow-sm"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          title="Install V3LOVECRAFT on iOS, Android, or Desktop"
          className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-xs font-semibold text-[#BE123C] dark:text-rose-200 whitespace-nowrap shrink-0 transition-colors"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#190D15] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="V3LOVECRAFT"
                  className="w-11 h-11 rounded-2xl shadow-sm shrink-0"
                />
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1F1219] dark:text-rose-100">
                    Install V3LOVECRAFT App
                  </h3>
                  <p className="text-xs text-[#715562] dark:text-rose-300/80">
                    100% Free · Works on iOS, Android &amp; Desktop
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/60"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isInIframe && appUrl && (
              <div className="rounded-2xl border border-purple-200 dark:border-purple-900/70 bg-purple-50/70 dark:bg-purple-950/40 p-3.5 space-y-2">
                <p className="text-xs text-[#4B2F3B] dark:text-rose-100/90 leading-relaxed">
                  You are viewing inside an embedded preview. Open the standalone app URL in Safari (iOS) or Chrome (Android) to install it on your Home Screen:
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#9333EA] text-white text-xs font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open Standalone App</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(appUrl);
                      setCopiedUrl(true);
                      window.setTimeout(() => setCopiedUrl(false), 1800);
                    }}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-[#24121D] text-xs font-medium"
                  >
                    {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedUrl ? 'Link Copied!' : 'Copy Link'}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-rose-50/80 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-900">
              {[
                { id: 'ios', label: 'iPhone / iPad' },
                { id: 'android', label: 'Android' },
                { id: 'desktop', label: 'Desktop' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPlatformTab(tab.id as 'ios' | 'android' | 'desktop')}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors ${
                    platformTab === tab.id
                      ? 'bg-white dark:bg-[#24121D] text-[#BE123C] dark:text-rose-200 shadow-xs'
                      : 'text-[#6B4A58] dark:text-rose-200/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {platformTab === 'ios' && (
              <ol className="space-y-3 text-sm text-[#4B2F3B] dark:text-rose-100/90">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#BE123C] dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open V3LOVECRAFT in <strong>Safari</strong> and tap the{' '}
                    <Share className="w-4 h-4 inline text-[#BE123C] -mt-0.5" aria-hidden="true" />{' '}
                    <strong>Share</strong> button in the toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#BE123C] dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Scroll down and tap{' '}
                    <PlusSquare className="w-4 h-4 inline text-[#9333EA] -mt-0.5" aria-hidden="true" />{' '}
                    <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#BE123C] dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>
                    Tap <strong>Add</strong> to launch V3LOVECRAFT full-screen like a native iOS app.
                  </span>
                </li>
              </ol>
            )}

            {platformTab === 'android' && (
              <ol className="space-y-3 text-sm text-[#4B2F3B] dark:text-rose-100/90">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#BE123C] dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open V3LOVECRAFT in <strong>Chrome</strong> on Android and tap the <strong>menu (⋮)</strong> button.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#BE123C] dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) to install the standalone app.
                  </span>
                </li>
              </ol>
            )}

            {platformTab === 'desktop' && (
              <ol className="space-y-3 text-sm text-[#4B2F3B] dark:text-rose-100/90">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#BE123C] dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Open V3LOVECRAFT in its own browser tab (Chrome or Edge).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-[#BE123C] dark:text-rose-300 text-xs font-semibold inline-flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Click the <Monitor className="w-4 h-4 inline text-[#9333EA] -mt-0.5" aria-hidden="true" />{' '}
                    <strong>Install V3LOVECRAFT</strong> icon in the address bar or click <strong>Install App</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[42px] rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-4 left-4 right-4 sm:right-auto z-50 inline-flex items-center justify-center sm:justify-start gap-2 rounded-xl bg-[#9F1239] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Offline Mode — Cached studio &amp; designs are available.</span>
    </div>
  );
}
