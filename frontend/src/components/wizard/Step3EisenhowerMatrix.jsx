// src/components/wizard/Step3EisenhowerMatrix.jsx
import React from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge"; // For quadrant labels

const quadrants = {
  DO_FIRST: { id: 'DO_FIRST', title: 'Do First (Urgent/Important)', color: 'bg-red-500' },
  SCHEDULE: { id: 'SCHEDULE', title: 'Schedule (Important/Not Urgent)', color: 'bg-blue-500' },
  DELEGATE: { id: 'DELEGATE', title: 'Delegate (Urgent/Not Important)', color: 'bg-yellow-500' },
  ELIMINATE: { id: 'ELIMINATE', title: 'Eliminate (Not Urgent/Not Important)', color: 'bg-gray-500' },
  UNCLASSIFIED: { id: 'UNCLASSIFIED', title: 'Unclassified Tasks', color: 'bg-purple-500' },
};

// Frequency display mapping
const frequencyDisplayMap = {
  'ONE_TIME': 'One-time',
  'DAILY': 'Daily',
  'REGULAR': 'Regular'
};

function Step3EisenhowerMatrix({ tasks, onTasksUpdate }) {

  const getTasksByQuadrant = (quadrantId) => {
    // Filter tasks based on their assigned quadrant
    return tasks.filter(task => task.eisenhower_quadrant === quadrantId);
  };

  const onDragEnd = (result) => {
    const { source, destination, draggableId } = result;

    // Dropped outside a valid droppable area
    if (!destination) {
      return;
    }

    // Dropped in the same place
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const taskId = draggableId;
    const newQuadrantId = destination.droppableId;

    // Update the task's quadrant in the main tasks array
    const updatedTasks = tasks.map(task =>
      task.id.toString() === taskId // Ensure IDs are compared correctly (draggableId is string)
        ? { ...task, eisenhower_quadrant: newQuadrantId }
        : task
    );

    onTasksUpdate(updatedTasks);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Step 3: Prioritize with Eisenhower Matrix</CardTitle>
        <CardDescription>Drag and drop tasks into the appropriate quadrant based on urgency and importance.</CardDescription>
      </CardHeader>
      <CardContent>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Unclassified Tasks List */}
            <Droppable droppableId={quadrants.UNCLASSIFIED.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`p-4 border rounded-md min-h-[300px] ${quadrants.UNCLASSIFIED.color}/10 ${snapshot.isDraggingOver ? `${quadrants.UNCLASSIFIED.color}/20` : ''}`}
                >
                  <h3 className={`font-semibold mb-3 text-center ${quadrants.UNCLASSIFIED.color.replace('bg-', 'text-')}`}>{quadrants.UNCLASSIFIED.title}</h3>
                  {/* Render tasks from the main tasks array */}
                  {getTasksByQuadrant(quadrants.UNCLASSIFIED.id).map((task, index) => (
                    <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`p-2 mb-2 border rounded bg-background shadow-sm ${snapshot.isDragging ? 'opacity-75' : ''}`}
                        >
                          <div className="flex flex-col">
                            <span>{task.title}</span>
                            {/* Updated frequency display */}
                            <span className="text-xs text-muted-foreground mt-1">
                              {frequencyDisplayMap[task.frequency] || task.frequency}
                              {(task.frequency === 'DAILY' || task.frequency === 'REGULAR') && task.repetitions > 1 ? ` (x${task.repetitions})` : ''}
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

            {/* Eisenhower Matrix Quadrants */}
            <div className="md:col-span-2 grid grid-cols-2 gap-4">
              {[quadrants.DO_FIRST, quadrants.SCHEDULE, quadrants.DELEGATE, quadrants.ELIMINATE].map(quadrant => (
                <Droppable key={quadrant.id} droppableId={quadrant.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-4 border rounded-md min-h-[150px] ${quadrant.color}/10 ${snapshot.isDraggingOver ? `${quadrant.color}/20` : ''}`}
                    >
                      <h3 className={`font-semibold mb-3 text-center ${quadrant.color.replace('bg-', 'text-')}`}>{quadrant.title}</h3>
                      {/* Render tasks from the main tasks array */}
                      {getTasksByQuadrant(quadrant.id).map((task, index) => (
                        <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`p-2 mb-2 border rounded bg-background shadow-sm ${snapshot.isDragging ? 'opacity-75' : ''}`}
                            >
                              <div className="flex flex-col">
                                <span>{task.title}</span>
                                {/* Updated frequency display */}
                                <span className="text-xs text-muted-foreground mt-1">
                                  {frequencyDisplayMap[task.frequency] || task.frequency}
                                  {(task.frequency === 'DAILY' || task.frequency === 'REGULAR') && task.repetitions > 1 ? ` (x${task.repetitions})` : ''}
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
              ))}
            </div>
          </div>
        </DragDropContext>
      </CardContent>
    </Card>
  );
}

export default Step3EisenhowerMatrix;
