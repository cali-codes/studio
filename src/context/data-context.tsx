"use client";

import React, { createContext, useContext, ReactNode } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { Course, Task } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

interface DataContextProps {
  courses: Course[];
  tasks: Task[];
  addCourse: (courseName: string) => void;
  deleteCourse: (courseId: string) => void;
  addTask: (task: Omit<Task, 'id' | 'courseName'>) => void;
  updateTask: (updatedTask: Task) => void;
  deleteTask: (taskId: string) => void;
  getCourseById: (courseId: string) => Course | undefined;
  getTasksByCourse: (courseId: string) => Task[];
  setTasks: (tasks: Task[]) => void;
}

const DataContext = createContext<DataContextProps | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useLocalStorage<Course[]>('courses', []);
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', []);

  const addCourse = (courseName: string) => {
    const newCourse: Course = { id: uuidv4(), name: courseName };
    setCourses([...courses, newCourse]);
  };

  const deleteCourse = (courseId: string) => {
    setCourses(courses.filter(c => c.id !== courseId));
    setTasks(tasks.filter(t => t.courseId !== courseId));
  }

  const getCourseById = (courseId: string) => {
    return courses.find(c => c.id === courseId);
  }

  const addTask = (task: Omit<Task, 'id' | 'courseName'>) => {
    const course = getCourseById(task.courseId);
    if (!course) throw new Error("Course not found");

    const newTask: Task = { ...task, id: uuidv4(), courseName: course.name };
    setTasks([...tasks, newTask]);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)));
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
  };
  
  const getTasksByCourse = (courseId: string) => {
    return tasks.filter(task => task.courseId === courseId);
  }

  return (
    <DataContext.Provider value={{ courses, tasks, addCourse, deleteCourse, addTask, updateTask, deleteTask, getCourseById, getTasksByCourse, setTasks }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
