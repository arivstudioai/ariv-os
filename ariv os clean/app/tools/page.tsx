'use client';

import { useState } from 'react';
import Nav from '@/components/Nav';

// ── DM Generator ──────────────────────────────────────────
function DMGenerator() {
  const [niche, setNiche] = useState('');
  const [type, setType] = useState('cold-dm');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const templates: Record<string, string> = {
    'cold-dm': `Hey [Name] 👋

Saw your [product/page] — the [specific thing] caught my eye.

We make short-form video ads for [niche] brands using AI. Most of our ads are built to stop the scroll and push people to buy.

If you're open, I can send over a free sample edit for your brand — no pitch, just the work.

Worth it?`,
    'follow-up': `Hey — just circling back on my last message.

I know you're busy running [brand]. Totally get it.

I made a quick rough concept for your brand anyway. Takes 30 seconds to look at.

Want me to send it over?`,
    'objection-handle': `Totally makes sense — budget's always a thing.

Here's the thing though: one good short-form video that converts can pay for itself in days.

I'm not asking for a long commitment. Let's do one video, you see results, then decide.

Fair?`,
    'value-bomb': `Quick question — how many reels have you posted in the last 30 days?

Most [niche] brands we talk to post 0–2 and wonder why growth is slow.

The algo rewards consistency + quality. We handle both.

Open to a quick chat?`,
  };

  const generate = async () => {
    if (!niche.trim()) return;
    setLoading(true);

    const base = templates[type];
    const customized = base.replace(/\[niche\]/g, niche);

    // Optional: call Gemini to customize further
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.NEXT_PUBLIC_GEMINI_KEY_UNUSED || ''}`,
        { method: 'POST' }
      );
    } catch {}

    // Use template directly (works without API too)
    setOutput(customized);
    setLoading(false);
  };

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-lg p-5">
      <h3 className="text-sm font-semibold text-[#e8e8e8] mb-4">DM / Outreach Generator</h3>

      <div className="space-y-3 mb-4">
        <div>
          <label className="block text-xs text-[#888] mb-1 uppercase tracking-wider">Target Niche</label>
          <input
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="e.g. jewellery, ayurvedic, coffee brand"
            className="w-full bg-[#0a0a0a] border border-[#1e1e1e] rounded px-3 py-2 text-sm text-[#e8e8e8] placeholder-[#444] focus:border-[#333]"
          />
        </div>

        <div>
          <label className="block text-xs text-[#888] mb-1 uppercase tracking-wider">Message Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-[#1e1e1e] rounded px-3 py-2 text-sm text-[#e8e8e8] focus:border-[#333]"
          >
            <option value="cold-dm">Cold DM (First Touch)</option>
            <option value="follow-up">Follow-Up</option>
            <option value="objection-handle">Objection Handle</option>
            <option value="value-bomb">Value Bomb</option>
          </select>
        </div>
      </div>

      <button
        onClick={generate}
        disabled={!niche.trim() || loading}
        className="w-full bg-[#6366f1] hover:bg-[#5558e8] disabled:opacity-40 text-white text-sm font-medium py-2 rounded transition-colors mb-4"
      >
        Generate Message
      </button>

      {output && (
        <div className="relative">
          <textarea
            value={output}
            onChange={(e) => setOutput(e.target.value)}
            rows={10}
            className="w-full bg-[#0a0a0a] border border-[#1e1e1e] rounded px-3 py-3 text-sm text-[#ccc] font-mono leading-relaxed resize-none"
          />
          <button
            onClick={() => { navigator.clipboard.writeText(output); }}
            className="absolute top-2 right-2 text-xs text-[#555] hover:text-[#888] bg-[#111] px-2 py-1 rounded transition-colors"
          >
            Copy
          </button>
        </div>
      )}
    </div>
  );
}

// ── Hook Generator ─────────────────────────────────────────
function HookGenerator() {
  const [topic, setTopic] = useState('');
  const [hooks, setHooks] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const hookFormulas = [
    `"Nobody talks about why [topic] is actually destroying small brands."`,
    `"I tested [topic] for 30 days. Here's what nobody told me."`,
    `"Your [topic] is the reason you're not getting clients. Here's proof."`,
    `"Stop doing [topic] the old way. This changed everything for us."`,
    `"The [topic] strategy that took 0 → first client in 7 days."`,
    `"Harsh truth: 90% of brands do [topic] wrong. Here's the right way."`,
    `"This [topic] trick feels illegal but it's not."`,
  ];

  const generate = () => {
    if (!topic.trim()) return;
    setLoading(true);
    const generated = hookFormulas.map((h) => h.replace(/\[topic\]/g, topic));
    setTimeout(() => {
      setHooks(generated);
      setLoading(false);
    }, 300);
  };

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-lg p-5">
      <h3 className="text-sm font-semibold text-[#e8e8e8] mb-4">Viral Hook Generator</h3>

      <div className="flex gap-2 mb-4">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. video editing, AI ads, cold outreach"
          className="flex-1 bg-[#0a0a0a] border border-[#1e1e1e] rounded px-3 py-2 text-sm text-[#e8e8e8] placeholder-[#444] focus:border-[#333]"
          onKeyDown={(e) => e.key === 'Enter' && generate()}
        />
        <button
          onClick={generate}
          disabled={!topic.trim() || loading}
          className="px-4 py-2 bg-[#6366f1] hover:bg-[#5558e8] disabled:opacity-40 text-white text-sm rounded transition-colors"
        >
          Go
        </button>
      </div>

      {hooks.length > 0 && (
        <div className="space-y-2">
          {hooks.map((hook, i) => (
            <div
              key={i}
              className="flex items-start justify-between gap-2 p-3 bg-[#0a0a0a] border border-[#1e1e1e] rounded group"
            >
              <p className="text-sm text-[#ccc] leading-relaxed flex-1">{hook}</p>
              <button
                onClick={() => navigator.clipboard.writeText(hook)}
                className="opacity-0 group-hover:opacity-100 text-xs text-[#555] hover:text-[#888] transition-all flex-shrink-0"
              >
                Copy
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Pricing Calculator ─────────────────────────────────────
function PricingCalc() {
  const [reels, setReels] = useState(4);
  const [aiAds, setAiAds] = useState(2);
  const [strategy, setStrategy] = useState(false);
  const [tier, setTier] = useState<'starter' | 'growth' | 'pro'>('starter');

  const rates = {
    starter: { reel: 1500, ad: 2500, strategy: 3000 },
    growth: { reel: 2500, ad: 4000, strategy: 5000 },
    pro: { reel: 4000, ad: 6000, strategy: 8000 },
  };

  const r = rates[tier];
  const base = reels * r.reel + aiAds * r.ad + (strategy ? r.strategy : 0);
  const discounted = Math.round(base * 0.85);

  return (
    <div className="bg-[#111] border border-[#1e1e1e] rounded-lg p-5">
      <h3 className="text-sm font-semibold text-[#e8e8e8] mb-4">Quick Pricing Calculator</h3>

      <div className="space-y-4 mb-5">
        <div>
          <label className="block text-xs text-[#888] mb-2 uppercase tracking-wider">Client Tier</label>
          <div className="flex gap-2">
            {(['starter', 'growth', 'pro'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTier(t)}
                className={`flex-1 py-1.5 text-xs rounded capitalize transition-colors ${
                  tier === t ? 'bg-[#6366f1] text-white' : 'bg-[#0a0a0a] border border-[#1e1e1e] text-[#888] hover:text-[#e8e8e8]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[#888] mb-1.5">Reels/month: {reels}</label>
            <input type="range" min={1} max={16} value={reels} onChange={(e) => setReels(+e.target.value)}
              className="w-full accent-[#6366f1]" />
          </div>
          <div>
            <label className="block text-xs text-[#888] mb-1.5">AI Ads: {aiAds}</label>
            <input type="range" min={0} max={8} value={aiAds} onChange={(e) => setAiAds(+e.target.value)}
              className="w-full accent-[#6366f1]" />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={strategy} onChange={(e) => setStrategy(e.target.checked)}
            className="accent-[#6366f1]" />
          <span className="text-xs text-[#888]">Include strategy & content calendar</span>
        </label>
      </div>

      <div className="p-4 bg-[#0a0a0a] border border-[#1e1e1e] rounded">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs text-[#555]">List Price</span>
          <span className="text-sm font-mono text-[#888] line-through">₹{base.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-[#888]">Offer Price (15% off)</span>
          <span className="text-lg font-mono font-bold text-[#22c55e]">₹{discounted.toLocaleString('en-IN')}</span>
        </div>
        <p className="text-xs text-[#444] mt-2">Per month retainer</p>
      </div>
    </div>
  );
}

// ── Main Tools Page ────────────────────────────────────────
export default function ToolsPage() {
  const [tab, setTab] = useState<'dm' | 'hooks' | 'pricing'>('dm');

  const tabs = [
    { key: 'dm', label: 'DM Generator' },
    { key: 'hooks', label: 'Hook Generator' },
    { key: 'pricing', label: 'Pricing Calc' },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Nav />
      <main className="max-w-3xl mx-auto px-4 pt-20 pb-12">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-[#e8e8e8]">Tools</h1>
          <p className="text-sm text-[#555] mt-0.5">Quick utilities built for Ariv Studio</p>
        </div>

        <div className="flex gap-1 mb-6 bg-[#111] border border-[#1e1e1e] rounded-lg p-1 w-fit">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-1.5 text-xs rounded transition-colors ${
                tab === t.key ? 'bg-[#1e1e1e] text-[#e8e8e8]' : 'text-[#555] hover:text-[#888]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'dm' && <DMGenerator />}
        {tab === 'hooks' && <HookGenerator />}
        {tab === 'pricing' && <PricingCalc />}
      </main>
    </div>
  );
}
