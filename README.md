# TaskFlow

A secure, responsive to-do list web app built for the ATF Warm-Up Challenge. Users register, log in, organise work into lists, and track tasks inside each list. Every user can only see and change their own data, plus any lists another user has chosen to share with them.

- **Live app:** https://atf-todo-list-45p2.vercel.app
- **Source code:** https://github.com/kuroowei/atf-todo-list

## Features

### Core

- Register, log in and log out with email and password
- Session persists across page refreshes
- Protected routes: signed-out visitors are redirected to the login page
- Lists: create, view, rename and delete (with a confirmation dialog), each showing its open-task count
- Tasks: add, edit, complete, reopen and delete; completed tasks are visually distinct
- Counts come from real database data
- Loading, error and empty states throughout
- Responsive layout, checked at 320, 375, 768 and 1366 px widths

### Stretch goals (all implemented)

1. **Filters and clear completed:** switch a list between All, Open and Done, and remove all completed tasks in one click (with confirmation).
2. **Dark mode:** a toggle (bottom-right) that remembers your choice and loads without a flash.
3. **Due dates:** optional due date per task, with "Due today" and "Overdue" labels and highlighting.
4. **Drag-and-drop reordering:** reorder open tasks with the mouse or the keyboard (Tab to the handle, Space to pick up, arrow keys to move, Space to drop). The order is saved to the database.
5. **Automated tests and CI:** Vitest unit tests (`npm test`) and a GitHub Actions workflow that runs lint, tests and build on every push and pull request.
6. **Accessibility:** skip-to-content link, `main` landmark on every page, labelled form fields and icon buttons, errors linked to their inputs, and confirmation dialogs that trap focus, close with Escape and return focus to the button that opened them.
7. **Password reset by email:** "Forgot password?" on the login page sends a reset link; the link opens a page where the new password is set.
8. **List sharing:** the owner shares a list with another user by email. Shared users see the list on their dashboard with a "Shared with you" label and can add, edit, complete and delete tasks. Only the owner can rename or delete the list, and manage who it is shared with. A shared user can leave a list at any time, and the owner can remove access.

## Tech stack

- React, TypeScript and Vite
- Tailwind CSS
- React Router DOM
- Lucide React icons
- dnd-kit (drag-and-drop)
- Vitest (tests) and GitHub Actions (CI)
- Supabase (Auth, PostgreSQL, Row Level Security)
- Vercel (hosting) and GitHub (source)

## Security

- Row Level Security is enabled on every table (`profiles`, `lists`, `items`, `list_shares`)
- Lists can be read by their owner and by users the list is shared with; only the owner can rename or delete them
- Tasks are accessible to the owner of their parent list and to users it is shared with, and a task cannot be moved into a list the user cannot access
- Sharing is managed through database rules and functions, so the browser cannot grant itself access to someone else's list
- Cross-user tests were run with two accounts: an account with no share gets a "not found" page for another user's list and cannot read, update or delete its data; after the owner removes access, the other user immediately loses it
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

Other useful commands:

```powershell
npm run lint
npm test
npm run build
```

## Database setup

Run the SQL files in `supabase/migrations` in the Supabase SQL Editor, in this order:

1. `20261210140000_initial_schema.sql`: tables, constraints, indexes and Row Level Security policies
2. `20261212100000_add_item_due_date.sql`: adds the optional task due date
3. `20261212120000_add_item_position.sql`: adds the task order used by drag-and-drop
4. `20261213100000_add_list_sharing.sql`: adds list sharing (`list_shares` table, helper functions and updated policies)
5. `20261214090000_fix_lists_select_owner.sql`: lets list owners read their own lists, which fixes creating a list after sharing was added

## Supabase Auth setup

- Enable the email provider. This project has "Confirm email" turned off so reviewers can register and log in without waiting for a confirmation email.
- Under Authentication, URL Configuration, set the **Site URL** to the deployed app URL.
- Add a **Redirect URL** for the password reset page of each environment, for example `http://localhost:5173/reset-password` and `https://atf-todo-list-45p2.vercel.app/reset-password`.

## Deploy to Vercel

1. Import the GitHub repository into Vercel (Vite preset, root directory `./`).
2. Add the two environment variables above under Environment Variables.
3. Deploy. `vercel.json` rewrites all routes to `index.html` so direct links and page refreshes work.

## Test account

A test account for judges is provided in the challenge submission, not in this public repository. You can also create your own account on the Register page.

To try list sharing, register a second account (for example in a private browser window), then share a list from the first account using the second account's email.

## Known limitations

- Email confirmation is disabled on purpose (see Supabase Auth setup), so any email address can register.
- Password reset emails are sent by Supabase's built-in email service, which has sending limits, so many requests in a short time may be delayed or refused.
