"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { useData } from "@/context/data-context";
import { BookCopy, Home, Calendar, GraduationCap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useState } from "react";
import { ChevronRight } from "lucide-react";

export function SidebarNav() {
  const { courses } = useData();
  const pathname = usePathname();
  const [isCoursesOpen, setIsCoursesOpen] = useState(true);

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-8 h-8 text-primary"
          >
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
          </svg>
          <h1 className="text-xl font-semibold font-headline">Grade Pilot</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/"}
              tooltip="Dashboard"
            >
              <Link href="/">
                <Home />
                <span>Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <Collapsible open={isCoursesOpen} onOpenChange={setIsCoursesOpen}>
            <CollapsibleTrigger className="w-full">
              <SidebarMenuButton
                className="justify-between"
                isSubmenu
                isActive={pathname.startsWith("/courses")}
              >
                <div className="flex items-center gap-2">
                  <BookCopy />
                  <span>Courses</span>
                </div>
                <ChevronRight
                  className={`h-4 w-4 transition-transform ${
                    isCoursesOpen ? "rotate-90" : ""
                  }`}
                />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton
                    asChild
                    isActive={pathname === "/courses"}
                  >
                    <Link href="/courses">All Courses</Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
                {courses.map((course) => (
                  <SidebarMenuSubItem key={course.id}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={pathname === `/courses/${course.id}`}
                    >
                      <Link href={`/courses/${course.id}`}>{course.name}</Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </Collapsible>
          
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/calendar"}
              tooltip="Calendar"
            >
              <Link href="/calendar">
                <Calendar />
                <span>My Calendar</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              isActive={pathname === "/grades"}
              tooltip="Grades"
            >
              <Link href="/grades">
                <GraduationCap />
                <span>My Grades</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
