import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { RouteId } from '../types/jurivex';
import { JurivexLogo } from './JurivexLogo';

interface WorkspaceShellProps {
  breadcrumb: string;
  searchPlaceholder?: string;
  children: React.ReactNode;
  sidebarExtra?: React.ReactNode;
}

interface NavItem {
  id: RouteId | 'reports' | 'account-settings' | 'signout';
  label: string;
  icon: string;
}

const MAIN_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'library', label: 'Documents', icon: 'folder_open' },
  { id: 'upload', label: 'Upload Document', icon: 'upload_file' },
  { id: 'analysis', label: 'Analysis Results', icon: 'analytics' },
  { id: 'assistant', label: 'Ask Jurivex', icon: 'forum' },
  { id: 'version-history', label: 'Version History', icon: 'history' },
  { id: 'comparison', label: 'Compare Versions', icon: 'compare_arrows' },
  { id: 'reports', label: 'Reports', icon: 'summarize' },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'members', label: 'Workspace Members', icon: 'group' },
  { id: 'settings', label: 'Workspace Settings', icon: 'settings' },
];

const ACCOUNT_NAV: NavItem[] = [
  { id: 'account-settings', label: 'Account Settings', icon: 'manage_accounts' },
  { id: 'signout', label: 'Sign Out', icon: 'logout' },
];

export function WorkspaceShell({
  breadcrumb,
  searchPlaceholder = 'Search documents, clauses, or findings...',
  children,
  sidebarExtra,
}: WorkspaceShellProps) {
  const {
    route,
    navigate,
    user,
    workspaces,
    activeWorkspace,
    selectWorkspace,
    signOut,
    globalSearchQuery,
    setGlobalSearchQuery,
    setAccountModalOpen,
    setHelpModalOpen,
    setReportsModalOpen,
    pushToast,
  } = useApp();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wsDropdownOpen, setWsDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState([
    { id: 'n1', title: 'High-risk finding flagged in MSA v3.0', time: '14 mins ago', route: 'finding-details' as RouteId },
    { id: 'n2', title: 'AI Analysis completed: Employment Agreement.docx', time: '2 hours ago', route: 'analysis' as RouteId },
    { id: 'n3', title: 'Marcus Thorne requested review on FND-0042', time: 'Yesterday', route: 'finding-details' as RouteId },
  ]);

  const handleNavClick = (id: NavItem['id']) => {
    setMobileMenuOpen(false);
    if (id === 'reports') {
      setReportsModalOpen(true);
      return;
    }
    if (id === 'account-settings') {
      setAccountModalOpen(true);
      return;
    }
    if (id === 'signout') {
      signOut();
      return;
    }
    navigate(id);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('library', { searchQuery: globalSearchQuery });
  };

  const isActiveNav = (id: NavItem['id']) => {
    if (id === route) return true;
    if (id === 'library' && route === 'document-details') return true;
    if (id === 'analysis' && route === 'finding-details') return true;
    return false;
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 flex items-center justify-between border-b border-light-outline-variant/40 shrink-0">
        <JurivexLogo
          compact={!isMobile && sidebarCollapsed}
          onClick={() => navigate('dashboard')}
        />
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
            aria-label="Close navigation menu"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="hidden lg:inline-flex p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <span className="material-symbols-outlined text-[19px]">
              {sidebarCollapsed ? 'dock_to_right' : 'dock_to_left'}
            </span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <nav aria-label="Workspace navigation" className="space-y-1">
          {MAIN_NAV.map((item) => {
            const active = isActiveNav(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-label-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-brand-navy text-white font-semibold'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary'
                }`}
              >
                <span className={`material-symbols-outlined text-[19px] shrink-0 ${active ? 'text-brand-brass' : ''}`}>
                  {item.icon}
                </span>
                {(!sidebarCollapsed || isMobile) && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {(!sidebarCollapsed || isMobile) && sidebarExtra && (
          <div className="pt-3 border-t border-light-outline-variant/40">{sidebarExtra}</div>
        )}

        <div className="pt-3 border-t border-light-outline-variant/40 space-y-1">
          {(!sidebarCollapsed || isMobile) && (
            <p className="px-3 pb-1 font-label text-label-sm uppercase tracking-wider text-light-outline">
              Administration
            </p>
          )}
          {ADMIN_NAV.map((item) => {
            const active = isActiveNav(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded text-label-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-brand-navy text-white font-semibold'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary'
                }`}
              >
                <span className={`material-symbols-outlined text-[19px] shrink-0 ${active ? 'text-brand-brass' : ''}`}>
                  {item.icon}
                </span>
                {(!sidebarCollapsed || isMobile) && <span>{item.label}</span>}
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-light-outline-variant/40 space-y-1">
          {(!sidebarCollapsed || isMobile) && (
            <p className="px-3 pb-1 font-label text-label-sm uppercase tracking-wider text-light-outline">
              Account
            </p>
          )}
          {ACCOUNT_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded text-label-lg text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary transition-colors whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[19px] shrink-0">{item.icon}</span>
              {(!sidebarCollapsed || isMobile) && <span>{item.label}</span>}
            </button>
          ))}
        </div>
      </div>

      {(!sidebarCollapsed || isMobile) && (
        <div className="p-3 border-t border-light-outline-variant/40 bg-light-surface-container-low/70 shrink-0">
          <button
            type="button"
            onClick={() => navigate('workspaces')}
            className="w-full flex items-center justify-between px-3 py-2 rounded border border-light-outline-variant/60 bg-white hover:border-brand-navy/40 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-[18px] text-brand-brass shrink-0">
                {activeWorkspace.icon}
              </span>
              <span className="truncate text-label-md font-semibold text-light-primary">{activeWorkspace.name}</span>
            </span>
            <span className="material-symbols-outlined text-[16px] text-light-outline shrink-0">swap_horiz</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-background text-light-on-background">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-light-surface-container-lowest border-r border-light-outline-variant/50 sticky top-0 h-screen shrink-0 transition-all duration-state-change ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-brand-navy/50 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-light-surface-container-lowest h-full shadow-2xl z-10">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 sticky top-0 z-30 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant/50 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded border border-light-outline-variant/60 text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              aria-label="Open menu"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            {/* Workspace Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setWsDropdownOpen((v) => !v);
                  setUserDropdownOpen(false);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded border border-light-outline-variant/60 bg-white hover:border-brand-navy/40 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[17px] text-brand-brass">
                  {activeWorkspace.icon}
                </span>
                <span className="text-label-lg font-semibold text-light-primary">{activeWorkspace.name}</span>
                <span className="material-symbols-outlined text-[16px] text-light-outline">expand_more</span>
              </button>

              {wsDropdownOpen && (
                <div className="absolute left-0 mt-2 w-72 rounded-md bg-white border border-light-outline-variant/60 dashboard-shadow py-2 z-40">
                  <div className="px-3 py-1.5 text-label-sm uppercase tracking-wider text-light-outline">
                    Switch Workspace
                  </div>
                  {workspaces.map((ws) => (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => {
                        setWsDropdownOpen(false);
                        selectWorkspace(ws.id);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between text-left hover:bg-light-surface-container transition-colors cursor-pointer ${
                        ws.id === activeWorkspace.id ? 'bg-light-surface-container-low' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="material-symbols-outlined text-[18px] text-brand-navy">{ws.icon}</span>
                        <span className="truncate">
                          <span className="block text-label-lg font-semibold text-light-primary truncate">
                            {ws.name}
                          </span>
                          <span className="block text-body-sm text-light-on-surface-variant truncate">
                            {ws.type} • {ws.role}
                          </span>
                        </span>
                      </span>
                      {ws.id === activeWorkspace.id && (
                        <span className="material-symbols-outlined text-[18px] text-success">check</span>
                      )}
                    </button>
                  ))}
                  <div className="border-t border-light-outline-variant/40 mt-1 pt-1 px-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWsDropdownOpen(false);
                        navigate('workspaces');
                      }}
                      className="w-full px-2 py-1.5 rounded text-left text-label-md font-medium text-brand-navy hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">grid_view</span>
                      View All Workspaces
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2 text-body-sm text-light-outline min-w-0">
              <span>/</span>
              <span className="font-medium text-light-on-surface-variant truncate">{breadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
              <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-64 xl:w-80 pl-9 pr-3 py-1.5 rounded border border-light-outline-variant/60 bg-light-surface-container-low text-body-sm text-light-primary placeholder:text-light-outline focus:outline-none focus:border-brand-navy focus:bg-white transition-colors"
              />
            </form>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setWsDropdownOpen(false);
                  setUserDropdownOpen(false);
                }}
                className="relative p-2 rounded border border-light-outline-variant/50 bg-white text-light-on-surface-variant hover:text-light-primary hover:border-brand-navy/40 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-brass" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-md bg-white border border-light-outline-variant/60 dashboard-shadow py-2 z-40">
                  <div className="px-3.5 py-2 flex items-center justify-between border-b border-light-outline-variant/40">
                    <span className="font-title text-label-lg font-semibold text-light-primary">
                      Workspace Alerts
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setUnreadNotifs([]);
                        pushToast('All notifications marked read.');
                      }}
                      className="text-label-md text-brand-brass hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  {unreadNotifs.length === 0 ? (
                    <div className="px-4 py-6 text-center text-body-sm text-light-outline">
                      You are all caught up.
                    </div>
                  ) : (
                    unreadNotifs.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(n.route);
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-light-surface-container-low border-b last:border-b-0 border-light-outline-variant/30 cursor-pointer"
                      >
                        <p className="text-body-sm font-medium text-light-primary">{n.title}</p>
                        <p className="text-label-md text-light-outline mt-0.5">{n.time}</p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Help */}
            <button
              type="button"
              onClick={() => setHelpModalOpen(true)}
              className="p-2 rounded border border-light-outline-variant/50 bg-white text-light-on-surface-variant hover:text-light-primary hover:border-brand-navy/40 transition-colors cursor-pointer"
              aria-label="Help & Documentation"
            >
              <span className="material-symbols-outlined text-[20px]">help_outline</span>
            </button>

            {/* User Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserDropdownOpen((v) => !v);
                  setWsDropdownOpen(false);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded border border-light-outline-variant/50 bg-white hover:border-brand-navy/40 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded bg-brand-navy text-white font-label text-label-md font-semibold flex items-center justify-center">
                  {user.initials}
                </span>
                <span className="hidden sm:inline text-label-lg font-medium text-light-primary whitespace-nowrap">
                  {user.name}
                </span>
                <span className="material-symbols-outlined text-[16px] text-light-outline">expand_more</span>
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-md bg-white border border-light-outline-variant/60 dashboard-shadow py-2 z-40">
                  <div className="px-3.5 py-2 border-b border-light-outline-variant/40">
                    <p className="text-label-lg font-semibold text-light-primary">{user.name}</p>
                    <p className="text-body-sm text-light-on-surface-variant truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      navigate('workspaces');
                    }}
                    className="w-full px-3.5 py-2 text-left text-body-sm text-light-primary hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]">swap_horiz</span>
                    Switch Workspace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      setAccountModalOpen(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-body-sm text-light-primary hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]">manage_accounts</span>
                    Account Settings
                  </button>
                  <div className="border-t border-light-outline-variant/40 my-1" />
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      signOut();
                    }}
                    className="w-full px-3.5 py-2 text-left text-body-sm text-light-error hover:bg-light-error-container/30 flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]">logout</span>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
