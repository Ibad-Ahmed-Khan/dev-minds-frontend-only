// src/utils/timeLogValidation.ts
interface TimeLogData {
  project_id: string;
  hours: number;
  log_date: string;
  status: string;
}

export function validateTimeLog(data: TimeLogData): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.project_id) {
    errors.project_id = "Project is required";
  }

  if (!data.hours || data.hours <= 0) {
    errors.hours = "Hours must be a positive number";
  }

  if (data.hours > 24) {
    errors.hours = "Hours cannot exceed 24";
  }

  if (!data.log_date) {
    errors.log_date = "Date is required";
  }

  return errors;
}

export async function checkDailyHours(
  userId: string,
  date: string,
  newHours: number,
  excludeLogId?: string
): Promise<{ valid: boolean; message: string }> {
  try {
    // Fetch existing logs for the user on this date
    const response = await fetch(
      `/api/time-logs?user_id=${userId}&date=${date}${
        excludeLogId ? `&exclude=${excludeLogId}` : ""
      }`
    );

    if (response.ok) {
      const existingLogs = await response.json();

      // Filter out the excluded log if editing
      const filteredLogs = excludeLogId
        ? existingLogs.filter((log: any) => log.id !== excludeLogId)
        : existingLogs;

      const totalHours =
        filteredLogs.reduce((sum: number, log: any) => sum + log.hours, 0) +
        newHours;

      if (totalHours > 12) {
        return {
          valid: false,
          message: `Daily hours limit (12) exceeded. You already have ${(
            totalHours - newHours
          ).toFixed(1)} hours logged.`,
        };
      }
    }

    return {
      valid: true,
      message: "",
    };
  } catch (error) {
    console.error("Error checking daily hours:", error);
    return {
      valid: true,
      message: "",
    }; // Fail open for better UX
  }
}
