# Orbit — Multi-Tenant SaaS Starter Kit

A Next.js and TypeScript workspace dashboard with a PostgreSQL/Prisma data model and Stripe billing helpers.

## Requirements

- Node.js 20.9 or later
- PostgreSQL
- A Stripe account for billing integration

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `DATABASE_URL`. Add Stripe test-mode keys and a monthly Price ID to enable billing helpers.

3. Generate the Prisma client and apply the schema:

   ```bash
   npm run db:generate
   npm run db:migrate
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

Visit [http://localhost:3000](http://localhost:3000).

## What's included

- Responsive workspace dashboard with project creation and team invitation UI demos.
- Prisma models for users, organizations, workspace memberships, role-based access, projects, invitations, subscriptions, and activity.
- `requireWorkspaceRole` for checking membership and minimum workspace role.
- Stripe Checkout and Billing Portal helpers in `src/lib/stripe.ts`.

The dashboard currently uses in-memory demo data. The invite dialog demonstrates the flow but does not send email. Before using this as a real product, connect authentication, persist workspace actions through server-side handlers, and call `requireWorkspaceRole` on every workspace-scoped operation. Call Stripe helpers only after validating the signed-in user's workspace membership. Configure Stripe webhooks before treating subscription state as authoritative. Do not expose server credentials in browser code.

This is a newly generated starter project; its demo content and code history should not be represented as pre-existing production work.
