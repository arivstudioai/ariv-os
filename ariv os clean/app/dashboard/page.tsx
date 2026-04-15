'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import MorningDump from '@/components/MorningDump';
import TaskBoard from '@/components/TaskBoard';
import EndOfDay from '@/components/EndOfDay';
import AISuggestions from '@/components/AISuggestions';
import { createClient } from '@/lib/supabase-client';
import { Task, DailyLog } from '@/lib/types';

export default function DashboardPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [todayLog, setTodayLog] = useState<DailyLog | null>(null);
  const [recentLogs, setRecentLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  const today = new Date().toISOString().split('T')[0];

  const fetchData = useCallback(async (uid: string) => {
    const [tasksRes, logRes, logsRes] = await Promise.all([
      supabase.from('tasks').select('*').eq('user_id', uid).eq('date', today).order('created_at'),
      supabase.from('daily_logs').select('*').eq('user_id', uid).eq('date', today).maybeSingle(),
      supabase.from('daily_logs').select('*').eq('user_id', uid).order('date', { ascending: false }).limit(7),
    ]);
    if (tasksRes.data) setTasks(tasksRes.data);
    if (logRes.data) setTodayLog(logRes.data);
    if (logsRes.data) setRecentLogs(logsRes.data);
  }, [today]);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUserId(user.id);
      await fetchData(user.id);
      setLoading(false);
    };
    init();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-4 h-4 border border-[#333] border-t-[#6366f1] rounded-full animate-spin"></div>
      </div>
    );
  }

  const pendingHigh = tasks.filter((t) => t.priority === 'high' && t.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Nav />
      <main className="max-w-6xl mx-auto px-4 pt-20 pb-12">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-semibold text-[#e8e8e8]">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long' })}
            </h1>
            <p className="text-sm text-[#555] mt-0.5">
              {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {pendingHigh > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-[#ef4444]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse"></div>
                {pendingHigh} high priority pending
              </div>
            )}
            <a
              href="/focus"
              className="text-xs px-3 py-1.5 bg-[#6366f1] hover:bg-[#5558e8] text-white rounded transition-colors"
            >
              Start Focus →
            </a>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-1">
            <MorningDump userId={userId!} onTasksAdded={() => fetchData(userId!)} />
          </div>
          <div className="lg:col-span-2">
            <AISuggestions tasks={tasks} logs={recentLogs} />
          </div>
        </div>

        {/* Task Board */}
        <div className="mb-8">
          <TaskBoard tasks={tasks} onUpdate={() => fetchData(userId!)} />
        </div>

        {/* End of Day */}
        <div className="max-w-lg">
          <EndOfDay userId={userId!} existingLog={todayLog} onSaved={() => fetchData(userId!)} />
        </div>

      </main>
    </div>
  );
}
