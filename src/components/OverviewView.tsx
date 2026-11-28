"use client";

import type { ReactNode } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  FolderKanban,
  MoreHorizontal,
  Plus,
  Users,
} from "lucide-react";
import {
  PLAN_CATALOG,
  type NavSection,
  type WorkspaceActivity,
  type WorkspaceMember,
  type WorkspaceProject,
  type WorkspaceTenant,
} from "@/lib/workspace-data";

interface OverviewViewProps {
  workspace: WorkspaceTenant;
  searchQuery: string;
  activityFilter: "all" | "project" | "member";
  onCycleActivityFilter: () => void;
  onNavigate: (section: NavSection) => void;
  onEditProject: (project: WorkspaceProject) => void;
  onInviteMember: () => void;
  onOpenActivityModal: () => void;
}

export function OverviewView({
  workspace,
  searchQuery,
  activityFilter,
  onCycleActivityFilter,
  onNavigate,
  onEditProject,
  onInviteMember,
  onOpenActivityModal,
}: OverviewViewProps) {
  const plan = PLAN_CATALOG[workspace.planId];
  const query = searchQuery.trim().toLowerCase();

  const matchingProjects = workspace.projects.filter(
    (p) =>
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
  );

  const matchingMembers = workspace.members.filter(
    (m) =>
      !query ||
      m.name.toLowerCase().includes(query) ||
      m.email.toLowerCase().includes(query)
  );

  const filteredActivities: WorkspaceActivity[] = workspace.activities.filter((act) => {
    const matchesCategory = activityFilter === "all" || act.category === activityFilter;
    const matchesQuery =
      !query ||
      act.actor.toLowerCase().includes(query) ||
      act.target.toLowerCase().includes(query) ||
      act.action.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  const activeProjectsCount = workspace.projects.filter((p) => p.status === "Active").length;
  const taskPercent = Math.min(100, Math.round((workspace.tasksCompleted / plan.taskLimit) * 100));

  return (
    <>
      <section className="stats-grid" aria-label="Workspace overview">
        <button type="button" className="stat-card stat-card-btn" onClick={() => onNavigate("Projects")}>
          <div className="stat-top">
            <span>Total projects</span>
            <span className="stat-icon stat-purple">
              <FolderKanban size={18} />
            </span>
          </div>
          <div className="stat-bottom">
            <strong>{workspace.projects.length}</strong>
            <span className="stat-change up">
              <ArrowUpRight size={14} /> +12.5%
            </span>
          </div>
          <p>Click to view all projects</p>
        </button>

        <button type="button" className="stat-card stat-card-btn" onClick={() => onNavigate("Projects")}>
          <div className="stat-top">
            <span>Active projects</span>
            <span className="stat-icon stat-green">
              <Activity size={18} />
            </span>
          </div>
          <div className="stat-bottom">
            <strong>{activeProjectsCount}</strong>
            <span className="stat-change up">
              <ArrowUpRight size={14} /> +2.4%
            </span>
          </div>
          <p>Currently in progress</p>
        </button>

        <button type="button" className="stat-card stat-card-btn" onClick={() => onNavigate("Members")}>
          <div className="stat-top">
            <span>Team members</span>
            <span className="stat-icon stat-orange">
              <Users size={18} />
            </span>
          </div>
          <div className="stat-bottom">
            <strong>{workspace.members.length}</strong>
            <span className="stat-change up">
              <ArrowUpRight size={14} /> {plan.seatLimit} max
            </span>
          </div>
          <p>Click to manage roles</p>
        </button>

        <button type="button" className="stat-card stat-card-btn" onClick={() => onNavigate("Billing")}>
          <div className="stat-top">
            <span>Tasks completed</span>
            <span className="stat-icon stat-blue">
              <span className="check-icon">✓</span>
            </span>
          </div>
          <div className="stat-bottom">
            <strong>{workspace.tasksCompleted}</strong>
            <span className="stat-change down">
              <ArrowDownRight size={14} /> {taskPercent}% quota
            </span>
          </div>
          <p>Out of {plan.taskLimit} monthly tasks</p>
        </button>
      </section>

      <div className="dashboard-grid">
        <section className="panel projects-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent projects</h2>
              <p>Keep track of your team&apos;s latest work.</p>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate("Projects")}>
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="project-table">
            <div className="table-head">
              <span>PROJECT</span>
              <span>STATUS</span>
              <span>PROGRESS</span>
              <span>LAST UPDATED</span>
              <span />
            </div>
            {matchingProjects.slice(0, 4).map((project) => (
              <div className="project-row" key={project.id}>
                <button
                  type="button"
                  onClick={() => onEditProject(project)}
                  className="project-name-cell project-link-btn"
                >
                  <span className={`project-avatar avatar-${project.color}`}>
                    {project.initials}
                  </span>
                  <span>
                    <strong>{project.name}</strong>
                    <small>{project.description}</small>
                  </span>
                </button>
                <span>
                  <span
                    className={`status-pill status-${project.status.toLowerCase().replace(" ", "-")}`}
                  >
                    <i />
                    {project.status}
                  </span>
                </span>
                <span className="progress-cell">
                  <span className="progress-track">
                    <i style={{ width: `${project.progress}%` }} />
                  </span>
                  <small>{project.progress}%</small>
                </span>
                <span className="updated-cell">{project.updated}</span>
                <button
                  type="button"
                  className="row-more"
                  aria-label={`Edit ${project.name}`}
                  onClick={() => onEditProject(project)}
                >
                  <MoreHorizontal size={18} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mobile-view-all"
            onClick={() => onNavigate("Projects")}
          >
            View all projects <ArrowUpRight size={14} />
          </button>
        </section>

        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Team activity</h2>
              <p>
                Filter: <strong className="capitalize-inline">{activityFilter}</strong> events
              </p>
            </div>
            <button
              type="button"
              className="icon-button panel-more"
              aria-label="Cycle activity filter"
              title="Click to cycle activity filter"
              onClick={onCycleActivityFilter}
            >
              <MoreHorizontal size={19} />
            </button>
          </div>
          <div className="activity-list">
            {filteredActivities.slice(0, 4).map((item, idx, list) => (
              <ActivityRow
                key={item.id}
                {...item}
                last={idx === list.length - 1}
              />
            ))}
          </div>
          <button type="button" className="activity-footer" onClick={onOpenActivityModal}>
            View all activity <ArrowUpRight size={14} />
          </button>
        </section>

        <section className="panel members-panel">
          <div className="panel-heading">
            <div>
              <h2>Team members</h2>
              <p>People with access to {workspace.name}.</p>
            </div>
            <button type="button" className="text-button" onClick={() => onNavigate("Members")}>
              View all <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="member-list">
            {matchingMembers.slice(0, 3).map((member) => (
              <MemberRow key={member.id} member={member} />
            ))}
          </div>
          <button type="button" className="invite-button" onClick={onInviteMember}>
            <Plus size={15} /> Invite a team member
          </button>
        </section>

        <section className="plan-card">
          <div className="plan-top">
            <span className="plan-icon">
              <CreditCard size={17} />
            </span>
            <span className="plan-label">WORKSPACE QUOTA</span>
            <span className="plan-badge">{plan.name.toUpperCase()}</span>
          </div>
          <h2>{plan.name} plan</h2>
          <p>{plan.tagline}</p>
          <div className="plan-meter-label">
            <span>Monthly tasks</span>
            <span>
              {workspace.tasksCompleted} <i>/ {plan.taskLimit}</i>
            </span>
          </div>
          <div className="plan-meter">
            <span style={{ width: `${taskPercent}%` }} />
          </div>
          <button
            type="button"
            className="plan-upgrade"
            onClick={() => onNavigate("Billing")}
          >
            Manage billing &amp; plans <ArrowUpRight size={15} />
          </button>
        </section>
      </div>
    </>
  );
}

function ActivityRow({
  initials,
  color,
  actor,
  action,
  target,
  time,
  last = false,
}: WorkspaceActivity & { last?: boolean }) {
  return (
    <div className="activity-item">
      <div className="activity-avatar-wrap">
        <span className={`avatar ${color}`}>{initials}</span>
        {!last && <i className="activity-line" />}
      </div>
      <div className="activity-copy">
        <p>
          <strong>{actor}</strong> {action} <b>{target}</b>
        </p>
        <span>{time}</span>
      </div>
    </div>
  );
}

function MemberRow({ member }: { member: WorkspaceMember }): ReactNode {
  return (
    <div className="member-row">
      <span className={`avatar ${member.color}`}>{member.initials}</span>
      <span className="member-copy">
        <strong>{member.name}</strong>
        <small>{member.email}</small>
      </span>
      <span className="role-pill">{member.role}</span>
    </div>
  );
}
