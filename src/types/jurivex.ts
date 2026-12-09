export type RouteId =
  | 'landing'
  | 'signin'
  | 'signup'
  | 'forgot-password'
  | 'workspaces'
  | 'dashboard'
  | 'library'
  | 'upload'
  | 'document-details'
  | 'analysis'
  | 'finding-details'
  | 'assistant'
  | 'version-history'
  | 'comparison'
  | 'members'
  | 'settings';

export type RiskLevel = 'High' | 'Medium' | 'Low' | 'Pending' | 'Not Available';
export type AnalysisStatus = 'Analyzed' | 'Processing' | 'Failed';
export type ReviewStatus = 'Open' | 'In Review' | 'Needs Legal Review' | 'Resolved';

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  email: string;
  organization: string;
  role: string;
}

export interface ClauseRecord {
  id: string;
  clauseNumber: string;
  title: string;
  category: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  aiFinding: string;
  sourcePage: string;
  passage: string;
  reviewStatus: 'Needs Review' | 'Reviewed';
}

export interface FindingRecord {
  id: string;
  title: string;
  clauseNumber: string;
  category: string;
  sourcePage: string;
  riskLevel: 'High' | 'Medium' | 'Low';
  reviewStatus: ReviewStatus;
  assignedReviewer: string;
  markedForReview: boolean;
  aiExplanation: string;
  whyItMatters: string;
  reviewConsideration: string;
  excerpt: string;
  reviewerNotes: string;
}

export interface KeyTermRecord {
  term: string;
  summary: string;
  clauseRef: string;
}

export interface ObligationRecord {
  party: string;
  obligation: string;
  deadlineOrTrigger: string;
  clauseRef: string;
}

export interface KeyContractInfo {
  effectiveDate: string;
  duration: string;
  renewalTerms: string;
  paymentTerms: string;
  governingLaw: string;
  termination: string;
  confidentiality: string;
}

export interface DocumentAnalysis {
  analyzedDate: string;
  version: string;
  executiveSummary: string;
  overallRisk: 'High' | 'Medium' | 'Low';
  keyContractInfo: KeyContractInfo;
  clauses: ClauseRecord[];
  findings: FindingRecord[];
  keyTerms: KeyTermRecord[];
  obligations: ObligationRecord[];
}

export interface DocumentVersion {
  version: string;
  date: string;
  size: string;
  uploadedBy: string;
  status: 'Current' | 'Historical';
  aiStatus: 'Completed' | 'Pending';
  notes: string;
}

export interface DocumentActivityItem {
  id: string;
  type: 'analysis' | 'edit' | 'upload' | 'review';
  title: string;
  meta: string;
}

export interface DocumentRecord {
  id: string;
  workspaceId: string;
  name: string;
  title: string;
  type: string;
  folder: string;
  lastModified: string;
  uploadedBy: string;
  analysisStatus: AnalysisStatus;
  riskLevel: RiskLevel;
  confidentiality: 'Confidential' | 'Internal' | 'Restricted';
  description: string;
  tags: string[];
  fileSize: string;
  pages: number;
  words: number;
  clauseCount: number;
  refCode: string;
  fullText: string;
  analysis?: DocumentAnalysis;
  versions: DocumentVersion[];
  activity: DocumentActivityItem[];
}

export interface AssistantCitation {
  refId: string;
  clauseRef: string;
  pageRef: string;
  excerpt: string;
}

export interface AssistantKeyPoint {
  text: string;
  citationRef: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  hasSourceEvidence?: boolean;
  keyPoints?: AssistantKeyPoint[];
  citations?: AssistantCitation[];
  errorMessage?: string;
}

export interface AssistantConversation {
  id: string;
  workspaceId: string;
  title: string;
  documentId: string;
  updatedAt: string;
  messages: AssistantMessage[];
}

export interface ComparisonClause {
  id: string;
  order: number;
  number: string;
  title: string;
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  risk: 'high' | 'medium' | 'low';
  riskScore: number;
  reviewed: boolean;
  flagged: boolean;
  originalHtml: string;
  updatedHtml: string;
  originalPlain: string;
  updatedPlain: string;
  explanation: string;
  impact: string;
  comments: string[];
}

export type MemberRole = 'Owner' | 'Admin' | 'Legal Reviewer' | 'Member' | 'Viewer';
export type MemberStatus = 'Active' | 'Pending' | 'Suspended';

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  initials: string;
  name: string;
  email: string;
  role: MemberRole;
  dept: string;
  status: MemberStatus;
  lastActive: string;
  activeSort: number;
  joined: string;
  joinedSort: number;
  access: string;
  activity: string;
}

export interface PendingInvitation {
  id: string;
  workspaceId: string;
  email: string;
  role: Exclude<MemberRole, 'Owner'>;
  sent: string;
  expires: string;
  status: 'Pending';
}

export interface WorkspaceSettingsData {
  workspaceName: string;
  organizationName: string;
  description: string;
  industry: string;
  timezone: string;
  defaultLanguage: string;
  dateFormat: string;
  websiteUrl: string;
  contactEmail: string;
  hasCustomLogo: boolean;
  defaultDocCategory: string;
  defaultDocFolder: string;
  maxUploadSizeMb: string;
  namingConvention: string;
  defaultDocLanguage: string;
  retentionPolicy: string;
  aiMode: string;
  summaryFormat: string;
  aiToggles: {
    clauseExtraction: boolean;
    riskIdentification: boolean;
    obligationDetection: boolean;
    confidentialityReview: boolean;
    displaySourceCitations: boolean;
    humanReviewReminder: boolean;
  };
  notifications: Record<string, { inApp: boolean; email: boolean }>;
  docVisibility: string;
  aiProcessingPref: string;
  defaultInviteRole: string;
  invitationPolicy: string;
  workspaceVisibility: string;
}

export interface Workspace {
  id: string;
  name: string;
  organization: string;
  type: 'Legal Team' | 'Legal Operations' | 'Personal';
  role: string;
  memberCount: number;
  lastAccessed: string;
  ownerName: string;
  icon: string;
  settings: WorkspaceSettingsData;
}
