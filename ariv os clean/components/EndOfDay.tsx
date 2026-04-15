'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase-client';
import { DailyLog } from '@/lib/types';

interface Props {
  userId: string;
  existingLog?: DailyLog | null;
  onSaved: () => void;
}

export default function EndOfDay({ userId, existingLog, onSaved }: Props) {
  const [revenue, setRevenue] = useState(existingLog?.revenue_generated?.toString() || '');
  const [notes, setNotes] = useState(existingLog?.notes || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const supabase = createClient();

  const handleSave = async () => {
    setSaving(true);
    const today = new Date().toISOString().split('T')[0];
    const payload = {
      user_id: userId,
      date: today,
      revenue_generated: parseFloat(revenue) || 0,
      notes,
    };

    if (existingLog?.id) {
      await supabase.from('daily_logs').update(payload).eq('id', existingLog.id);
    } else {
      await supabase.from('daily_logs').insert(payload);
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    onSaved();
  };

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-lg p-5">
      <h2 className="text-sm font-semibold text-[#e8e8e8] mb-4">End of Day Log</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-xs text-[#888] mb-1.5 uppercase tracking-wider">
            Revenue Generated (₹)
          </label>
          <input
            type="number"
            value={revenue}
            onChange={(e) => setRevenue(e.target.value)}
            placeholder="0"
            className="w-full bg-[#0a0a0a] border border-[#1e1e1e] rounded px-4 py-2.5 text-sm text-[#e8e8e8] placeholder-[#444] focus:border-[#333] transition-colors font-mono"
          />
        </div>

        <div>
          <label className="block text-xs text-[#888] mb-1.5 uppercase tracking-wider">
            Notes / Wins / Learnings
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What happened today? Wins, losses, learnings, what to do tomorrow..."
            rows={4}
            className="w-full bg-[#0a0a0a] border border-[#1e1e1e] rounded px-4 py-3 text-sm text-[#e8e8e8] placeholder-[#444] resize-none focus:border-[#333] transition-colors leading-relaxed"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className={`w-full text-sm font-medium py-2.5 rounded transition-all ${
            saved
              ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30'
              : 'bg-[#1e1e1e] hover:bg-[#2a2a2a] text-[#e8e8e8] disabled:opacity-50'
          }`}
        >
          {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save Log'}
        </button>
      </div>
    </div>
  );
}
