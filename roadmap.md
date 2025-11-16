Here’s a full roadmap for Don’tForgetMy – from zero to a real open-source project with contributors.

0. FOUNDATION (WEEK 0–1)
0.1. Product & Scope Lock

Finalize one-line pitch:

“Don’tForgetMy is a privacy-first web app that reminds you of expiring documents, meds, home stuff, and pet care – all stored locally in your browser.”

Lock initial modules for v1:

Documents

Health (meds & routines)

Home (inventory)

Pets (care)

0.2. Tech Stack Decisions

Frontend: SvelteKit + TypeScript

Styling: Tailwind CSS

Data storage: IndexedDB via Dexie (or similar)

Build tools: Vite (built into SvelteKit)

Testing: Vitest + Playwright (basic)

Lint/Format: ESLint + Prettier

Package manager: pnpm (or npm if you prefer simplicity)

0.3. Repo & OSS Setup

Create GitHub repo: dontforgetmy/dontforgetmy

Add:

LICENSE (MIT or Apache 2.0)

README.md (brief for now)

CONTRIBUTING.md

CODE_OF_CONDUCT.md

Issue templates: bug_report.yml, feature_request.yml

SECURITY.md (basic policy)

Milestone 0: Repo exists, stack chosen, project is “real”.

1. DESIGN & ARCHITECTURE (WEEK 1–2)
1.1. UX & Screens (very minimal)

Design 5 core screens:

Onboarding

“What do you want to remember?”

Checkboxes for: Documents / Health / Home / Pets

Dashboard / Today

List of upcoming reminders across all categories

Everything grouped by “Today / This Week / Later”

Documents

List view: name, category, expiry date, status (safe / soon / urgent)

Add/Edit form

Health

List of meds/routines

Schedule display (e.g., “Daily at 09:00 & 21:00”)

Home & Pets (similar structure)

Items with stock/expiry

Pet care tasks & due dates

Keep UI flat, simple, neutral – this is a utility.

1.2. Data Model Draft

Create your initial TypeScript interfaces:

DocumentReminder

HealthRoutine

HomeItem

PetCareTask

ReminderSettings (global & per-item)

ReminderInstance (computed upcoming reminders)

1.3. App Architecture

src/routes

/ → dashboard

/documents

/health

/home

/pets

/settings

src/lib/stores → Svelte stores for each module

src/lib/db → IndexedDB logic

src/lib/reminders → functions to compute “what’s due soon?”

Milestone 1: Wireframe UX + data models + folder structure agreed.

2. MVP 1 – DOCUMENT REMINDERS ONLY (WEEK 2–4)

Only build Documents first. You want a vertical slice end-to-end.

2.1. Core Features

Add document:

Name

Type (passport, ID, insurance, contract, etc.)

Issued date (optional)

Expiry date

Notes

Reminder offsets (e.g., 30 / 7 / 1 days before)

List of all documents

Status tags:

OK (expiry > 30 days)

Soon (7–30 days)

Urgent (< 7 days or past)

2.2. Storage & Logic

Implement IndexedDB layer with Dexie:

documents table

Basic CRUD

Implement:

Function getUpcomingDocumentReminders(today)
→ returns reminders grouped by day

2.3. UI

Simple layout:

Left nav: Dashboard / Documents / Settings

Main area: list & add button

Form validation:

Required fields

Expiry must be future (optional override)

2.4. Basic Tests

Unit tests for:

Reminder calculation

Status logic

One Playwright test:

Add document → see it in list

Milestone 2:
You can:

open app

add documents

see upcoming expiring stuff

At this point, you can already push to GitHub and share.

3. MVP 2 – ADD HEALTH, HOME, PETS (WEEK 4–8)

Now replicate the pattern from Documents to 3 more modules.

3.1. Health (Meds & Routines)

Fields:

Name (e.g., “Vitamin D”, “Blood Pressure Pill”)

Type: medication / vitamin / routine

Dosage (free text)

Frequency:

once a day at X

multiple times a day

every N days

Start date, optional end date

Reminder time(s)

Views:

List of active routines

Today’s schedule

Mark dose as “taken” (optional, for later analytics)

3.2. Home Inventory

Fields:

Item name

Category (food, cleaning, bathroom, baby, tools, etc.)

Quantity

Low-stock threshold

Expiry date (optional)

Location (e.g., pantry, fridge, bathroom)

Logic:

Show low-stock list

Show expiring soon list

Simple dashboard cards:

“3 items low on stock”

“2 items expiring this week”

3.3. Pets

Fields:

Pet name

Type (dog, cat, etc.)

Care item type:

vaccination

medication

food schedule

grooming

Due date / recurrence

Notes

View:

Per-pet timeline of upcoming tasks

3.4. Cross-Module “Today” View

Build a unified “Today / This Week” view that merges:

document reminders

health doses

expiring home items

pet tasks

Milestone 3:
All 4 modules exist & work locally.
User can genuinely rely on the app for personal life.

4. PWA, OFFLINE, NOTIFICATIONS (WEEK 8–12)

This is where the web app becomes “app-like”.

4.1. PWA Support

Add manifest.json

Add service worker for:

caching static assets

offline page support

Test install on:

Desktop browsers

Android Chrome

4.2. Notification Strategy (Phase 1)

Start simple:

In-app notifications / banners:

“You have 3 things due today”

Optional:

Local notifications using the Web Notifications API while tab is open

(Full background push notifications can be v2 with a backend.)

4.3. Settings Page

Default reminder offsets:

Documents: 30 / 7 / 1 days

Health: X minutes before time

Home: N days before expiry

Pets: N days before tasks

Timezone & time format

Data export/import (JSON backup)

Milestone 4:
App works offline, installable, and has basic notifications + settings.

5. POLISH & OPEN-SOURCE READINESS (WEEK 10–14)
5.1. DX & Code Quality

Add:

CI with GitHub Actions:

run tests

lint

typecheck on PR

Define a simple branch strategy:

main – stable

dev – active work

5.2. Improve README

Update README with:

What is Don’tForgetMy?

Screenshots / GIFs

Features (Documents / Health / Home / Pets)

Tech stack

How to run locally

How to contribute

Roadmap / open issues

5.3. Good First Issues

Create at least 15 issues:

Examples:

 Add dark mode toggle

 Add “Other” category in documents

 Keyboard shortcuts for adding items

 Better date picker UX

 i18n scaffolding

 Improve mobile layout for dashboard

 Add category filters to Household Inventory

 Add “snooze reminder” feature

 Unit tests for Health reminder recurrence

 Add export/import for a single module

 Add tooltips for each field

 Add favicon and app icon

 Write accessibility checklist and fix obvious issues

 Add automated Lighthouse CI check (optional)

Milestone 5:
Repo is contributor-ready and doesn’t feel like a messy personal sandbox.

6. COMMUNITY & LAUNCH (ONCE MVP IS STABLE)
6.1. Hosting

Deploy to:

Netlify / Vercel (simplest)

Use app.dontforgetmy.com (or similar) if you get a domain

6.2. Write a “Launch” Post

Cover:

Why you built it:
“I was tired of forgetting passports, meds, home stuff, pet vaccines… so I built a tiny web app that remembers for me.”

Philosophy:

privacy-first

offline-first

open-source

MVP features

Roadmap & call for contributors

Share on:

GitHub README

X/Twitter

Reddit (r/selfhosted, r/productivity)

Hacker News (Show HN: Don’tForgetMy – an open-source life reminder app)

Indie Hackers

6.3. Add “Help Wanted” Labels

Tag issues:

good first issue

help wanted

design help

documentation

Respond quickly to:

issues

PRs

questions

This is what builds community.

7. V2+ ROADMAP (AFTER YOU HAVE USERS)

Once real people use it and contributors show up, you can explore:

7.1. Sync & Multi-Device

Optional backend:

Supabase / PocketBase / simple Node API

User accounts

End-to-end encrypted storage (if you want to be serious about privacy)

7.2. Advanced Features

Calendar integration (export reminders as ICS)

Email reminders

“Smart suggestions” (e.g., detect that many people remind passports at 60 days → suggest same)

Templates (e.g., “EU passport”, “Car insurance”, “Rabies shot”)

7.3. Mobile Enhancements

Better PWA behavior

“Add to home screen” guides

Better offline & sync conflict handling

8. OPTIONAL: YOUR PERSONAL NEXT 7 DAYS

If you want something actionable, here’s a very short near-term plan:

Day 1–2

Create repo, add license, basic SvelteKit app

Set up Tailwind

Add Documents page skeleton + mock list

Day 3–4

Implement IndexedDB + Documents CRUD

Add simple “status / upcoming” logic

Day 5–7

Build the Dashboard “upcoming reminders” view

Deploy MVP of documents-only version

Start writing a proper README + roadmap
