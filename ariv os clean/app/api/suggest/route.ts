import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { tasks, logs } = await request.json();

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
  }

  const taskList = tasks?.map((t: { content: string; priority: string; status: string }) =>
    `[${t.priority.toUpperCase()}] ${t.content} - ${t.status}`
  ).join('\n') || 'No tasks today';

  const revenueData = logs?.slice(0, 7).map((l: { date: string; revenue_generated: number }) =>
    `${l.date}: Rs.${l.revenue_generated}`
  ).join('\n') || 'No revenue data';

  const prompt = `You are a brutally honest growth advisor for a 0-to-1 digital agency called Ariv Studio.
They do: AI-powered video ads, social media content, short-form video editing.
Currently: 0 clients, early stage, doing cold outreach.

Today's tasks:
${taskList}

Recent revenue data:
${revenueData}

Give 3 sharp, specific, actionable growth suggestions based on their tasks and stage.
Focus on: getting first clients faster, positioning, outreach improvement, quick wins.
Be direct. No fluff. No generic advice.

Return ONLY valid JSON in this exact format:
{"suggestions":[{"title":"short title","action":"1-2 sentence specific action","impact":"why this matters"}]}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
        }),
      }
    );

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err) {
    console.error('Suggest error:', err);
    return NextResponse.json({ error: 'AI suggestions failed' }, { status: 500 });
  }
}
