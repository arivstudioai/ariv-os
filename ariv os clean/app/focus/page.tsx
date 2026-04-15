'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import FocusTimer from '@/components/FocusTimer';
import { createClient } from '@/lib/supabase-client';
import { Task } from '@/lib/types';

export default function FocusPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  const today = new Date().toISOString().split('T')[0];

  const fetchTasks = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', uid)
      .eq('date', today)
      .eq('priority', 'high')
      .eq('status', 'pending')
      .order('created_at');
    if (data) setTasks(data);
  }, [today]);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUserId(user.id);
      await fetchTasks(user.id);
      setLoading(false);
    };
    init();
  }, []);

  const toggleTask = async (task: Task) => {
    await supabase.from('tasks').update({ status: 'completed' }).eq('id', task.id);
    fetchTasks(userId!);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-4 h-4 border border-[#333] border-t-[#6366f1] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      {/* Minimal top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#111]">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#6366f1]"></div>
          <span className="text-xs font-mono text-[#555] tracking-widest uppercase">Focus Mode</span>
        </div>
        <Link href="/dashboard" className="text-xs text-[#555] hover:text-[#888] transition-colors">
          ← Exit
        </Link>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row items-start justify-center gap-16 px-6 pt-12 max-w-4xl mx-auto w-full">

        {/* Timer */}
        <div className="flex-shrink-0 w-full lg:w-auto">
          <FocusTimer />
        </div>

        {/* High Priority Tasks */}
        <div className="flex-1 w-full max-w-md">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#e8e8e8]">High Priority</h2>
            <p className="text-xs text-[#555] mt-0.5">Focus only on these right now</p>
          </div>

          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-[#333] text-sm mb-2">All high priority tasks done 🎯</p>
              <Link href="/dashboard" className="text-xs text-[#6366f1] hover:underline">
                Back to dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 bg-[#111] border border-[#1e1e1e] border-l-2 border-l-[#ef4444] rounded"
                >
                  <button
                    onClick={() => toggleTask(task)}
                    className="mt-0.5 w-4 h-4 rounded-sm border border-[#333] hover:border-[#6366f1] flex-shrink-0 flex items-center justify-center transition-colors"
                  />
                  <span className="text-sm text-[#ccc] leading-relaxed">{task.content}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 p-3 bg-[#111] border border-[#1e1e1e] rounded text-xs text-[#444] leading-relaxed">
            💡 One session = 25 min deep work. No phone. No tabs. Just this.
          </div>
        </div>
      </div>
    </div>
  );
}
