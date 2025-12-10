// src/components/time-logs/DailyHoursTracker.tsx
"use client";

import { useState, useEffect } from "react";
import "./time-logs.css";

export default function DailyHoursTracker() {
  const [dailyHours, setDailyHours] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDailyHours = async () => {
      try {
        // For now, use mock data
        // Later replace with: const userId = "current-user-id";
        // const today = new Date().toISOString().split("T")[0];
        // const response = await fetch(`/api/time-logs?user_id=${userId}&date=${today}`);

        // Simulate API call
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
