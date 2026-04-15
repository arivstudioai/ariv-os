'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-client';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '⌂' },
  { href: '/focus', label: 'Focus', icon: '◉' },
  { href: '/tracker', label: 'Tracker', icon: '▦' },
  { href: '/tools', label: 'Tools', icon: '⚙' },
];

export default function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a] border-b border-[#1e1e1e]">
      <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#6366f1]"></div>
          <span className="text-xs font-mono text-[#888] tracking-widest uppercase">Ariv OS</span>
        </div>

        <div className="flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1.5 text-xs rounded transition-colors ${
                pathname === item.href
                  ? 'bg-[#1e1e1e] text-[#e8e8e8]'
                  : 'text-[#888] hover:text-[#e8e8e8]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <button
          onClick={handleLogout}
          className="text-xs text-[#555] hover:text-[#888] transition-colors font-mono"
        >
          logout
        </button>
      </div>
    </nav>
  );
}
