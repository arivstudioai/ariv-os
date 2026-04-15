'use client';

import { useState } from 'react';
import { Task, DailyLog } from '@/lib/types';

interface Suggestion {
  title: string;
  action: string;
  impact: string;
}

interface Props {
  tasks: Task[];
  logs: DailyLog[];
}

export default function AISuggestions({ tasks, logs }: Props) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchSuggestions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks, logs }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch {
      setError('Failed to get suggestions.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold text-[#e8e8e8]">AI Growth Suggestions</h2>
          <p className="text-xs text-[#555] mt-0.5">Based on your tasks and stage</p>
        </div>
        <button
          onClick={fetchSuggestions}
          disabled={loading}
          className="text-xs px-3 py-1.5 bg-[#6366f1]/20 text-[#6366f1] border border-[#6366f1]/30 rounded hover:bg-[#6366f1]/30 transition-colors disabled:opacity-50"
        >
          {loading ? (
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 border border-[#6366f1]/30 border-t-[#6366f1] rounded-full animate-spin"></span>
              Thinking...
            </span>
          ) : suggestions.length > 0 ? 'Refresh' : 'Get Suggestions'}
        </button>
      </div>

      {error && <p className="text-xs text-[#ef4444] mb-3">{error}</p>}

      {suggestions.length === 0 && !loading && (
        <p className="text-xs text-[#444] italic">
          Click "Get Suggestions" for AI-powered growth advice based on today's work.
        </p>
      )}

      <div className="space-y-3">
        {suggestions.map((s, i) => (
          <div key={i} className="p-3 bg-[#0a0a0a] border border-[#1e1e1e] rounded">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-mono text-[#6366f1]">0{i + 1}</span>
              <span className="text-xs font-semibold text-[#e8e8e8]">{s.title}</span>
            </div>
            <p className="text-xs text-[#aaa] leading-relaxed mb-1.5">{s.action}</p>
            <p className="text-xs text-[#555] italic">{s.impact}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
