// src/components/time-logs/TimeLogForm.tsx - FIXED VERSION
"use client";

import { useState } from "react";
import { validateTimeLog, checkDailyHours } from "@/utils/timeLogValidation";
import { useRouter } from "next/navigation";
import "./time-logs.css";

interface TimeLogFormProps {
  initialData?: {
    id?: string;
    project_id: string;
    hours: number;
    notes: string;
    log_date: string;
    status: "TODO" | "IN_PROGRESS" | "DONE";
  };
  projects: Array<{ id: string; name: string }>;
  userId: string;
}

export default function TimeLogForm({
  initialData,
  projects,
  userId,
}: TimeLogFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    project_id: initialData?.project_id || "",
    hours: initialData?.hours || 0,
    notes: initialData?.notes || "",
    log_date: initialData?.log_date || new Date().toISOString().split("T")[0],
    status: initialData?.status || "TODO",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({}); // Clear previous errors

    // Validate form data
    const validationErrors = validateTimeLog(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    // Check daily hours limit
    const hoursCheck = await checkDailyHours(
      userId,
      formData.log_date,
      formData.hours,
      initialData?.id // Pass the log ID if editing
    );

    if (!hoursCheck.valid) {
      setErrors({ hours: hoursCheck.message || "Daily hours limit exceeded" });
      setLoading(false);
      return;
    }

    try {
      const url = initialData?.id
        ? `/api/time-logs/${initialData.id}`
        : "/api/time-logs";

      const method = initialData?.id ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, user_id: userId }),
      });

      if (response.ok) {
        router.push("/time-logs");
        router.refresh();
      } else {
        const error = await response.json();
        setErrors({ general: error.message || "An error occurred" });
      }
    } catch (error) {
      console.error("Error saving time log:", error);
      setErrors({ general: "An error occurred. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (
      !initialData?.id ||
      !confirm("Are you sure you want to delete this time log?")
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/time-logs/${initialData.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/time-logs");
        router.refresh();
      } else {
        const error = await response.json();
        setErrors({ general: error.message || "Failed to delete time log" });
      }
    } catch (error) {
      console.error("Error deleting time log:", error);
      setErrors({ general: "Failed to delete time log" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="time-log-form">
      <div className="form-group">
        <label htmlFor="project_id">Project *</label>
        <select
          id="project_id"
          value={formData.project_id}
          onChange={(e) =>
            setFormData({ ...formData, project_id: e.target.value })
          }
          required
          className={errors.project_id ? "error-border" : ""}
        >
          <option value="">Select a project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        {errors.project_id && (
          <span className="error">{errors.project_id}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="hours">Hours *</label>
        <input
          type="number"
          id="hours"
          step="0.25"
          min="0.25"
          max="12"
          value={formData.hours || ""}
          onChange={(e) =>
            setFormData({ ...formData, hours: parseFloat(e.target.value) || 0 })
          }
          required
          className={errors.hours ? "error-border" : ""}
        />
        {errors.hours && <span className="error">{errors.hours}</span>}
        <small className="hint">Maximum 12 hours per day</small>
      </div>

      <div className="form-group">
        <label htmlFor="log_date">Date *</label>
        <input
          type="date"
          id="log_date"
          value={formData.log_date}
          onChange={(e) =>
            setFormData({ ...formData, log_date: e.target.value })
          }
          required
          max={new Date().toISOString().split("T")[0]}
        />
      </div>

      <div className="form-group">
        <label htmlFor="status">Status</label>
        <select
          id="status"
          value={formData.status}
          onChange={(e) =>
            setFormData({ ...formData, status: e.target.value as any })
          }
        >
          <option value="TODO">Todo</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={4}
          placeholder="What did you work on?"
        />
      </div>

      {errors.general && (
        <div className="error-message general-error">{errors.general}</div>
      )}

      <div className="form-actions">
        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? "Saving..." : initialData?.id ? "Update" : "Save"}
        </button>

        {initialData?.id && (
          <button
            type="button"
            onClick={handleDelete}
            className="btn btn-danger"
            disabled={loading}
          >
            Delete
          </button>
        )}

        <button
          type="button"
          onClick={() => router.back()}
          className="btn btn-secondary"
          disabled={loading}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
