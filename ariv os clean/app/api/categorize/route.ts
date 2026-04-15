import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { tasks } = await request.json();

  if (!tasks || tasks.trim() === '') {
    return NextResponse.json({ error: 'No tasks provided' }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
  }

  const prompt = `You are a productivity assistant for a digital marketing agency founder.

Categorize these tasks into High, Medium, Low priority based on urgency and direct revenue impact.

HIGH = client work, outreach, closing deals, revenue-generating actions
MEDIUM = content creation, strategy, learning, system building
LOW = admin, research, nice-to-haves, background tasks

Tasks:
${tasks}

Return ONLY valid JSON in exactly this format, no markdown, no explanation:
{"high":["task1","task2"],"medium":["task3"],"low":["task4"]}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 1024 },
        }),
      }
    );

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err) {
    console.error('Gemini error:', err);
    return NextResponse.json({ error: 'AI categorization failed' }, { status: 500 });
  }
}
