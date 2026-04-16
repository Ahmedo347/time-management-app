import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const POMODORO_SETTINGS_KEY = "pomodoroSettings"; // Reuse the same key for settings

// Helper to get initial settings from localStorage or defaults
const getInitialSettings = () => {
  try {
    const savedSettings = localStorage.getItem(POMODORO_SETTINGS_KEY);
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      return {
        work: parseInt(parsed.work, 10) || 25,
        shortBreak: parseInt(parsed.shortBreak, 10) || 5,
        longBreak: parseInt(parsed.longBreak, 10) || 15,
      };
    }
  } catch (error) {
    console.error("Error parsing pomodoro settings from localStorage:", error);
  }
  return {
    work: 25,
    shortBreak: 5,
    longBreak: 15,
  };
};

let intervalRef = null; // Keep intervalRef outside the store, manage it via actions

export const usePomodoroStore = create(
  persist(
    (set, get) => ({
      // Settings (durable, from localStorage)
      workMinutes: getInitialSettings().work,
      shortBreakMinutes: getInitialSettings().shortBreak,
      longBreakMinutes: getInitialSettings().longBreak,

      // Timer State (volatile, not persisted across browser close, but across navigation)
      minutes: getInitialSettings().work, // Initialize with work duration
      seconds: 0,
      isActive: false,
      mode: "work", // work, shortBreak, longBreak
      pomodorosCompleted: 0,

      // Actions
      _tick: () => {
        if (get().seconds > 0) {
          set((state) => ({ seconds: state.seconds - 1 }));
        } else if (get().minutes > 0) {
          set((state) => ({ minutes: state.minutes - 1, seconds: 59 }));
        } else {
          get()._stopInterval(); // Stop before handling end
          get().handleTimerEnd();
        }
      },

      _startInterval: () => {
        if (intervalRef) clearInterval(intervalRef); // Clear any existing interval
        intervalRef = setInterval(get()._tick, 1000);
      },

      _stopInterval: () => {
        if (intervalRef) {
          clearInterval(intervalRef);
          intervalRef = null;
        }
      },

      toggleTimer: () => {
        if (get().isActive) {
          get()._stopInterval();
        } else {
          get()._startInterval();
        }
        set((state) => ({ isActive: !state.isActive }));
      },

      resetTimer: () => {
        get()._stopInterval();
        const currentMode = get().mode;
        let newMinutes;
        if (currentMode === "shortBreak") {
          newMinutes = get().shortBreakMinutes;
        } else if (currentMode === "longBreak") {
          newMinutes = get().longBreakMinutes;
        } else {
          newMinutes = get().workMinutes;
        }
        set({
          isActive: false,
          minutes: newMinutes,
          seconds: 0,
        });
      },

      switchMode: (newMode) => {
        get()._stopInterval();
        let newMinutes;
        if (newMode === "shortBreak") {
          newMinutes = get().shortBreakMinutes;
        } else if (newMode === "longBreak") {
          newMinutes = get().longBreakMinutes;
        } else {
          newMinutes = get().workMinutes;
        }
        set({
          isActive: false,
          mode: newMode,
          minutes: newMinutes,
          seconds: 0,
        });
      },

      handleTimerEnd: () => {
        // Basic notification for now, can be enhanced with toast from component later
        console.log(`${get().mode === "work" ? "Work" : "Break"} session finished!`); 
        if (get().mode === "work") {
          const newPomodorosCompleted = get().pomodorosCompleted + 1;
          set({ pomodorosCompleted: newPomodorosCompleted });
          if (newPomodorosCompleted % 4 === 0) {
            get().switchMode("longBreak");
          } else {
            get().switchMode("shortBreak");
          }
        } else {
          get().switchMode("work");
        }
      },

      saveSettings: (newSettings) => {
        localStorage.setItem(POMODORO_SETTINGS_KEY, JSON.stringify(newSettings));
        set({
          workMinutes: newSettings.work,
          shortBreakMinutes: newSettings.shortBreak,
          longBreakMinutes: newSettings.longBreak,
        });
        // If timer is not active, update current mode display to new settings
        if (!get().isActive) {
            if (get().mode === "work") set({ minutes: newSettings.work, seconds: 0 });
            else if (get().mode === "shortBreak") set({ minutes: newSettings.shortBreak, seconds: 0 });
            else if (get().mode === "longBreak") set({ minutes: newSettings.longBreak, seconds: 0 });
        }
      },

      // Initialize timer state (e.g., on app load if needed, though persist helps)
      // This might not be strictly necessary if persist is set up correctly for settings
      // and timer state is volatile.
      initializeState: () => {
        const settings = getInitialSettings();
        set({
            workMinutes: settings.work,
            shortBreakMinutes: settings.shortBreak,
            longBreakMinutes: settings.longBreak,
            // Reset timer state based on initial settings if not active
            minutes: get().isActive ? get().minutes : settings.work, 
            seconds: get().isActive ? get().seconds : 0,
            mode: get().isActive ? get().mode : "work",
        });
      }
    }),
    {
      name: "pomodoro-timer-storage", // name of the item in the storage (must be unique)
      storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
      partialize: (state) => ({
        // Only persist settings, not the active timer state like minutes, seconds, isActive
        workMinutes: state.workMinutes,
        shortBreakMinutes: state.shortBreakMinutes,
        longBreakMinutes: state.longBreakMinutes,
        pomodorosCompleted: state.pomodorosCompleted, // Persist completed count
      }),
    }
  )
);

// Call initializeState on load to ensure settings are applied if not using persist for all state
// Or rely on persist to load the settings part and initialize volatile parts manually
usePomodoroStore.getState().initializeState();

