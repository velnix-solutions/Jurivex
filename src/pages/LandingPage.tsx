import React, { useState } from 'react';
import { JurivexLogo } from '../components/JurivexLogo';
import { useApp } from '../context/AppContext';

export function LandingPage() {
  const { navigate, signIn, pushToast } = useApp();
  const [activeTab, setActiveTab] = useState<'analysis' | 'assistant' | 'compare'>('analysis');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoEmail, setDemoEmail] = useState('');
  const [demoCompany, setDemoCompany] = useState('');
  const [demoSubmitted, setDemoSubmitted] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDemoSubmitted(true);
    pushToast('Demo request received. Entering live workspace preview.', 'success');
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-background">
      {/* Slim Header */}
      <header className="sticky top-0 z-40 h-16 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant/40">
        <div className="max-w-7xl mx-auto h-full px-6 lg:px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-10">
            <JurivexLogo showSubBrand onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
            <nav className="hidden md:flex items-center gap-7 text-label-lg text-light-on-surface-variant">
              <button
                type="button"
                onClick={() => scrollToSection('platform')}
                className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Platform
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('capabilities')}
                className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Capabilities
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('workflow')}
                className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Workflow
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('security')}
                className="hover:text-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Security
              </button>
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('signin')}
              className="px-4 py-2 rounded text-label-lg font-medium text-light-primary hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-medium hover:bg-light-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Request a Demo
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="md:hidden p-2 rounded border border-light-outline-variant/60 text-light-primary cursor-pointer"
            aria-label="Toggle Menu"
          >
            <span className="material-symbols-outlined">{mobileNavOpen ? 'close' : 'menu'}</span>
          </button>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden bg-white border-b border-light-outline-variant/50 px-6 py-4 space-y-3">
            <button type="button" onClick={() => scrollToSection('platform')} className="block w-full text-left py-1.5 text-body-md">
              Platform
            </button>
            <button type="button" onClick={() => scrollToSection('capabilities')} className="block w-full text-left py-1.5 text-body-md">
              Capabilities
            </button>
            <button type="button" onClick={() => scrollToSection('workflow')} className="block w-full text-left py-1.5 text-body-md">
              Workflow
            </button>
            <button type="button" onClick={() => scrollToSection('security')} className="block w-full text-left py-1.5 text-body-md">
              Security
            </button>
            <div className="pt-2 flex gap-3 border-t border-light-outline-variant/40">
              <button
                type="button"
                onClick={() => navigate('signin')}
                className="flex-1 py-2 rounded border border-light-outline-variant text-label-lg font-medium"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setDemoModalOpen(true);
                }}
                className="flex-1 py-2 rounded bg-brand-navy text-white text-label-lg font-medium"
              >
                Request a Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="pt-12 pb-16 lg:pt-20 lg:pb-24 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-light-surface-container-low border border-light-outline-variant/60">
              <span className="w-2 h-2 rounded-full bg-brand-brass" />
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant">
                Legal Document Intelligence
              </span>
            </div>

            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-primary">
              Legal Clarity Through Intelligent Analysis.
            </h1>

            <p className="font-body text-body-lg text-light-on-surface-variant">
              Jurivex AI analyzes complex contracts, extracts high-risk clauses, and answers document questions with verifiable, page-level source citations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  signIn('alex.morgan@examplecorp.com', 'Alex Morgan');
                }}
                className="px-5 py-3 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Open Live Workspace</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('signin')}
                className="px-5 py-3 rounded border border-light-outline-variant bg-white text-light-primary text-label-lg font-semibold hover:border-brand-navy transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In
              </button>
            </div>

            <div className="pt-4 border-t border-light-outline-variant/50 grid grid-cols-3 gap-4 text-left">
              <div>
                <p className="font-mono text-title-lg font-semibold text-brand-navy tabular-nums">100%</p>
                <p className="text-body-sm text-light-on-surface-variant">Source-cited claims</p>
              </div>
              <div>
                <p className="font-mono text-title-lg font-semibold text-brand-navy tabular-nums">3-Pane</p>
                <p className="text-body-sm text-light-on-surface-variant">Verifiable review</p>
              </div>
              <div>
                <p className="font-mono text-title-lg font-semibold text-brand-navy tabular-nums">SOC 2</p>
                <p className="text-body-sm text-light-on-surface-variant">Zero-training policy</p>
              </div>
            </div>
          </div>

          {/* 3-Pane Editorial Analysis Window */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-light-outline-variant/70 bg-white dashboard-shadow overflow-hidden">
              <div className="h-10 bg-brand-navy text-white px-4 flex items-center justify-between text-mono-sm font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-brass" />
                  <span>Master_Service_Agreement_v3.pdf</span>
                </div>
                <span className="text-light-on-primary-container/80">24 Pages • AI Verified</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant/50">
                {/* Left Pane: Clauses */}
                <div className="md:col-span-3 p-4 bg-light-surface-container-low/60 space-y-2.5">
                  <p className="font-label text-label-sm uppercase tracking-wider text-light-outline">
                    Extracted Clauses
                  </p>
                  <div className="p-2.5 rounded bg-white border-l-2 border-light-error shadow-xs">
                    <p className="text-label-md font-semibold text-light-primary">6.1 Liability Cap</p>
                    <span className="text-[11px] font-medium text-light-error">High Risk</span>
                  </div>
                  <div className="p-2.5 rounded bg-white/70 border border-light-outline-variant/40">
                    <p className="text-label-md font-semibold text-light-primary">8.3 Indemnification</p>
                    <span className="text-[11px] font-medium text-light-error">High Risk</span>
                  </div>
                  <div className="p-2.5 rounded bg-white/70 border border-light-outline-variant/40">
                    <p className="text-label-md font-semibold text-light-primary">1.2 Auto-Renewal</p>
                    <span className="text-[11px] font-medium text-warning">Medium Risk</span>
                  </div>
                  <div className="p-2.5 rounded bg-white/70 border border-light-outline-variant/40">
                    <p className="text-label-md font-semibold text-light-primary">4.2 Confidentiality</p>
                    <span className="text-[11px] font-medium text-success">Low Risk</span>
                  </div>
                </div>

                {/* Middle Pane: Contract Text */}
                <div className="md:col-span-5 p-5 bg-white space-y-3">
                  <div className="flex items-center justify-between text-mono-sm font-mono text-light-outline">
                    <span>PAGE 14 OF 24</span>
                    <span className="px-1.5 py-0.5 rounded bg-warning-container text-on-warning-container">
                      Source Highlight
                    </span>
                  </div>
                  <p className="font-headline text-title-md text-light-primary">
                    6. LIMITATION OF LIABILITY
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant leading-relaxed">
                    6.1 Liability Cap.{' '}
                    <mark className="bg-warning-container/80 text-light-primary px-1 rounded">
                      IN NO EVENT SHALL EITHER PARTY&apos;S AGGREGATE LIABILITY EXCEED THE TOTAL FEES PAID BY CUSTOMER IN THE SIX (6) MONTHS IMMEDIATELY PRECEDING THE EVENT.
                    </mark>
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant leading-relaxed">
                    6.2 Consequential Damages Waiver. Neither party shall be liable for indirect or punitive damages...
                  </p>
                </div>

                {/* Right Pane: AI Finding */}
                <div className="md:col-span-4 p-4 bg-light-surface-container-low/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-brand-brass font-semibold">FND-0042</span>
                    <span className="px-2 py-0.5 rounded bg-light-error-container text-light-on-error-container text-[11px] font-semibold">
                      High Risk
                    </span>
                  </div>
                  <p className="text-label-lg font-semibold text-light-primary">
                    Six-Month Aggregate Cap Below Policy
                  </p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    Corporate policy requires a minimum 12-month fee cap and explicit IP indemnity carve-outs.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      signIn('alex.morgan@examplecorp.com', 'Alex Morgan');
                    }}
                    className="w-full py-2 rounded bg-brand-navy text-white text-label-md font-medium hover:bg-light-primary transition-colors cursor-pointer"
                  >
                    Inspect in Workspace
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Intro */}
      <section id="platform" className="py-16 px-6 lg:px-8 bg-light-surface-container-low border-y border-light-outline-variant/40">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass mb-2">
              The Platform
            </p>
            <h2 className="font-headline text-headline-lg text-light-primary">
              Built for Legal Precision, Not Generic Chat.
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-body-lg text-light-on-surface-variant">
              Every summary, risk flag, obligation, and comparison generated by Jurivex AI traces directly to verbatim passages inside your contracts. Legal teams maintain complete auditability and human sign-off at every step.
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="py-16 lg:py-20 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="max-w-2xl mb-10">
          <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass mb-2">
            Core Capabilities
          </p>
          <h2 className="font-headline text-headline-lg text-light-primary">
            Four Pillars of Contract Intelligence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: 'policy',
              title: 'Clause & Risk Extraction',
              desc: 'Automatically isolate liability caps, indemnities, auto-renewals, and non-standard deviations.',
            },
            {
              icon: 'menu_book',
              title: 'Source-Grounded Q&A',
              desc: 'Ask targeted legal questions and receive answers anchored to inline citations and page excerpts.',
            },
            {
              icon: 'compare_arrows',
              title: 'Redline Version Diffing',
              desc: 'Compare draft iterations clause-by-clause with AI materiality explanations and reviewer sign-off.',
            },
            {
              icon: 'verified_user',
              title: 'Collaborative Review',
              desc: 'Assign findings to legal counsel, record review notes, and maintain an immutable audit trail.',
            },
          ].map((cap) => (
            <div
              key={cap.title}
              className="p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3"
            >
              <div className="w-10 h-10 rounded bg-brand-navy/5 text-brand-navy flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">{cap.icon}</span>
              </div>
              <h3 className="font-title text-title-lg text-light-primary">{cap.title}</h3>
              <p className="text-body-md text-light-on-surface-variant">{cap.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="py-16 px-6 lg:px-8 bg-light-surface-container-low border-y border-light-outline-variant/40">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass mb-2">
              Workflow
            </p>
            <h2 className="font-headline text-headline-lg text-light-primary">
              From Ingestion to Signed Clarity in Four Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Upload & Classify', desc: 'Ingest PDF, DOCX, or TXT agreements into structured legal folders.' },
              { step: '02', title: 'Analyze & Extract', desc: 'Run Gemini-powered legal parsing for clauses, dates, and obligations.' },
              { step: '03', title: 'Verify & Collaborate', desc: 'Inspect flagged findings side-by-side with exact document passages.' },
              { step: '04', title: 'Compare & Approve', desc: 'Track revision changes across drafts and export executive reports.' },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-md bg-white border border-light-outline-variant/60 space-y-2">
                <span className="font-mono text-title-lg font-bold text-brand-brass">{item.step}</span>
                <h3 className="font-title text-title-md font-semibold text-light-primary">{item.title}</h3>
                <p className="text-body-sm text-light-on-surface-variant">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3-Tab Product Showcase */}
      <section className="py-16 lg:py-20 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass mb-2">
              Interactive Preview
            </p>
            <h2 className="font-headline text-headline-lg text-light-primary">
              Built Around Real Legal Artifacts
            </h2>
          </div>

          <div className="inline-flex rounded border border-light-outline-variant/60 bg-light-surface-container-low p-1">
            {[
              { id: 'analysis' as const, label: 'AI Analysis' },
              { id: 'assistant' as const, label: 'Ask Jurivex' },
              { id: 'compare' as const, label: 'Version Compare' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded text-label-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-brand-navy text-white'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 lg:p-8 rounded-lg bg-white border border-light-outline-variant/70 dashboard-shadow">
          {activeTab === 'analysis' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <span className="font-mono text-mono-sm uppercase text-brand-brass">Executive Risk Summary</span>
                <h3 className="font-headline text-headline-md text-light-primary">
                  Master Service Agreement — Meridian Cloud Services
                </h3>
                <p className="text-body-md text-light-on-surface-variant">
                  Agreement sets a 24-month initial term with Net 30 billing. High-risk deviation identified in Section 6.1 (6-month liability cap) and Section 8.3 (conditional security indemnity).
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded bg-light-surface-container-low">
                    <p className="text-label-md text-light-outline">Effective Date</p>
                    <p className="text-label-lg font-semibold text-light-primary">Oct 1, 2024</p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-low">
                    <p className="text-label-md text-light-outline">Governing Law</p>
                    <p className="text-label-lg font-semibold text-light-primary">Delaware</p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-low">
                    <p className="text-label-md text-light-outline">Auto-Renewal</p>
                    <p className="text-label-lg font-semibold text-light-primary">60-day notice</p>
                  </div>
                  <div className="p-3 rounded bg-light-surface-container-low">
                    <p className="text-label-md text-light-outline">Clauses Parsed</p>
                    <p className="text-label-lg font-semibold text-light-primary tabular-nums">38</p>
                  </div>
                </div>
              </div>
              <div className="p-5 rounded bg-light-surface-container-low border border-light-outline-variant/50 space-y-3">
                <p className="text-label-md font-semibold text-light-primary">Priority Findings</p>
                <div className="p-3 rounded bg-white border-l-2 border-light-error">
                  <p className="text-label-md font-semibold text-light-primary">FND-0042 • Limitation of Liability</p>
                  <p className="text-body-sm text-light-on-surface-variant">Section 6.1 • Page 14</p>
                </div>
                <div className="p-3 rounded bg-white border-l-2 border-light-error">
                  <p className="text-label-md font-semibold text-light-primary">FND-0043 • Data Security Indemnity</p>
                  <p className="text-body-sm text-light-on-surface-variant">Section 8.3 • Page 18</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'assistant' && (
            <div className="space-y-4">
              <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant/50">
                <p className="text-label-md font-semibold text-light-primary mb-1">Question</p>
                <p className="text-body-md text-light-on-surface-variant">
                  &ldquo;What notice period is required to prevent automatic renewal of the MSA?&rdquo;
                </p>
              </div>
              <div className="p-5 rounded bg-white border border-brand-navy/20 space-y-3">
                <p className="text-body-md text-light-primary">
                  Section 1.2 requires written notice of non-renewal at least <strong>sixty (60) days</strong> prior to the expiration of the 24-month Initial Term or any subsequent 12-month renewal period <span className="font-mono text-brand-brass">[1]</span>.
                </p>
                <div className="p-3 rounded bg-light-surface-container-low border-l-2 border-brand-brass text-body-sm text-light-on-surface-variant">
                  <span className="font-mono text-mono-sm text-brand-navy font-semibold block mb-1">
                    [1] Source Excerpt — Section 1.2 (Page 3)
                  </span>
                  &ldquo;Unless either party provides written notice of non-renewal at least sixty (60) days prior to the expiration of the Initial Term...&rdquo;
                </div>
              </div>
            </div>
          )}

          {activeTab === 'compare' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded border border-light-outline-variant/60 bg-light-surface-container-low/50 space-y-2">
                <span className="font-mono text-mono-sm text-light-outline">ORIGINAL (v2.0) — SECTION 4.2</span>
                <p className="text-body-sm text-light-on-surface-variant">
                  Aggregate liability shall not exceed{' '}
                  <del className="bg-light-error-container text-light-on-error-container px-1 rounded">
                    fees paid in the preceding twelve (12) months
                  </del>.
                </p>
              </div>
              <div className="p-4 rounded border border-light-outline-variant/60 bg-white space-y-2">
                <span className="font-mono text-mono-sm text-brand-brass">UPDATED (v3.0) — SECTION 4.2</span>
                <p className="text-body-sm text-light-primary">
                  Aggregate liability shall not exceed{' '}
                  <ins className="bg-success-container text-on-success-container px-1 rounded no-underline font-medium">
                    fees paid in the preceding six (6) months
                  </ins>.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Responsible AI & Security Dark Section */}
      <section id="security" className="py-16 lg:py-20 px-6 lg:px-8 bg-brand-navy text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
              Responsible AI &amp; Security
            </p>
            <h2 className="font-headline text-headline-lg text-white">
              Enterprise Confidentiality &amp; Verifiable Guardrails
            </h2>
            <p className="text-body-lg text-light-on-primary-container/80">
              Velnix Solutions engineers Jurivex AI strictly for high-trust legal environments. Client documents are never used to train foundation models, and every AI output is labeled as decision support requiring counsel review.
            </p>
          </div>
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { title: 'Zero Data Training', desc: 'Your workspace agreements are isolated and never retained for model training.' },
              { title: 'Citation Traceability', desc: 'Claims without supporting document passages are explicitly flagged as unverified.' },
              { title: 'Role-Based Access', desc: 'Granular Owner, Admin, Legal Reviewer, Member, and Viewer permissions.' },
              { title: 'Immutable Audit Trail', desc: 'Every upload, analysis run, review status change, and note is timestamped.' },
            ].map((item) => (
              <div key={item.title} className="p-5 rounded bg-white/5 border border-white/10 space-y-1.5">
                <h3 className="font-title text-title-md font-semibold text-white">{item.title}</h3>
                <p className="text-body-sm text-light-on-primary-container/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 lg:px-8 bg-light-surface-container-low border-t border-light-outline-variant/50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <JurivexLogo showSubBrand />
          <div className="flex flex-wrap items-center gap-6 text-body-sm text-light-on-surface-variant">
            <button type="button" onClick={() => navigate('signin')} className="hover:text-light-primary cursor-pointer">
              Sign In
            </button>
            <button type="button" onClick={() => navigate('signup')} className="hover:text-light-primary cursor-pointer">
              Create Account
            </button>
            <button type="button" onClick={() => setDemoModalOpen(true)} className="hover:text-light-primary cursor-pointer">
              Request Demo
            </button>
            <span>© 2024 Velnix Solutions. All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* Request Demo Modal */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-md bg-white border border-light-outline-variant/70 dashboard-shadow p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-headline text-headline-sm text-light-primary">Request a Guided Demo</h3>
                <p className="text-body-sm text-light-on-surface-variant mt-1">
                  Schedule a walkthrough with Velnix Solutions or jump straight into the live workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDemoModalOpen(false);
                  setDemoSubmitted(false);
                }}
                className="text-light-outline hover:text-light-primary cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {demoSubmitted ? (
              <div className="space-y-4">
                <div className="p-4 rounded bg-success-container text-on-success-container text-body-sm">
                  Request logged for {demoCompany || 'your organization'}. Our legal solutions team will reach out to{' '}
                  {demoEmail || 'your email'}.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDemoModalOpen(false);
                    setDemoSubmitted(false);
                    signIn(demoEmail || 'alex.morgan@examplecorp.com', demoName || 'Alex Morgan');
                  }}
                  className="w-full py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
                >
                  Launch Live Workspace Now
                </button>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-label-md font-medium text-light-primary mb-1">Full Name</label>
                  <input
                    required
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    placeholder="Jordan Alvarez"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <div>
                  <label className="block text-label-md font-medium text-light-primary mb-1">Work Email</label>
                  <input
                    required
                    type="email"
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    placeholder="jordan@firm.com"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <div>
                  <label className="block text-label-md font-medium text-light-primary mb-1">Organization</label>
                  <input
                    required
                    value={demoCompany}
                    onChange={(e) => setDemoCompany(e.target.value)}
                    placeholder="ExampleCorp Legal"
                    className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-navy"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDemoModalOpen(false)}
                    className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
