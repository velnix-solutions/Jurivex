import React, { useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';

const SUGGESTED_PROMPTS = [
  'What are the termination notice periods and auto-renewal rules?',
  'Summarize the limitation of liability cap and any exceptions.',
  'Does this contract assign indemnification duties for data breaches?',
  'List all payment timelines, billing cycles, and late fees.',
  'What state governing law and exclusive venue apply?',
];

export function AssistantPage() {
  const {
    activeWorkspace,
    activeWorkspaceDocuments,
    conversations,
    activeConversation,
    setActiveConversationId,
    createNewConversation,
    clearConversation,
    setConversationDocument,
    askAssistantQuestion,
    navigate,
    pushToast,
  } = useApp();

  const [promptInput, setPromptInput] = useState('');
  const [sending, setSending] = useState(false);
  const [contextCollapsed, setContextCollapsed] = useState(false);
  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [previewState, setPreviewState] = useState<
    'default' | 'thinking' | 'no-source' | 'missing-context' | 'error'
  >('default');

  const wsConversations = conversations.filter((c) => c.workspaceId === activeWorkspace.id);
  const currentConv = activeConversation || wsConversations[0] || conversations[0];
  const boundDoc = activeWorkspaceDocuments.find((d) => d.id === currentConv?.documentId);

  const handleSend = async (questionText?: string) => {
    const q = (questionText ?? promptInput).trim();
    if (!q || !currentConv) return;
    if (!boundDoc) {
      pushToast('Please select a document context first.', 'error');
      return;
    }
    setPreviewState('default');
    setPromptInput('');
    setSending(true);
    await askAssistantQuestion(currentConv.id, q);
    setSending(false);
  };

  const handleRegenerate = async () => {
    if (!currentConv) return;
    const lastUser = [...currentConv.messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      await handleSend(lastUser.text);
    }
  };

  const sidebarConversations = (
    <div className="space-y-2">
      <div className="px-2 flex items-center justify-between">
        <span className="font-label text-label-sm uppercase tracking-wider text-light-outline">
          Recent Conversations
        </span>
        <button
          type="button"
          onClick={() => createNewConversation(boundDoc?.id)}
          className="text-label-md font-semibold text-brand-brass hover:underline cursor-pointer"
        >
          + New
        </button>
      </div>
      <div className="space-y-1">
        {wsConversations.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveConversationId(c.id)}
            className={`w-full px-3 py-2 rounded text-left transition-colors cursor-pointer ${
              c.id === currentConv?.id
                ? 'bg-light-surface-container text-brand-navy font-semibold'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            <p className="text-body-sm truncate">{c.title}</p>
            <p className="text-[11px] text-light-outline">{c.updatedAt}</p>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <WorkspaceShell breadcrumb="Ask Jurivex AI Assistant" sidebarExtra={sidebarConversations}>
      <div className="space-y-5">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg text-light-primary">Ask Jurivex AI</h1>
            <p className="text-body-sm text-light-on-surface-variant">
              Document-grounded legal assistant. Every response cites verbatim excerpts from your selected agreement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={previewState === 'missing-context' ? '' : currentConv?.documentId || ''}
              onChange={(e) => {
                setPreviewState('default');
                if (currentConv) setConversationDocument(currentConv.id, e.target.value);
              }}
              className="px-3 py-2 rounded border border-light-outline-variant bg-white text-label-lg font-medium text-light-primary"
            >
              <option value="" disabled>
                Select Document Context...
              </option>
              {activeWorkspaceDocuments.map((d) => (
                <option key={d.id} value={d.id}>
                  Context: {d.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => createNewConversation(boundDoc?.id)}
              className="px-3.5 py-2 rounded border border-light-outline-variant bg-white text-label-lg font-medium hover:border-brand-navy cursor-pointer"
            >
              New Chat
            </button>

            <button
              type="button"
              onClick={() => setClearModalOpen(true)}
              className="px-3.5 py-2 rounded border border-light-outline-variant bg-white text-label-lg text-light-error hover:bg-light-error-container/30 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Main Chat + Context Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Chat Column */}
          <div className={`${contextCollapsed ? 'lg:col-span-12' : 'lg:col-span-8'} space-y-4`}>
            {previewState === 'missing-context' || !boundDoc ? (
              <div className="p-10 rounded-md bg-white border border-light-outline-variant/60 panel-shadow text-center space-y-4">
                <span className="material-symbols-outlined text-[42px] text-brand-brass">description</span>
                <h2 className="font-headline text-headline-md text-light-primary">
                  Select a Document Context to Begin
                </h2>
                <p className="text-body-sm text-light-on-surface-variant max-w-md mx-auto">
                  Jurivex Assistant answers strictly from an active workspace document to guarantee citation traceability.
                </p>
                {activeWorkspaceDocuments[0] && (
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewState('default');
                      if (currentConv) {
                        setConversationDocument(currentConv.id, activeWorkspaceDocuments[0].id);
                      }
                    }}
                    className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
                  >
                    Attach {activeWorkspaceDocuments[0].name}
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-md bg-white border border-light-outline-variant/60 panel-shadow flex flex-col min-h-[540px]">
                {/* Active Context Pill Header */}
                <div className="px-5 py-3 bg-light-surface-container-low border-b border-light-outline-variant/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-body-sm">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    <span className="font-semibold text-light-primary">Active Source: {boundDoc.name}</span>
                    <span className="text-light-outline hidden sm:inline">({boundDoc.pages} pages)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContextCollapsed((v) => !v)}
                    className="text-label-md font-medium text-brand-navy hover:underline cursor-pointer"
                  >
                    {contextCollapsed ? 'Show Context Panel' : 'Hide Context Panel'}
                  </button>
                </div>

                {/* Messages Stream */}
                <div className="flex-1 p-5 lg:p-6 space-y-5 overflow-y-auto max-h-[560px]">
                  {currentConv.messages.length === 0 && (
                    <div className="space-y-4 py-4">
                      <div className="p-4 rounded bg-light-surface-container-low border border-light-outline-variant/40">
                        <p className="font-title text-label-lg font-semibold text-light-primary">
                          Ready to analyze {boundDoc.name}
                        </p>
                        <p className="text-body-sm text-light-on-surface-variant mt-1">
                          Ask any contract question below or click a suggested legal prompt to receive source-cited evidence.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {SUGGESTED_PROMPTS.map((sp) => (
                          <button
                            key={sp}
                            type="button"
                            onClick={() => handleSend(sp)}
                            className="px-3 py-1.5 rounded border border-light-outline-variant bg-white hover:border-brand-navy text-body-sm text-light-primary transition-colors cursor-pointer text-left"
                          >
                            {sp}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentConv.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-2xl rounded-md p-4 space-y-3 ${
                          msg.role === 'user'
                            ? 'bg-brand-navy text-white'
                            : 'bg-light-surface-container-low/80 border border-light-outline-variant/60 text-light-primary'
                        }`}
                      >
                        <p className="text-body-md leading-relaxed">{msg.text}</p>

                        {msg.errorMessage && (
                          <div className="p-3 rounded bg-light-error-container text-light-on-error-container text-body-sm">
                            {msg.errorMessage}
                          </div>
                        )}

                        {msg.keyPoints && msg.keyPoints.length > 0 && (
                          <ul className="space-y-1.5 list-disc pl-5 text-body-sm">
                            {msg.keyPoints.map((kp, i) => (
                              <li key={i}>
                                {kp.text}{' '}
                                <span className="font-mono text-mono-sm text-brand-brass font-semibold">
                                  [{kp.citationRef}]
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {msg.citations && msg.citations.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-light-outline-variant/40">
                            <p className="font-mono text-mono-sm uppercase tracking-wider text-light-outline">
                              Verbatim Source Excerpts
                            </p>
                            {msg.citations.map((cit) => (
                              <div
                                key={cit.refId}
                                className="p-3 rounded bg-white border-l-2 border-brand-brass text-body-sm space-y-1"
                              >
                                <p className="font-mono text-mono-sm font-semibold text-brand-navy">
                                  [{cit.refId}] {cit.clauseRef} • {cit.pageRef}
                                </p>
                                <p className="text-light-on-surface-variant italic">&ldquo;{cit.excerpt}&rdquo;</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {msg.role === 'assistant' && !msg.errorMessage && (
                          <div className="pt-1 flex items-center gap-4 text-label-md text-light-outline">
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(msg.text);
                                pushToast('Answer copied to clipboard.');
                              }}
                              className="hover:text-light-primary cursor-pointer"
                            >
                              Copy
                            </button>
                            <button
                              type="button"
                              onClick={handleRegenerate}
                              className="hover:text-light-primary cursor-pointer"
                            >
                              Regenerate
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate('document-details', { documentId: boundDoc.id })}
                              className="text-brand-navy hover:underline cursor-pointer"
                            >
                              Open Document →
                            </button>
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] text-light-outline mt-1 px-1">{msg.timestamp}</span>
                    </div>
                  ))}

                  {(sending || previewState === 'thinking') && (
                    <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant/60 max-w-md flex items-center gap-3">
                      <span className="material-symbols-outlined text-brand-brass animate-spin">sync</span>
                      <span className="text-body-sm text-light-on-surface-variant">
                        Searching {boundDoc.name} and verifying citations...
                      </span>
                    </div>
                  )}

                  {previewState === 'no-source' && (
                    <div className="p-4 rounded-md bg-warning-container/40 border border-warning/30 space-y-1.5">
                      <p className="text-label-lg font-semibold text-on-warning-container">
                        No Grounded Source Evidence Found
                      </p>
                      <p className="text-body-sm text-on-warning-container">
                        The active document does not specify provisions addressing that topic. Jurivex AI will not extrapolate beyond verified text.
                      </p>
                    </div>
                  )}

                  {previewState === 'error' && (
                    <div className="p-4 rounded-md bg-light-error-container text-light-on-error-container text-body-sm">
                      Connection interrupted while querying AI model. Please retry your prompt.
                    </div>
                  )}
                </div>

                {/* Suggested Quick Chips + Composer */}
                <div className="p-4 border-t border-light-outline-variant/50 bg-light-surface-container-low/50 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_PROMPTS.slice(0, 3).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => handleSend(sp)}
                        className="px-2.5 py-1 rounded bg-white border border-light-outline-variant/70 hover:border-brand-navy text-[12px] text-light-on-surface-variant cursor-pointer"
                      >
                        {sp}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend();
                    }}
                    className="flex gap-2.5"
                  >
                    <input
                      value={promptInput}
                      onChange={(e) => setPromptInput(e.target.value)}
                      placeholder={`Ask a question grounded in ${boundDoc.name}...`}
                      className="flex-1 px-4 py-2.5 rounded border border-light-outline-variant bg-white text-body-md focus:outline-none focus:border-brand-navy"
                    />
                    <button
                      type="submit"
                      disabled={sending || !promptInput.trim()}
                      className="px-5 py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Ask Jurivex
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>

          {/* Right Active Context Sidebar */}
          {!contextCollapsed && boundDoc && (
            <div className="lg:col-span-4 space-y-4">
              <div className="p-5 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-3">
                <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
                  Active Context
                </p>
                <h2 className="font-title text-title-md font-semibold text-light-primary">{boundDoc.name}</h2>
                <p className="text-body-sm text-light-on-surface-variant">{boundDoc.description}</p>
                <div className="pt-2 border-t border-light-outline-variant/40 grid grid-cols-2 gap-3 text-body-sm">
                  <div>
                    <p className="text-label-md text-light-outline">Risk Tier</p>
                    <p className="font-semibold text-light-primary">{boundDoc.riskLevel}</p>
                  </div>
                  <div>
                    <p className="text-label-md text-light-outline">Clauses</p>
                    <p className="font-mono font-semibold text-light-primary tabular-nums">{boundDoc.clauseCount}</p>
                  </div>
                </div>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('analysis', { documentId: boundDoc.id })}
                    className="w-full py-2 rounded border border-light-outline-variant text-label-md font-semibold text-brand-navy hover:bg-light-surface-container-low cursor-pointer"
                  >
                    View Full AI Analysis
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('document-details', { documentId: boundDoc.id })}
                    className="w-full py-2 rounded border border-light-outline-variant text-label-md font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Read Source Document
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-md bg-brand-navy text-white text-body-sm space-y-1.5">
                <p className="font-semibold text-brand-brass">Citation Guardrail Active</p>
                <p className="text-light-on-primary-container/80">
                  Answers are restricted to the active document context and require qualified legal review before reliance.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Preview State Switcher */}
        <div className="pt-2 flex flex-wrap items-center justify-end gap-2 text-label-md text-light-outline">
          <span>Assistant State:</span>
          {(['default', 'thinking', 'no-source', 'missing-context', 'error'] as const).map((st) => (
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
              {st.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Clear Conversation Modal */}
      {clearModalOpen && currentConv && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">Clear Conversation?</h3>
            <p className="text-body-sm text-light-on-surface-variant">
              This clears all messages in &ldquo;{currentConv.title}&rdquo;. Your source document remains unchanged.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setClearModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearConversation(currentConv.id);
                  setClearModalOpen(false);
                }}
                className="px-4 py-2 rounded bg-light-error text-white text-label-lg font-semibold cursor-pointer"
              >
                Clear Messages
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
