"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useData } from "@/context/data-context";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles } from "lucide-react";
import { generateTaskSuggestions } from "@/ai/flows/generate-task-suggestions";
import { Checkbox } from "../ui/checkbox";
import { v4 as uuidv4 } from 'uuid';
import { format } from "date-fns";

const suggestFormSchema = z.object({
  weekNumber: z.coerce.number().min(1).max(10),
});

const addFormSchema = z.object({
  selectedTasks: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one task.",
  }),
});

type SuggestTasksProps = {
  courseId: string;
  courseName: string;
};

// Simple validator for AI output
const taskSuggestionSchema = z.string().min(1).max(100); // Tasks should be between 1 and 100 chars

export function SuggestTasks({ courseId, courseName }: SuggestTasksProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { addTask } = useData();
  const { toast } = useToast();

  const suggestForm = useForm<z.infer<typeof suggestFormSchema>>({
    resolver: zodResolver(suggestFormSchema),
    defaultValues: { weekNumber: 1 },
  });

  const addForm = useForm<z.infer<typeof addFormSchema>>({
    resolver: zodResolver(addFormSchema),
    defaultValues: { selectedTasks: [] },
  });

  const onSuggest = async (values: z.infer<typeof suggestFormSchema>) => {
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await generateTaskSuggestions({
        courseName,
        weekNumber: values.weekNumber,
      });
      // Validate and sanitize the AI output
      const validatedTasks = result.tasks.filter(task => {
        try {
          taskSuggestionSchema.parse(task);
          // Basic XSS sanitization: check for script tags or event handlers
          const sanitizedTask = task.replace(/<script.*?>.*?<\/script>/gi, '').trim();
          if (sanitizedTask !== task || /on\w+ *=/i.test(task)) {
             console.warn(`Potential XSS attempt blocked in task suggestion: ${task}`);
             return false;
          }
          return true;
        } catch (e) {
          console.warn(`Invalid task suggestion received: ${task}`);
          return false;
        }
      });
      setSuggestions(validatedTasks);
       if (validatedTasks.length === 0 && result.tasks.length > 0) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "AI returned invalid suggestions. Please try again.",
        });
      }
    } catch (error) {
      console.error("Task suggestion failed:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate task suggestions.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const onAdd = (values: z.infer<typeof addFormSchema>) => {
    values.selectedTasks.forEach(taskName => {
        addTask({
            courseId,
            name: taskName,
            weekNumber: suggestForm.getValues('weekNumber'),
            taskType: 'Assignment',
            dueDate: format(new Date(), 'yyyy-MM-dd'),
            status: 'Pending',
            points: 50, // Default points
            comments: '',
        })
    });
    toast({
        title: "Tasks Added",
        description: `${values.selectedTasks.length} suggested tasks have been added.`
    })
    setOpen(false);
    setSuggestions([]);
    suggestForm.reset();
    addForm.reset();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Sparkles className="mr-2 h-4 w-4" /> Suggest Tasks with AI
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Suggest Tasks</DialogTitle>
          <DialogDescription>
            Let AI suggest some common tasks for a specific week.
          </DialogDescription>
        </DialogHeader>

        <Form {...suggestForm}>
          <form onSubmit={suggestForm.handleSubmit(onSuggest)} className="flex items-end gap-2">
            <FormField
              control={suggestForm.control}
              name="weekNumber"
              render={({ field }) => (
                <FormItem className="flex-grow">
                  <FormLabel>Week Number</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" max="10" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Suggest"
              )}
            </Button>
          </form>
        </Form>
        
        {suggestions.length > 0 && (
            <Form {...addForm}>
                <form onSubmit={addForm.handleSubmit(onAdd)} className="space-y-4">
                     <FormField
                        control={addForm.control}
                        name="selectedTasks"
                        render={() => (
                            <FormItem>
                            <div className="mb-4">
                                <FormLabel className="text-base">Suggested Tasks</FormLabel>
                                <p className="text-sm text-muted-foreground">
                                    Select the tasks you want to add.
                                </p>
                            </div>
                            <div className="space-y-2">
                                {suggestions.map((item) => (
                                <FormField
                                    key={item}
                                    control={addForm.control}
                                    name="selectedTasks"
                                    render={({ field }) => {
                                    return (
                                        <FormItem
                                        key={item}
                                        className="flex flex-row items-start space-x-3 space-y-0"
                                        >
                                        <FormControl>
                                            <Checkbox
                                            checked={field.value?.includes(item)}
                                            onCheckedChange={(checked) => {
                                                return checked
                                                ? field.onChange([...field.value, item])
                                                : field.onChange(
                                                    field.value?.filter(
                                                        (value) => value !== item
                                                    )
                                                    )
                                            }}
                                            />
                                        </FormControl>
                                        <FormLabel className="font-normal">
                                            {item}
                                        </FormLabel>
                                        </FormItem>
                                    )
                                    }}
                                />
                                ))}
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <DialogFooter>
                        <Button type="submit">Add Selected Tasks</Button>
                    </DialogFooter>
                </form>
            </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
