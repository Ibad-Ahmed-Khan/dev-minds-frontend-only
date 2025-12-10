// src/components/time-logs/TimeLogCard.tsx
"use client";

import Link from "next/link";
import "./time-logs.css";

interface TimeLog {
  id: string;
  project_id: string;
  user_id: string;
  hours: number;
  notes?: string;
  log_date: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  created_at: string;
  project?: {
    name: string;
  };
}

interface TimeLogCardProps {
  log: TimeLog;
  onDelete: (id: string) => void;
  isDragging?: boolean;
  isList?: boolean;
}

export default function TimeLogCard({
  log,
  onDelete,
  isDragging = false,
  isList = false,
}: TimeLogCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "TODO":
        return "status-todo";
      case "IN_PROGRESS":
        return "status-in-progress";
      case "DONE":
        return "status-done";
      default:
        return "status-todo";
    }
  };

  if (isList) {
    return (
      <div className={`time-log-card-list ${isDragging ? "dragging" : ""}`}>
        <div className="card-content-list">
          <div className="cell project">{log.project?.name || "N/A"}</div>
          <div className="cell date">{formatDate(log.log_date)}</div>
          <div className="cell hours">{log.hours.toFixed(2)} hrs</div>
          <div className="cell status">
            <span className={`status-badge ${getStatusColor(log.status)}`}>
              {log.status.replace("_", " ")}
            </span>
          </div>
          <div className="cell notes">{log.notes || "-"}</div>
          <div className="cell actions">
            <Link href={`/time-logs/${log.id}/edit`} className="btn-edit">
              Edit
            </Link>
            <button onClick={() => onDelete(log.id)} className="btn-delete">
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`time-log-card ${isDragging ? "dragging" : ""}`}>
      <div className="card-drag-handle">⋮⋮</div>
      <div className="card-content">
        <div className="card-header">
          <span className="project-name">{log.project?.name || "N/A"}</span>
          <span className="hours-badge">{log.hours.toFixed(1)}h</span>
        </div>

        <div className="card-body">
          <p className="notes">{log.notes || "No description"}</p>
          <div className="card-footer">
            <span className="date">{formatDate(log.log_date)}</span>
            <div className="card-actions">
              <Link
                href={`/time-logs/${log.id}/edit`}
                className="btn-icon"
                title="Edit"
              >
                ✏️
              </Link>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(log.id);
                }}
                className="btn-icon"
                title="Delete"
              >
                🗑️
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
