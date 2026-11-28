"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Command,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Users,
  X,
} from "lucide-react";
import { BillingView } from "@/components/BillingView";
import { MembersView } from "@/components/MembersView";
import { OverviewView } from "@/components/OverviewView";
import { ProjectsView } from "@/components/ProjectsView";
import { SettingsView } from "@/components/SettingsView";
import {
  INITIAL_NOTIFICATIONS,
  INITIAL_WORKSPACES,
  PLAN_CATALOG,
  type MemberRole,
  type NavSection,
  type NotificationItem,
  type PlanId,
  type ProjectColor,
  type ProjectStatus,
  type WorkspaceActivity,
  type WorkspaceInvoice,
  type WorkspaceMember,
  type WorkspaceProject,
  type WorkspaceTenant,
} from "@/lib/workspace-data";

const NAV_ITEMS: Array<{ name: NavSection; icon: typeof LayoutDashboard }> = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Projects", icon: FolderKanban },
  { name: "Members", icon: Users },
  { name: "Billing", icon: CreditCard },
  { name: "Settings", icon: Settings },
];

const PROJECT_COLORS: ProjectColor[] = ["lavender", "mint", "peach", "blue"];
const AVATAR_COLORS: Array<WorkspaceMember["color"]> = [
  "avatar-purple",
  "avatar-peach",
  "avatar-blue",
  "avatar-mint",
];

type ModalKind =
  | null
  | { type: "create-project" }
  | { type: "edit-project"; project: WorkspaceProject }
  | { type: "invite-member" }
  | { type: "create-workspace" }
  | { type: "payment-method" }
  | { type: "activity-log" }
  | { type: "command-palette" }
  | { type: "info"; title: string; body: string };

export default function Home() {
  const [workspaces, setWorkspaces] = useState<WorkspaceTenant[]>(INITIAL_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(INITIAL_WORKSPACES[0].id);
  const [activePage, setActivePage] = useState<NavSection>("Overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [activityFilter, setActivityFilter] = useState<"all" | "project" | "member">("all");
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [popover, setPopover] = useState<null | "workspace" | "notifications" | "profile">(null);
  const [modal, setModal] = useState<ModalKind>(null);
  const [notice, setNotice] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeWorkspace =
    workspaces.find((ws) => ws.id === activeWorkspaceId) ?? workspaces[0];
  const activePlan = PLAN_CATALOG[activeWorkspace.planId];
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    function handleHashSync() {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      const matched = NAV_ITEMS.find((item) => item.name.toLowerCase() === hash);
      if (matched) {
        setActivePage(matched.name);
      }
    }
    handleHashSync();
    window.addEventListener("hashchange", handleHashSync);
    return () => window.removeEventListener("hashchange", handleHashSync);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPopover(null);
        setModal({ type: "command-palette" });
      } else if (event.key === "Escape") {
        setPopover(null);
        setModal(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function navigateTo(section: NavSection) {
    setActivePage(section);
    setMobileNavOpen(false);
    setPopover(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${section.toLowerCase()}`);
    }
  }

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3400);
  }

  function mutateWorkspace(
    updater: (ws: WorkspaceTenant) => WorkspaceTenant,
    activity?: Omit<WorkspaceActivity, "id" | "time">
  ) {
    setWorkspaces((current) =>
      current.map((ws) => {
        if (ws.id !== activeWorkspace.id) return ws;
        const next = updater(ws);
        if (!activity) return next;
        const entry: WorkspaceActivity = {
          ...activity,
          id: `act-${Date.now()}`,
          time: "Just now",
        };
        return { ...next, activities: [entry, ...next.activities] };
      })
    );
  }

  function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const status = (String(formData.get("status") ?? "Active") as ProjectStatus) || "Active";
    if (!name) return;

    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || name.slice(0, 2).toUpperCase();

    const newProject: WorkspaceProject = {
      id: `proj-${Date.now()}`,
      name,
      description: description || "New workspace initiative",
      status,
      progress: status === "Active" ? 15 : 0,
      color: PROJECT_COLORS[activeWorkspace.projects.length % PROJECT_COLORS.length],
      initials,
      updated: "Just now",
      owner: "Naveed Hakeem",
    };

    mutateWorkspace(
      (ws) => ({ ...ws, projects: [newProject, ...ws.projects] }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: "created project",
        target: name,
        category: "project",
      }
    );

    setModal(null);
    navigateTo("Projects");
    showNotice(`Project "${name}" created in ${activeWorkspace.name}.`);
  }

  function handleSaveProjectEdit(event: FormEvent<HTMLFormElement>, projectId: string) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const status = String(formData.get("status") ?? "Active") as ProjectStatus;
    const progress = Number(formData.get("progress") ?? 0);
    if (!name) return;

    mutateWorkspace(
      (ws) => ({
        ...ws,
        projects: ws.projects.map((p) =>
          p.id === projectId
            ? { ...p, name, description, status, progress, updated: "Just now" }
            : p
        ),
      }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: "updated",
        target: name,
        category: "project",
      }
    );

    setModal(null);
    showNotice(`Updated "${name}".`);
  }

  function handleChangeProjectStatus(projectId: string, status: ProjectStatus) {
    const target = activeWorkspace.projects.find((p) => p.id === projectId);
    if (!target) return;
    mutateWorkspace(
      (ws) => ({
        ...ws,
        projects: ws.projects.map((p) =>
          p.id === projectId ? { ...p, status, updated: "Just now" } : p
        ),
      }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: `marked ${status.toLowerCase()} on`,
        target: target.name,
        category: "project",
      }
    );
    showNotice(`${target.name} marked as ${status}.`);
  }

  function handleDeleteProject(projectId: string) {
    const target = activeWorkspace.projects.find((p) => p.id === projectId);
    if (!target) return;
    mutateWorkspace(
      (ws) => ({
        ...ws,
        projects: ws.projects.filter((p) => p.id !== projectId),
      }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: "deleted project",
        target: target.name,
        category: "project",
      }
    );
    setModal(null);
    showNotice(`Removed "${target.name}".`);
  }

  function handleInviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nameInput = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const role = (String(formData.get("role") ?? "Member") as MemberRole) || "Member";
    if (!email) return;

    if (activeWorkspace.members.some((m) => m.email.toLowerCase() === email)) {
      showNotice(`${email} is already a member of ${activeWorkspace.name}.`);
      return;
    }

    const displayName =
      nameInput ||
      email
        .split("@")[0]
        .split(/[._-]/)
        .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        .join(" ");

    const initials = displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? "")
      .join("") || "TM";

    const newMember: WorkspaceMember = {
      id: `mem-${Date.now()}`,
      name: displayName,
      email,
      role,
      initials,
      color: AVATAR_COLORS[activeWorkspace.members.length % AVATAR_COLORS.length],
      joinedAt: "Just now",
    };

    mutateWorkspace(
      (ws) => ({ ...ws, members: [...ws.members, newMember] }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: `invited (${role})`,
        target: displayName,
        category: "member",
      }
    );

    setModal(null);
    navigateTo("Members");
    showNotice(`${displayName} joined ${activeWorkspace.name} as ${role}.`);
  }

  function handleChangeMemberRole(memberId: string, role: MemberRole) {
    const member = activeWorkspace.members.find((m) => m.id === memberId);
    if (!member) return;
    mutateWorkspace(
      (ws) => ({
        ...ws,
        members: ws.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
      }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: `changed role to ${role} for`,
        target: member.name,
        category: "member",
      }
    );
    showNotice(`${member.name} is now ${role}.`);
  }

  function handleRemoveMember(memberId: string) {
    const member = activeWorkspace.members.find((m) => m.id === memberId);
    if (!member || member.role === "Owner") return;
    mutateWorkspace(
      (ws) => ({
        ...ws,
        members: ws.members.filter((m) => m.id !== memberId),
      }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: "removed",
        target: member.name,
        category: "member",
      }
    );
    showNotice(`Removed ${member.name} from ${activeWorkspace.name}.`);
  }

  function handleSelectPlan(planId: PlanId) {
    const plan = PLAN_CATALOG[planId];
    mutateWorkspace(
      (ws) => ({
        ...ws,
        planId,
        monthlyTaskLimit: plan.taskLimit,
      }),
      {
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: "switched subscription to",
        target: `${plan.name} plan`,
        category: "billing",
      }
    );
    showNotice(`Switched ${activeWorkspace.name} to ${plan.name} plan.`);
  }

  function handleCreateWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    if (!name) return;

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const newTenant: WorkspaceTenant = {
      id: `ws-${Date.now()}`,
      name,
      slug: slug || `tenant-${Date.now().toString(36)}`,
      description: description || "Multi-tenant SaaS workspace",
      planId: "starter",
      billingCycle: "monthly",
      tasksCompleted: 0,
      monthlyTaskLimit: PLAN_CATALOG.starter.taskLimit,
      require2FA: false,
      auditEmailAlerts: true,
      weeklyDigest: false,
      projects: [],
      members: [
        {
          id: `mem-owner-${Date.now()}`,
          name: "Naveed Hakeem",
          email: "naveed@orbit.dev",
          role: "Owner",
          initials: "NH",
          color: "avatar-purple",
          joinedAt: "Just now",
        },
      ],
      activities: [
        {
          id: `act-init-${Date.now()}`,
          initials: "NH",
          color: "avatar-purple",
          actor: "You",
          action: "created workspace",
          target: name,
          time: "Just now",
          category: "settings",
        },
      ],
      apiKeys: [],
      invoices: [],
    };

    setWorkspaces((prev) => [...prev, newTenant]);
    setActiveWorkspaceId(newTenant.id);
    setModal(null);
    navigateTo("Overview");
    showNotice(`Workspace "${name}" provisioned.`);
  }

  function handleExportReport() {
    const rows = [
      ["Workspace", "Project", "Owner", "Status", "Progress", "Updated"],
      ...activeWorkspace.projects.map((p) => [
        activeWorkspace.name,
        p.name,
        p.owner,
        p.status,
        `${p.progress}%`,
        p.updated,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeWorkspace.slug}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showNotice(`Exported ${activeWorkspace.slug}-report.csv`);
  }

  function handleDownloadInvoice(invoice: WorkspaceInvoice) {
    const content = `Orbit Invoice Receipt\nInvoice: ${invoice.id}\nWorkspace: ${activeWorkspace.name}\nDate: ${invoice.date}\nPlan: ${invoice.plan}\nAmount: ${invoice.amount}\nStatus: ${invoice.status}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${invoice.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showNotice(`Downloaded receipt ${invoice.id}.`);
  }

  const pageMeta: Record<NavSection, { eyebrow: string; title: string; subtitle: string }> = {
    Overview: {
      eyebrow: `${activeWorkspace.name.toUpperCase()} AT A GLANCE`,
      title: "Good afternoon, Naveed",
      subtitle: "Everything happening across your workspace projects, team, and quotas.",
    },
    Projects: {
      eyebrow: `${activeWorkspace.name.toUpperCase()} · PROJECTS`,
      title: "Projects",
      subtitle: "Filter, create, update progress, and manage deliverables for this tenant.",
    },
    Members: {
      eyebrow: `${activeWorkspace.name.toUpperCase()} · MEMBERS`,
      title: "Team Members",
      subtitle: "Invite collaborators and control role-based workspace access.",
    },
    Billing: {
      eyebrow: `${activeWorkspace.name.toUpperCase()} · BILLING`,
      title: "Billing & Plans",
      subtitle: "Review quota consumption, switch subscription tiers, and download invoices.",
    },
    Settings: {
      eyebrow: `${activeWorkspace.name.toUpperCase()} · SETTINGS`,
      title: "Workspace Settings",
      subtitle: "Manage tenant configuration, security policies, workspaces, and API keys.",
    },
  };

  const taskPercent = Math.min(
    100,
    Math.round((activeWorkspace.tasksCompleted / activePlan.taskLimit) * 100)
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <button
            type="button"
            className="brand-button"
            onClick={() => navigateTo("Overview")}
          >
            <div className="brand-mark">
              <Command size={17} strokeWidth={2.5} />
            </div>
            <span className="brand-name">
              orbit<span className="brand-period">.</span>
            </span>
          </button>
          <button
            type="button"
            className="icon-button mobile-close"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div className="nav-label nav-label-first">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => navigateTo(name)}
              className={`nav-item ${activePage === name ? "nav-item-active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{name}</span>
              {name === "Projects" && (
                <span className="nav-count">{activeWorkspace.projects.length}</span>
              )}
              {name === "Members" && (
                <span className="nav-count">{activeWorkspace.members.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="nav-label project-label">
          YOUR PROJECTS{" "}
          <button
            type="button"
            onClick={() => setModal({ type: "create-project" })}
            aria-label="Add project"
            title="New project"
          >
            <Plus size={15} />
          </button>
        </div>
        <nav className="project-nav" aria-label="Projects">
          {activeWorkspace.projects.slice(0, 4).map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                navigateTo("Projects");
                setModal({ type: "edit-project", project });
              }}
              className="project-nav-item"
            >
              <span className={`project-dot dot-${project.color}`} />
              <span className="truncate">{project.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="usage-card">
            <div className="usage-title">
              <span>Workspace usage</span>
              <span className="usage-percent">{taskPercent}%</span>
            </div>
            <div className="usage-track">
              <span style={{ width: `${taskPercent}%` }} />
            </div>
            <p>
              {activeWorkspace.tasksCompleted} of {activePlan.taskLimit} monthly tasks used
            </p>
            <button type="button" onClick={() => navigateTo("Billing")}>
              Manage billing <ArrowUpRight size={13} />
            </button>
          </div>
          <button
            type="button"
            className="nav-item support-item"
            onClick={() =>
              setModal({
                type: "info",
                title: "Help & Support",
                body: "Press ⌘K / Ctrl+K at any time to open the quick navigation palette. Switch workspaces from the top bar or Settings, and export CSV reports from the page header.",
              })
            }
          >
            <LifeBuoy size={18} strokeWidth={1.8} />
            <span>Help &amp; support</span>
          </button>
          <button
            type="button"
            className="profile-row profile-row-btn"
            onClick={() => setPopover(popover === "profile" ? null : "profile")}
          >
            <span className="avatar avatar-purple">NH</span>
            <span className="profile-copy">
              <strong>Naveed Hakeem</strong>
              <small>{activeWorkspace.name}</small>
            </span>
            <MoreHorizontal size={19} className="muted-icon" />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-button mobile-menu"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumbs">
              <div className="popover-anchor">
                <button
                  type="button"
                  className="breadcrumb-ws-btn"
                  onClick={() => setPopover(popover === "workspace" ? null : "workspace")}
                >
                  <span>{activeWorkspace.name}</span>
                  <ChevronDown size={13} />
                </button>
                {popover === "workspace" && (
                  <div className="popover-menu" role="menu">
                    <div className="popover-title">Switch workspace</div>
                    {workspaces.map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        className="popover-item"
                        onClick={() => {
                          setActiveWorkspaceId(ws.id);
                          setPopover(null);
                          showNotice(`Switched to ${ws.name}.`);
                        }}
                      >
                        <Building2 size={14} />
                        <span className="flex-1 text-left">{ws.name}</span>
                        {ws.id === activeWorkspace.id && <Check size={14} />}
                      </button>
                    ))}
                    <div className="popover-divider" />
                    <button
                      type="button"
                      className="popover-item popover-accent"
                      onClick={() => {
                        setPopover(null);
                        setModal({ type: "create-workspace" });
                      }}
                    >
                      <Plus size={14} />
                      <span>New workspace</span>
                    </button>
                  </div>
                )}
              </div>
              <ChevronRight size={15} />
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} />
              <input
                ref={searchInputRef}
                aria-label="Search workspace"
                placeholder="Search projects, members..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                >
                  <X size={12} />
                </button>
              ) : (
                <button
                  type="button"
                  className="kbd-btn"
                  onClick={() => setModal({ type: "command-palette" })}
                  title="Open command palette"
                >
                  ⌘ K
                </button>
              )}
            </label>

            <button
              type="button"
              className="icon-button help-button"
              aria-label="Help"
              onClick={() =>
                setModal({
                  type: "info",
                  title: "Quick Navigation & Tips",
                  body: "Use Overview for a full summary, or select Projects, Members, Billing, and Settings from the sidebar for focused management. Press ⌘K to jump anywhere.",
                })
              }
            >
              <CircleHelp size={18} />
            </button>

            <div className="popover-anchor">
              <button
                type="button"
                className="icon-button notification-button"
                aria-label="Notifications"
                onClick={() =>
                  setPopover(popover === "notifications" ? null : "notifications")
                }
              >
                <Bell size={18} />
                {unreadCount > 0 && <i />}
              </button>
              {popover === "notifications" && (
                <div className="popover-menu popover-menu-wide" role="menu">
                  <div className="popover-header-row">
                    <span className="popover-title">Notifications ({unreadCount} unread)</span>
                    <button
                      type="button"
                      className="text-button"
                      onClick={() =>
                        setNotifications((items) => items.map((n) => ({ ...n, unread: false })))
                      }
                    >
                      Mark all read
                    </button>
                  </div>
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`notif-item ${item.unread ? "notif-item-unread" : ""}`}
                      onClick={() => {
                        setNotifications((items) =>
                          items.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
                        );
                        setPopover(null);
                      }}
                    >
                      <strong>{item.title}</strong>
                      <small>{item.detail}</small>
                      <span>{item.time}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="popover-anchor">
              <button
                type="button"
                className="avatar avatar-purple top-avatar avatar-btn"
                aria-label="Account menu"
                onClick={() => setPopover(popover === "profile" ? null : "profile")}
              >
                NH
              </button>
              {popover === "profile" && (
                <div className="popover-menu" role="menu">
                  <div className="popover-title">Naveed Hakeem · Owner</div>
                  <button
                    type="button"
                    className="popover-item"
                    onClick={() => navigateTo("Members")}
                  >
                    <Users size={14} /> <span>Manage team</span>
                  </button>
                  <button
                    type="button"
                    className="popover-item"
                    onClick={() => navigateTo("Billing")}
                  >
                    <CreditCard size={14} /> <span>Billing ({activePlan.name})</span>
                  </button>
                  <button
                    type="button"
                    className="popover-item"
                    onClick={() => navigateTo("Settings")}
                  >
                    <Settings size={14} /> <span>Workspace settings</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">{pageMeta[activePage].eyebrow}</p>
              <h1>{pageMeta[activePage].title}</h1>
              <p className="page-subtitle">{pageMeta[activePage].subtitle}</p>
            </div>
            <div className="heading-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={handleExportReport}
              >
                <Activity size={16} /> Export report
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() =>
                  activePage === "Members"
                    ? setModal({ type: "invite-member" })
                    : setModal({ type: "create-project" })
                }
              >
                <Plus size={17} /> {activePage === "Members" ? "Invite member" : "New project"}
              </button>
            </div>
          </div>

          {activePage === "Overview" && (
            <OverviewView
              workspace={activeWorkspace}
              searchQuery={searchQuery}
              activityFilter={activityFilter}
              onCycleActivityFilter={() =>
                setActivityFilter((cur) =>
                  cur === "all" ? "project" : cur === "project" ? "member" : "all"
                )
              }
              onNavigate={navigateTo}
              onEditProject={(project) => setModal({ type: "edit-project", project })}
              onInviteMember={() => setModal({ type: "invite-member" })}
              onOpenActivityModal={() => setModal({ type: "activity-log" })}
            />
          )}

          {activePage === "Projects" && (
            <ProjectsView
              projects={activeWorkspace.projects}
              searchQuery={searchQuery}
              onCreateProject={() => setModal({ type: "create-project" })}
              onEditProject={(project) => setModal({ type: "edit-project", project })}
              onChangeStatus={handleChangeProjectStatus}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activePage === "Members" && (
            <MembersView
              members={activeWorkspace.members}
              seatLimit={activePlan.seatLimit}
              searchQuery={searchQuery}
              onInviteMember={() => setModal({ type: "invite-member" })}
              onChangeRole={handleChangeMemberRole}
              onRemoveMember={handleRemoveMember}
            />
          )}

          {activePage === "Billing" && (
            <BillingView
              currentPlanId={activeWorkspace.planId}
              billingCycle={activeWorkspace.billingCycle}
              tasksCompleted={activeWorkspace.tasksCompleted}
              memberCount={activeWorkspace.members.length}
              projectCount={activeWorkspace.projects.length}
              invoices={activeWorkspace.invoices}
              onChangeCycle={(billingCycle) => {
                mutateWorkspace((ws) => ({ ...ws, billingCycle }));
                showNotice(`Switched billing view to ${billingCycle}.`);
              }}
              onSelectPlan={handleSelectPlan}
              onDownloadInvoice={handleDownloadInvoice}
              onOpenPaymentModal={() => setModal({ type: "payment-method" })}
            />
          )}

          {activePage === "Settings" && (
            <SettingsView
              key={activeWorkspace.id}
              workspace={activeWorkspace}
              allWorkspaces={workspaces}
              onUpdateWorkspace={({ name, slug, description }) => {
                mutateWorkspace(
                  (ws) => ({ ...ws, name, slug, description }),
                  {
                    initials: "NH",
                    color: "avatar-purple",
                    actor: "You",
                    action: "updated settings for",
                    target: name,
                    category: "settings",
                  }
                );
                showNotice(`Saved changes for ${name}.`);
              }}
              onTogglePreference={(field) => {
                mutateWorkspace((ws) => ({ ...ws, [field]: !ws[field] }));
                showNotice("Security preference updated.");
              }}
              onSwitchWorkspace={(workspaceId) => {
                const target = workspaces.find((w) => w.id === workspaceId);
                setActiveWorkspaceId(workspaceId);
                if (target) showNotice(`Switched to ${target.name}.`);
              }}
              onCreateWorkspace={() => setModal({ type: "create-workspace" })}
              onCreateApiKey={(name) => {
                const prefix = `orb_live_${Math.random().toString(16).slice(2, 6)}`;
                mutateWorkspace(
                  (ws) => ({
                    ...ws,
                    apiKeys: [
                      {
                        id: `key-${Date.now()}`,
                        name,
                        prefix,
                        createdAt: "Just now",
                        lastUsed: "Never",
                      },
                      ...ws.apiKeys,
                    ],
                  }),
                  {
                    initials: "NH",
                    color: "avatar-purple",
                    actor: "You",
                    action: "generated API key",
                    target: name,
                    category: "settings",
                  }
                );
                showNotice(`Created API key "${name}" (${prefix}...).`);
              }}
              onCopyApiKey={(prefix) => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  void navigator.clipboard.writeText(`${prefix}_sample_token`);
                }
                showNotice(`Copied token prefix ${prefix}...`);
              }}
              onRevokeApiKey={(keyId) => {
                const key = activeWorkspace.apiKeys.find((k) => k.id === keyId);
                mutateWorkspace((ws) => ({
                  ...ws,
                  apiKeys: ws.apiKeys.filter((k) => k.id !== keyId),
                }));
                showNotice(`Revoked API key "${key?.name ?? "token"}".`);
              }}
            />
          )}

          <footer className="page-footer">
            <span>Orbit multi-tenant workspace · {activeWorkspace.name}</span>
            <div>
              <button
                type="button"
                onClick={() =>
                  setModal({
                    type: "info",
                    title: "Documentation",
                    body: "This workspace uses Next.js App Router, Prisma multi-tenant schema isolation (Organization, Membership, Project, Subscription, Activity), and Stripe billing helpers in src/lib/stripe.ts.",
                  })
                }
              >
                Documentation
              </button>
              <button
                type="button"
                onClick={() =>
                  setModal({
                    type: "info",
                    title: "Contact Support",
                    body: "Reach workspace engineering support at support@orbit.dev or manage your team directly inside the Members & Settings sections.",
                  })
                }
              >
                Contact support
              </button>
              <button
                type="button"
                onClick={() =>
                  setModal({
                    type: "info",
                    title: "Privacy & Tenant Isolation",
                    body: "Every tenant workspace enforces strict organizationId scoping via requireWorkspaceRole() and isolated member roles.",
                  })
                }
              >
                Privacy
              </button>
            </div>
          </footer>
        </div>
      </main>

      {mobileNavOpen && (
        <button
          type="button"
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification">
            <X size={15} />
          </button>
        </div>
      )}

      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}
        >
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button
              type="button"
              className="modal-close"
              onClick={() => setModal(null)}
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>

            {modal.type === "create-project" && (
              <>
                <div className="modal-icon">
                  <FolderKanban size={19} />
                </div>
                <h2 id="modal-title">Create a project</h2>
                <p className="modal-description">
                  Add a new project inside {activeWorkspace.name}.
                </p>
                <form onSubmit={handleCreateProject}>
                  <label htmlFor="project-name">Project name</label>
                  <input
                    id="project-name"
                    name="name"
                    placeholder="e.g. Tenant Billing v2"
                    required
                    autoFocus
                    maxLength={70}
                  />
                  <label htmlFor="project-description">
                    Description <span>Optional</span>
                  </label>
                  <input
                    id="project-description"
                    name="description"
                    placeholder="What are you working on?"
                    maxLength={120}
                  />
                  <label htmlFor="project-status">Initial status</label>
                  <select id="project-status" name="status" defaultValue="Active">
                    <option value="Active">Active</option>
                    <option value="In review">In review</option>
                    <option value="Paused">Paused</option>
                  </select>
                  <div className="modal-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => setModal(null)}
                    >
                      Cancel
                    </button>
                    <button className="button button-primary" type="submit">
                      <Plus size={16} /> Create project
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.type === "edit-project" && (
              <>
                <div className="modal-icon">
                  <FolderKanban size={19} />
                </div>
                <h2 id="modal-title">Edit project</h2>
                <p className="modal-description">
                  Update details, status, or progress for {modal.project.name}.
                </p>
                <form onSubmit={(e) => handleSaveProjectEdit(e, modal.project.id)}>
                  <label htmlFor="edit-proj-name">Project name</label>
                  <input
                    id="edit-proj-name"
                    name="name"
                    defaultValue={modal.project.name}
                    required
                    maxLength={70}
                  />
                  <label htmlFor="edit-proj-desc">Description</label>
                  <input
                    id="edit-proj-desc"
                    name="description"
                    defaultValue={modal.project.description}
                    maxLength={120}
                  />
                  <label htmlFor="edit-proj-status">Status</label>
                  <select
                    id="edit-proj-status"
                    name="status"
                    defaultValue={modal.project.status}
                  >
                    <option value="Active">Active</option>
                    <option value="In review">In review</option>
                    <option value="Paused">Paused</option>
                  </select>
                  <label htmlFor="edit-proj-progress">Progress (%)</label>
                  <input
                    id="edit-proj-progress"
                    name="progress"
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={modal.project.progress}
                  />
                  <div className="modal-actions modal-actions-split">
                    <button
                      type="button"
                      className="button button-danger"
                      onClick={() => handleDeleteProject(modal.project.id)}
                    >
                      Delete
                    </button>
                    <div className="modal-actions-right">
                      <button
                        className="button button-secondary"
                        type="button"
                        onClick={() => setModal(null)}
                      >
                        Cancel
                      </button>
                      <button className="button button-primary" type="submit">
                        Save changes
                      </button>
                    </div>
                  </div>
                </form>
              </>
            )}

            {modal.type === "invite-member" && (
              <>
                <div className="modal-icon">
                  <Users size={19} />
                </div>
                <h2 id="modal-title">Invite a teammate</h2>
                <p className="modal-description">
                  Add a collaborator to {activeWorkspace.name}.
                </p>
                <form onSubmit={handleInviteMember}>
                  <label htmlFor="invite-name">
                    Full name <span>Optional</span>
                  </label>
                  <input
                    id="invite-name"
                    name="name"
                    placeholder="e.g. Jordan Lee"
                    autoFocus
                  />
                  <label htmlFor="invite-email">Email address</label>
                  <input
                    id="invite-email"
                    name="email"
                    type="email"
                    placeholder="teammate@company.com"
                    required
                  />
                  <label htmlFor="invite-role">Workspace role</label>
                  <select id="invite-role" name="role" defaultValue="Member">
                    <option value="Admin">Admin</option>
                    <option value="Member">Member</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                  <div className="modal-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => setModal(null)}
                    >
                      Cancel
                    </button>
                    <button className="button button-primary" type="submit">
                      <Plus size={16} /> Add member
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.type === "create-workspace" && (
              <>
                <div className="modal-icon">
                  <Building2 size={19} />
                </div>
                <h2 id="modal-title">Create new workspace</h2>
                <p className="modal-description">
                  Provision a separate multi-tenant workspace with isolated projects and members.
                </p>
                <form onSubmit={handleCreateWorkspace}>
                  <label htmlFor="new-ws-name">Workspace name</label>
                  <input
                    id="new-ws-name"
                    name="name"
                    placeholder="e.g. Horizon Cloud"
                    required
                    autoFocus
                  />
                  <label htmlFor="new-ws-desc">
                    Description <span>Optional</span>
                  </label>
                  <input
                    id="new-ws-desc"
                    name="description"
                    placeholder="Production SaaS environment"
                  />
                  <div className="modal-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => setModal(null)}
                    >
                      Cancel
                    </button>
                    <button className="button button-primary" type="submit">
                      <Plus size={16} /> Create workspace
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.type === "payment-method" && (
              <>
                <div className="modal-icon">
                  <CreditCard size={19} />
                </div>
                <h2 id="modal-title">Payment method</h2>
                <p className="modal-description">
                  Update the default Stripe card for {activeWorkspace.name}.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setModal(null);
                    showNotice("Payment method saved for Stripe billing.");
                  }}
                >
                  <label htmlFor="card-holder">Cardholder name</label>
                  <input id="card-holder" defaultValue="Naveed Hakeem" required />
                  <label htmlFor="card-last4">Card ending (demo)</label>
                  <input id="card-last4" defaultValue="•••• •••• •••• 4242" required />
                  <div className="modal-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => setModal(null)}
                    >
                      Cancel
                    </button>
                    <button className="button button-primary" type="submit">
                      Update card
                    </button>
                  </div>
                </form>
              </>
            )}

            {modal.type === "activity-log" && (
              <>
                <div className="modal-icon">
                  <Activity size={19} />
                </div>
                <h2 id="modal-title">Full activity log</h2>
                <p className="modal-description">
                  Recent events inside {activeWorkspace.name}.
                </p>
                <div className="modal-scroll-list">
                  {activeWorkspace.activities.map((item) => (
                    <div key={item.id} className="modal-activity-row">
                      <span className={`avatar ${item.color}`}>{item.initials}</span>
                      <div>
                        <p>
                          <strong>{item.actor}</strong> {item.action} <b>{item.target}</b>
                        </p>
                        <small>{item.time}</small>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="modal-actions">
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={() => setModal(null)}
                  >
                    Close
                  </button>
                </div>
              </>
            )}

            {modal.type === "command-palette" && (
              <>
                <div className="modal-icon">
                  <Command size={19} />
                </div>
                <h2 id="modal-title">Quick navigation</h2>
                <p className="modal-description">Jump to any section or run a workspace action.</p>
                <div className="command-list">
                  {NAV_ITEMS.map(({ name, icon: Icon }) => (
                    <button
                      key={name}
                      type="button"
                      className="command-item"
                      onClick={() => {
                        setModal(null);
                        navigateTo(name);
                      }}
                    >
                      <Icon size={15} />
                      <span>Go to {name}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="command-item"
                    onClick={() => setModal({ type: "create-project" })}
                  >
                    <Plus size={15} />
                    <span>Create new project</span>
                  </button>
                  <button
                    type="button"
                    className="command-item"
                    onClick={() => setModal({ type: "invite-member" })}
                  >
                    <Users size={15} />
                    <span>Invite team member</span>
                  </button>
                </div>
              </>
            )}

            {modal.type === "info" && (
              <>
                <div className="modal-icon">
                  <CircleHelp size={19} />
                </div>
                <h2 id="modal-title">{modal.title}</h2>
                <p className="modal-description">{modal.body}</p>
                <div className="modal-actions">
                  <button
                    className="button button-primary"
                    type="button"
                    onClick={() => setModal(null)}
                  >
                    Got it
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
