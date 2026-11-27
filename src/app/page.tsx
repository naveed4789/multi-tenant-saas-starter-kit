"use client";

import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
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

type Project = {
  name: string;
  description: string;
  status: "Active" | "In review" | "Paused";
  progress: number;
  color: string;
  initials: string;
  updated: string;
};

const initialProjects: Project[] = [
  { name: "Website redesign", description: "Marketing website · Q3 launch", status: "Active", progress: 72, color: "lavender", initials: "WR", updated: "2 hours ago" },
  { name: "Mobile app", description: "iOS & Android · Product", status: "In review", progress: 48, color: "mint", initials: "MA", updated: "Yesterday" },
  { name: "Customer portal", description: "Self-serve dashboard · Growth", status: "Active", progress: 86, color: "peach", initials: "CP", updated: "Yesterday" },
  { name: "API documentation", description: "Developer experience · Platform", status: "Paused", progress: 31, color: "blue", initials: "AD", updated: "3 days ago" },
];

const navItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Projects", icon: FolderKanban },
  { name: "Members", icon: Users },
  { name: "Billing", icon: CreditCard },
  { name: "Settings", icon: Settings },
];

const team = [
  { name: "Naveed Hakeem", email: "naveed@acme.studio", role: "Owner", initials: "NH", color: "avatar-purple" },
  { name: "Amara Johnson", email: "amara@acme.studio", role: "Admin", initials: "AJ", color: "avatar-peach" },
  { name: "Ethan Chen", email: "ethan@acme.studio", role: "Member", initials: "EC", color: "avatar-blue" },
  { name: "Sofia Patel", email: "sofia@acme.studio", role: "Member", initials: "SP", color: "avatar-mint" },
];

export default function Home() {
  const [activePage, setActivePage] = useState("Overview");
  const [projects, setProjects] = useState(initialProjects);
  const [modal, setModal] = useState<"project" | "invite" | null>(null);
  const [notice, setNotice] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3200);
  }

  function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    if (!name) return;
    setProjects((current) => [
      { name, description: description || "New workspace project", status: "Active", progress: 0, color: "lavender", initials: name.slice(0, 2).toUpperCase(), updated: "Just now" },
      ...current,
    ]);
    setModal(null);
    setActivePage("Projects");
    showNotice(`${name} was added to your workspace.`);
  }

  function inviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!email) return;
    setModal(null);
    showNotice(`Invitation ready for ${email}. Connect an email provider to send it.`);
  }

  const pageTitle = activePage === "Overview" ? "Good morning, Naveed" : activePage;
  const pageDescription = activePage === "Overview"
    ? "Here's what's happening with your workspace today."
    : `Manage your workspace ${activePage.toLowerCase()} and keep everything in sync.`;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><Command size={17} strokeWidth={2.5} /></div>
          <span className="brand-name">orbit<span className="brand-period">.</span></span>
          <button className="icon-button mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <button className="workspace-switcher" aria-label="Current workspace: Acme Studio">
          <span className="workspace-logo">A</span>
          <span className="workspace-copy"><strong>Acme Studio</strong><small>Free plan</small></span>
          <ChevronDown size={16} className="muted-icon" />
        </button>

        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(({ name, icon: Icon }) => (
            <button key={name} onClick={() => { setActivePage(name); setMobileNavOpen(false); }} className={`nav-item ${activePage === name ? "nav-item-active" : ""}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{name}</span>
              {name === "Projects" && <span className="nav-count">{projects.length}</span>}
            </button>
          ))}
        </nav>

        <div className="nav-label project-label">YOUR PROJECTS <button onClick={() => setModal("project")} aria-label="Add project"><Plus size={15} /></button></div>
        <nav className="project-nav" aria-label="Projects">
          {projects.slice(0, 3).map((project) => (
            <button key={project.name} onClick={() => setActivePage("Projects")} className="project-nav-item">
              <span className={`project-dot dot-${project.color}`} />{project.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="usage-card">
            <div className="usage-title"><span>Workspace usage</span><span className="usage-percent">68%</span></div>
            <div className="usage-track"><span /></div>
            <p>68 of 100 monthly tasks used</p>
            <button onClick={() => setActivePage("Billing")}>Upgrade plan <ArrowUpRight size={13} /></button>
          </div>
          <button className="nav-item support-item" onClick={() => showNotice("Help center is coming soon.")}><LifeBuoy size={18} strokeWidth={1.8} /><span>Help &amp; support</span></button>
          <div className="profile-row">
            <span className="avatar avatar-purple">NH</span>
            <span className="profile-copy"><strong>Naveed Hakeem</strong><small>naveed@acme.studio</small></span>
            <MoreHorizontal size={19} className="muted-icon" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <div className="breadcrumbs"><span>Acme Studio</span><ChevronRight size={15} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <label className="search-box"><Search size={16} /><input aria-label="Search" placeholder="Search anything..." /><kbd>⌘ K</kbd></label>
            <button className="icon-button help-button" aria-label="Help" onClick={() => showNotice("Help center is coming soon.")}><CircleHelp size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => showNotice("You're all caught up.")}><Bell size={18} /><i /></button>
            <span className="avatar avatar-purple top-avatar">NH</span>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div><p className="eyebrow">{activePage === "Overview" ? "YOUR WORKSPACE AT A GLANCE" : "ACME STUDIO WORKSPACE"}</p><h1>{pageTitle}</h1><p className="page-subtitle">{pageDescription}</p></div>
            <div className="heading-actions"><button className="button button-secondary" onClick={() => showNotice("Your report is being prepared.")}><Activity size={16} /> Export report</button><button className="button button-primary" onClick={() => setModal("project")}><Plus size={17} /> New project</button></div>
          </div>

          <section className="stats-grid" aria-label="Workspace overview">
            <StatCard label="Total projects" value={String(projects.length + 8)} change="+12.5%" trend="up" detail="vs. last month" icon={<FolderKanban size={18} />} accent="purple" />
            <StatCard label="Active projects" value={String(projects.filter((project) => project.status === "Active").length + 4)} change="+2.4%" trend="up" detail="vs. last month" icon={<Activity size={18} />} accent="green" />
            <StatCard label="Team members" value="12" change="+2" trend="up" detail="this month" icon={<Users size={18} />} accent="orange" />
            <StatCard label="Tasks completed" value="284" change="−4.3%" trend="down" detail="vs. last month" icon={<CircleCheckIcon />} accent="blue" />
          </section>

          <div className="dashboard-grid">
            <section className="panel projects-panel">
              <div className="panel-heading"><div><h2>Recent projects</h2><p>Keep track of your team&apos;s latest work.</p></div><button className="text-button" onClick={() => setActivePage("Projects")}>View all <ArrowUpRight size={14} /></button></div>
              <div className="project-table">
                <div className="table-head"><span>PROJECT</span><span>STATUS</span><span>PROGRESS</span><span>LAST UPDATED</span><span /></div>
                {projects.slice(0, 4).map((project) => (
                  <div className="project-row" key={project.name}>
                    <div className="project-name-cell"><span className={`project-avatar avatar-${project.color}`}>{project.initials}</span><span><strong>{project.name}</strong><small>{project.description}</small></span></div>
                    <span><span className={`status-pill status-${project.status.toLowerCase().replace(" ", "-")}`}><i />{project.status}</span></span>
                    <span className="progress-cell"><span className="progress-track"><i style={{ width: `${project.progress}%` }} /></span><small>{project.progress}%</small></span>
                    <span className="updated-cell">{project.updated}</span>
                    <button className="row-more" aria-label={`More options for ${project.name}`} onClick={() => showNotice(`${project.name}: project actions are coming soon.`)}><MoreHorizontal size={18} /></button>
                  </div>
                ))}
              </div>
              <button className="mobile-view-all" onClick={() => setActivePage("Projects")}>View all projects <ArrowUpRight size={14} /></button>
            </section>

            <section className="panel activity-panel">
              <div className="panel-heading"><div><h2>Team activity</h2><p>Recent updates from your team.</p></div><button className="icon-button panel-more" aria-label="More activity options"><MoreHorizontal size={19} /></button></div>
              <div className="activity-list">
                <ActivityItem initials="AJ" color="avatar-peach" name="Amara Johnson" action="completed a task in" target="Website redesign" time="10 min ago" />
                <ActivityItem initials="EC" color="avatar-blue" name="Ethan Chen" action="uploaded a file to" target="Mobile app" time="1 hour ago" />
                <ActivityItem initials="SP" color="avatar-mint" name="Sofia Patel" action="commented on" target="Customer portal" time="3 hours ago" />
                <ActivityItem initials="NH" color="avatar-purple" name="You" action="created a project" target="API documentation" time="Yesterday" last />
              </div>
              <button className="activity-footer" onClick={() => showNotice("You're viewing the latest team activity.")}>View all activity <ArrowUpRight size={14} /></button>
            </section>

            <section className="panel members-panel">
              <div className="panel-heading"><div><h2>Team members</h2><p>People with access to this workspace.</p></div><button className="text-button" onClick={() => setActivePage("Members")}>View all <ArrowUpRight size={14} /></button></div>
              <div className="member-list">{team.slice(0, 3).map((member) => <MemberRow key={member.email} {...member} />)}</div>
              <button className="invite-button" onClick={() => setModal("invite")}><Plus size={15} /> Invite a team member</button>
            </section>

            <section className="plan-card">
              <div className="plan-top"><span className="plan-icon"><CreditCard size={17} /></span><span className="plan-label">YOUR PLAN</span><span className="plan-badge">FREE</span></div>
              <h2>Free plan</h2><p>Get more room to grow with your team.</p>
              <div className="plan-meter-label"><span>Monthly tasks</span><span>68 <i>/ 100</i></span></div>
              <div className="plan-meter"><span /></div>
              <button className="plan-upgrade" onClick={() => setActivePage("Billing")}>Explore plans <ArrowUpRight size={15} /></button>
            </section>
          </div>

          <footer className="page-footer"><span>Orbit workspace starter</span><div><button onClick={() => showNotice("Documentation is coming soon.")}>Documentation</button><button onClick={() => showNotice("Contact support at hello@orbit.example.")}>Contact support</button><button onClick={() => showNotice("Privacy policy coming soon.")}>Privacy</button></div></footer>
        </div>
      </main>

      {mobileNavOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={15} /></button></div>}
      {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close" onClick={() => setModal(null)} aria-label="Close dialog"><X size={18} /></button>
          {modal === "project" ? <>
            <div className="modal-icon"><FolderKanban size={19} /></div><h2 id="modal-title">Create a project</h2><p className="modal-description">Give your team a new space to plan and collaborate.</p>
            <form onSubmit={createProject}><label htmlFor="project-name">Project name</label><input id="project-name" name="name" placeholder="e.g. Website redesign" required autoFocus maxLength={70} /><label htmlFor="project-description">Description <span>Optional</span></label><input id="project-description" name="description" placeholder="What are you working on?" maxLength={120} /><div className="modal-actions"><button className="button button-secondary" type="button" onClick={() => setModal(null)}>Cancel</button><button className="button button-primary" type="submit"><Plus size={16} /> Create project</button></div></form>
          </> : <>
            <div className="modal-icon"><Users size={19} /></div><h2 id="modal-title">Invite a teammate</h2><p className="modal-description">They&apos;ll get an invitation to join Acme Studio.</p>
            <form onSubmit={inviteMember}><label htmlFor="invite-email">Email address</label><input id="invite-email" name="email" type="email" placeholder="teammate@company.com" required autoFocus /><label htmlFor="invite-role">Workspace role</label><select id="invite-role" name="role" defaultValue="Member"><option>Member</option><option>Admin</option></select><div className="modal-actions"><button className="button button-secondary" type="button" onClick={() => setModal(null)}>Cancel</button><button className="button button-primary" type="submit"><Plus size={16} /> Send invitation</button></div></form>
          </>}
        </section>
      </div>}
    </div>
  );
}

function StatCard({ label, value, change, trend, detail, icon, accent }: { label: string; value: string; change: string; trend: "up" | "down"; detail: string; icon: ReactNode; accent: string }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon stat-${accent}`}>{icon}</span></div><div className="stat-bottom"><strong>{value}</strong><span className={`stat-change ${trend}`}>{trend === "up" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{change}</span></div><p>{detail}</p></article>;
}

function ActivityItem({ initials, color, name, action, target, time, last = false }: { initials: string; color: string; name: string; action: string; target: string; time: string; last?: boolean }) {
  return <div className="activity-item"><div className="activity-avatar-wrap"><span className={`avatar ${color}`}>{initials}</span>{!last && <i className="activity-line" />}</div><div className="activity-copy"><p><strong>{name}</strong> {action} <b>{target}</b></p><span>{time}</span></div></div>;
}

function MemberRow({ name, email, role, initials, color }: { name: string; email: string; role: string; initials: string; color: string }) {
  return <div className="member-row"><span className={`avatar ${color}`}>{initials}</span><span className="member-copy"><strong>{name}</strong><small>{email}</small></span><span className="role-pill">{role}</span></div>;
}

function CircleCheckIcon() {
  return <span className="check-icon">✓</span>;
}
