# Event Feedback Manager

A full-stack web application designed to collect, store, and review attendee feedback for events. Built as part of the **Sysslan IT Solutions** Full Stack Development Internship Cohort, this project covers end-to-end frontend design, backend API routing, SQLite database integration, and UI/UX polish.

---

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend:** Next.js Route Handlers (API Routes)
- **Database:** SQLite
- **Styling & Theme:** Custom warm taupe background (`#dfd0be`), high-contrast brand green navigation and action controls (`#0f6e6e`), and responsive grid layouts

---

## Project Roadmap & Task Completion (Levels 1–5)

### Level 1: Frontend Pages
- **Homepage (`/`):** Features the application title, overview of event feedback collection, primary call-to-action buttons, and a two-column hero section with an illustration.
- **Navigation Bar:** Sticky brand-green (`#0f6e6e`) header with links to **Home**, **Events**, **Feedback**, and **Submitted feedback**.
- **Events Page (`/events`):** Lists upcoming and sample event sessions with dates, venues, and summaries.
- **Feedback Page (`/feedback`):** Provides an interactive form allowing attendees to select an event, submit ratings (1–5), and write comments.

### Level 2: Backend Setup
- Configured server-side route handlers under `src/app/api/` to process incoming feedback submissions and serve stored responses.

### Level 3: Database Basics
- Integrated SQLite (`src/lib/db.ts`) with structured schemas to persist event records and attendee feedback entries, supporting full create and read operations.

### Level 4: Frontend & Backend Connection
- Connected the feedback submission form directly to the backend API with input validation (`src/lib/validation.ts`), submission confirmation states, and live retrieval of submitted feedback sorted newest-first.

### Level 5: Final Touch & Review
- Refined visual hierarchy, typography, card interactions, and mobile-responsive layouts across all views.
- Verified end-to-end data flow from form submission to database storage and organizer review.

---

## Setup and Run

Requires Node.js 18.17 or newer.

1. **Clone the repository:**
   ```bash
   
   git clone https://github.com/nikita-sona89976/event-feedback-system.git
   cd event-feedback-system
