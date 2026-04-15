'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-client';

const ALLOWED_EMAILS = [
  process.env.NEXT_PUBLIC_ALLOWED_EMAIL_1,
  process.env.NEXT_PUBLIC_ALLOWED_EMAIL_2,
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const allowed = [
      process.env.NEXT_PUBLIC_ALLOWED_EMAIL_1?.toLowerCase(),
      process.env.NEXT_PUBLIC_ALLOWED_EMAIL_2?.toLowerCase(),
    ];

    if (!allowed.includes(email.toLowerCase())) {
      setError('Access denied. This is a private tool.');
      setLoading(false);
      return;
    }

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError('Invalid credentials.');
      setLoading(false);
      return;
    }

    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
      <div className="w-full max-w-sm px-6">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-2 h-2 rounded-full bg-[#6366f1]"></div>
            <span className="text-xs font-mono text-[#888] tracking-widest uppercase">Ariv OS</span>
          </div>
          <h1 className="text-2xl font-semibold text-[#e8e8e8] mb-1">Welcome back</h1>
          <p className="text-sm text-[#888]">Private access only.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs text-[#888] mb-1.5 uppercase tracking-wider">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#111] border border-[#1e1e1e] rounded-md px-4 py-3 text-sm text-[#e8e8e8] placeholder-[#555] focus:border-[#6366f1] transition-colors"
              placeholder="you@arivstudio.com"
            />
          </div>

          <div>
            <label className="block text-xs text-[#888] mb-1.5 uppercase tracking-wider">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#111] border border-[#1e1e1e] rounded-md px-4 py-3 text-sm text-[#e8e8e8] placeholder-[#555] focus:border-[#6366f1] transition-colors"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-xs text-[#ef4444] bg-[#ef4444]/10 border border-[#ef4444]/20 rounded px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#6366f1] hover:bg-[#5558e8] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-md text-sm transition-colors mt-2"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
