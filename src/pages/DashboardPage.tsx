import React, { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';

export function DashboardPage() {
  const { user, activeWorkspace, activeWorkspaceDocuments, navigate } = useApp();
  const [tableFilter, setTableFilter] = useState<'All' | 'High Risk' | 'Pending'>('All');

  const firstName = user.name.split(' ')[0] || 'Alex';

  const stats = useMemo(() => {
    const total = activeWorkspaceDocuments.length;
    const analyzed = activeWorkspaceDocuments.filter((d) => d.analysisStatus === 'Analyzed').length;
    const pending = activeWorkspaceDocuments.filter((d) => d.analysisStatus === 'Processing' || d.analysisStatus === 'Failed').length;
    const flaggedFindings = activeWorkspaceDocuments.reduce(
      (acc, d) => acc + (d.analysis?.findings.filter((f) => f.riskLevel === 'High' || f.markedForReview).length || 0),
      0
    );
    const highRiskDocs = activeWorkspaceDocuments.filter((d) => d.riskLevel === 'High').length;
    const medRiskDocs = activeWorkspaceDocuments.filter((d) => d.riskLevel === 'Medium').length;
    const lowRiskDocs = activeWorkspaceDocuments.filter((d) => d.riskLevel === 'Low').length;
    return { total, analyzed, pending, flaggedFindings, highRiskDocs, medRiskDocs, lowRiskDocs };
  }, [activeWorkspaceDocuments]);

  const recentDocs = useMemo(() => {
    return activeWorkspaceDocuments.filter((d) => {
      if (tableFilter === 'High Risk') return d.riskLevel === 'High';
      if (tableFilter === 'Pending') return d.analysisStatus !== 'Analyzed';
      return true;
    });
  }, [activeWorkspaceDocuments, tableFilter]);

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

  const riskTotal = Math.max(1, stats.highRiskDocs + stats.medRiskDocs + stats.lowRiskDocs);

  return (
    <WorkspaceShell breadcrumb="Workspace Dashboard">
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
              {activeWorkspace.name} • {activeWorkspace.organization}
            </p>
            <h1 className="font-headline text-headline-lg text-light-primary mt-1">
              Good morning, {firstName}
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-0.5">
              Track active legal reviews, AI-flagged clause risks, and upcoming contract deadlines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('assistant')}
              className="px-4 py-2.5 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg font-medium hover:border-brand-navy transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-brand-brass">forum</span>
              <span>Ask Jurivex</span>
            </button>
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

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              label: 'Total Documents',
              value: stats.total,
              sub: 'Active workspace repository',
              icon: 'description',
              tone: 'text-brand-navy',
              action: () => navigate('library'),
            },
            {
              label: 'Analyzed Documents',
              value: stats.analyzed,
              sub: `${Math.round((stats.analyzed / Math.max(1, stats.total)) * 100)}% completion rate`,
              icon: 'task_alt',
              tone: 'text-success',
              action: () => navigate('analysis'),
            },
            {
              label: 'Pending Reviews',
              value: stats.pending,
              sub: 'Processing or awaiting retry',
              icon: 'hourglass_top',
              tone: 'text-warning',
              action: () => navigate('library'),
            },
            {
              label: 'Flagged Findings',
              value: stats.flaggedFindings,
              sub: 'Requires qualified counsel sign-off',
              icon: 'gpp_maybe',
              tone: 'text-light-error',
              action: () => navigate('finding-details'),
            },
          ].map((kpi) => (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.action}
              className="text-left p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow hover:border-brand-navy/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-label-md font-medium text-light-on-surface-variant">{kpi.label}</span>
                <span className={`material-symbols-outlined text-[21px] ${kpi.tone}`}>{kpi.icon}</span>
              </div>
              <p className="font-headline text-display-md-mobile text-light-primary mt-2 tabular-nums">
                {kpi.value}
              </p>
              <p className="text-body-sm text-light-outline mt-1">{kpi.sub}</p>
            </button>
          ))}
        </div>

        {/* Main 12-Col Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Documents Table (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-md border border-light-outline-variant/60 panel-shadow overflow-hidden">
            <div className="p-5 border-b border-light-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-title text-title-lg text-light-primary">Recent Documents</h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Select a document to inspect metadata, full text, or AI risk findings.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {(['All', 'High Risk', 'Pending'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setTableFilter(tab)}
                    className={`px-2.5 py-1 rounded text-label-md font-medium transition-colors cursor-pointer ${
                      tableFilter === tab
                        ? 'bg-brand-navy text-white'
                        : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant/40 bg-light-surface-container-low/60 text-label-sm uppercase tracking-wider text-light-outline">
                    <th className="py-3 px-5">Document</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Analysis</th>
                    <th className="py-3 px-3">Risk</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40 text-body-sm">
                  {recentDocs.map((doc) => (
                    <tr
                      key={doc.id}
                      onClick={() => navigate('document-details', { documentId: doc.id })}
                      className="hover:bg-light-surface-container-low/60 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-light-primary">{doc.name}</p>
                        <p className="text-label-md text-light-outline">
                          {doc.folder} • Modified {doc.lastModified}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-light-on-surface-variant">{doc.type}</td>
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
                      <td className="py-3.5 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(doc.analysisStatus === 'Analyzed' ? 'analysis' : 'document-details', {
                              documentId: doc.id,
                            })
                          }
                          className="text-label-md font-semibold text-brand-navy hover:underline cursor-pointer whitespace-nowrap"
                        >
                          {doc.analysisStatus === 'Analyzed' ? 'View Analysis' : 'Open File'}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {recentDocs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-light-outline">
                        No documents match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 bg-light-surface-container-low/40 border-t border-light-outline-variant/40 flex justify-between items-center">
              <span className="text-body-sm text-light-outline">
                Showing {recentDocs.length} of {activeWorkspaceDocuments.length} workspace documents
              </span>
              <button
                type="button"
                onClick={() => navigate('library')}
                className="text-label-md font-semibold text-brand-navy hover:underline cursor-pointer"
              >
                Open Document Library →
              </button>
            </div>
          </div>

          {/* Right Rail: Pending Actions, Risk Overview & AI Activity (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Risk Distribution */}
            <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md font-semibold text-light-primary">Risk Overview</h2>
                <span className="font-mono text-mono-sm text-light-outline">{stats.analyzed} Analyzed</span>
              </div>

              <div className="h-3 rounded-full overflow-hidden bg-light-surface-container flex">
                <div
                  style={{ width: `${(stats.highRiskDocs / riskTotal) * 100}%` }}
                  className="bg-light-error"
                  title="High Risk"
                />
                <div
                  style={{ width: `${(stats.medRiskDocs / riskTotal) * 100}%` }}
                  className="bg-brand-brass"
                  title="Medium Risk"
                />
                <div
                  style={{ width: `${(stats.lowRiskDocs / riskTotal) * 100}%` }}
                  className="bg-success"
                  title="Low Risk"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2 rounded bg-light-error-container/40">
                  <p className="font-mono text-title-md font-bold text-light-on-error-container tabular-nums">
                    {stats.highRiskDocs}
                  </p>
                  <p className="text-label-md text-light-on-error-container">High</p>
                </div>
                <div className="p-2 rounded bg-warning-container/60">
                  <p className="font-mono text-title-md font-bold text-on-warning-container tabular-nums">
                    {stats.medRiskDocs}
                  </p>
                  <p className="text-label-md text-on-warning-container">Medium</p>
                </div>
                <div className="p-2 rounded bg-success-container/60">
                  <p className="font-mono text-title-md font-bold text-on-success-container tabular-nums">
                    {stats.lowRiskDocs}
                  </p>
                  <p className="text-label-md text-on-success-container">Low</p>
                </div>
              </div>
            </div>

            {/* Pending Actions */}
            <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3.5">
              <h2 className="font-title text-title-md font-semibold text-light-primary">Pending Actions</h2>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    navigate('finding-details', { documentId: 'doc_msa_2024', findingId: 'FND-0042' })
                  }
                  className="w-full p-3 rounded border border-light-outline-variant/60 hover:border-brand-navy/50 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-error font-semibold">FND-0042 • HIGH</span>
                    <span className="material-symbols-outlined text-[16px] text-light-outline">chevron_right</span>
                  </div>
                  <p className="text-label-lg font-semibold text-light-primary mt-0.5">
                    Review Broad Limitation of Liability
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant">Master Service Agreement.pdf • Section 6.1</p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('comparison', { documentId: 'doc_msa_2024' })}
                  className="w-full p-3 rounded border border-light-outline-variant/60 hover:border-brand-navy/50 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-brand-brass font-semibold">REDLINE DIFF</span>
                    <span className="material-symbols-outlined text-[16px] text-light-outline">chevron_right</span>
                  </div>
                  <p className="text-label-lg font-semibold text-light-primary mt-0.5">
                    Sign Off on MSA v2.0 → v3.0 Changes
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant">16 modified or added clauses</p>
                </button>
              </div>
            </div>

            {/* Recent AI Activity */}
            <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3">
              <h2 className="font-title text-title-md font-semibold text-light-primary">Recent AI Activity</h2>
              <div className="space-y-3 text-body-sm">
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-brand-brass mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-light-primary">Analyzed Master Service Agreement v3.0</p>
                    <p className="text-label-md text-light-outline">38 clauses parsed • 2 high-risk findings</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-success mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-light-primary">Verified Helion Robotics Mutual NDA</p>
                    <p className="text-label-md text-light-outline">5-year survival confirmed • Low risk</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-brand-navy mt-1.5 shrink-0" />
                  <div>
                    <p className="font-medium text-light-primary">Answered 3 source-cited queries</p>
                    <p className="text-label-md text-light-outline">Ask Jurivex Assistant • Today</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
