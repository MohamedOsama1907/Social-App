import React from "react";

export default function HeroIllustration({ className = "" }) {
  return (
    <div className={`relative flex items-center justify-center w-full h-full ${className}`}>
      {/* Ambient background glow in dark mode */}
      <div
        className="absolute w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] lg:w-[460px] lg:h-[460px] rounded-full bg-radial from-[#3b82f6]/15 via-[#6366f1]/5 to-transparent blur-3xl pointer-events-none -z-10 opacity-0 dark:opacity-100 transition-opacity duration-700"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 560 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full max-w-[280px] sm:max-w-[360px] md:max-w-[420px] lg:max-w-[480px] h-auto select-none transition-all duration-300 drop-shadow-sm dark:drop-shadow-[0_10px_35px_rgba(0,0,0,0.5)]">
        <defs>
          {/* Subtle radial glow for central network hub in dark mode */}
          <radialGradient id="heroNodeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#3b82f6" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heroWhiteGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f5f5f5" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f5f5f5" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient halos for key hubs in dark mode */}
        <g className="hidden dark:block transition-all duration-300">
          <circle cx="290" cy="270" r="32" fill="url(#heroNodeGlow)" />
          <circle cx="260" cy="120" r="26" fill="url(#heroNodeGlow)" />
          <circle cx="270" cy="420" r="22" fill="url(#heroNodeGlow)" opacity="0.6" />
        </g>

        {/* Connecting Lines */}
        <g className="stroke-[#c9cac6] dark:stroke-[#2a2a32] transition-colors duration-300" strokeWidth="1.2">
          <line x1="120" y1="150" x2="260" y2="120" />
          <line x1="260" y1="120" x2="410" y2="160" />
          <line x1="120" y1="150" x2="180" y2="280" />
          <line x1="260" y1="120" x2="290" y2="270" className="dark:stroke-[#3b82f6]/50" />
          <line x1="410" y1="160" x2="400" y2="300" />
          <line x1="180" y1="280" x2="290" y2="270" className="dark:stroke-[#3b82f6]/50" />
          <line x1="290" y1="270" x2="400" y2="300" className="dark:stroke-[#3b82f6]/50" />
          <line x1="180" y1="280" x2="150" y2="410" />
          <line x1="290" y1="270" x2="270" y2="420" className="dark:stroke-[#3b82f6]/50" />
          <line x1="400" y1="300" x2="420" y2="430" />
          <line x1="150" y1="410" x2="270" y2="420" />
          <line x1="270" y1="420" x2="420" y2="430" />
          <line x1="290" y1="270" x2="120" y2="150" opacity="0.4" className="dark:stroke-[#3b82f6]/30" />
          <line x1="400" y1="300" x2="260" y2="120" opacity="0.4" className="dark:stroke-[#3b82f6]/30" />
        </g>

        {/* Nodes representing people & communities */}
        <g className="transition-all duration-300">
          {/* Node 120, 150 */}
          <circle
            cx="120"
            cy="150"
            r="9"
            className="fill-white stroke-[#16161a] dark:fill-[#161618] dark:stroke-[#71717a] transition-colors"
            strokeWidth="1.5"
          />

          {/* Key Hub 1: 260, 120 */}
          <circle
            cx="260"
            cy="120"
            r="12"
            className="fill-[#16161a] stroke-[#16161a] dark:fill-[#3b82f6] dark:stroke-[#60a5fa] transition-colors dark:drop-shadow-[0_0_10px_rgba(59,130,246,0.6)]"
            strokeWidth="1.5"
          />

          {/* Node 410, 160 */}
          <circle
            cx="410"
            cy="160"
            r="8"
            className="fill-white stroke-[#16161a] dark:fill-[#161618] dark:stroke-[#71717a] transition-colors"
            strokeWidth="1.5"
          />

          {/* Node 180, 280 */}
          <circle
            cx="180"
            cy="280"
            r="7"
            className="fill-white stroke-[#9a9ba1] dark:fill-[#121214] dark:stroke-[#52525b] transition-colors"
            strokeWidth="1.5"
          />

          {/* Central Main Hub 2: 290, 270 */}
          <circle
            cx="290"
            cy="270"
            r="14"
            className="fill-[#16161a] stroke-[#16161a] dark:fill-[#f5f5f5] dark:stroke-[#3b82f6] transition-colors dark:drop-shadow-[0_0_14px_rgba(245,245,245,0.45)]"
            strokeWidth="2.5"
          />

          {/* Node 400, 300 */}
          <circle
            cx="400"
            cy="300"
            r="9"
            className="fill-white stroke-[#16161a] dark:fill-[#161618] dark:stroke-[#71717a] transition-colors"
            strokeWidth="1.5"
          />

          {/* Node 150, 410 */}
          <circle
            cx="150"
            cy="410"
            r="8"
            className="fill-white stroke-[#9a9ba1] dark:fill-[#121214] dark:stroke-[#52525b] transition-colors"
            strokeWidth="1.5"
          />

          {/* Node 270, 420 */}
          <circle
            cx="270"
            cy="420"
            r="10"
            className="fill-white stroke-[#16161a] dark:fill-[#18181b] dark:stroke-[#3b82f6] transition-colors"
            strokeWidth="1.5"
          />

          {/* Node 420, 430 */}
          <circle
            cx="420"
            cy="430"
            r="7"
            className="fill-white stroke-[#9a9ba1] dark:fill-[#121214] dark:stroke-[#52525b] transition-colors"
            strokeWidth="1.5"
          />
        </g>
      </svg>
    </div>
  );
}
