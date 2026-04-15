'use client';

import { useState, useEffect, useCallback } from 'react';

const MODES = [
  { label: 'Focus', duration: 25 * 60, color: '#6366f1' },
  { label: 'Short Break', duration: 5 * 60, color: '#22c55e' },
  { label: 'Long Break', duration: 15 * 60, color: '#f59e0b' },
];

export default function FocusTimer() {
  const [modeIdx, setModeIdx] = useState(0);
  const [seconds, setSeconds] = useState(MODES[0].duration);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const mode = MODES[modeIdx];
  const pct = ((mode.duration - seconds) / mode.duration) * 100;
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          if (modeIdx === 0) setSessions((n) => n + 1);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, modeIdx]);

  const switchMode = (idx: number) => {
    setModeIdx(idx);
    setSeconds(MODES[idx].duration);
    setRunning(false);
  };

  const reset = () => {
    setSeconds(mode.duration);
    setRunning(false);
  };

  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="flex gap-1 mb-8">
        {MODES.map((m, i) => (
          <button
            key={m.label}
            onClick={() => switchMode(i)}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              modeIdx === i
                ? 'bg-[#1e1e1e] text-[#e8e8e8]'
                : 'text-[#555] hover:text-[#888]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="relative w-40 h-40 mb-8">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#1e1e1e" strokeWidth="4" />
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={mode.color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-mono font-light text-[#e8e8e8]">{mm}:{ss}</span>
          <span className="text-xs text-[#555] mt-1">{mode.label}</span>
        </div>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setRunning(!running)}
          className="px-8 py-2.5 rounded text-sm font-medium transition-colors"
          style={{ backgroundColor: mode.color + '20', color: mode.color, border: `1px solid ${mode.color}40` }}
        >
          {running ? 'Pause' : seconds === mode.duration ? 'Start' : 'Resume'}
        </button>
        <button
          onClick={reset}
          className="px-4 py-2.5 rounded text-sm text-[#555] hover:text-[#888] bg-[#1e1e1e] transition-colors"
        >
          Reset
        </button>
      </div>

      {sessions > 0 && (
        <div className="flex gap-1">
          {Array.from({ length: sessions }).map((_, i) => (
            <div key={i} className="w-2 h-2 rounded-full bg-[#6366f1]"></div>
          ))}
        </div>
      )}
    </div>
  );
}
