# TaskFlow

A secure, responsive to-do list web app built for the ATF Warm-Up Challenge. Users register, log in, organise work into lists, and track tasks inside each list. Every user can only see and change their own data.

- **Live app:** https://atf-todo-list-45p2.vercel.app
- **Source code:** https://github.com/kuroowei/atf-todo-list

## Features

- Register, log in and log out with email and password
- Session persists across page refreshes
- Protected routes: signed-out visitors are redirected to the login page
- Lists: create, view, rename and delete (with a confirmation dialog), each showing its open-task count
- Tasks: add, edit, complete, reopen and delete; completed tasks are visually distinct
- Counts come from real database data
- Loading, error and empty states throughout
- Responsive layout, checked at 320, 375, 768 and 1366 px widths

## Tech stack

- React, TypeScript and Vite
- Tailwind CSS
- React Router DOM
- Lucide React icons
- Supabase (Auth, PostgreSQL, Row Level Security)
- Vercel (hosting) and GitHub (source)

## Security

- Row Level Security is enabled on every table (`profiles`, `lists`, `items`)
- Lists are limited to the row owner (`user_id = auth.uid()`)
- Tasks are limited to the owner of their parent list, and a task cannot be moved into another user's list
- Cross-user tests were run: a second account cannot read, update or delete the first account's data, and cannot create lists or tasks under it
- Only the public Supabase URL and publishable key are used in the browser; no service role key is used or committed

## Run locally

Requires Node.js and npm.

```powershell
git clone https://github.com/kuroowei/atf-todo-list.git
cd atf-todo-list
npm install
Copy-Item .env.example .env.local
```

Open `.env.local` and fill in your own Supabase values:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Then start the dev server:

```powershell
npm run dev
```

## Database setup

Run the SQL in `supabase/migrations/20261210140000_initial_schema.sql` in the Supabase SQL Editor. It creates the tables, constraints, indexes and Row Level Security policies.

In Supabase Auth, enable the email provider. This project has "Confirm email" turned off so reviewers can register and log in without waiting for a confirmation email.

## Deploy to Vercel

1. Import the GitHub repository into Vercel (Vite preset, root directory `./`).
2. Add the two environment variables above under Environment Variables.
3. Deploy. `vercel.json` rewrites all routes to `index.html` so direct links and page refreshes work.

## Test account

A test account for judges is provided in the challenge submission, not in this public repository. You can also create your own account on the Register page.

## Known limitations

- Email confirmation is disabled on purpose (see Database setup), so any email address can register.