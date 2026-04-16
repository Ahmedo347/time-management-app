// src/components/dashboard/TaskListView.jsx
import React, { useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2, Edit } from "lucide-react";
import { formatDistanceToNow, parseISO, isToday } from "date-fns"; // Added isToday
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectSeparator } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

// Helper function for priority color
const getPriorityColor = (priority) => {
  switch (priority) {
    case "HIGH": return "bg-red-500 hover:bg-red-600";
    case "MEDIUM": return "bg-yellow-500 hover:bg-yellow-600";
    case "LOW": return "bg-green-500 hover:bg-green-600";
    default: return "bg-gray-500 hover:bg-gray-600";
  }
};

// Helper function for quadrant badge variant
const getQuadrantVariant = (quadrant) => {
    switch (quadrant) {
        case "DO_FIRST": return "destructive";
        case "SCHEDULE": return "default";
        case "DELEGATE": return "outline";
        case "ELIMINATE": return "secondary";
        default: return "secondary";
    }
};

function TaskListView({ tasks, scheduledTasks = [], onEditTask, onDeleteTask, onUpdateTask }) {
  const [mainFilter, setMainFilter] = useState("all"); // For the dropdown (e.g. priority, status)
  const [showTodayOnly, setShowTodayOnly] = useState(false); // For the 'Today's Tasks' button
  const [sort, setSort] = useState("created_at_desc");

  const handleToggleComplete = (task) => {
    onUpdateTask(task.id, { is_completed: !task.is_completed });
  };

  const processedTasks = React.useMemo(() => {
    let currentTasks = [...tasks];

    // 1. Apply 'Today's Tasks' filter if active
    if (showTodayOnly) {
      const todayScheduledTaskIds = scheduledTasks
        .filter(st => {
          if (!st.scheduled_date) return false;
          try {
            return isToday(parseISO(st.scheduled_date));
          } catch (e) {
            console.error("Error parsing scheduled_date for 'today' filter:", st.scheduled_date, e);
            return false;
          }
        })
        .map(st => st.task.id || st.task);

      currentTasks = currentTasks.filter(task => {
        let isDueTodayByDeadline = false;
        if (task.deadline) {
          try {
            isDueTodayByDeadline = isToday(parseISO(task.deadline));
          } catch (e) {
            console.error("Error parsing task deadline for 'today' filter:", task.deadline, e);
          }
        }
        const isScheduledForToday = todayScheduledTaskIds.includes(task.id);
        return isDueTodayByDeadline || isScheduledForToday;
      });
    }

    // 2. Apply the main dropdown filter
    if (mainFilter !== "all") {
      currentTasks = currentTasks.filter(task => {
        if (mainFilter === "completed") return task.is_completed;
        if (mainFilter === "pending") return !task.is_completed;
        if (["HIGH", "MEDIUM", "LOW"].includes(mainFilter)) return task.priority === mainFilter;
        if (["DO_FIRST", "SCHEDULE", "DELEGATE", "ELIMINATE", "UNCLASSIFIED"].includes(mainFilter)) return task.eisenhower_quadrant === mainFilter;
        return true; // Should not happen if mainFilter is not 'all'
      });
    }

    // 3. Apply sorting
    return currentTasks.sort((a, b) => {
      switch (sort) {
        case "deadline_asc":
          return (a.deadline ? parseISO(a.deadline).getTime() : Infinity) - (b.deadline ? parseISO(b.deadline).getTime() : Infinity);
        case "deadline_desc":
          return (b.deadline ? parseISO(b.deadline).getTime() : -Infinity) - (a.deadline ? parseISO(a.deadline).getTime() : -Infinity);
        case "priority_desc":
          const priorityOrder = { "HIGH": 3, "MEDIUM": 2, "LOW": 1 };
          return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
        case "priority_asc":
          const priorityOrderAsc = { "HIGH": 3, "MEDIUM": 2, "LOW": 1 };
          return (priorityOrderAsc[a.priority] || 0) - (priorityOrderAsc[b.priority] || 0);
        case "created_at_asc":
          return parseISO(a.created_at).getTime() - parseISO(b.created_at).getTime();
        case "created_at_desc":
        default:
          return parseISO(b.created_at).getTime() - parseISO(a.created_at).getTime();
      }
    });
  }, [tasks, scheduledTasks, mainFilter, showTodayOnly, sort]);

  return (
    <div className="space-y-4">
        <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
                <Label htmlFor="filter-tasks" className="mr-1">Filter by:</Label>
                <Select value={mainFilter} onValueChange={(value) => setMainFilter(value)}>
                    <SelectTrigger id="filter-tasks" className="w-[180px]">
                        <SelectValue placeholder="Filter tasks" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Tasks</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectSeparator />
                        <SelectItem value="HIGH">High Priority</SelectItem>
                        <SelectItem value="MEDIUM">Medium Priority</SelectItem>
                        <SelectItem value="LOW">Low Priority</SelectItem>
                         <SelectSeparator />
                        <SelectItem value="DO_FIRST">Do First</SelectItem>
                        <SelectItem value="SCHEDULE">Schedule</SelectItem>
                        <SelectItem value="DELEGATE">Delegate</SelectItem>
                        <SelectItem value="ELIMINATE">Eliminate</SelectItem>
                    </SelectContent>
                </Select>
                <Button
                    variant={showTodayOnly ? "default" : "outline"}
                    onClick={() => setShowTodayOnly(prev => !prev)}
                    size="sm"
                >
                    Today's Tasks
                </Button>
            </div>
             <div>
                <Label htmlFor="sort-tasks" className="mr-2">Sort by:</Label>
                <Select value={sort} onValueChange={setSort}>
                    <SelectTrigger id="sort-tasks" className="w-[180px]">
                        <SelectValue placeholder="Sort tasks" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="created_at_desc">Created (Newest)</SelectItem>
                        <SelectItem value="created_at_asc">Created (Oldest)</SelectItem>
                        <SelectItem value="deadline_asc">Deadline (Soonest)</SelectItem>
                        <SelectItem value="deadline_desc">Deadline (Latest)</SelectItem>
                        <SelectItem value="priority_desc">Priority (High-Low)</SelectItem>
                        <SelectItem value="priority_asc">Priority (Low-High)</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>

        <Card>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead className="w-[50px]">Status</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Quadrant</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {processedTasks.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                        No tasks found matching your criteria.
                        </TableCell>
                    </TableRow>
                ) : (
                    processedTasks.map((task) => (
                        <TableRow key={task.id} className={`${task.is_completed ? "opacity-60" : ""}`}>
                        <TableCell>
                            <Checkbox 
                            checked={task.is_completed} 
                            onCheckedChange={() => handleToggleComplete(task)}
                            aria-label={`Mark task ${task.title} as ${task.is_completed ? "incomplete" : "complete"}`}
                            />
                        </TableCell>
                        <TableCell className="font-medium">{task.title}</TableCell>
                        <TableCell>
                            <Badge className={`${getPriorityColor(task.priority)} text-white`}>{task.priority}</Badge>
                        </TableCell>
                         <TableCell>
                            <Badge variant={getQuadrantVariant(task.eisenhower_quadrant)}>{task.eisenhower_quadrant.replace("_", " ")}</Badge>
                        </TableCell>
                        <TableCell>
                            {task.deadline ? formatDistanceToNow(parseISO(task.deadline), { addSuffix: true }) : "N/A"}
                        </TableCell>
                        <TableCell>
                            {formatDistanceToNow(parseISO(task.created_at), { addSuffix: true })}
                        </TableCell>
                        <TableCell className="text-right">
                            <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => onEditTask(task)}>
                                <Edit className="mr-2 h-4 w-4" /> Edit Task
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => onDeleteTask(task.id)} className="text-red-600 focus:text-red-700 focus:bg-red-100">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete Task
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                            </DropdownMenu>
                        </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
            </Table>
        </Card>
    </div>
  );
}

export default TaskListView;

