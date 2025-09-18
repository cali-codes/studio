"use client";

import { useData } from "@/context/data-context";
import { AddCourseForm } from "@/components/courses/add-course-form";
import { CourseCard } from "@/components/courses/course-card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import useLocalStorage from "@/hooks/use-local-storage";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

export default function DashboardPage() {
  const { courses } = useData();
  const [privacyAcknowledged, setPrivacyAcknowledged] = useLocalStorage('privacyAcknowledged', false);

  if (!privacyAcknowledged) {
    return (
      <main className="container mx-auto p-4 md:p-8 flex items-center justify-center min-h-screen">
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-primary"/> Your Privacy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              This application stores all your course and task data locally in your browser.
              This data is not sent to any server and is only accessible on this device.
            </p>
            <p className="text-muted-foreground">
              Please be aware of this if you are using a shared or public computer.
            </p>
            <Button onClick={() => setPrivacyAcknowledged(true)} className="w-full">
              I Understand, Continue to App
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome to GradeMakr! Here's an overview of your academic progress.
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
