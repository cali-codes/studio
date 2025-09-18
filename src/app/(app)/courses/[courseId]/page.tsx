"use client";

import { useData } from "@/context/data-context";
import { notFound } from "next/navigation";
import { TaskTable } from "@/components/tasks/task-table";
import { calculateGrade } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { useState, use } from "react";
import { TaskForm } from "@/components/tasks/task-form";
import { WhatIfAnalysis } from "@/components/tasks/what-if-analysis";
import { Separator } from "@/components/ui/separator";
import { SuggestTasks } from "@/components/tasks/suggest-tasks";

export default function CourseDetailPage({
  params,
}: {
  params: { courseId: string };
}) {
  const { getCourseById, getTasksByCourse } = useData();
  const [isAddTaskFormOpen, setIsAddTaskFormOpen] = useState(false);

  // The `use` hook is now used to resolve the `params` promise
  const resolvedParams = use(Promise.resolve(params));

  const course = getCourseById(resolvedParams.courseId);
  if (!course) {
    notFound();
  }

  const tasks = getTasksByCourse(resolvedParams.courseId);
  const currentGrade = calculateGrade(tasks);
  const pendingTasks = tasks.filter(task => task.status === 'Pending');

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">{course.name}</h1>
          <p className="text-muted-foreground">
            Track and manage your tasks and grades for this course.
          </p>
        </div>
        <Card className="mt-4 md:mt-0">
          <CardHeader className="p-4">
            <CardTitle className="text-center">
              <span className="text-sm font-medium text-muted-foreground">Current Grade</span>
              <div className="text-4xl font-bold text-primary">{currentGrade.toFixed(2)}%</div>
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="mb-6">
        <h2 className="text-2xl font-semibold font-headline mb-4">Tasks</h2>
        <div className="flex items-center gap-2 mb-4">
            <Button onClick={() => setIsAddTaskFormOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Task
            </Button>
            <SuggestTasks courseId={course.id} courseName={course.name} />
        </div>
        <TaskTable tasks={tasks} courseId={course.id} />
      </div>

      <Separator className="my-8" />
      
      <div>
        <WhatIfAnalysis courseName={course.name} currentGrade={currentGrade} pendingTasks={pendingTasks} />
      </div>


      {isAddTaskFormOpen && (
        <TaskForm 
            courseId={course.id} 
            open={isAddTaskFormOpen} 
            setOpen={setIsAddTaskFormOpen}
        />
      )}
    </main>
  );
}
