// src/app/time-logs/create/page.tsx
"use client";

import { useState } from "react";
import "./create.css";
import { useRouter } from "next/navigation";

export default function CreateTimeLogPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    project_id: "",
    hours: 0,
    notes: "",
    log_date: new Date().toISOString().split("T")[0],
    status: "TODO",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Mock projects - replace with actual data
  const projects = [
    { id: "1", name: "Project Alpha" },
    { id: "2", name: "Project Beta" },
    { id: "3", name: "Project Gamma" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Basic validation
    if (formData.hours <= 0) {
      setError("Hours must be positive");
      setLoading(false);
      return;
    }

    if (!formData.project_id) {
      setError("Please select a project");
      setLoading(false);
      return;
    }

    try {
      // Mock API call - replace with actual fetch
      console.log("Creating time log:", formData);

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Redirect back to time logs page
      router.push("/time-logs");
    } catch (err) {
      setError("Failed to create time log");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-time-log">
      <div className="header">
        <h1>Log Time</h1>
        <button onClick={() => router.back()} className="btn btn-secondary">
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="time-log-form">
        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label htmlFor="project">Project *</label>
          <select
            id="project"
            value={formData.project_id}
            onChange={(e) =>
              setFormData({ ...formData, project_id: e.target.value })
            }
            required
          >
            <option value="">Select a project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="hours">Hours *</label>
            <input
              type="number"
              id="hours"
              step="0.25"
              min="0.25"
              value={formData.hours}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  hours: parseFloat(e.target.value) || 0,
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="date">Date *</label>
            <input
              type="date"
              id="date"
              value={formData.log_date}
              onChange={(e) =>
                setFormData({ ...formData, log_date: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
            >
              <option value="TODO">Todo</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DONE">Done</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            rows={4}
            placeholder="What did you work on?"
          />
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Saving..." : "Save Time Log"}
          </button>
        </div>
      </form>
    </div>
  );
}
