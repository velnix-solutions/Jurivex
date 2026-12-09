import React, { useEffect, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';
import { WorkspaceSettingsData } from '../types/jurivex';

const CATEGORIES = [
  { id: 'general', label: 'General', icon: 'tune' },
  { id: 'profile', label: 'Workspace Profile', icon: 'badge' },
  { id: 'documents', label: 'Document Preferences', icon: 'folder_managed' },
  { id: 'ai', label: 'AI Analysis Preferences', icon: 'psychology' },
  { id: 'notifications', label: 'Notifications', icon: 'notifications_active' },
  { id: 'privacy', label: 'Privacy & Data', icon: 'shield_lock' },
  { id: 'access', label: 'Access & Permissions', icon: 'admin_panel_settings' },
  { id: 'danger', label: 'Danger Zone', icon: 'warning' },
] as const;

export function WorkspaceSettingsPage() {
  const {
    activeWorkspace,
    updateWorkspaceSettings,
    transferWorkspaceOwnership,
    deleteWorkspace,
    pushToast,
  } = useApp();

  const [activeCat, setActiveCat] = useState<(typeof CATEGORIES)[number]['id']>('general');
  const [draft, setDraft] = useState<WorkspaceSettingsData>(activeWorkspace.settings);
  const [dirty, setDirty] = useState(false);

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferEmail, setTransferEmail] = useState('elena.vance@examplecorp.com');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    setDraft(activeWorkspace.settings);
    setDirty(false);
  }, [activeWorkspace.id, activeWorkspace.settings]);

  const patch = (updates: Partial<WorkspaceSettingsData>) => {
    setDraft((prev) => ({ ...prev, ...updates }));
    setDirty(true);
  };

  const handleSave = () => {
    updateWorkspaceSettings(activeWorkspace.id, draft);
    setDirty(false);
  };

  const handleReset = () => {
    setDraft(activeWorkspace.settings);
    setDirty(false);
    pushToast('Reverted unsaved workspace changes.');
  };

  return (
    <WorkspaceShell breadcrumb="Workspace Settings">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-headline text-headline-lg text-light-primary">Workspace Settings</h1>
              {dirty && (
                <span className="px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-label-md font-semibold">
                  Unsaved Changes
                </span>
              )}
            </div>
            <p className="text-body-sm text-light-on-surface-variant">
              Configure governance, default AI extraction preferences, notifications, and workspace security.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={!dirty}
              onClick={handleReset}
              className="px-4 py-2 rounded border border-light-outline-variant bg-white text-label-lg disabled:opacity-50 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary cursor-pointer"
            >
              Save Settings
            </button>
          </div>
        </div>

        {/* 12-Col Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Category Nav */}
          <div className="lg:col-span-3 p-3 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`w-full px-3 py-2 rounded flex items-center gap-2.5 text-label-lg transition-colors cursor-pointer ${
                  activeCat === cat.id
                    ? cat.id === 'danger'
                      ? 'bg-light-error text-white font-semibold'
                      : 'bg-brand-navy text-white font-semibold'
                    : cat.id === 'danger'
                    ? 'text-light-error hover:bg-light-error-container/30'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-9 p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-6">
            {activeCat === 'general' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">General Workspace Settings</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md font-medium mb-1">Workspace Name</label>
                    <input
                      value={draft.workspaceName}
                      onChange={(e) => patch({ workspaceName: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-label-md font-medium mb-1">Organization Name</label>
                    <input
                      value={draft.organizationName}
                      onChange={(e) => patch({ organizationName: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-label-md font-medium mb-1">Timezone</label>
                    <select
                      value={draft.timezone}
                      onChange={(e) => patch({ timezone: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>UTC-05:00 Eastern Time (US &amp; Canada)</option>
                      <option>UTC-08:00 Pacific Time (US &amp; Canada)</option>
                      <option>UTC+00:00 London (GMT)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-label-md font-medium mb-1">Date Format</label>
                    <select
                      value={draft.dateFormat}
                      onChange={(e) => patch({ dateFormat: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>MMM DD, YYYY (e.g. Oct 24, 2024)</option>
                      <option>YYYY-MM-DD (ISO 8601)</option>
                      <option>DD/MM/YYYY</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-label-md font-medium mb-1">Workspace Description</label>
                  <textarea
                    rows={3}
                    value={draft.description}
                    onChange={(e) => patch({ description: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                  />
                </div>
              </div>
            )}

            {activeCat === 'profile' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Workspace Profile &amp; Branding</h2>
                <div className="flex items-center gap-4 p-4 rounded bg-light-surface-container-low border border-light-outline-variant/50">
                  <div className="w-14 h-14 rounded bg-brand-navy text-white font-headline text-headline-sm flex items-center justify-center">
                    {draft.hasCustomLogo ? 'EX' : draft.workspaceName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-label-lg font-semibold text-light-primary">Organization Emblem</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => patch({ hasCustomLogo: true })}
                        className="px-3 py-1 rounded bg-brand-navy text-white text-label-md cursor-pointer"
                      >
                        Upload Custom Logo
                      </button>
                      {draft.hasCustomLogo && (
                        <button
                          type="button"
                          onClick={() => patch({ hasCustomLogo: false })}
                          className="px-3 py-1 rounded border border-light-outline-variant text-label-md cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md font-medium mb-1">Industry Vertical</label>
                    <input
                      value={draft.industry}
                      onChange={(e) => patch({ industry: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-label-md font-medium mb-1">Legal Contact Email</label>
                    <input
                      value={draft.contactEmail}
                      onChange={(e) => patch({ contactEmail: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeCat === 'documents' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Document Preferences</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md font-medium mb-1">Default Folder</label>
                    <select
                      value={draft.defaultDocFolder}
                      onChange={(e) => patch({ defaultDocFolder: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>Contracts</option>
                      <option>NDAs</option>
                      <option>Employment</option>
                      <option>Vendor Agreements</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-label-md font-medium mb-1">Retention Policy</label>
                    <select
                      value={draft.retentionPolicy}
                      onChange={(e) => patch({ retentionPolicy: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>7 Years (Corporate Archive)</option>
                      <option>5 Years</option>
                      <option>Indefinite Retention</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeCat === 'ai' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">AI Analysis Preferences</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md font-medium mb-1">Default Review Depth</label>
                    <select
                      value={draft.aiMode}
                      onChange={(e) => patch({ aiMode: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>Balanced Review</option>
                      <option>Strict Policy Audit</option>
                      <option>Rapid Executive Summary</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-label-md font-medium mb-1">Summary Format</label>
                    <select
                      value={draft.summaryFormat}
                      onChange={(e) => patch({ summaryFormat: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>Executive Summary + Risk Breakdown</option>
                      <option>Detailed Clause Matrix</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  {(
                    [
                      ['clauseExtraction', 'Automatic Clause Extraction'],
                      ['riskIdentification', 'Policy Risk Tier Identification'],
                      ['obligationDetection', 'Party Obligation & Deadline Detection'],
                      ['displaySourceCitations', 'Always Require Inline Source Citations'],
                      ['humanReviewReminder', 'Display Counsel Sign-Off Reminder Banner'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="flex items-center justify-between p-3 rounded bg-light-surface-container-low/60 cursor-pointer">
                      <span className="text-body-sm font-medium text-light-primary">{label}</span>
                      <input
                        type="checkbox"
                        checked={draft.aiToggles[key]}
                        onChange={(e) =>
                          patch({ aiToggles: { ...draft.aiToggles, [key]: e.target.checked } })
                        }
                        className="w-4 h-4 accent-brand-navy"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {activeCat === 'notifications' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Notification Matrix</h2>
                <div className="divide-y divide-light-outline-variant/40">
                  {Object.entries(draft.notifications).map(([event, channels]) => (
                    <div key={event} className="py-3 flex items-center justify-between text-body-sm">
                      <span className="font-medium text-light-primary">{event}</span>
                      <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={channels.inApp}
                            onChange={(e) =>
                              patch({
                                notifications: {
                                  ...draft.notifications,
                                  [event]: { ...channels, inApp: e.target.checked },
                                },
                              })
                            }
                            className="accent-brand-navy"
                          />
                          <span>In-App</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={channels.email}
                            onChange={(e) =>
                              patch({
                                notifications: {
                                  ...draft.notifications,
                                  [event]: { ...channels, email: e.target.checked },
                                },
                              })
                            }
                            className="accent-brand-navy"
                          />
                          <span>Email</span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeCat === 'privacy' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Privacy &amp; Data Isolation</h2>
                <div className="p-4 rounded bg-brand-navy text-white text-body-sm space-y-1">
                  <p className="font-semibold text-brand-brass">Zero Model Training Guarantee</p>
                  <p className="text-light-on-primary-container/85">
                    Documents and AI queries inside this workspace are processed transiently and never retained for model training.
                  </p>
                </div>
                <div>
                  <label className="block text-label-md font-medium mb-1">Document Visibility Default</label>
                  <select
                    value={draft.docVisibility}
                    onChange={(e) => patch({ docVisibility: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                  >
                    <option>Workspace Members Only</option>
                    <option>Restricted to Assigned Reviewers</option>
                  </select>
                </div>
              </div>
            )}

            {activeCat === 'access' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Access &amp; Permissions Policy</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md font-medium mb-1">Default Role for New Invites</label>
                    <select
                      value={draft.defaultInviteRole}
                      onChange={(e) => patch({ defaultInviteRole: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>Legal Reviewer</option>
                      <option>Member</option>
                      <option>Viewer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-label-md font-medium mb-1">Who Can Invite Members</label>
                    <select
                      value={draft.invitationPolicy}
                      onChange={(e) => patch({ invitationPolicy: e.target.value })}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option>Admins &amp; Owners Only</option>
                      <option>All Active Members</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeCat === 'danger' && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-error">Danger Zone</h2>
                <div className="p-5 rounded border border-light-outline-variant/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-light-primary">Transfer Workspace Ownership</h3>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Assign primary billing and administrative ownership to another workspace admin.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTransferOpen(true)}
                    className="px-4 py-2 rounded border border-light-error text-light-error text-label-md font-semibold hover:bg-light-error-container/20 cursor-pointer whitespace-nowrap"
                  >
                    Transfer Ownership
                  </button>
                </div>

                <div className="p-5 rounded border border-light-error/50 bg-light-error-container/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-light-error">Delete Workspace Permanently</h3>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Irreversibly removes all workspace documents, findings, and audit history.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteOpen(true)}
                    className="px-4 py-2 rounded bg-light-error text-white text-label-md font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Delete Workspace
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transfer Ownership Modal */}
      {transferOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">Transfer Ownership</h3>
            <p className="text-body-sm text-light-on-surface-variant">
              Enter the email of the new Workspace Owner:
            </p>
            <input
              type="email"
              value={transferEmail}
              onChange={(e) => setTransferEmail(e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTransferOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  transferWorkspaceOwnership(activeWorkspace.id, transferEmail);
                  setTransferOpen(false);
                }}
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Workspace Modal */}
      {deleteOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-error">Delete {activeWorkspace.name}?</h3>
            <p className="text-body-sm text-light-on-surface-variant">
              Type <strong>{activeWorkspace.name}</strong> below to confirm permanent deletion:
            </p>
            <input
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder={activeWorkspace.name}
              className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDeleteOpen(false);
                  setDeleteConfirmText('');
                }}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmText !== activeWorkspace.name}
                onClick={() => {
                  deleteWorkspace(activeWorkspace.id);
                  setDeleteOpen(false);
                  setDeleteConfirmText('');
                }}
                className="px-4 py-2 rounded bg-light-error text-white text-label-lg font-semibold disabled:opacity-40 cursor-pointer"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
