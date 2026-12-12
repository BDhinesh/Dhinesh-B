import { Check, Copy, ExternalLink, LogOut, Share2, Trash2, User, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { AuthUser, SavedCreationSummary, TemplateItem } from '../../types/v3';

interface CreationsViewProps {
  creations: SavedCreationSummary[];
  authUser: AuthUser | null;
  favoriteTemplates: TemplateItem[];
  onOpenSlug: (slug: string) => void;
  onDeleteCreation?: (id: string) => Promise<void>;
  onUseTemplate: (tpl: TemplateItem) => void;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  onCreateNew: () => void;
}

export function CreationsAndDashboardView({
  creations,
  authUser,
  favoriteTemplates,
  onOpenSlug,
  onDeleteCreation,
  onUseTemplate,
  onOpenAuthModal,
  onLogout,
  onCreateNew,
}: CreationsViewProps) {
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-24 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18]">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#BE123C] to-[#9333EA] text-white flex items-center justify-center shrink-0">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold">
              {authUser ? `${authUser.name}’s Personal Dashboard` : 'My Recent Creations'}
            </h1>
            <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
              {authUser
                ? `${authUser.email} · 100% Free Forever Account`
                : 'Sign in optionally to sync projects and favorite templates across sessions.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCreateNew}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-xs font-semibold"
          >
            Create New Surprise
          </button>
          {authUser ? (
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
            >
              Sign In / Register Free
            </button>
          )}
        </div>
      </div>

      {/* Saved Creations */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-medium">Saved Surprises &amp; Cards</h2>
        {creations.length === 0 ? (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-10 text-center space-y-3">
            <p className="font-display text-xl">No saved surprises yet</p>
            <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
              Create a birthday website, love letter, or photo collage to generate your first shareable link.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#BE123C] text-white text-xs font-semibold"
            >
              Start Creating Free
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {creations.map((c) => {
              const url = `${window.location.origin}/?surprise=${c.slug}`;
              return (
                <article
                  key={c.slug}
                  className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#715562] dark:text-rose-300/75 flex items-center gap-2">
                      <span className="capitalize">{c.type}</span>
                      <span>·</span>
                      <span>For {c.recipient_name}</span>
                      {c.has_passcode === 1 && (
                        <>
                          <span>·</span>
                          <span className="text-[#9333EA]">Locked</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-medium truncate">{c.title}</h3>
                    <p className="text-xs font-mono-num text-[#715562] dark:text-rose-300/70">
                      Views: {c.views_count} · Photos: {c.photo_count}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-rose-100 dark:border-rose-950">
                    <button
                      type="button"
                      onClick={() => onOpenSlug(c.slug)}
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#BE123C] text-white text-xs font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard.writeText(url);
                        setCopiedSlug(c.slug);
                        window.setTimeout(() => setCopiedSlug(null), 1800);
                      }}
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
                    >
                      {copiedSlug === c.slug ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSlug === c.slug ? 'Copied' : 'Copy'}</span>
                    </button>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Open my surprise on V3LOVECRAFT: ${url}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#16A34A]" />
                      <span>WhatsApp</span>
                    </a>
                    {authUser && onDeleteCreation && c.id && (
                      <button
                        type="button"
                        onClick={() => void onDeleteCreation(c.id)}
                        aria-label="Delete project"
                        className="ml-auto min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-xl border border-rose-200 dark:border-rose-800 text-[#BE123C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Favorite Templates */}
      {favoriteTemplates.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-medium">Favorite Templates</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs text-[#715562] dark:text-rose-300/75">{tpl.category}</div>
                  <div className="font-display font-medium truncate">{tpl.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#9333EA] text-white text-xs font-medium shrink-0"
                >
                  Make It
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

interface AuthModalProps {
  onClose: () => void;
  onAuthenticated: (token: string, user: AuthUser) => void;
}

export function UserAuthModal({ onClose, onAuthenticated }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      onAuthenticated(data.token, data.user);
      onClose();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#190D15] border border-rose-200 dark:border-rose-900 p-6 sm:p-8 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">
            {mode === 'login' ? 'Sign In to V3LOVECRAFT' : 'Create Free Account'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">
          100% Free Forever. Optional account to save favorites and manage your projects from anywhere.
        </p>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-xs text-[#9F1239] dark:text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="block text-xs font-medium">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
              />
            </div>
          )}
          <div className="space-y-1">
            <label className="block text-xs font-medium">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Free Account'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
          }}
          className="w-full text-center text-xs font-medium text-[#BE123C] dark:text-rose-300 hover:underline"
        >
          {mode === 'login'
            ? 'New to V3LOVECRAFT? Create a free account'
            : 'Already have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}
