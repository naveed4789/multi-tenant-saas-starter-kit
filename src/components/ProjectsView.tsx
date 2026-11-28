"use client";

import { useState } from "react";
import { Pencil, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import type { ProjectStatus, WorkspaceProject } from "@/lib/workspace-data";

interface ProjectsViewProps {
  projects: WorkspaceProject[];
  searchQuery: string;
  onCreateProject: () => void;
  onEditProject: (project: WorkspaceProject) => void;
  onChangeStatus: (projectId: string, status: ProjectStatus) => void;
  onDeleteProject: (projectId: string) => void;
}

const STATUS_OPTIONS: Array<"All" | ProjectStatus> = ["All", "Active", "In review", "Paused"];

export function ProjectsView({
  projects,
  searchQuery,
  onCreateProject,
  onEditProject,
  onChangeStatus,
  onDeleteProject,
}: ProjectsViewProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | ProjectStatus>("All");

  const query = searchQuery.trim().toLowerCase();
  const filtered = projects.filter((project) => {
    const matchesStatus = statusFilter === "All" || project.status === statusFilter;
    const matchesQuery =
      !query ||
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query) ||
      project.owner.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="section-stack">
      <div className="toolbar-row">
        <div className="filter-pills" role="tablist" aria-label="Filter projects by status">
          {STATUS_OPTIONS.map((option) => {
            const count =
              option === "All"
                ? projects.length
                : projects.filter((p) => p.status === option).length;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={statusFilter === option}
                onClick={() => setStatusFilter(option)}
                className={`filter-pill ${statusFilter === option ? "filter-pill-active" : ""}`}
              >
                <span>{option}</span>
                <span className="pill-count">{count}</span>
              </button>
            );
          })}
        </div>

        <button type="button" className="button button-secondary" onClick={onCreateProject}>
          <Plus size={15} /> Add project
        </button>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>All workspace projects ({filtered.length})</h2>
            <p>Click status to update, or edit any project&apos;s progress and details.</p>
          </div>
          <span className="inline-hint">
            <SlidersHorizontal size={13} /> Interactive table
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No projects match your current filter.</p>
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setStatusFilter("All");
                onCreateProject();
              }}
            >
              <Plus size={15} /> Create project
            </button>
          </div>
        ) : (
          <div className="project-table">
            <div className="table-head table-head-extended">
              <span>PROJECT</span>
              <span>OWNER</span>
              <span>STATUS</span>
              <span>PROGRESS</span>
              <span>UPDATED</span>
              <span>ACTIONS</span>
            </div>

            {filtered.map((project) => (
              <div className="project-row project-row-extended" key={project.id}>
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

                <span className="owner-cell">{project.owner}</span>

                <span>
                  <select
                    aria-label={`Status for ${project.name}`}
                    value={project.status}
                    onChange={(e) => onChangeStatus(project.id, e.target.value as ProjectStatus)}
                    className={`status-select status-${project.status.toLowerCase().replace(" ", "-")}`}
                  >
                    <option value="Active">Active</option>
                    <option value="In review">In review</option>
                    <option value="Paused">Paused</option>
                  </select>
                </span>

                <button
                  type="button"
                  onClick={() => onEditProject(project)}
                  className="progress-cell progress-btn"
                  title="Edit progress"
                >
                  <span className="progress-track">
                    <i style={{ width: `${project.progress}%` }} />
                  </span>
                  <small>{project.progress}%</small>
                </button>

                <span className="updated-cell">{project.updated}</span>

                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Edit ${project.name}`}
                    onClick={() => onEditProject(project)}
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="icon-button danger-icon-btn"
                    aria-label={`Delete ${project.name}`}
                    onClick={() => onDeleteProject(project.id)}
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
