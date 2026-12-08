# PlacementPilot

PlacementPilot is a campus-focused career-planning workspace for engineering students. It opens without sign-in, stores the student profile and planning data only in the current browser, and has no authentication provider, application backend, or cloud database. The sample dashboard at `#/preview` is clearly labeled as demo data.

## Project structure

```text
src/
  components/   Reusable navigation, profile, and dashboard components
  contexts/     Local student profile state
  data/         Configurable career roles and demo-only data
  layouts/      Shared application shell
  pages/        Landing, profile, and planning screens
  services/     Browser-local profile storage
  types/        Shared TypeScript models
  utils/        Route parsing, error messages, and skill-gap calculations
  styles/       Tailwind entry point and application styles
```

## Run locally

Requires Node.js 18 or later. No environment variables or credentials are required.

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, then preview it with `npm run preview`.

## Data and privacy

The planner saves a student profile and skill ratings to this browser's local storage. Data does not sync to another device or account, and anyone with access to the browser can alter it. Clearing this site's stored data deletes the profile. Do not enter sensitive information.

## Current scope

- Responsive landing page, dashboard, sidebar, and mobile navigation
- Student onboarding and editable profile saved locally in the browser
- Six configurable career pathways with role-specific skill and assessment metadata
- Student-entered skill ratings, calculated role-skill gaps, and a rules-based starter roadmap
- Progress views derived from the local profile and ratings
- A separately labeled sample dashboard at `#/preview`

The assessment records self-ratings; it is not a proctored or question-based exam. Roadmaps use configured role skills and are not AI-generated. Gemini recommendations and mock interviews remain future work; no AI results are presented as live functionality.
