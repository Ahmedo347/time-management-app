// src/pages/ScheduleWizardPage.jsx
// Ensure this import is present and correct
import api from "../api"; 

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // For redirecting after save
import Step1SmartGoals from '../components/wizard/Step1SmartGoals';
import Step2TaskInput from '../components/wizard/Step2TaskInput';
import Step3EisenhowerMatrix from '../components/wizard/Step3EisenhowerMatrix';
import Step4ScheduleBuilder from '../components/wizard/Step4ScheduleBuilder';
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast"; // For showing messages
import { useAuthStore } from '../store/authStore'; // To get the auth token

function ScheduleWizardPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [tasks, setTasks] = useState([]); // Store tasks defined in Step 2
  const [scheduleType, setScheduleType] = useState('Weekly'); // Weekly or Monthly
  const [smartAcknowledged, setSmartAcknowledged] = useState(false);
  // Lift scheduledTasks state up from Step4
  const [scheduledTasksData, setScheduledTasksData] = useState({}); 
  const [isSaving, setIsSaving] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();
  const totalSteps = 4;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleTasksUpdate = (updatedTasks) => {
    setTasks(updatedTasks);
  };

  const handleScheduleTypeChange = (type) => {
    setScheduleType(type);
  };
  
  const handleSmartAcknowledge = (acknowledged) => {
    setSmartAcknowledged(acknowledged);
  };

  // Handler for Step4 to update the schedule data state here
  const handleScheduleDataUpdate = (newScheduleData) => {
    console.log("Received schedule update from Step 4:", newScheduleData); // Keep this log
    setScheduledTasksData(newScheduleData);
  };

  const handleFinish = async () => {
    setIsSaving(true);
    try {
      // *** UPDATED DATA TRANSFORMATION WITH parseInt ***
      const transformedData = {};
      for (const dateStr in scheduledTasksData) {
        if (Object.hasOwnProperty.call(scheduledTasksData, dateStr)) {
          transformedData[dateStr] = scheduledTasksData[dateStr].map(taskInstance => ({
            // Ensure originalId is an integer
            originalId: parseInt(taskInstance.originalId, 10), 
            instanceNumber: taskInstance.instanceNumber // Keep only instanceNumber (can be null)
          }));
        }
      }
      // *** END DATA TRANSFORMATION ***

      console.log("Data being sent to api.saveSchedule (Transformed):", transformedData); // Log transformed data
      
      // Call API with the *transformed* data
      const response = await api.saveSchedule(transformedData); 

      console.log("API Response:", response); // Log API response
      toast({
        title: "Success!",
        description: response.message || "Your schedule has been saved.",
      });
      // Redirect to dashboard after successful save
      navigate('/dashboard'); 

    } catch (error) {
      console.error("Error saving schedule:", error);
      // Try to get more specific error details from backend response if available
      const errorDetail = error.details?.schedule_data?.[0] || error.details?.detail || error.details?.error || error.message;
      toast({
        title: "Error",
        description: `Save failed: ${errorDetail || "Could not save schedule. Please try again."}`, 
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1SmartGoals onAcknowledge={handleSmartAcknowledge} acknowledged={smartAcknowledged} />;
      case 2:
        return <Step2TaskInput tasks={tasks} onTasksUpdate={handleTasksUpdate} scheduleType={scheduleType} onScheduleTypeChange={handleScheduleTypeChange} />;
      case 3:
        return <Step3EisenhowerMatrix tasks={tasks} onTasksUpdate={handleTasksUpdate} />;
      case 4:
        return (
          <Step4ScheduleBuilder 
            tasks={tasks} 
            scheduleType={scheduleType} 
            initialScheduledTasks={scheduledTasksData} 
            onScheduleUpdate={handleScheduleDataUpdate} 
          />
        );
      default:
        return <div>Unknown Step</div>;
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Create Your {scheduleType} Schedule</h1>
      <Progress value={(currentStep / totalSteps) * 100} className="w-full mb-6" />
      <div className="mb-6 min-h-[400px]">
        {renderStep()}
      </div>
      <div className="flex justify-between">
        {currentStep > 1 && (
          <Button onClick={prevStep} variant="outline" disabled={isSaving}>
            Previous
          </Button>
        )}
        {currentStep === 1 && <div></div>} 

        {currentStep < totalSteps ? (
          <Button onClick={nextStep} disabled={isSaving}>
            Next
          </Button>
        ) : (
          <Button onClick={handleFinish} disabled={isSaving}>
            {isSaving ? "Saving..." : "Finish & Save Schedule"}
          </Button>
        )}
      </div>
    </div>
  );
}

export default ScheduleWizardPage;

