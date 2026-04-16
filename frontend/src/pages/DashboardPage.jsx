// src/pages/DashboardPage.jsx
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TaskListView from "../components/dashboard/TaskListView";
import TaskCalendarView from "../components/dashboard/TaskCalendarView";
import TaskModal from "../components/dashboard/TaskModal"; // For Create/Edit
import { apiClient } from "../store/authStore"; // Use the configured axios instance
import { useToast } from "@/components/ui/use-toast";
import { PlusCircle } from "lucide-react";
import { format } from 'date-fns';

function DashboardPage() {
  const [tasks, setTasks] = useState([]); // For List View (original tasks)
  const [scheduledTasks, setScheduledTasks] = useState([]); // For Calendar View (scheduled instances)
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // Task to edit in modal
  const { toast } = useToast();

  const fetchTasks = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch base tasks for List View and for creating new scheduled tasks if needed
      const tasksResponse = await apiClient.get("/tasks/");
      setTasks(tasksResponse.data || []); 

      // Fetch scheduled task instances for Calendar View
      const scheduledTasksResponse = await apiClient.get("/scheduled-tasks/");
      setScheduledTasks(scheduledTasksResponse.data || []);

    } catch (err) {
      console.error("Failed to fetch tasks or scheduled tasks:", err);
      const errorMessage = err.response?.data?.detail || err.message || "Failed to load dashboard data.";
      setError(errorMessage);
      toast({ variant: "destructive", title: "Error", description: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleOpenModal = (task = null) => {
    if (task && task.task && typeof task.task === "object") { 
        setEditingTask(task.task); 
    } else if (task && task.id) { 
        setEditingTask(task);
    } else {
        setEditingTask(null); 
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSaveTask = async (taskDataFromModal) => {
    setIsLoading(true);
    // Separate the schedule_on_date from the actual task data to be sent to /tasks/ endpoint
    const { schedule_on_date, ...actualTaskData } = taskDataFromModal;

    const isEditing = !!editingTask;
    const url = isEditing ? `/tasks/${editingTask.id}/` : "/tasks/";
    const method = isEditing ? "put" : "post";

    try {
      // Step 1: Save the base task (create or update)
      const taskResponse = await apiClient[method](url, actualTaskData);
      const savedTask = taskResponse.data;
      toast({ title: `Task ${isEditing ? "Updated" : "Created"}`, description: `"${savedTask.title}" saved successfully.` });

      // Step 2: If a schedule_on_date is provided, create a new scheduled task instance
      // This applies mainly for new tasks or if we decide to allow re-scheduling on edit this way.
      // For now, primarily for new tasks created via modal.
      if (schedule_on_date && savedTask && savedTask.id) {
        try {
          const scheduledTaskPayload = {
            task: savedTask.id, // ID of the newly created/updated task
            scheduled_date: schedule_on_date, // YYYY-MM-DD format from modal
            // Backend should handle user association and other defaults (e.g., is_completed=false)
          };
          await apiClient.post("/scheduled-tasks/", scheduledTaskPayload);
          toast({ title: "Task Scheduled", description: `"${savedTask.title}" has been scheduled for ${format(new Date(schedule_on_date + 'T00:00:00'), "MMMM d, yyyy")}.` });
        } catch (scheduleErr) {
          console.error("Failed to schedule task:", scheduleErr.response?.data || scheduleErr.message);
          // Provide more specific error for scheduling failure
          const scheduleErrorMsg = scheduleErr.response?.data?.detail || 
                                   (scheduleErr.response?.data && typeof scheduleErr.response.data === "object" ? JSON.stringify(scheduleErr.response.data) : scheduleErr.message) || 
                                   "An unknown error occurred during scheduling.";
          toast({ 
            variant: "destructive", 
            title: "Scheduling Error", 
            description: `The task "${savedTask.title}" was saved, but failed to schedule: ${scheduleErrorMsg}` 
          });
          // Even if scheduling fails, the base task was saved. The user might need to schedule manually via wizard.
        }
      }

      fetchTasks(); // Refresh both task lists (tasks and scheduledTasks)
      handleCloseModal();
    } catch (err) {
      console.error(`Failed to ${isEditing ? "update" : "create"} task:`, err.response?.data || err.message);
      const saveErrorMsg = err.response?.data?.detail || 
                           (err.response?.data && typeof err.response.data === "object" ? JSON.stringify(err.response.data) : err.message) || 
                           "An unknown error occurred while saving the task.";
      toast({ variant: "destructive", title: "Error Saving Task", description: `Failed to save task. ${saveErrorMsg}` });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task? This will also remove all its scheduled instances.")) return;
    
    setIsLoading(true);
    try {
      await apiClient.delete(`/tasks/${taskId}/`);
      toast({ title: "Task Deleted", description: "Task removed successfully." });
      fetchTasks(); 
    } catch (err) {
      console.error("Failed to delete task:", err);
      toast({ variant: "destructive", title: "Error", description: "Failed to delete task." });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleUpdateScheduledTaskPartial = async (scheduledTaskId, updateData) => {
    setIsLoading(true);
    try {
        let response;
        const originalTask = scheduledTasks.find(st => st.id === scheduledTaskId);

        if (!originalTask) {
            console.error("Scheduled task not found for update:", scheduledTaskId);
            toast({ variant: "destructive", title: "Error", description: "Could not find the task to update." });
            setIsLoading(false);
            return;
        }

        if (updateData.hasOwnProperty('scheduled_date')) {
            // This is a date change, likely from drag-and-drop. Use PUT.
            const payload = {
                ...originalTask, // Spread existing fields from the task in state
                scheduled_date: updateData.scheduled_date, // Apply the new date
                // Ensure 'task' field is the ID of the base task
                task: originalTask.task.id ? originalTask.task.id : originalTask.task, 
            };
            
            response = await apiClient.put(`/scheduled-tasks/${scheduledTaskId}/`, payload);
            toast({ title: "Task Rescheduled", description: `Task successfully moved to ${updateData.scheduled_date}.` });
        } else {
            // For other partial updates like 'is_completed', use PATCH.
            response = await apiClient.patch(`/scheduled-tasks/${scheduledTaskId}/`, updateData);
            toast({ title: "Task Updated", description: "Task status updated successfully." });
        }

        // Update local state with the response from the server
        setScheduledTasks(prevScheduledTasks =>
            prevScheduledTasks.map(st => (st.id === scheduledTaskId ? response.data : st))
        );

        fetchTasks(); // Refetch to ensure calendar and list views are consistent

    } catch (err) {
        console.error("Failed to update scheduled task:", err.response?.data || err.message);
        let errorDetail = "Failed to update task.";
        if (err.response?.data) {
            if (typeof err.response.data === 'string') {
                errorDetail = err.response.data;
            } else if (Array.isArray(err.response.data)) {
                errorDetail = err.response.data.join(", ");
            } else if (typeof err.response.data.detail === 'string') {
                errorDetail = err.response.data.detail;
            } else if (typeof err.response.data === 'object') {
                const messages = Object.values(err.response.data).flat().join("; ");
                if (messages) errorDetail = messages;
            }
        } else if (err.message) {
            errorDetail = err.message;
        }
        toast({ variant: "destructive", title: "Update Error", description: errorDetail });
    } finally {
        setIsLoading(false);
    }
};

  const handleUpdateTaskPartial = async (taskId, updateData) => {
    setIsLoading(true);
    try {
        const response = await apiClient.patch(`/tasks/${taskId}/`, updateData);
        setTasks(prevTasks => prevTasks.map(t => t.id === taskId ? response.data : t));
        // If a base task property changes, it might affect how scheduled tasks are displayed or handled.
        // For now, refetching all tasks to ensure consistency.
        fetchTasks();
    } catch (err) {
        console.error("Failed to update task partial:", err.response?.data || err.message);
        toast({ variant: "destructive", title: "Error", description: "Failed to update task property." });
    } finally {
        setIsLoading(false);
    }
};


  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Task Dashboard</h1>
        <Button onClick={() => handleOpenModal()}> 
          <PlusCircle className="mr-2 h-4 w-4" /> Create New Task
        </Button>
      </div>

      {isLoading && !isModalOpen && <p>Loading data...</p>} {/* Show loading only if modal is not open or for background fetches */}
      {error && <p className="text-red-500">{error}</p>}

      <Tabs defaultValue="list" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>
        <TabsContent value="list">
          <TaskListView 
            tasks={tasks} 
            scheduledTasks={scheduledTasks} // Pass scheduledTasks to TaskListView
            onEditTask={handleOpenModal} 
            onDeleteTask={handleDeleteTask} 
            onUpdateTask={handleUpdateTaskPartial} 
          />
        </TabsContent>
        <TabsContent value="calendar">
          <TaskCalendarView 
            scheduledTasks={scheduledTasks} 
            onEditTask={handleOpenModal} 
            onUpdateScheduledTask={handleUpdateScheduledTaskPartial} 
          />
        </TabsContent>
      </Tabs>

      {isModalOpen && (
        <TaskModal 
          isOpen={isModalOpen} 
          onClose={handleCloseModal} 
          onSave={handleSaveTask} 
          task={editingTask} 
          isLoading={isLoading} // Pass loading state to modal for disabling form elements
        />
      )}
    </div>
  );
}

export default DashboardPage;

