import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  ChevronsUpDown,
  Code2,
  Files,
  FolderKanban,
  HardDrive,
  HelpCircle,
  KeyRound,
  LayoutDashboard,
  RefreshCw,
  Settings,
  Upload,
  Webhook,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';
import { useFileBridge } from '../../context/FileBridgeContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSupport: () => void;
}

const NAV_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/assets', label: 'Assets', icon: Files },
      { to: '/upload', label: 'Upload files', icon: Upload },
      { to: '/collections', label: 'Collections', icon: FolderKanban },
    ],
  },
  {
    label: 'Infrastructure',
    items: [
      { to: '/conversions', label: 'Conversions', icon: RefreshCw },
      { to: '/jobs', label: 'Processing jobs', icon: Activity },
      { to: '/storage', label: 'Storage', icon: HardDrive },
      { to: '/developers', label: 'API & Developers', icon: Code2 },
    ],
  },
  {
    label: 'Management',
    items: [
      { to: '/analytics', label: 'Usage & Analytics', icon: BarChart3 },
      { to: '/api-keys', label: 'API Keys', icon: KeyRound },
      { to: '/webhooks', label: 'Webhooks', icon: Webhook },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  onOpenSupport,
}: SidebarProps) {
  const { state, activeWorkspace, api } = useFileBridge();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const activeJobsCount = state.jobs.filter(
    (j) => j.status === 'processing' || j.status === 'queued'
  ).length;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between border-b border-slate-200/80 px-4">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 focus-visible:outline-none"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0B172A] text-white">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 7.5C4 6.12 5.12 5 6.5 5H17.5C18.88 5 20 6.12 20 7.5V9.5H4V7.5Z"
                fill="#1E90FF"
              />
              <path
                d="M4 12.5H20V16.5C20 17.88 18.88 19 17.5 19H6.5C5.12 19 4 17.88 4 16.5V12.5Z"
                stroke="white"
                strokeWidth="1.8"
              />
              <path d="M9 15.75H15" stroke="#1E90FF" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-[#0B172A] whitespace-nowrap">
            DocPool
          </span>
        </NavLink>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-[#0B172A] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Navigation Groups */}
      <nav
        aria-label="Primary workspace navigation"
        className="flex-1 space-y-5 overflow-y-auto px-3 py-4"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wide text-slate-400">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center justify-between gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors whitespace-nowrap',
                          isActive
                            ? 'bg-slate-100 text-[#0B172A]'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B172A]'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex min-w-0 items-center gap-2.5">
                            <Icon
                              className={cn(
                                'h-4 w-4 shrink-0',
                                isActive ? 'text-[#1E90FF]' : 'text-slate-400'
                              )}
                              aria-hidden="true"
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.to === '/jobs' && activeJobsCount > 0 && (
                            <span className="font-mono text-[11px] font-semibold tabular-nums text-[#1E90FF]">
                              {activeJobsCount}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Utility Links + User Profile & Workspace Switcher */}
      <div className="border-t border-slate-200/80 px-3 py-3">
        <div className="space-y-0.5 pb-3">
          <NavLink
            to="/docs"
            onClick={onCloseMobile}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap',
                isActive
                  ? 'bg-slate-100 text-[#0B172A]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B172A]'
              )
            }
          >
            <BookOpen className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>Documentation</span>
          </NavLink>
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenSupport();
            }}
            className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0B172A]"
          >
            <HelpCircle className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <span>Help &amp; Support</span>
          </button>
        </div>

        {/* User profile & workspace switcher */}
        <div className="relative border-t border-slate-100 pt-2.5">
          {switcherOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1.5 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg">
              <p className="px-2 py-1 text-[11px] font-medium text-slate-400">
                Switch workspace
              </p>
              {state.workspaces.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    api.setActiveWorkspace(ws.id);
                    setSwitcherOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                    ws.id === activeWorkspace.id
                      ? 'bg-slate-100 font-medium text-[#0B172A]'
                      : 'text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <span className="truncate">{ws.name}</span>
                  <span className="font-mono text-[10px] text-slate-400">
                    {ws.plan}
                  </span>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setSwitcherOpen((v) => !v)}
            className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-slate-50"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0B172A] text-xs font-semibold text-white">
              {state.user.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0B172A]">
                {state.user.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {activeWorkspace.name}
              </p>
            </div>
            <ChevronsUpDown
              className="h-3.5 w-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/90 bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0B172A]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
