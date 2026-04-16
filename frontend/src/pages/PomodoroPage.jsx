import React from 'react';
import PomodoroTimer from '../components/lessons/PomodoroTimer';

function PomodoroPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Pomodoro Timer</h1>
      <div className="max-w-md mx-auto">
        <PomodoroTimer />
      </div>
    </div>
  );
}

export default PomodoroPage;

