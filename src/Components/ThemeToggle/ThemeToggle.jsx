import { Moon, Sun } from "lucide-react";
import { useTheme } from "../Context/ThemeContext";

export default function ThemeToggle({ className = "", showLabel = false }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="relative group inline-flex items-center">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl cursor-pointer transition-all duration-200 
          bg-[#f4f4f5] dark:bg-[#18181b] 
          text-[#52525b] dark:text-[#a1a1aa] 
          hover:text-[#18181b] dark:hover:text-[#f4f4f5] 
          hover:bg-[#e4e4e7] dark:hover:bg-[#27272a] 
          border border-[#e4e4e7] dark:border-[#27272a] 
          focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] 
          active:scale-95 shadow-xs ${className}`}>
        {isDark ? (
          <Sun
            size={19}
            className="transition-transform duration-300 rotate-0 hover:rotate-45 text-amber-400"
            aria-hidden="true"
          />
        ) : (
          <Moon
            size={19}
            className="transition-transform duration-300 -rotate-12 hover:rotate-0 text-[#3f3f46]"
            aria-hidden="true"
          />
        )}
        {showLabel && (
          <span className="ml-2 text-xs font-medium text-foreground">
            {isDark ? "Light" : "Dark"}
          </span>
        )}
      </button>

      {/* Accessible tooltip on desktop */}
      <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[125%] px-2.5 py-1 rounded-md bg-[#18181b] dark:bg-[#27272a] text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 border border-white/10 shadow-lg">
        {isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      </span>
    </div>
  );
}
