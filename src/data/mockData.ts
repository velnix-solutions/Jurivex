import {
  AssistantConversation,
  ComparisonClause,
  DocumentRecord,
  PendingInvitation,
  UserProfile,
  Workspace,
  WorkspaceMember,
  WorkspaceSettingsData,
} from '../types/jurivex';

export const DEFAULT_USER: UserProfile = {
  id: 'usr_alex',
  name: 'Alex Morgan',
  initials: 'AM',
  email: 'alex.morgan@examplecorp.com',
  organization: 'ExampleCorp Legal',
  role: 'Owner',
};

const createDefaultSettings = (
  workspaceName: string,
  organizationName: string,
  description: string,
  industry: string
): WorkspaceSettingsData => ({
  workspaceName,
  organizationName,
  description,
  industry,
  timezone: 'UTC-05:00 Eastern Time (US & Canada)',
  defaultLanguage: 'English (US)',
  dateFormat: 'MMM DD, YYYY (e.g. Oct 24, 2024)',
  websiteUrl: 'https://examplecorp.com',
  contactEmail: 'legal-ops@examplecorp.com',
  hasCustomLogo: false,
  defaultDocCategory: 'Client Contracts',
  defaultDocFolder: 'Contracts',
  maxUploadSizeMb: '50 MB',
  namingConvention: 'Original Filename (Standard)',
  defaultDocLanguage: 'English',
  retentionPolicy: '7 Years (Corporate Archive)',
  aiMode: 'Balanced Review',
  summaryFormat: 'Executive Summary + Risk Breakdown',
  aiToggles: {
    clauseExtraction: true,
    riskIdentification: true,
    obligationDetection: true,
    confidentialityReview: true,
    displaySourceCitations: true,
    humanReviewReminder: true,
  },
  notifications: {
    'Document Upload': { inApp: true, email: false },
    'Analysis Complete': { inApp: true, email: true },
    'Analysis Failed': { inApp: true, email: true },
    'New Finding Flagged': { inApp: true, email: true },
    'Assigned for Review': { inApp: true, email: true },
    'Version Comparison Complete': { inApp: true, email: false },
    'Member Joined / Invited': { inApp: true, email: false },
  },
  docVisibility: 'Workspace Members Only',
  aiProcessingPref: 'Standard Workspace Analysis',
  defaultInviteRole: 'Legal Reviewer',
  invitationPolicy: 'Admins & Owners Only',
  workspaceVisibility: 'Private (Invite Only)',
});

export const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: 'ws_corp_legal',
    name: 'Corporate Legal',
    organization: 'ExampleCorp Holdings Inc.',
    type: 'Legal Team',
    role: 'Owner',
    memberCount: 12,
    lastAccessed: 'Today, 09:42 AM',
    ownerName: 'Alex Morgan',
    icon: 'corporate_fare',
    settings: createDefaultSettings(
      'Corporate Legal',
      'ExampleCorp Holdings Inc.',
      'Primary legal repository for commercial contracts, vendor MSAs, NDAs, and enterprise procurement agreements.',
      'Enterprise Technology & Legal Services'
    ),
  },
  {
    id: 'ws_contract_review',
    name: 'Contract Review',
    organization: 'ExampleCorp Procurement & Legal',
    type: 'Legal Operations',
    role: 'Admin',
    memberCount: 8,
    lastAccessed: 'Yesterday, 04:15 PM',
    ownerName: 'Elena Vance',
    icon: 'gavel',
    settings: createDefaultSettings(
      'Contract Review',
      'ExampleCorp Procurement & Legal',
      'High-velocity pre-signature contract review queue and redline tracking workspace.',
      'Legal Operations'
    ),
  },
  {
    id: 'ws_personal',
    name: 'Personal Workspace',
    organization: 'Alex Morgan Practice',
    type: 'Personal',
    role: 'Owner',
    memberCount: 1,
    lastAccessed: 'Oct 20, 2024',
    ownerName: 'Alex Morgan',
    icon: 'person_outline',
    settings: createDefaultSettings(
      'Personal Workspace',
      'Alex Morgan Practice',
      'Private sandbox for independent clause research, legal drafting, and reference materials.',
      'Private Legal Advisory'
    ),
  },
];

const MSA_FULL_TEXT = `MASTER SERVICE AGREEMENT (Ref: MSA-2024-882)

This Master Service Agreement ("Agreement") is entered into as of October 1, 2024 ("Effective Date"), by and between ExampleCorp Holdings Inc., a Delaware corporation ("Customer"), and Meridian Enterprise Cloud Services LLC ("Provider").

1. SCOPE OF SERVICES & TERM
1.1 Initial Term. This Agreement shall commence on the Effective Date and continue for an initial period of twenty-four (24) months ("Initial Term"), unless earlier terminated in accordance with Section 7.
1.2 Auto-Renewal. Unless either party provides written notice of non-renewal at least sixty (60) days prior to the expiration of the Initial Term or any subsequent renewal term, this Agreement shall automatically renew for successive twelve (12) month periods.

2. FEES & PAYMENT TERMS
2.1 Payment Schedule. Provider shall invoice Customer quarterly in advance. Customer shall pay all undisputed invoices within thirty (30) calendar days of the invoice date ("Net 30"). Late payments shall accrue interest at 1.0% per month.

4. CONFIDENTIALITY & DATA PROTECTION
4.2 Confidentiality Exclusions & Survival. Receiving Party shall protect Confidential Information with at least the same degree of care it uses to protect its own confidential information, and in no event less than reasonable care. Confidentiality obligations shall survive termination for three (3) years, except for trade secrets which remain protected so long as they qualify under applicable law.

6. LIMITATION OF LIABILITY
6.1 Liability Cap. IN NO EVENT SHALL EITHER PARTY'S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT EXCEED THE TOTAL FEES PAID BY CUSTOMER TO PROVIDER IN THE SIX (6) MONTHS IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO LIABILITY.
6.2 Consequential Damages Waiver. NEITHER PARTY SHALL BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS OR DATA, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. Note: Intellectual property infringement and gross negligence are NOT excluded from the cap in Section 6.1.

7. TERMINATION & REMEDIES
7.1 Termination for Cause. Either party may terminate this Agreement for material breach if the breaching party fails to cure such breach within thirty (30) days after receiving written notice specifying the breach in reasonable detail.
7.2 Termination for Convenience. Customer may terminate any Statement of Work for convenience upon sixty (60) days' prior written notice without penalty, provided all accrued fees through the termination date are paid.

8. INDEMNIFICATION
8.3 Provider Indemnification. Provider agrees to defend, indemnify, and hold harmless Customer from any third-party claim alleging that the Services infringe a U.S. patent or copyright. Notwithstanding Section 6.1, Customer indemnification claims for vendor data security negligence remain subject to standard liability exclusions unless expressly scheduled in an Order Form.

10. GOVERNING LAW & COMPLIANCE
10.2 Governing Law & Venue. This Agreement shall be governed by and construed in accordance with the laws of the State of Delaware, without regard to conflict-of-law principles. Any action shall be brought exclusively in the state or federal courts located in Wilmington, Delaware.`;

const EMPLOYMENT_FULL_TEXT = `EXECUTIVE EMPLOYMENT AGREEMENT (Ref: EMP-2024-114)

This Employment Agreement ("Agreement") is entered into as of October 12, 2024, between ExampleCorp Holdings Inc. ("Company") and Jordan Alvarez ("Executive").

1. POSITION AND DUTIES
1.1 Title. Company employs Executive as Vice President of Strategic Operations, reporting directly to the Chief Operating Officer.
2. COMPENSATION
2.1 Base Salary & Bonus. Company shall pay Executive an annual base salary of $285,000, payable in accordance with standard payroll cycles, plus an annual target performance bonus of 25% of Base Salary.
3. INTELLECTUAL PROPERTY & CONFIDENTIALITY
3.1 Work Made for Hire. All inventions, designs, and work product conceived within the scope of employment shall be the sole and exclusive property of Company.
4. POST-EMPLOYMENT RESTRICTIONS
4.1 Non-Solicitation. For twelve (12) months following termination, Executive shall not directly or indirectly solicit Company employees or enterprise clients.
5. TERMINATION & SEVERANCE
5.1 Termination Without Cause. If Company terminates Executive without Cause, Executive shall receive six (6) months of base salary continuation subject to execution of a general release.`;

const VENDOR_FULL_TEXT = `VENDOR SERVICES & DATA PROCESSING AGREEMENT (Ref: VND-2024-409)

Effective October 15, 2024, between ExampleCorp Holdings Inc. ("Client") and Northbridge Logistics Software Ltd. ("Vendor").

1. SERVICE LEVELS
1.1 Uptime Commitment. Vendor commits to 99.9% monthly platform availability, excluding scheduled maintenance windows announced 72 hours in advance.
2. FEES & INVOICING
2.1 Annual Fee. Client agrees to pay $144,000 annually, invoiced Net 45.
3. DATA PRIVACY & SECURITY
3.2 Breach Notification. Vendor shall notify Client without undue delay and in any event within forty-eight (48) hours of becoming aware of any confirmed Security Incident involving Client Personal Data.
4. LIABILITY
4.1 Super-Cap for Data Breaches. Vendor's liability for breaches of Section 3 (Data Privacy) shall be capped at three times (3x) the annual fees paid under this Agreement.`;

const NDA_FULL_TEXT = `MUTUAL NON-DISCLOSURE AGREEMENT (Ref: NDA-2024-093)

This Mutual Non-Disclosure Agreement ("Agreement") is made as of October 21, 2024, between ExampleCorp Holdings Inc. and Helion Robotics Corp.

1. DEFINITION OF CONFIDENTIAL INFORMATION
1.1 Scope. "Confidential Information" means any non-public technical, financial, commercial, or legal information disclosed in writing, orally, or visually and designated as confidential or reasonably understood to be confidential.
2. OBLIGATIONS OF RECEIVING PARTY
2.1 Non-Use and Standard of Care. Receiving Party shall use Confidential Information solely to evaluate a potential strategic partnership ("Purpose") and protect it using at least reasonable care.
3. TERM AND SURVIVAL
3.1 Term. This Agreement expires two (2) years from the Effective Date; confidentiality obligations survive for five (5) years post-disclosure.
4. GOVERNING LAW
4.1 Jurisdiction. Governed by the laws of the State of New York.`;

const PARTNERSHIP_FULL_TEXT = `STRATEGIC JOINT MARKETING & PARTNERSHIP AGREEMENT (Ref: PTR-2024-510)

Dated October 19, 2024, by and between ExampleCorp Holdings Inc. and Solstice Enterprise Analytics Inc.

1. PURPOSE & TERRITORY
1.1 Co-Marketing. Parties agree to jointly market integrated compliance telemetry solutions across North America and the European Economic Area.
2. REVENUE SHARING
2.1 Referral Fee. Referring Party shall earn a 15% referral commission on first-year net subscription revenue collected from qualified enterprise leads.
3. TRADEMARK LICENSE
3.1 Brand Guidelines. Each party grants a limited, revocable, non-exclusive license to display partner marks strictly in accordance with written brand standards.
4. TERM & TERMINATION
4.1 Convenience Termination. Either party may terminate on thirty (30) days' written notice.`;

export const INITIAL_DOCUMENTS: DocumentRecord[] = [
  {
    id: 'doc_msa_2024',
    workspaceId: 'ws_corp_legal',
    name: 'Master Service Agreement.pdf',
    title: 'Master Service Agreement',
    type: 'Contract',
    folder: 'Contracts',
    lastModified: 'Oct 24, 2024',
    uploadedBy: 'Alex Morgan',
    analysisStatus: 'Analyzed',
    riskLevel: 'High',
    confidentiality: 'Confidential',
    description:
      'Enterprise Master Service Agreement governing cloud infrastructure licensing, service levels, indemnification, and liability caps with Meridian Enterprise Cloud Services LLC.',
    tags: ['MSA', 'Vendor', '2024', 'Enterprise'],
    fileSize: '4.2 MB',
    pages: 24,
    words: 12450,
    clauseCount: 38,
    refCode: 'DOC-2024-0842',
    fullText: MSA_FULL_TEXT,
    versions: [
      {
        version: 'v3.0',
        date: 'Oct 24, 2024 • 14:32',
        size: '4.2 MB',
        uploadedBy: 'Alex Morgan',
        status: 'Current',
        aiStatus: 'Completed',
        notes: 'Final legal counsel redlines accepted. Liability cap adjusted to 6 months fees and Delaware governing law confirmed.',
      },
      {
        version: 'v2.0',
        date: 'Oct 18, 2024 • 09:15',
        size: '4.1 MB',
        uploadedBy: 'Elena Vance',
        status: 'Historical',
        aiStatus: 'Completed',
        notes: 'Counterparty redlines received on Section 6 (Limitation of Liability) and Section 8.3 (Indemnification).',
      },
      {
        version: 'v1.0',
        date: 'Oct 01, 2024 • 11:04',
        size: '3.9 MB',
        uploadedBy: 'Marcus Thorne',
        status: 'Historical',
        aiStatus: 'Completed',
        notes: 'Initial template draft generated from standard Corporate Legal MSA playbook.',
      },
    ],
    activity: [
      {
        id: 'act_1',
        type: 'analysis',
        title: 'AI Analysis Completed (v3.0)',
        meta: 'Oct 24, 2024 at 14:35 • 24 pages processed • 2 high-risk findings',
      },
      {
        id: 'act_2',
        type: 'review',
        title: 'Finding FND-0042 Marked for Review',
        meta: 'Oct 24, 2024 at 15:10 • Assigned to Marcus Thorne',
      },
      {
        id: 'act_3',
        type: 'upload',
        title: 'Version v3.0 Uploaded',
        meta: 'Oct 24, 2024 at 14:32 • Alex Morgan',
      },
      {
        id: 'act_4',
        type: 'edit',
        title: 'Metadata & Confidentiality Classified',
        meta: 'Oct 18, 2024 at 09:20 • Elena Vance',
      },
    ],
    analysis: {
      analyzedDate: 'Oct 24, 2024',
      version: 'v3.0',
      executiveSummary:
        'This Master Service Agreement establishes a 24-month commercial relationship with an automatic 12-month renewal window and Net 30 quarterly billing. While confidentiality and governing law terms align with corporate policy, Section 6.1 caps aggregate vendor liability at six (6) months of fees without carving out intellectual property infringement or gross negligence—posing significant downside exposure.',
      overallRisk: 'High',
      keyContractInfo: {
        effectiveDate: 'Oct 1, 2024',
        duration: '24 Months Initial Term',
        renewalTerms: 'Auto-renews 12 months (60-day notice)',
        paymentTerms: 'Net 30 • Quarterly in advance',
        governingLaw: 'State of Delaware',
        termination: '30-day cure (Cause) / 60-day (Convenience)',
        confidentiality: '3 Years post-termination survival',
      },
      clauses: [
        {
          id: 'cls_6_1',
          clauseNumber: 'Section 6.1',
          title: 'Broad Limitation of Liability',
          category: 'Liability',
          riskLevel: 'High',
          aiFinding: 'Aggregate cap restricted to 6 months fees with no carve-outs for IP or gross negligence.',
          sourcePage: 'Page 14',
          passage:
            'IN NO EVENT SHALL EITHER PARTY\'S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT EXCEED THE TOTAL FEES PAID BY CUSTOMER TO PROVIDER IN THE SIX (6) MONTHS IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO LIABILITY.',
          reviewStatus: 'Needs Review',
        },
        {
          id: 'cls_8_3',
          clauseNumber: 'Section 8.3',
          title: 'Vendor Indemnification Scope',
          category: 'Indemnification',
          riskLevel: 'High',
          aiFinding: 'Data security negligence indemnity remains capped under Section 6.1 unless scheduled.',
          sourcePage: 'Page 18',
          passage:
            'Notwithstanding Section 6.1, Customer indemnification claims for vendor data security negligence remain subject to standard liability exclusions unless expressly scheduled in an Order Form.',
          reviewStatus: 'Needs Review',
        },
        {
          id: 'cls_1_2',
          clauseNumber: 'Section 1.2',
          title: 'Automatic Term Renewal',
          category: 'Term & Renewal',
          riskLevel: 'Medium',
          aiFinding: '60-day non-renewal notice window requires proactive calendar tracking to prevent lock-in.',
          sourcePage: 'Page 3',
          passage:
            'Unless either party provides written notice of non-renewal at least sixty (60) days prior to the expiration of the Initial Term or any subsequent renewal term, this Agreement shall automatically renew for successive twelve (12) month periods.',
          reviewStatus: 'Needs Review',
        },
        {
          id: 'cls_4_2',
          clauseNumber: 'Section 4.2',
          title: 'Confidentiality & Trade Secrets',
          category: 'Confidentiality',
          riskLevel: 'Low',
          aiFinding: 'Standard 3-year survival period with perpetual trade secret protection.',
          sourcePage: 'Page 10',
          passage:
            'Confidentiality obligations shall survive termination for three (3) years, except for trade secrets which remain protected so long as they qualify under applicable law.',
          reviewStatus: 'Reviewed',
        },
      ],
      findings: [
        {
          id: 'FND-0042',
          title: 'Broad Limitation of Liability',
          clauseNumber: 'Section 6.1',
          category: 'Liability',
          sourcePage: 'Page 14',
          riskLevel: 'High',
          reviewStatus: 'In Review',
          assignedReviewer: 'Marcus Thorne',
          markedForReview: true,
          aiExplanation:
            'Section 6.1 caps aggregate liability for both parties at fees paid in the preceding six (6) months, which is below ExampleCorp\'s 12-month standard baseline. Furthermore, Section 6.2 fails to carve out third-party IP indemnification, data breaches, or gross negligence.',
          whyItMatters:
            'If Provider experiences a catastrophic security breach or infringes third-party software patents, ExampleCorp\'s recoverable damages would be restricted to half a year of fees rather than actual remediation costs.',
          reviewConsideration:
            'Consider adding an explicit super-cap (2x–3x annual fees) for data security breaches and uncapped carve-outs for IP indemnification and willful misconduct.',
          excerpt:
            'IN NO EVENT SHALL EITHER PARTY\'S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT EXCEED THE TOTAL FEES PAID BY CUSTOMER TO PROVIDER IN THE SIX (6) MONTHS IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO LIABILITY.',
          reviewerNotes:
            'Negotiate 12-month fee cap minimum and carve out Section 8.3 IP indemnity claims before signature.',
        },
        {
          id: 'FND-0043',
          title: 'Capped Vendor Data Security Indemnity',
          clauseNumber: 'Section 8.3',
          category: 'Indemnification',
          sourcePage: 'Page 18',
          riskLevel: 'High',
          reviewStatus: 'Needs Legal Review',
          assignedReviewer: 'Elena Vance',
          markedForReview: true,
          aiExplanation:
            'Section 8.3 states that customer indemnification claims arising from vendor data security negligence remain subject to standard liability exclusions unless expressly scheduled in an Order Form.',
          whyItMatters:
            'Without scheduling an explicit data breach super-cap on the Order Form, indemnification protection for security incidents is effectively neutralized by Section 6.1.',
          reviewConsideration:
            'Ensure Order Form #1 incorporates a standalone Data Processing Addendum with uncapped or 3x annual fee indemnification for security breaches.',
          excerpt:
            'Notwithstanding Section 6.1, Customer indemnification claims for vendor data security negligence remain subject to standard liability exclusions unless expressly scheduled in an Order Form.',
          reviewerNotes: 'Waiting on updated Order Form schedule from Meridian legal counsel.',
        },
        {
          id: 'FND-0044',
          title: '60-Day Auto-Renewal Notice Requirement',
          clauseNumber: 'Section 1.2',
          category: 'Term & Renewal',
          sourcePage: 'Page 3',
          riskLevel: 'Medium',
          reviewStatus: 'Open',
          assignedReviewer: 'Unassigned',
          markedForReview: false,
          aiExplanation:
            'The contract automatically renews for 12-month intervals unless written notice is delivered at least 60 days prior to term expiration.',
          whyItMatters:
            'Missing the 60-day notice cutoff commits ExampleCorp to an additional full year of subscription spend.',
          reviewConsideration:
            'Reduce notice period to 30 days or configure automated renewal alerts 90 days before expiration.',
          excerpt:
            'Unless either party provides written notice of non-renewal at least sixty (60) days prior to the expiration of the Initial Term or any subsequent renewal term, this Agreement shall automatically renew for successive twelve (12) month periods.',
          reviewerNotes: '',
        },
      ],
      keyTerms: [
        {
          term: 'Aggregate Liability Cap',
          summary: 'Limited to fees paid in the 6 months immediately preceding claim.',
          clauseRef: 'Section 6.1',
        },
        {
          term: 'Auto-Renewal Notice Window',
          summary: '60 days prior written notice required to opt out of 12-month renewal.',
          clauseRef: 'Section 1.2',
        },
        {
          term: 'Payment Net Terms',
          summary: 'Net 30 calendar days from invoice date; 1.0% monthly late interest.',
          clauseRef: 'Section 2.1',
        },
        {
          term: 'Convenience Termination',
          summary: 'Customer may terminate any SOW on 60 days notice without early exit penalty.',
          clauseRef: 'Section 7.2',
        },
      ],
      obligations: [
        {
          party: 'Customer',
          obligation: 'Pay quarterly advance invoices within 30 calendar days.',
          deadlineOrTrigger: 'Net 30 from invoice',
          clauseRef: 'Section 2.1',
        },
        {
          party: 'Customer',
          obligation: 'Deliver written non-renewal notice if electing not to renew.',
          deadlineOrTrigger: '60 days prior to term end',
          clauseRef: 'Section 1.2',
        },
        {
          party: 'Provider',
          obligation: 'Defend and indemnify Customer against U.S. patent or copyright claims.',
          deadlineOrTrigger: 'Upon third-party claim notice',
          clauseRef: 'Section 8.3',
        },
      ],
    },
  },
  {
    id: 'doc_emp_2024',
    workspaceId: 'ws_corp_legal',
    name: 'Employment Agreement.docx',
    title: 'Executive Employment Agreement',
    type: 'Employment',
    folder: 'Employment',
    lastModified: 'Oct 22, 2024',
    uploadedBy: 'Elena Vance',
    analysisStatus: 'Analyzed',
    riskLevel: 'Medium',
    confidentiality: 'Restricted',
    description: 'Executive offer and employment contract for VP of Strategic Operations including IP assignment and 12-month non-solicitation.',
    tags: ['Executive', 'HR', '2024'],
    fileSize: '1.8 MB',
    pages: 11,
    words: 4820,
    clauseCount: 19,
    refCode: 'DOC-2024-0839',
    fullText: EMPLOYMENT_FULL_TEXT,
    versions: [
      {
        version: 'v1.0',
        date: 'Oct 22, 2024 • 16:05',
        size: '1.8 MB',
        uploadedBy: 'Elena Vance',
        status: 'Current',
        aiStatus: 'Completed',
        notes: 'Approved HR executive template with California/Delaware counsel review.',
      },
    ],
    activity: [
      {
        id: 'act_e1',
        type: 'analysis',
        title: 'AI Analysis Completed (v1.0)',
        meta: 'Oct 22, 2024 at 16:08 • 11 pages processed • Medium risk',
      },
    ],
    analysis: {
      analyzedDate: 'Oct 22, 2024',
      version: 'v1.0',
      executiveSummary:
        'Standard executive employment agreement establishing $285,000 base compensation, 25% target bonus, full IP assignment, and 6-month severance upon termination without Cause. Post-employment non-solicitation scope warrants state-by-state enforceability check.',
      overallRisk: 'Medium',
      keyContractInfo: {
        effectiveDate: 'Oct 12, 2024',
        duration: 'At-Will Employment',
        renewalTerms: 'N/A',
        paymentTerms: '$285,000 base + 25% target bonus',
        governingLaw: 'Delaware',
        termination: '6 months base salary severance (without Cause)',
        confidentiality: 'Perpetual employee IP & trade secret protection',
      },
      clauses: [
        {
          id: 'cls_emp_4_1',
          clauseNumber: 'Section 4.1',
          title: '12-Month Non-Solicitation Covenant',
          category: 'Restrictive Covenants',
          riskLevel: 'Medium',
          aiFinding: 'Verify enforceability depending on executive primary work state.',
          sourcePage: 'Page 7',
          passage:
            'For twelve (12) months following termination, Executive shall not directly or indirectly solicit Company employees or enterprise clients.',
          reviewStatus: 'Needs Review',
        },
        {
          id: 'cls_emp_3_1',
          clauseNumber: 'Section 3.1',
          title: 'Intellectual Property Assignment',
          category: 'IP Ownership',
          riskLevel: 'Low',
          aiFinding: 'Comprehensive work-made-for-hire assignment aligned with policy.',
          sourcePage: 'Page 5',
          passage:
            'All inventions, designs, and work product conceived within the scope of employment shall be the sole and exclusive property of Company.',
          reviewStatus: 'Reviewed',
        },
      ],
      findings: [
        {
          id: 'FND-0048',
          title: 'Multi-State Non-Solicitation Enforceability Check',
          clauseNumber: 'Section 4.1',
          category: 'Restrictive Covenants',
          sourcePage: 'Page 7',
          riskLevel: 'Medium',
          reviewStatus: 'Open',
          assignedReviewer: 'Elena Vance',
          markedForReview: true,
          aiExplanation:
            'Post-employment client non-solicitation provisions face strict statutory limits in jurisdictions such as California and Minnesota.',
          whyItMatters:
            'Overbroad covenants may be invalidated in court or expose the company to statutory penalties depending on work location.',
          reviewConsideration:
            'Confirm executive primary residence and add state-specific savings addendum if remote in restricted jurisdictions.',
          excerpt:
            'For twelve (12) months following termination, Executive shall not directly or indirectly solicit Company employees or enterprise clients.',
          reviewerNotes: '',
        },
      ],
      keyTerms: [
        { term: 'Base Salary', summary: '$285,000 annually plus 25% target bonus.', clauseRef: 'Section 2.1' },
        { term: 'Severance Package', summary: '6 months salary continuation upon release.', clauseRef: 'Section 5.1' },
      ],
      obligations: [
        {
          party: 'Executive',
          obligation: 'Refrain from soliciting employees or enterprise clients for 12 months.',
          deadlineOrTrigger: 'Upon separation',
          clauseRef: 'Section 4.1',
        },
      ],
    },
  },
  {
    id: 'doc_nda_2024',
    workspaceId: 'ws_corp_legal',
    name: 'Non-Disclosure Agreement.pdf',
    title: 'Mutual NDA — Helion Robotics',
    type: 'NDA',
    folder: 'NDAs',
    lastModified: 'Oct 21, 2024',
    uploadedBy: 'Sarah Jenkins',
    analysisStatus: 'Analyzed',
    riskLevel: 'Low',
    confidentiality: 'Internal',
    description: 'Standard two-way mutual non-disclosure agreement for preliminary technical due diligence with Helion Robotics Corp.',
    tags: ['NDA', 'Mutual', 'New York'],
    fileSize: '940 KB',
    pages: 6,
    words: 2150,
    clauseCount: 12,
    refCode: 'DOC-2024-0835',
    fullText: NDA_FULL_TEXT,
    versions: [
      {
        version: 'v1.0',
        date: 'Oct 21, 2024 • 10:12',
        size: '940 KB',
        uploadedBy: 'Sarah Jenkins',
        status: 'Current',
        aiStatus: 'Completed',
        notes: 'Clean counterparty signature copy uploaded.',
      },
    ],
    activity: [
      {
        id: 'act_n1',
        type: 'analysis',
        title: 'AI Analysis Completed (v1.0)',
        meta: 'Oct 21, 2024 at 10:14 • Low risk verified',
      },
    ],
    analysis: {
      analyzedDate: 'Oct 21, 2024',
      version: 'v1.0',
      executiveSummary:
        'Balanced mutual non-disclosure agreement with a 2-year disclosure term, 5-year confidentiality survival, and New York governing law. No high-risk deviations detected.',
      overallRisk: 'Low',
      keyContractInfo: {
        effectiveDate: 'Oct 21, 2024',
        duration: '2 Years',
        renewalTerms: 'None',
        paymentTerms: 'N/A',
        governingLaw: 'State of New York',
        termination: 'Expires automatically after 2 years',
        confidentiality: '5 Years post-disclosure',
      },
      clauses: [
        {
          id: 'cls_nda_3_1',
          clauseNumber: 'Section 3.1',
          title: 'Term and Survival',
          category: 'Confidentiality',
          riskLevel: 'Low',
          aiFinding: '5-year survival matches ExampleCorp standard mutual NDA policy.',
          sourcePage: 'Page 4',
          passage:
            'This Agreement expires two (2) years from the Effective Date; confidentiality obligations survive for five (5) years post-disclosure.',
          reviewStatus: 'Reviewed',
        },
      ],
      findings: [],
      keyTerms: [
        { term: 'Survival Period', summary: '5 years following each disclosure.', clauseRef: 'Section 3.1' },
      ],
      obligations: [
        {
          party: 'Both Parties',
          obligation: 'Use Confidential Information solely for evaluating strategic partnership.',
          deadlineOrTrigger: 'During 2-year term & 5-year survival',
          clauseRef: 'Section 2.1',
        },
      ],
    },
  },
  {
    id: 'doc_vendor_2024',
    workspaceId: 'ws_corp_legal',
    name: 'Vendor Agreement.pdf',
    title: 'Northbridge Logistics Vendor DPA',
    type: 'Vendor',
    folder: 'Vendor Agreements',
    lastModified: 'Oct 19, 2024',
    uploadedBy: 'Marcus Thorne',
    analysisStatus: 'Processing',
    riskLevel: 'Pending',
    confidentiality: 'Confidential',
    description: 'Vendor services and data processing agreement covering 99.9% SLA uptime and 48-hour breach notification.',
    tags: ['DPA', 'Vendor', 'Privacy'],
    fileSize: '2.7 MB',
    pages: 16,
    words: 7340,
    clauseCount: 24,
    refCode: 'DOC-2024-0831',
    fullText: VENDOR_FULL_TEXT,
    versions: [
      {
        version: 'v1.0',
        date: 'Oct 19, 2024 • 17:40',
        size: '2.7 MB',
        uploadedBy: 'Marcus Thorne',
        status: 'Current',
        aiStatus: 'Pending',
        notes: 'Uploaded for initial vendor privacy & super-cap extraction.',
      },
    ],
    activity: [
      {
        id: 'act_v1',
        type: 'upload',
        title: 'Document Uploaded for Processing',
        meta: 'Oct 19, 2024 at 17:40 • Marcus Thorne',
      },
    ],
  },
  {
    id: 'doc_partner_2024',
    workspaceId: 'ws_corp_legal',
    name: 'Partnership Agreement.pdf',
    title: 'Solstice Joint Marketing Agreement',
    type: 'Contract',
    folder: 'Contracts',
    lastModified: 'Oct 17, 2024',
    uploadedBy: 'Alex Morgan',
    analysisStatus: 'Failed',
    riskLevel: 'Not Available',
    confidentiality: 'Internal',
    description: 'Co-marketing and referral fee agreement across North America and EEA territories.',
    tags: ['Partnership', 'Marketing'],
    fileSize: '1.4 MB',
    pages: 9,
    words: 3680,
    clauseCount: 15,
    refCode: 'DOC-2024-0828',
    fullText: PARTNERSHIP_FULL_TEXT,
    versions: [
      {
        version: 'v1.0',
        date: 'Oct 17, 2024 • 11:25',
        size: '1.4 MB',
        uploadedBy: 'Alex Morgan',
        status: 'Current',
        aiStatus: 'Pending',
        notes: 'Initial upload encountered transient extraction timeout.',
      },
    ],
    activity: [
      {
        id: 'act_p1',
        type: 'analysis',
        title: 'AI Extraction Interrupted',
        meta: 'Oct 17, 2024 at 11:26 • Retry available',
      },
    ],
  },
  {
    id: 'doc_review_sla',
    workspaceId: 'ws_contract_review',
    name: 'Enterprise Cloud SLA Addendum.pdf',
    title: 'Enterprise Cloud SLA Addendum',
    type: 'Contract',
    folder: 'Contracts',
    lastModified: 'Oct 23, 2024',
    uploadedBy: 'Elena Vance',
    analysisStatus: 'Analyzed',
    riskLevel: 'Medium',
    confidentiality: 'Confidential',
    description: 'Pre-signature SLA service credits schedule awaiting procurement sign-off.',
    tags: ['SLA', 'Redline'],
    fileSize: '1.2 MB',
    pages: 8,
    words: 3120,
    clauseCount: 14,
    refCode: 'DOC-2024-0901',
    fullText: VENDOR_FULL_TEXT,
    versions: [
      {
        version: 'v1.0',
        date: 'Oct 23, 2024 • 13:10',
        size: '1.2 MB',
        uploadedBy: 'Elena Vance',
        status: 'Current',
        aiStatus: 'Completed',
        notes: 'Uploaded to Contract Review queue.',
      },
    ],
    activity: [
      {
        id: 'act_r1',
        type: 'analysis',
        title: 'AI Analysis Completed',
        meta: 'Oct 23, 2024 at 13:12 • Elena Vance',
      },
    ],
    analysis: {
      analyzedDate: 'Oct 23, 2024',
      version: 'v1.0',
      executiveSummary:
        'SLA guarantees 99.9% uptime with a 48-hour breach notification covenant and 3x annual fee data breach super-cap.',
      overallRisk: 'Medium',
      keyContractInfo: {
        effectiveDate: 'Oct 15, 2024',
        duration: '12 Months',
        renewalTerms: 'Mutual Written Renewal',
        paymentTerms: 'Net 45 • $144,000 annual',
        governingLaw: 'Delaware',
        termination: '30-day cure for repeated SLA misses',
        confidentiality: 'Standard DPA obligations',
      },
      clauses: [
        {
          id: 'cls_sla_3_2',
          clauseNumber: 'Section 3.2',
          title: '48-Hour Breach Notification',
          category: 'Data Privacy',
          riskLevel: 'Medium',
          aiFinding: 'Meets baseline 48-hour notification threshold for confirmed security incidents.',
          sourcePage: 'Page 4',
          passage:
            'Vendor shall notify Client without undue delay and in any event within forty-eight (48) hours of becoming aware of any confirmed Security Incident involving Client Personal Data.',
          reviewStatus: 'Needs Review',
        },
      ],
      findings: [],
      keyTerms: [
        { term: 'Uptime SLA', summary: '99.9% monthly availability target.', clauseRef: 'Section 1.1' },
      ],
      obligations: [
        {
          party: 'Vendor',
          obligation: 'Notify Client of confirmed security incident.',
          deadlineOrTrigger: 'Within 48 hours',
          clauseRef: 'Section 3.2',
        },
      ],
    },
  },
  {
    id: 'doc_personal_memo',
    workspaceId: 'ws_personal',
    name: 'Indemnity Playbook Memo.docx',
    title: 'Commercial Indemnity Playbook Memo',
    type: 'Compliance',
    folder: 'Policies',
    lastModified: 'Oct 20, 2024',
    uploadedBy: 'Alex Morgan',
    analysisStatus: 'Analyzed',
    riskLevel: 'Low',
    confidentiality: 'Internal',
    description: 'Reference guide for drafting mutual IP carve-outs and super-caps in SaaS MSAs.',
    tags: ['Playbook', 'Reference'],
    fileSize: '620 KB',
    pages: 5,
    words: 1940,
    clauseCount: 8,
    refCode: 'DOC-2024-0710',
    fullText: MSA_FULL_TEXT,
    versions: [
      {
        version: 'v1.0',
        date: 'Oct 20, 2024 • 08:45',
        size: '620 KB',
        uploadedBy: 'Alex Morgan',
        status: 'Current',
        aiStatus: 'Completed',
        notes: 'Saved personal drafting notes.',
      },
    ],
    activity: [],
    analysis: {
      analyzedDate: 'Oct 20, 2024',
      version: 'v1.0',
      executiveSummary: 'Internal playbook memo detailing preferred 12-month standard liability baselines and super-cap exceptions.',
      overallRisk: 'Low',
      keyContractInfo: {
        effectiveDate: 'Oct 20, 2024',
        duration: 'Internal Reference',
        renewalTerms: 'N/A',
        paymentTerms: 'N/A',
        governingLaw: 'Delaware',
        termination: 'N/A',
        confidentiality: 'Internal Only',
      },
      clauses: [],
      findings: [],
      keyTerms: [],
      obligations: [],
    },
  },
];

export const INITIAL_COMPARISON_CLAUSES: ComparisonClause[] = [
  {
    id: '4.2',
    order: 1,
    number: '4.2',
    title: 'Limitation of Liability',
    type: 'modified',
    risk: 'high',
    riskScore: 3,
    reviewed: false,
    flagged: true,
    originalHtml:
      'In no event shall either party be liable for any <del class="bg-light-error-container/70 text-light-on-error-container px-1 rounded line-through">indirect, incidental, or consequential damages</del> arising out of this Agreement, and aggregate liability shall not exceed <del class="bg-light-error-container/70 text-light-on-error-container px-1 rounded line-through">fees paid in the preceding twelve (12) months</del>.',
    updatedHtml:
      'In no event shall either party be liable for any <ins class="bg-success-container/70 text-on-success-container px-1 rounded no-underline font-medium">direct or indirect damages exceeding the statutory cap</ins> arising out of this Agreement, and aggregate liability shall not exceed <ins class="bg-success-container/70 text-on-success-container px-1 rounded no-underline font-medium">fees paid in the preceding six (6) months</ins>.',
    originalPlain:
      'In no event shall either party be liable for any indirect, incidental, or consequential damages arising out of this Agreement, and aggregate liability shall not exceed fees paid in the preceding twelve (12) months.',
    updatedPlain:
      'In no event shall either party be liable for any direct or indirect damages exceeding the statutory cap arising out of this Agreement, and aggregate liability shall not exceed fees paid in the preceding six (6) months.',
    explanation:
      'The aggregate liability cap was reduced from 12 months of fees to 6 months of fees, lowering the vendor\'s maximum financial exposure by 50% while removing explicit carve-outs.',
    impact:
      'Substantially increases customer financial exposure in the event of a critical service failure or third-party IP dispute.',
    comments: [
      'Counterparty proposed 6-month cap in v3.0 redline; legal review recommended prior to execution.',
    ],
  },
  {
    id: '6.1',
    order: 2,
    number: '6.1',
    title: 'Data Privacy & Breach Notice',
    type: 'added',
    risk: 'medium',
    riskScore: 2,
    reviewed: false,
    flagged: false,
    originalHtml:
      '<span class="italic text-light-outline">Clause did not exist in v2.0 (Section 6.1 was absent).</span>',
    updatedHtml:
      '<ins class="bg-success-container/70 text-on-success-container px-1 rounded no-underline font-medium">Vendor shall notify Client in writing within forty-eight (48) hours of discovering any unauthorized access to Client Personal Data and cooperate with forensic remediation.</ins>',
    originalPlain: 'Clause did not exist in v2.0.',
    updatedPlain:
      'Vendor shall notify Client in writing within forty-eight (48) hours of discovering any unauthorized access to Client Personal Data and cooperate with forensic remediation.',
    explanation:
      'Added an explicit 48-hour incident notification obligation and forensic cooperation covenant missing from v2.0.',
    impact:
      'Strengthens compliance readiness for GDPR and state breach reporting timelines.',
    comments: [],
  },
  {
    id: '8.3',
    order: 3,
    number: '8.3',
    title: 'Early Termination Cure Period',
    type: 'removed',
    risk: 'low',
    riskScore: 1,
    reviewed: false,
    flagged: false,
    originalHtml:
      '<del class="bg-light-error-container/70 text-light-on-error-container px-1 rounded line-through">Either party may terminate for convenience upon fifteen (15) days\' notice during the pilot phase without early exit penalty.</del>',
    updatedHtml:
      '<span class="italic text-light-outline">Sub-clause removed in v3.0; standard 60-day notice under Section 7.2 applies.</span>',
    originalPlain:
      'Either party may terminate for convenience upon fifteen (15) days\' notice during the pilot phase without early exit penalty.',
    updatedPlain: 'Sub-clause removed in v3.0; standard 60-day notice under Section 7.2 applies.',
    explanation:
      'Removed the 15-day pilot exit clause as the engagement has transitioned into full commercial production.',
    impact: 'Standardizes termination mechanics under the 60-day convenience window.',
    comments: [],
  },
  {
    id: '10.2',
    order: 4,
    number: '10.2',
    title: 'Governing Law & Venue',
    type: 'modified',
    risk: 'low',
    riskScore: 1,
    reviewed: true,
    flagged: false,
    originalHtml:
      'This Agreement shall be governed by the laws of the <del class="bg-light-error-container/70 text-light-on-error-container px-1 rounded line-through">State of New York</del>, with exclusive venue in Manhattan.',
    updatedHtml:
      'This Agreement shall be governed by the laws of the <ins class="bg-success-container/70 text-on-success-container px-1 rounded no-underline font-medium">State of Delaware</ins>, with exclusive venue in Wilmington.',
    originalPlain:
      'This Agreement shall be governed by the laws of the State of New York, with exclusive venue in Manhattan.',
    updatedPlain:
      'This Agreement shall be governed by the laws of the State of Delaware, with exclusive venue in Wilmington.',
    explanation: 'Jurisdiction updated from New York to Delaware per corporate headquarters alignment.',
    impact: 'Low operational impact; matches ExampleCorp standard Delaware forum policy.',
    comments: ['Approved by Alex Morgan on Oct 24.'],
  },
  {
    id: '2.1',
    order: 5,
    number: '2.1',
    title: 'Quarterly Invoicing & Net 30',
    type: 'unchanged',
    risk: 'low',
    riskScore: 1,
    reviewed: true,
    flagged: false,
    originalHtml:
      'Provider shall invoice Customer quarterly in advance. Customer shall pay all undisputed invoices within thirty (30) calendar days ("Net 30").',
    updatedHtml:
      'Provider shall invoice Customer quarterly in advance. Customer shall pay all undisputed invoices within thirty (30) calendar days ("Net 30").',
    originalPlain:
      'Provider shall invoice Customer quarterly in advance. Customer shall pay all undisputed invoices within thirty (30) calendar days ("Net 30").',
    updatedPlain:
      'Provider shall invoice Customer quarterly in advance. Customer shall pay all undisputed invoices within thirty (30) calendar days ("Net 30").',
    explanation: 'No textual differences detected between v2.0 and v3.0.',
    impact: 'None — billing schedule remains unchanged.',
    comments: [],
  },
];

export const INITIAL_CONVERSATIONS: AssistantConversation[] = [
  {
    id: 'conv_msa_liability',
    workspaceId: 'ws_corp_legal',
    title: 'MSA Liability Cap & Remedies',
    documentId: 'doc_msa_2024',
    updatedAt: 'Today, 10:18 AM',
    messages: [
      {
        id: 'msg_u1',
        role: 'user',
        text: 'What are the termination notice periods and liability cap rules in this Master Service Agreement?',
        timestamp: '10:17 AM',
      },
      {
        id: 'msg_a1',
        role: 'assistant',
        timestamp: '10:18 AM',
        hasSourceEvidence: true,
        text: 'Based strictly on Master Service Agreement.pdf (v3.0), termination notice windows depend on whether the termination is for cause, for convenience, or non-renewal, while aggregate liability is capped at six (6) months of prior fees:',
        keyPoints: [
          {
            text: 'Non-renewal requires 60 days\' prior written notice before the Initial Term (24 months) or any 12-month renewal expires.',
            citationRef: '1',
          },
          {
            text: 'Termination for convenience of any Statement of Work requires 60 days\' written notice without early exit penalty.',
            citationRef: '2',
          },
          {
            text: 'Aggregate liability for either party is capped at fees paid in the preceding six (6) months, with no explicit carve-out for IP infringement or gross negligence.',
            citationRef: '3',
          },
        ],
        citations: [
          {
            refId: '1',
            clauseRef: 'Section 1.2 (Auto-Renewal)',
            pageRef: 'Page 3',
            excerpt:
              'Unless either party provides written notice of non-renewal at least sixty (60) days prior to the expiration of the Initial Term or any subsequent renewal term, this Agreement shall automatically renew for successive twelve (12) month periods.',
          },
          {
            refId: '2',
            clauseRef: 'Section 7.2 (Termination for Convenience)',
            pageRef: 'Page 15',
            excerpt:
              'Customer may terminate any Statement of Work for convenience upon sixty (60) days\' prior written notice without penalty, provided all accrued fees through the termination date are paid.',
          },
          {
            refId: '3',
            clauseRef: 'Section 6.1 (Liability Cap)',
            pageRef: 'Page 14',
            excerpt:
              'IN NO EVENT SHALL EITHER PARTY\'S AGGREGATE LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT EXCEED THE TOTAL FEES PAID BY CUSTOMER TO PROVIDER IN THE SIX (6) MONTHS IMMEDIATELY PRECEDING THE EVENT GIVING RISE TO LIABILITY.',
          },
        ],
      },
    ],
  },
  {
    id: 'conv_emp_check',
    workspaceId: 'ws_corp_legal',
    title: 'Executive Severance Triggers',
    documentId: 'doc_emp_2024',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 'msg_u2',
        role: 'user',
        text: 'What severance is owed if we terminate the executive without cause?',
        timestamp: 'Yesterday, 3:40 PM',
      },
      {
        id: 'msg_a2',
        role: 'assistant',
        timestamp: 'Yesterday, 3:40 PM',
        hasSourceEvidence: true,
        text: 'Under Section 5.1 of Executive Employment Agreement.docx, terminating without Cause entitles the Executive to six (6) months of base salary continuation conditioned on signing a general release.',
        keyPoints: [
          {
            text: '6 months base salary continuation ($142,500 gross based on $285,000 annual salary), subject to release execution.',
            citationRef: '1',
          },
        ],
        citations: [
          {
            refId: '1',
            clauseRef: 'Section 5.1 (Termination Without Cause)',
            pageRef: 'Page 9',
            excerpt:
              'If Company terminates Executive without Cause, Executive shall receive six (6) months of base salary continuation subject to execution of a general release.',
          },
        ],
      },
    ],
  },
];

export const INITIAL_MEMBERS: WorkspaceMember[] = [
  {
    id: 'mem_1',
    workspaceId: 'ws_corp_legal',
    initials: 'AM',
    name: 'Alex Morgan',
    email: 'alex.morgan@examplecorp.com',
    role: 'Owner',
    dept: 'Executive Legal',
    status: 'Active',
    lastActive: 'Just now',
    activeSort: 1,
    joined: 'Jan 12, 2024',
    joinedSort: 1,
    access: 'Full workspace ownership, billing authority, workspace deletion & role management',
    activity: 'Reviewed 24 documents • Approved 14 findings • Last active 2m ago',
  },
  {
    id: 'mem_2',
    workspaceId: 'ws_corp_legal',
    initials: 'EV',
    name: 'Elena Vance',
    email: 'elena.vance@examplecorp.com',
    role: 'Admin',
    dept: 'Corporate Counsel',
    status: 'Active',
    lastActive: '18 mins ago',
    activeSort: 2,
    joined: 'Feb 04, 2024',
    joinedSort: 2,
    access: 'Manage members, upload/delete documents, configure AI analysis rules & settings',
    activity: 'Assigned to FND-0043 • Uploaded Employment Agreement.docx',
  },
  {
    id: 'mem_3',
    workspaceId: 'ws_corp_legal',
    initials: 'MT',
    name: 'Marcus Thorne',
    email: 'marcus.thorne@examplecorp.com',
    role: 'Legal Reviewer',
    dept: 'Commercial Contracts',
    status: 'Active',
    lastActive: '1 hour ago',
    activeSort: 3,
    joined: 'Mar 19, 2024',
    joinedSort: 3,
    access: 'Review findings, add legal notes, compare versions, export reports & ask Jurivex AI',
    activity: 'Reviewing FND-0042 • Uploaded Vendor Agreement.pdf',
  },
  {
    id: 'mem_4',
    workspaceId: 'ws_corp_legal',
    initials: 'SJ',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@examplecorp.com',
    role: 'Legal Reviewer',
    dept: 'IP & Privacy',
    status: 'Active',
    lastActive: '3 hours ago',
    activeSort: 4,
    joined: 'Apr 08, 2024',
    joinedSort: 4,
    access: 'Review findings, add legal notes, compare versions, export reports & ask Jurivex AI',
    activity: 'Verified Helion Robotics NDA • Exported 3 reports this week',
  },
  {
    id: 'mem_5',
    workspaceId: 'ws_corp_legal',
    initials: 'DK',
    name: 'David Kim',
    email: 'david.kim@examplecorp.com',
    role: 'Member',
    dept: 'Procurement Ops',
    status: 'Active',
    lastActive: 'Yesterday',
    activeSort: 5,
    joined: 'May 22, 2024',
    joinedSort: 5,
    access: 'Upload contracts, run AI analysis, view documents & ask Jurivex AI',
    activity: 'Submitted 4 vendor contracts for review',
  },
  {
    id: 'mem_6',
    workspaceId: 'ws_corp_legal',
    initials: 'RP',
    name: 'Rachel Patel',
    email: 'rachel.patel@examplecorp.com',
    role: 'Member',
    dept: 'Finance & Risk',
    status: 'Active',
    lastActive: '2 days ago',
    activeSort: 6,
    joined: 'Jun 15, 2024',
    joinedSort: 6,
    access: 'Upload contracts, run AI analysis, view documents & ask Jurivex AI',
    activity: 'Reviewed payment schedules on 6 agreements',
  },
  {
    id: 'mem_7',
    workspaceId: 'ws_corp_legal',
    initials: 'CL',
    name: 'Claire Lin',
    email: 'claire.lin@examplecorp.com',
    role: 'Viewer',
    dept: 'External Audit',
    status: 'Active',
    lastActive: 'Oct 19, 2024',
    activeSort: 7,
    joined: 'Aug 03, 2024',
    joinedSort: 7,
    access: 'Read-only access to approved documents, summaries, and compliance reports',
    activity: 'Downloaded Q3 Compliance Archive',
  },
  {
    id: 'mem_8',
    workspaceId: 'ws_corp_legal',
    initials: 'NH',
    name: 'Nathaniel Hayes',
    email: 'n.hayes@examplecorp.com',
    role: 'Member',
    dept: 'Vendor Management',
    status: 'Suspended',
    lastActive: 'Sep 28, 2024',
    activeSort: 8,
    joined: 'Jul 11, 2024',
    joinedSort: 8,
    access: 'Temporarily suspended pending seasonal contractor renewal',
    activity: 'Account paused by Alex Morgan on Oct 02, 2024',
  },
];

export const INITIAL_INVITATIONS: PendingInvitation[] = [
  {
    id: 'inv_1',
    workspaceId: 'ws_corp_legal',
    email: 'p.sullivan@examplecorp.com',
    role: 'Legal Reviewer',
    sent: 'Oct 23, 2024',
    expires: 'In 5 days',
    status: 'Pending',
  },
  {
    id: 'inv_2',
    workspaceId: 'ws_corp_legal',
    email: 'audit-partner@kestrel-advisory.com',
    role: 'Viewer',
    sent: 'Oct 21, 2024',
    expires: 'In 3 days',
    status: 'Pending',
  },
];
