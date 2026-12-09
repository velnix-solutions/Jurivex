import React, { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';
import { ClauseRecord, FindingRecord } from '../types/jurivex';

type AnalysisTab = 'Overview' | 'Extracted Clauses' | 'Risk Findings' | 'Key Terms' | 'Obligations';

export function AnalysisResultsPage() {
  const {
    activeDocument,
    activeWorkspaceDocuments,
    setActiveDocumentId,
    navigate,
    reanalyzeDocument,
    toggleFindingMark,
    exportDocumentSummaryText,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AnalysisTab>('Overview');
  const [clauseSearch, setClauseSearch] = useState('');
  const [clauseRiskFilter, setClauseRiskFilter] = useState('All');
  const [drawerSource, setDrawerSource] = useState<{
    title: string;
    clauseRef: string;
    page: string;
    passage: string;
    findingId?: string;
  } | null>(null);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [previewMode, setPreviewMode] = useState<'auto' | 'processing' | 'failed'>('auto');

  const analysis = activeDocument.analysis;

  const effectiveStatus =
    previewMode !== 'auto'
      ? previewMode
      : reanalyzing || activeDocument.analysisStatus === 'Processing'
      ? 'processing'
      : activeDocument.analysisStatus === 'Failed' || !analysis
      ? 'failed'
      : 'completed';

  const filteredClauses = useMemo(() => {
    if (!analysis) return [];
    const q = clauseSearch.trim().toLowerCase();
    return analysis.clauses.filter((c) => {
      const matchRisk = clauseRiskFilter === 'All' || c.riskLevel === clauseRiskFilter;
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.clauseNumber.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.aiFinding.toLowerCase().includes(q);
      return matchRisk && matchSearch;
    });
  }, [analysis, clauseSearch, clauseRiskFilter]);

  const riskCounts = useMemo(() => {
    if (!analysis) return { high: 0, medium: 0, low: 0 };
    return {
      high: analysis.clauses.filter((c) => c.riskLevel === 'High').length,
      medium: analysis.clauses.filter((c) => c.riskLevel === 'Medium').length,
      low: analysis.clauses.filter((c) => c.riskLevel === 'Low').length,
    };
  }, [analysis]);

  const handleReanalyze = async () => {
    setReanalyzing(true);
    setPreviewMode('auto');
    await reanalyzeDocument(activeDocument.id);
    setReanalyzing(false);
  };

  const riskPill = (level: string) => {
    if (level === 'High') return 'bg-light-error-container text-light-on-error-container';
    if (level === 'Medium') return 'bg-warning-container text-on-warning-container';
    return 'bg-success-container text-on-success-container';
  };

  const openClauseSource = (c: ClauseRecord) => {
    setDrawerSource({
      title: c.title,
      clauseRef: c.clauseNumber,
      page: c.sourcePage,
      passage: c.passage,
    });
  };

  const openFindingSource = (f: FindingRecord) => {
    setDrawerSource({
      title: f.title,
      clauseRef: f.clauseNumber,
      page: f.sourcePage,
      passage: f.excerpt,
      findingId: f.id,
    });
  };

  return (
    <WorkspaceShell breadcrumb={`Analysis Results / ${activeDocument.name}`}>
      <div className="space-y-6">
        {/* Top Bar */}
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
              {analysis && (
                <span className={`px-2.5 py-0.5 rounded text-label-md font-semibold ${riskPill(analysis.overallRisk)}`}>
                  {analysis.overallRisk} Overall Risk
                </span>
              )}
            </div>
            <h1 className="font-headline text-headline-lg text-light-primary">
              AI Analysis Results
            </h1>
            <p className="text-body-sm text-light-on-surface-variant">
              AI findings are decision support only and require qualified legal review prior to execution.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('assistant', { documentId: activeDocument.id })}
              className="px-4 py-2 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg font-medium hover:border-brand-navy cursor-pointer whitespace-nowrap"
            >
              Ask Jurivex
            </button>
            <button
              type="button"
              onClick={() => exportDocumentSummaryText(activeDocument)}
              className="px-4 py-2 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg font-medium hover:border-brand-navy cursor-pointer whitespace-nowrap"
            >
              Download Report
            </button>
            <button
              type="button"
              disabled={reanalyzing}
              onClick={handleReanalyze}
              className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {reanalyzing ? 'Analyzing...' : 'Reanalyze Document'}
            </button>
          </div>
        </div>

        {/* Processing / Failed States */}
        {effectiveStatus === 'processing' && (
          <div className="p-10 rounded-md bg-white border border-light-outline-variant/60 panel-shadow text-center space-y-4">
            <span className="material-symbols-outlined text-[42px] text-brand-brass animate-spin">sync</span>
            <h2 className="font-headline text-headline-md text-light-primary">AI Analysis in Progress</h2>
            <p className="text-body-md text-light-on-surface-variant max-w-lg mx-auto">
              Jurivex AI is parsing contract clauses, computing risk tiers, and indexing verbatim citations for{' '}
              <strong>{activeDocument.name}</strong>.
            </p>
          </div>
        )}

        {effectiveStatus === 'failed' && (
          <div className="p-10 rounded-md bg-white border border-light-error/30 panel-shadow text-center space-y-4">
            <span className="material-symbols-outlined text-[42px] text-light-error">error_outline</span>
            <h2 className="font-headline text-headline-md text-light-primary">
              Analysis Not Completed
            </h2>
            <p className="text-body-md text-light-on-surface-variant max-w-lg mx-auto">
              No structured analysis is currently available for this document. Run AI Analysis to extract clauses, obligations, and risk findings.
            </p>
            <button
              type="button"
              onClick={handleReanalyze}
              className="px-5 py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
            >
              Run AI Analysis Now
            </button>
          </div>
        )}

        {/* Completed State */}
        {effectiveStatus === 'completed' && analysis && (
          <>
            {/* 5 Tabs */}
            <div className="border-b border-light-outline-variant/60 flex items-center gap-6 overflow-x-auto">
              {(
                ['Overview', 'Extracted Clauses', 'Risk Findings', 'Key Terms', 'Obligations'] as AnalysisTab[]
              ).map((tab) => (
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

            {activeTab === 'Overview' && (
              <div className="space-y-6">
                {/* Executive Summary + Risk Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-8 p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-title text-title-lg text-light-primary">Executive Summary</h2>
                      <span className="font-mono text-mono-sm text-light-outline">
                        {analysis.version} • Analyzed {analysis.analyzedDate}
                      </span>
                    </div>
                    <p className="text-body-md text-light-on-surface-variant leading-relaxed">
                      {analysis.executiveSummary}
                    </p>
                  </div>

                  <div className="lg:col-span-4 p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                    <h2 className="font-title text-title-md font-semibold text-light-primary">
                      Clause Risk Distribution
                    </h2>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-3 rounded bg-light-error-container/50">
                        <p className="font-mono text-title-lg font-bold text-light-on-error-container tabular-nums">
                          {riskCounts.high}
                        </p>
                        <p className="text-label-md text-light-on-error-container">High</p>
                      </div>
                      <div className="p-3 rounded bg-warning-container/60">
                        <p className="font-mono text-title-lg font-bold text-on-warning-container tabular-nums">
                          {riskCounts.medium}
                        </p>
                        <p className="text-label-md text-on-warning-container">Medium</p>
                      </div>
                      <div className="p-3 rounded bg-success-container/60">
                        <p className="font-mono text-title-lg font-bold text-on-success-container tabular-nums">
                          {riskCounts.low}
                        </p>
                        <p className="text-label-md text-on-success-container">Low</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Key Contract Information */}
                <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                  <h2 className="font-title text-title-lg text-light-primary">Key Contract Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Effective Date', val: analysis.keyContractInfo.effectiveDate },
                      { label: 'Duration', val: analysis.keyContractInfo.duration },
                      { label: 'Renewal Terms', val: analysis.keyContractInfo.renewalTerms },
                      { label: 'Payment Terms', val: analysis.keyContractInfo.paymentTerms },
                      { label: 'Governing Law', val: analysis.keyContractInfo.governingLaw },
                      { label: 'Termination', val: analysis.keyContractInfo.termination },
                      { label: 'Confidentiality', val: analysis.keyContractInfo.confidentiality },
                    ].map((item) => (
                      <div key={item.label} className="p-3.5 rounded bg-light-surface-container-low/70 border border-light-outline-variant/40">
                        <p className="text-label-md text-light-outline">{item.label}</p>
                        <p className="text-label-lg font-semibold text-light-primary mt-0.5">{item.val}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(activeTab === 'Overview' || activeTab === 'Extracted Clauses') && (
              <div className="bg-white rounded-md border border-light-outline-variant/60 panel-shadow overflow-hidden">
                <div className="p-5 border-b border-light-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-title text-title-lg text-light-primary">Extracted Clause Analysis</h2>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="search"
                      value={clauseSearch}
                      onChange={(e) => setClauseSearch(e.target.value)}
                      placeholder="Filter clauses..."
                      className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
                    />
                    <select
                      value={clauseRiskFilter}
                      onChange={(e) => setClauseRiskFilter(e.target.value)}
                      className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
                    >
                      <option value="All">All Risks</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline-variant/40 bg-light-surface-container-low/70 text-label-sm uppercase tracking-wider text-light-outline">
                        <th className="py-3 px-5">Clause</th>
                        <th className="py-3 px-3">Category</th>
                        <th className="py-3 px-3">Risk</th>
                        <th className="py-3 px-3">AI Summary</th>
                        <th className="py-3 px-5 text-right">Evidence</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant/40 text-body-sm">
                      {filteredClauses.map((c) => (
                        <tr key={c.id} className="hover:bg-light-surface-container-low/50">
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-light-primary">{c.title}</p>
                            <p className="font-mono text-mono-sm text-light-outline">{c.clauseNumber} • {c.sourcePage}</p>
                          </td>
                          <td className="py-3.5 px-3 text-light-on-surface-variant">{c.category}</td>
                          <td className="py-3.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-label-md font-semibold ${riskPill(c.riskLevel)}`}>
                              {c.riskLevel}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-light-on-surface-variant max-w-md">{c.aiFinding}</td>
                          <td className="py-3.5 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => openClauseSource(c)}
                              className="text-label-md font-semibold text-brand-navy hover:underline cursor-pointer whitespace-nowrap"
                            >
                              View Source
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {(activeTab === 'Overview' || activeTab === 'Risk Findings') && (
              <div className="space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">
                  Priority Risk Findings ({analysis.findings.length})
                </h2>
                {analysis.findings.length === 0 ? (
                  <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 text-body-sm text-light-outline">
                    No elevated risk findings flagged for this agreement.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {analysis.findings.map((f) => (
                      <div
                        key={f.id}
                        className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-mono-sm font-semibold text-brand-brass">
                              {f.id} • {f.clauseNumber} ({f.sourcePage})
                            </span>
                            <span className={`px-2 py-0.5 rounded text-label-md font-semibold ${riskPill(f.riskLevel)}`}>
                              {f.riskLevel} Risk
                            </span>
                          </div>
                          <h3 className="font-title text-title-md font-semibold text-light-primary">{f.title}</h3>
                          <p className="text-body-sm text-light-on-surface-variant">{f.aiExplanation}</p>
                        </div>

                        <div className="pt-3 border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => toggleFindingMark(activeDocument.id, f.id)}
                            className={`px-3 py-1.5 rounded text-label-md font-medium border transition-colors cursor-pointer ${
                              f.markedForReview
                                ? 'bg-warning-container text-on-warning-container border-warning/30'
                                : 'bg-white text-light-on-surface-variant border-light-outline-variant'
                            }`}
                          >
                            {f.markedForReview ? '★ Marked for Review' : '☆ Mark for Review'}
                          </button>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openFindingSource(f)}
                              className="text-label-md font-medium text-light-primary hover:underline cursor-pointer"
                            >
                              Quick Quote
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                navigate('finding-details', {
                                  documentId: activeDocument.id,
                                  findingId: f.id,
                                })
                              }
                              className="px-3 py-1.5 rounded bg-brand-navy text-white text-label-md font-semibold cursor-pointer"
                            >
                              Inspect Finding →
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'Key Terms' && (
              <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Extracted Key Terms</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis.keyTerms.map((kt, idx) => (
                    <div key={idx} className="p-4 rounded bg-light-surface-container-low/70 border border-light-outline-variant/50">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-semibold text-light-primary">{kt.term}</h3>
                        <span className="font-mono text-mono-sm text-brand-brass">{kt.clauseRef}</span>
                      </div>
                      <p className="text-body-sm text-light-on-surface-variant">{kt.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'Obligations' && (
              <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
                <h2 className="font-title text-title-lg text-light-primary">Contractual Obligations</h2>
                <div className="divide-y divide-light-outline-variant/40">
                  {analysis.obligations.map((ob, idx) => (
                    <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded bg-brand-navy/10 text-brand-navy text-label-md font-semibold mb-1">
                          {ob.party}
                        </span>
                        <p className="text-body-md text-light-primary">{ob.obligation}</p>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <p className="text-label-md font-semibold text-brand-brass">{ob.deadlineOrTrigger}</p>
                        <p className="font-mono text-mono-sm text-light-outline">{ob.clauseRef}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Preview State Switcher */}
        <div className="pt-2 flex items-center justify-end gap-2 text-label-md text-light-outline">
          <span>Analysis State:</span>
          {(['auto', 'processing', 'failed'] as const).map((st) => (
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
              {st === 'auto' ? 'Completed' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Source Evidence Slide-Over Drawer */}
      {drawerSource && (
        <div className="fixed inset-0 z-50 flex justify-end bg-brand-navy/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-start justify-between border-b border-light-outline-variant/40 pb-4">
                <div>
                  <span className="font-mono text-mono-sm text-brand-brass uppercase">
                    Source Evidence • {drawerSource.page}
                  </span>
                  <h3 className="font-headline text-headline-sm text-light-primary mt-1">
                    {drawerSource.clauseRef} — {drawerSource.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerSource(null)}
                  className="text-light-outline hover:text-light-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="p-5 rounded bg-warning-container/40 border-l-4 border-brand-brass space-y-2">
                <p className="font-mono text-mono-sm text-light-outline uppercase">Verbatim Document Excerpt</p>
                <p className="font-body text-body-md text-light-primary leading-relaxed">
                  &ldquo;{drawerSource.passage}&rdquo;
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-light-outline-variant/40 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDrawerSource(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Close
              </button>
              {drawerSource.findingId && (
                <button
                  type="button"
                  onClick={() => {
                    const id = drawerSource.findingId!;
                    setDrawerSource(null);
                    navigate('finding-details', { documentId: activeDocument.id, findingId: id });
                  }}
                  className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
                >
                  Open Full Finding Workbench
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
