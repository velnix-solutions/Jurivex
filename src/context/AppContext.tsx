import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_USER,
  INITIAL_COMPARISON_CLAUSES,
  INITIAL_CONVERSATIONS,
  INITIAL_DOCUMENTS,
  INITIAL_INVITATIONS,
  INITIAL_MEMBERS,
  INITIAL_WORKSPACES,
} from '../data/mockData';
import {
  AssistantConversation,
  AssistantMessage,
  ComparisonClause,
  DocumentAnalysis,
  DocumentRecord,
  FindingRecord,
  MemberRole,
  PendingInvitation,
  ReviewStatus,
  RouteId,
  UserProfile,
  Workspace,
  WorkspaceMember,
  WorkspaceSettingsData,
} from '../types/jurivex';

const STORAGE_KEY = 'jurivex_state_v1';

const VALID_ROUTES: RouteId[] = [
  'landing',
  'signin',
  'signup',
  'forgot-password',
  'workspaces',
  'dashboard',
  'library',
  'upload',
  'document-details',
  'analysis',
  'finding-details',
  'assistant',
  'version-history',
  'comparison',
  'members',
  'settings',
];

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'success' | 'error';
}

interface PersistedState {
  isAuthenticated: boolean;
  user: UserProfile;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  documents: DocumentRecord[];
  activeDocumentId: string;
  activeFindingId: string;
  conversations: AssistantConversation[];
  activeConversationId: string;
  comparisonClauses: ComparisonClause[];
  members: WorkspaceMember[];
  invitations: PendingInvitation[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && Array.isArray(parsed.workspaces) && Array.isArray(parsed.documents)) {
        return {
          isAuthenticated: Boolean(parsed.isAuthenticated),
          user: parsed.user || DEFAULT_USER,
          workspaces: parsed.workspaces,
          activeWorkspaceId: parsed.activeWorkspaceId || parsed.workspaces[0]?.id || 'ws_corp_legal',
          documents: parsed.documents,
          activeDocumentId: parsed.activeDocumentId || parsed.documents[0]?.id || 'doc_msa_2024',
          activeFindingId: parsed.activeFindingId || 'FND-0042',
          conversations: parsed.conversations || INITIAL_CONVERSATIONS,
          activeConversationId: parsed.activeConversationId || INITIAL_CONVERSATIONS[0].id,
          comparisonClauses: parsed.comparisonClauses || INITIAL_COMPARISON_CLAUSES,
          members: parsed.members || INITIAL_MEMBERS,
          invitations: parsed.invitations || INITIAL_INVITATIONS,
        };
      }
    }
  } catch {
    // Fallback cleanly to initial seed state
  }
  return {
    isAuthenticated: false,
    user: DEFAULT_USER,
    workspaces: INITIAL_WORKSPACES,
    activeWorkspaceId: INITIAL_WORKSPACES[0].id,
    documents: INITIAL_DOCUMENTS,
    activeDocumentId: INITIAL_DOCUMENTS[0].id,
    activeFindingId: 'FND-0042',
    conversations: INITIAL_CONVERSATIONS,
    activeConversationId: INITIAL_CONVERSATIONS[0].id,
    comparisonClauses: INITIAL_COMPARISON_CLAUSES,
    members: INITIAL_MEMBERS,
    invitations: INITIAL_INVITATIONS,
  };
}

function parseRouteFromHash(): RouteId {
  const clean = window.location.hash.replace(/^#\/?/, '').trim() as RouteId;
  return VALID_ROUTES.includes(clean) ? clean : 'landing';
}

interface AppContextValue {
  route: RouteId;
  navigate: (to: RouteId, opts?: { documentId?: string; findingId?: string; searchQuery?: string }) => void;
  isAuthenticated: boolean;
  user: UserProfile;
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  activeWorkspaceDocuments: DocumentRecord[];
  activeDocument: DocumentRecord;
  activeFinding: FindingRecord | null;
  documents: DocumentRecord[];
  conversations: AssistantConversation[];
  activeConversation: AssistantConversation | null;
  comparisonClauses: ComparisonClause[];
  members: WorkspaceMember[];
  invitations: PendingInvitation[];
  toasts: ToastMessage[];
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  accountModalOpen: boolean;
  setAccountModalOpen: (open: boolean) => void;
  helpModalOpen: boolean;
  setHelpModalOpen: (open: boolean) => void;
  reportsModalOpen: boolean;
  setReportsModalOpen: (open: boolean) => void;
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  signIn: (email: string, name?: string) => void;
  signUp: (fullName: string, email: string, organization: string) => void;
  signOut: () => void;
  updateUserProfile: (updates: Partial<UserProfile>) => void;
  selectWorkspace: (workspaceId: string) => void;
  createWorkspace: (payload: { name: string; type: Workspace['type']; organization: string }) => void;
  updateWorkspaceSettings: (workspaceId: string, settings: WorkspaceSettingsData) => void;
  transferWorkspaceOwnership: (workspaceId: string, newOwnerEmail: string) => void;
  deleteWorkspace: (workspaceId: string) => void;
  setActiveDocumentId: (docId: string) => void;
  setActiveFindingId: (findingId: string) => void;
  uploadAndCreateDocument: (payload: {
    fileName: string;
    fileSize: string;
    title: string;
    type: string;
    folder: string;
    confidentiality: DocumentRecord['confidentiality'];
    description: string;
    tags: string[];
    content: string;
    runAi: boolean;
    analysisOptions: string[];
  }) => Promise<{ doc: DocumentRecord; aiError?: string }>;
  reanalyzeDocument: (docId: string, options?: string[]) => Promise<{ ok: boolean; error?: string }>;
  updateDocumentMetadata: (
    docId: string,
    updates: Partial<Pick<DocumentRecord, 'title' | 'name' | 'type' | 'folder' | 'confidentiality' | 'description' | 'tags'>>
  ) => void;
  deleteDocuments: (docIds: string[]) => void;
  updateFinding: (docId: string, findingId: string, updates: Partial<FindingRecord>) => void;
  toggleFindingMark: (docId: string, findingId: string) => void;
  setActiveConversationId: (convId: string) => void;
  createNewConversation: (documentId?: string) => string;
  clearConversation: (convId: string) => void;
  setConversationDocument: (convId: string, documentId: string) => void;
  askAssistantQuestion: (convId: string, question: string) => Promise<{ ok: boolean; error?: string }>;
  uploadNewVersion: (docId: string, payload: { fileName: string; size: string; notes: string; autoAnalyze: boolean }) => void;
  restoreDocumentVersion: (docId: string, versionTag: string) => void;
  updateComparisonClause: (clauseId: string, updates: Partial<ComparisonClause>) => void;
  addComparisonComment: (clauseId: string, comment: string) => void;
  inviteMember: (email: string, role: Exclude<MemberRole, 'Owner'>, message?: string) => void;
  updateMemberRole: (memberId: string, role: MemberRole) => void;
  toggleMemberStatus: (memberId: string) => void;
  removeMember: (memberId: string) => void;
  resendInvitation: (invId: string) => void;
  cancelInvitation: (invId: string) => void;
  exportDocumentSummaryText: (doc: DocumentRecord) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [route, setRoute] = useState<RouteId>(parseRouteFromHash);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [reportsModalOpen, setReportsModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const pushToast = (text: string, tone: ToastMessage['tone'] = 'default') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const navigate: AppContextValue['navigate'] = (to, opts) => {
    if (opts?.documentId) {
      setState((prev) => ({ ...prev, activeDocumentId: opts.documentId! }));
    }
    if (opts?.findingId) {
      setState((prev) => ({ ...prev, activeFindingId: opts.findingId! }));
    }
    if (typeof opts?.searchQuery === 'string') {
      setGlobalSearchQuery(opts.searchQuery);
    }
    setRoute(to);
    window.location.hash = `#/${to}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeWorkspace = useMemo(
    () => state.workspaces.find((w) => w.id === state.activeWorkspaceId) || state.workspaces[0],
    [state.workspaces, state.activeWorkspaceId]
  );

  const activeWorkspaceDocuments = useMemo(
    () => state.documents.filter((d) => d.workspaceId === activeWorkspace.id),
    [state.documents, activeWorkspace.id]
  );

  const activeDocument = useMemo(() => {
    const exact = state.documents.find((d) => d.id === state.activeDocumentId);
    if (exact) return exact;
    return activeWorkspaceDocuments[0] || state.documents[0];
  }, [state.documents, state.activeDocumentId, activeWorkspaceDocuments]);

  const activeFinding = useMemo(() => {
    const findings = activeDocument?.analysis?.findings || [];
    return findings.find((f) => f.id === state.activeFindingId) || findings[0] || null;
  }, [activeDocument, state.activeFindingId]);

  const activeConversation = useMemo(() => {
    const wsConvs = state.conversations.filter((c) => c.workspaceId === activeWorkspace.id);
    return (
      wsConvs.find((c) => c.id === state.activeConversationId) ||
      state.conversations.find((c) => c.id === state.activeConversationId) ||
      wsConvs[0] ||
      null
    );
  }, [state.conversations, state.activeConversationId, activeWorkspace.id]);

  const signIn = (email: string, name?: string) => {
    const cleanEmail = email.trim() || DEFAULT_USER.email;
    const derivedName =
      name?.trim() ||
      cleanEmail
        .split('@')[0]
        .split(/[._-]/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ') ||
      DEFAULT_USER.name;
    const initials = derivedName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        name: derivedName,
        email: cleanEmail,
        initials: initials || 'AM',
      },
    }));
    navigate('workspaces');
    pushToast(`Signed in as ${derivedName}`, 'success');
  };

  const signUp = (fullName: string, email: string, organization: string) => {
    const initials = fullName
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        id: `usr_${Date.now()}`,
        name: fullName.trim() || DEFAULT_USER.name,
        initials: initials || 'AM',
        email: email.trim() || DEFAULT_USER.email,
        organization: organization.trim() || 'ExampleCorp Legal',
        role: 'Owner',
      },
    }));
    navigate('workspaces');
    pushToast('Account created. Select a workspace to begin.', 'success');
  };

  const signOut = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    setAccountModalOpen(false);
    navigate('signin');
    pushToast('You have been signed out.');
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => {
      const nextName = updates.name ?? prev.user.name;
      const initials = nextName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('');
      return {
        ...prev,
        user: { ...prev.user, ...updates, initials: initials || prev.user.initials },
      };
    });
    pushToast('Account settings updated.', 'success');
  };

  const selectWorkspace = (workspaceId: string) => {
    setState((prev) => {
      const firstDoc = prev.documents.find((d) => d.workspaceId === workspaceId) || prev.documents[0];
      return {
        ...prev,
        activeWorkspaceId: workspaceId,
        activeDocumentId: firstDoc ? firstDoc.id : prev.activeDocumentId,
        workspaces: prev.workspaces.map((w) =>
          w.id === workspaceId ? { ...w, lastAccessed: 'Just now' } : w
        ),
      };
    });
    navigate('dashboard');
  };

  const createWorkspace = (payload: { name: string; type: Workspace['type']; organization: string }) => {
    const id = `ws_${Date.now()}`;
    const templateSettings = {
      ...INITIAL_WORKSPACES[0].settings,
      workspaceName: payload.name,
      organizationName: payload.organization || state.user.organization,
    };
    const newWs: Workspace = {
      id,
      name: payload.name,
      organization: payload.organization || state.user.organization,
      type: payload.type,
      role: 'Owner',
      memberCount: 1,
      lastAccessed: 'Just now',
      ownerName: state.user.name,
      icon: payload.type === 'Personal' ? 'person_outline' : payload.type === 'Legal Operations' ? 'gavel' : 'corporate_fare',
      settings: templateSettings,
    };
    setState((prev) => ({
      ...prev,
      workspaces: [...prev.workspaces, newWs],
      activeWorkspaceId: id,
    }));
    pushToast(`Workspace "${payload.name}" created.`, 'success');
  };

  const updateWorkspaceSettings = (workspaceId: string, settings: WorkspaceSettingsData) => {
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((w) =>
        w.id === workspaceId
          ? { ...w, name: settings.workspaceName, organization: settings.organizationName, settings }
          : w
      ),
    }));
    pushToast('Workspace settings saved.', 'success');
  };

  const transferWorkspaceOwnership = (workspaceId: string, newOwnerEmail: string) => {
    setState((prev) => ({
      ...prev,
      workspaces: prev.workspaces.map((w) =>
        w.id === workspaceId ? { ...w, ownerName: newOwnerEmail, role: 'Admin' } : w
      ),
    }));
    pushToast(`Ownership transfer initiated to ${newOwnerEmail}.`, 'success');
  };

  const deleteWorkspace = (workspaceId: string) => {
    setState((prev) => {
      const remaining = prev.workspaces.filter((w) => w.id !== workspaceId);
      const nextList = remaining.length > 0 ? remaining : INITIAL_WORKSPACES;
      return {
        ...prev,
        workspaces: nextList,
        activeWorkspaceId: nextList[0].id,
      };
    });
    navigate('workspaces');
    pushToast('Workspace permanently deleted.');
  };

  const setActiveDocumentId = (docId: string) => {
    setState((prev) => ({ ...prev, activeDocumentId: docId }));
  };

  const setActiveFindingId = (findingId: string) => {
    setState((prev) => ({ ...prev, activeFindingId: findingId }));
  };

  const mapServerAnalysis = (raw: any, versionTag: string): DocumentAnalysis => {
    const clauses = Array.isArray(raw.clauses)
      ? raw.clauses.map((c: any, idx: number) => ({
          id: `cls_${Date.now()}_${idx}`,
          clauseNumber: c.clauseNumber || `Section ${idx + 1}`,
          title: c.title || 'Extracted Clause',
          category: c.category || 'General',
          riskLevel: c.riskLevel === 'High' || c.riskLevel === 'Medium' ? c.riskLevel : 'Low',
          aiFinding: c.aiFinding || '',
          sourcePage: c.sourcePage || 'Page 1',
          passage: c.passage || '',
          reviewStatus: c.riskLevel === 'Low' ? ('Reviewed' as const) : ('Needs Review' as const),
        }))
      : [];

    const findings = Array.isArray(raw.findings)
      ? raw.findings.map((f: any, idx: number) => ({
          id: f.id || `FND-${String(100 + idx).padStart(4, '0')}`,
          title: f.title || 'Identified Risk Finding',
          clauseNumber: f.clauseNumber || 'Section 1',
          category: f.category || 'Contract Risk',
          sourcePage: f.sourcePage || 'Page 1',
          riskLevel: f.riskLevel === 'High' || f.riskLevel === 'Medium' ? f.riskLevel : 'Low',
          reviewStatus: 'Open' as ReviewStatus,
          assignedReviewer: 'Unassigned',
          markedForReview: f.riskLevel === 'High',
          aiExplanation: f.aiExplanation || '',
          whyItMatters: f.whyItMatters || '',
          reviewConsideration: f.reviewConsideration || '',
          excerpt: f.excerpt || '',
          reviewerNotes: '',
        }))
      : [];

    return {
      analyzedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      version: versionTag,
      executiveSummary: raw.executiveSummary || 'AI summary generated.',
      overallRisk: raw.overallRisk === 'High' || raw.overallRisk === 'Medium' ? raw.overallRisk : 'Low',
      keyContractInfo: {
        effectiveDate: raw.keyContractInfo?.effectiveDate || 'Not specified',
        duration: raw.keyContractInfo?.duration || 'Not specified',
        renewalTerms: raw.keyContractInfo?.renewalTerms || 'Not specified',
        paymentTerms: raw.keyContractInfo?.paymentTerms || 'Not specified',
        governingLaw: raw.keyContractInfo?.governingLaw || 'Not specified',
        termination: raw.keyContractInfo?.termination || 'Not specified',
        confidentiality: raw.keyContractInfo?.confidentiality || 'Not specified',
      },
      clauses,
      findings,
      keyTerms: Array.isArray(raw.keyTerms) ? raw.keyTerms : [],
      obligations: Array.isArray(raw.obligations) ? raw.obligations : [],
    };
  };

  const uploadAndCreateDocument: AppContextValue['uploadAndCreateDocument'] = async (payload) => {
    const wordCount = payload.content.trim().split(/\s+/).filter(Boolean).length;
    const estPages = Math.max(1, Math.ceil(wordCount / 320));
    const docId = `doc_${Date.now()}`;
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const baseDoc: DocumentRecord = {
      id: docId,
      workspaceId: activeWorkspace.id,
      name: payload.fileName,
      title: payload.title.trim() || payload.fileName.replace(/\.[^/.]+$/, ''),
      type: payload.type,
      folder: payload.folder,
      lastModified: today,
      uploadedBy: state.user.name,
      analysisStatus: payload.runAi ? 'Processing' : 'Analyzed',
      riskLevel: payload.runAi ? 'Pending' : 'Not Available',
      confidentiality: payload.confidentiality,
      description: payload.description || 'Uploaded via Jurivex Document Ingestion.',
      tags: payload.tags,
      fileSize: payload.fileSize,
      pages: estPages,
      words: wordCount,
      clauseCount: 0,
      refCode: `DOC-2024-${Math.floor(1000 + Math.random() * 8999)}`,
      fullText: payload.content,
      versions: [
        {
          version: 'v1.0',
          date: `${today} • Just now`,
          size: payload.fileSize,
          uploadedBy: state.user.name,
          status: 'Current',
          aiStatus: payload.runAi ? 'Pending' : 'Completed',
          notes: 'Initial upload to workspace repository.',
        },
      ],
      activity: [
        {
          id: `act_${Date.now()}`,
          type: 'upload',
          title: 'Document Uploaded',
          meta: `${today} • ${state.user.name}`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      documents: [baseDoc, ...prev.documents],
      activeDocumentId: docId,
    }));

    if (!payload.runAi) {
      return { doc: baseDoc };
    }

    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: baseDoc.title,
          documentType: baseDoc.type,
          content: payload.content,
          options: payload.analysisOptions,
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || 'AI analysis service returned an error.');
      }
      const analysis = mapServerAnalysis(json, 'v1.0');
      const analyzedDoc: DocumentRecord = {
        ...baseDoc,
        analysisStatus: 'Analyzed',
        riskLevel: analysis.overallRisk,
        clauseCount: analysis.clauses.length,
        analysis,
        versions: baseDoc.versions.map((v) => ({ ...v, aiStatus: 'Completed' })),
        activity: [
          {
            id: `act_ai_${Date.now()}`,
            type: 'analysis',
            title: 'AI Analysis Completed (v1.0)',
            meta: `${today} • ${analysis.clauses.length} clauses extracted • ${analysis.overallRisk} Risk`,
          },
          ...baseDoc.activity,
        ],
      };
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => (d.id === docId ? analyzedDoc : d)),
        activeDocumentId: docId,
        activeFindingId: analysis.findings[0]?.id || prev.activeFindingId,
      }));
      return { doc: analyzedDoc };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI analysis failed.';
      const failedDoc: DocumentRecord = {
        ...baseDoc,
        analysisStatus: 'Failed',
        riskLevel: 'Not Available',
      };
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => (d.id === docId ? failedDoc : d)),
      }));
      return { doc: failedDoc, aiError: msg };
    }
  };

  const reanalyzeDocument: AppContextValue['reanalyzeDocument'] = async (docId, options) => {
    const target = state.documents.find((d) => d.id === docId);
    if (!target) return { ok: false, error: 'Document not found.' };

    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === docId ? { ...d, analysisStatus: 'Processing', riskLevel: 'Pending' } : d
      ),
    }));

    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: target.title,
          documentType: target.type,
          content: target.fullText,
          options,
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || 'AI reanalysis failed.');
      }
      const currentVer = target.versions[0]?.version || 'v1.0';
      const analysis = mapServerAnalysis(json, currentVer);
      const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === docId
            ? {
                ...d,
                analysisStatus: 'Analyzed',
                riskLevel: analysis.overallRisk,
                clauseCount: Math.max(d.clauseCount, analysis.clauses.length),
                analysis,
                versions: d.versions.map((v, i) => (i === 0 ? { ...v, aiStatus: 'Completed' } : v)),
                activity: [
                  {
                    id: `act_re_${Date.now()}`,
                    type: 'analysis',
                    title: `AI Re-analysis Completed (${currentVer})`,
                    meta: `${today} • ${analysis.clauses.length} clauses • ${analysis.overallRisk} Risk`,
                  },
                  ...d.activity,
                ],
              }
            : d
        ),
        activeFindingId: analysis.findings[0]?.id || prev.activeFindingId,
      }));
      pushToast('AI document analysis completed.', 'success');
      return { ok: true };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'AI analysis failed.';
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === docId ? { ...d, analysisStatus: 'Failed', riskLevel: 'Not Available' } : d
        ),
      }));
      pushToast(error, 'error');
      return { ok: false, error };
    }
  };

  const updateDocumentMetadata: AppContextValue['updateDocumentMetadata'] = (docId, updates) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) =>
        d.id === docId
          ? {
              ...d,
              ...updates,
              lastModified: today,
              activity: [
                {
                  id: `act_meta_${Date.now()}`,
                  type: 'edit',
                  title: 'Document Metadata Updated',
                  meta: `${today} • ${prev.user.name}`,
                },
                ...d.activity,
              ],
            }
          : d
      ),
    }));
    pushToast('Document details updated.', 'success');
  };

  const deleteDocuments = (docIds: string[]) => {
    setState((prev) => {
      const remaining = prev.documents.filter((d) => !docIds.includes(d.id));
      const fallback = remaining.find((d) => d.workspaceId === prev.activeWorkspaceId) || remaining[0];
      return {
        ...prev,
        documents: remaining,
        activeDocumentId: docIds.includes(prev.activeDocumentId) ? (fallback?.id || '') : prev.activeDocumentId,
      };
    });
    pushToast(docIds.length === 1 ? 'Document deleted.' : `${docIds.length} documents deleted.`);
  };

  const updateFinding = (docId: string, findingId: string, updates: Partial<FindingRecord>) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => {
        if (d.id !== docId || !d.analysis) return d;
        return {
          ...d,
          analysis: {
            ...d.analysis,
            findings: d.analysis.findings.map((f) => (f.id === findingId ? { ...f, ...updates } : f)),
          },
        };
      }),
    }));
  };

  const toggleFindingMark = (docId: string, findingId: string) => {
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => {
        if (d.id !== docId || !d.analysis) return d;
        return {
          ...d,
          analysis: {
            ...d.analysis,
            findings: d.analysis.findings.map((f) =>
              f.id === findingId ? { ...f, markedForReview: !f.markedForReview } : f
            ),
          },
        };
      }),
    }));
  };

  const setActiveConversationId = (convId: string) => {
    setState((prev) => ({ ...prev, activeConversationId: convId }));
  };

  const createNewConversation = (documentId?: string) => {
    const id = `conv_${Date.now()}`;
    const targetDocId = documentId || activeDocument?.id || '';
    const targetDoc = state.documents.find((d) => d.id === targetDocId);
    const newConv: AssistantConversation = {
      id,
      workspaceId: activeWorkspace.id,
      title: targetDoc ? `New Review: ${targetDoc.title}` : 'New Legal Research',
      documentId: targetDocId,
      updatedAt: 'Just now',
      messages: [],
    };
    setState((prev) => ({
      ...prev,
      conversations: [newConv, ...prev.conversations],
      activeConversationId: id,
    }));
    return id;
  };

  const clearConversation = (convId: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) => (c.id === convId ? { ...c, messages: [], updatedAt: 'Just now' } : c)),
    }));
    pushToast('Conversation cleared.');
  };

  const setConversationDocument = (convId: string, documentId: string) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === convId ? { ...c, documentId, updatedAt: 'Just now' } : c
      ),
    }));
  };

  const askAssistantQuestion: AppContextValue['askAssistantQuestion'] = async (convId, question) => {
    const conv = state.conversations.find((c) => c.id === convId);
    if (!conv) return { ok: false, error: 'Conversation not found.' };
    const doc = state.documents.find((d) => d.id === conv.documentId);
    if (!doc) return { ok: false, error: 'Select a document context before asking a question.' };

    const timeStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const userMsg: AssistantMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      text: question,
      timestamp: timeStr,
    };

    const nextTitle =
      conv.messages.length === 0 ? (question.length > 36 ? `${question.slice(0, 36)}…` : question) : conv.title;

    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === convId
          ? { ...c, title: nextTitle, updatedAt: 'Just now', messages: [...c.messages, userMsg] }
          : c
      ),
    }));

    try {
      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentTitle: doc.name,
          documentContent: doc.fullText,
          question,
          history: conv.messages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || 'Assistant service unavailable.');
      }
      const aiMsg: AssistantMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        text: json.answerSummary || 'No answer returned.',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        hasSourceEvidence: Boolean(json.hasSourceEvidence),
        keyPoints: Array.isArray(json.keyPoints) ? json.keyPoints : [],
        citations: Array.isArray(json.citations) ? json.citations : [],
      };
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === convId ? { ...c, updatedAt: 'Just now', messages: [...c.messages, aiMsg] } : c
        ),
      }));
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Assistant request failed.';
      const errMsg: AssistantMessage = {
        id: `msg_e_${Date.now()}`,
        role: 'assistant',
        text: 'Unable to retrieve document-grounded answer.',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
        errorMessage: msg,
      };
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === convId ? { ...c, messages: [...c.messages, errMsg] } : c
        ),
      }));
      return { ok: false, error: msg };
    }
  };

  const uploadNewVersion: AppContextValue['uploadNewVersion'] = (docId, payload) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => {
        if (d.id !== docId) return d;
        const nextNum = d.versions.length + 1;
        const newVer = `v${nextNum}.0`;
        const updatedVersions = [
          {
            version: newVer,
            date: `${today} • Just now`,
            size: payload.size,
            uploadedBy: prev.user.name,
            status: 'Current' as const,
            aiStatus: payload.autoAnalyze ? ('Completed' as const) : ('Pending' as const),
            notes: payload.notes || `Uploaded ${payload.fileName}`,
          },
          ...d.versions.map((v) => ({ ...v, status: 'Historical' as const })),
        ];
        return {
          ...d,
          lastModified: today,
          fileSize: payload.size,
          versions: updatedVersions,
          activity: [
            {
              id: `act_v_${Date.now()}`,
              type: 'upload',
              title: `Version ${newVer} Uploaded`,
              meta: `${today} • ${prev.user.name}`,
            },
            ...d.activity,
          ],
        };
      }),
    }));
    pushToast('New document version uploaded.', 'success');
  };

  const restoreDocumentVersion = (docId: string, versionTag: string) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    setState((prev) => ({
      ...prev,
      documents: prev.documents.map((d) => {
        if (d.id !== docId) return d;
        const source = d.versions.find((v) => v.version === versionTag);
        if (!source) return d;
        const nextNum = d.versions.length + 1;
        const restoredTag = `v${nextNum}.0`;
        return {
          ...d,
          lastModified: today,
          versions: [
            {
              ...source,
              version: restoredTag,
              date: `${today} • Just now`,
              uploadedBy: prev.user.name,
              status: 'Current',
              notes: `Restored from ${versionTag}: ${source.notes}`,
            },
            ...d.versions.map((v) => ({ ...v, status: 'Historical' as const })),
          ],
        };
      }),
    }));
    pushToast(`Restored ${versionTag} as current active version.`, 'success');
  };

  const updateComparisonClause = (clauseId: string, updates: Partial<ComparisonClause>) => {
    setState((prev) => ({
      ...prev,
      comparisonClauses: prev.comparisonClauses.map((c) => (c.id === clauseId ? { ...c, ...updates } : c)),
    }));
  };

  const addComparisonComment = (clauseId: string, comment: string) => {
    if (!comment.trim()) return;
    setState((prev) => ({
      ...prev,
      comparisonClauses: prev.comparisonClauses.map((c) =>
        c.id === clauseId ? { ...c, comments: [...c.comments, `${prev.user.name}: ${comment.trim()}`] } : c
      ),
    }));
    pushToast('Reviewer note added.', 'success');
  };

  const inviteMember = (email: string, role: Exclude<MemberRole, 'Owner'>, _message?: string) => {
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const inv: PendingInvitation = {
      id: `inv_${Date.now()}`,
      workspaceId: activeWorkspace.id,
      email: email.trim(),
      role,
      sent: today,
      expires: 'In 7 days',
      status: 'Pending',
    };
    setState((prev) => ({
      ...prev,
      invitations: [inv, ...prev.invitations],
    }));
    pushToast(`Invitation sent to ${email}`, 'success');
  };

  const updateMemberRole = (memberId: string, role: MemberRole) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
    }));
    pushToast(`Member role updated to ${role}.`, 'success');
  };

  const toggleMemberStatus = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, status: m.status === 'Suspended' ? 'Active' : 'Suspended' } : m
      ),
    }));
    pushToast('Member access status updated.', 'success');
  };

  const removeMember = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== memberId),
    }));
    pushToast('Member removed from workspace.');
  };

  const resendInvitation = (invId: string) => {
    setState((prev) => ({
      ...prev,
      invitations: prev.invitations.map((inv) => (inv.id === invId ? { ...inv, expires: 'In 7 days' } : inv)),
    }));
    pushToast('Invitation email resent.', 'success');
  };

  const cancelInvitation = (invId: string) => {
    setState((prev) => ({
      ...prev,
      invitations: prev.invitations.filter((inv) => inv.id !== invId),
    }));
    pushToast('Invitation cancelled.');
  };

  const exportDocumentSummaryText = (doc: DocumentRecord) => {
    const lines = [
      `JURIVEX AI — LEGAL ANALYSIS REPORT`,
      `Document: ${doc.name} (${doc.refCode})`,
      `Workspace: ${activeWorkspace.name}`,
      `Type: ${doc.type} | Folder: ${doc.folder} | Confidentiality: ${doc.confidentiality}`,
      `Overall Risk: ${doc.riskLevel}`,
      '',
      `EXECUTIVE SUMMARY`,
      doc.analysis?.executiveSummary || doc.description,
      '',
      `PRIORITY FINDINGS (${doc.analysis?.findings.length || 0})`,
      ...(doc.analysis?.findings.map(
        (f) => `- [${f.id}] ${f.title} (${f.riskLevel} Risk, ${f.clauseNumber}): ${f.aiExplanation}`
      ) || ['None']),
      '',
      `EXTRACTED CLAUSES (${doc.analysis?.clauses.length || 0})`,
      ...(doc.analysis?.clauses.map(
        (c) => `- ${c.clauseNumber} ${c.title} (${c.riskLevel}): ${c.aiFinding}`
      ) || ['None']),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.title.replace(/\s+/g, '_')}_Jurivex_Report.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast(`Exported report for ${doc.name}`, 'success');
  };

  const value: AppContextValue = {
    route,
    navigate,
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    workspaces: state.workspaces,
    activeWorkspace,
    activeWorkspaceDocuments,
    activeDocument,
    activeFinding,
    documents: state.documents,
    conversations: state.conversations,
    activeConversation,
    comparisonClauses: state.comparisonClauses,
    members: state.members,
    invitations: state.invitations,
    toasts,
    globalSearchQuery,
    setGlobalSearchQuery,
    accountModalOpen,
    setAccountModalOpen,
    helpModalOpen,
    setHelpModalOpen,
    reportsModalOpen,
    setReportsModalOpen,
    pushToast,
    signIn,
    signUp,
    signOut,
    updateUserProfile,
    selectWorkspace,
    createWorkspace,
    updateWorkspaceSettings,
    transferWorkspaceOwnership,
    deleteWorkspace,
    setActiveDocumentId,
    setActiveFindingId,
    uploadAndCreateDocument,
    reanalyzeDocument,
    updateDocumentMetadata,
    deleteDocuments,
    updateFinding,
    toggleFindingMark,
    setActiveConversationId,
    createNewConversation,
    clearConversation,
    setConversationDocument,
    askAssistantQuestion,
    uploadNewVersion,
    restoreDocumentVersion,
    updateComparisonClause,
    addComparisonComment,
    inviteMember,
    updateMemberRole,
    toggleMemberStatus,
    removeMember,
    resendInvitation,
    cancelInvitation,
    exportDocumentSummaryText,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
