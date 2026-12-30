# SchoolTrack TN

**SchoolTrack TN** is a lightweight school visit and
relationship-tracking application built to help manage school
information and field visits across Tamil Nadu.

The application replaces scattered, manual tracking with one place to
search schools, record visit details, manage follow-ups, and keep track
of leads.

## Overview

SchoolTrack TN is designed for a small team that needs a simple way to
organize school outreach activities.

### Key features

-   **School directory** --- browse and search school records.
-   **District filtering** --- narrow the school list by district.
-   **School profiles** --- view an individual school's information and
    related activity.
-   **Visit management** --- record school visits and maintain visit
    history.
-   **Follow-up tracking** --- organize follow-up activities and next
    actions.
-   **Lead management** --- keep track of potential opportunities.
-   **Reports** --- access an overview of tracked activity.
-   **Authentication** --- access the application through its login
    flow.
-   **Responsive interface** --- use the application on desktop and
    mobile screens.

## Tech stack

  Area                       Technology
  -------------------------- --------------------------------------
  Framework                  Next.js App Router
  UI                         React
  Language                   TypeScript
  Styling                    Tailwind CSS
  Database                   Neon PostgreSQL
  ORM                        Drizzle ORM
  Database driver            `@neondatabase/serverless`
  Authentication libraries   `jose`, `bcryptjs`
  Deployment                 Vercel-compatible Next.js deployment
  Package manager            npm

## Application routes

  Route                        Purpose
  ---------------------------- -----------------------------
  `/`                          Main dashboard
  `/schools`                   Browse schools
  `/schools/new`               Add a school
  `/schools/[id]`              View a school
  `/schools/[id]/visits`       View visits for a school
  `/schools/[id]/visits/new`   Add a visit for a school
  `/visits`                    Browse visits
  `/visits/new`                Start a new visit
  `/visits/new/select`         Select a school for a visit
  `/follow-ups`                Manage follow-ups
  `/leads`                     Manage leads
  `/reports`                   View reports
  `/filters`                   Manage or apply filters
  `/settings`                  Application settings
  `/login`                     Sign in

## Getting started

### Prerequisites

-   Node.js (current LTS release recommended)
-   npm
-   A Neon PostgreSQL database, or another compatible PostgreSQL
    connection supported by the project

### 1. Clone the repository

``` bash
git clone https://github.com/Yasar0412/schooltrack-tn.git
cd schooltrack-tn
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

``` env
DATABASE_URL="your_neon_postgresql_connection_string"
```

Keep real credentials in your local environment or deployment provider's
secret manager. Do not commit `.env.local` or expose database
credentials in client-side code.

### 4. Run database migrations

Make sure the Drizzle configuration points to the intended database and
`DATABASE_URL` is available.

``` bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

If generated migration files already exist, review them before
generating new ones. Run migrations against a development database
first.

### 5. Start the development server

``` bash
npm run dev
```

Open <http://localhost:3000> in your browser.

## Available scripts

  Command           Description
  ----------------- --------------------------------------
  `npm run dev`     Start the Next.js development server
  `npm run build`   Create a production build
  `npm run start`   Start the production server
  `npm run lint`    Run the configured lint command

## Project structure

The project uses the Next.js App Router. Route entry points are kept in
`src/app`, with screen-level UI organized separately.

``` text
schooltrack-tn/
├── src/
│   ├── app/             # App Router pages and route handlers
│   ├── screens/         # Screen-level UI
│   └── lib/
│       ├── data.ts      # Sample or shared application data
│       └── store.tsx    # Shared client-side state and actions
├── drizzle/             # Database migration files, if generated here
├── public/              # Static assets
├── .env.local           # Local environment variables (not committed)
├── drizzle.config.ts    # Drizzle configuration
├── next.config.ts       # Next.js configuration
├── package.json
└── README.md
```

Folder and configuration names may evolve; check the repository for the
current source of truth.

## Data model

The main data concepts are:

-   **Schools** --- school directory records.
-   **Visits** --- visits made to schools.
-   **Follow-ups** --- actions to revisit or continue a conversation.
-   **Leads** --- potential opportunities tracked through the workflow.
-   **Users** --- application user records.

The database layer uses PostgreSQL with Drizzle ORM for schema
definition and database access.

## Deployment

The app can be deployed to a platform that supports Next.js, such as
Vercel.

1.  Import the GitHub repository into your deployment provider.
2.  Configure `DATABASE_URL` in the project's environment variables.
3.  Ensure the production database has the required Drizzle migrations
    applied.
4.  Deploy the application.
5.  Verify login, school search, visit creation, follow-ups, and lead
    workflows.

Never place production database credentials in source code or expose
them through public environment variables.

## Development notes

-   Keep database schema changes in Drizzle migrations.
-   Test migrations against a development database before applying them
    to production.
-   Keep secrets in environment variables.
-   Validate server-side inputs; client-side validation alone is not a
    security boundary.
-   Test the main workflows after changes: school search, school
    details, visit creation, follow-ups, and leads.

## Future improvements

Potential areas for future development include:

-   More advanced search and filtering.
-   Exportable reports.
-   Role-based access and more granular permissions.
-   Audit history for important updates.
-   Automated reminders for follow-ups.

These are ideas for future development, not claims that the features are
currently implemented.

## Author

**Yasar Arafat**

-   GitHub: [@Yasar0412](https://github.com/Yasar0412)
-   Repository:
    [schooltrack-tn](https://github.com/Yasar0412/schooltrack-tn)

------------------------------------------------------------------------

Built to make school visit tracking simpler, more organized, and easier
to manage.

## Push notification foundation

The feature branch adds per-device Web Push subscription registration. The current
Follow-ups workflow is based on the `visits.follow_up_date` and
`visits.follow_up_completed` fields; reminder delivery and scheduling are not
enabled by this foundation commit yet.

Configure these deployment environment variables before enabling device
registration:

- `NEXT_PUBLIC_VAPID_PUBLIC_KEY` — public VAPID key used by browsers.
- `VAPID_PRIVATE_KEY` — private VAPID key; keep it server-side only.
- `VAPID_SUBJECT` — a contact URI such as `mailto:admin@example.com`.
- `CRON_SECRET` — a long random secret for the future scheduled reminder endpoint.

Apply the new database migration with the existing Drizzle migration workflow
before deploying the feature branch. Do not commit real VAPID or cron secrets.
On iPhone, install the PWA to the Home Screen and open the installed app before
requesting notification permission; supported iOS versions are required.
