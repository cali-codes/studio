"use client";

import { useData } from "@/context/data-context";
import { AddCourseForm } from "@/components/courses/add-course-form";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Book, ChevronRight } from "lucide-react";
import Link from "next/link";
import { CourseActions } from "@/components/courses/course-actions";

export default function CoursesPage() {
  const { courses } = useData();

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">
            Courses
          </h1>
          <p className="text-muted-foreground">
            Manage your courses and view their details.
          </p>
        </div>
        <AddCourseForm />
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
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id} className="hover:border-primary/20 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between">
                <Link href={`/courses/${course.id}`} className="flex-grow">
                  <div className="flex items-center gap-4">
                    <div className="bg-secondary p-3 rounded-lg">
                      <Book className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle>{course.name}</CardTitle>
                      <CardDescription>
                        Click to view tasks and grades for this course.
                      </CardDescription>
                    </div>
                  </div>
                </Link>
                <div className="flex items-center">
                    <Link href={`/courses/${course.id}`}>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </Link>
                    <CourseActions courseId={course.id} courseName={course.name} />
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
