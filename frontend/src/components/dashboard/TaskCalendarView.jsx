// src/components/dashboard/TaskCalendarView.jsx
import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, getDay } from 'date-fns';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from 'lucide-react'; // For navigation

// Helper function for priority color
const getPriorityColor = (priority) => {
  switch (priority) {
    case 'HIGH': return 'bg-red-500 hover:bg-red-600';
    case 'MEDIUM': return 'bg-yellow-500 hover:bg-yellow-600';
    case 'LOW': return 'bg-green-500 hover:bg-green-600';
    default: return 'bg-gray-500 hover:bg-gray-600';
  }
};

function TaskCalendarView({ scheduledTasks, onEditTask, onUpdateScheduledTask }) { 
  const [viewType, setViewType] = useState('Weekly');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarDays, setCalendarDays] = useState([]);
  const [tasksByDay, setTasksByDay] = useState({});

  useEffect(() => {
    let start, end;
    if (viewType === 'Monthly') {
      start = startOfMonth(currentDate);
      end = endOfMonth(currentDate);
      const monthStartDay = getDay(start);
      const displayStart = addDays(start, -monthStartDay + (getDay(start) === 0 ? 0 : 0));
      const monthEndDay = getDay(end);
      const displayEnd = addDays(end, 6 - monthEndDay + (getDay(end) === 6 ? 0 : 0));
      setCalendarDays(eachDayOfInterval({ start: displayStart, end: displayEnd }));
    } else { // Weekly
      start = startOfWeek(currentDate, { weekStartsOn: 1 });
      end = addDays(start, 6);
      setCalendarDays(eachDayOfInterval({ start, end }));
    }
  }, [viewType, currentDate]);

  useEffect(() => {
    const groupedTasks = {};
    if (scheduledTasks && scheduledTasks.length > 0) {
        scheduledTasks.forEach(st => {
          // Ensure scheduled_date exists. st.task is the ID of the base task.
          if (st.scheduled_date && st.task) { 
            try {
              const dateStr = format(parseISO(st.scheduled_date), 'yyyy-MM-dd');
              if (!groupedTasks[dateStr]) {
                groupedTasks[dateStr] = [];
              }
              if (!groupedTasks[dateStr].some(existingSt => existingSt.id === st.id)) {
                 groupedTasks[dateStr].push(st);
              }
            } catch (e) {
              console.error("Error parsing scheduled_task date for calendar:", st.scheduled_date, e);
            }
          } else {
              console.warn("Scheduled task missing date or base task ID:", st);
          }
        });
    }
    setTasksByDay(groupedTasks);
  }, [scheduledTasks, calendarDays]);

  const handlePrev = () => {
    setCurrentDate(prev => viewType === 'Monthly' ? addDays(startOfMonth(prev), -1) : addDays(prev, -7));
  };

  const handleNext = () => {
    setCurrentDate(prev => viewType === 'Monthly' ? addDays(endOfMonth(prev), 1) : addDays(prev, 7));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;

    const scheduledTaskId = parseInt(draggableId, 10);
    const scheduledTask = scheduledTasks.find(st => st.id === scheduledTaskId);

    // Ensure scheduledTask and its base task ID (st.task) exist
    if (!scheduledTask || !scheduledTask.task) return; 

    if (source.droppableId.startsWith('day-') && destination.droppableId.startsWith('day-')) {
      const sourceDateStr = source.droppableId.replace('day-', '');
      const destDateStr = destination.droppableId.replace('day-', '');
      if (sourceDateStr === destDateStr) return;
      
      onUpdateScheduledTask(scheduledTaskId, { scheduled_date: destDateStr });

      setTasksByDay(prev => {
        const newGrouped = { ...prev };
        if (newGrouped[sourceDateStr]) {
          newGrouped[sourceDateStr] = newGrouped[sourceDateStr].filter(st => st.id !== scheduledTaskId);
        }
        if (!newGrouped[destDateStr]) {
          newGrouped[destDateStr] = [];
        }
        if (!newGrouped[destDateStr].some(st => st.id === scheduledTaskId)) {
             newGrouped[destDateStr].push({ ...scheduledTask, scheduled_date: destDateStr }); 
        }
        return newGrouped;
      });
    }
  };

  const renderCalendarGrid = () => {
    const gridCols = 'grid-cols-7';
    const headerDays = viewType === 'Monthly' 
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        : calendarDays.map(day => format(day, 'EEE d'));

    return (
      <div className="space-y-2">
         <div className={`grid ${gridCols} gap-1 text-center text-sm font-medium text-muted-foreground`}>
            {headerDays.map((dayLabel, index) => (
                <div key={index} className="p-1">{dayLabel}</div>
            ))}
         </div>
         <DragDropContext onDragEnd={onDragEnd}>
            <div className={`grid ${gridCols} gap-1`}>
            {calendarDays.map(day => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const dayScheduledTasks = tasksByDay[dateStr] || [];
                const isCurrentMonth = viewType === 'Monthly' ? isSameDay(startOfMonth(day), startOfMonth(currentDate)) : true;
                const isTodayDate = isSameDay(day, new Date());

                return (
                <Droppable key={dateStr} droppableId={`day-${dateStr}`}>
                    {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`p-2 border rounded-md min-h-[120px] 
                                    ${snapshot.isDraggingOver ? 'bg-primary/10' : 'bg-background'} 
                                    ${!isCurrentMonth && viewType === 'Monthly' ? 'opacity-50 bg-muted/50' : ''}
                                    ${isTodayDate ? 'border-2 border-primary' : ''}`}
                    >
                        <p className={`font-semibold text-xs text-right mb-1 ${isTodayDate ? 'text-primary' : 'text-muted-foreground'}`}>
                            {format(day, 'd')}
                        </p>
                        <div className="space-y-1">
                            {dayScheduledTasks.map((st, index) => (
                            // st.task here is the ID of the original task. We use st.task_title for display.
                            st.task && (
                            <Draggable key={st.id.toString()} draggableId={st.id.toString()} index={index}>
                                {(providedDraggable, snapshotDraggable) => (
                                <div
                                    ref={providedDraggable.innerRef}
                                    {...providedDraggable.draggableProps}
                                    {...providedDraggable.dragHandleProps}
                                    onClick={() => onEditTask(st)} // Pass the scheduledTask; DashboardPage's handleOpenModal needs to resolve base task
                                    className={`p-1.5 border rounded text-xs shadow-sm cursor-pointer 
                                                ${snapshotDraggable.isDragging ? 'opacity-75 scale-105' : ''} 
                                                ${getPriorityColor(st.task_priority)} text-white`} // Use flat st.task_priority
                                >
                                    {st.task_title || "Task"} {/* Use flat st.task_title */}
                                    {/* Use flat st.task_repetitions if available, and ensure instance_number is also present */}
                                    {st.instance_number && st.task_repetitions && st.task_repetitions > 1 ? ` (${st.instance_number}/${st.task_repetitions})` : ""}
                                    </div>
                                )}
                            </Draggable>
                            )
                            ))}
                            {provided.placeholder}
                        </div>
                    </div>
                    )}
                </Droppable>
                );
            })}
            </div>
         </DragDropContext>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>
                {format(currentDate, viewType === 'Monthly' ? 'MMMM yyyy' : 'MMMM d, yyyy')} ({viewType})
            </CardTitle>
            <CardDescription>Drag scheduled tasks to different dates.</CardDescription>
        </div>
        <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={handleToday}>Today</Button>
            <Button variant="outline" size="icon" onClick={handlePrev}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" onClick={handleNext}><ChevronRight className="h-4 w-4" /></Button>
            <Select value={viewType} onValueChange={setViewType}>
                <SelectTrigger className="w-[110px]">
                    <SelectValue placeholder="View" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Weekly">Weekly</SelectItem>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                </SelectContent>
            </Select>
        </div>
      </CardHeader>
      <CardContent>
        {renderCalendarGrid()}
      </CardContent>
    </Card>
  );
}

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default TaskCalendarView;

