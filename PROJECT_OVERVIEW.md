# Durioo Squash - Project Overview

A minimalist project management tool (inspired by Linear) built with Next.js and Supabase.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Database / Auth**: [Supabase](https://supabase.com/) (SSR integration)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/) (Radix UI)
- **Icons**: [Lucide React](https://lucide.dev/)

## Core Architecture

- **Auth Flow**: Managed via Supabase Auth and Next.js Middleware. Session is handled server-side.
- **Data Fetching**: Primarily Server Components using `@supabase/ssr`.
- **Mutations**: Server Actions (located in `app/(dashboard)/actions.ts`).
- **Layout**: Dense, minimalist design with a consistent sidebar and breadcrumb navigation.

## Database Schema (Public)

| Table | Description |
| :--- | :--- |
| `profiles` | User profiles linked to `auth.users`. |
| `teams` | Organizational teams. |
| `team_members` | Join table for users and teams (roles: `admin`, `member`). |
| `sprints` | Development cycles for teams. |
| `issues` | Tasks/bugs/features linked to teams, sprints, and users. |

## Current Features

1.  **Authentication**:
    -   Login/Signup with Supabase.
    -   Protected routes via middleware.
2.  **Issue Management**:
    -   **List View**: Filterable list of all issues with status and priority icons.
    -   **Backlog**: Specialized view for issues not yet assigned to a sprint.
    -   **Detail View**: Full description, metadata (status, sprint, assignee, reporter).
    -   **Creation**: Server-action-based issue creation.
3.  **Sprints**:
    -   Basic sprint listing and active sprint tracking.
4.  **Teams**:
    -   Automatic team membership on signup (via seed/schema logic).

## Status & Next Steps

-   [x] Fix Issue Detail 404/Join errors.
-   [x] Await `params` in dynamic routes for Next.js 16 compatibility.
-   [ ] Implement inline status changes on Issue Detail.
-   [ ] Implement inline description editing on Issue Detail.
