import React, { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';
import { DocumentRecord } from '../types/jurivex';

const FOLDERS = ['All Documents', 'Contracts', 'NDAs', 'Employment', 'Vendor Agreements', 'Policies'];

export function DocumentLibraryPage() {
  const {
    activeWorkspaceDocuments,
    navigate,
    globalSearchQuery,
    setGlobalSearchQuery,
    deleteDocuments,
    updateDocumentMetadata,
    reanalyzeDocument,
    exportDocumentSummaryText,
    pushToast,
  } = useApp();

  const [selectedFolder, setSelectedFolder] = useState('All Documents');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'risk'>('recent');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewState, setPreviewState] = useState<'default' | 'loading' | 'empty'>('default');
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[] | null>(null);
  const [moveModalDocs, setMoveModalDocs] = useState<string[] | null>(null);
  const [moveTargetFolder, setMoveTargetFolder] = useState('Contracts');
  const [renameDoc, setRenameDoc] = useState<DocumentRecord | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const filteredDocs = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    const list = activeWorkspaceDocuments.filter((doc) => {
      const folderMatch = selectedFolder === 'All Documents' || doc.folder === selectedFolder;
      const typeMatch = typeFilter === 'All' || doc.type === typeFilter;
      const statusMatch = statusFilter === 'All' || doc.analysisStatus === statusFilter;
      const riskMatch = riskFilter === 'All' || doc.riskLevel === riskFilter;
      const queryMatch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.uploadedBy.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q));
      return folderMatch && typeMatch && statusMatch && riskMatch && queryMatch;
    });

    const riskRank: Record<string, number> = { High: 4, Medium: 3, Low: 2, Pending: 1, 'Not Available': 0 };
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'risk') return (riskRank[b.riskLevel] || 0) - (riskRank[a.riskLevel] || 0);
      return 0;
    });
  }, [activeWorkspaceDocuments, selectedFolder, typeFilter, statusFilter, riskFilter, globalSearchQuery, sortBy]);

  const counts = useMemo(() => {
    return {
      total: activeWorkspaceDocuments.length,
      analyzed: activeWorkspaceDocuments.filter((d) => d.analysisStatus === 'Analyzed').length,
      processing: activeWorkspaceDocuments.filter((d) => d.analysisStatus === 'Processing').length,
      highRisk: activeWorkspaceDocuments.filter((d) => d.riskLevel === 'High').length,
    };
  }, [activeWorkspaceDocuments]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredDocs.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredDocs.map((d) => d.id));
    }
  };

  const handleBulkMove = () => {
    if (!moveModalDocs) return;
    moveModalDocs.forEach((id) => updateDocumentMetadata(id, { folder: moveTargetFolder }));
    setMoveModalDocs(null);
    setSelectedIds([]);
    pushToast(`Moved ${moveModalDocs.length} document(s) to ${moveTargetFolder}.`, 'success');
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameDoc || !renameValue.trim()) return;
    updateDocumentMetadata(renameDoc.id, { name: renameValue.trim(), title: renameValue.trim().replace(/\.[^/.]+$/, '') });
    setRenameDoc(null);
  };

  const riskBadge = (risk: string) => {
    if (risk === 'High') return 'bg-light-error-container text-light-on-error-container';
    if (risk === 'Medium') return 'bg-warning-container text-on-warning-container';
    if (risk === 'Low') return 'bg-success-container text-on-success-container';
    return 'bg-light-surface-container text-light-on-surface-variant';
  };

  const statusBadge = (status: string) => {
    if (status === 'Analyzed') return 'bg-success-container/70 text-on-success-container';
    if (status === 'Processing') return 'bg-warning-container/80 text-on-warning-container';
    return 'bg-light-error-container text-light-on-error-container';
  };

  return (
    <WorkspaceShell breadcrumb="Document Library">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-primary">Document Library</h1>
            <p className="text-body-md text-light-on-surface-variant">
              Centralized contract repository with folder governance, batch actions, and AI risk indexing.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('upload')}
              className="px-4 py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">upload_file</span>
              <span>Upload Document</span>
            </button>
          </div>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Repository Files', val: counts.total, icon: 'folder_copy' },
            { label: 'AI Analyzed', val: counts.analyzed, icon: 'verified' },
            { label: 'In Processing', val: counts.processing, icon: 'sync' },
            { label: 'High-Risk Contracts', val: counts.highRisk, icon: 'warning' },
          ].map((c) => (
            <div key={c.label} className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-label-md font-medium">{c.label}</span>
                <span className="material-symbols-outlined text-[19px] text-brand-brass">{c.icon}</span>
              </div>
              <p className="font-headline text-headline-md text-light-primary mt-1.5 tabular-nums">{c.val}</p>
            </div>
          ))}
        </div>

        {/* Main 12-Col Layout: Folder Sidebar + Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Folder Rail */}
          <div className="lg:col-span-3 space-y-2">
            <div className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-1">
              <p className="px-2 pb-2 font-label text-label-sm uppercase tracking-wider text-light-outline">
                Folders
              </p>
              {FOLDERS.map((folder) => {
                const count =
                  folder === 'All Documents'
                    ? activeWorkspaceDocuments.length
                    : activeWorkspaceDocuments.filter((d) => d.folder === folder).length;
                const active = selectedFolder === folder;
                return (
                  <button
                    key={folder}
                    type="button"
                    onClick={() => setSelectedFolder(folder)}
                    className={`w-full px-3 py-2 rounded flex items-center justify-between text-label-lg transition-colors cursor-pointer ${
                      active
                        ? 'bg-brand-navy text-white font-semibold'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="material-symbols-outlined text-[18px]">
                        {folder === 'All Documents' ? 'inventory_2' : 'folder'}
                      </span>
                      <span className="truncate">{folder}</span>
                    </span>
                    <span className={`font-mono text-mono-sm tabular-nums ${active ? 'text-brand-brass' : 'text-light-outline'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-9 space-y-4">
            {/* Filter Bar */}
            <div className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow flex flex-wrap gap-3 items-center justify-between">
              <div className="relative flex-1 min-w-[200px]">
                <span className="material-symbols-outlined text-[18px] text-light-outline absolute left-3 top-1/2 -translate-y-1/2">
                  search
                </span>
                <input
                  type="search"
                  value={globalSearchQuery}
                  onChange={(e) => setGlobalSearchQuery(e.target.value)}
                  placeholder="Filter by title, tag, or uploader..."
                  className="w-full pl-9 pr-3 py-1.5 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
                >
                  <option value="All">All Types</option>
                  <option value="Contract">Contract</option>
                  <option value="NDA">NDA</option>
                  <option value="Employment">Employment</option>
                  <option value="Vendor">Vendor</option>
                  <option value="Compliance">Compliance</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
                >
                  <option value="All">All Statuses</option>
                  <option value="Analyzed">Analyzed</option>
                  <option value="Processing">Processing</option>
                  <option value="Failed">Failed</option>
                </select>

                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
                >
                  <option value="All">All Risks</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'name' | 'risk')}
                  className="px-2.5 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
                >
                  <option value="recent">Sort: Recent</option>
                  <option value="name">Sort: Name</option>
                  <option value="risk">Sort: Highest Risk</option>
                </select>
              </div>
            </div>

            {/* Bulk Toolbar */}
            {selectedIds.length > 0 && (
              <div className="px-4 py-2.5 rounded-md bg-brand-navy text-white flex flex-wrap items-center justify-between gap-3">
                <span className="text-label-lg font-medium">{selectedIds.length} selected</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMoveModalDocs(selectedIds)}
                    className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-label-md cursor-pointer"
                  >
                    Move Folder
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      selectedIds.forEach((id) => {
                        const doc = activeWorkspaceDocuments.find((d) => d.id === id);
                        if (doc) exportDocumentSummaryText(doc);
                      });
                    }}
                    className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-label-md cursor-pointer"
                  >
                    Download Reports
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetIds(selectedIds)}
                    className="px-3 py-1 rounded bg-light-error text-white text-label-md cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}

            {/* Table / States */}
            {previewState === 'loading' ? (
              <div className="p-8 rounded-md bg-white border border-light-outline-variant/60 space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 rounded bg-light-surface-container animate-pulse" />
                ))}
              </div>
            ) : previewState === 'empty' || filteredDocs.length === 0 ? (
              <div className="p-12 rounded-md bg-white border border-light-outline-variant/60 text-center space-y-3">
                <span className="material-symbols-outlined text-[40px] text-light-outline">find_in_page</span>
                <h2 className="font-title text-title-lg text-light-primary">No Documents Found</h2>
                <p className="text-body-sm text-light-on-surface-variant max-w-md mx-auto">
                  No documents match the current folder or filter selection. Clear your filters or upload a new agreement.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFolder('All Documents');
                      setTypeFilter('All');
                      setStatusFilter('All');
                      setRiskFilter('All');
                      setGlobalSearchQuery('');
                      setPreviewState('default');
                    }}
                    className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('upload')}
                    className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
                  >
                    Upload Document
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-md border border-light-outline-variant/60 panel-shadow overflow-visible">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant/40 bg-light-surface-container-low/70 text-label-sm uppercase tracking-wider text-light-outline">
                        <th className="py-3 pl-4 pr-2 w-10">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === filteredDocs.length && filteredDocs.length > 0}
                            onChange={toggleSelectAll}
                            className="accent-brand-navy"
                          />
                        </th>
                        <th className="py-3 px-3">Document Name</th>
                        <th className="py-3 px-3">Type</th>
                        <th className="py-3 px-3">Modified</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Risk</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/40 text-body-sm">
                      {filteredDocs.map((doc) => (
                        <tr
                          key={doc.id}
                          onClick={() => navigate('document-details', { documentId: doc.id })}
                          className="hover:bg-light-surface-container-low/60 transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(doc.id)}
                              onChange={() => toggleSelect(doc.id)}
                              className="accent-brand-navy"
                            />
                          </td>
                          <td className="py-3.5 px-3">
                            <p className="font-semibold text-light-primary">{doc.name}</p>
                            <p className="text-label-md text-light-outline">
                              {doc.folder} • {doc.pages} pages • {doc.uploadedBy}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 text-light-on-surface-variant">{doc.type}</td>
                          <td className="py-3.5 px-3 text-light-on-surface-variant whitespace-nowrap">
                            {doc.lastModified}
                          </td>
                          <td className="py-3.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-label-md font-medium ${statusBadge(doc.analysisStatus)}`}>
                              {doc.analysisStatus}
                            </span>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-label-md font-semibold ${riskBadge(doc.riskLevel)}`}>
                              {doc.riskLevel}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right relative" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => setOpenMenuId(openMenuId === doc.id ? null : doc.id)}
                              className="p-1.5 rounded hover:bg-light-surface-container text-light-on-surface-variant cursor-pointer"
                              aria-label="Row actions"
                            >
                              <span className="material-symbols-outlined text-[19px]">more_vert</span>
                            </button>

                            {openMenuId === doc.id && (
                              <div className="absolute right-4 top-12 w-52 rounded-md bg-white border border-light-outline-variant/70 dashboard-shadow py-1.5 z-30 text-left">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate('document-details', { documentId: doc.id });
                                  }}
                                  className="w-full px-3.5 py-2 text-body-sm hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[17px]">visibility</span>
                                  View Details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate('analysis', { documentId: doc.id });
                                  }}
                                  className="w-full px-3.5 py-2 text-body-sm hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[17px]">analytics</span>
                                  AI Analysis Results
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    navigate('version-history', { documentId: doc.id });
                                  }}
                                  className="w-full px-3.5 py-2 text-body-sm hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[17px]">history</span>
                                  Version History
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    reanalyzeDocument(doc.id);
                                  }}
                                  className="w-full px-3.5 py-2 text-body-sm hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[17px]">refresh</span>
                                  Run / Retry AI Analysis
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setRenameDoc(doc);
                                    setRenameValue(doc.name);
                                  }}
                                  className="w-full px-3.5 py-2 text-body-sm hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[17px]">edit</span>
                                  Rename File
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setMoveModalDocs([doc.id]);
                                  }}
                                  className="w-full px-3.5 py-2 text-body-sm hover:bg-light-surface-container flex items-center gap-2 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[17px]">drive_file_move</span>
                                  Move Folder
                                </button>
                                <div className="border-t border-light-outline-variant/40 my-1" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setDeleteTargetIds([doc.id]);
                                  }}
                                  className="w-full px-3.5 py-2 text-body-sm text-light-error hover:bg-light-error-container/30 flex items-center gap-2 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-[17px]">delete</span>
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Preview State Switcher */}
            <div className="pt-4 flex items-center justify-end gap-2 text-label-md text-light-outline">
              <span>Library State:</span>
              {(['default', 'loading', 'empty'] as const).map((st) => (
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
        </div>
      </div>

      {/* Delete Modal */}
      {deleteTargetIds && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">Delete Document(s)?</h3>
            <p className="text-body-sm text-light-on-surface-variant">
              This will permanently remove {deleteTargetIds.length} selected document(s) and associated AI findings from this workspace.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetIds(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteDocuments(deleteTargetIds);
                  setDeleteTargetIds(null);
                  setSelectedIds([]);
                }}
                className="px-4 py-2 rounded bg-light-error text-white text-label-lg font-semibold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Move Folder Modal */}
      {moveModalDocs && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">Move to Folder</h3>
            <select
              value={moveTargetFolder}
              onChange={(e) => setMoveTargetFolder(e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
            >
              {FOLDERS.filter((f) => f !== 'All Documents').map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setMoveModalDocs(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkMove}
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Move
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameDoc && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRenameSubmit}
            className="w-full max-w-sm rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow"
          >
            <h3 className="font-headline text-headline-sm text-light-primary">Rename Document</h3>
            <input
              required
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
            />
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRenameDoc(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Save Name
              </button>
            </div>
          </form>
        </div>
      )}
    </WorkspaceShell>
  );
}
