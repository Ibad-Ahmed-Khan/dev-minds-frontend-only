"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Link from "next/link";
import "./projects.css";

interface Project {
  _id: string;
  name: string;
  description: string;
  billing_rate: number;
  status: "active" | "completed" | "archived";
  created_by: {
    _id: string;
    name: string;
    email: string;
  };
  created_at: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
}

const ProjectsPage = () => {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    billing_rate: "",
    status: "active",
  });

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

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
      await loadProjects(token);
    } catch (error) {
      console.error("Error:", error);
      router.push("/login");
    }
  };

  const loadProjects = async (token: string) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setProjects(response.data.data);
      }
    } catch (error) {
      console.error("Error loading projects:", error);
      showNotification("error", "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || user.role !== "admin") {
      showNotification("error", "Only admins can create projects");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/projects`,
        {
          ...formData,
          billing_rate: Number(formData.billing_rate),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setProjects([response.data.data, ...projects]);
        setShowCreateModal(false);
        setFormData({
          name: "",
          description: "",
          billing_rate: "",
          status: "active",
        });
        showNotification("success", "Project created successfully!");
      }
    } catch (error: any) {
      console.error("Error creating project:", error);
      showNotification(
        "error",
        error.response?.data?.message || "Failed to create project"
      );
    }
  };

  const handleArchiveProject = async (projectId: string) => {
    if (!window.confirm("Are you sure you want to archive this project?")) {
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    try {
      const response = await axios.delete(`${API_URL}/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setProjects(
          projects.map((project) =>
            project._id === projectId
              ? { ...project, status: "archived" }
              : project
          )
        );
        showNotification("success", "Project archived successfully!");
      }
    } catch (error: any) {
      console.error("Error archiving project:", error);
      showNotification(
        "error",
        error.response?.data?.message || "Failed to archive project"
      );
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
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "status-active";
      case "completed":
        return "status-completed";
      case "archived":
        return "status-archived";
      default:
        return "";
    }
  };

  if (loading) {
    return (
      <div className="projects-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="projects-container">
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <header className="projects-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Projects</h1>
            <p>Manage and track all your projects</p>
          </div>
          {user?.role === "admin" && (
            <button
              className="create-btn"
              onClick={() => setShowCreateModal(true)}
            >
              <span>➕</span> Create Project
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="projects-main">
        {/* Stats */}
        <div className="projects-stats">
          <div className="stat">
            <span className="stat-number">{projects.length}</span>
            <span className="stat-label">Total Projects</span>
          </div>
          <div className="stat">
            <span className="stat-number">
              {projects.filter((p) => p.status === "active").length}
            </span>
            <span className="stat-label">Active</span>
          </div>
          <div className="stat">
            <span className="stat-number">
              {projects.filter((p) => p.status === "completed").length}
            </span>
            <span className="stat-label">Completed</span>
          </div>
          <div className="stat">
            <span className="stat-number">
              {formatCurrency(
                projects.reduce(
                  (sum, project) => sum + project.billing_rate * 40,
                  0
                )
              )}
            </span>
            <span className="stat-label">Estimated Revenue</span>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="projects-grid">
          {projects.length === 0 ? (
            <div className="empty-state">
              <p>No projects found. Create your first project!</p>
            </div>
          ) : (
            projects.map((project, i) => (
              <div key={i} className="project-card">
                <div className="project-header">
                  <h3 className="project-name">{project.name}</h3>
                  <span
                    className={`status-badge ${getStatusColor(project.status)}`}
                  >
                    {project.status}
                  </span>
                </div>

                <p className="project-description">
                  {project.description.length > 100
                    ? `${project.description.substring(0, 100)}...`
                    : project.description}
                </p>

                <div className="project-details">
                  <div className="detail">
                    <span className="detail-label">Rate:</span>
                    <span className="detail-value">
                      {formatCurrency(project.billing_rate)}/hr
                    </span>
                  </div>
                  <div className="detail">
                    <span className="detail-label">Created:</span>
                    <span className="detail-value">
                      {formatDate(project.created_at)}
                    </span>
                  </div>
                  <div className="detail">
                    <span className="detail-label">By:</span>
                    <span className="detail-value">
                      {project.created_by.name}
                    </span>
                  </div>
                </div>

                <div className="project-actions">
                  <Link
                    href={`/projects/${project._id}`}
                    className="action-btn view"
                  >
                    <span>👁️</span> View Details
                  </Link>

                  {user?.role === "admin" && project.status !== "archived" && (
                    <button
                      className="action-btn archive"
                      onClick={() => handleArchiveProject(project._id)}
                    >
                      <span>🗑️</span> Archive
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Create New Project</h2>
              <button
                className="close-btn"
                onClick={() => setShowCreateModal(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter project name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Enter project description"
                  rows={3}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Billing Rate ($/hr) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.billing_rate}
                    onChange={(e) =>
                      setFormData({ ...formData, billing_rate: e.target.value })
                    }
                    placeholder="50.00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        status: e.target.value as any,
                      })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
