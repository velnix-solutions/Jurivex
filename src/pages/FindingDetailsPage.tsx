import React, { useEffect, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';
import { ReviewStatus } from '../types/jurivex';

export function FindingDetailsPage() {
  const {
    activeDocument,
    activeFinding,
    setActiveFindingId,
    navigate,
    updateFinding,
    toggleFindingMark,
    members,
    pushToast,
  } = useApp();

  const [zoom, setZoom] = useState(100);
  const [notes, setNotes] = useState(activeFinding?.reviewerNotes || '');
  const [previewMode, setPreviewMode] = useState<'default' | 'loading' | 'empty'>('default');

  useEffect(() => {
    setNotes(activeFinding?.reviewerNotes || '');
  }, [activeFinding?.id, activeFinding?.reviewerNotes]);

  const findings = activeDocument.analysis?.findings || [];

  const handleSaveNotes = () => {
    if (!activeFinding) return;
    updateFinding(activeDocument.id, activeFinding.id, { reviewerNotes: notes });
    pushToast('Reviewer notes saved to finding audit log.', 'success');
  };

  return (
    <WorkspaceShell breadcrumb={`Findings / ${activeFinding?.id || 'Details'}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate('analysis', { documentId: activeDocument.id })}
              className="inline-flex items-center gap-1.5 text-label-md font-medium text-brand-navy hover:underline cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Back to Analysis Results ({activeDocument.name})</span>
            </button>
            <h1 className="font-headline text-headline-lg text-light-primary">
              Finding Details &amp; Source Evidence
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {activeFinding && (
              <>
                <button
                  type="button"
                  onClick={() => toggleFindingMark(activeDocument.id, activeFinding.id)}
                  className={`px-3.5 py-2 rounded border text-label-lg font-medium cursor-pointer ${
                    activeFinding.markedForReview
                      ? 'bg-warning-container text-on-warning-container border-warning/40'
                      : 'bg-white border-light-outline-variant text-light-primary'
                  }`}
                >
                  {activeFinding.markedForReview ? '★ Marked for Review' : '☆ Mark for Review'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateFinding(activeDocument.id, activeFinding.id, { reviewStatus: 'Resolved' });
                    pushToast(`${activeFinding.id} marked as Resolved.`, 'success');
                  }}
                  className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
                >
                  Resolve Finding
                </button>
              </>
            )}
          </div>
        </div>

        {previewMode === 'loading' ? (
          <div className="p-12 rounded-md bg-white border border-light-outline-variant/60 text-center space-y-3">
            <span className="material-symbols-outlined text-[36px] text-brand-brass animate-spin">sync</span>
            <p className="text-body-md text-light-on-surface-variant">Loading finding evidence...</p>
          </div>
        ) : previewMode === 'empty' || !activeFinding ? (
          <div className="p-12 rounded-md bg-white border border-light-outline-variant/60 text-center space-y-3">
            <span className="material-symbols-outlined text-[40px] text-light-outline">verified</span>
            <h2 className="font-title text-title-lg text-light-primary">No Active Findings Selected</h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Select a document with risk findings or run AI Analysis to inspect source citations.
            </p>
            <button
              type="button"
              onClick={() => navigate('analysis')}
              className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
            >
              Return to Analysis
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left 6 Cols: Finding Analysis + Collaboration */}
            <div className="lg:col-span-6 space-y-5">
              {/* Finding Overview */}
              <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm font-semibold text-brand-brass">
                    {activeFinding.id} • {activeFinding.clauseNumber} • {activeFinding.sourcePage}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-label-md font-semibold ${
                      activeFinding.riskLevel === 'High'
                        ? 'bg-light-error-container text-light-on-error-container'
                        : activeFinding.riskLevel === 'Medium'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {activeFinding.riskLevel} Risk
                  </span>
                </div>

                <h2 className="font-headline text-headline-md text-light-primary">{activeFinding.title}</h2>

                <div className="space-y-3 pt-1">
                  <div>
                    <h3 className="text-label-md font-semibold uppercase tracking-wider text-light-outline">
                      AI Finding Summary
                    </h3>
                    <p className="text-body-md text-light-primary mt-1">{activeFinding.aiExplanation}</p>
                  </div>

                  <div>
                    <h3 className="text-label-md font-semibold uppercase tracking-wider text-light-outline">
                      Why This Finding Matters
                    </h3>
                    <p className="text-body-sm text-light-on-surface-variant mt-1">{activeFinding.whyItMatters}</p>
                  </div>

                  <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50">
                    <h3 className="text-label-md font-semibold text-brand-navy">Review Consideration</h3>
                    <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                      {activeFinding.reviewConsideration}
                    </p>
                  </div>
                </div>
              </div>

              {/* Related Findings Switcher */}
              {findings.length > 1 && (
                <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3">
                  <h3 className="font-title text-title-md font-semibold text-light-primary">
                    All Findings in This Document
                  </h3>
                  <div className="space-y-2">
                    {findings.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setActiveFindingId(f.id)}
                        className={`w-full px-3.5 py-2.5 rounded border text-left flex items-center justify-between transition-colors cursor-pointer ${
                          f.id === activeFinding.id
                            ? 'border-brand-navy bg-brand-navy/5'
                            : 'border-light-outline-variant/50 hover:bg-light-surface-container-low'
                        }`}
                      >
                        <span>
                          <span className="font-mono text-mono-sm text-brand-brass mr-2">{f.id}</span>
                          <span className="text-label-lg font-medium text-light-primary">{f.title}</span>
                        </span>
                        <span className="text-label-md text-light-outline">{f.riskLevel}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Review & Collaboration */}
              <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <h3 className="font-title text-title-md font-semibold text-light-primary">
                  Review &amp; Collaboration
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-label-md font-medium text-light-primary mb-1">Review Status</label>
                    <select
                      value={activeFinding.reviewStatus}
                      onChange={(e) => {
                        updateFinding(activeDocument.id, activeFinding.id, {
                          reviewStatus: e.target.value as ReviewStatus,
                        });
                        pushToast(`Status updated to ${e.target.value}.`);
                      }}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option value="Open">Open</option>
                      <option value="In Review">In Review</option>
                      <option value="Needs Legal Review">Needs Legal Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-label-md font-medium text-light-primary mb-1">
                      Assigned Reviewer
                    </label>
                    <select
                      value={activeFinding.assignedReviewer}
                      onChange={(e) => {
                        updateFinding(activeDocument.id, activeFinding.id, {
                          assignedReviewer: e.target.value,
                        });
                        pushToast(`Assigned to ${e.target.value}.`);
                      }}
                      className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option value="Unassigned">Unassigned</option>
                      {members.map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.name} ({m.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-label-md font-medium text-light-primary mb-1">
                    Counsel Reviewer Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Record redline guidance, fallback language, or stakeholder approval notes..."
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveNotes}
                      className="px-4 py-1.5 rounded bg-brand-navy text-white text-label-md font-semibold cursor-pointer"
                    >
                      Save Reviewer Notes
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Document Evidence Viewer */}
            <div className="lg:col-span-6 space-y-5">
              <div className="rounded-md bg-white border border-light-outline-variant/60 panel-shadow overflow-hidden">
                <div className="px-5 py-3 bg-light-surface-container-low border-b border-light-outline-variant/50 flex items-center justify-between">
                  <div>
                    <p className="font-title text-label-lg font-semibold text-light-primary">Document Evidence</p>
                    <p className="font-mono text-mono-sm text-light-outline">
                      {activeDocument.name} • {activeFinding.sourcePage}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(85, z - 10))}
                      className="px-2 py-1 rounded border border-light-outline-variant bg-white font-mono text-mono-sm cursor-pointer"
                    >
                      -
                    </button>
                    <span className="font-mono text-mono-sm w-12 text-center">{zoom}%</span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(125, z + 10))}
                      className="px-2 py-1 rounded border border-light-outline-variant bg-white font-mono text-mono-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-6 bg-light-surface-container/60">
                  <div
                    style={{ fontSize: `${zoom}%` }}
                    className="bg-white p-7 rounded border border-light-outline-variant/70 page-shadow space-y-4"
                  >
                    <div className="flex items-center justify-between text-mono-sm font-mono text-light-outline border-b border-light-outline-variant/40 pb-2">
                      <span>{activeFinding.clauseNumber.toUpperCase()}</span>
                      <span className="px-2 py-0.5 rounded bg-warning-container text-on-warning-container">
                        Highlighted Evidence
                      </span>
                    </div>
                    <p className="text-body-sm text-light-outline italic">
                      [Preceding clause text in {activeDocument.name}...]
                    </p>
                    <mark className="block p-4 rounded bg-warning-container/70 border-l-4 border-brand-brass text-body-md text-light-primary leading-relaxed">
                      {activeFinding.excerpt}
                    </mark>
                    <p className="text-body-sm text-light-outline italic">
                      [Subsequent clause provisions continue on {activeFinding.sourcePage}...]
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-2.5">
                <h3 className="font-title text-title-md font-semibold text-light-primary">
                  Evidence Traceability
                </h3>
                <div className="grid grid-cols-2 gap-3 text-body-sm">
                  <div>
                    <p className="text-label-md text-light-outline">Citation Anchor</p>
                    <p className="font-mono font-semibold text-light-primary">{activeFinding.clauseNumber}</p>
                  </div>
                  <div>
                    <p className="text-label-md text-light-outline">Page Location</p>
                    <p className="font-mono font-semibold text-light-primary">{activeFinding.sourcePage}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Preview State Switcher */}
        <div className="pt-2 flex items-center justify-end gap-2 text-label-md text-light-outline">
          <span>Finding View:</span>
          {(['default', 'loading', 'empty'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setPreviewMode(st)}
              className={`px-2.5 py-1 rounded border cursor-pointer capitalize ${
                previewMode === st
                  ? 'bg-brand-navy text-white border-brand-navy'
                  : 'bg-white border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}
