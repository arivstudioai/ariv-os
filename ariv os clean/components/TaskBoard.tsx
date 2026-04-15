'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase-client';
import { Task } from '@/lib/types';

interface Props {
  tasks: Task[];
  onUpdate: () => void;
}

const columns = [
  { key: 'high', label: 'High Priority', color: '#ef4444', bg: '#ef4444/10', dot: 'bg-[#ef4444]' },
  { key: 'medium', label: 'Medium Priority', color: '#f59e0b', bg: '#f59e0b/10', dot: 'bg-[#f59e0b]' },
  { key: 'low', label: 'Low Priority', color: '#22c55e', bg: '#22c55e/10', dot: 'bg-[#22c55e]' },
] as const;

export default function TaskBoard({ tasks, onUpdate }: Props) {
  const [updating, setUpdating] = useState<string | null>(null);
  const supabase = createClient();

  const toggleTask = async (task: Task) => {
    setUpdating(task.id);
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await supabase.from('tasks').update({ status: newStatus }).eq('id', task.id);
    onUpdate();
    setUpdating(null);
  };

  const deleteTask = async (id: string) => {
    await supabase.from('tasks').delete().eq('id', id);
    onUpdate();
  };

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'completed').length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-[#e8e8e8]">Today's Board</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#888]">{done}/{total} done</span>
          <div className="w-24 h-1 bg-[#1e1e1e] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#6366f1] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-mono text-[#555]">{pct}%</span>
        </div>
      </div>

      {total === 0 && (
        <div className="text-center py-12 text-[#444] text-sm">
          No tasks yet. Use the Morning Dump to get started.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.priority === col.key);
          return (
            <div key={col.key} className="bg-[#111] border border-[#1e1e1e] rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-1.5 h-1.5 rounded-full ${col.dot}`}></div>
                <span className="text-xs font-medium text-[#888] uppercase tracking-wider">{col.label}</span>
                <span className="ml-auto text-xs text-[#555] font-mono">{colTasks.length}</span>
              </div>

              {colTasks.length === 0 && (
                <p className="text-xs text-[#333] italic py-2">No tasks</p>
              )}

              <div className="space-y-2">
                {colTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`group flex items-start gap-2.5 p-2.5 rounded bg-[#0a0a0a] border border-[#1e1e1e] priority-${task.priority} transition-opacity ${
                      task.status === 'completed' ? 'opacity-40' : ''
                    }`}
                  >
                    <button
                      onClick={() => toggleTask(task)}
                      disabled={updating === task.id}
                      className={`mt-0.5 w-3.5 h-3.5 rounded-sm border flex-shrink-0 flex items-center justify-center transition-colors ${
                        task.status === 'completed'
                          ? 'bg-[#6366f1] border-[#6366f1]'
                          : 'border-[#333] hover:border-[#6366f1]'
                      }`}
                    >
                      {task.status === 'completed' && (
                        <svg className="w-2 h-2 text-white" fill="none" viewBox="0 0 8 8">
                          <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </button>

                    <span
                      className={`text-xs leading-relaxed flex-1 ${
                        task.status === 'completed' ? 'line-through text-[#555]' : 'text-[#ccc]'
                      }`}
                    >
                      {task.content}
                    </span>

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#444] hover:text-[#ef4444] transition-all text-xs flex-shrink-0"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
