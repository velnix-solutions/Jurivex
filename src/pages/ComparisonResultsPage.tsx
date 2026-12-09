import React, { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';

export function ComparisonResultsPage() {
  const {
    activeDocument,
    comparisonClauses,
    updateComparisonClause,
    addComparisonComment,
    navigate,
    pushToast,
  } = useApp();

  const [selectedId, setSelectedId] = useState(comparisonClauses[0]?.id || '4.2');
  const [viewMode, setViewMode] = useState<'side-by-side' | 'inline'>('side-by-side');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showUnchanged, setShowUnchanged] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [previewState, setPreviewState] = useState<'default' | 'loading' | 'empty' | 'error'>('default');

  const filteredClauses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return comparisonClauses.filter((c) => {
      if (!showUnchanged && c.type === 'unchanged') return false;
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      if (riskFilter !== 'all' && c.risk !== riskFilter) return false;
      if (q && !c.title.toLowerCase().includes(q) && !c.number.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [comparisonClauses, showUnchanged, typeFilter, riskFilter, search]);

  const activeClause =
    filteredClauses.find((c) => c.id === selectedId) ||
    filteredClauses[0] ||
    comparisonClauses[0];

  const activeIdx = filteredClauses.findIndex((c) => c.id === activeClause?.id);

  const stepChange = (delta: number) => {
    if (filteredClauses.length === 0) return;
    const nextIdx = (activeIdx + delta + filteredClauses.length) % filteredClauses.length;
    setSelectedId(filteredClauses[nextIdx].id);
  };

  const handleExportComparison = () => {
    const lines = comparisonClauses
      .map(
        (c) =>
          `Section ${c.number} — ${c.title} [${c.type.toUpperCase()} | ${c.risk.toUpperCase()} RISK]\nAI Explanation: ${c.explanation}\nImpact: ${c.impact}\n`
      )
      .join('\n');
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDocument.title.replace(/\s+/g, '_')}_Version_Comparison.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast('Exported version comparison summary.', 'success');
  };

  const typeBadge = (t: string) => {
    if (t === 'added') return 'bg-success-container text-on-success-container';
    if (t === 'removed') return 'bg-light-error-container text-light-on-error-container';
    if (t === 'modified') return 'bg-warning-container text-on-warning-container';
    return 'bg-light-surface-container text-light-on-surface-variant';
  };

  return (
    <WorkspaceShell breadcrumb={`Compare Versions / ${activeDocument.name}`}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate('version-history', { documentId: activeDocument.id })}
              className="inline-flex items-center gap-1.5 text-label-md font-medium text-brand-navy hover:underline cursor-pointer mb-1"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Version History ({activeDocument.name})</span>
            </button>
            <h1 className="font-headline text-headline-lg text-light-primary">
              Version Comparison Results (v2.0 → v3.0)
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => stepChange(-1)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-white text-label-md font-medium cursor-pointer"
            >
              ← Prev Change
            </button>
            <button
              type="button"
              onClick={() => stepChange(1)}
              className="px-3 py-2 rounded border border-light-outline-variant bg-white text-label-md font-medium cursor-pointer"
            >
              Next Change →
            </button>
            <button
              type="button"
              onClick={handleExportComparison}
              className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
            >
              Export Redline Summary
            </button>
          </div>
        </div>

        {/* 5 Summary Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Total Clauses', val: 18, tone: 'text-brand-navy' },
            { label: 'Added', val: 5, tone: 'text-success' },
            { label: 'Modified', val: 8, tone: 'text-warning' },
            { label: 'Removed', val: 3, tone: 'text-light-error' },
            { label: 'Unchanged', val: 42, tone: 'text-light-outline' },
          ].map((m) => (
            <div key={m.label} className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow">
              <p className="text-label-md text-light-on-surface-variant">{m.label}</p>
              <p className={`font-headline text-headline-md mt-1 tabular-nums ${m.tone}`}>{m.val}</p>
            </div>
          ))}
        </div>

        {/* Controls Bar */}
        <div className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clause..."
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
            >
              <option value="all">All Change Types</option>
              <option value="modified">Modified</option>
              <option value="added">Added</option>
              <option value="removed">Removed</option>
              <option value="unchanged">Unchanged</option>
            </select>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
            >
              <option value="all">All Risk Levels</option>
              <option value="high">High Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="low">Low Risk</option>
            </select>
            <label className="flex items-center gap-2 text-body-sm text-light-primary cursor-pointer ml-1">
              <input
                type="checkbox"
                checked={showUnchanged}
                onChange={(e) => setShowUnchanged(e.target.checked)}
                className="accent-brand-navy"
              />
              <span>Show Unchanged</span>
            </label>
          </div>

          <div className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('side-by-side')}
              className={`px-3 py-1 rounded text-label-md font-medium cursor-pointer ${
                viewMode === 'side-by-side' ? 'bg-brand-navy text-white' : 'text-light-on-surface-variant'
              }`}
            >
              Side-by-Side
            </button>
            <button
              type="button"
              onClick={() => setViewMode('inline')}
              className={`px-3 py-1 rounded text-label-md font-medium cursor-pointer ${
                viewMode === 'inline' ? 'bg-brand-navy text-white' : 'text-light-on-surface-variant'
              }`}
            >
              Inline Diff
            </button>
          </div>
        </div>

        {/* Comparison Content */}
        {previewState === 'loading' ? (
          <div className="p-12 rounded-md bg-white border border-light-outline-variant/60 text-center">
            <span className="material-symbols-outlined text-[38px] text-brand-brass animate-spin">sync</span>
            <p className="text-body-sm text-light-outline mt-2">Computing clause-level differences...</p>
          </div>
        ) : previewState === 'error' ? (
          <div className="p-8 rounded-md bg-light-error-container text-light-on-error-container text-center">
            Unable to compute document comparison right now. Switch back to default view or retry.
          </div>
        ) : previewState === 'empty' || filteredClauses.length === 0 ? (
          <div className="p-12 rounded-md bg-white border border-light-outline-variant/60 text-center space-y-2">
            <span className="material-symbols-outlined text-[38px] text-light-outline">compare</span>
            <h2 className="font-title text-title-lg text-light-primary">No Matching Clause Changes</h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Adjust your filters or toggle &ldquo;Show Unchanged&rdquo; to inspect all clauses.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 8 Cols: Diff List */}
            <div className="lg:col-span-8 space-y-4">
              {filteredClauses.map((c) => {
                const selected = activeClause?.id === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`rounded-md bg-white border transition-colors cursor-pointer panel-shadow overflow-hidden ${
                      selected
                        ? 'border-brand-navy ring-1 ring-brand-navy/25'
                        : 'border-light-outline-variant/60 hover:border-brand-navy/40'
                    }`}
                  >
                    <div className="px-5 py-3 bg-light-surface-container-low/70 border-b border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-mono-sm font-bold text-brand-navy">
                          Section {c.number}
                        </span>
                        <span className="font-title text-label-lg font-semibold text-light-primary">{c.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-label-md font-semibold uppercase ${typeBadge(c.type)}`}>
                          {c.type}
                        </span>
                        {c.reviewed && (
                          <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container text-label-md font-medium">
                            Reviewed
                          </span>
                        )}
                        {c.flagged && (
                          <span className="px-2 py-0.5 rounded bg-light-error-container text-light-on-error-container text-label-md font-medium">
                            Flagged
                          </span>
                        )}
                      </div>
                    </div>

                    {viewMode === 'side-by-side' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant/40">
                        <div className="p-4 space-y-1.5">
                          <span className="font-mono text-mono-sm text-light-outline">ORIGINAL (v2.0)</span>
                          <div
                            className="text-body-sm text-light-on-surface-variant leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: c.originalHtml }}
                          />
                        </div>
                        <div className="p-4 space-y-1.5">
                          <span className="font-mono text-mono-sm text-brand-brass">UPDATED (v3.0)</span>
                          <div
                            className="text-body-sm text-light-primary leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: c.updatedHtml }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 space-y-2">
                        <div
                          className="text-body-sm text-light-on-surface-variant leading-relaxed"
                          dangerouslySetInnerHTML={{ __html: c.originalHtml }}
                        />
                        <div
                          className="text-body-sm text-light-primary leading-relaxed pt-2 border-t border-dashed border-light-outline-variant/50"
                          dangerouslySetInnerHTML={{ __html: c.updatedHtml }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right 4 Cols: Sticky Change Inspector */}
            {activeClause && (
              <div className="lg:col-span-4 lg:sticky lg:top-24 p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <div>
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
                    Change Inspector • Section {activeClause.number}
                  </span>
                  <h2 className="font-headline text-headline-sm text-light-primary mt-1">{activeClause.title}</h2>
                </div>

                <div className="space-y-2">
                  <p className="text-label-md font-semibold text-light-primary">AI Explanation</p>
                  <p className="text-body-sm text-light-on-surface-variant">{activeClause.explanation}</p>
                </div>

                <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50 space-y-1">
                  <p className="text-label-md font-semibold text-brand-navy">Commercial Impact</p>
                  <p className="text-body-sm text-light-on-surface-variant">{activeClause.impact}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateComparisonClause(activeClause.id, { reviewed: !activeClause.reviewed })
                    }
                    className={`flex-1 py-2 px-3 rounded text-label-md font-semibold border cursor-pointer ${
                      activeClause.reviewed
                        ? 'bg-success-container text-on-success-container border-success/40'
                        : 'bg-white border-light-outline-variant text-light-primary'
                    }`}
                  >
                    {activeClause.reviewed ? '✓ Reviewed' : 'Mark as Reviewed'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateComparisonClause(activeClause.id, { flagged: !activeClause.flagged })
                    }
                    className={`flex-1 py-2 px-3 rounded text-label-md font-semibold border cursor-pointer ${
                      activeClause.flagged
                        ? 'bg-light-error-container text-light-on-error-container border-light-error/40'
                        : 'bg-white border-light-outline-variant text-light-primary'
                    }`}
                  >
                    {activeClause.flagged ? '⚑ Flagged' : 'Flag for Legal'}
                  </button>
                </div>

                <div className="pt-2 border-t border-light-outline-variant/40 space-y-2.5">
                  <p className="text-label-md font-semibold text-light-primary">Reviewer Notes</p>
                  {activeClause.comments.length === 0 ? (
                    <p className="text-body-sm text-light-outline">No notes recorded on this change yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {activeClause.comments.map((cm, idx) => (
                        <div key={idx} className="p-2.5 rounded bg-light-surface-container-low text-body-sm">
                          {cm}
                        </div>
                      ))}
                    </div>
                  )}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addComparisonComment(activeClause.id, commentInput);
                      setCommentInput('');
                    }}
                    className="flex gap-2"
                  >
                    <input
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Add note..."
                      className="flex-1 px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded bg-brand-navy text-white text-label-md font-semibold cursor-pointer"
                    >
                      Save
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Preview State Switcher */}
        <div className="pt-2 flex items-center justify-end gap-2 text-label-md text-light-outline">
          <span>Comparison State:</span>
          {(['default', 'loading', 'empty', 'error'] as const).map((st) => (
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
    </WorkspaceShell>
  );
}
