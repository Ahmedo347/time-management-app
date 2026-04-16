// src/components/wizard/Step4ScheduleBuilder.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from 'date-fns';

// Basic representation of quadrants for displaying tasks
const quadrants = {
  DO_FIRST: { id: 'DO_FIRST', title: 'Do First', color: 'text-red-600' },
  SCHEDULE: { id: 'SCHEDULE', title: 'Schedule', color: 'text-blue-600' },
  DELEGATE: { id: 'DELEGATE', title: 'Delegate', color: 'text-yellow-600' },
  ELIMINATE: { id: 'ELIMINATE', title: 'Eliminate', color: 'text-gray-600' },
  UNCLASSIFIED: { id: 'UNCLASSIFIED', title: 'Unclassified', color: 'text-purple-600' },
};

// Frequency display mapping
const frequencyDisplayMap = {
  'ONE_TIME': 'One-time',
  'DAILY': 'Daily',
  'REGULAR': 'Regular'
};

// Helper to generate days for the calendar view
const getCalendarDays = (scheduleType) => {
  const now = new Date();
  if (scheduleType === 'Monthly') {
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    return eachDayOfInterval({ start, end });
  } else { // Weekly
    const start = startOfWeek(now, { weekStartsOn: 1 }); // Start week on Monday
    return Array.from({ length: 7 }).map((_, i) => addDays(start, i));
  }
};

// Receive initialScheduledTasks and onScheduleUpdate from parent
function Step4ScheduleBuilder({ tasks, scheduleType, initialScheduledTasks, onScheduleUpdate }) {
  const [calendarDays, setCalendarDays] = useState([]);
  // Initialize internal state with the value passed from the parent
  const [scheduledTasks, setScheduledTasks] = useState(() => initialScheduledTasks || {});

  useEffect(() => {
    setCalendarDays(getCalendarDays(scheduleType));
    // If the initial data from parent changes (e.g., due to task/type change), update internal state
    // This might need more sophisticated logic if you want to merge instead of reset
    setScheduledTasks(initialScheduledTasks || {});
  }, [scheduleType, tasks]); // MODIFIED: Removed initialScheduledTasks from dependencies

  // *** ADDED useEffect to notify parent of changes ***
  useEffect(() => {
    // Whenever the internal scheduledTasks state changes, call the 
    // onScheduleUpdate function passed from the parent component.
    if (onScheduleUpdate) {
      console.log("Step4: Notifying parent with updated schedule:", scheduledTasks); // Add log
      onScheduleUpdate(scheduledTasks);
    }
  }, [scheduledTasks, onScheduleUpdate]); // Run when internal state or callback changes
  // *** END ADDED useEffect ***

  const getQuadrantColor = (quadrantId) => {
    return quadrants[quadrantId]?.color || 'text-gray-500';
  };

  // Generate Expanded Task List (Memoized)
  const expandedTasksToList = useMemo(() => {
    const list = [];
    const allScheduledInstances = Object.values(scheduledTasks).flat();

    tasks.forEach(task => {
        if (task.eisenhower_quadrant === 'DELEGATE' || task.eisenhower_quadrant === 'ELIMINATE') {
            return;
        }

        const scheduledInstancesForThisTask = allScheduledInstances.filter(st => st.originalId === task.id);
        const scheduledInstanceNumbers = new Set(scheduledInstancesForThisTask.map(st => st.instanceNumber));

        if (task.frequency === 'ONE_TIME') {
            if (scheduledInstancesForThisTask.length === 0) {
                list.push({
                    ...task,
                    originalId: task.id,
                    instanceNumber: null,
                    totalRepetitions: 1,
                    draggableId: task.id.toString(),
                    displayTitle: task.title,
                });
            }
        } else {
            const repetitions = task.repetitions || 1;
            for (let i = 1; i <= repetitions; i++) {
                if (!scheduledInstanceNumbers.has(i)) {
                    list.push({
                        ...task,
                        originalId: task.id,
                        instanceNumber: i,
                        totalRepetitions: repetitions,
                        draggableId: `${task.id}-${i}`,
                        displayTitle: `${task.title} (${i}/${repetitions})`,
                    });
                }
            }
        }
    });
    return list;
  }, [tasks, scheduledTasks]);

  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    let draggedInstance = expandedTasksToList.find(t => t.draggableId === draggableId);
    if (!draggedInstance) {
        const allScheduled = Object.values(scheduledTasks).flat();
        draggedInstance = allScheduled.find(t => t.draggableId === draggableId);
    }

    if (!draggedInstance) return;

    // Update internal state - this will trigger the useEffect above to notify the parent
    setScheduledTasks(prev => {
        const newScheduled = JSON.parse(JSON.stringify(prev));

        // 1. Remove from source
        if (source.droppableId.startsWith('day-')) {
            const sourceDateStr = source.droppableId.replace('day-', '');
            if (newScheduled[sourceDateStr]) {
                newScheduled[sourceDateStr] = newScheduled[sourceDateStr].filter(t => t.draggableId !== draggableId);
                if (newScheduled[sourceDateStr].length === 0) {
                    delete newScheduled[sourceDateStr];
                }
            }
        }

        // 2. Add to destination
        if (destination.droppableId.startsWith('day-')) {
            const destDateStr = destination.droppableId.replace('day-', '');

            if (draggedInstance.frequency === 'ONE_TIME') {
                 Object.keys(newScheduled).forEach(day => {
                    if (day !== destDateStr) {
                        newScheduled[day] = (newScheduled[day] || []).filter(t => t.originalId !== draggedInstance.originalId);
                        if (newScheduled[day].length === 0) {
                            delete newScheduled[day];
                        }
                    }
                });
            }

            if (!newScheduled[destDateStr]) {
                newScheduled[destDateStr] = [];
            }
            if (!newScheduled[destDateStr].some(t => t.draggableId === draggableId)) {
                newScheduled[destDateStr].push(draggedInstance);
            }
        }

        return newScheduled;
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Step 4: Build Your {scheduleType} Schedule</CardTitle>
        <CardDescription>Drag task instances onto the calendar. Daily/Regular tasks have multiple instances based on Step 2.</CardDescription>
      </CardHeader>
      <CardContent>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Task List (Source) */}
            <Droppable droppableId="taskList">
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`p-4 border rounded-md min-h-[400px] bg-muted/30 ${snapshot.isDraggingOver ? 'bg-muted/50' : ''}`}
                >
                  <h3 className="font-semibold mb-3 text-center">Tasks to Schedule</h3>
                  {expandedTasksToList.length === 0 && <p className="text-sm text-muted-foreground text-center">All task instances scheduled.</p>}
                  {expandedTasksToList.map((taskInstance, index) => (
                    <Draggable key={taskInstance.draggableId} draggableId={taskInstance.draggableId} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`p-2 mb-2 border rounded bg-background shadow-sm ${snapshot.isDragging ? 'opacity-75 scale-105' : ''}`}
                        >
                          <p>{taskInstance.displayTitle}</p>
                          <div className="flex justify-between items-center mt-1">
                            <Badge variant="outline" className={`${getQuadrantColor(taskInstance.eisenhower_quadrant)} border-current text-xs`}>
                              {quadrants[taskInstance.eisenhower_quadrant]?.title || 'Unknown'}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {frequencyDisplayMap[taskInstance.frequency] || taskInstance.frequency}
                            </span>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>

            {/* Calendar View (Destination) */}
            <div className={`lg:col-span-3 grid ${scheduleType === 'Monthly' ? 'grid-cols-7' : 'grid-cols-1 md:grid-cols-7'} gap-2`}>
              {calendarDays.map(day => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const dayTasks = scheduledTasks[dateStr] || [];
                return (
                  <Droppable key={dateStr} droppableId={`day-${dateStr}`}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`p-3 border rounded-md min-h-[100px] ${snapshot.isDraggingOver ? 'bg-primary/10' : 'bg-muted/20'}`}
                      >
                        <p className="font-semibold text-sm text-center mb-2">{format(day, scheduleType === 'Monthly' ? 'd' : 'EEE d')}</p>
                        {dayTasks.map((scheduledInstance, index) => (
                           <Draggable
                             key={scheduledInstance.draggableId} 
                             draggableId={scheduledInstance.draggableId} 
                             index={index}
                           >
                             {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`p-1.5 mb-1 border rounded bg-background text-xs shadow-sm ${snapshot.isDragging ? 'opacity-75' : ''}`}
                                >
                                  <p>{scheduledInstance.displayTitle}</p>
                                  <span className="text-xs text-muted-foreground">
                                    {frequencyDisplayMap[scheduledInstance.frequency] || scheduledInstance.frequency}
                                  </span>
                                </div>
                              )}
                           </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                );
              })}
            </div>
          </div>
        </DragDropContext>
      </CardContent>
    </Card>
  );
}

export default Step4ScheduleBuilder;

