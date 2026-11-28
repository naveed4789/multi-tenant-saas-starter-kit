export type NavSection = "Overview" | "Projects" | "Members" | "Billing" | "Settings";

export type ProjectStatus = "Active" | "In review" | "Paused";
export type ProjectColor = "lavender" | "mint" | "peach" | "blue";
export type MemberRole = "Owner" | "Admin" | "Member" | "Viewer";
export type PlanId = "starter" | "growth" | "enterprise";

export interface WorkspaceProject {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  progress: number;
  color: ProjectColor;
  initials: string;
  updated: string;
  owner: string;
}

export interface WorkspaceMember {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  initials: string;
  color: "avatar-purple" | "avatar-peach" | "avatar-blue" | "avatar-mint";
  joinedAt: string;
}

export interface WorkspaceActivity {
  id: string;
  initials: string;
  color: "avatar-purple" | "avatar-peach" | "avatar-blue" | "avatar-mint";
  actor: string;
  action: string;
  target: string;
  time: string;
  category: "project" | "member" | "billing" | "settings";
}

export interface WorkspaceApiKey {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsed: string;
}

export interface WorkspaceInvoice {
  id: string;
  date: string;
  amount: string;
  plan: string;
  status: "Paid" | "Pending";
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}

export interface WorkspaceTenant {
  id: string;
  name: string;
  slug: string;
  description: string;
  planId: PlanId;
  billingCycle: "monthly" | "yearly";
  tasksCompleted: number;
  monthlyTaskLimit: number;
  require2FA: boolean;
  auditEmailAlerts: boolean;
  weeklyDigest: boolean;
  projects: WorkspaceProject[];
  members: WorkspaceMember[];
  activities: WorkspaceActivity[];
  apiKeys: WorkspaceApiKey[];
  invoices: WorkspaceInvoice[];
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  seatLimit: number;
  projectLimit: number;
  taskLimit: number;
  features: string[];
}

export const PLAN_CATALOG: Record<PlanId, PlanDefinition> = {
  starter: {
    id: "starter",
    name: "Starter",
    tagline: "Essential multi-tenant primitives for early product teams.",
    monthlyPrice: 19,
    yearlyPrice: 15,
    seatLimit: 5,
    projectLimit: 8,
    taskLimit: 250,
    features: ["Up to 5 team seats", "8 active projects", "250 monthly tasks", "API key access"],
  },
  growth: {
    id: "growth",
    name: "Growth",
    tagline: "Built for scaling B2B SaaS workspaces and collaborative squads.",
    monthlyPrice: 49,
    yearlyPrice: 39,
    seatLimit: 20,
    projectLimit: 30,
    taskLimit: 1000,
    features: [
      "Up to 20 team seats",
      "30 active projects",
      "1,000 monthly tasks",
      "Role-based access & audit log",
    ],
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    tagline: "Dedicated governance, custom limits, and security controls.",
    monthlyPrice: 149,
    yearlyPrice: 119,
    seatLimit: 100,
    projectLimit: 200,
    taskLimit: 10000,
    features: [
      "Up to 100 team seats",
      "200 active projects",
      "10,000 monthly tasks",
      "Enforced 2FA & priority SLA",
    ],
  },
};

export const INITIAL_WORKSPACES: WorkspaceTenant[] = [
  {
    id: "ws-orbit-core",
    name: "Orbit Core",
    slug: "orbit-core",
    description: "Primary multi-tenant product engineering and platform operations workspace.",
    planId: "growth",
    billingCycle: "monthly",
    tasksCompleted: 284,
    monthlyTaskLimit: 1000,
    require2FA: true,
    auditEmailAlerts: true,
    weeklyDigest: false,
    projects: [
      {
        id: "proj-1",
        name: "Website redesign",
        description: "Marketing website · Q3 launch",
        status: "Active",
        progress: 72,
        color: "lavender",
        initials: "WR",
        updated: "2 hours ago",
        owner: "Naveed Hakeem",
      },
      {
        id: "proj-2",
        name: "Mobile app",
        description: "iOS & Android · Product",
        status: "In review",
        progress: 48,
        color: "mint",
        initials: "MA",
        updated: "Yesterday",
        owner: "Amara Johnson",
      },
      {
        id: "proj-3",
        name: "Customer portal",
        description: "Self-serve dashboard · Growth",
        status: "Active",
        progress: 86,
        color: "peach",
        initials: "CP",
        updated: "Yesterday",
        owner: "Sofia Patel",
      },
      {
        id: "proj-4",
        name: "API documentation",
        description: "Developer experience · Platform",
        status: "Paused",
        progress: 31,
        color: "blue",
        initials: "AD",
        updated: "3 days ago",
        owner: "Ethan Chen",
      },
    ],
    members: [
      {
        id: "mem-1",
        name: "Naveed Hakeem",
        email: "naveed@orbit.dev",
        role: "Owner",
        initials: "NH",
        color: "avatar-purple",
        joinedAt: "Jan 12, 2026",
      },
      {
        id: "mem-2",
        name: "Amara Johnson",
        email: "amara@orbit.dev",
        role: "Admin",
        initials: "AJ",
        color: "avatar-peach",
        joinedAt: "Feb 04, 2026",
      },
      {
        id: "mem-3",
        name: "Ethan Chen",
        email: "ethan@orbit.dev",
        role: "Member",
        initials: "EC",
        color: "avatar-blue",
        joinedAt: "Mar 19, 2026",
      },
      {
        id: "mem-4",
        name: "Sofia Patel",
        email: "sofia@orbit.dev",
        role: "Member",
        initials: "SP",
        color: "avatar-mint",
        joinedAt: "Apr 08, 2026",
      },
    ],
    activities: [
      {
        id: "act-1",
        initials: "AJ",
        color: "avatar-peach",
        actor: "Amara Johnson",
        action: "completed a milestone in",
        target: "Website redesign",
        time: "10 min ago",
        category: "project",
      },
      {
        id: "act-2",
        initials: "EC",
        color: "avatar-blue",
        actor: "Ethan Chen",
        action: "uploaded design tokens to",
        target: "Mobile app",
        time: "1 hour ago",
        category: "project",
      },
      {
        id: "act-3",
        initials: "SP",
        color: "avatar-mint",
        actor: "Sofia Patel",
        action: "published release notes for",
        target: "Customer portal",
        time: "3 hours ago",
        category: "project",
      },
      {
        id: "act-4",
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: "created project",
        target: "API documentation",
        time: "Yesterday",
        category: "project",
      },
    ],
    apiKeys: [
      {
        id: "key-1",
        name: "Production CI Pipeline",
        prefix: "orb_live_94af",
        createdAt: "Oct 14, 2026",
        lastUsed: "12 min ago",
      },
      {
        id: "key-2",
        name: "Staging Webhook Sync",
        prefix: "orb_test_31c8",
        createdAt: "Nov 02, 2026",
        lastUsed: "Yesterday",
      },
    ],
    invoices: [
      { id: "INV-2026-11", date: "Nov 01, 2026", amount: "$49.00", plan: "Growth (Monthly)", status: "Paid" },
      { id: "INV-2026-10", date: "Oct 01, 2026", amount: "$49.00", plan: "Growth (Monthly)", status: "Paid" },
      { id: "INV-2026-09", date: "Sep 01, 2026", amount: "$19.00", plan: "Starter (Monthly)", status: "Paid" },
    ],
  },
  {
    id: "ws-northstar",
    name: "Northstar Labs",
    slug: "northstar-labs",
    description: "Dedicated sandbox tenant for partner integrations and customer pilots.",
    planId: "starter",
    billingCycle: "yearly",
    tasksCompleted: 92,
    monthlyTaskLimit: 250,
    require2FA: false,
    auditEmailAlerts: true,
    weeklyDigest: true,
    projects: [
      {
        id: "ns-1",
        name: "SSO Connector",
        description: "SAML & OIDC federation · Identity",
        status: "Active",
        progress: 64,
        color: "blue",
        initials: "SC",
        updated: "4 hours ago",
        owner: "Naveed Hakeem",
      },
      {
        id: "ns-2",
        name: "Billing Metering",
        description: "Stripe usage events · Finance",
        status: "In review",
        progress: 90,
        color: "mint",
        initials: "BM",
        updated: "2 days ago",
        owner: "Amara Johnson",
      },
    ],
    members: [
      {
        id: "ns-m1",
        name: "Naveed Hakeem",
        email: "naveed@orbit.dev",
        role: "Owner",
        initials: "NH",
        color: "avatar-purple",
        joinedAt: "May 02, 2026",
      },
      {
        id: "ns-m2",
        name: "Amara Johnson",
        email: "amara@orbit.dev",
        role: "Admin",
        initials: "AJ",
        color: "avatar-peach",
        joinedAt: "May 05, 2026",
      },
    ],
    activities: [
      {
        id: "ns-a1",
        initials: "NH",
        color: "avatar-purple",
        actor: "You",
        action: "configured Stripe webhook sync for",
        target: "Billing Metering",
        time: "3 hours ago",
        category: "billing",
      },
    ],
    apiKeys: [
      {
        id: "ns-k1",
        name: "Partner Sandbox Key",
        prefix: "orb_test_78e2",
        createdAt: "Nov 10, 2026",
        lastUsed: "3 hours ago",
      },
    ],
    invoices: [
      { id: "INV-NS-11", date: "Nov 01, 2026", amount: "$180.00", plan: "Starter (Annual)", status: "Paid" },
    ],
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n-1",
    title: "Website redesign reached 72%",
    detail: "Amara Johnson completed the responsive header milestone.",
    time: "10m ago",
    unread: true,
  },
  {
    id: "n-2",
    title: "Monthly invoice paid",
    detail: "Invoice INV-2026-11 ($49.00) was settled via Stripe.",
    time: "2d ago",
    unread: true,
  },
  {
    id: "n-3",
    title: "API key rotated",
    detail: "Staging Webhook Sync key verified against endpoint.",
    time: "5d ago",
    unread: false,
  },
];
