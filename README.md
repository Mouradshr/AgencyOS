<<<<<<< HEAD
# AgencyOS

Internal business management system for a web + AI agency.

## Tech Stack

- **Frontend:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS
- **Backend:** Next.js API Routes
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth

## Setup

### 1. Create a Supabase project

Go to [supabase.com](https://supabase.com) and create a new project.

### 2. Run the database schema

In the Supabase SQL Editor, run the contents of `supabase/schema.sql`.

### 3. Configure environment variables

Copy `.env.local` and fill in your Supabase URL and anon key:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Create test users

In Supabase Auth dashboard, create at least 3 users:
- `ceo@agencyos.com` (password: `password123`)
- `caller@agencyos.com` (password: `password123`)
- `dev@agencyos.com` (password: `password123`)

Then in the SQL Editor, insert their profiles:

```sql
INSERT INTO users (id, name, email, role)
VALUES
  ('<CEO_USER_ID>', 'Alice CEO', 'ceo@agencyos.com', 'ceo'),
  ('<CALLER_USER_ID>', 'Bob Caller', 'caller@agencyos.com', 'cold_caller'),
  ('<DEV_USER_ID>', 'Charlie Dev', 'dev@agencyos.com', 'developer');
```

> Alternatively, sign up via the app's signup page at `/login/signup`,
> then manually update the role in Supabase to `ceo` or `developer`.

### 5. Install & run

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000`

## Features

- **CEO Dashboard:** Manage leads & projects, assign to team, AI chat placeholder
- **Cold Caller Dashboard:** View assigned leads, update status, log calls
- **Developer Dashboard:** View assigned projects, update status, add notes
- **Role-based access:** Users can only see their relevant data

## Folder Structure

```
AgencyOS/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/           # API routes (backend)
│   │   │   ├── dashboard/     # Dashboard pages
│   │   │   ├── login/         # Auth pages
│   │   │   └── layout.tsx     # Root layout
│   │   ├── components/        # Reusable components
│   │   ├── lib/               # Utils, Supabase clients
│   │   └── middleware.ts      # Route protection
│   └── package.json
└── supabase/
    └── schema.sql             # Database schema
```
=======
# AgencyOS
>>>>>>> 77f0a42240dd93e1661744cb3d0bc15062644ad2
