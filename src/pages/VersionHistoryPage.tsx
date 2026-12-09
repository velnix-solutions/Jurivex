import React, { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';

export function VersionHistoryPage() {
  const {
    activeDocument,
    activeWorkspaceDocuments,
    setActiveDocumentId,
    navigate,
    uploadNewVersion,
    restoreDocumentVersion,
    exportDocumentSummaryText,
  } = useApp();

  const versions = activeDocument.versions;
  const [selectedVerTag, setSelectedVerTag] = useState(versions[0]?.version || 'v1.0');
  const [compareFrom, setCompareFrom] = useState(versions[1]?.version || versions[0]?.version || 'v1.0');
  const [compareTo, setCompareTo] = useState(versions[0]?.version || 'v1.0');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<string | null>(null);
  const [newVerFile, setNewVerFile] = useState(activeDocument.name);
  const [newVerNotes, setNewVerNotes] = useState('');
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [previewState, setPreviewState] = useState<'loaded' | 'loading' | 'empty'>('loaded');

  const selectedVersion = versions.find((v) => v.version === selectedVerTag) || versions[0];

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    uploadNewVersion(activeDocument.id, {
      fileName: newVerFile,
      size: '4.4 MB',
      notes: newVerNotes || 'Uploaded revised counterparty draft.',
      autoAnalyze,
    });
    setUploadOpen(false);
    setNewVerNotes('');
  };

  return (
    <WorkspaceShell breadcrumb={`Version History / ${activeDocument.name}`}>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={activeDocument.id}
                onChange={(e) => setActiveDocumentId(e.target.value)}
                className="px-3 py-1.5 rounded border border-light-outline-variant bg-white text-label-lg font-semibold text-light-primary"
              >
                {activeWorkspaceDocuments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <span className="font-mono text-mono-sm text-light-outline">{activeDocument.refCode}</span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-primary">Document Version History</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('comparison', { documentId: activeDocument.id })}
              className="px-4 py-2 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg font-medium hover:border-brand-navy cursor-pointer"
            >
              Compare Versions
            </button>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary cursor-pointer"
            >
              Upload New Version
            </button>
          </div>
        </div>

        {/* Compare Selector Bar */}
        <div className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-body-sm">
            <span className="font-semibold text-light-primary">Compare Drafts:</span>
            <select
              value={compareFrom}
              onChange={(e) => setCompareFrom(e.target.value)}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-white"
            >
              {versions.map((v) => (
                <option key={v.version} value={v.version}>
                  {v.version} ({v.date.split('•')[0].trim()})
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined text-light-outline">arrow_forward</span>
            <select
              value={compareTo}
              onChange={(e) => setCompareTo(e.target.value)}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-white"
            >
              {versions.map((v) => (
                <option key={v.version} value={v.version}>
                  {v.version} ({v.status})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => navigate('comparison', { documentId: activeDocument.id })}
            className="px-4 py-2 rounded bg-brand-brass text-white text-label-md font-semibold hover:opacity-90 cursor-pointer"
          >
            Launch Redline Comparison →
          </button>
        </div>

        {previewState === 'loading' ? (
          <div className="p-10 rounded-md bg-white border border-light-outline-variant/60 text-center">
            <span className="material-symbols-outlined text-[36px] text-brand-brass animate-spin">sync</span>
            <p className="text-body-sm text-light-outline mt-2">Loading revision history...</p>
          </div>
        ) : previewState === 'empty' || versions.length === 0 ? (
          <div className="p-12 rounded-md bg-white border border-light-outline-variant/60 text-center space-y-3">
            <span className="material-symbols-outlined text-[38px] text-light-outline">history</span>
            <h2 className="font-title text-title-lg text-light-primary">No Version History Found</h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Upload a new draft revision to begin tracking clause changes over time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Timeline */}
            <div className="lg:col-span-8 space-y-4">
              {versions.map((v) => {
                const selected = selectedVersion?.version === v.version;
                return (
                  <div
                    key={v.version}
                    onClick={() => setSelectedVerTag(v.version)}
                    className={`p-5 rounded-md bg-white border transition-colors cursor-pointer panel-shadow ${
                      selected
                        ? 'border-brand-navy ring-1 ring-brand-navy/20'
                        : 'border-light-outline-variant/60 hover:border-brand-navy/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-title-md font-bold text-brand-navy">{v.version}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-label-md font-semibold ${
                            v.status === 'Current'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-surface-container text-light-on-surface-variant'
                          }`}
                        >
                          {v.status}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-brand-navy/5 text-brand-navy text-label-md">
                          AI: {v.aiStatus}
                        </span>
                      </div>
                      <span className="text-body-sm text-light-outline">{v.date}</span>
                    </div>

                    <p className="text-body-md text-light-primary mt-3">{v.notes}</p>

                    <div className="mt-4 pt-3 border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-3 text-body-sm">
                      <span className="text-light-on-surface-variant">
                        Uploaded by <strong>{v.uploadedBy}</strong> • {v.size}
                      </span>
                      <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => exportDocumentSummaryText(activeDocument)}
                          className="text-label-md font-medium text-brand-navy hover:underline cursor-pointer"
                        >
                          Download
                        </button>
                        {v.status !== 'Current' && (
                          <button
                            type="button"
                            onClick={() => setRestoreTarget(v.version)}
                            className="text-label-md font-semibold text-brand-brass hover:underline cursor-pointer"
                          >
                            Restore Version
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right 4 Cols: Sticky Version Details */}
            {selectedVersion && (
              <div className="lg:col-span-4 lg:sticky lg:top-24 p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
                    Selected Revision
                  </span>
                  <span className="font-mono font-bold text-brand-navy">{selectedVersion.version}</span>
                </div>
                <h2 className="font-headline text-headline-sm text-light-primary">{activeDocument.name}</h2>
                <p className="text-body-sm text-light-on-surface-variant">{selectedVersion.notes}</p>

                <div className="space-y-2 pt-2 border-t border-light-outline-variant/40 text-body-sm">
                  <div className="flex justify-between">
                    <span className="text-light-outline">Uploaded By</span>
                    <span className="font-medium text-light-primary">{selectedVersion.uploadedBy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-light-outline">Timestamp</span>
                    <span className="font-medium text-light-primary">{selectedVersion.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-light-outline">File Size</span>
                    <span className="font-mono text-light-primary">{selectedVersion.size}</span>
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('analysis', { documentId: activeDocument.id })}
                    className="w-full py-2 rounded bg-brand-navy text-white text-label-md font-semibold cursor-pointer"
                  >
                    Inspect AI Analysis
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('comparison', { documentId: activeDocument.id })}
                    className="w-full py-2 rounded border border-light-outline-variant text-label-md font-medium text-light-primary cursor-pointer"
                  >
                    Compare With Previous Draft
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Preview State Switcher */}
        <div className="pt-2 flex items-center justify-end gap-2 text-label-md text-light-outline">
          <span>Timeline State:</span>
          {(['loaded', 'loading', 'empty'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setPreviewState(st)}
              className={`px-2.5 py-1 rounded border cursor-pointer capitalize ${
                previewState === st
                  ? 'bg-brand-navy text-white border-brand-navy'
                  : 'bg-white border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Upload New Version Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUploadSubmit}
            className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow"
          >
            <h3 className="font-headline text-headline-sm text-light-primary">Upload New Version</h3>
            <div>
              <label className="block text-label-md font-medium mb-1">Revision Filename</label>
              <input
                required
                value={newVerFile}
                onChange={(e) => setNewVerFile(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </div>
            <div>
              <label className="block text-label-md font-medium mb-1">Revision Summary Notes</label>
              <textarea
                rows={3}
                value={newVerNotes}
                onChange={(e) => setNewVerNotes(e.target.value)}
                placeholder="Describe counterparty edits or redlines in this revision..."
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-body-sm cursor-pointer">
              <input
                type="checkbox"
                checked={autoAnalyze}
                onChange={(e) => setAutoAnalyze(e.target.checked)}
                className="accent-brand-navy"
              />
              <span>Automatically run AI analysis &amp; diff comparison</span>
            </label>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Upload Version
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {restoreTarget && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">
              Restore {restoreTarget} as Current?
            </h3>
            <p className="text-body-sm text-light-on-surface-variant">
              This creates a new active version cloned from {restoreTarget} while preserving the complete revision audit trail.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRestoreTarget(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  restoreDocumentVersion(activeDocument.id, restoreTarget);
                  setRestoreTarget(null);
                }}
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Confirm Restore
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
