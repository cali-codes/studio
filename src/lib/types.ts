export const TASK_TYPES = ["Assignment", "Discussion", "Reply", "Seminar", "Lab", "Readings"] as const;

export type TaskType = (typeof TASK_TYPES)[number];

export type TaskStatus = "Pending" | "Completed";

export interface Course {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  courseId: string;
  courseName: string;
  weekNumber: number;
  taskType: TaskType;
  dueDate: string;
  status: TaskStatus;
  completionDate?: string;
  points: number;
  score?: number;
  name: string;
  comments?: string;
}
