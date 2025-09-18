"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/data-context";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type CourseActionsProps = {
  courseId: string;
  courseName: string;
};

export function CourseActions({ courseId, courseName }: CourseActionsProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { deleteCourse } = useData();
  const { toast } = useToast();
  const router = useRouter();

  const handleDelete = () => {
    deleteCourse(courseId);
    toast({
      title: "Course Deleted",
      description: `"${courseName}" and all its tasks have been removed.`,
    });
    setIsDeleteDialogOpen(false);
    router.push('/courses');
  };

  return (
    <>
        <Button variant="ghost" className="h-8 w-8 p-0 text-destructive hover:text-destructive" onClick={(e) => {
            e.stopPropagation();
            setIsDeleteDialogOpen(true)
        }}>
            <span className="sr-only">Delete course</span>
            <Trash2 className="h-4 w-4" />
        </Button>

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
            setIsDeleteDialogOpen(open)
        }}
      >
        <AlertDialogContent onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              course "{courseName}" and all of its associated tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
