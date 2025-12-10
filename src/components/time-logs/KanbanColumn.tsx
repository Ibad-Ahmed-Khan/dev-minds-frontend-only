// src/components/time-logs/SortableTimeLogCard.tsx
"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import TimeLogCard from "@/components/time-logs/TimeLogCard";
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

interface SortableTimeLogCardProps {
  log: TimeLog;
  onDelete: (id: string) => void;
}

export function SortableTimeLogCard({
  log,
  onDelete,
}: SortableTimeLogCardProps) {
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

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`sortable-item ${isDragging ? "dragging" : ""}`}
    >
      <TimeLogCard log={log} onDelete={onDelete} />
    </div>
  );
}
