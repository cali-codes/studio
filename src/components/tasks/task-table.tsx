"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Task } from "@/lib/types";
import { Checkbox } from "../ui/checkbox";
import { useData } from "@/context/data-context";
import { format } from "date-fns";
import { TaskActions } from "./task-actions";
import { useState } from "react";
import { TaskForm } from "./task-form";
import { Badge } from "../ui/badge";

type TaskTableProps = {
  tasks: Task[];
  courseId: string;
};

export function TaskTable({ tasks, courseId }: TaskTableProps) {
  const { updateTask } = useData();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | undefined>(undefined);

  const handleStatusChange = (task: Task, checked: boolean) => {
    const newStatus = checked ? "Completed" : "Pending";
    const completionDate = checked ? format(new Date(), 'yyyy-MM-dd') : undefined;
    updateTask({ ...task, status: newStatus, completionDate });
  };
  
  const handleEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const getStatusBadgeVariant = (status: string) => {
    return status === 'Completed' ? 'default' : 'secondary';
  }

  return (
    <>
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">Status</TableHead>
              <TableHead>Task</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Points</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Comments</TableHead>
              <TableHead className="w-[50px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    <Checkbox
                      checked={task.status === "Completed"}
                      onCheckedChange={(checked) =>
                        handleStatusChange(task, !!checked)
                      }
                      aria-label="Mark task as complete"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{task.name}</TableCell>
                   <TableCell>
                    <Badge variant={getStatusBadgeVariant(task.status)}>
                      {task.taskType}
                    </Badge>
                  </TableCell>
                  <TableCell>{format(new Date(task.dueDate), "PP")}</TableCell>
                  <TableCell>{task.points}</TableCell>
                  <TableCell>
                    {task.score !== undefined ? `${task.score}/${task.points}` : "N/A"}
                  </TableCell>
                  <TableCell>{task.comments}</TableCell>
                  <TableCell>
                    <TaskActions taskId={task.id} onEdit={() => handleEdit(task)} />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  No tasks found for this course.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {isFormOpen && (
        <TaskForm 
            courseId={courseId} 
            open={isFormOpen} 
            setOpen={(isOpen) => {
                if(!isOpen) setTaskToEdit(undefined);
                setIsFormOpen(isOpen);
            }} 
            taskToEdit={taskToEdit} 
        />
      )}
    </>
  );
}
