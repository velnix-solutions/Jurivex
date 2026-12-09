import React, { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';
import { DocumentRecord } from '../types/jurivex';

export function DocumentDetailsPage() {
  const {
    activeDocument,
    navigate,
    updateDocumentMetadata,
    deleteDocuments,
    reanalyzeDocument,
    exportDocumentSummaryText,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'Overview' | 'Preview' | 'Metadata' | 'Activity'>('Overview');
  const [zoom, setZoom] = useState(100);
  const [pageIdx, setPageIdx] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [reanalyzing, setReanalyzing] = useState(false);

  const [editTitle, setEditTitle] = useState(activeDocument.title);
  const [editType, setEditType] = useState(activeDocument.type);
  const [editFolder, setEditFolder] = useState(activeDocument.folder);
  const [editConf, setEditConf] = useState<DocumentRecord['confidentiality']>(activeDocument.confidentiality);
  const [editDesc, setEditDesc] = useState(activeDocument.description);

  const pages = useMemo(() => {
    const blocks = activeDocument.fullText.split(/\n\n+/);
    const chunked: string[] = [];
    for (let i = 0; i < blocks.length; i += 4) {
      chunked.push(blocks.slice(i, i + 4).join('\n\n'));
    }
    return chunked.length > 0 ? chunked : [activeDocument.fullText];
  }, [activeDocument.fullText]);

  const safePageIdx = Math.min(pageIdx, Math.max(0, pages.length - 1));

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateDocumentMetadata(activeDocument.id, {
      title: editTitle,
      type: editType,
      folder: editFolder,
      confidentiality: editConf,
      description: editDesc,
    });
    setEditOpen(false);
  };

  const handleReanalyze = async () => {
    setReanalyzing(true);
    await reanalyzeDocument(activeDocument.id);
    setReanalyzing(false);
  };

  return (
    <WorkspaceShell breadcrumb={`Documents / ${activeDocument.name}`}>
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-surface-container text-brand-navy">
                {activeDocument.refCode}
              </span>
              <span className="px-2 py-0.5 rounded bg-brand-navy/10 text-brand-navy text-label-md font-medium">
                {activeDocument.confidentiality}
              </span>
              <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container text-label-md font-medium">
                {activeDocument.analysisStatus}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-light-primary">{activeDocument.name}</h1>
            <p className="text-body-sm text-light-on-surface-variant">
              Folder: {activeDocument.folder} • Uploaded by {activeDocument.uploadedBy} • Last modified{' '}
              {activeDocument.lastModified}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('analysis', { documentId: activeDocument.id })}
              className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              View AI Analysis
            </button>
            <button
              type="button"
              onClick={() => navigate('assistant', { documentId: activeDocument.id })}
              className="px-4 py-2 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg font-medium hover:border-brand-navy transition-colors cursor-pointer whitespace-nowrap"
            >
              Ask Jurivex
            </button>
            <button
              type="button"
              onClick={() => exportDocumentSummaryText(activeDocument)}
              className="px-3.5 py-2 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg hover:border-brand-navy cursor-pointer whitespace-nowrap"
            >
              Download
            </button>
            <button
              type="button"
              onClick={() => {
                setEditTitle(activeDocument.title);
                setEditType(activeDocument.type);
                setEditFolder(activeDocument.folder);
                setEditConf(activeDocument.confidentiality);
                setEditDesc(activeDocument.description);
                setEditOpen(true);
              }}
              className="px-3.5 py-2 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg hover:border-brand-navy cursor-pointer whitespace-nowrap"
            >
              Edit Metadata
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="p-2 rounded border border-light-outline-variant bg-white text-light-error hover:bg-light-error-container/30 cursor-pointer"
              aria-label="Delete document"
            >
              <span className="material-symbols-outlined text-[19px]">delete</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-light-outline-variant/60 flex items-center gap-6 overflow-x-auto">
          {(['Overview', 'Preview', 'Metadata', 'Activity'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-label-lg font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab
                  ? 'border-brand-navy text-brand-navy font-semibold'
                  : 'border-transparent text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Main 12-Col Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 8 Cols */}
          <div className="lg:col-span-8 space-y-6">
            {(activeTab === 'Overview' || activeTab === 'Preview') && (
              <div className="rounded-md bg-white border border-light-outline-variant/60 panel-shadow overflow-hidden">
                <div className="px-5 py-3 bg-light-surface-container-low border-b border-light-outline-variant/50 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safePageIdx === 0}
                      onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                      className="p-1 rounded border border-light-outline-variant bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                    </button>
                    <span className="font-mono text-mono-sm text-light-primary">
                      Page {safePageIdx + 1} of {pages.length}
                    </span>
                    <button
                      type="button"
                      disabled={safePageIdx >= pages.length - 1}
                      onClick={() => setPageIdx((p) => Math.min(pages.length - 1, p + 1))}
                      className="p-1 rounded border border-light-outline-variant bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(75, z - 10))}
                      className="px-2 py-1 rounded border border-light-outline-variant bg-white text-mono-sm font-mono cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-mono-sm w-12 text-center">{zoom}%</span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(130, z + 10))}
                      className="px-2 py-1 rounded border border-light-outline-variant bg-white text-mono-sm font-mono cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-6 lg:p-10 bg-light-surface-container/60">
                  <div
                    style={{ fontSize: `${zoom}%` }}
                    className="max-w-2xl mx-auto bg-white p-8 lg:p-10 rounded border border-light-outline-variant/70 page-shadow space-y-4 font-body text-light-primary leading-relaxed whitespace-pre-wrap"
                  >
                    {pages[safePageIdx]}
                  </div>
                </div>
              </div>
            )}

            {(activeTab === 'Overview' || activeTab === 'Metadata') && (
              <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Document Metadata &amp; Tags</h2>
                <p className="text-body-md text-light-on-surface-variant">{activeDocument.description}</p>
                <div className="flex flex-wrap gap-2">
                  {activeDocument.tags.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-0.5 rounded bg-light-surface-container text-label-md font-medium text-brand-navy"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Activity' && (
              <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Audit &amp; Activity Log</h2>
                <div className="space-y-4">
                  {activeDocument.activity.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 pb-3 border-b last:border-b-0 border-light-outline-variant/40">
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-brass mt-1.5 shrink-0" />
                      <div>
                        <p className="text-label-lg font-semibold text-light-primary">{a.title}</p>
                        <p className="text-body-sm text-light-on-surface-variant">{a.meta}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Cols Sidebar */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3">
              <h3 className="font-title text-title-md font-semibold text-light-primary">AI Analysis Status</h3>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant">State</span>
                <span className="font-semibold text-light-primary">{activeDocument.analysisStatus}</span>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant">Overall Risk</span>
                <span className="font-semibold text-light-primary">{activeDocument.riskLevel}</span>
              </div>
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant">Extracted Clauses</span>
                <span className="font-mono font-semibold text-light-primary tabular-nums">
                  {activeDocument.clauseCount}
                </span>
              </div>
              <button
                type="button"
                disabled={reanalyzing}
                onClick={handleReanalyze}
                className="w-full py-2 rounded border border-brand-navy text-brand-navy text-label-lg font-medium hover:bg-brand-navy hover:text-white transition-colors cursor-pointer"
              >
                {reanalyzing ? 'Reanalyzing with AI...' : 'Run / Refresh AI Analysis'}
              </button>
            </div>

            <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3">
              <h3 className="font-title text-title-md font-semibold text-light-primary">File Statistics</h3>
              <div className="space-y-2 text-body-sm">
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">File Size</span>
                  <span className="font-mono text-light-primary">{activeDocument.fileSize}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Page Count</span>
                  <span className="font-mono text-light-primary tabular-nums">{activeDocument.pages}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Word Count</span>
                  <span className="font-mono text-light-primary tabular-nums">
                    {activeDocument.words.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Versions</span>
                  <button
                    type="button"
                    onClick={() => navigate('version-history', { documentId: activeDocument.id })}
                    className="font-mono text-brand-brass hover:underline cursor-pointer"
                  >
                    {activeDocument.versions.length} versions →
                  </button>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3">
              <h3 className="font-title text-title-md font-semibold text-light-primary">Recent Activity</h3>
              <div className="space-y-2.5 text-body-sm">
                {activeDocument.activity.slice(0, 3).map((a) => (
                  <div key={a.id}>
                    <p className="font-medium text-light-primary">{a.title}</p>
                    <p className="text-label-md text-light-outline">{a.meta}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Metadata Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow"
          >
            <h3 className="font-headline text-headline-sm text-light-primary">Edit Document Metadata</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-label-md font-medium mb-1">Document Title</label>
                <input
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-label-md font-medium mb-1">Type</label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                  >
                    <option value="Contract">Contract</option>
                    <option value="NDA">NDA</option>
                    <option value="Employment">Employment</option>
                    <option value="Vendor">Vendor</option>
                    <option value="Compliance">Compliance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-label-md font-medium mb-1">Folder</label>
                  <select
                    value={editFolder}
                    onChange={(e) => setEditFolder(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                  >
                    <option value="Contracts">Contracts</option>
                    <option value="NDAs">NDAs</option>
                    <option value="Employment">Employment</option>
                    <option value="Vendor Agreements">Vendor Agreements</option>
                    <option value="Policies">Policies</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-label-md font-medium mb-1">Confidentiality</label>
                <select
                  value={editConf}
                  onChange={(e) => setEditConf(e.target.value as DocumentRecord['confidentiality'])}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                >
                  <option value="Confidential">Confidential</option>
                  <option value="Internal">Internal</option>
                  <option value="Restricted">Restricted</option>
                </select>
              </div>
              <div>
                <label className="block text-label-md font-medium mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Modal */}
      {deleteOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">Delete {activeDocument.name}?</h3>
            <p className="text-body-sm text-light-on-surface-variant">
              This permanently removes the document and all AI findings from this workspace.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteDocuments([activeDocument.id]);
                  setDeleteOpen(false);
                  navigate('library');
                }}
                className="px-4 py-2 rounded bg-light-error text-white text-label-lg font-semibold cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
