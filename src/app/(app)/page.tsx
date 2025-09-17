"use client";

import { useData } from "@/context/data-context";
import { AddCourseForm } from "@/components/courses/add-course-form";
import { CourseCard } from "@/components/courses/course-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function DashboardPage() {
  const { courses } = useData();

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome to Grade Pilot! Here's an overview of your academic progress.
          </p>
        </div>
        {courses.length > 0 && <AddCourseForm />}
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 bg-card border-2 border-dashed rounded-lg">
          <h2 className="text-2xl font-semibold mb-2">No Courses Found</h2>
          <p className="text-muted-foreground mb-4">
            Get started by adding your first course.
          </p>
          <AddCourseForm />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </main>
  );
}
