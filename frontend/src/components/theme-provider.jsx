// src/components/theme-provider.jsx
import { createContext, useContext, useEffect, useState } from "react"

const ThemeProviderContext = createContext({
  theme: "light", // Default to light (Normal Mode)
  setTheme: () => null,
})

export function ThemeProvider({ children, defaultTheme = "light", storageKey = "vite-ui-theme", ...props }) {
  const [theme, setTheme] = useState(
    () => localStorage.getItem(storageKey) || defaultTheme
  )

  useEffect(() => {
    const root = window.document.documentElement

    root.classList.remove("light", "dark") // Remove any existing theme class
    // Add the current theme class ('light' or 'dark')
    // This ensures that if theme is somehow not 'light' or 'dark', no class is added beyond removing old ones.
    if (theme === "light" || theme === "dark") {
      root.classList.add(theme)
    }
    // If a theme was previously stored that isn't light or dark (e.g. "system" from a past version),
    // it will default to no specific theme class being added here, effectively falling back to browser defaults
    // or un-themed styles until a valid theme ('light' or 'dark') is set via the switcher.
    // However, since ThemeSwitcher now only sets 'light' or 'dark', and default is 'light',
    // this should robustly set 'light' or 'dark'.
  }, [theme])

  const value = {
    theme,
    setTheme: (newTheme) => {
      if (newTheme === "light" || newTheme === "dark") {
        localStorage.setItem(storageKey, newTheme)
        setTheme(newTheme)
      }
    },
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}

