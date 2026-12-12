import {
  Check,
  Database,
  Download,
  Lock,
  LogOut,
  Music,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { MusicTrack, TemplateItem } from '../../types/v3';

interface OwnerAdminPortalProps {
  onBackPublic: () => void;
  onRefreshPublicBootstrap: () => void;
}

type AdminTab =
  | 'dashboard'
  | 'templates'
  | 'music'
  | 'users'
  | 'moderation'
  | 'settings'
  | 'security';

export function OwnerAdminPortal({
  onBackPublic,
  onRefreshPublicBootstrap,
}: OwnerAdminPortalProps) {
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [statusLoading, setStatusLoading] = useState(true);

  // Login / Setup form state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requires2fa, setRequires2fa] = useState(false);
  const [authError, setAuthError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotResult, setForgotResult] = useState('');
  const [recoveryTotp, setRecoveryTotp] = useState('');
  const [recoveryNewPw, setRecoveryNewPw] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [metrics, setMetrics] = useState<Record<string, number>>({});
  const [statsByType, setStatsByType] = useState<Array<{ type: string; count: number; views: number }>>([]);
  const [activity, setActivity] = useState<Array<{ id: number; actor: string; action: string; detail: string; created_at: string }>>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [users, setUsers] = useState<Array<{ id: string; name: string; email: string; role: string; status: string; project_count: number; created_at: string }>>([]);
  const [creations, setCreations] = useState<Array<{ id: string; slug: string; type: string; title: string; recipient_name: string; views_count: number }>>([]);
  const [reports, setReports] = useState<Array<{ id: string; creation_slug: string; reason: string; status: string; created_at: string }>>([]);
  const [messages, setMessages] = useState<Array<{ id: string; name: string; email: string; message: string; created_at: string }>>([]);

  // New template / track / settings form state
  const [newTplTitle, setNewTplTitle] = useState('');
  const [newTplCategory, setNewTplCategory] = useState('Birthday Celebration');
  const [newTplDesc, setNewTplDesc] = useState('');
  const [newTplTool, setNewTplTool] = useState('birthday');

  const [newTrackTitle, setNewTrackTitle] = useState('');
  const [newTrackMood, setNewTrackMood] = useState('Romantic');

  const [announcement, setAnnouncement] = useState('');
  const [defaultLanguage, setDefaultLanguage] = useState('en');
  const [maxPhotos, setMaxPhotos] = useState('5');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // 2FA security state
  const [totpEnabled, setTotpEnabled] = useState(false);
  const [pendingTotpSecret, setPendingTotpSecret] = useState<{ secret: string; currentVerificationPreview: string } | null>(null);
  const [verify2faInput, setVerify2faInput] = useState('');
  const [secNotice, setSecNotice] = useState('');

  useEffect(() => {
    fetch('/api/owner/status')
      .then((r) => r.json())
      .then((d) => setNeedsSetup(Boolean(d.needsSetup)))
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${ownerToken || ''}`,
    }),
    [ownerToken]
  );

  const loadAdminData = useCallback(async (token: string) => {
    const h = { Authorization: `Bearer ${token}` };
    const [dashRes, tplRes, musRes, usrRes, crRes, repRes, setRes, secRes] =
      await Promise.all([
        fetch('/api/admin/dashboard', { headers: h }),
        fetch('/api/admin/templates', { headers: h }),
        fetch('/api/admin/music', { headers: h }),
        fetch('/api/admin/users', { headers: h }),
        fetch('/api/admin/creations', { headers: h }),
        fetch('/api/admin/reports', { headers: h }),
        fetch('/api/admin/settings', { headers: h }),
        fetch('/api/admin/security', { headers: h }),
      ]);

    if (dashRes.status === 401 || dashRes.status === 403) {
      setOwnerToken(null);
      return;
    }

    const dash = await dashRes.json();
    setMetrics(dash.metrics || {});
    setStatsByType(dash.statsByType || []);
    setActivity(dash.activity || []);

    const tpl = await tplRes.json();
    setTemplates(tpl.templates || []);
    setCategories(tpl.categories || []);

    const mus = await musRes.json();
    setTracks(mus.tracks || []);

    const usr = await usrRes.json();
    setUsers(usr.users || []);

    const cr = await crRes.json();
    setCreations(cr.creations || []);

    const rep = await repRes.json();
    setReports(rep.reports || []);
    setMessages(rep.messages || []);

    const setData = await setRes.json();
    setAnnouncement(setData.announcement || '');
    setDefaultLanguage(setData.defaultLanguage || 'en');
    setMaxPhotos(String(setData.maxPhotosPerProject || '5'));
    setMaintenanceMode(Boolean(setData.maintenanceMode));

    const sec = await secRes.json();
    setTotpEnabled(Boolean(sec.totpEnabled));
  }, []);

  const handleSetupOwner = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/owner/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || 'Could not initialize owner account.');
      return;
    }
    setNeedsSetup(false);
    // Log straight in after claiming
    const loginRes = await fetch('/api/owner/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const loginData = await loginRes.json();
    if (loginRes.ok) {
      setOwnerToken(loginData.token);
      void loadAdminData(loginData.token);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/owner/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, totpCode }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (data.requires2fa) setRequires2fa(true);
      setAuthError(data.error || 'Login failed.');
      return;
    }
    setOwnerToken(data.token);
    setPassword('');
    setTotpCode('');
    void loadAdminData(data.token);
  };

  const handleLogout = async () => {
    if (ownerToken) {
      await fetch('/api/auth/logout', { method: 'POST', headers: authHeaders() });
    }
    setOwnerToken(null);
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/owner/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ totpCode: recoveryTotp, newPassword: recoveryNewPw }),
    });
    const data = await res.json();
    setForgotResult(data.message || data.error || 'Request processed.');
  };

  if (statusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-[#5C3A48] dark:text-rose-200">Loading private portal...</p>
      </div>
    );
  }

  if (!ownerToken) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-[#FAF5F8] dark:bg-[#120910]">
        <div className="w-full max-w-md rounded-3xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#190D15] p-7 sm:p-9 space-y-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5 text-[#BE123C]" />
              <span className="font-display text-xl font-semibold">
                {needsSetup ? 'Initialize Owner Account' : 'Owner Admin Login'}
              </span>
            </div>
            <button
              type="button"
              onClick={onBackPublic}
              className="text-xs font-medium text-[#5C3A48] dark:text-rose-200 hover:underline"
            >
              Back to Site
            </button>
          </div>

          <p className="text-xs text-[#5C3A48] dark:text-rose-200/75 leading-relaxed">
            {needsSetup
              ? 'First-run private setup: choose your private owner username and strong password. Once claimed, this setup locks permanently.'
              : 'Private access only. Protected by server-side password hashing, login rate limiting, and session expiration.'}
          </p>

          {authError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-800 text-xs text-[#9F1239] dark:text-rose-200">
              {authError}
            </div>
          )}

          <form
            onSubmit={(e) => void (needsSetup ? handleSetupOwner(e) : handleLogin(e))}
            className="space-y-4"
          >
            <div className="space-y-1">
              <label className="block text-xs font-medium">Owner Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium">Owner Password</label>
              <input
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={needsSetup ? 'new-password' : 'current-password'}
                className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-sm"
              />
            </div>

            {requires2fa && !needsSetup && (
              <div className="space-y-1">
                <label className="block text-xs font-medium">6-Digit 2FA Code</label>
                <input
                  type="text"
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-purple-300 dark:border-purple-800 bg-transparent text-sm font-mono-num"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white text-sm font-semibold"
            >
              {needsSetup ? 'Claim Private Owner Account' : 'Login to Owner Panel'}
            </button>
          </form>

          {!needsSetup && (
            <div className="pt-2 border-t border-rose-100 dark:border-rose-950">
              <button
                type="button"
                onClick={() => setForgotOpen((v) => !v)}
                className="text-xs font-medium text-[#BE123C] dark:text-rose-300 hover:underline"
              >
                Forgot Password?
              </button>

              {forgotOpen && (
                <form onSubmit={(e) => void handleForgotSubmit(e)} className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    value={recoveryTotp}
                    onChange={(e) => setRecoveryTotp(e.target.value)}
                    placeholder="2FA Code (if enabled)"
                    className="w-full px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                  />
                  <input
                    type="password"
                    value={recoveryNewPw}
                    onChange={(e) => setRecoveryNewPw(e.target.value)}
                    placeholder="New password (min 8 chars)"
                    className="w-full px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
                  >
                    Verify &amp; Reset Guidance
                  </button>
                  {forgotResult && (
                    <p className="text-xs text-[#5C3A48] dark:text-rose-200 leading-relaxed">
                      {forgotResult}
                    </p>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5F8] dark:bg-[#120910] pb-16">
      <header className="sticky top-0 z-30 border-b border-rose-200 dark:border-rose-950 bg-white/90 dark:bg-[#190D15]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#BE123C]" />
            <span className="font-display font-semibold text-base sm:text-lg">
              V3LOVECRAFT Owner Admin
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackPublic}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#BE123C] text-white text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Admin Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-[#1D0F18] border border-rose-200 dark:border-rose-900">
          {[
            { id: 'dashboard', label: 'Analytics & Overview' },
            { id: 'templates', label: `Templates (${templates.length})` },
            { id: 'music', label: `Music (${tracks.length})` },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'moderation', label: 'Content & Reports' },
            { id: 'settings', label: 'Settings & Backups' },
            { id: 'security', label: 'Security & 2FA' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#BE123C] to-[#9333EA] text-white'
                  : 'text-[#5C3A48] dark:text-rose-200/80 hover:bg-rose-50 dark:hover:bg-rose-950/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 1. Dashboard Overview (All 10 Metrics) */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Website Visitors', value: metrics.totalVisitors ?? 0 },
                { label: 'Total Registered Users', value: metrics.totalUsers ?? 0 },
                { label: 'Birthday Websites Created', value: metrics.totalBirthdays ?? 0 },
                { label: 'Love Letters Created', value: metrics.totalLoveLetters ?? 0 },
                { label: 'Greeting Cards Created', value: metrics.totalGreetingCards ?? 0 },
                { label: 'Total Uploaded Photos', value: metrics.totalUploadedPhotos ?? 0 },
                { label: 'Total Saved Projects', value: metrics.totalSavedProjects ?? 0 },
                {
                  label: 'Database Storage Usage',
                  value: `${((metrics.storageBytes ?? 0) / 1024).toFixed(1)} KB`,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 space-y-1"
                >
                  <div className="text-xs text-[#5C3A48] dark:text-rose-200/75">{stat.label}</div>
                  <div className="font-mono-num text-2xl font-semibold text-[#BE123C] dark:text-rose-300">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold">Website Statistics by Type</h2>
                {statsByType.length === 0 ? (
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">No creations recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {statsByType.map((row) => (
                      <div
                        key={row.type}
                        className="flex items-center justify-between text-xs py-2 border-b border-rose-100 dark:border-rose-950"
                      >
                        <span className="capitalize font-medium">{row.type}</span>
                        <span className="font-mono-num text-[#5C3A48] dark:text-rose-200/80">
                          {row.count} projects · {row.views} views
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold">Recent Website Activity</h2>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {activity.map((act) => (
                    <div
                      key={act.id}
                      className="text-xs py-2 border-b border-rose-100 dark:border-rose-950 flex items-start justify-between gap-3"
                    >
                      <div>
                        <span className="font-semibold">{act.actor}</span> — {act.detail}
                      </div>
                      <span className="font-mono-num text-[11px] text-[#715562] dark:text-rose-300/70 shrink-0">
                        {new Date(act.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Template Management */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newTplTitle.trim()) return;
                await fetch('/api/admin/templates', {
                  method: 'POST',
                  headers: authHeaders(),
                  body: JSON.stringify({
                    category: newTplCategory,
                    title: newTplTitle,
                    description: newTplDesc,
                    toolType: newTplTool,
                  }),
                });
                setNewTplTitle('');
                setNewTplDesc('');
                await loadAdminData(ownerToken);
                onRefreshPublicBootstrap();
              }}
              className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={newTplCategory}
                  onChange={(e) => setNewTplCategory(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] text-xs"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Template Name</label>
                <input
                  type="text"
                  required
                  value={newTplTitle}
                  onChange={(e) => setNewTplTitle(e.target.value)}
                  placeholder="Velvet Rose Wish"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <input
                  type="text"
                  value={newTplDesc}
                  onChange={(e) => setNewTplDesc(e.target.value)}
                  placeholder="Romantic greeting template"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Studio Type</label>
                <select
                  value={newTplTool}
                  onChange={(e) => setNewTplTool(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] text-xs"
                >
                  <option value="birthday">Birthday</option>
                  <option value="letter">Love Letter</option>
                  <option value="card">Love Card</option>
                  <option value="story">Love Story</option>
                  <option value="memory">Memory</option>
                  <option value="surprise">Surprise</option>
                </select>
              </div>
              <button
                type="submit"
                className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#BE123C] text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Add Template</span>
              </button>
            </form>

            <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] overflow-hidden">
              <div className="max-h-[460px] overflow-y-auto divide-y divide-rose-100 dark:divide-rose-950">
                {templates.map((tpl) => (
                  <div key={tpl.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs text-[#715562] dark:text-rose-300/75">
                        {tpl.category} · {tpl.tool_type}
                      </div>
                      <div className="text-sm font-medium truncate">{tpl.title}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          const nextTitle = window.prompt('Edit template title:', tpl.title);
                          if (!nextTitle) return;
                          await fetch(`/api/admin/templates/${tpl.id}`, {
                            method: 'PUT',
                            headers: authHeaders(),
                            body: JSON.stringify({ title: nextTitle }),
                          });
                          await loadAdminData(ownerToken);
                          onRefreshPublicBootstrap();
                        }}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-xs font-medium"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/templates/${tpl.id}`, {
                            method: 'DELETE',
                            headers: authHeaders(),
                          });
                          await loadAdminData(ownerToken);
                          onRefreshPublicBootstrap();
                        }}
                        aria-label={`Delete ${tpl.title}`}
                        className="p-2 rounded-lg text-[#BE123C] hover:bg-rose-50 dark:hover:bg-rose-950/60"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. Music Library Management */}
        {activeTab === 'music' && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newTrackTitle.trim()) return;
                await fetch('/api/admin/music', {
                  method: 'POST',
                  headers: authHeaders(),
                  body: JSON.stringify({ title: newTrackTitle, mood: newTrackMood }),
                });
                setNewTrackTitle('');
                await loadAdminData(ownerToken);
                onRefreshPublicBootstrap();
              }}
              className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 flex flex-wrap gap-3 items-end"
            >
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-medium mb-1">Track Title</label>
                <input
                  type="text"
                  required
                  value={newTrackTitle}
                  onChange={(e) => setNewTrackTitle(e.target.value)}
                  placeholder="Moonlight Serenade"
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                />
              </div>
              <div className="w-40">
                <label className="block text-xs font-medium mb-1">Mood</label>
                <input
                  type="text"
                  value={newTrackMood}
                  onChange={(e) => setNewTrackMood(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                />
              </div>
              <button
                type="submit"
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9333EA] text-white text-xs font-semibold"
              >
                <Music className="w-4 h-4" />
                <span>Add Free Track</span>
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tracks.map((trk) => (
                <div
                  key={trk.id}
                  className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-sm">{trk.title}</div>
                    <div className="text-xs text-[#5C3A48] dark:text-rose-200/75">{trk.mood}</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/music/${trk.id}`, {
                        method: 'DELETE',
                        headers: authHeaders(),
                      });
                      await loadAdminData(ownerToken);
                      onRefreshPublicBootstrap();
                    }}
                    aria-label="Delete track"
                    className="p-2 text-[#BE123C]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. User Management */}
        {activeTab === 'users' && (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] divide-y divide-rose-100 dark:divide-rose-950">
            {users.map((u) => (
              <div key={u.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Users className="w-4 h-4 text-[#9333EA] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {u.name} · <span className="text-xs text-[#715562]">{u.role}</span>
                    </div>
                    <div className="text-xs text-[#5C3A48] dark:text-rose-200/75 truncate">
                      {u.email} · {u.project_count} projects · Status: {u.status}
                    </div>
                  </div>
                </div>
                {u.role !== 'owner' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const nextStatus = u.status === 'active' ? 'suspended' : 'active';
                      await fetch(`/api/admin/users/${u.id}/status`, {
                        method: 'PATCH',
                        headers: authHeaders(),
                        body: JSON.stringify({ status: nextStatus }),
                      });
                      await loadAdminData(ownerToken);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium shrink-0"
                  >
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 5. Content Moderation & Reports */}
        {activeTab === 'moderation' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold">Saved Projects ({creations.length})</h2>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {creations.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-rose-100 dark:border-rose-950 text-xs">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{c.title}</div>
                      <div className="text-[#715562] dark:text-rose-300/70 font-mono-num">
                        /{c.slug} · {c.views_count} views
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/creations/${c.id}`, {
                          method: 'DELETE',
                          headers: authHeaders(),
                        });
                        await loadAdminData(ownerToken);
                      }}
                      className="text-[#BE123C] p-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold">Reported Content ({reports.length})</h2>
                {reports.length === 0 ? (
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">No open reports.</p>
                ) : (
                  reports.map((rep) => (
                    <div key={rep.id} className="py-2 border-b border-rose-100 dark:border-rose-950 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-medium">Slug: {rep.creation_slug} ({rep.status})</div>
                        <div className="text-[#5C3A48] dark:text-rose-200/75">{rep.reason}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/reports/${rep.id}`, {
                            method: 'PATCH',
                            headers: authHeaders(),
                            body: JSON.stringify({ status: 'resolved' }),
                          });
                          await loadAdminData(ownerToken);
                        }}
                        className="px-3 py-1 rounded-lg border border-rose-200 dark:border-rose-800"
                      >
                        Resolve
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-5 space-y-3">
                <h2 className="font-display text-lg font-semibold">Contact Inquiries ({messages.length})</h2>
                {messages.length === 0 ? (
                  <p className="text-xs text-[#5C3A48] dark:text-rose-200/75">No contact messages yet.</p>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className="py-2 border-b border-rose-100 dark:border-rose-950 text-xs space-y-0.5">
                      <div className="font-semibold">{m.name} ({m.email})</div>
                      <div className="text-[#5C3A48] dark:text-rose-200/80">{m.message}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. Settings & Backups */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await fetch('/api/admin/settings', {
                  method: 'PUT',
                  headers: authHeaders(),
                  body: JSON.stringify({
                    announcement,
                    defaultLanguage,
                    maxPhotosPerProject: Number(maxPhotos),
                    maintenanceMode,
                  }),
                });
                setSettingsSaved(true);
                window.setTimeout(() => setSettingsSaved(false), 2000);
                onRefreshPublicBootstrap();
              }}
              className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-semibold">Website Settings &amp; Announcements</h2>

              <div className="space-y-1">
                <label className="block text-xs font-medium">Top Announcement Banner</label>
                <input
                  type="text"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-medium">Default Language</label>
                  <select
                    value={defaultLanguage}
                    onChange={(e) => setDefaultLanguage(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] text-xs"
                  >
                    <option value="en">English</option>
                    <option value="es">Español</option>
                    <option value="fr">Français</option>
                    <option value="hi">हिन्दी</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-medium">Max Photos / Project</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={maxPhotos}
                    onChange={(e) => setMaxPhotos(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-transparent text-xs font-mono-num"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                />
                <span>Maintenance Mode Banner</span>
              </label>

              <button
                type="submit"
                className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#BE123C] text-white text-xs font-semibold"
              >
                {settingsSaved && <Check className="w-4 h-4" />}
                <span>{settingsSaved ? 'Settings Saved' : 'Save Settings'}</span>
              </button>
            </form>

            <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#9333EA]" />
                <h2 className="font-display text-xl font-semibold">Platform Backups</h2>
              </div>
              <p className="text-xs text-[#5C3A48] dark:text-rose-200/80 leading-relaxed">
                Export a complete JSON snapshot of all templates, music tracks, site settings, and
                project metadata for safe offline archival.
              </p>
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch('/api/admin/backup', { headers: authHeaders() });
                  const data = await res.json();
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `v3lovecraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#9333EA] text-white text-xs font-semibold"
              >
                <Download className="w-4 h-4" />
                <span>Download Full JSON Backup</span>
              </button>
            </div>
          </div>
        )}

        {/* 7. Security Settings & Two-Factor Authentication */}
        {activeTab === 'security' && (
          <div className="max-w-xl rounded-2xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#1D0F18] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold">
              Owner Security &amp; Two-Factor Authentication (TOTP)
            </h2>
            <p className="text-xs text-[#5C3A48] dark:text-rose-200/80">
              Status: <strong>{totpEnabled ? '2FA Enabled' : '2FA Disabled'}</strong>
            </p>

            {secNotice && (
              <p className="text-xs text-[#BE123C] dark:text-rose-300 font-medium">{secNotice}</p>
            )}

            {!totpEnabled ? (
              <div className="space-y-4">
                {!pendingTotpSecret ? (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch('/api/admin/security/2fa/init', {
                        method: 'POST',
                        headers: authHeaders(),
                      });
                      const data = await res.json();
                      setPendingTotpSecret(data);
                    }}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#9333EA] text-white text-xs font-semibold"
                  >
                    Setup Two-Factor Authentication
                  </button>
                ) : (
                  <div className="space-y-3 p-4 rounded-xl border border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-950/40">
                    <p className="text-xs">
                      Add this Base32 secret to your authenticator app:
                    </p>
                    <p className="font-mono-num text-sm font-semibold break-all">
                      {pendingTotpSecret.secret}
                    </p>
                    <p className="text-[11px] text-[#5C3A48] dark:text-rose-200/75">
                      Current verification code preview: <span className="font-mono-num font-semibold">{pendingTotpSecret.currentVerificationPreview}</span>
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={verify2faInput}
                        onChange={(e) => setVerify2faInput(e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-white dark:bg-[#1D0F18] text-xs font-mono-num"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch('/api/admin/security/2fa/enable', {
                            method: 'POST',
                            headers: authHeaders(),
                            body: JSON.stringify({ code: verify2faInput }),
                          });
                          const data = await res.json();
                          if (res.ok) {
                            setTotpEnabled(true);
                            setPendingTotpSecret(null);
                            setSecNotice('2FA enabled on your Owner account.');
                          } else {
                            setSecNotice(data.error || 'Invalid code.');
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#BE123C] text-white text-xs font-semibold"
                      >
                        Verify &amp; Enable
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  await fetch('/api/admin/security/2fa/disable', {
                    method: 'POST',
                    headers: authHeaders(),
                  });
                  setTotpEnabled(false);
                  setSecNotice('2FA disabled.');
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-medium text-[#BE123C]"
              >
                Disable 2FA
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
