"use client";

import Link from "next/link";
import { useAppStore } from "@/lib/store/useAppStore";

export default function Header() {
  const { isManagerMode, toggleManagerMode } = useAppStore();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg-primary/80 backdrop-blur-md">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-white rounded-lg rotate-45 flex items-center justify-center group-hover:rotate-[50deg] transition-transform duration-300">
              <div className="w-8 h-8 border-2 border-bg-primary -rotate-45 rounded flex items-center justify-center">
                <span className="text-bg-primary font-black text-sm">T</span>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-black uppercase italic tracking-tight">
                TEXHOL
              </h1>
              <p className="text-[9px] text-text-tertiary uppercase tracking-widest font-mono">
                RESERVATION SYSTEM
              </p>
            </div>
          </Link>

          {/* Manager Mode Toggle */}
          <div className="flex items-center gap-4">
            {isManagerMode && (
              <span className="text-xs font-medium text-success flex items-center gap-1.5">
                <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
                MANAGER MODE
              </span>
            )}
            <button
              onClick={toggleManagerMode}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isManagerMode
                  ? "bg-success text-white hover:bg-success-dark"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {isManagerMode ? "LOGOUT" : "MANAGER LOGIN"}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
