// Implemented the Genkit flow for 'what-if' grade analysis to simulate score outcomes and estimate potential final grades using GenAI.

'use server';

/**
 * @fileOverview Implements a Genkit flow for performing 'what-if' grade analysis.
 *
 * - performWhatIfAnalysis - A function that takes course tasks and desired score changes to estimate the potential final grade.
 * - PerformWhatIfAnalysisInput - The input type for the performWhatIfAnalysis function.
 * - PerformWhatIfAnalysisOutput - The return type for the performWhatIfAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PerformWhatIfAnalysisInputSchema = z.object({
  courseName: z.string().describe('The name of the course to perform the analysis on.'),
  currentGrade: z.number().describe('The current grade in the course.'),
  pendingTasks: z
    .array(
      z.object({
        taskName: z.string().describe('The name of the pending task.'),
        weight: z.number().describe('The weight of the task (e.g., 0.1 for 10%).'),
        possibleScore: z.number().describe('The maximum possible score for the task.'),
      })
    )
    .describe('An array of pending tasks with their weights and possible scores.'),
  desiredScoreChanges: z
    .array(
      z.object({
        taskName: z.string().describe('The name of the task to change the score for.'),
        predictedScore: z.number().describe('The predicted score for the task.'),
      })
    )
    .describe('An array of desired score changes for pending tasks.'),
});

export type PerformWhatIfAnalysisInput = z.infer<typeof PerformWhatIfAnalysisInputSchema>;

const PerformWhatIfAnalysisOutputSchema = z.object({
  estimatedFinalGrade: z
    .number()
    .describe('The estimated final grade based on the predicted scores.'),
  analysisSummary: z
    .string()
    .describe('A summary of the analysis, including the impact of the predicted scores.'),
});

export type PerformWhatIfAnalysisOutput = z.infer<typeof PerformWhatIfAnalysisOutputSchema>;

export async function performWhatIfAnalysis(
  input: PerformWhatIfAnalysisInput
): Promise<PerformWhatIfAnalysisOutput> {
  return performWhatIfAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'performWhatIfAnalysisPrompt',
  input: {schema: PerformWhatIfAnalysisInputSchema},
  output: {schema: PerformWhatIfAnalysisOutputSchema},
  prompt: `You are a helpful AI assistant that helps university students predict their final grade in a course.

You will receive the current grade, a list of pending tasks, their weights and possible scores, and a list of desired score changes for these tasks.

Based on this information, you will calculate the estimated final grade and provide a summary of the analysis.

Course Name: {{{courseName}}}
Current Grade: {{{currentGrade}}}
Pending Tasks:
{{#each pendingTasks}}
  - Task Name: {{{taskName}}}, Weight: {{{weight}}}, Possible Score: {{{possibleScore}}}
{{/each}}
Desired Score Changes:
{{#each desiredScoreChanges}}
  - Task Name: {{{taskName}}}, Predicted Score: {{{predictedScore}}}
{{/each}}

Calculate the estimated final grade by:
1.  Calculating the potential score for each pending task based on the predicted score.
2.  Calculating the weighted score for each task (predicted score * weight).
3.  Summing the weighted scores for all pending tasks.
4.  Adding the sum to the current grade to get the estimated final grade.

Provide a summary of the analysis, highlighting the impact of the predicted scores on the final grade.

Estimated Final Grade:
Analysis Summary:`, // Needs handlebars
});

const performWhatIfAnalysisFlow = ai.defineFlow(
  {
    name: 'performWhatIfAnalysisFlow',
    inputSchema: PerformWhatIfAnalysisInputSchema,
    outputSchema: PerformWhatIfAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
