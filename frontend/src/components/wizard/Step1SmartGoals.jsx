// src/components/wizard/Step1SmartGoals.jsx
import React from 'react';
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function Step1SmartGoals({ onAcknowledge, acknowledged }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Step 1: Understanding SMART Goals</CardTitle>
        <CardDescription>Learn how to set effective goals before adding tasks.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-semibold text-lg">What are SMART Goals?</p>
        <p>SMART is an acronym that stands for:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li><strong>Specific:</strong> Clearly define what you want to accomplish. What exactly do you want to achieve?</li>
          <li><strong>Measurable:</strong> How will you track your progress and know when you have reached your goal?</li>
          <li><strong>Achievable:</strong> Is the goal realistic and attainable within your resources and constraints?</li>
          <li><strong>Relevant:</strong> Does the goal align with your broader objectives and values? Is it worthwhile?</li>
          <li><strong>Time-bound:</strong> Set a specific deadline or timeframe for achieving the goal. When will it be completed?</li>
        </ul>
        <p>
          Setting SMART goals provides clarity, focus, and motivation. It helps you turn your aspirations into actionable steps.
        </p>
       
         
        
      </CardContent>
    </Card>
  );
}

export default Step1SmartGoals;

