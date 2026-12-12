import { useCallback, useEffect, useState } from 'react';
import { BirthdayCreatorView } from './components/v3/BirthdayCreatorView';
import { BirthdayExperienceView } from './components/v3/BirthdayExperienceView';
import { BottomNav } from './components/v3/BottomNav';
import {
  CreationsAndDashboardView,
  UserAuthModal,
} from './components/v3/CreationsAndDashboardView';
import { CreativeStudiosView } from './components/v3/CreativeStudiosView';
import { FooterAndLegal } from './components/v3/FooterAndLegal';
import { HomepageView } from './components/v3/HomepageView';
import { MusicLibraryView } from './components/v3/MusicLibraryView';
import { OwnerAdminPortal } from './components/v3/OwnerAdminPortal';
import { OfflineIndicator } from './components/v3/PWAControls';
import { RemindersView } from './components/v3/RemindersView';
import { TemplateGalleryView } from './components/v3/TemplateGalleryView';
import { TopNav } from './components/v3/TopNav';
import {
  AppSection,
  AuthUser,
  BirthdayPayload,
  LanguageCode,
  MusicTrack,
  ReminderItem,
  SavedCreationSummary,
  TemplateItem,
  ToolType,
} from './types/v3';
import { v3Audio } from './utils/v3audio';

function getOrCreateClientKey(): string {
  try {
    const k = localStorage.getItem('v3lovecraft_client_key');
    if (k) return k;
    const next = `cli-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('v3lovecraft_client_key', next);
    return next;
  } catch {
    return 'cli-guest';
  }
}

function loadLocalRecent(): SavedCreationSummary[] {
  try {
    const raw = localStorage.getItem('v3lovecraft_recent_projects');
    return raw ? (JSON.parse(raw) as SavedCreationSummary[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [section, setSection] = useState<AppSection>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('surprise')) return 'view-surprise';
    if (params.get('admin') === '1') return 'admin';
    return 'home';
  });

  const [language, setLanguage] = useState<LanguageCode>('en');
  const [darkMode, setDarkMode] = useState(false);

  // Public bootstrap data from server
  const [categories, setCategories] = useState<string[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [musicTracks, setMusicTracks] = useState<MusicTrack[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [maxPhotos, setMaxPhotos] = useState(5);

  // Audio playback state
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [favoriteTrackIds, setFavoriteTrackIds] = useState<string[]>([]);

  // Optional User Auth (Bearer token in React memory only)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [favoriteTemplateIds, setFavoriteTemplateIds] = useState<string[]>([]);
  const [serverCreations, setServerCreations] = useState<SavedCreationSummary[]>([]);
  const [localRecent, setLocalRecent] = useState<SavedCreationSummary[]>(() => loadLocalRecent());

  // Reminders & Legal
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [legalModal, setLegalModal] = useState<'about' | 'contact' | 'privacy' | 'terms' | null>(
    null
  );

  // Active template/prefill state when launching a studio
  const [birthdayPrefill, setBirthdayPrefill] = useState<Partial<BirthdayPayload> | undefined>(
    undefined
  );
  const [studioPrefill, setStudioPrefill] = useState<Record<string, unknown> | undefined>(
    undefined
  );

  // Shared Surprise Viewer state
  const [surpriseViewData, setSurpriseViewData] = useState<{
    loading: boolean;
    slug?: string;
    locked?: boolean;
    title?: string;
    recipient?: string;
    type?: ToolType;
    payload?: Record<string, unknown> | null;
    previewPasscode?: string;
    error?: string;
  }>({ loading: false });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const fetchBootstrap = useCallback(async (trackVisit = false) => {
    try {
      const res = await fetch(`/api/bootstrap${trackVisit ? '?trackVisit=1' : ''}`);
      const data = await res.json();
      setCategories(data.categories || []);
      setTemplates(data.templates || []);
      setMusicTracks(data.music || []);
      setAnnouncement(data.settings?.announcement || '');
      setMaxPhotos(Number(data.settings?.maxPhotosPerProject || 5));
      if (data.settings?.defaultLanguage && !trackVisit) {
        setLanguage(data.settings.defaultLanguage as LanguageCode);
      }
    } catch {
      // ignore network blip
    }
  }, []);

  const fetchReminders = useCallback(async (token: string | null) => {
    try {
      const headers: Record<string, string> = {
        'x-client-key': getOrCreateClientKey(),
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/reminders', { headers });
      const data = await res.json();
      setReminders(data.reminders || []);
    } catch {
      // ignore
    }
  }, []);

  const openSurpriseSlug = useCallback(async (slug: string) => {
    setSection('view-surprise');
    setSurpriseViewData({ loading: true, slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try {
      const res = await fetch(`/api/creations/${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (!res.ok) {
        setSurpriseViewData({ loading: false, error: data.error || 'Surprise link not found.' });
        return;
      }
      setSurpriseViewData({
        loading: false,
        slug: data.slug,
        locked: Boolean(data.locked),
        title: data.title,
        recipient: data.recipientName,
        type: data.type as ToolType,
        payload: data.payload || null,
      });
    } catch {
      setSurpriseViewData({ loading: false, error: 'Could not load this surprise right now.' });
    }
  }, []);

  useEffect(() => {
    void fetchBootstrap(true);
    void fetchReminders(null);

    const params = new URLSearchParams(window.location.search);
    const slug = params.get('surprise');
    if (slug) {
      void openSurpriseSlug(slug);
    }
  }, [fetchBootstrap, fetchReminders, openSurpriseSlug]);

  const loadAccountData = useCallback(async (token: string) => {
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    setFavoriteTemplateIds(data.favoriteIds || []);
    setServerCreations(data.creations || []);
  }, []);

  const handleAuthenticated = (token: string, user: AuthUser) => {
    setAuthToken(token);
    setAuthUser(user);
    void loadAccountData(token);
    void fetchReminders(token);
  };

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      });
    }
    setAuthToken(null);
    setAuthUser(null);
    setServerCreations([]);
    void fetchReminders(null);
  };

  const handleToggleHeroMusic = () => {
    if (activeTrackId) {
      v3Audio.stop();
      setActiveTrackId(null);
      return;
    }
    const first = musicTracks[0];
    if (first) {
      v3Audio.setMuted(false);
      v3Audio.playTrack(first);
      setActiveTrackId(first.id);
    }
  };

  const handleCreatedProject = (res: {
    id: string;
    slug: string;
    title: string;
    recipientName: string;
  }) => {
    const summary: SavedCreationSummary = {
      id: res.id,
      slug: res.slug,
      type: section === 'birthday' ? 'birthday' : (section as ToolType),
      title: res.title,
      recipient_name: res.recipientName,
      photo_count: 0,
      views_count: 0,
      has_passcode: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const nextLocal = [summary, ...localRecent.filter((c) => c.slug !== res.slug)].slice(0, 20);
    setLocalRecent(nextLocal);
    try {
      localStorage.setItem('v3lovecraft_recent_projects', JSON.stringify(nextLocal));
    } catch {
      // ignore storage quota
    }
    if (authToken) {
      void loadAccountData(authToken);
    }
  };

  const handleUseTemplate = (tpl: TemplateItem) => {
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(tpl.sample_payload_json);
    } catch {
      parsed = {};
    }
    if (tpl.tool_type === 'birthday') {
      setBirthdayPrefill({
        recipientName: String(parsed.recipientName || 'Ananya'),
        nickname: String(parsed.nickname || 'Sunshine'),
        senderName: String(parsed.senderName || 'Aarav'),
        cakeStyle: (parsed.cakeStyle as BirthdayPayload['cakeStyle']) || 'Strawberry Princess',
        bond: (parsed.bond as BirthdayPayload['bond']) || 'Bestie',
        letterTitle: String(parsed.title || tpl.title),
        letterBody: String(parsed.message || tpl.description),
      });
      setSection('birthday');
    } else {
      setStudioPrefill({
        title: tpl.title,
        recipientName: parsed.recipientName || 'Ananya',
        senderName: parsed.senderName || 'Aarav',
        message: parsed.message || tpl.description,
      });
      setSection(tpl.tool_type);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviewTemplateSample = (tpl: TemplateItem) => {
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(tpl.sample_payload_json);
    } catch {
      parsed = {};
    }
    setSurpriseViewData({
      loading: false,
      locked: false,
      title: tpl.title,
      recipient: String(parsed.recipientName || 'Someone Special'),
      type: tpl.tool_type,
      payload: {
        ...parsed,
        cakeStyle: parsed.cakeStyle || 'Strawberry Princess',
        bond: parsed.bond || 'Bestie',
        letterTitle: tpl.title,
        letterBody: parsed.message || tpl.description,
        musicEnabled: true,
        musicTrackId: musicTracks[0]?.id || 'trk-rose-waltz',
        photos: [],
      },
    });
    setSection('view-surprise');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavoriteTemplate = async (templateId: string) => {
    if (authToken) {
      const res = await fetch('/api/favorites/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ templateId }),
      });
      const data = await res.json();
      if (res.ok) {
        setFavoriteTemplateIds((prev) =>
          data.favorited ? [...prev, templateId] : prev.filter((id) => id !== templateId)
        );
      }
    } else {
      setFavoriteTemplateIds((prev) =>
        prev.includes(templateId) ? prev.filter((id) => id !== templateId) : [...prev, templateId]
      );
    }
  };

  const combinedCreations = authUser ? serverCreations : localRecent;

  // Separate Private Owner Portal
  if (section === 'admin') {
    return (
      <OwnerAdminPortal
        onBackPublic={() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('admin');
          window.history.replaceState({}, '', url.toString());
          setSection('home');
        }}
        onRefreshPublicBootstrap={() => void fetchBootstrap(false)}
      />
    );
  }

  // Dedicated Shared Surprise Experience View
  if (section === 'view-surprise') {
    if (surpriseViewData.loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FFF9FB] dark:bg-[#120910]">
          <p className="font-display text-xl text-[#BE123C] dark:text-rose-300">
            Unwrapping your V3LOVECRAFT surprise...
          </p>
        </div>
      );
    }
    if (surpriseViewData.error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4 bg-[#FFF9FB] dark:bg-[#120910]">
          <h1 className="font-display text-2xl font-semibold">{surpriseViewData.error}</h1>
          <button
            type="button"
            onClick={() => {
              const url = new URL(window.location.href);
              url.searchParams.delete('surprise');
              window.history.replaceState({}, '', url.toString());
              setSection('home');
            }}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-[#BE123C] text-white text-sm font-medium"
          >
            Back to V3LOVECRAFT
          </button>
        </div>
      );
    }

    return (
      <BirthdayExperienceView
        slug={surpriseViewData.slug}
        initialLocked={surpriseViewData.locked}
        initialPreviewPasscode={surpriseViewData.previewPasscode}
        initialTitle={surpriseViewData.title}
        initialRecipient={surpriseViewData.recipient}
        initialType={surpriseViewData.type}
        initialPayload={surpriseViewData.payload}
        musicTracks={musicTracks}
        onCraftOwn={() => {
          v3Audio.stop();
          const url = new URL(window.location.href);
          url.searchParams.delete('surprise');
          window.history.replaceState({}, '', url.toString());
          setSection('birthday');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9FB] dark:bg-[#120910] text-[#1F1219] dark:text-[#FDF2F8]">
      <TopNav
        activeSection={section}
        onNavigate={(next) => {
          setSection(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        language={language}
        onChangeLanguage={setLanguage}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        authUser={authUser}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        recentCount={combinedCreations.length}
        onOpenLegalModal={(page) => setLegalModal(page)}
      />

      <main className="flex-1">
        {section === 'home' && (
          <HomepageView
            language={language}
            isPlayingHeroMusic={Boolean(activeTrackId)}
            onToggleHeroMusic={handleToggleHeroMusic}
            activeTrack={musicTracks.find((m) => m.id === activeTrackId)}
            onNavigate={(next) => {
              setBirthdayPrefill(undefined);
              setStudioPrefill(undefined);
              setSection(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            featuredTemplates={templates}
            onUseTemplate={handleUseTemplate}
            onPreviewTemplate={handlePreviewTemplateSample}
            announcement={announcement}
          />
        )}

        {section === 'templates' && (
          <TemplateGalleryView
            categories={categories}
            templates={templates}
            favoriteIds={favoriteTemplateIds}
            onToggleFavorite={(id) => void handleToggleFavoriteTemplate(id)}
            onUseTemplate={handleUseTemplate}
            onPreviewSample={handlePreviewTemplateSample}
          />
        )}

        {section === 'birthday' && (
          <BirthdayCreatorView
            key={JSON.stringify(birthdayPrefill || {})}
            initialPayload={birthdayPrefill}
            musicTracks={musicTracks}
            maxPhotos={maxPhotos}
            authToken={authToken}
            onCreated={handleCreatedProject}
            onOpenSurpriseSlug={(slug) => void openSurpriseSlug(slug)}
            onPreviewLocal={(payload, previewPasscode) => {
              setSurpriseViewData({
                loading: false,
                locked: Boolean(payload.passcodeEnabled && previewPasscode),
                previewPasscode: payload.passcodeEnabled ? previewPasscode : undefined,
                title: `${payload.recipientName}'s Birthday Surprise`,
                recipient: payload.recipientName,
                type: 'birthday',
                payload: payload as unknown as Record<string, unknown>,
              });
              setSection('view-surprise');
            }}
          />
        )}

        {(section === 'letter' ||
          section === 'card' ||
          section === 'animation' ||
          section === 'story' ||
          section === 'memory' ||
          section === 'surprise') && (
          <CreativeStudiosView
            key={`${section}-${JSON.stringify(studioPrefill || {})}`}
            tool={section}
            authToken={authToken}
            initialData={studioPrefill}
            onCreated={handleCreatedProject}
            onOpenSlug={(slug) => void openSurpriseSlug(slug)}
          />
        )}

        {section === 'music' && (
          <MusicLibraryView
            tracks={musicTracks}
            favoriteTrackIds={favoriteTrackIds}
            onToggleFavoriteTrack={(id) =>
              setFavoriteTrackIds((prev) =>
                prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
              )
            }
            activeTrackId={activeTrackId}
            onPlayTrack={(trk) => {
              v3Audio.setMuted(false);
              v3Audio.playTrack(trk);
              setActiveTrackId(trk.id);
            }}
            onStopMusic={() => {
              v3Audio.stop();
              setActiveTrackId(null);
            }}
          />
        )}

        {section === 'reminders' && (
          <RemindersView
            reminders={reminders}
            onAddReminder={async (input) => {
              const headers: Record<string, string> = {
                'Content-Type': 'application/json',
                'x-client-key': getOrCreateClientKey(),
              };
              if (authToken) headers.Authorization = `Bearer ${authToken}`;
              const res = await fetch('/api/reminders', {
                method: 'POST',
                headers,
                body: JSON.stringify(input),
              });
              if (res.ok) {
                await fetchReminders(authToken);
              }
            }}
            onDeleteReminder={async (id) => {
              const headers: Record<string, string> = {
                'x-client-key': getOrCreateClientKey(),
              };
              if (authToken) headers.Authorization = `Bearer ${authToken}`;
              await fetch(`/api/reminders/${id}`, { method: 'DELETE', headers });
              await fetchReminders(authToken);
            }}
            onCreateSurpriseFor={(personName, occasion) => {
              if (occasion === 'Birthday') {
                setBirthdayPrefill({ recipientName: personName });
                setSection('birthday');
              } else {
                setStudioPrefill({ recipientName: personName, title: `Happy ${occasion}, ${personName}` });
                setSection('card');
              }
            }}
          />
        )}

        {(section === 'creations' || section === 'dashboard') && (
          <CreationsAndDashboardView
            creations={combinedCreations}
            authUser={authUser}
            favoriteTemplates={templates.filter((t) => favoriteTemplateIds.includes(t.id))}
            onOpenSlug={(slug) => void openSurpriseSlug(slug)}
            onDeleteCreation={
              authToken
                ? async (id) => {
                    await fetch(`/api/creations/${id}`, {
                      method: 'DELETE',
                      headers: { Authorization: `Bearer ${authToken}` },
                    });
                    await loadAccountData(authToken);
                  }
                : undefined
            }
            onUseTemplate={handleUseTemplate}
            onOpenAuthModal={() => setAuthModalOpen(true)}
            onLogout={() => void handleLogout()}
            onCreateNew={() => setSection('birthday')}
          />
        )}
      </main>

      <FooterAndLegal
        onNavigate={(next) => {
          setSection(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        legalModal={legalModal}
        onOpenLegal={setLegalModal}
      />

      <BottomNav
        activeSection={section}
        onNavigate={(next) => {
          setSection(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        language={language}
      />

      {authModalOpen && (
        <UserAuthModal
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
