"use client";

import React from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store/useAppStore";

const Header = () => {
  const { isManagerMode, toggleManagerMode } = useAppStore();

  return (
    <header className="bg-brand-black border-b border-white/10 sticky top-0 z-[100] backdrop-blur-md bg-brand-black/80">
      <div className="container mx-auto px-4 py-4 flex flex-row items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-white flex items-center justify-center rounded-sm rotate-45">
            <div className="w-5 h-5 border-2 border-brand-black -rotate-45 flex items-center justify-center font-black text-brand-black text-sm">
              T
            </div>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic leading-none">
              Texhol
            </h1>
            <p className="text-[8px] uppercase tracking-[0.2em] text-white/30 font-mono mt-1">
              Reservation System
            </p>
          </div>
        </Link>

        <div>
          {isManagerMode ? (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-green-500">
                  Manager Mode
                </span>
              </div>
              <button
                onClick={toggleManagerMode}
                className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={toggleManagerMode}
              className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors px-4 py-2 border border-white/10 rounded-sm hover:bg-white/5"
            >
              Manager Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
