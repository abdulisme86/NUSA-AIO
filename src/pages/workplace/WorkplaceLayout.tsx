import React, { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Bot,
  Briefcase,
  Building2,
  ChevronRight,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  useWorkplaceAuth,
  type AccountType,
} from '../../contexts/WorkplaceAuthContext';
import { NUSA_BRAND } from '../../data/nusaLandingData';

export interface WorkplaceNotification {
  id: string;
  title: string;
  detail: string;
  unread: boolean;
}

interface NavItem {
  label: { en: string; id: string };
  to: string;
  end?: boolean;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  heading: { en: string; id: string };
  items: NavItem[];
}

// Unified 10-route NUSA Workspace architecture grouped by domain function
const NAV_GROUPS: NavGroup[] = [
  {
    heading: { en: 'Workspace', id: 'Ruang Kerja' },
    items: [
      { label: { en: 'Dashboard', id: 'Dasbor' }, to: '/app', end: true, icon: LayoutDashboard },
      { label: { en: 'Company', id: 'Perusahaan' }, to: '/app/company', icon: Building2 },
      { label: { en: 'Business Operations', id: 'Operasional Bisnis' }, to: '/app/operations', icon: Briefcase },
      { label: { en: 'Projects', id: 'Proyek' }, to: '/app/projects', icon: FolderKanban },
    ],
  },
  {
    heading: { en: 'Collaboration & Knowledge', id: 'Kolaborasi & Pengetahuan' },
    items: [
      { label: { en: 'People & Teams', id: 'Tim & Organisasi' }, to: '/app/people', icon: Users },
      { label: { en: 'Documents', id: 'Dokumen' }, to: '/app/documents', icon: FileText },
      { label: { en: 'AI Assistants', id: 'Asisten AI' }, to: '/app/ai-assistants', icon: Bot },
    ],
  },
  {
    heading: { en: 'Insights & System', id: 'Analitik & Sistem' },
    items: [
      { label: { en: 'Analytics', id: 'Analitik' }, to: '/app/analytics', icon: BarChart3 },
      { label: { en: 'Integrations', id: 'Integrasi' }, to: '/app/integrations', icon: Network },
      { label: { en: 'Settings', id: 'Pengaturan' }, to: '/app/settings', icon: Settings },
    ],
  },
];

const ALL_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);

function WorkspaceLogoLight({ className = 'h-10 w-auto' }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="font-display font-bold text-lg tracking-[0.06em] text-white">
        {NUSA_BRAND.name}
      </span>
    );
  }
  return (
    <img
      src={NUSA_BRAND.logoLight}
      alt="NUSA"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0`}
    />
  );
}

function WorkspaceLogoDark({ className = 'h-11 w-auto' }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="font-display font-bold text-lg tracking-[0.06em] text-[#101B2B]">
        {NUSA_BRAND.name}
      </span>
    );
  }
  return (
    <img
      src={NUSA_BRAND.logoOnly}
      alt="NUSA"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0 mix-blend-multiply`}
    />
  );
}

export function WorkplaceLayout({ children }: { children: ReactNode }) {
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    firebaseUser,
    user,
    workspaces,
    activeWorkspace,
    authReady,
    syncing,
    authBusy,
    error,
    signIn,
    signOutUser,
    selectWorkspace,
    createWorkspace,
    refreshProfile,
    clearError,
  } = useWorkplaceAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState('');
  const [newAccountType, setNewAccountType] = useState<AccountType>('personal');
  const [newSector, setNewSector] = useState('Technology & Digital Services');
  const [creating, setCreating] = useState(false);

  const [notifications, setNotifications] = useState<WorkplaceNotification[]>([
    {
      id: 'n1',
      title: 'Organization Active',
      detail: 'Your workspace is protected with role-based permissions.',
      unread: true,
    },
    {
      id: 'n2',
      title: 'AI Assistants Ready',
      detail: 'Grounded document search and drafting assistants are enabled.',
      unread: false,
    },
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const currentSection = useMemo(() => {
    const exact = ALL_NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to || location.pathname === `${item.to}/` : location.pathname.startsWith(item.to),
    );
    return exact ?? ALL_NAV_ITEMS[0];
  }, [location.pathname]);

  const searchMatches = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];
    return ALL_NAV_ITEMS.filter(
      (item) =>
        item.label.en.toLowerCase().includes(q) ||
        item.label.id.toLowerCase().includes(q),
    );
  }, [quickSearch]);

  async function handleCreateOrganization(e: React.FormEvent) {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    setCreating(true);
    const ok = await createWorkspace({
      name: newOrgName.trim(),
      accountType: newAccountType,
      industrySector: newSector,
      workspacePersona: activeWorkspace?.workspacePersona ?? user?.jobTitle ?? 'Business Operations Lead',
    });
    setCreating(false);
    if (ok) {
      setNewOrgName('');
      setCreateOpen(false);
    }
  }

  // Loading state
  if (!authReady || (firebaseUser && !user && syncing)) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex flex-col items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white border border-[#E3E8EF] rounded-2xl p-8 text-center space-y-5">
          <div className="flex justify-center">
            <WorkspaceLogoDark className="h-14 w-auto" />
          </div>
          <p className="type-body-sm text-[#5C6B7E]">
            {t({ en: 'Preparing your workspace...', id: 'Menyiapkan workspace Anda...' })}
          </p>
        </div>
      </div>
    );
  }

  // Split architectural Sign-In Gateway
  if (!firebaseUser) {
    return (
      <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F7F8FA]">
        {/* Left Deep Navy Brand Panel */}
        <div className="lg:col-span-5 bg-[#101B2B] text-white p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-10">
          <Link to="/" aria-label="Return to NUSA website" className="inline-flex items-center self-start">
            <WorkspaceLogoLight className="h-12 sm:h-14 w-auto" />
          </Link>

          <div className="space-y-6 max-w-md">
            <div className="space-y-3">
              <p className="type-eyebrow text-[#0EA5C6]">NUSA BUSINESS OS</p>
              <h1 className="font-display text-[2rem] sm:text-[2.375rem] font-bold leading-[1.12] tracking-[-0.025em] text-white text-balance">
                {NUSA_BRAND.tagline}
              </h1>
              <p className="type-body text-white/70">
                {t({
                  en: 'One unified operating workspace connecting operations, projects, teams, documents, analytics, and intelligent assistants.',
                  id: 'Satu ruang kerja terpadu yang menghubungkan operasional, proyek, tim, dokumen, analitik, dan asisten cerdas.',
                })}
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-white/10 text-[14px] text-white/80">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#0EA5C6] shrink-0 mt-1" aria-hidden="true" />
                <span>Automatic organization provisioning on first sign-in.</span>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#0EA5C6] shrink-0 mt-1" aria-hidden="true" />
                <span>Strict organization isolation for records, tasks, and documents.</span>
              </div>
              <div className="flex items-start gap-3">
                <UserCheck className="w-4 h-4 text-[#0EA5C6] shrink-0 mt-1" aria-hidden="true" />
                <span>Role-based permissions for leaders, teams, and AI assistants.</span>
              </div>
            </div>
          </div>

          <p className="type-meta text-white/45">{NUSA_BRAND.domain}</p>
        </div>

        {/* Right Sign-In Form Surface */}
        <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-[#F7F8FA]">
          <div className="flex justify-end">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 type-body-sm font-medium text-[#5C6B7E] hover:text-[#1769C2] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t({ en: 'Back to Website', id: 'Kembali ke Situs' })}</span>
            </Link>
          </div>

          <div className="max-w-md w-full mx-auto bg-white border border-[#E3E8EF] rounded-2xl p-7 sm:p-9 space-y-6 my-10">
            <div className="space-y-2">
              <h2 className="type-subsection-title text-[#101B2B]">
                {t({ en: 'Sign in to Workspace', id: 'Masuk ke Workspace' })}
              </h2>
              <p className="type-body-sm text-[#5C6B7E]">
                {typeof window !== 'undefined' &&
                window.location.pathname.includes('accept-invite')
                  ? 'Sign in with the Google account matching your organization invitation.'
                  : 'Continue with your verified Google account to access your organization.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg border border-red-200 bg-red-50 text-red-800 type-body-sm flex items-start justify-between gap-3"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={clearError}
                  className="text-xs font-semibold underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signIn()}
              className="w-full px-5 py-3.5 type-button text-white bg-[#1769C2] hover:bg-[#1256A1] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {authBusy ? 'Signing in...' : 'Continue with Google'}
            </button>

            <p className="type-meta text-[#5C6B7E] text-center">
              Protected access · {NUSA_BRAND.domain}
            </p>
          </div>

          <div className="text-center type-meta text-[#5C6B7E]">{NUSA_BRAND.copyright}</div>
        </div>
      </div>
    );
  }

  // Profile Sync Recovery Screen
  if (firebaseUser && !user) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E3E8EF] rounded-2xl p-7 space-y-4">
          <WorkspaceLogoDark className="h-11 w-auto" />
          <h1 className="type-subsection-title text-[#101B2B]">Account Sync Needed</h1>
          <p className="type-body-sm text-[#5C6B7E]">
            {error || 'We could not finish loading your organization profile.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => void refreshProfile()}
              className="px-4 py-2.5 type-button text-white bg-[#1769C2] hover:bg-[#1256A1] rounded-lg cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="px-4 py-2.5 type-button text-[#101B2B] bg-[#F7F8FA] border border-[#E3E8EF] hover:bg-[#EAF2FC] rounded-lg cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeName = activeWorkspace?.name ?? 'My Organization';
  const activePlan = activeWorkspace?.planLabel ?? 'Foundation';
  const activePersona = activeWorkspace?.workspacePersona ?? user?.jobTitle ?? 'Team Member';

  const renderSidebarContent = (isMobile = false) => (
    <>
      <div className="h-[72px] px-5 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <Link
          to="/app"
          onClick={() => isMobile && setSidebarOpen(false)}
          aria-label="NUSA Workspace Home"
          className="inline-flex items-center"
        >
          <WorkspaceLogoLight className="h-10 w-auto" />
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
            className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Organization Switcher */}
      <div className="px-4 py-4 border-b border-white/10 space-y-2.5 shrink-0">
        <label
          htmlFor={isMobile ? 'mobile-org-select' : 'desktop-org-select'}
          className="block text-[10.5px] font-display font-semibold tracking-[0.12em] uppercase text-white/45"
        >
          {t({ en: 'Organization', id: 'Organisasi' })}
        </label>
        <select
          id={isMobile ? 'mobile-org-select' : 'desktop-org-select'}
          value={activeWorkspace?.organizationId ?? ''}
          onChange={(e) => selectWorkspace(Number(e.target.value))}
          className="w-full px-3 py-2 text-[13.5px] font-medium bg-white/[0.06] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#0EA5C6] [&>option]:bg-[#101B2B] [&>option]:text-white"
        >
          {workspaces.map((ws) => (
            <option key={ws.organizationId} value={ws.organizationId}>
              {ws.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            if (isMobile) setSidebarOpen(false);
            setCreateOpen(true);
          }}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[12.5px] font-semibold text-white/85 hover:text-white bg-white/[0.04] hover:bg-white/10 border border-white/12 rounded-lg cursor-pointer transition-colors"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t({ en: 'New Organization', id: 'Organisasi Baru' })}</span>
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav
        className="flex-1 px-3 py-4 space-y-6 overflow-y-auto"
        aria-label="NUSA Workspace Navigation"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.heading.en} className="space-y-1">
            <p className="px-3 pb-1 text-[10.5px] font-display font-semibold uppercase tracking-[0.12em] text-white/40">
              {t(group.heading)}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => isMobile && setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 text-[13.5px] font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#1769C2] text-white'
                        : 'text-white/75 hover:text-white hover:bg-white/[0.07]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t(item.label)}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Profile & Language Switcher */}
      <div className="p-4 border-t border-white/10 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-medium text-[#0EA5C6] truncate">
            {activePlan}
          </span>
          <div className="flex items-center border border-white/15 rounded-md overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 text-[10.5px] font-semibold cursor-pointer transition-colors ${
                lang === 'en' ? 'bg-[#1769C2] text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('id')}
              className={`px-2 py-0.5 text-[10.5px] font-semibold cursor-pointer transition-colors ${
                lang === 'id' ? 'bg-[#1769C2] text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              ID
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-white truncate">{user?.displayName}</p>
          <p className="text-[11.5px] text-white/55 truncate">{activePersona}</p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-[12px]">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-white/70 hover:text-white transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t({ en: 'Website', id: 'Situs' })}</span>
          </Link>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1 text-white/65 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t({ en: 'Sign Out', id: 'Keluar' })}</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#101B2B] flex">
      {/* Desktop Deep Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-[264px] lg:flex-col bg-[#101B2B] text-white shrink-0 sticky top-0 h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101B2B]/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#101B2B] text-white h-full flex flex-col z-10 shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Bar */}
        <header className="h-[72px] bg-white border-b border-[#E3E8EF] px-4 sm:px-7 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 text-[#101B2B] hover:bg-[#F7F8FA] border border-[#E3E8EF] rounded-lg cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb */}
            <div className="min-w-0 flex items-center gap-1.5 text-[14px]">
              <span className="hidden sm:inline text-[#5C6B7E] truncate max-w-[200px]">
                {activeName}
              </span>
              <ChevronRight className="hidden sm:inline w-4 h-4 text-[#CBD5E1] shrink-0" aria-hidden="true" />
              <span className="font-display font-semibold text-[#101B2B] truncate">
                {t(currentSection.label)}
              </span>
            </div>

            {/* Quick Section Search */}
            <div className="relative max-w-xs w-full ml-auto mr-1 hidden md:block">
              <Search
                className="w-4 h-4 text-[#5C6B7E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder={t({ en: 'Jump to section...', id: 'Cari bagian...' })}
                aria-label="Quick navigation search"
                className="w-full pl-9 pr-3 py-2 text-[13.5px] bg-[#F7F8FA] border border-[#E3E8EF] rounded-lg text-[#101B2B] placeholder:text-[#8A97A8] focus:outline-none focus:bg-white focus:border-[#1769C2] transition-colors"
              />
              {searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-11 bg-white border border-[#E3E8EF] rounded-xl shadow-lg z-40 py-1.5 overflow-hidden">
                  {searchMatches.map((m) => (
                    <button
                      key={m.to}
                      type="button"
                      onClick={() => {
                        navigate(m.to);
                        setQuickSearch('');
                      }}
                      className="w-full px-3.5 py-2 text-left text-[13.5px] text-[#101B2B] hover:bg-[#EAF2FC] hover:text-[#1769C2] cursor-pointer transition-colors"
                    >
                      {t(m.label)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative p-2 text-[#5C6B7E] hover:text-[#101B2B] hover:bg-[#F7F8FA] rounded-lg transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-4 h-4 px-1 flex items-center justify-center bg-[#1769C2] text-white font-mono text-[10px] rounded-full tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <Link
              to="/app/ai-assistants"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-display font-semibold text-white bg-[#1769C2] hover:bg-[#1256A1] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>{t({ en: 'Ask AI', id: 'Tanya AI' })}</span>
            </Link>

            {notifOpen && (
              <div
                className="absolute right-0 top-12 w-80 bg-white border border-[#E3E8EF] rounded-xl shadow-xl z-30 overflow-hidden"
                role="dialog"
                aria-label="Notifications"
              >
                <div className="px-4 py-3 border-b border-[#E3E8EF] flex items-center justify-between">
                  <span className="font-display text-[13.5px] font-semibold text-[#101B2B]">
                    Notifications
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                    }
                    className="text-[12px] font-medium text-[#1769C2] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="divide-y divide-[#F0F3F7] max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 type-meta ${n.unread ? 'bg-[#EAF2FC]/50' : 'bg-white'}`}
                    >
                      <p className="font-semibold text-[#101B2B]">{n.title}</p>
                      <p className="mt-0.5 text-[#5C6B7E] leading-relaxed">{n.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto">
          {error && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-xl border border-red-200 bg-red-50 text-red-800 type-body-sm flex items-start justify-between gap-3"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={clearError}
                className="text-xs font-semibold underline shrink-0 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Create Organization Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101B2B]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Create New Organization"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#E3E8EF] rounded-2xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="type-card-title text-[#101B2B]">
                {t({ en: 'Create Organization', id: 'Buat Organisasi Baru' })}
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-[#5C6B7E] hover:bg-[#F7F8FA] rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleCreateOrganization(e)} className="space-y-4">
              <div>
                <label htmlFor="new-org-name" className="block type-label text-[#101B2B]">
                  Organization Name
                </label>
                <input
                  id="new-org-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="e.g., PT Nusantara Mandiri"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-[14.5px] border border-[#D4DCE6] rounded-lg focus:outline-none focus:border-[#1769C2]"
                />
              </div>

              <div>
                <label htmlFor="new-org-type" className="block type-label text-[#101B2B]">
                  Account Type
                </label>
                <select
                  id="new-org-type"
                  value={newAccountType}
                  onChange={(e) => setNewAccountType(e.target.value as AccountType)}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-[14.5px] border border-[#D4DCE6] rounded-lg bg-white focus:outline-none focus:border-[#1769C2]"
                >
                  <option value="personal">Personal / Pilot</option>
                  <option value="enterprise">Company / Enterprise</option>
                </select>
              </div>

              <div>
                <label htmlFor="new-org-sector" className="block type-label text-[#101B2B]">
                  Industry Sector
                </label>
                <select
                  id="new-org-sector"
                  value={newSector}
                  onChange={(e) => setNewSector(e.target.value)}
                  className="mt-1.5 w-full px-3.5 py-2.5 text-[14.5px] border border-[#D4DCE6] rounded-lg bg-white focus:outline-none focus:border-[#1769C2]"
                >
                  <option value="Technology & Digital Services">Technology &amp; Digital Services</option>
                  <option value="Trading & Distribution">Trading &amp; Distribution</option>
                  <option value="Logistics & Supply Chain">Logistics &amp; Supply Chain</option>
                  <option value="Manufacturing & Industrial">Manufacturing &amp; Industrial</option>
                  <option value="Energy & Utilities">Energy &amp; Utilities</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#3A4859] bg-[#F7F8FA] border border-[#E3E8EF] hover:bg-[#EAF2FC] rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 type-button text-white bg-[#1769C2] hover:bg-[#1256A1] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {creating ? 'Creating...' : 'Create Organization'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
