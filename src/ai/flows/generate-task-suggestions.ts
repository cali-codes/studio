'use server';

/**
 * @fileOverview Task suggestion AI agent.
 *
 * - generateTaskSuggestions - A function that generates task suggestions for a course and week.
 * - GenerateTaskSuggestionsInput - The input type for the generateTaskSuggestions function.
 * - GenerateTaskSuggestionsOutput - The return type for the generateTaskSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTaskSuggestionsInputSchema = z.object({
  courseName: z.string().describe('The name of the course.'),
  weekNumber: z.number().describe('The week number (1-10).'),
});
export type GenerateTaskSuggestionsInput = z.infer<
  typeof GenerateTaskSuggestionsInputSchema
>;

const GenerateTaskSuggestionsOutputSchema = z.object({
  tasks: z
    .array(z.string())
    .describe('Suggested tasks for the course and week.'),
});
export type GenerateTaskSuggestionsOutput = z.infer<
  typeof GenerateTaskSuggestionsOutputSchema
>;

export async function generateTaskSuggestions(
  input: GenerateTaskSuggestionsInput
): Promise<GenerateTaskSuggestionsOutput> {
  return generateTaskSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTaskSuggestionsPrompt',
  input: {schema: GenerateTaskSuggestionsInputSchema},
  output: {schema: GenerateTaskSuggestionsOutputSchema},
  prompt: `You are an AI assistant helping university students by suggesting
possible tasks for a given course and week, so they can quickly populate their task list.

Your response MUST be a JSON object containing a 'tasks' key, which is an array of simple, plain-text strings.
Each string should be a concise task description, no more than 100 characters, and must not contain any HTML, Markdown, or other formatting.

Given the following course name and week number, suggest some tasks that the student
should do this week.

Course Name: {{{courseName}}}
Week Number: {{{weekNumber}}}

Return a JSON array of strings, where each string is a task description.
Tasks:`,
});

const generateTaskSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateTaskSuggestionsFlow',
    inputSchema: GenerateTaskSuggestionsInputSchema,
    outputSchema: GenerateTaskSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
