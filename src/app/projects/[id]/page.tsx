"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import "./project-detail.css";

interface Project {
  id: string;
  name: string;
  description: string;
  billing_rate: number;
  status: "active" | "completed" | "archived";
  created_by: {
    id: string;
    name: string;
    email: string;
  };
  created_at: string;
}

interface TimeLog {
  id: string;
  project_id: string;
  user_id: string;
  hours: number;
  notes: string;
  log_date: string;
  status: "todo" | "in-progress" | "done";
  created_at: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
}

interface BillingSummary {
  project: Project;
  total_hours: number;
  total_amount: number;
  hours_by_user: Array<{
    user: {
      id: string;
      name: string;
      email: string;
    };
    hours: number;
    amount: number;
  }>;
  hours_by_date: {
    [date: string]: {
      hours: number;
      amount: number;
    };
  };
}

const ProjectDetailPage = () => {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
  const [billingSummary, setBillingSummary] = useState<BillingSummary | null>(
    null
  );
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTimeLogModal, setShowTimeLogModal] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "timelogs" | "billing"
  >("overview");
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Time log form state
  const [timeLogForm, setTimeLogForm] = useState({
    hours: "",
    notes: "",
    log_date: new Date().toISOString().split("T")[0],
    status: "todo",
  });

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    checkAuthAndLoadData();
  }, [projectId]);

  const checkAuthAndLoadData = async () => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      await Promise.all([
        loadProject(token),
        loadTimeLogs(token),
        loadBillingSummary(token),
      ]);
    } catch (error) {
      console.error("Error:", error);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  const loadProject = async (token: string) => {
    try {
      const response = await axios.get(`${API_URL}/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setProject(response.data.data);
      }
    } catch (error: any) {
      console.error("Error loading project:", error);
      if (error.response?.status === 404) {
        router.push("/projects");
      }
      showNotification(
        "error",
        error.response?.data?.message || "Failed to load project"
      );
    }
  };

  const loadTimeLogs = async (token: string) => {
    try {
      const response = await axios.get(
        `${API_URL}/timelogs?project_id=${projectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setTimeLogs(response.data.data);
      }
    } catch (error) {
      console.error("Error loading time logs:", error);
      showNotification("error", "Failed to load time logs");
    }
  };

  const loadBillingSummary = async (token: string) => {
    try {
      const response = await axios.get(
        `${API_URL}/projects/${projectId}/billing-summary`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setBillingSummary(response.data.data);
      }
    } catch (error) {
      console.error("Error loading billing summary:", error);
      showNotification("error", "Failed to load billing summary");
    }
  };

  const handleCreateTimeLog = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/timelogs`,
        {
          project_id: projectId,
          hours: Number(timeLogForm.hours),
          notes: timeLogForm.notes,
          log_date: timeLogForm.log_date,
          status: timeLogForm.status,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setTimeLogs([response.data.data, ...timeLogs]);
        setShowTimeLogModal(false);
        setTimeLogForm({
          hours: "",
          notes: "",
          log_date: new Date().toISOString().split("T")[0],
          status: "todo",
        });
        showNotification("success", "Time log created successfully!");
        // Refresh billing summary
        loadBillingSummary(token);
      }
    } catch (error: any) {
      console.error("Error creating time log:", error);
      showNotification(
        "error",
        error.response?.data?.message || "Failed to create time log"
      );
    }
  };

  const handleDeleteTimeLog = async (logId: string) => {
    if (!window.confirm("Are you sure you want to delete this time log?")) {
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await axios.delete(`${API_URL}/timelogs/${logId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setTimeLogs(timeLogs.filter((log) => log.id !== logId));
        showNotification("success", "Time log deleted successfully!");
        // Refresh billing summary
        loadBillingSummary(token);
      }
    } catch (error: any) {
      console.error("Error deleting time log:", error);
      showNotification(
        "error",
        error.response?.data?.message || "Failed to delete time log"
      );
    }
  };

  const handleUpdateStatus = async (
    logId: string,
    newStatus: "todo" | "in-progress" | "done"
  ) => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await axios.put(
        `${API_URL}/timelogs/${logId}/status`,
        { status: newStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setTimeLogs(
          timeLogs.map((log) =>
            log.id === logId ? { ...log, status: newStatus } : log
          )
        );
        showNotification("success", "Status updated successfully!");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      showNotification("error", "Failed to update status");
    }
  };

  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
      case "done":
        return "status-success";
      case "completed":
      case "in-progress":
        return "status-warning";
      case "archived":
      case "todo":
        return "status-info";
      default:
        return "";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "todo":
        return "To Do";
      case "in-progress":
        return "In Progress";
      case "done":
        return "Done";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="project-detail-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading project details...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="project-detail-container">
        <div className="error-state">
          <h2>Project not found</h2>
          <p>
            The project you're looking for doesn't exist or you don't have
            access to it.
          </p>
          <Link href="/projects" className="back-link">
            ← Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="project-detail-container">
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <header className="project-detail-header">
        <div className="header-content">
          <div className="header-left">
            <Link href="/projects" className="back-link">
              ← Back to Projects
            </Link>
            <div className="project-title-section">
              <h1>{project.name}</h1>
              <span
                className={`status-badge ${getStatusColor(project.status)}`}
              >
                {project.status}
              </span>
            </div>
            <p className="project-description-header">{project.description}</p>
            <div className="project-meta">
              <span className="meta-item">
                <strong>Rate:</strong> {formatCurrency(project.billing_rate)}/hr
              </span>
              <span className="meta-item">
                <strong>Created:</strong> {formatDate(project.created_at)}
              </span>
              <span className="meta-item">
                <strong>By:</strong> {project.created_by.name}
              </span>
            </div>
          </div>

          <div className="header-right">
            {project.status !== "archived" && user?.role === "employee" && (
              <button
                className="log-time-btn"
                onClick={() => setShowTimeLogModal(true)}
              >
                <span>⏱️</span> Log Time
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button
            className={`tab ${activeTab === "timelogs" ? "active" : ""}`}
            onClick={() => setActiveTab("timelogs")}
          >
            Time Logs ({timeLogs.length})
          </button>
          <button
            className={`tab ${activeTab === "billing" ? "active" : ""}`}
            onClick={() => setActiveTab("billing")}
          >
            Billing
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="project-detail-main">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="overview-tab">
            <div className="overview-grid">
              {/* Project Details Card */}
              <div className="card details-card">
                <h3>Project Details</h3>
                <div className="details-list">
                  <div className="detail-item">
                    <span className="detail-label">Project Name:</span>
                    <span className="detail-value">{project.name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span
                      className={`detail-value ${getStatusColor(
                        project.status
                      )}`}
                    >
                      {project.status}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Billing Rate:</span>
                    <span className="detail-value">
                      {formatCurrency(project.billing_rate)}/hr
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Created By:</span>
                    <span className="detail-value">
                      {project.created_by.name}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Created On:</span>
                    <span className="detail-value">
                      {formatDate(project.created_at)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Stats Card */}
              <div className="card stats-card">
                <h3>Quick Stats</h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{timeLogs.length}</div>
                    <div className="stat-label">Time Entries</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">
                      {billingSummary
                        ? billingSummary.total_hours.toFixed(1)
                        : "0"}
                    </div>
                    <div className="stat-label">Total Hours</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">
                      {billingSummary
                        ? formatCurrency(billingSummary.total_amount)
                        : "$0"}
                    </div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                </div>
              </div>

              {/* Recent Activity Card */}
              <div className="card activity-card">
                <div className="card-header">
                  <h3>Recent Activity</h3>
                  <button
                    className="view-all-btn"
                    onClick={() => setActiveTab("timelogs")}
                  >
                    View All
                  </button>
                </div>
                <div className="activity-list">
                  {timeLogs.slice(0, 5).map((log) => (
                    <div key={log.id} className="activity-item">
                      <div className="activity-info">
                        <div className="activity-user">
                          {log.user?.name || "Unknown User"}
                        </div>
                        <div className="activity-desc">{log.notes}</div>
                        <div className="activity-meta">
                          <span>{log.hours} hours</span>
                          <span>•</span>
                          <span>{formatDate(log.log_date)}</span>
                        </div>
                      </div>
                      <span
                        className={`activity-status ${getStatusColor(
                          log.status
                        )}`}
                      >
                        {getStatusText(log.status)}
                      </span>
                    </div>
                  ))}
                  {timeLogs.length === 0 && (
                    <p className="no-activity">
                      No activity yet. Log your first time entry!
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Time Logs Tab */}
        {activeTab === "timelogs" && (
          <div className="timelogs-tab">
            <div className="timelogs-header">
              <h2>Time Logs</h2>
              {project.status !== "archived" && user?.role === "employee" && (
                <button
                  className="add-timelog-btn"
                  onClick={() => setShowTimeLogModal(true)}
                >
                  <span>➕</span> Add Time Log
                </button>
              )}
            </div>

            {timeLogs.length === 0 ? (
              <div className="empty-state">
                <p>No time logs found. Add your first time entry!</p>
                {project.status !== "archived" && user?.role === "employee" && (
                  <button
                    className="primary-btn"
                    onClick={() => setShowTimeLogModal(true)}
                  >
                    Add Time Log
                  </button>
                )}
              </div>
            ) : (
              <div className="timelogs-table-container">
                <table className="timelogs-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Date</th>
                      <th>Hours</th>
                      <th>Notes</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timeLogs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar">
                              {log.user?.name?.charAt(0).toUpperCase() || "U"}
                            </div>
                            <div className="user-info">
                              <div className="user-name">
                                {log.user?.name || "Unknown"}
                              </div>
                              <div className="user-email">
                                {log.user?.email || ""}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{formatDate(log.log_date)}</td>
                        <td className="hours-cell">{log.hours}</td>
                        <td className="notes-cell">
                          <div className="notes-text">{log.notes}</div>
                        </td>
                        <td>
                          <select
                            className={`status-select ${getStatusColor(
                              log.status
                            )}`}
                            value={log.status}
                            onChange={(e) =>
                              handleUpdateStatus(log.id, e.target.value as any)
                            }
                            disabled={
                              user?.role === "employee" &&
                              log.user_id !== user?.id
                            }
                          >
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                          </select>
                        </td>
                        <td>
                          <div className="actions-cell">
                            {(user?.role === "admin" ||
                              (user?.role === "employee" &&
                                log.user_id === user?.id)) && (
                              <button
                                className="delete-btn"
                                onClick={() => handleDeleteTimeLog(log.id)}
                                title="Delete"
                              >
                                🗑️
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Billing Tab */}
        {activeTab === "billing" && (
          <div className="billing-tab">
            <div className="billing-header">
              <h2>Billing Summary</h2>
              <div className="billing-total">
                <div className="total-hours">
                  <span className="total-label">Total Hours:</span>
                  <span className="total-value">
                    {billingSummary
                      ? billingSummary.total_hours.toFixed(1)
                      : "0"}
                  </span>
                </div>
                <div className="total-amount">
                  <span className="total-label">Total Amount:</span>
                  <span className="total-value">
                    {billingSummary
                      ? formatCurrency(billingSummary.total_amount)
                      : "$0"}
                  </span>
                </div>
              </div>
            </div>

            {billingSummary ? (
              <div className="billing-content">
                {/* Hours by User */}
                <div className="billing-section">
                  <h3>Hours by User</h3>
                  <div className="user-hours-grid">
                    {billingSummary.hours_by_user.map((item, index) => (
                      <div key={index} className="user-hours-card">
                        <div className="user-info">
                          <div className="user-avatar-small">
                            {item.user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="user-name">{item.user.name}</div>
                            <div className="user-email">{item.user.email}</div>
                          </div>
                        </div>
                        <div className="hours-info">
                          <div className="hours-value">
                            {item.hours.toFixed(1)} hours
                          </div>
                          <div className="amount-value">
                            {formatCurrency(item.amount)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hours by Date */}
                <div className="billing-section">
                  <h3>Hours by Date</h3>
                  <div className="date-hours-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Hours</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(billingSummary.hours_by_date)
                          .sort(
                            ([dateA], [dateB]) =>
                              new Date(dateB).getTime() -
                              new Date(dateA).getTime()
                          )
                          .map(([date, data]) => (
                            <tr key={date}>
                              <td>{formatDate(date)}</td>
                              <td>{data.hours.toFixed(1)}</td>
                              <td>{formatCurrency(data.amount)}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <p>No billing data available yet.</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Time Log Modal */}
      {showTimeLogModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Log Time</h2>
              <button
                className="close-btn"
                onClick={() => setShowTimeLogModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTimeLog}>
              <div className="form-group">
                <label>Hours *</label>
                <input
                  type="number"
                  min="0.5"
                  max="12"
                  step="0.5"
                  value={timeLogForm.hours}
                  onChange={(e) =>
                    setTimeLogForm({ ...timeLogForm, hours: e.target.value })
                  }
                  placeholder="Enter hours"
                  required
                />
              </div>

              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={timeLogForm.log_date}
                  onChange={(e) =>
                    setTimeLogForm({ ...timeLogForm, log_date: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  value={timeLogForm.status}
                  onChange={(e) =>
                    setTimeLogForm({
                      ...timeLogForm,
                      status: e.target.value as any,
                    })
                  }
                >
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div className="form-group">
                <label>Notes *</label>
                <textarea
                  value={timeLogForm.notes}
                  onChange={(e) =>
                    setTimeLogForm({ ...timeLogForm, notes: e.target.value })
                  }
                  placeholder="What did you work on?"
                  rows={4}
                  required
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowTimeLogModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Log Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetailPage;
