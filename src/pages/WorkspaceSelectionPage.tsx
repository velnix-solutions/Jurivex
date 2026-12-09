import React, { useMemo, useState } from 'react';
import { JurivexLogo } from '../components/JurivexLogo';
import { useApp } from '../context/AppContext';
import { Workspace } from '../types/jurivex';

export function WorkspaceSelectionPage() {
  const {
    user,
    workspaces,
    documents,
    selectWorkspace,
    createWorkspace,
    navigate,
    signOut,
    setAccountModalOpen,
  } = useApp();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [profileOpen, setProfileOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newOrg, setNewOrg] = useState(user.organization);
  const [newType, setNewType] = useState<Workspace['type']>('Legal Team');

  const filteredWorkspaces = useMemo(() => {
    return workspaces.filter((w) => {
      const matchType = typeFilter === 'All' || w.type === typeFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.organization.toLowerCase().includes(q) ||
        w.type.toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [workspaces, search, typeFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createWorkspace({
      name: newName.trim(),
      organization: newOrg.trim() || user.organization,
      type: newType,
    });
    setCreateOpen(false);
    setNewName('');
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col">
      {/* Top Bar */}
      <header className="h-16 bg-white border-b border-light-outline-variant/50 px-6 lg:px-10 flex items-center justify-between">
        <JurivexLogo showSubBrand onClick={() => navigate('landing')} />

        <div className="flex items-center gap-3 relative">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-brand-navy text-white text-label-lg font-medium hover:bg-light-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>New Workspace</span>
          </button>

          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded border border-light-outline-variant/60 bg-white hover:border-brand-navy/40 cursor-pointer"
          >
            <span className="w-7 h-7 rounded bg-brand-navy text-white text-label-md font-semibold flex items-center justify-center">
              {user.initials}
            </span>
            <span className="text-label-lg font-medium text-light-primary hidden sm:inline">{user.name}</span>
            <span className="material-symbols-outlined text-[16px] text-light-outline">expand_more</span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 w-56 rounded-md bg-white border border-light-outline-variant/60 dashboard-shadow py-2 z-30">
              <div className="px-3.5 py-2 border-b border-light-outline-variant/40">
                <p className="text-label-lg font-semibold text-light-primary">{user.name}</p>
                <p className="text-body-sm text-light-on-surface-variant truncate">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setAccountModalOpen(true);
                }}
                className="w-full px-3.5 py-2 text-left text-body-sm hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[17px]">manage_accounts</span>
                Account Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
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
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-14 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
              Workspace Portal
            </p>
            <h1 className="font-headline text-headline-lg text-light-primary">
              Select a Legal Workspace
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Each workspace maintains isolated contracts, AI findings, and member permissions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="sm:hidden inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-medium"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Create Workspace</span>
          </button>
        </div>

        {/* Search & Type Filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined text-[19px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workspaces by name or organization..."
              className="w-full pl-10 pr-3.5 py-2 rounded border border-light-outline-variant bg-white text-body-sm focus:outline-none focus:border-brand-navy"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {['All', 'Legal Team', 'Legal Operations', 'Personal'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded text-label-md font-medium border transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-brand-navy text-white border-brand-navy'
                    : 'bg-white text-light-on-surface-variant border-light-outline-variant hover:border-brand-navy/50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Workspaces Grid */}
        {filteredWorkspaces.length === 0 ? (
          <div className="p-12 rounded-md bg-white border border-light-outline-variant/60 text-center space-y-3">
            <span className="material-symbols-outlined text-[36px] text-light-outline">folder_off</span>
            <h2 className="font-title text-title-lg text-light-primary">No matching workspaces</h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Adjust your search filter or create a dedicated workspace for your team.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkspaces.map((ws) => {
              const docCount = documents.filter((d) => d.workspaceId === ws.id).length;
              return (
                <div
                  key={ws.id}
                  className="bg-white rounded-md border border-light-outline-variant/70 panel-shadow p-6 flex flex-col justify-between gap-5 hover:border-brand-navy/50 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-11 h-11 rounded bg-brand-navy/5 text-brand-navy flex items-center justify-center">
                        <span className="material-symbols-outlined text-[24px]">{ws.icon}</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded bg-light-surface-container text-label-md font-semibold text-brand-navy">
                        {ws.role}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-headline text-headline-sm text-light-primary">{ws.name}</h2>
                      <p className="text-body-sm text-light-on-surface-variant mt-0.5">{ws.organization}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-light-outline-variant/40 text-body-sm">
                      <div>
                        <p className="text-label-md text-light-outline">Documents</p>
                        <p className="font-semibold text-light-primary tabular-nums">{docCount} active files</p>
                      </div>
                      <div>
                        <p className="text-label-md text-light-outline">Members</p>
                        <p className="font-semibold text-light-primary tabular-nums">{ws.memberCount} seats</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <p className="text-label-md text-light-outline">Last accessed: {ws.lastAccessed}</p>
                    <button
                      type="button"
                      onClick={() => selectWorkspace(ws.id)}
                      className="w-full py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Open Workspace</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="py-5 px-6 border-t border-light-outline-variant/40 text-center text-body-sm text-light-outline">
        © 2024 Jurivex AI by Velnix Solutions • Enterprise Legal Workspaces
      </footer>

      {/* Create New Workspace Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant/70 dashboard-shadow p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-headline text-headline-sm text-light-primary">Create New Workspace</h3>
                <p className="text-body-sm text-light-on-surface-variant mt-1">
                  Provision an isolated legal environment for a new team or practice group.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-light-outline hover:text-light-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Workspace Name
                </label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., M&A Diligence Room"
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Workspace Type
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as Workspace['type'])}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white focus:outline-none focus:border-brand-navy"
                >
                  <option value="Legal Team">Legal Team</option>
                  <option value="Legal Operations">Legal Operations</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Organization
                </label>
                <input
                  value={newOrg}
                  onChange={(e) => setNewOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
                >
                  Create Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
