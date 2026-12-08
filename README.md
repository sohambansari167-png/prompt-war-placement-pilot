# PlacementPilot

PlacementPilot is a campus-focused career-planning workspace for engineering students. It supports Google and email/password sign-in, student profiles, configurable career pathways, self-reported skill assessments, skill-gap comparisons, and a personalized starter roadmap. The demo dashboard is retained at `#/preview` and is clearly labeled as sample data.

## Project structure

```text
src/
  components/   Reusable navigation, profile, and dashboard components
  contexts/     Authentication and student-profile state
  data/         Configurable career roles and demo-only data
  layouts/      Shared application shell
  pages/        Landing, account, profile, and planning screens
  services/     Supabase authentication and database access
  types/        Shared TypeScript models
  utils/        Route parsing and skill-gap calculations
  styles/       Tailwind entry point and application styles
supabase/schema.sql  Student profile table and row-level security policies
```

## Run locally

Requires Node.js 18 or later.

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, then preview it with `npm run preview`.

## Configure Supabase and Google sign-in

1. Create a Supabase project.
2. In **Authentication → Sign In / Providers**, enable Email and Google. Configure a Google OAuth client in Google Cloud; enter its client ID and secret in Supabase's Google provider settings. Add the Supabase callback URL shown there to the Google OAuth client's authorized redirect URIs.
3. In Supabase **Authentication → URL Configuration**, set the site URL and allow the local app URL (for example `http://localhost:5173`) and your deployed Vercel URL.
4. Copy `.env.example` to `.env.local` and add the project URL and publishable/anon key from Supabase project settings:

   ```text
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   ```

5. Run `supabase/schema.sql` in the Supabase SQL Editor. It creates the student profile table and policies that restrict each authenticated student to their own row.
6. In Vercel, add the same two `VITE_SUPABASE_*` values as project environment variables and redeploy.

The publishable/anon key is intended for browser use only when row-level security is enabled. Never put a Supabase `service_role` key, Google OAuth client secret, or Gemini API key in frontend code or `VITE_*` variables. Configure Google OAuth secrets only in Supabase. For production password-reset emails, configure a trusted SMTP provider in Supabase Auth.

Without Supabase configuration, account forms explain the missing setup and cannot create real accounts. The public landing page and the clearly labeled demo preview remain available.

## Current scope

- Responsive landing page, dashboard, sidebar, and mobile navigation
- Google OAuth and email/password sign-up/sign-in, password reset, and sign-out, when Supabase is configured
- Student onboarding and editable profile persisted to Supabase
- Six configurable career pathways with role-specific skill and assessment metadata
- Student-entered skill ratings, calculated role-skill gaps, and a rules-based starter roadmap
- Progress views derived from the signed-in student's saved profile and ratings
- A separately labeled sample dashboard at `#/preview`

The assessment currently records self-ratings; it is not a proctored or question-based exam. Roadmaps use configured role skills and are not AI-generated. Gemini recommendations and mock interviews remain future work; no AI results are presented as live functionality.
