"use client";

import { useState } from "react";
import { Plus, Shield, Trash2, UserPlus } from "lucide-react";
import type { MemberRole, WorkspaceMember } from "@/lib/workspace-data";

interface MembersViewProps {
  members: WorkspaceMember[];
  seatLimit: number;
  searchQuery: string;
  onInviteMember: () => void;
  onChangeRole: (memberId: string, role: MemberRole) => void;
  onRemoveMember: (memberId: string) => void;
}

const ROLE_FILTERS: Array<"All" | MemberRole> = ["All", "Owner", "Admin", "Member", "Viewer"];

export function MembersView({
  members,
  seatLimit,
  searchQuery,
  onInviteMember,
  onChangeRole,
  onRemoveMember,
}: MembersViewProps) {
  const [roleFilter, setRoleFilter] = useState<"All" | MemberRole>("All");

  const query = searchQuery.trim().toLowerCase();
  const filtered = members.filter((member) => {
    const matchesRole = roleFilter === "All" || member.role === roleFilter;
    const matchesQuery =
      !query ||
      member.name.toLowerCase().includes(query) ||
      member.email.toLowerCase().includes(query) ||
      member.role.toLowerCase().includes(query);
    return matchesRole && matchesQuery;
  });

  return (
    <div className="section-stack">
      <div className="toolbar-row">
        <div className="filter-pills" role="tablist" aria-label="Filter members by role">
          {ROLE_FILTERS.map((role) => {
            const count =
              role === "All" ? members.length : members.filter((m) => m.role === role).length;
            return (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={roleFilter === role}
                onClick={() => setRoleFilter(role)}
                className={`filter-pill ${roleFilter === role ? "filter-pill-active" : ""}`}
              >
                <span>{role}</span>
                <span className="pill-count">{count}</span>
              </button>
            );
          })}
        </div>

        <button type="button" className="button button-primary" onClick={onInviteMember}>
          <UserPlus size={15} /> Invite member
        </button>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>
              Team directory ({members.length} / {seatLimit} seats used)
            </h2>
            <p>Manage workspace roles and permissions across your organization.</p>
          </div>
          <span className="inline-hint">
            <Shield size={13} /> RBAC enabled
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No team members match this filter.</p>
            <button type="button" className="button button-primary" onClick={onInviteMember}>
              <Plus size={15} /> Invite teammate
            </button>
          </div>
        ) : (
          <div className="directory-list">
            {filtered.map((member) => (
              <div className="directory-row" key={member.id}>
                <div className="directory-user">
                  <span className={`avatar ${member.color}`}>{member.initials}</span>
                  <div className="member-copy">
                    <strong>{member.name}</strong>
                    <small>{member.email}</small>
                  </div>
                </div>

                <span className="joined-cell">Joined {member.joinedAt}</span>

                <div className="directory-actions">
                  <select
                    aria-label={`Role for ${member.name}`}
                    value={member.role}
                    onChange={(e) => onChangeRole(member.id, e.target.value as MemberRole)}
                    className="role-select"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Admin">Admin</option>
                    <option value="Member">Member</option>
                    <option value="Viewer">Viewer</option>
                  </select>

                  <button
                    type="button"
                    disabled={member.role === "Owner"}
                    onClick={() => onRemoveMember(member.id)}
                    className="icon-button danger-icon-btn"
                    title={
                      member.role === "Owner"
                        ? "Workspace owner cannot be removed"
                        : `Remove ${member.name}`
                    }
                    aria-label={`Remove ${member.name}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
