"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Wand2 } from "lucide-react";
import { Task } from "@/lib/types";
import { performWhatIfAnalysis } from "@/ai/flows/perform-what-if-analysis";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type WhatIfAnalysisProps = {
  courseName: string;
  currentGrade: number;
  pendingTasks: Task[];
};

const formSchema = z.object({
  predictions: z.array(
    z.object({
      taskName: z.string(),
      points: z.number(),
      predictedScore: z.coerce.number().min(0),
    })
  ),
});

type FormData = z.infer<typeof formSchema>;

export function WhatIfAnalysis({ courseName, currentGrade, pendingTasks }: WhatIfAnalysisProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    estimatedFinalGrade: number;
    analysisSummary: string;
  } | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      predictions: pendingTasks.map((task) => ({
        taskName: task.name,
        points: task.points,
        predictedScore: Math.round(task.points * 0.85), // Default prediction at 85%
      })),
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "predictions",
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setAnalysisResult(null);

    const input = {
      courseName,
      currentGrade,
      pendingTasks: data.predictions.map(p => ({
        taskName: p.taskName,
        weight: 0, // In points system, weight might not be directly applicable in the same way.
        possibleScore: p.points,
      })),
      desiredScoreChanges: data.predictions.map(p => ({
        taskName: p.taskName,
        predictedScore: p.predictedScore,
      }))
    };

    try {
      // The what-if analysis flow might need adjustment for a points-based system.
      // For now, we simulate a result.
      // const result = await performWhatIfAnalysis(input);
      
      const completedTasks = pendingTasks.filter(t => t.status === 'Completed');
      const currentPoints = completedTasks.reduce((sum, t) => sum + (t.score ?? 0), 0);
      const currentMaxPoints = completedTasks.reduce((sum, t) => sum + t.points, 0);

      const predictedPoints = data.predictions.reduce((sum, p) => sum + p.predictedScore, 0);
      const futureMaxPoints = data.predictions.reduce((sum, p) => sum + p.points, 0);

      const totalPoints = currentPoints + predictedPoints;
      const totalMaxPoints = currentMaxPoints + futureMaxPoints;
      
      const estimatedFinalGrade = totalMaxPoints > 0 ? (totalPoints / totalMaxPoints) * 100 : currentGrade;

      const result = {
          estimatedFinalGrade,
          analysisSummary: `Based on your predictions, your estimated final grade will be around ${estimatedFinalGrade.toFixed(2)}%. This is calculated from your current progress and the potential scores you've entered for pending tasks.`
      }

      setAnalysisResult(result);
    } catch (error) {
      console.error("What-if analysis failed:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (pendingTasks.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Wand2 /> What-If Analysis</CardTitle>
                <CardDescription>No pending tasks to analyze.</CardDescription>
            </CardHeader>
        </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Wand2 /> What-If Analysis</CardTitle>
        <CardDescription>
          Predict your final grade by entering potential scores for pending tasks.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-4">
                  <div className="flex-grow">
                    <FormLabel>{field.taskName}</FormLabel>
                    <p className="text-sm text-muted-foreground">Points: {field.points}</p>
                  </div>
                  <FormField
                    control={form.control}
                    name={`predictions.${index}.predictedScore`}
                    render={({ field: formField }) => (
                      <FormItem className="w-40">
                        <FormLabel>Predicted Score</FormLabel>
                        <FormControl>
                          <Input type="number" {...formField} max={field.points}/>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              ))}
            </div>

            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Estimate Final Grade"
              )}
            </Button>
          </form>
        </Form>
        {analysisResult && (
          <Alert className="mt-6">
            <AlertTitle className="font-bold text-lg">Analysis Complete</AlertTitle>
            <AlertDescription>
              <p className="font-semibold text-base mt-2">Estimated Final Grade: <span className="text-primary">{analysisResult.estimatedFinalGrade.toFixed(2)}%</span></p>
              <p className="mt-2">{analysisResult.analysisSummary}</p>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
