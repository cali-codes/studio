"use client";

import { useData } from "@/context/data-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Task } from "@/lib/types";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { format, isSameDay } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function CalendarPage() {
  const { tasks } = useData();
  const [date, setDate] = useState<Date | undefined>(new Date());

  const selectedDayTasks = tasks.filter(
    (task) =>
      (task.dueDate && isSameDay(new Date(task.dueDate), date || new Date())) ||
      (task.completionDate && isSameDay(new Date(task.completionDate), date || new Date()))
  );

  const DayContent = ({ date }: { date: Date }) => {
    const tasksForDay = tasks.filter(
      (task) =>
        (task.dueDate && isSameDay(new Date(task.dueDate), date)) ||
        (task.completionDate && isSameDay(new Date(task.completionDate), date))
    );

    const hasDueDate = tasksForDay.some(task => task.dueDate && isSameDay(new Date(task.dueDate), date));
    const hasCompletionDate = tasksForDay.some(task => task.completionDate && isSameDay(new Date(task.completionDate), date));

    return (
      <div className="relative h-full w-full">
        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            {date.getDate()}
        </span>
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1">
            {hasDueDate && <div className="h-1 w-1 rounded-full bg-destructive"></div>}
            {hasCompletionDate && <div className="h-1 w-1 rounded-full bg-primary"></div>}
        </div>
      </div>
    );
  };

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          My Calendar
        </h1>
        <p className="text-muted-foreground">
          View your task deadlines and completion dates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-2">
           <CardContent className="p-0">
             <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="w-full"
                components={{
                    DayContent: DayContent
                }}
             />
           </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Tasks for {date ? format(date, "PPP") : "Today"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedDayTasks.length > 0 ? (
                selectedDayTasks.map(task => (
                    <div key={task.id} className="p-4 rounded-lg bg-secondary">
                        <p className="font-semibold">{task.name}</p>
                        <p className="text-sm text-muted-foreground">{task.courseName}</p>
                        {task.dueDate && isSameDay(new Date(task.dueDate), date || new Date()) && (
                            <Badge variant="destructive" className="mt-2">Due Date</Badge>
                        )}
                        {task.completionDate && isSameDay(new Date(task.completionDate), date || new Date()) && (
                            <Badge variant="default" className="mt-2">Completed</Badge>
                        )}
                    </div>
                ))
            ) : (
                <p className="text-muted-foreground">No tasks for this day.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
