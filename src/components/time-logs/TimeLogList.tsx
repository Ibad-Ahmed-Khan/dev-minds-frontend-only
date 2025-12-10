// src/components/time-logs/TimeLogList.tsx
import TimeLogCard from "./TimeLogCard";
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

interface TimeLogListProps {
  timeLogs: TimeLog[];
}

export default function TimeLogList({ timeLogs }: TimeLogListProps) {
  if (!timeLogs || timeLogs.length === 0) {
    return (
      <div className="empty-state">
        <p>No time logs found.</p>
        <p>Start by creating your first time log!</p>
      </div>
    );
  }

  return (
    <div className="time-log-list">
      <div className="list-header">
        <div className="header-cell">Project</div>
        <div className="header-cell">Date</div>
        <div className="header-cell">Hours</div>
        <div className="header-cell">Status</div>
        <div className="header-cell">Notes</div>
        <div className="header-cell">Actions</div>
      </div>

      {timeLogs.map((log) => (
        <TimeLogCard key={log.id} log={log} />
      ))}
    </div>
  );
}
