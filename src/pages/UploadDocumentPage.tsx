import React, { useRef, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';
import { DocumentRecord } from '../types/jurivex';

const DEFAULT_SAMPLE_CONTRACT = `SOFTWARE LICENSE & SERVICES AGREEMENT

Effective Date: November 1, 2024
Parties: ExampleCorp Holdings Inc. ("Customer") and Apex Legal Cloud Inc. ("Vendor")

1. TERM & AUTO-RENEWAL
This Agreement remains in effect for 12 months and automatically renews for successive 12-month terms unless Customer gives 90 days' prior written notice.

2. FEES & PAYMENT
Customer shall pay $96,000 annually within Net 15 calendar days of invoice date.

3. LIMITATION OF LIABILITY
Vendor's maximum cumulative liability under this Agreement shall not exceed the fees paid by Customer during the preceding three (3) months.

4. CONFIDENTIALITY
Each party shall hold Confidential Information in strict confidence for two (2) years following termination.

5. GOVERNING LAW
This Agreement is governed by the laws of the State of California.`;

const ANALYSIS_CHECKS = [
  'Clause Extraction',
  'Risk Identification',
  'Key Terms & Obligations',
  'Important Dates & Deadlines',
  'Document Summary',
];

export function UploadDocumentPage() {
  const { navigate, uploadAndCreateDocument, pushToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fileName, setFileName] = useState('Apex_Cloud_Services_Agreement.txt');
  const [fileSize, setFileSize] = useState('1.4 MB');
  const [title, setTitle] = useState('Apex Cloud Services Agreement');
  const [docType, setDocType] = useState('Contract');
  const [folder, setFolder] = useState('Contracts');
  const [confidentiality, setConfidentiality] = useState<DocumentRecord['confidentiality']>('Confidential');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>(['SaaS', '2024', 'Vendor']);
  const [tagInput, setTagInput] = useState('');
  const [content, setContent] = useState(DEFAULT_SAMPLE_CONTRACT);
  const [runAi, setRunAi] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState<string[]>(ANALYSIS_CHECKS);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadedDocId, setUploadedDocId] = useState<string | null>(null);
  const [aiWarning, setAiWarning] = useState<string | null>(null);

  const handleFilePicked = async (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setFileSize(`${(Math.max(1024, file.size) / (1024 * 1024)).toFixed(2)} MB`);
    if (!title || title === 'Apex Cloud Services Agreement') {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
    try {
      const text = await file.text();
      // Only overwrite text editor if file looks like plain readable text
      if (text && !text.includes('\u0000') && text.trim().length > 20) {
        setContent(text.slice(0, 45000));
      } else {
        pushToast('Binary document staged; editable text body preserved for AI parsing.');
      }
    } catch {
      // Keep default text buffer
    }
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.trim();
      if (val && !tags.includes(val)) {
        setTags((prev) => [...prev, val]);
      }
      setTagInput('');
    }
  };

  const toggleOption = (opt: string) => {
    setSelectedOptions((prev) =>
      prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim() || !title.trim()) {
      setErrorMsg('Document file and title are required.');
      return;
    }
    if (!content.trim()) {
      setErrorMsg('Provide document text content for AI indexing and clause extraction.');
      return;
    }
    setErrorMsg('');
    setAiWarning(null);
    setSubmitting(true);

    const res = await uploadAndCreateDocument({
      fileName,
      fileSize,
      title,
      type: docType,
      folder,
      confidentiality,
      description,
      tags,
      content,
      runAi,
      analysisOptions: selectedOptions,
    });

    setSubmitting(false);
    setUploadedDocId(res.doc.id);
    if (res.aiError) {
      setAiWarning(res.aiError);
      pushToast('Document saved, but AI analysis returned an error.', 'error');
    } else {
      pushToast(runAi ? 'Document uploaded and analyzed by Jurivex AI.' : 'Document uploaded to workspace.', 'success');
    }
  };

  if (uploadedDocId) {
    return (
      <WorkspaceShell breadcrumb="Upload Document">
        <div className="max-w-2xl mx-auto py-8">
          <div className="p-8 rounded-md bg-white border border-light-outline-variant/70 dashboard-shadow text-center space-y-5">
            <div className="w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[30px]">check_circle</span>
            </div>
            <div className="space-y-2">
              <h1 className="font-headline text-headline-lg text-light-primary">
                Document Successfully Uploaded
              </h1>
              <p className="text-body-md text-light-on-surface-variant">
                <strong>{fileName}</strong> has been stored in <strong>{folder}</strong>.
              </p>
            </div>

            {aiWarning && (
              <div className="p-4 rounded bg-light-error-container text-light-on-error-container text-body-sm text-left">
                <strong>AI Analysis Notice:</strong> {aiWarning} You can retry analysis anytime from Document Details.
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('analysis', { documentId: uploadedDocId })}
                className="px-5 py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                View AI Analysis Results
              </button>
              <button
                type="button"
                onClick={() => navigate('document-details', { documentId: uploadedDocId })}
                className="px-5 py-2.5 rounded border border-light-outline-variant text-label-lg font-medium cursor-pointer"
              >
                Open Document Details
              </button>
              <button
                type="button"
                onClick={() => setUploadedDocId(null)}
                className="px-5 py-2.5 rounded text-label-lg text-brand-brass hover:underline cursor-pointer"
              >
                Upload Another
              </button>
            </div>
          </div>
        </div>
      </WorkspaceShell>
    );
  }

  return (
    <WorkspaceShell breadcrumb="Upload Document">
      <form onSubmit={handleSubmit} className="space-y-6 pb-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-primary">Upload Legal Documents</h1>
            <p className="text-body-md text-light-on-surface-variant">
              Ingest agreements into your workspace repository and trigger structured AI risk extraction.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 rounded bg-light-error-container text-light-on-error-container text-body-sm">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 8 cols: Dropzone + Text + Metadata */}
          <div className="lg:col-span-8 space-y-6">
            {/* Drag & Drop Picker */}
            <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFilePicked(e.dataTransfer.files[0]);
                }}
                className="border-2 border-dashed border-light-outline-variant hover:border-brand-navy rounded-md p-8 text-center cursor-pointer transition-colors bg-light-surface-container-low/40"
              >
                <span className="material-symbols-outlined text-[36px] text-brand-navy">cloud_upload</span>
                <p className="font-title text-title-md font-semibold text-light-primary mt-2">
                  Drop PDF, DOCX, or TXT files here, or click to browse
                </p>
                <p className="text-body-sm text-light-on-surface-variant mt-1">
                  Maximum size 50 MB per document • Sample legal agreement pre-staged below for instant testing
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.md"
                  className="hidden"
                  onChange={(e) => handleFilePicked(e.target.files?.[0])}
                />
              </div>

              <div className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-brand-brass">description</span>
                  <div>
                    <p className="text-label-lg font-semibold text-light-primary">{fileName}</p>
                    <p className="text-label-md text-light-outline">{fileSize} • Ready for ingestion</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-success-container text-on-success-container text-label-md font-medium">
                  Staged
                </span>
              </div>
            </div>

            {/* Metadata Form */}
            <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
              <h2 className="font-title text-title-lg text-light-primary">Document Details</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-md font-medium text-light-primary mb-1">
                    Document Title *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <div>
                  <label className="block text-label-md font-medium text-light-primary mb-1">
                    Document Type
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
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
                  <label className="block text-label-md font-medium text-light-primary mb-1">
                    Destination Folder
                  </label>
                  <select
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                  >
                    <option value="Contracts">Contracts</option>
                    <option value="NDAs">NDAs</option>
                    <option value="Employment">Employment</option>
                    <option value="Vendor Agreements">Vendor Agreements</option>
                    <option value="Policies">Policies</option>
                  </select>
                </div>

                <div>
                  <label className="block text-label-md font-medium text-light-primary mb-1">
                    Confidentiality Level
                  </label>
                  <select
                    value={confidentiality}
                    onChange={(e) =>
                      setConfidentiality(e.target.value as DocumentRecord['confidentiality'])
                    }
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
                  >
                    <option value="Confidential">Confidential</option>
                    <option value="Internal">Internal</option>
                    <option value="Restricted">Restricted</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Notes &amp; Context
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional summary or review priorities for counsel..."
                  className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                />
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Tags (press Enter to add)
                </label>
                <div className="flex flex-wrap items-center gap-2 p-2 rounded border border-light-outline-variant bg-light-surface-container-low/30">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-brand-navy/10 text-brand-navy text-label-md font-medium"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() => setTags((prev) => prev.filter((x) => x !== t))}
                        className="hover:text-light-error cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="Add tag..."
                    className="flex-1 min-w-[120px] bg-transparent text-body-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-label-md font-medium text-light-primary mb-1">
                  Extracted Document Text (Analyzed by Jurivex AI)
                </label>
                <textarea
                  rows={7}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-light-outline-variant font-mono text-mono-sm focus:outline-none focus:border-brand-navy"
                />
              </div>
            </div>
          </div>

          {/* Right 4 cols: AI Preferences & Privacy */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md font-semibold text-light-primary">
                  AI Analysis Preferences
                </h2>
                <input
                  type="checkbox"
                  checked={runAi}
                  onChange={(e) => setRunAi(e.target.checked)}
                  className="w-4 h-4 accent-brand-navy cursor-pointer"
                />
              </div>
              <p className="text-body-sm text-light-on-surface-variant">
                Automatically run structured Gemini legal extraction immediately upon upload.
              </p>

              <div className={`space-y-2.5 pt-2 ${!runAi ? 'opacity-50 pointer-events-none' : ''}`}>
                {ANALYSIS_CHECKS.map((opt) => (
                  <label key={opt} className="flex items-center gap-2.5 text-body-sm text-light-primary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedOptions.includes(opt)}
                      onChange={() => toggleOption(opt)}
                      className="accent-brand-navy"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-md bg-brand-navy text-white space-y-3">
              <div className="flex items-center gap-2 text-brand-brass">
                <span className="material-symbols-outlined text-[20px]">verified_user</span>
                <span className="font-title text-label-lg font-semibold">Privacy &amp; Access</span>
              </div>
              <p className="text-body-sm text-light-on-primary-container/85">
                Documents uploaded to this workspace remain isolated to authorized team members and are never used to train external AI models.
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-4 z-20 p-4 rounded-md bg-white/95 backdrop-blur-md border border-light-outline-variant/70 dashboard-shadow flex flex-wrap items-center justify-between gap-4">
          <p className="text-body-sm text-light-on-surface-variant">
            {submitting ? 'Running AI clause & risk extraction via Gemini...' : `Ready to upload "${fileName}"`}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('library')}
              className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary disabled:opacity-60 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              {submitting && <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>}
              <span>{submitting ? 'Analyzing Document...' : runAi ? 'Upload & Run AI Analysis' : 'Upload Document'}</span>
            </button>
          </div>
        </div>
      </form>
    </WorkspaceShell>
  );
}
