// src/app/time-logs/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import "./time-logs.css";

// Define types
interface TimeLog {
  id: string;
  project_id: string;
  user_id: string;
  hours: number;
  notes?: string;
  log_date: string;
  status: "todo" | "in-progress" | "done";
  created_at: string;
  project?: {
    name: string;
  };
}

type ColumnId = "TODO" | "IN_PROGRESS" | "DONE";

interface Column {
  id: ColumnId;
  title: string;
  logs: TimeLog[];
}

// Helper function to get token
const getToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

// Helper function to map backend status to frontend column
const mapStatusToColumn = (status: string): ColumnId => {
  switch (status) {
    case "todo":
      return "TODO";
    case "in-progress":
      return "IN_PROGRESS";
    case "done":
      return "DONE";
    default:
      return "TODO";
  }
};

// Helper function to map frontend column to backend status
const mapColumnToStatus = (columnId: ColumnId): string => {
  switch (columnId) {
    case "TODO":
      return "todo";
    case "IN_PROGRESS":
      return "in-progress";
    case "DONE":
      return "done";
    default:
      return "todo";
  }
};

// Helper function to map backend status to frontend display status
const mapBackendToDisplayStatus = (status: string): string => {
  switch (status) {
    case "todo":
      return "TODO";
    case "in-progress":
      return "IN_PROGRESS";
    case "done":
      return "DONE";
    default:
      return "TODO";
  }
};

// Helper to find which column a log belongs to
const findColumnIdForLog = (
  columns: Column[],
  logId: string
): ColumnId | null => {
  for (const column of columns) {
    if (column.logs.some((log) => log.id === logId)) {
      return column.id;
    }
  }
  return null;
};

// SortableTimeLogCard Component
function SortableTimeLogCard({
  log,
  onDelete,
}: {
  log: TimeLog;
  onDelete: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: log.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`time-log-card ${isDragging ? "dragging" : ""}`}
    >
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
                onClick={(e) => e.stopPropagation()}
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

// KanbanColumn Component
function KanbanColumn({
  column,
  logs,
  onDelete,
}: {
  column: Column;
  logs: TimeLog[];
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  });

  const getColumnColor = () => {
    switch (column.id) {
      case "TODO":
        return "column-todo";
      case "IN_PROGRESS":
        return "column-in-progress";
      case "DONE":
        return "column-done";
      default:
        return "";
    }
  };

  const totalHours = logs.reduce((sum, log) => sum + log.hours, 0);

  return (
    <div
      ref={setNodeRef}
      className={`kanban-column ${getColumnColor()} ${
        isOver ? "drag-over" : ""
      }`}
    >
      <div className="column-header">
        <div className="column-title">
          <h3>{column.title}</h3>
          <span className="column-count">{logs.length}</span>
        </div>
        <div className="column-hours">{totalHours.toFixed(1)} hrs</div>
      </div>

      <div className="column-content">
        <SortableContext
          items={logs.map((log) => log.id)}
          strategy={verticalListSortingStrategy}
        >
          {logs.length === 0 ? (
            <div className="empty-column">
              <p>No logs</p>
              <p className="drop-hint">Drop here</p>
            </div>
          ) : (
            logs.map((log) => (
              <SortableTimeLogCard key={log.id} log={log} onDelete={onDelete} />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
}

// DailyHoursTracker Component
function DailyHoursTracker() {
  const [dailyHours, setDailyHours] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDailyHours = async () => {
      try {
        // For now, use mock data
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Mock data - today's hours
        const mockHours = 5.5;
        setDailyHours(mockHours);
      } catch (error) {
        console.error("Error fetching daily hours:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDailyHours();
  }, []);

  const getProgressPercentage = () => Math.min((dailyHours / 12) * 100, 100);
  const getProgressColor = () => {
    if (dailyHours >= 12) return "progress-full";
    if (dailyHours >= 8) return "progress-warning";
    return "progress-ok";
  };

  return (
    <div className="daily-hours-tracker">
      <div className="tracker-header">
        <span>Daily Hours: {dailyHours.toFixed(1)} / 12</span>
        {loading && <span className="loading-text">Loading...</span>}
      </div>

      <div className="progress-bar-container">
        <div
          className={`progress-bar ${getProgressColor()}`}
          style={{ width: `${getProgressPercentage()}%` }}
        ></div>
      </div>

      {dailyHours >= 12 && (
        <div className="limit-warning">
          ⚠️ Daily limit reached! You cannot log more hours today.
        </div>
      )}

      {dailyHours >= 8 && dailyHours < 12 && (
        <div className="limit-info">
          ℹ️ You have {dailyHours.toFixed(1)} hours logged. {12 - dailyHours}{" "}
          hours remaining today.
        </div>
      )}
    </div>
  );
}

// TimeLogCard for List View
function TimeLogCardList({
  log,
  onDelete,
}: {
  log: TimeLog;
  onDelete: (id: string) => void;
}) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    const displayStatus = mapBackendToDisplayStatus(status);
    switch (displayStatus) {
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

  return (
    <div className="time-log-card-list">
      <div className="card-content-list">
        <div className="cell project">{log.project?.name || "N/A"}</div>
        <div className="cell date">{formatDate(log.log_date)}</div>
        <div className="cell hours">{log.hours.toFixed(2)} hrs</div>
        <div className="cell status">
          <span className={`status-badge ${getStatusColor(log.status)}`}>
            {mapBackendToDisplayStatus(log.status).replace("_", " ")}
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

// Main Page Component
export default function TimeLogsPage() {
  // State
  const [columns, setColumns] = useState<Column[]>([
    {
      id: "TODO",
      title: "To Do",
      logs: [],
    },
    {
      id: "IN_PROGRESS",
      title: "In Progress",
      logs: [],
    },
    {
      id: "DONE",
      title: "Done",
      logs: [],
    },
  ]);

  const [activeLog, setActiveLog] = useState<TimeLog | null>(null);
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [isLoading, setIsLoading] = useState(true);

  // Initialize sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Mock data with backend status format
  const mockTimeLogs: TimeLog[] = [
    {
      id: "1",
      project_id: "1",
      user_id: "2",
      hours: 8,
      notes: "User authentication implementation",
      log_date: "2024-01-15T00:00:00.000Z",
      status: "done",
      created_at: "2024-01-15T09:00:00.000Z",
      project: { name: "E-commerce Website" },
    },
    {
      id: "2",
      project_id: "1",
      user_id: "2",
      hours: 6,
      notes: "Frontend dashboard design",
      log_date: "2024-01-16T00:00:00.000Z",
      status: "in-progress",
      created_at: "2024-01-16T10:30:00.000Z",
      project: { name: "E-commerce Website" },
    },
    {
      id: "3",
      project_id: "1",
      user_id: "3",
      hours: 7.5,
      notes: "Backend API development",
      log_date: "2024-01-15T00:00:00.000Z",
      status: "done",
      created_at: "2024-01-15T14:20:00.000Z",
      project: { name: "E-commerce Website" },
    },
    {
      id: "4",
      project_id: "1",
      user_id: "2",
      hours: 4,
      notes: "Database schema design",
      log_date: "2024-01-17T00:00:00.000Z",
      status: "todo",
      created_at: "2024-01-17T11:15:00.000Z",
      project: { name: "E-commerce Website" },
    },
    {
      id: "5",
      project_id: "2",
      user_id: "3",
      hours: 5,
      notes: "Mobile UI design",
      log_date: "2024-01-18T00:00:00.000Z",
      status: "in-progress",
      created_at: "2024-01-18T13:45:00.000Z",
      project: { name: "Mobile App Development" },
    },
  ];

  // Load data and organize into columns
  useEffect(() => {
    const loadTimeLogs = async () => {
      setIsLoading(true);
      try {
        const token = getToken();

        if (!token) {
          console.log("No token found, using mock data");
          throw new Error("No authentication token");
        }

        // Try to fetch from API
        const response = await fetch("http://localhost:5000/api/timelogs", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const result = await response.json();
          const apiLogs: TimeLog[] = result.data || [];

          // Organize logs into columns based on status
          const newColumns: Column[] = [
            {
              id: "TODO",
              title: "To Do",
              logs: apiLogs.filter((log) => log.status === "todo"),
            },
            {
              id: "IN_PROGRESS",
              title: "In Progress",
              logs: apiLogs.filter((log) => log.status === "in-progress"),
            },
            {
              id: "DONE",
              title: "Done",
              logs: apiLogs.filter((log) => log.status === "done"),
            },
          ];

          setColumns(newColumns);
        } else {
          console.log("API failed, using mock data");
          throw new Error("API request failed");
        }
      } catch (error) {
        console.error(
          "Error loading time logs from API, using mock data:",
          error
        );

        // Fallback to mock data
        const newColumns: Column[] = [
          {
            id: "TODO",
            title: "To Do",
            logs: mockTimeLogs.filter((log) => log.status === "todo"),
          },
          {
            id: "IN_PROGRESS",
            title: "In Progress",
            logs: mockTimeLogs.filter((log) => log.status === "in-progress"),
          },
          {
            id: "DONE",
            title: "Done",
            logs: mockTimeLogs.filter((log) => log.status === "done"),
          },
        ];

        setColumns(newColumns);
      } finally {
        setIsLoading(false);
      }
    };

    loadTimeLogs();
  }, []);

  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const logId = active.id as string;

    // Find the log in all columns
    let foundLog: TimeLog | null = null;
    for (const column of columns) {
      const log = column.logs.find((l) => l.id === logId);
      if (log) {
        foundLog = log;
        break;
      }
    }

    setActiveLog(foundLog);
  };

  // Handle drag end - FIXED VERSION
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveLog(null);
      return;
    }

    const logId = active.id as string;

    // Determine the target column ID
    let newColumnId: ColumnId | null = null;

    // Check if we're dropping on a column (empty area)
    const columnIds: ColumnId[] = ["TODO", "IN_PROGRESS", "DONE"];
    if (columnIds.includes(over.id as ColumnId)) {
      newColumnId = over.id as ColumnId;
    } else {
      // We're dropping on a card, find which column that card belongs to
      newColumnId = findColumnIdForLog(columns, over.id as string);
    }

    if (!newColumnId) {
      setActiveLog(null);
      return;
    }

    console.log(`Dragging log ${logId} to ${newColumnId}`);

    // Find the current column of the dragged log
    let oldColumnId: ColumnId | null = null;
    let logIndex = -1;
    let movedLog: TimeLog | null = null;

    // Find the log and its current column
    columns.forEach((column) => {
      const index = column.logs.findIndex((log) => log.id === logId);
      if (index !== -1) {
        oldColumnId = column.id;
        logIndex = index;
        movedLog = column.logs[index];
      }
    });

    if (!oldColumnId || !movedLog || oldColumnId === newColumnId) {
      setActiveLog(null);
      return;
    }

    // Map frontend column to backend status
    const backendStatus = mapColumnToStatus(newColumnId);

    // Create a deep copy of columns for optimistic update
    const newColumns = columns.map((column) => ({
      ...column,
      logs: [...column.logs],
    }));

    // Find column indices
    const oldColumnIndex = newColumns.findIndex(
      (col) => col.id === oldColumnId
    );
    const newColumnIndex = newColumns.findIndex(
      (col) => col.id === newColumnId
    );

    if (oldColumnIndex === -1 || newColumnIndex === -1) {
      setActiveLog(null);
      return;
    }

    // Remove from old column and add to new column
    const [removedLog] = newColumns[oldColumnIndex].logs.splice(logIndex, 1);
    // Update the log's status for display
    const updatedLog = {
      ...removedLog,
      status: backendStatus as "todo" | "in-progress" | "done",
    };
    // Add to the end of the new column
    newColumns[newColumnIndex].logs.push(updatedLog);

    // Update state (optimistic update)
    setColumns(newColumns);
    setActiveLog(null);

    // Update via API
    try {
      const token = getToken();
      const response = await fetch(
        `http://localhost:5000/api/time-logs/${logId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: backendStatus,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update status: ${errorText}`);
      }

      const result = await response.json();
      console.log(`Status updated for log ${logId}: ${newColumnId}`, result);
    } catch (error) {
      console.error("Error updating status:", error);

      // Revert optimistic update on error
      const revertedColumns = columns.map((column) => ({
        ...column,
        logs: [...column.logs],
      }));
      setColumns(revertedColumns);

      alert(
        `Failed to update status: ${
          error instanceof Error ? error.message : "Unknown error"
        }. Please try again.`
      );
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this time log?")) {
      return;
    }

    try {
      const token = getToken();

      // Remove from UI first (optimistic update)
      const newColumns = columns.map((column) => ({
        ...column,
        logs: column.logs.filter((log) => log.id !== id),
      }));
      setColumns(newColumns);

      // Try API call
      const response = await fetch(`http://localhost:5000/api/timelogs/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete");
      }

      console.log(`Deleted time log ${id}`);
    } catch (error) {
      console.error("Error deleting time log:", error);

      // Revert UI changes on error
      const loadTimeLogsAgain = async () => {
        try {
          const token = getToken();
          const response = await fetch("http://localhost:5000/api/timelogs", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const result = await response.json();
            const apiLogs: TimeLog[] = result.data || [];

            const newColumns: Column[] = [
              {
                id: "TODO",
                title: "To Do",
                logs: apiLogs.filter((log) => log.status === "todo"),
              },
              {
                id: "IN_PROGRESS",
                title: "In Progress",
                logs: apiLogs.filter((log) => log.status === "in-progress"),
              },
              {
                id: "DONE",
                title: "Done",
                logs: apiLogs.filter((log) => log.status === "done"),
              },
            ];

            setColumns(newColumns);
          }
        } catch (err) {
          console.error("Error reloading data:", err);
        }
      };

      loadTimeLogsAgain();
      alert("Failed to delete time log. Please try again.");
    }
  };

  // Get all logs count
  const getAllLogs = () => {
    return columns.reduce(
      (allLogs, column) => [...allLogs, ...column.logs],
      [] as TimeLog[]
    );
  };

  const allLogs = getAllLogs();
  const totalHours = allLogs.reduce((sum, log) => sum + log.hours, 0);

  return (
    <div className="time-logs-container">
      <div className="time-logs-header">
        <div>
          <h1>Time Tracking</h1>
          <p className="subtitle">Drag & drop to update status</p>
        </div>
        <div className="header-actions">
          <div className="view-toggle">
            <button
              className={`view-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
            >
              📋 List
            </button>
            <button
              className={`view-btn ${viewMode === "kanban" ? "active" : ""}`}
              onClick={() => setViewMode("kanban")}
            >
              🗂️ Kanban
            </button>
          </div>
          <button
            className="btn btn-secondary"
            onClick={() => console.log("Export clicked")}
          >
            Export
          </button>
          <Link href="/time-logs/create" className="btn btn-primary">
            + Log Time
          </Link>
        </div>
      </div>

      <div className="daily-summary">
        <h3>Today's Summary</h3>
        <DailyHoursTracker />
      </div>

      <div className="stats-summary">
        <div className="stat-card">
          <div className="stat-value">{allLogs.length}</div>
          <div className="stat-label">Total Logs</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalHours.toFixed(1)}</div>
          <div className="stat-label">Total Hours</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {(totalHours / allLogs.length || 0).toFixed(1)}
          </div>
          <div className="stat-label">Avg Hours/Log</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {columns.find((c) => c.id === "DONE")?.logs.length || 0}
          </div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading time logs...</p>
        </div>
      ) : viewMode === "kanban" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="kanban-board">
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                logs={column.logs}
                onDelete={handleDelete}
              />
            ))}
          </div>

          <DragOverlay>
            {activeLog && (
              <div className="dragging-overlay">
                <div className="time-log-card dragging">
                  <div className="card-drag-handle">⋮⋮</div>
                  <div className="card-content">
                    <div className="card-header">
                      <span className="project-name">
                        {activeLog.project?.name || "N/A"}
                      </span>
                      <span className="hours-badge">
                        {activeLog.hours.toFixed(1)}h
                      </span>
                    </div>
                    <div className="card-body">
                      <p className="notes">
                        {activeLog.notes || "No description"}
                      </p>
                      <div className="card-footer">
                        <span className="date">
                          {new Date(activeLog.log_date).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="list-view">
          <div className="list-header">
            <div className="header-cell">Project</div>
            <div className="header-cell">Date</div>
            <div className="header-cell">Hours</div>
            <div className="header-cell">Status</div>
            <div className="header-cell">Notes</div>
            <div className="header-cell">Actions</div>
          </div>
          {allLogs.length === 0 ? (
            <div className="empty-state">
              <p>No time logs found.</p>
              <p>Start by creating your first time log!</p>
            </div>
          ) : (
            allLogs.map((log) => (
              <TimeLogCardList key={log.id} log={log} onDelete={handleDelete} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
