'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import { createClient } from '@/lib/supabase-client';
import { Task, DailyLog } from '@/lib/types';

interface DayData {
  date: string;
  total: number;
  completed: number;
  revenue: number;
  notes: string;
}

export default function TrackerPage() {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  const fetchData = useCallback(async (uid: string) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const fromDate = thirtyDaysAgo.toISOString().split('T')[0];

    const [tasksRes, logsRes] = await Promise.all([
      supabase.from('tasks').select('*').eq('user_id', uid).gte('date', fromDate),
      supabase.from('daily_logs').select('*').eq('user_id', uid).gte('date', fromDate),
    ]);

    const tasks: Task[] = tasksRes.data || [];
    const logs: DailyLog[] = logsRes.data || [];

    const dateMap: Record<string, DayData> = {};

    tasks.forEach((t) => {
      if (!dateMap[t.date]) dateMap[t.date] = { date: t.date, total: 0, completed: 0, revenue: 0, notes: '' };
      dateMap[t.date].total++;
      if (t.status === 'completed') dateMap[t.date].completed++;
    });

    logs.forEach((l) => {
      if (!dateMap[l.date]) dateMap[l.date] = { date: l.date, total: 0, completed: 0, revenue: 0, notes: '' };
      dateMap[l.date].revenue = l.revenue_generated || 0;
      dateMap[l.date].notes = l.notes || '';
    });

    const sorted = Object.values(dateMap).sort((a, b) => b.date.localeCompare(a.date));
    setData(sorted);
  }, []);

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

  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const totalTasks = data.reduce((sum, d) => sum + d.total, 0);
  const totalCompleted = data.reduce((sum, d) => sum + d.completed, 0);
  const activeDays = data.filter((d) => d.total > 0).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-4 h-4 border border-[#333] border-t-[#6366f1] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Nav />
      <main className="max-w-5xl mx-auto px-4 pt-20 pb-12">

        <div className="mb-8">
          <h1 className="text-xl font-semibold text-[#e8e8e8]">30-Day Tracker</h1>
          <p className="text-sm text-[#555] mt-0.5">Your progress over the last 30 days</p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Active Days', value: activeDays, suffix: '' },
            { label: 'Tasks Created', value: totalTasks, suffix: '' },
            { label: 'Tasks Completed', value: totalCompleted, suffix: '' },
            { label: 'Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, suffix: '' },
          ].map((s) => (
            <div key={s.label} className="bg-[#111] border border-[#1e1e1e] rounded-lg p-4">
              <p className="text-xs text-[#555] mb-1">{s.label}</p>
              <p className="text-xl font-mono font-semibold text-[#e8e8e8]">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        {data.length === 0 ? (
          <div className="text-center py-16 text-[#444] text-sm">
            No data yet. Start using the dashboard to track progress.
          </div>
        ) : (
          <div className="bg-[#111] border border-[#1e1e1e] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1e1e1e]">
                  {['Date', 'Tasks', 'Completed', 'Rate', 'Revenue', 'Notes'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-[#555] uppercase tracking-wider font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => {
                  const rate = row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0;
                  const isToday = row.date === new Date().toISOString().split('T')[0];
                  return (
                    <tr
                      key={row.date}
                      className={`border-b border-[#1e1e1e] last:border-0 ${
                        isToday ? 'bg-[#6366f1]/5' : i % 2 === 0 ? '' : 'bg-[#0d0d0d]'
                      }`}
                    >
                      <td className="px-4 py-3 text-xs font-mono text-[#888]">
                        {isToday ? (
                          <span className="text-[#6366f1]">Today</span>
                        ) : (
                          new Date(row.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-[#ccc] font-mono">{row.total}</td>
                      <td className="px-4 py-3 text-sm text-[#ccc] font-mono">{row.completed}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1 bg-[#1e1e1e] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${rate}%`,
                                backgroundColor: rate >= 80 ? '#22c55e' : rate >= 50 ? '#f59e0b' : '#ef4444',
                              }}
                            />
                          </div>
                          <span className="text-xs font-mono text-[#555]">{rate}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-mono">
                        {row.revenue > 0 ? (
                          <span className="text-[#22c55e]">₹{row.revenue.toLocaleString('en-IN')}</span>
                        ) : (
                          <span className="text-[#333]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#555] max-w-xs truncate">
                        {row.notes || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
