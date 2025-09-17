import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Task } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateGrade(tasks: Task[]): number {
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed" && task.score != null
  );

  if (completedTasks.length === 0) {
    return 100;
  }

  const totalPointsEarned = completedTasks.reduce((acc, task) => {
    return acc + (task.score! / task.points) * task.points;
  }, 0);

  const totalPointsPossible = completedTasks.reduce((acc, task) => {
    return acc + task.points;
  }, 0);
  
  if (totalPointsPossible === 0) {
    return 100;
  }

  return (totalPointsEarned / totalPointsPossible) * 100;
}

export function calculateTotalGrade(tasks: Task[]): number {
    const completedTasks = tasks.filter(t => t.status === 'Completed' && t.score !== undefined);
    if (completedTasks.length === 0) return 100;
  
    const totalPointsEarned = completedTasks.reduce((sum, task) => sum + task.score!, 0);
    const totalPointsPossible = completedTasks.reduce((sum, task) => sum + task.points, 0);
  
    if (totalPointsPossible === 0) return 100;
  
    return (totalPointsEarned / totalPointsPossible) * 100;
}

export function calculateTotalPoints(tasks: Task[]): number {
    return tasks.reduce((sum, task) => sum + task.points, 0);
}
