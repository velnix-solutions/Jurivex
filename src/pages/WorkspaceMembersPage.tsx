import React, { useMemo, useState } from 'react';
import { WorkspaceShell } from '../components/WorkspaceShell';
import { useApp } from '../context/AppContext';
import { MemberRole, WorkspaceMember } from '../types/jurivex';

const ROLE_MATRIX = [
  { role: 'Owner', docs: 'Full Access', ai: 'Full Access', members: 'Full + Delete Workspace', billing: 'Full Authority' },
  { role: 'Admin', docs: 'Upload, Edit, Delete', ai: 'Configure & Run', members: 'Invite & Manage', billing: 'View Only' },
  { role: 'Legal Reviewer', docs: 'View & Annotate', ai: 'Review Findings & Ask AI', members: 'View Directory', billing: 'None' },
  { role: 'Member', docs: 'Upload & View', ai: 'Run Analysis & Ask AI', members: 'View Directory', billing: 'None' },
  { role: 'Viewer', docs: 'Read-Only', ai: 'View Approved Reports', members: 'View Directory', billing: 'None' },
];

export function WorkspaceMembersPage() {
  const {
    activeWorkspace,
    members,
    invitations,
    inviteMember,
    updateMemberRole,
    toggleMemberStatus,
    removeMember,
    resendInvitation,
    cancelInvitation,
  } = useApp();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedMemberId, setSelectedMemberId] = useState(members[0]?.id || 'mem_1');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Exclude<MemberRole, 'Owner'>>('Legal Reviewer');
  const [inviteMsg, setInviteMsg] = useState('');

  const [roleModalMember, setRoleModalMember] = useState<WorkspaceMember | null>(null);
  const [roleDraft, setRoleDraft] = useState<MemberRole>('Member');
  const [removeTarget, setRemoveTarget] = useState<WorkspaceMember | null>(null);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (roleFilter !== 'All' && m.role !== roleFilter) return false;
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.email.toLowerCase().includes(q) && !m.dept.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [members, search, roleFilter, statusFilter]);

  const selectedMember = members.find((m) => m.id === selectedMemberId) || filteredMembers[0] || members[0];
  const activeCount = members.filter((m) => m.status === 'Active').length;
  const availableSeats = Math.max(0, 20 - activeCount - invitations.length);

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    inviteMember(inviteEmail, inviteRole, inviteMsg);
    setInviteOpen(false);
    setInviteEmail('');
    setInviteMsg('');
  };

  return (
    <WorkspaceShell breadcrumb="Workspace Members">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-mono-sm uppercase tracking-wider text-brand-brass">
              {activeWorkspace.name} • Access Governance
            </p>
            <h1 className="font-headline text-headline-lg text-light-primary">Workspace Members</h1>
          </div>

          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="px-4 py-2.5 rounded bg-brand-navy text-white text-label-lg font-semibold hover:bg-light-primary inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            <span>Invite Member</span>
          </button>
        </div>

        {/* Overview Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Members', val: members.length, icon: 'group' },
            { label: 'Active Seats', val: activeCount, icon: 'verified_user' },
            { label: 'Pending Invites', val: invitations.length, icon: 'mail' },
            { label: 'Available Seats', val: availableSeats, icon: 'event_seat' },
          ].map((m) => (
            <div key={m.label} className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow">
              <div className="flex items-center justify-between text-light-on-surface-variant">
                <span className="text-label-md font-medium">{m.label}</span>
                <span className="material-symbols-outlined text-[19px] text-brand-brass">{m.icon}</span>
              </div>
              <p className="font-headline text-headline-md text-light-primary mt-1.5 tabular-nums">{m.val}</p>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="p-4 rounded-md bg-white border border-light-outline-variant/60 panel-shadow flex flex-wrap gap-3 items-center justify-between">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members by name, email, or department..."
            className="flex-1 min-w-[220px] px-3 py-1.5 rounded border border-light-outline-variant text-body-sm"
          />
          <div className="flex flex-wrap gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
            >
              <option value="All">All Roles</option>
              <option value="Owner">Owner</option>
              <option value="Admin">Admin</option>
              <option value="Legal Reviewer">Legal Reviewer</option>
              <option value="Member">Member</option>
              <option value="Viewer">Viewer</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded border border-light-outline-variant text-body-sm bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Directory + Sticky Member Details Drawer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-md border border-light-outline-variant/60 panel-shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant/40 bg-light-surface-container-low/70 text-label-sm uppercase tracking-wider text-light-outline">
                    <th className="py-3 px-5">Member</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Last Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40 text-body-sm">
                  {filteredMembers.map((m) => (
                    <tr
                      key={m.id}
                      onClick={() => setSelectedMemberId(m.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedMember?.id === m.id
                          ? 'bg-brand-navy/5'
                          : 'hover:bg-light-surface-container-low/60'
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded bg-brand-navy text-white text-label-md font-semibold flex items-center justify-center shrink-0">
                            {m.initials}
                          </span>
                          <div>
                            <p className="font-semibold text-light-primary">{m.name}</p>
                            <p className="text-label-md text-light-outline">{m.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-light-surface-container text-label-md font-medium text-brand-navy">
                          {m.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-label-md font-semibold ${
                            m.status === 'Active'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-light-on-surface-variant whitespace-nowrap">
                        {m.lastActive}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sticky Drawer */}
          {selectedMember && (
            <div className="lg:col-span-4 lg:sticky lg:top-24 p-6 rounded-md bg-white border border-light-outline-variant/60 panel-shadow space-y-4">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded bg-brand-navy text-white font-semibold flex items-center justify-center">
                  {selectedMember.initials}
                </span>
                <div>
                  <h2 className="font-title text-title-md font-semibold text-light-primary">
                    {selectedMember.name}
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant">{selectedMember.dept}</p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-light-outline-variant/40 text-body-sm">
                <p>
                  <span className="text-light-outline block text-label-md">Role &amp; Authority</span>
                  <span className="font-medium text-light-primary">{selectedMember.role} — {selectedMember.access}</span>
                </p>
                <p>
                  <span className="text-light-outline block text-label-md">Recent Activity</span>
                  <span className="text-light-on-surface-variant">{selectedMember.activity}</span>
                </p>
                <p>
                  <span className="text-light-outline block text-label-md">Joined</span>
                  <span className="text-light-primary">{selectedMember.joined}</span>
                </p>
              </div>

              {selectedMember.role === 'Owner' ? (
                <div className="p-3 rounded bg-light-surface-container-low text-body-sm text-light-on-surface-variant">
                  Workspace Owner permissions are protected. Transfer ownership in Workspace Settings before modifying.
                </div>
              ) : (
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleModalMember(selectedMember);
                      setRoleDraft(selectedMember.role);
                    }}
                    className="w-full py-2 rounded border border-brand-navy text-brand-navy text-label-md font-semibold cursor-pointer"
                  >
                    Change Role
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMemberStatus(selectedMember.id)}
                    className="w-full py-2 rounded border border-light-outline-variant text-label-md font-medium text-light-primary cursor-pointer"
                  >
                    {selectedMember.status === 'Suspended' ? 'Restore Access' : 'Suspend Member'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoveTarget(selectedMember)}
                    className="w-full py-2 rounded bg-light-error-container text-light-on-error-container text-label-md font-semibold cursor-pointer"
                  >
                    Remove From Workspace
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Pending Invitations */}
        <div className="bg-white rounded-md border border-light-outline-variant/60 panel-shadow overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant/40">
            <h2 className="font-title text-title-md font-semibold text-light-primary">
              Pending Invitations ({invitations.length})
            </h2>
          </div>
          {invitations.length === 0 ? (
            <div className="p-6 text-body-sm text-light-outline">No pending invitations.</div>
          ) : (
            <div className="divide-y divide-light-outline-variant/40">
              {invitations.map((inv) => (
                <div key={inv.id} className="p-4 px-5 flex flex-wrap items-center justify-between gap-3 text-body-sm">
                  <div>
                    <p className="font-semibold text-light-primary">{inv.email}</p>
                    <p className="text-label-md text-light-outline">
                      Role: {inv.role} • Sent {inv.sent} • Expires {inv.expires}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => resendInvitation(inv.id)}
                      className="text-label-md font-semibold text-brand-navy hover:underline cursor-pointer"
                    >
                      Resend
                    </button>
                    <button
                      type="button"
                      onClick={() => cancelInvitation(inv.id)}
                      className="text-label-md font-medium text-light-error hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Roles & Permissions Reference */}
        <div className="bg-white rounded-md border border-light-outline-variant/60 panel-shadow overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant/40">
            <h2 className="font-title text-title-md font-semibold text-light-primary">
              Roles &amp; Permissions Matrix
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="border-b border-light-outline-variant/40 bg-light-surface-container-low/70 text-label-sm uppercase tracking-wider text-light-outline">
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-3">Documents</th>
                  <th className="py-3 px-3">AI Analysis &amp; Assistant</th>
                  <th className="py-3 px-3">Team Management</th>
                  <th className="py-3 px-4">Billing &amp; Governance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {ROLE_MATRIX.map((r) => (
                  <tr key={r.role}>
                    <td className="py-3 px-5 font-semibold text-light-primary">{r.role}</td>
                    <td className="py-3 px-3 text-light-on-surface-variant">{r.docs}</td>
                    <td className="py-3 px-3 text-light-on-surface-variant">{r.ai}</td>
                    <td className="py-3 px-3 text-light-on-surface-variant">{r.members}</td>
                    <td className="py-3 px-4 text-light-on-surface-variant">{r.billing}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleInviteSubmit}
            className="w-full max-w-md rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow"
          >
            <h3 className="font-headline text-headline-sm text-light-primary">Invite Workspace Member</h3>
            <div>
              <label className="block text-label-md font-medium mb-1">Work Email</label>
              <input
                required
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@examplecorp.com"
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </div>
            <div>
              <label className="block text-label-md font-medium mb-1">Assigned Role</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as Exclude<MemberRole, 'Owner'>)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
              >
                <option value="Admin">Admin</option>
                <option value="Legal Reviewer">Legal Reviewer</option>
                <option value="Member">Member</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <div>
              <label className="block text-label-md font-medium mb-1">Welcome Note (Optional)</label>
              <textarea
                rows={2}
                value={inviteMsg}
                onChange={(e) => setInviteMsg(e.target.value)}
                className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Send Invitation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Change Role Modal */}
      {roleModalMember && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">
              Change Role for {roleModalMember.name}
            </h3>
            <select
              value={roleDraft}
              onChange={(e) => setRoleDraft(e.target.value as MemberRole)}
              className="w-full px-3 py-2 rounded border border-light-outline-variant text-body-sm bg-white"
            >
              <option value="Admin">Admin</option>
              <option value="Legal Reviewer">Legal Reviewer</option>
              <option value="Member">Member</option>
              <option value="Viewer">Viewer</option>
            </select>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRoleModalMember(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateMemberRole(roleModalMember.id, roleDraft);
                  setRoleModalMember(null);
                }}
                className="px-4 py-2 rounded bg-brand-navy text-white text-label-lg font-semibold cursor-pointer"
              >
                Update Role
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Member Modal */}
      {removeTarget && (
        <div className="fixed inset-0 z-50 bg-brand-navy/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-md bg-white border border-light-outline-variant p-6 space-y-4 dashboard-shadow">
            <h3 className="font-headline text-headline-sm text-light-primary">
              Remove {removeTarget.name}?
            </h3>
            <p className="text-body-sm text-light-on-surface-variant">
              This revokes workspace access immediately. Previously authored audit notes remain intact.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  removeMember(removeTarget.id);
                  setRemoveTarget(null);
                }}
                className="px-4 py-2 rounded bg-light-error text-white text-label-lg font-semibold cursor-pointer"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
