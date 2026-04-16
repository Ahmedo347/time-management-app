// src/pages/LessonsPage.jsx
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
// Removed PomodoroTimer import

function LessonsPage() {
  return (
    <div className="container mx-auto p-4 space-y-6">
      <h1 className="text-3xl font-bold mb-6">Time Management Techniques</h1>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="text-xl font-semibold">SMART Goals</AccordionTrigger>
          <AccordionContent className="space-y-3 text-base">
            <p>SMART is an acronym designed to help in goal setting. To make sure your goals are clear and reachable, each one should be:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>Specific (Simple, Sensible, Significant):</strong> Define the goal as much as possible with no ambiguous language. Who is involved, what do I want to accomplish, where is it located, when do I want to achieve it, why am I doing this?</li>
              <li><strong>Measurable (Meaningful, Motivating):</strong> Can you track the progress and measure the outcome? How much, how many, how will I know when my goal is accomplished?</li>
              <li><strong>Achievable (Agreed, Attainable):</strong> Is the goal reasonable enough to be accomplished? Make sure the goal is not out of reach or below standard performance.</li>
              <li><strong>Relevant (Reasonable, Realistic and Resourced, Results-based):</strong> Is the goal worthwhile and will it meet your needs? Is it consistent with other established goals?</li>
              <li><strong>Time-bound (Time-based, Time limited, Time/cost limited, Timely, Time-sensitive):</strong> Your goal must have a deadline. A commitment to a deadline helps focus your efforts on completion of the goal on or before the due date.</li>
            </ul>
            <p>Using SMART goals sets you up for success by making your objectives specific, trackable, and realistic.</p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2">
          <AccordionTrigger className="text-xl font-semibold">Eisenhower Matrix</AccordionTrigger>
          <AccordionContent className="space-y-3 text-base">
            <p>The Eisenhower Matrix, also known as the Urgent-Important Matrix, helps you prioritize tasks based on urgency and importance, sorting less urgent and important tasks which you should either delegate or not do at all.</p>
            <p>Tasks are categorized into four quadrants:</p>
            <ol className="list-decimal pl-6 space-y-1">
              <li><strong>Urgent and Important (Do First):</strong> Tasks with deadlines or consequences. Handle these tasks immediately.</li>
              <li><strong>Important, but Not Urgent (Schedule):</strong> Tasks without a pressing deadline, but that help achieve long-term goals. Schedule time to work on these.</li>
              <li><strong>Urgent, but Not Important (Delegate):</strong> Tasks that must be done soon but don't contribute to long-term goals. Delegate these if possible.</li>
              <li><strong>Not Urgent and Not Important (Eliminate):</strong> Distractions or unnecessary tasks. Avoid or eliminate these.</li>
            </ol>
            <p>This method helps you focus on what truly matters, improving productivity and reducing stress.</p>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3">
          <AccordionTrigger className="text-xl font-semibold">Pomodoro Technique</AccordionTrigger>
          <AccordionContent className="space-y-3 text-base">
            <p>The Pomodoro Technique is a time management method developed by Francesco Cirillo in the late 1980s. It uses a timer to break work into intervals, traditionally 25 minutes in length, separated by short breaks.</p>
            <p>The basic steps are:</p>
            <ol className="list-decimal pl-6 space-y-1">
              <li>Choose a task to be accomplished.</li>
              <li>Set the Pomodoro timer (typically for 25 minutes).</li>
              <li>Work on the task until the timer rings.</li>
              <li>After the timer rings, put a checkmark on a piece of paper.</li>
              <li>Take a short break (3-5 minutes).</li>
              <li>After four Pomodoros, take a longer break (15-30 minutes).</li>
            </ol>
            <p>This technique helps combat procrastination, improve focus, and manage distractions.</p>
            {/* Removed PomodoroTimer component card */}
          </AccordionContent>
        </AccordionItem>
      </Accordion>

       <Card>
          <CardHeader>
            <CardTitle>General Productivity Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p><strong>Avoid Multitasking:</strong> Focus on one task at a time for better quality and efficiency.</p>
            <p><strong>Take Regular Breaks:</strong> Step away from your work periodically to rest your mind and body.</p>
            <p><strong>Plan Your Day:</strong> Spend a few minutes each morning or the night before to outline your tasks.</p>
            <p><strong>Minimize Distractions:</strong> Turn off notifications and create a focused work environment.</p>
          </CardContent>
        </Card>

    </div>
  );
}

export default LessonsPage;

