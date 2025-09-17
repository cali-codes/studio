"use client";

import { useData } from "@/context/data-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { calculateTotalGrade, calculateTotalPoints } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function GradesPage() {
  const { courses, tasks } = useData();
  const completedTasks = tasks.filter(task => task.status === 'Completed' && task.score !== undefined);

  const totalPointsEarned = completedTasks.reduce((acc, task) => acc + (task.score || 0), 0);
  const totalPossiblePoints = calculateTotalPoints(completedTasks);

  const overallGrade = calculateTotalGrade(tasks);

  return (
    <main className="container mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline tracking-tight">
          My Grades
        </h1>
        <p className="text-muted-foreground">
          An overview of your performance across all courses.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Overall Performance</CardTitle>
          <CardDescription>Your cumulative grade based on completed tasks.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground">Overall Grade</span>
                <span className="text-2xl font-bold text-primary">{overallGrade.toFixed(2)}%</span>
            </div>
          <Progress value={overallGrade} className="mb-4 h-3" />
           <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Total Points Earned: {totalPointsEarned}</span>
                <span>Total Possible Points: {totalPossiblePoints}</span>
           </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Grade Breakdown</CardTitle>
          <CardDescription>Detailed view of your grades for each completed task.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Grade</TableHead>
                <TableHead>Points</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {completedTasks.length > 0 ? (
                completedTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.courseName}</TableCell>
                    <TableCell>{task.name}</TableCell>
                    <TableCell>
                      <Badge variant={task.score! >= 80 ? 'default' : 'secondary'}>
                        {((task.score! / task.points) * 100).toFixed(2)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono">{`${task.score}/${task.points}`}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    No completed tasks with grades yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
