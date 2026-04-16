// src/components/dashboard/TaskModal.jsx
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, parseISO, formatISO } from 'date-fns';

function TaskModal({ isOpen, onClose, onSave, task, isLoading }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [frequency, setFrequency] = useState("ONE_TIME");
  const [priority, setPriority] = useState("MEDIUM");
  const [eisenhowerQuadrant, setEisenhowerQuadrant] = useState("UNCLASSIFIED");
  const [scheduleForDate, setScheduleForDate] = useState(""); // New state for scheduling

  useEffect(() => {
    if (task) {
      setTitle(task.title || "");
      setDescription(task.description || "");
      try {
          setDeadline(task.deadline ? format(parseISO(task.deadline), "yyyy-MM-dd'T'HH:mm") : "");
      } catch {
          setDeadline("");
      }
      setFrequency(task.frequency || "ONE_TIME");
      setPriority(task.priority || "MEDIUM");
      setEisenhowerQuadrant(task.eisenhower_quadrant || "UNCLASSIFIED");
      // If editing a task, we don't pre-fill scheduleForDate unless it's part of task data, 
      // which it currently isn't for this modal's purpose (it's for new scheduling).
      setScheduleForDate(""); 
    } else {
      // Reset form for new task
      setTitle("");
      setDescription("");
      setDeadline("");
      setFrequency("ONE_TIME");
      setPriority("MEDIUM");
      setEisenhowerQuadrant("UNCLASSIFIED");
      setScheduleForDate(""); // Reset schedule date for new task
    }
  }, [task, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title) return; 

    const taskData = {
      title,
      description,
      deadline: deadline || null, 
      frequency,
      priority,
      eisenhower_quadrant: eisenhowerQuadrant,
      schedule_on_date: scheduleForDate || null, // Include schedule_on_date
    };
    onSave(taskData);
  };

  const handleSaveAndScheduleToday = (e) => {
    e.preventDefault();
    if (!title) return;

    const today = format(new Date(), "yyyy-MM-dd"); // Format today's date as YYYY-MM-DD

    const taskData = {
      title,
      description,
      deadline: deadline || null,
      frequency,
      priority,
      eisenhower_quadrant: eisenhowerQuadrant,
      schedule_on_date: today, // Set schedule_on_date to today
    };
    onSave(taskData);
  };

  const handleOpenChange = (open) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Create New Task'}</DialogTitle>
          <DialogDescription>
            {task ? 'Update the details of your task.' : 'Fill in the details for your new task.'}
          </DialogDescription>
        </DialogHeader>
        {/* Main form for Save Task button */}
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">Title</Label>
            <Input 
              id="title" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              className="col-span-3" 
              required 
              disabled={isLoading}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">Description</Label>
            <Textarea 
              id="description" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              className="col-span-3" 
              placeholder="Optional details..."
              disabled={isLoading}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="deadline" className="text-right">Deadline</Label>
            <Input 
              id="deadline" 
              type="datetime-local" 
              value={deadline} 
              onChange={(e) => setDeadline(e.target.value)} 
              className="col-span-3" 
              disabled={isLoading}
            />
          </div>
          {/* New field for scheduling on a specific day */}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="scheduleForDate" className="text-right">Schedule for day</Label>
            <Input 
              id="scheduleForDate" 
              type="date" 
              value={scheduleForDate} 
              onChange={(e) => setScheduleForDate(e.target.value)} 
              className="col-span-3" 
              disabled={isLoading}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="frequency" className="text-right">Frequency</Label>
            <Select value={frequency} onValueChange={setFrequency} disabled={isLoading}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ONE_TIME">One-time</SelectItem>
                <SelectItem value="DAILY">Daily</SelectItem>
                <SelectItem value="REGULAR">Regular (Weekly/Monthly)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="priority" className="text-right">Priority</Label>
            <Select value={priority} onValueChange={setPriority} disabled={isLoading}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="HIGH">High</SelectItem>
                <SelectItem value="MEDIUM">Medium</SelectItem>
                <SelectItem value="LOW">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="eisenhower" className="text-right">Quadrant</Label>
            <Select value={eisenhowerQuadrant} onValueChange={setEisenhowerQuadrant} disabled={isLoading}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select Eisenhower Quadrant" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UNCLASSIFIED">Unclassified</SelectItem>
                <SelectItem value="DO_FIRST">Do First (Urgent/Important)</SelectItem>
                <SelectItem value="SCHEDULE">Schedule (Important/Not Urgent)</SelectItem>
                <SelectItem value="DELEGATE">Delegate (Urgent/Not Important)</SelectItem>
                <SelectItem value="ELIMINATE">Eliminate (Not Urgent/Not Important)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>Cancel</Button>
            {/* New button for Save & Schedule for Today */}
            <Button type="button" onClick={handleSaveAndScheduleToday} disabled={isLoading} className="ml-2">
              {isLoading ? 'Saving...' : 'Save & Schedule for Today'}
            </Button>
            <Button type="submit" disabled={isLoading} className="ml-2">
              {isLoading ? 'Saving...' : 'Save Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default TaskModal;

