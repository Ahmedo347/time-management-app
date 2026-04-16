// src/components/lessons/PomodoroTimer.jsx
import React, { useState, useEffect } from "react"; // Removed useRef as interval is in store
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { Play, Pause, RotateCcw, Settings } from "lucide-react";
import { usePomodoroStore } from "../../store/pomodoroStore"; // Adjusted path

function PomodoroTimer() {
  const {
    minutes,
    seconds,
    isActive,
    mode,
    pomodorosCompleted,
    workMinutes,
    shortBreakMinutes,
    longBreakMinutes,
    toggleTimer,
    resetTimer,
    switchMode,
    saveSettings,
  } = usePomodoroStore();

  // Local state for settings modal inputs and visibility
  const [inputWorkMinutes, setInputWorkMinutes] = useState(workMinutes);
  const [inputShortBreakMinutes, setInputShortBreakMinutes] = useState(shortBreakMinutes);
  const [inputLongBreakMinutes, setInputLongBreakMinutes] = useState(longBreakMinutes);
  const [showSettings, setShowSettings] = useState(false);

  const { toast } = useToast();

  // Update input fields when global settings change (e.g. loaded from localStorage initially)
  useEffect(() => {
    setInputWorkMinutes(workMinutes);
    setInputShortBreakMinutes(shortBreakMinutes);
    setInputLongBreakMinutes(longBreakMinutes);
  }, [workMinutes, shortBreakMinutes, longBreakMinutes]);

  const totalSeconds = minutes * 60 + seconds;
  const initialTotalSeconds = (mode === "work" ? workMinutes : mode === "shortBreak" ? shortBreakMinutes : longBreakMinutes) * 60;
  const progress = initialTotalSeconds > 0 ? ((initialTotalSeconds - totalSeconds) / initialTotalSeconds) * 100 : 0;

  const handleSettingsSave = (e) => {
      e.preventDefault();
      const newSettings = {
        work: parseInt(inputWorkMinutes, 10) || 1,
        shortBreak: parseInt(inputShortBreakMinutes, 10) || 1,
        longBreak: parseInt(inputLongBreakMinutes, 10) || 1,
      };
      saveSettings(newSettings); // Call action from store
      setShowSettings(false);
      toast({ title: "Settings Saved", description: "Timer durations updated and saved." });
  };
  
  const openSettingsModal = () => {
    // Ensure input fields are synced with current store values when opening
    setInputWorkMinutes(usePomodoroStore.getState().workMinutes);
    setInputShortBreakMinutes(usePomodoroStore.getState().shortBreakMinutes);
    setInputLongBreakMinutes(usePomodoroStore.getState().longBreakMinutes);
    setShowSettings(true);
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="flex space-x-2 mb-4">
        <Button variant={mode === "work" ? "default" : "outline"} onClick={() => switchMode("work")}>Work</Button>
        <Button variant={mode === "shortBreak" ? "default" : "outline"} onClick={() => switchMode("shortBreak")}>Short Break</Button>
        <Button variant={mode === "longBreak" ? "default" : "outline"} onClick={() => switchMode("longBreak")}>Long Break</Button>
      </div>

      <div className="text-6xl font-bold font-mono mb-2">
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </div>

      <Progress value={progress} className="w-full max-w-xs mb-4" />

      <div className="flex space-x-4">
        <Button onClick={toggleTimer} size="lg">
          {isActive ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
          {isActive ? "Pause" : "Start"}
        </Button>
        <Button onClick={resetTimer} variant="outline" size="lg">
          <RotateCcw className="mr-2 h-5 w-5" />
          Reset
        </Button>
         <Button onClick={openSettingsModal} variant="ghost" size="icon">
            <Settings className="h-5 w-5" />
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">Pomodoros completed: {pomodorosCompleted}</p>

      {showSettings && (
        <form onSubmit={handleSettingsSave} className="mt-6 p-4 border rounded-md w-full max-w-md space-y-4 bg-muted/50">
            <h3 className="text-lg font-semibold text-center">Timer Settings</h3>
             <div className="grid grid-cols-3 items-center gap-2">
                <Label htmlFor="work-minutes">Work (min):</Label>
                <Input 
                    id="work-minutes" 
                    type="number" 
                    min="1" 
                    value={inputWorkMinutes}
                    onChange={(e) => setInputWorkMinutes(parseInt(e.target.value, 10) || 1)}
                    className="col-span-2"
                />
            </div>
             <div className="grid grid-cols-3 items-center gap-2">
                <Label htmlFor="short-break-minutes">Short Break (min):</Label>
                <Input 
                    id="short-break-minutes" 
                    type="number" 
                    min="1" 
                    value={inputShortBreakMinutes}
                    onChange={(e) => setInputShortBreakMinutes(parseInt(e.target.value, 10) || 1)}
                    className="col-span-2"
                />
            </div>
             <div className="grid grid-cols-3 items-center gap-2">
                <Label htmlFor="long-break-minutes">Long Break (min):</Label>
                <Input 
                    id="long-break-minutes" 
                    type="number" 
                    min="1" 
                    value={inputLongBreakMinutes}
                    onChange={(e) => setInputLongBreakMinutes(parseInt(e.target.value, 10) || 1)}
                    className="col-span-2"
                />
            </div>
            <div className="flex justify-end">
                 <Button type="submit">Save Settings</Button>
            </div>
        </form>
      )}
    </div>
  );
}

export default PomodoroTimer;

