'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase-client';
import { CategorizedTasks } from '@/lib/types';

interface Props {
  userId: string;
  onTasksAdded: () => void;
}

export default function MorningDump({ userId, onTasksAdded }: Props) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<CategorizedTasks | null>(null);
  const supabase = createClient();

  const handleOrganize = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/categorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tasks: text }),
      });

      if (!res.ok) throw new Error('Categorization failed');
      const data: CategorizedTasks = await res.json();
      setResult(data);

      const today = new Date().toISOString().split('T')[0];
      const tasks = [
        ...data.high.map((content) => ({ user_id: userId, content, priority: 'high', status: 'pending', date: today })),
        ...data.medium.map((content) => ({ user_id: userId, content, priority: 'medium', status: 'pending', date: today })),
        ...data.low.map((content) => ({ user_id: userId, content, priority: 'low', status: 'pending', date: today })),
      ];

      if (tasks.length > 0) {
        const { error: dbError } = await supabase.from('tasks').insert(tasks);
        if (dbError) throw dbError;
      }

      setText('');
      onTasksAdded();
    } catch (err) {
      setError('Failed to organize tasks. Check your API keys.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[#e8e8e8]">Morning Dump</h2>
        <span className="text-xs text-[#555] font-mono">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
        </span>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={`Dump everything here. One task per line or just write freely.\n\nExamples:\n- Send 20 DMs to jewellery brands on Instagram\n- Edit the makhana reel\n- Review portfolio website\n- Reply to that lead from yesterday`}
        rows={8}
        className="w-full bg-[#0a0a0a] border border-[#1e1e1e] rounded px-4 py-3 text-sm text-[#e8e8e8] placeholder-[#444] resize-none focus:border-[#333] transition-colors font-mono leading-relaxed"
      />

      {error && (
        <p className="mt-2 text-xs text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/20 rounded px-3 py-2">
          {error}
        </p>
      )}

      <button
        onClick={handleOrganize}
        disabled={loading || !text.trim()}
        className="mt-3 w-full bg-[#6366f1] hover:bg-[#5558e8] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium py-2.5 rounded transition-colors"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="inline-block w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin"></span>
            AI is organizing...
          </span>
        ) : (
          'Organize My Day →'
        )}
      </button>

      {result && (
        <div className="mt-4 p-3 bg-[#0a0a0a] border border-[#1e1e1e] rounded text-xs text-[#22c55e] font-mono">
          ✓ {(result.high?.length || 0) + (result.medium?.length || 0) + (result.low?.length || 0)} tasks categorized and saved
        </div>
      )}
    </div>
  );
}
