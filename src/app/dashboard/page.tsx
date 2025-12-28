"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Navbar from "@/components/Navbar/Navbar";
import "./dashboard.css";

interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "employee";
  createdAt: string;
}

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
}

interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalHours: number;
  pendingTasks: number;
  totalRevenue: number;
}

const Dashboard = () => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [timeLogs, setTimeLogs] = useState<TimeLog[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalProjects: 0,
    activeProjects: 0,
    totalHours: 0,
    pendingTasks: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  // Check authentication and load data
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      router.push("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      loadDashboardData(token);
    } catch (error) {
      console.error("Error parsing user data:", error);
      router.push("/login");
    }
  }, [router]);

  // Load dashboard data
  const loadDashboardData = async (token: string) => {
    try {
      setLoading(true);

      // Load projects
      const projectsResponse = await axios.get(`${API_URL}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (projectsResponse.data.success) {
        const projectsData = projectsResponse.data.data;
        setProjects(projectsData);
        calculateStats(projectsData);
      }

      // Load time logs if employee
      if (user?.role === "employee") {
        const logsResponse = await axios.get(`${API_URL}/time-logs/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (logsResponse.data.success) {
          setTimeLogs(logsResponse.data.data);
        }
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      showNotification("error", "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // Calculate dashboard statistics
  const calculateStats = (projectsData: Project[]) => {
    const totalProjects = projectsData.length;
    const activeProjects = projectsData.filter(
      (p) => p.status === "active"
    ).length;
    const totalHours = projectsData.reduce((sum, project) => {
      // Mock hours - replace with actual time logs
      return sum + 40;
    }, 0);
    const pendingTasks = timeLogs.filter((t) => t.status === "todo").length;
    const totalRevenue = projectsData.reduce((sum, project) => {
      return sum + project.billing_rate * 40; // Mock 40 hours per project
    }, 0);

    setStats({
      totalProjects,
      activeProjects,
      totalHours,
      pendingTasks,
      totalRevenue,
    });
  };

  // Show notification
  const showNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  // Handle create project
  const handleCreateProject = () => {
    router.push("/projects/create");
  };

  // Handle view project details
  const handleViewProject = (projectId: string) => {
    router.push(`/projects/${projectId}`);
  };

  // Handle time entry submission
  const handleTimeEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const timeEntry = {
      project_id: formData.get("project"),
      hours: parseFloat(formData.get("hours") as string),
      date: formData.get("date"),
      status: formData.get("status"),
      notes: formData.get("notes"),
    };

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(`${API_URL}/time-logs`, timeEntry, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        showNotification("success", "Time entry submitted successfully!");
        form.reset();
        // Refresh time logs
        loadDashboardData(token || "");
      }
    } catch (error) {
      showNotification("error", "Failed to submit time entry");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <main className="dashboard-main">
        {/* Welcome Section */}
        <section className="welcome-section">
          <div className="welcome-content">
            <h1>
              Welcome back, {user?.name}!
              <span className={`role-badge ${user?.role}`}>{user?.role}</span>
            </h1>
            <p>
              {user?.role === "admin"
                ? "Manage your projects, track time, and view billing summaries."
                : "Track your time, view assigned projects, and submit time entries."}
            </p>
            <div className="quick-actions">
              {user?.role === "admin" && (
                <button
                  className="quick-action-btn primary"
                  onClick={handleCreateProject}
                >
                  <span>➕</span>
                  Create Project
                </button>
              )}
              <button
                className="quick-action-btn secondary"
                onClick={() => router.push("/projects")}
              >
                <span>📁</span>
                View All Projects
              </button>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon projects">📁</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalProjects}</div>
              <div className="stat-label">Total Projects</div>
              {stats.activeProjects > 0 && (
                <div className="stat-subtext">
                  {stats.activeProjects} active
                </div>
              )}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon hours">⏱️</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalHours}</div>
              <div className="stat-label">Hours Logged</div>
              <div className="stat-subtext">This month</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pending">⏳</div>
            <div className="stat-content">
              <div className="stat-value">{stats.pendingTasks}</div>
              <div className="stat-label">Pending Tasks</div>
              <div className="stat-subtext">Need attention</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon revenue">💰</div>
            <div className="stat-content">
              <div className="stat-value">
                {formatCurrency(stats.totalRevenue)}
              </div>
              <div className="stat-label">Total Revenue</div>
              <div className="stat-subtext">Estimated</div>
            </div>
          </div>
        </div>

        {/* Recent Projects Section */}
        <section className="projects-section">
          <div className="section-header">
            <h2>Recent Projects</h2>
            <button
              className="view-all-btn"
              onClick={() => router.push("/projects")}
            >
              View All
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="empty-state">
              <p>No projects found.</p>
              {user?.role === "admin" && (
                <button className="create-btn" onClick={handleCreateProject}>
                  Create Your First Project
                </button>
              )}
            </div>
          ) : (
            <div className="projects-grid">
              {projects.slice(0, 6).map((project, index) => (
                <div
                  key={index}
                  className="project-card"
                  onClick={() => handleViewProject(project.id)}
                >
                  <div className="project-header">
                    <h3 className="project-title">{project.name}</h3>
                    <span className={`project-status status-${project.status}`}>
                      {project.status}
                    </span>
                  </div>
                  <p className="project-description">
                    {project.description.substring(0, 100)}
                    {project.description.length > 100 && "..."}
                  </p>
                  <div className="project-footer">
                    <div className="project-rate">
                      {formatCurrency(project.billing_rate)}/hr
                    </div>
                    <div className="project-author">
                      By: {project.created_by.name}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Admin Dashboard */}
        {user?.role === "admin" && (
          <>
            {/* Quick Stats */}
            <section className="admin-stats">
              <h2>Project Overview</h2>
              <div className="status-cards">
                <div className="status-card active">
                  <div className="status-count">{stats.activeProjects}</div>
                  <div className="status-label">Active Projects</div>
                </div>
                <div className="status-card completed">
                  <div className="status-count">
                    {projects.filter((p) => p.status === "completed").length}
                  </div>
                  <div className="status-label">Completed</div>
                </div>
                <div className="status-card archived">
                  <div className="status-count">
                    {projects.filter((p) => p.status === "archived").length}
                  </div>
                  <div className="status-label">Archived</div>
                </div>
              </div>
            </section>
          </>
        )}

        {/* Employee Dashboard */}
        {user?.role === "employee" && (
          <>
            {/* Time Entry Form */}
            <section className="time-entry-section">
              <div className="section-header">
                <h2>Log Time</h2>
              </div>
              <form onSubmit={handleTimeEntry} className="time-entry-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="project">Project</label>
                    <select
                      id="project"
                      name="project"
                      required
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Select Project
                      </option>
                      {projects
                        .filter((p) => p.status === "active")
                        .map((project, index) => (
                          <option key={index} value={project.id}>
                            {project.name} (
                            {formatCurrency(project.billing_rate)}/hr)
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="hours">Hours</label>
                    <input
                      id="hours"
                      name="hours"
                      type="number"
                      min="0.5"
                      max="12"
                      step="0.5"
                      defaultValue="8"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="date">Date</label>
                    <input
                      id="date"
                      name="date"
                      type="date"
                      defaultValue={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="status">Status</label>
                    <select id="status" name="status" defaultValue="done">
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="notes">Notes</label>
                  <textarea
                    id="notes"
                    name="notes"
                    placeholder="What did you work on?"
                    rows={3}
                    required
                  />
                </div>

                <button type="submit" className="submit-btn">
                  <span>💾</span>
                  Submit Time Entry
                </button>
              </form>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

// Helper functions
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

export default Dashboard;
