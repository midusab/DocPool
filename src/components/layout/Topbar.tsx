import { useMemo, useRef, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  Settings,
  CreditCard,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useFileBridge } from '../../context/FileBridgeContext';
import { formatRelativeTime } from '../../lib/utils';
import { FileTypeIcon } from '../assets/FileTypeIcon';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_META: Record<string, { section: string; title: string }> = {
  '/dashboard': { section: 'Workspace', title: 'Overview' },
  '/assets': { section: 'Workspace', title: 'Assets' },
  '/upload': { section: 'Workspace', title: 'Upload files' },
  '/collections': { section: 'Workspace', title: 'Collections' },
  '/conversions': { section: 'Infrastructure', title: 'Conversion Studio' },
  '/jobs': { section: 'Infrastructure', title: 'Processing jobs' },
  '/storage': { section: 'Infrastructure', title: 'Storage' },
  '/developers': { section: 'Infrastructure', title: 'API & Developers' },
  '/analytics': { section: 'Management', title: 'Usage & Analytics' },
  '/api-keys': { section: 'Management', title: 'API Keys' },
  '/webhooks': { section: 'Management', title: 'Webhooks' },
  '/settings': { section: 'Management', title: 'Settings' },
  '/docs': { section: 'Resources', title: 'Documentation' },
};

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { state, activeWorkspace, globalSearch, setGlobalSearch, api, signOut } =
    useFileBridge();

  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [wsOpen, setWsOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement | null>(null);
  const rightMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (
        rightMenuRef.current &&
        !rightMenuRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
        setWsOpen(false);
        setUserOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Resolve breadcrumb dynamically including Asset Details route
  const breadcrumb = useMemo(() => {
    if (location.pathname.startsWith('/assets/')) {
      const assetId = location.pathname.replace('/assets/', '');
      const asset = state.assets.find((a) => a.id === assetId);
      return {
        section: 'Assets',
        sectionLink: '/assets',
        title: asset ? asset.filename : assetId,
      };
    }
    const meta = ROUTE_META[location.pathname] ?? {
      section: 'Workspace',
      title: 'Overview',
    };
    return { section: meta.section, sectionLink: null, title: meta.title };
  }, [location.pathname, state.assets]);

  const searchMatches = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    return state.assets
      .filter(
        (a) =>
          a.filename.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.format.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [globalSearch, state.assets]);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      {/* Left: Mobile trigger + Breadcrumb & Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#0B172A] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-sm"
        >
          {breadcrumb.sectionLink ? (
            <Link
              to={breadcrumb.sectionLink}
              className="hidden text-slate-500 hover:text-[#0B172A] sm:inline whitespace-nowrap"
            >
              {breadcrumb.section}
            </Link>
          ) : (
            <span className="hidden text-slate-400 sm:inline whitespace-nowrap">
              {breadcrumb.section}
            </span>
          )}
          <ChevronRight
            className="hidden h-3.5 w-3.5 shrink-0 text-slate-300 sm:inline"
            aria-hidden="true"
          />
          <span className="truncate font-semibold text-[#0B172A]">
            {breadcrumb.title}
          </span>
        </nav>
      </div>

      {/* Center: Global Search */}
      <div ref={searchRef} className="relative hidden max-w-md flex-1 md:block">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={globalSearch}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => setGlobalSearch(e.target.value)}
          placeholder="Search assets, permanent IDs (ast_...), or formats..."
          aria-label="Global asset search"
          className="h-8.5 w-full rounded-md border border-slate-200 bg-slate-50/80 pl-8.5 pr-8 text-xs text-[#0B172A] placeholder:text-slate-400 transition-colors focus:border-[#1E90FF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/15"
        />
        {globalSearch && (
          <button
            type="button"
            onClick={() => setGlobalSearch('')}
            aria-label="Clear global search"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#0B172A]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {searchFocused && globalSearch.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
            {searchMatches.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {searchMatches.map((asset) => (
                  <li key={asset.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        setGlobalSearch('');
                        navigate(`/assets/${asset.id}`);
                      }}
                      className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
                    >
                      <FileTypeIcon format={asset.format} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#0B172A]">
                          {asset.filename}
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {asset.id} · {asset.representations.length} formats
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-3.5 py-4 text-center text-xs text-slate-500">
                No assets match &ldquo;{globalSearch}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Workspace Selector + Notifications + User Avatar */}
      <div
        ref={rightMenuRef}
        className="flex shrink-0 items-center gap-2 sm:gap-2.5"
      >
        {/* Workspace selector */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => {
              setWsOpen((v) => !v);
              setNotifOpen(false);
              setUserOpen(false);
            }}
            className="flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-[#0B172A] transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <span className="max-w-[140px] truncate">{activeWorkspace.name}</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </button>

          {wsOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-60 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
              <p className="px-2 py-1 text-[11px] font-medium text-slate-400">
                Workspaces
              </p>
              {state.workspaces.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    api.setActiveWorkspace(ws.id);
                    setWsOpen(false);
                    toast.success(`Switched to ${ws.name}`);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-xs transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0B172A]">{ws.name}</p>
                    <p className="truncate font-mono text-[10px] text-slate-400">
                      {ws.region}
                    </p>
                  </div>
                  {ws.id === activeWorkspace.id && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#1E90FF]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setWsOpen(false);
              setUserOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B172A]"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1E90FF] px-1 font-mono text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-80 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
                <span className="text-xs font-semibold text-[#0B172A]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => api.markAllNotificationsRead()}
                    className="text-[11px] font-medium text-[#1E90FF] hover:text-[#1076DB]"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                {state.notifications.map((n) => (
                  <li
                    key={n.id}
                    className={`px-3.5 py-2.5 ${n.read ? 'bg-white' : 'bg-blue-50/35'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#0B172A]">
                        {n.title}
                      </p>
                      <span className="shrink-0 font-mono text-[10px] text-slate-400">
                        {formatRelativeTime(n.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                      {n.message}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* User Avatar Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setUserOpen((v) => !v);
              setNotifOpen(false);
              setWsOpen(false);
            }}
            aria-label="User account menu"
            className="flex h-8 w-8 items-center justify-center rounded-md bg-[#0B172A] text-xs font-semibold text-white transition-colors hover:bg-[#13223D]"
          >
            {state.user.initials}
          </button>

          {userOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-56 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
              <div className="border-b border-slate-100 px-2.5 py-2">
                <p className="truncate text-xs font-semibold text-[#0B172A]">
                  {state.user.name}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  {state.user.email}
                </p>
              </div>
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserOpen(false);
                    navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-[#0B172A]"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Workspace settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserOpen(false);
                    navigate('/settings?tab=billing');
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-[#0B172A]"
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>Billing &amp; subscription</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    api.resetDemoData();
                    setUserOpen(false);
                    toast.info('Demonstration workspace reset to defaults');
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 hover:text-[#0B172A]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset demo data</span>
                </button>
              </div>
              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserOpen(false);
                    signOut();
                    navigate('/signin');
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
