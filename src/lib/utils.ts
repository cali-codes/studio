import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Task } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateGrade(tasks: Task[]): number {
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed" && task.score != null && task.weight != null
  );

  if (completedTasks.length === 0) {
    return 100;
  }

  const totalWeightedScore = completedTasks.reduce((acc, task) => {
    return acc + (task.score! / 100) * (task.weight! * 100);
  }, 0);

  const totalWeight = completedTasks.reduce((acc, task) => {
    return acc + task.weight!;
  }, 0);
  
  if (totalWeight === 0) {
    return 100;
  }

  return totalWeightedScore / totalWeight;
}
