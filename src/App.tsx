import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage';
import { AssistantPage } from './pages/AssistantPage';
import { ComparisonResultsPage } from './pages/ComparisonResultsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentDetailsPage } from './pages/DocumentDetailsPage';
import { DocumentLibraryPage } from './pages/DocumentLibraryPage';
import { FindingDetailsPage } from './pages/FindingDetailsPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { LandingPage } from './pages/LandingPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { UploadDocumentPage } from './pages/UploadDocumentPage';
import { VersionHistoryPage } from './pages/VersionHistoryPage';
import { WorkspaceMembersPage } from './pages/WorkspaceMembersPage';
import { WorkspaceSelectionPage } from './pages/WorkspaceSelectionPage';
import { WorkspaceSettingsPage } from './pages/WorkspaceSettingsPage';

function GlobalModalsAndToasts() {
  const {
    user,
    updateUserProfile,
    accountModalOpen,
    setAccountModalOpen,
    helpModalOpen,
    setHelpModalOpen,
    reportsModalOpen,
    setReportsModalOpen,
    activeWorkspaceDocuments,
    exportDocumentSummaryText,
    navigate,
    toasts,
  } = useApp();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [org, setOrg] = useState(user.organization);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setOrg(user.organization);
  }, [user, accountModalOpen]);

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name, email, organization: org });
    setAccountModalOpen(false);
  };

  return (
    <>
      {/* Account Settings Modal */}
      {accountModalOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAccount}
            className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow"
          >
            <div className="flex items-start justify-between">
              <h3 className="font-headline text-headline-sm text-light-primary">Account Settings</h3>
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="text-light-outline hover:text-light-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-label-md font-medium mb-1">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-md font-medium mb-1">Work Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </div>
              <div>
                <label className="block text-label-md font-medium mb-1">Organization</label>
                <input
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setAccountModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reports & Exports Modal */}
      {reportsModalOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-headline text-headline-sm text-light-primary">
                  Executive Legal Reports
                </h3>
                <p className="text-body-sm text-light-on-surface-variant">
                  Export structured AI summaries, risk findings, and clause matrices for any analyzed contract.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportsModalOpen(false)}
                className="text-light-outline hover:text-light-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="divide-y divide-light-outline-variant/40 max-h-80 overflow-y-auto">
              {activeWorkspaceDocuments.map((doc) => (
                <div key={doc.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-label-lg font-semibold text-light-primary">{doc.name}</p>
                    <p className="text-body-sm text-light-outline">
                      {doc.analysisStatus} • {doc.riskLevel} Risk
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReportsModalOpen(false);
                        navigate('analysis', { documentId: doc.id });
                      }}
                      className="px-3 py-1.5 rounded border border-light-outline-variant text-label-md cursor-pointer"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => exportDocumentSummaryText(doc)}
                      className="px-3 py-1.5 rounded bg-brand-navy text-white text-label-md font-semibold cursor-pointer"
                    >
                      Export .TXT
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Help & Documentation Modal */}
      {helpModalOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <div className="flex items-start justify-between">
              <h3 className="font-headline text-headline-sm text-light-primary">Jurivex AI Quick Guide</h3>
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="text-light-outline hover:text-light-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <ul className="space-y-2.5 text-body-sm text-light-on-surface-variant">
              <li>
                <strong className="text-light-primary">Upload &amp; Analyze:</strong> Upload any contract or paste agreement text to extract clauses and risks via Gemini AI.
              </li>
              <li>
                <strong className="text-light-primary">Finding Workbench:</strong> Inspect AI-flagged risks side-by-side with highlighted source passages and assign reviewers.
              </li>
              <li>
                <strong className="text-light-primary">Ask Jurivex:</strong> Query active agreements with strict inline citations and verbatim excerpts.
              </li>
              <li>
                <strong className="text-light-primary">Version Compare:</strong> Inspect redlines between revisions and record counsel sign-offs.
              </li>
            </ul>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-4 py-3 rounded-md shadow-lg border text-body-sm font-medium ${
                t.tone === 'error'
                  ? 'bg-light-error text-white border-light-error'
                  : t.tone === 'success'
                  ? 'bg-brand-navy text-white border-brand-brass/50'
                  : 'bg-white text-light-primary border-light-outline-variant'
              }`}
            >
              {t.text}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function JurivexRouter() {
  const { route } = useApp();

  const renderPage = () => {
    switch (route) {
      case 'landing':
        return <LandingPage />;
      case 'signin':
        return <SignInPage />;
      case 'signup':
        return <SignUpPage />;
      case 'forgot-password':
        return <ForgotPasswordPage />;
      case 'workspaces':
        return <WorkspaceSelectionPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'library':
        return <DocumentLibraryPage />;
      case 'upload':
        return <UploadDocumentPage />;
      case 'document-details':
        return <DocumentDetailsPage />;
      case 'analysis':
        return <AnalysisResultsPage />;
      case 'finding-details':
        return <FindingDetailsPage />;
      case 'assistant':
        return <AssistantPage />;
      case 'version-history':
        return <VersionHistoryPage />;
      case 'comparison':
        return <ComparisonResultsPage />;
      case 'members':
        return <WorkspaceMembersPage />;
      case 'settings':
        return <WorkspaceSettingsPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <>
      {renderPage()}
      <GlobalModalsAndToasts />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <JurivexRouter />
    </AppProvider>
  );
}
