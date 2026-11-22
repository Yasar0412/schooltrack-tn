# School Tracker
Next.js (App Router) · TypeScript · Tailwind CSS · ESLint · `src/` · alias `@/*` · npm

    npm install
    npm run dev   # http://localhost:3000

Routes live in src/app (thin page.tsx wrappers) and render components from src/screens.
Shared data/actions: src/lib/store.tsx (replace with API calls later). Sample data: src/lib/data.ts.
Routes: / /schools /visits /leads /reports (tabs) · /visits/new · /visits/new/select · /schools/new
        /schools/[id] · /schools/[id]/visits · /schools/[id]/visits/new · /follow-ups · /filters · /settings · /login
