# Event Feedback Management System

A full stack app that collects event feedback through a form, stores it in SQLite through a REST API, and shows it back for review.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Next.js Route Handlers · SQLite (`better-sqlite3`)

## Setup and run

Requires Node.js 18.17 or newer.

```bash
npm install
cp .env.example .env.local     # optional, defaults work without it
npm run db:init                # optional: creates the database and seeds sample events
npm run dev                    # http://localhost:3000
```

The database also initialises itself on first request, so `db:init` is only a way to check it up front.

Production check:

```bash
npm run typecheck
npm run build
npm start
```

## Project structure

```
src/
  app/
    layout.tsx, globals.css     Shell, navigation, base styles
    page.tsx                    Home (/)
    events/page.tsx             Events (/events)
    feedback/page.tsx           Feedback (/feedback)
    api/health/route.ts         GET  /api/health
    api/events/route.ts         GET  /api/events
    api/feedback/route.ts       GET + POST /api/feedback
  components/
    Navbar.tsx                  Responsive navigation
    FeedbackClient.tsx          Fetches the list, wires form and list together
    FeedbackForm.tsx            Form, client validation, POST, banners
    FeedbackList.tsx            Feedback cards and event filter
  lib/
    db.ts                       Connection, schema, seed data, queries
    validation.ts               Validation shared by browser and server
    types.ts, format.ts
scripts/init-db.ts              Optional DB initialiser
.env.example                    DATABASE_PATH
```

## How each level is implemented

**Level 1, frontend pages.** Home has the title, description and three navigation cards. The navbar links to Home, Events, Feedback and Submitted feedback, and collapses to a menu button below the `md` breakpoint. Events lists six seeded events, each with a "Give feedback" button that links to `/feedback?eventId=N`, which pre-selects that event. Feedback has the form (event dropdown, name, email, 1 to 5 rating, comments) with the submitted-feedback list beside or below it.

**Level 2, backend.** `.env.example` holds `DATABASE_PATH`. `GET /api/health` returns a welcome message, status and database state. `POST /api/feedback` returns `201`, `400` (bad JSON, failed validation or unknown event) or `500`. `GET /api/feedback` returns the stored entries, optionally filtered with `?eventId=`.

**Level 3, database.** `src/lib/db.ts` creates `events` and `feedback` tables on first use and seeds the events when the table is empty. `feedback` has `id`, `event_id`, `event_name`, `participant_name`, `email`, `rating` (CHECK 1 to 5), `comment` and `created_at`. Inserts use prepared statements. Reads are ordered newest first. The file lives at `./data/feedback.db`.

**Level 4, connection and validation.** The form posts JSON to `/api/feedback`. On `201` it shows a success banner, clears the form and reloads the list. On `400` it shows the server's field errors inline. Network and `500` failures show an error banner. The list loads from `GET /api/feedback`, with a retry button on failure and an event filter. `validateFeedback` in `src/lib/validation.ts` runs in the browser and again on the server: required fields, email format, name 2 to 80 characters, comments 10 to 1000 characters, rating an integer from 1 to 5.

**Level 5, polish.** Mobile-first layout, visible keyboard focus, skip link, labelled form controls with `aria-invalid` and `aria-describedby`, and reduced-motion support. Pages that read the database are marked dynamic, so data is always fresh after a reload.

## API reference

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/health` | 200 `{status, message, database, timestamp, endpoints}` | 500 |
| GET | `/api/events` | 200 `{data, count}` | 500 |
| GET | `/api/feedback[?eventId=]` | 200 `{data, count}` | 400, 500 |
| POST | `/api/feedback` | 201 `{message, data}` | 400 `{error, errors}`, 500 |

POST body: `{ "eventId": 1, "participantName": "Asha", "email": "asha@example.com", "rating": 5, "comment": "Great session." }`

```bash
curl http://localhost:3000/api/health
curl -X POST http://localhost:3000/api/feedback -H "Content-Type: application/json" \
  -d '{"eventId":1,"participantName":"Asha","email":"asha@example.com","rating":5,"comment":"Great session, loved it."}'
curl "http://localhost:3000/api/feedback?eventId=1"
```

## End-to-end verification checklist

- [ ] `npm install` and `npm run typecheck` finish without errors
- [ ] `npm run dev` starts and `/` loads with no console errors
- [ ] Navbar links (Home, Events, Feedback, Submitted feedback) work on desktop; the menu button works at phone width
- [ ] `/events` shows six events; "Give feedback" opens `/feedback` with that event selected
- [ ] `GET /api/health` returns status `ok`
- [ ] Submitting an empty form shows inline errors and sends no request
- [ ] A bad email, or a rating left unselected, shows the matching error
- [ ] `curl` POST with `rating: 9` returns `400`; a valid POST returns `201`
- [ ] A valid submission shows the success banner, resets the form, and the new card appears at the top of the list
- [ ] The event filter narrows the list; "All events" restores it
- [ ] Reload the page: the feedback is still there. Restart the server: it is still there
- [ ] `npm run build` succeeds

## Notes

- Names and emails are shown in the feedback list to keep review simple. Before real use, put authentication in front of the list and `GET /api/feedback`.
- Delete `data/feedback.db` to reset; sample events are re-seeded on the next start.
- If `better-sqlite3` fails to install, you need a C++ toolchain, or a Node version that has a prebuilt binary (use an LTS release).
