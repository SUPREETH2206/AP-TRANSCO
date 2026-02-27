import { Moon, Sun } from "lucide-react"
import { useTheme } from "./ThemeProvider"

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();

    return (
        <div className="flex items-center gap-1.5 bg-muted/50 p-1 rounded-full border border-border/50 shadow-inner">
            <button
                onClick={() => setTheme("light")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest transition-all ${theme === "light"
                    ? "bg-background text-primary shadow-sm scale-100"
                    : "text-muted-foreground hover:text-foreground opacity-60 hover:opacity-100 scale-95"
                    }`}
            >
                <Sun className="h-3 w-3" />
                LIGHT
            </button>
            <button
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest transition-all ${theme === "dark"
                    ? "bg-primary text-primary-foreground shadow-lg scale-105 shadow-primary/20"
                    : "text-muted-foreground hover:text-foreground opacity-60 hover:opacity-100 scale-95"
                    }`}
            >
                <Moon className="h-3 w-3" />
                DARK
            </button>
        </div>
    );
}
