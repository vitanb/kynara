import { createContext, useContext, useEffect, useState } from "react";

export type ThemeId = "clarity" | "mercury";

export interface ThemeDef {
  id: ThemeId;
  label: string;
  description: string;
  /** Preview swatches */
  sidebar: string;
  accent: string;
  card: string;
}

export const THEMES: ThemeDef[] = [
  {
    id: "clarity",
    label: "Clarity",
    description: "Light · Purple",
    sidebar: "#FFFFFF",
    accent:  "#6D5EF6",
    card:    "#FFFFFF",
  },
  {
    id: "mercury",
    label: "Mercury",
    description: "Dark · Purple",
    sidebar: "#0F131B",
    accent:  "#8B7DFF",
    card:    "#151A24",
  },
];

const VALID: ThemeId[] = ["clarity", "mercury"];

interface ThemeCtx {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
}

const Ctx = createContext<ThemeCtx>({ theme: "clarity", setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    const saved = localStorage.getItem("kynara_theme");
    // Migrate legacy ids: old "mercury-light" → "clarity"; anything invalid → clarity.
    if (saved === "mercury") return "mercury";
    return "clarity";
  });

  function setTheme(t: ThemeId) {
    setThemeState(t);
    localStorage.setItem("kynara_theme", t);
  }

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, []);

  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}

export function useTheme() { return useContext(Ctx); }
