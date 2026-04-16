// src/components/wizard/Step2TaskInput.jsx
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Edit } from "lucide-react"; // Icons
import { format, parseISO } from "date-fns"; // For displaying dates
import api from "../../api"; // *** IMPORT API ***
import { useToast } from "@/components/ui/use-toast"; // For showing messages

// Frequency display mapping
const frequencyDisplayMap = {
  "ONE_TIME": "One-time",
  "DAILY": "Daily",
  "REGULAR": "Regular",
};

function Step2TaskInput({ tasks, onTasksUpdate, scheduleType, onScheduleTypeChange }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [frequency, setFrequency] = useState("ONE_TIME");
  const [repetitions, setRepetitions] = useState(1);
  const [editingTaskId, setEditingTaskId] = useState(null); // Stores backend ID if editing
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title) {
        toast({ title: "Error", description: "Task title is required.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);

    const taskRepetitions = (frequency === "DAILY" || frequency === "REGULAR") ? repetitions : 1;

    // Data to be sent to the backend
    const taskDataToSave = {
      title,
      description,
      deadline: deadline || null, // Send null if empty
      frequency,
      repetitions: taskRepetitions,
      // Default values for fields not yet in this form, backend might have defaults or expect them
      priority: "MEDIUM", // Or get from form if added
      eisenhower_quadrant: "UNCLASSIFIED", // Or get from form if added
    };

    try {
      let updatedTasks;
      if (editingTaskId) {
        // Update existing task
        const updatedTaskFromBackend = await api.updateTask(editingTaskId, taskDataToSave);
        updatedTasks = tasks.map(task => task.id === editingTaskId ? updatedTaskFromBackend : task);
        toast({ title: "Success", description: "Task updated successfully." });
      } else {
        // Add new task
        const newTaskFromBackend = await api.createTask(taskDataToSave);
        updatedTasks = [...tasks, newTaskFromBackend];
        toast({ title: "Success", description: "Task added successfully." });
      }
      onTasksUpdate(updatedTasks);
      resetForm();
    } catch (error) {
      console.error("Error saving task:", error);
      const errorDetail = error.details?.detail || error.message || "Could not save task.";
      toast({
        title: "Error Saving Task",
        description: errorDetail,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async (id) => {
    setIsSubmitting(true);
    try {
      await api.deleteTask(id);
      onTasksUpdate(tasks.filter(task => task.id !== id));
      if (editingTaskId === id) {
        resetForm();
      }
      toast({ title: "Success", description: "Task deleted successfully." });
    } catch (error) {
      console.error("Error deleting task:", error);
      const errorDetail = error.details?.detail || error.message || "Could not delete task.";
      toast({
        title: "Error Deleting Task",
        description: errorDetail,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditTask = (task) => {
    setEditingTaskId(task.id); // task.id is already the backend ID
    setTitle(task.title);
    setDescription(task.description || "");
    // Ensure deadline is correctly formatted for datetime-local input
    // Backend sends ISO string like "2024-05-15T10:00:00Z" or null
    setDeadline(task.deadline ? format(parseISO(task.deadline), "yyyy-MM-dd'T'HH:mm") : "");
    setFrequency(task.frequency);
    setRepetitions(task.repetitions || 1);
  };

  const resetForm = () => {
    setEditingTaskId(null);
    setTitle("");
    setDescription("");
    setDeadline("");
    setFrequency("ONE_TIME");
    setRepetitions(1);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{editingTaskId ? "Edit Task" : "Step 2: Add Your Tasks"}</CardTitle>
          <CardDescription>Define the tasks you want to schedule. Tasks are saved immediately.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddTask} className="space-y-4">
            <div>
              <Label htmlFor="scheduleType">Schedule Type</Label>
              <Select value={scheduleType} onValueChange={onScheduleTypeChange} disabled={isSubmitting}>
                <SelectTrigger id="scheduleType">
                  <SelectValue placeholder="Select schedule type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Weekly">Weekly</SelectItem>
                  <SelectItem value="Monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="task-title">Task Title</Label>
              <Input
                id="task-title"
                placeholder="e.g., Prepare presentation"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="task-description">Description (Optional)</Label>
              <Textarea
                id="task-description"
                placeholder="Add more details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div>
              <Label htmlFor="task-deadline">Deadline (Optional)</Label>
              <Input
                id="task-deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="task-frequency">Frequency</Label>
                <Select value={frequency} onValueChange={setFrequency} disabled={isSubmitting}>
                  <SelectTrigger id="task-frequency">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ONE_TIME">One-time</SelectItem>
                    <SelectItem value="DAILY">Daily</SelectItem>
                    <SelectItem value="REGULAR">Regular (Weekly/Monthly)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {(frequency === "DAILY" || frequency === "REGULAR") && (
                <div>
                  <Label htmlFor="task-repetitions">Repetitions</Label>
                  <Input
                    id="task-repetitions"
                    type="number"
                    min="1"
                    value={repetitions}
                    onChange={(e) => setRepetitions(Math.max(1, parseInt(e.target.value) || 1))}
                    placeholder="e.g., 5"
                    disabled={isSubmitting}
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end space-x-2">
                {editingTaskId && (
                    <Button type="button" variant="outline" onClick={resetForm} disabled={isSubmitting}>Cancel Edit</Button>
                )}
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? (editingTaskId ? "Updating..." : "Adding...") : (editingTaskId ? "Update Task" : "Add Task")}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Task List</CardTitle>
          <CardDescription>Tasks added for your {scheduleType} schedule.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {tasks.length === 0 ? (
            <p className="text-muted-foreground">No tasks added yet.</p>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-3 border rounded-md bg-muted/50">
                <div>
                  <p className="font-medium">{task.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {frequencyDisplayMap[task.frequency] || task.frequency}
                    {(task.frequency === "DAILY" || task.frequency === "REGULAR") && task.repetitions > 1 ? ` (x${task.repetitions})` : ""}
                    {task.deadline ? ` | Due: ${format(parseISO(task.deadline), "PPp")}` : ""}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="icon" onClick={() => handleEditTask(task)} disabled={isSubmitting}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteTask(task.id)} className="text-red-500 hover:text-red-600" disabled={isSubmitting}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Step2TaskInput;

