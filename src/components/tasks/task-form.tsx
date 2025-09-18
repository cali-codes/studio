"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useData } from "@/context/data-context";
import { useToast } from "@/hooks/use-toast";
import { Task, TASK_TYPES, TaskType } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "../ui/date-picker";
import { format } from "date-fns";
import React from 'react';
import { Textarea } from "../ui/textarea";

const formSchema = z.object({
  name: z.string().min(1, "Task name is required"),
  weekNumber: z.coerce.number().min(1).max(10),
  taskType: z.enum(TASK_TYPES),
  dueDate: z.date(),
  points: z.coerce.number().min(0),
  score: z.coerce.number().min(0).optional(),
  comments: z.string().optional(),
});

type TaskFormProps = {
  courseId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  taskToEdit?: Task;
};

export function TaskForm({ courseId, open, setOpen, taskToEdit }: TaskFormProps) {
  const { addTask, updateTask, getCourseById } = useData();
  const { toast } = useToast();
  const course = getCourseById(courseId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: taskToEdit
      ? {
          name: taskToEdit.name,
          weekNumber: taskToEdit.weekNumber,
          taskType: taskToEdit.taskType,
          dueDate: new Date(taskToEdit.dueDate),
          points: taskToEdit.points,
          score: taskToEdit.score,
          comments: taskToEdit.comments,
        }
      : {
          name: "",
          weekNumber: 1,
          taskType: "Assignment",
          points: 50,
          comments: "",
        },
  });
  
  const scoreMax = form.watch('points');
  const taskType = form.watch('taskType');

  React.useEffect(() => {
    if (taskType === 'Reading') {
      form.setValue('points', 0);
    }
  }, [taskType, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    const taskData = {
      ...values,
      dueDate: format(values.dueDate, 'yyyy-MM-dd'),
      courseId,
    };

    if (taskToEdit) {
        const updatedTask = {
            ...taskToEdit,
            ...taskData
        };
      updateTask(updatedTask);
      toast({
        title: "Task Updated",
        description: `"${values.name}" has been updated.`,
      });
    } else {
        const newTask = {
            ...taskData,
            status: 'Pending' as const,
        }
      addTask(newTask);
      toast({
        title: "Task Added",
        description: `"${values.name}" has been added to ${course?.name}.`,
      });
    }

    form.reset();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{taskToEdit ? "Edit Task" : "Add New Task"}</DialogTitle>
          <DialogDescription>
            {taskToEdit ? "Update the details for this task." : `Add a new task for ${course?.name}.`}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Name</FormLabel>
                  <FormControl>
                    <Input spellCheck="true" placeholder="e.g. Mid-term paper" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="weekNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Week Number</FormLabel>
                    <FormControl>
                      <Input spellCheck="true" type="number" min="1" max="10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="taskType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a task type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TASK_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Due Date</FormLabel>
                  <FormControl>
                    <DatePicker value={field.value} onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="points"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Points</FormLabel>
                    <FormControl>
                      <Input spellCheck="true" type="number" min="0" {...field} disabled={taskType === 'Reading'} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Score (out of {scoreMax || '...'})</FormLabel>
                    <FormControl>
                      <Input spellCheck="true" type="number" min="0" max={scoreMax} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="comments"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comments</FormLabel>
                  <FormControl>
                    <Textarea
                      spellCheck="true"
                      placeholder="Add any comments or notes for this task..."
                      className="resize-y"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />


            <DialogFooter>
              <Button type="submit">{taskToEdit ? "Save Changes" : "Add Task"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
