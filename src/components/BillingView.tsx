"use client";

import { Check, CreditCard, Download } from "lucide-react";
import { PLAN_CATALOG, type PlanId, type WorkspaceInvoice } from "@/lib/workspace-data";

interface BillingViewProps {
  currentPlanId: PlanId;
  billingCycle: "monthly" | "yearly";
  tasksCompleted: number;
  memberCount: number;
  projectCount: number;
  invoices: WorkspaceInvoice[];
  onChangeCycle: (cycle: "monthly" | "yearly") => void;
  onSelectPlan: (planId: PlanId) => void;
  onDownloadInvoice: (invoice: WorkspaceInvoice) => void;
  onOpenPaymentModal: () => void;
}

export function BillingView({
  currentPlanId,
  billingCycle,
  tasksCompleted,
  memberCount,
  projectCount,
  invoices,
  onChangeCycle,
  onSelectPlan,
  onDownloadInvoice,
  onOpenPaymentModal,
}: BillingViewProps) {
  const activePlan = PLAN_CATALOG[currentPlanId];
  const plans = [PLAN_CATALOG.starter, PLAN_CATALOG.growth, PLAN_CATALOG.enterprise];
  const taskPercent = Math.min(100, Math.round((tasksCompleted / activePlan.taskLimit) * 100));

  return (
    <div className="section-stack">
      <div className="billing-summary-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Active subscription: {activePlan.name}</h2>
              <p>
                Billed {billingCycle} · ${billingCycle === "yearly" ? activePlan.yearlyPrice : activePlan.monthlyPrice}/mo
              </p>
            </div>
            <button type="button" className="button button-secondary" onClick={onOpenPaymentModal}>
              <CreditCard size={14} /> Payment method
            </button>
          </div>

          <div className="quota-bars">
            <div className="quota-item">
              <div className="plan-meter-label">
                <span>Monthly tasks</span>
                <span>
                  {tasksCompleted} <i>/ {activePlan.taskLimit}</i>
                </span>
              </div>
              <div className="plan-meter">
                <span style={{ width: `${taskPercent}%` }} />
              </div>
            </div>
            <div className="quota-item">
              <div className="plan-meter-label">
                <span>Team seats</span>
                <span>
                  {memberCount} <i>/ {activePlan.seatLimit}</i>
                </span>
              </div>
              <div className="plan-meter">
                <span
                  style={{
                    width: `${Math.min(100, Math.round((memberCount / activePlan.seatLimit) * 100))}%`,
                  }}
                />
              </div>
            </div>
            <div className="quota-item">
              <div className="plan-meter-label">
                <span>Projects</span>
                <span>
                  {projectCount} <i>/ {activePlan.projectLimit}</i>
                </span>
              </div>
              <div className="plan-meter">
                <span
                  style={{
                    width: `${Math.min(100, Math.round((projectCount / activePlan.projectLimit) * 100))}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="panel cycle-panel">
          <h2>Billing interval</h2>
          <p className="cycle-copy">Save 20% with annual billing across all workspace seats.</p>
          <div className="cycle-toggle" role="group" aria-label="Billing interval">
            <button
              type="button"
              onClick={() => onChangeCycle("monthly")}
              className={`filter-pill ${billingCycle === "monthly" ? "filter-pill-active" : ""}`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => onChangeCycle("yearly")}
              className={`filter-pill ${billingCycle === "yearly" ? "filter-pill-active" : ""}`}
            >
              Yearly (Save 20%)
            </button>
          </div>
        </section>
      </div>

      <div className="plans-grid">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlanId;
          const price = billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
          return (
            <section
              key={plan.id}
              className={`panel pricing-tier ${isCurrent ? "pricing-tier-active" : ""}`}
            >
              <div className="pricing-tier-head">
                <div>
                  <h3>{plan.name}</h3>
                  <p>{plan.tagline}</p>
                </div>
                {isCurrent && <span className="plan-badge">CURRENT</span>}
              </div>

              <div className="pricing-amount">
                <strong>${price}</strong>
                <span>/ month</span>
              </div>

              <ul className="pricing-features">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={14} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => onSelectPlan(plan.id)}
                className={`button ${isCurrent ? "button-secondary" : "button-primary"} full-width-btn`}
              >
                {isCurrent ? "Active plan" : `Switch to ${plan.name}`}
              </button>
            </section>
          );
        })}
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Invoice history</h2>
            <p>Download receipts for past workspace charges.</p>
          </div>
        </div>
        <div className="invoice-list">
          {invoices.map((invoice) => (
            <div className="invoice-row" key={invoice.id}>
              <div>
                <strong>{invoice.id}</strong>
                <small>
                  {invoice.date} · {invoice.plan}
                </small>
              </div>
              <div className="invoice-right">
                <span className="status-pill status-active">
                  <i />
                  {invoice.status}
                </span>
                <strong className="invoice-amount">{invoice.amount}</strong>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => onDownloadInvoice(invoice)}
                >
                  <Download size={13} /> Receipt
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
