"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useData } from "@/context/data-context";
import { calculateGrade } from "@/lib/utils";
import type { Course } from "@/lib/types";
import Link from "next/link";
import { BookOpen, CheckCircle, ListTodo } from "lucide-react";

type CourseCardProps = {
  course: Course;
};

export function CourseCard({ course }: CourseCardProps) {
  const { getTasksByCourse } = useData();
  const tasks = getTasksByCourse(course.id);
  const grade = calculateGrade(tasks);
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;

  return (
    <Link href={`/courses/${course.id}`}>
      <Card className="hover:border-primary transition-colors h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="text-primary"/>
            {course.name}
          </CardTitle>
          <CardDescription>An overview of your progress.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
            <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-2"><ListTodo size={16}/> Total Tasks</span>
                <span>{tasks.length}</span>
            </div>
            <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-2"><CheckCircle size={16}/> Tasks Completed</span>
                <span>{completedTasks}</span>
            </div>
            <div className="flex items-center justify-between">
                <span className="font-semibold">Current Grade</span>
                <span className="font-bold text-lg text-primary">{grade.toFixed(2)}%</span>
            </div>
        </CardContent>
      </Card>
    </Link>
  );
}
