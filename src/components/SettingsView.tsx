"use client";

import { useState, type FormEvent } from "react";
import { Copy, KeyRound, Plus, Save, Trash2 } from "lucide-react";
import type { WorkspaceTenant } from "@/lib/workspace-data";

interface SettingsViewProps {
  workspace: WorkspaceTenant;
  allWorkspaces: WorkspaceTenant[];
  onUpdateWorkspace: (updates: { name: string; slug: string; description: string }) => void;
  onTogglePreference: (field: "require2FA" | "auditEmailAlerts" | "weeklyDigest") => void;
  onSwitchWorkspace: (workspaceId: string) => void;
  onCreateWorkspace: () => void;
  onCreateApiKey: (name: string) => void;
  onCopyApiKey: (prefix: string) => void;
  onRevokeApiKey: (keyId: string) => void;
}

export function SettingsView({
  workspace,
  allWorkspaces,
  onUpdateWorkspace,
  onTogglePreference,
  onSwitchWorkspace,
  onCreateWorkspace,
  onCreateApiKey,
  onCopyApiKey,
  onRevokeApiKey,
}: SettingsViewProps) {
  const [name, setName] = useState(workspace.name);
  const [slug, setSlug] = useState(workspace.slug);
  const [description, setDescription] = useState(workspace.description);
  const [keyName, setKeyName] = useState("");

  function handleSaveProfile(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    onUpdateWorkspace({
      name: name.trim(),
      slug: slug.trim() || workspace.slug,
      description: description.trim(),
    });
  }

  function handleAddKey(event: FormEvent) {
    event.preventDefault();
    if (!keyName.trim()) return;
    onCreateApiKey(keyName.trim());
    setKeyName("");
  }

  return (
    <div className="section-stack">
      <div className="settings-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Workspace profile</h2>
              <p>Update your tenant identity and URL slug.</p>
            </div>
          </div>

          <form className="settings-form" onSubmit={handleSaveProfile}>
            <label htmlFor="ws-name">Workspace name</label>
            <input
              id="ws-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label htmlFor="ws-slug">Tenant slug</label>
            <input
              id="ws-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />

            <label htmlFor="ws-desc">Description</label>
            <input
              id="ws-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="settings-submit-row">
              <button type="submit" className="button button-primary">
                <Save size={14} /> Save changes
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Tenant workspaces</h2>
              <p>Switch between isolated organizations or spin up a new one.</p>
            </div>
            <button type="button" className="button button-secondary" onClick={onCreateWorkspace}>
              <Plus size={14} /> New tenant
            </button>
          </div>

          <div className="tenant-switch-list">
            {allWorkspaces.map((item) => {
              const active = item.id === workspace.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSwitchWorkspace(item.id)}
                  className={`tenant-option ${active ? "tenant-option-active" : ""}`}
                >
                  <span className="workspace-logo">{item.name.slice(0, 1).toUpperCase()}</span>
                  <span className="workspace-copy">
                    <strong>{item.name}</strong>
                    <small>
                      /{item.slug} · {item.projects.length} projects · {item.members.length} members
                    </small>
                  </span>
                  {active && <span className="plan-badge">ACTIVE</span>}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div className="settings-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Security & notifications</h2>
              <p>Configure tenant-wide compliance and alert rules.</p>
            </div>
          </div>

          <div className="toggle-list">
            <label className="toggle-row">
              <div>
                <strong>Enforce two-factor authentication</strong>
                <small>Require 2FA for all admins and owners in {workspace.name}.</small>
              </div>
              <input
                type="checkbox"
                checked={workspace.require2FA}
                onChange={() => onTogglePreference("require2FA")}
              />
            </label>
            <label className="toggle-row">
              <div>
                <strong>Audit security email alerts</strong>
                <small>Send immediate alerts on role changes and API key creation.</small>
              </div>
              <input
                type="checkbox"
                checked={workspace.auditEmailAlerts}
                onChange={() => onTogglePreference("auditEmailAlerts")}
              />
            </label>
            <label className="toggle-row">
              <div>
                <strong>Weekly executive digest</strong>
                <small>Deliver a Monday summary of completed tasks and usage.</small>
              </div>
              <input
                type="checkbox"
                checked={workspace.weeklyDigest}
                onChange={() => onTogglePreference("weeklyDigest")}
              />
            </label>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>API keys</h2>
              <p>Generate and revoke programmatic tokens for {workspace.name}.</p>
            </div>
            <span className="inline-hint">
              <KeyRound size={13} /> Scoped tokens
            </span>
          </div>

          <form className="inline-key-form" onSubmit={handleAddKey}>
            <input
              placeholder="New key label (e.g. GitHub Actions)"
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
            />
            <button type="submit" className="button button-primary">
              <Plus size={14} /> Generate
            </button>
          </form>

          <div className="api-key-list">
            {workspace.apiKeys.map((key) => (
              <div className="api-key-row" key={key.id}>
                <div>
                  <strong>{key.name}</strong>
                  <small>
                    <code>{key.prefix}...</code> · Created {key.createdAt} · Used {key.lastUsed}
                  </small>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Copy ${key.name}`}
                    onClick={() => onCopyApiKey(key.prefix)}
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-button danger-icon-btn"
                    aria-label={`Revoke ${key.name}`}
                    onClick={() => onRevokeApiKey(key.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
