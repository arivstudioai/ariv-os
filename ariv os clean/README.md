# Ariv OS — Internal Founder Productivity System

A private, minimal productivity OS built for the 2 founders of Ariv Studio.

---

## What it does

- **Morning Dump** — brain-dump all tasks, AI auto-categorizes by priority
- **Task Board** — 3-column High / Medium / Low view with checkboxes
- **Focus Mode** — distraction-free view with Pomodoro timer
- **End of Day Log** — track revenue + notes daily
- **30-Day Tracker** — see your progress over time
- **Tools** — DM generator, hook generator, pricing calculator

---

## Setup (Step by Step)

### 1. Clone / Download this project

If using GitHub:
```
git clone https://github.com/your-username/ariv-os.git
cd ariv-os
npm install
```

---

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → Create new project
2. Go to **SQL Editor** → Paste the entire contents of `supabase/schema.sql` → Run it
3. Go to **Authentication** → **Users** → Invite both founder emails manually
   - Click "Invite user" and add each email
   - They'll get a link to set their password
4. Go to **Project Settings** → **API** → Copy:
   - `Project URL`
   - `anon public` key

---

### 3. Set up Gemini API

1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Click "Get API Key" → Create new key
3. Copy the key

---

### 4. Create environment file

Duplicate `.env.local.example` → rename to `.env.local`

Fill in all values:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
GEMINI_API_KEY=AIza...
NEXT_PUBLIC_ALLOWED_EMAIL_1=your@email.com
NEXT_PUBLIC_ALLOWED_EMAIL_2=partner@email.com
```

---

### 5. Run locally

```
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

### 6. Deploy to Vercel (free)

1. Push code to GitHub (private repo)
2. Go to [vercel.com](https://vercel.com) → Import project
3. Add all environment variables from `.env.local` in Vercel dashboard
4. Deploy → Done

---

## Tech Stack

- Next.js 14 (App Router)
- Tailwind CSS
- Supabase (Auth + Database)
- Gemini 1.5 Flash (AI)
- Vercel (Hosting)

---

## Folder Structure

```
ariv-os/
├── app/
│   ├── dashboard/     # Main daily view
│   ├── focus/         # Distraction-free mode
│   ├── tracker/       # 30-day progress
│   ├── tools/         # DM gen, hooks, pricing
│   ├── login/         # Auth page
│   └── api/           # API routes
├── components/        # Reusable UI
├── lib/               # Supabase clients, types
├── supabase/          # SQL schema
└── .env.local.example
```

---

Built for Ariv Studio. Private use only.
