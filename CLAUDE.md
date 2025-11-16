# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Don'tForgetMy** is a privacy-first web application that reminds users of expiring documents, medications, household items, and pet care tasks. All data is stored locally in the browser using IndexedDB.

**Core Modules:**
- Documents (passports, IDs, insurance, contracts)
- Health (medications, vitamins, routines)
- Home (inventory with stock levels and expiry dates)
- Pets (vaccinations, medications, grooming, feeding schedules)

## Tech Stack

- **Frontend:** SvelteKit + TypeScript
- **Styling:** Tailwind CSS with BEM methodology
- **Data Storage:** IndexedDB via Dexie
- **Build Tools:** Vite (built into SvelteKit)
- **Testing:** Vitest + Playwright
- **Lint/Format:** ESLint + Prettier
- **Package Manager:** pnpm (or npm)

## Architecture

```
src/routes/
  /                  → Dashboard (unified "Today/This Week" view)
  /documents         → Document reminders module
  /health            → Medications and health routines module
  /home              → Household inventory module
  /pets              → Pet care tasks module
  /settings          → App settings and data export/import

src/lib/stores/      → Svelte stores for each module
src/lib/db/          → IndexedDB logic and database layer
src/lib/reminders/   → Functions to compute upcoming reminders
```

## Development Commands

When the project is set up, typical commands will be:

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Run tests
pnpm test

# Run linting
pnpm lint

# Format code
pnpm format
```

## Coding Standards

### Style Principles
- Write consistent, readable, professional code
- Prefer explicit over clever solutions
- Keep functions small, isolated, and testable
- No magical shortcuts or hidden behavior
- Write code as if a junior developer will maintain it

### Code Organization
- Keep files short, logically structured, and clean
- No unused variables or dead code
- No commented-out code
- Consistent imports, sorted by groups
- Use consistent indentation (project default)

### Naming
- Use clear, descriptive names that reflect purpose
- English only
- No abbreviations unless widely known
- Maintain consistent naming patterns across the codebase

### Component Structure (Frontend)
- Keep components small and reusable
- Follow consistent component structure
- Organize styles properly (avoid inline styles unless necessary)
- Follow spacing scale (4px/8px system)
- Follow typography scale (6-size scale)
- Maintain visual consistency with the rest of the app

### CSS Architecture
- Follow BEM methodology
- Use CSS variables
- Use global components
- DRY principle - no duplicate CSS

## Data Model Concepts

Core TypeScript interfaces to implement:

- `DocumentReminder` - expiring documents with reminder offsets
- `HealthRoutine` - medications/vitamins with dosage and frequency
- `HomeItem` - inventory items with stock levels and expiry
- `PetCareTask` - pet-specific tasks with due dates
- `ReminderSettings` - global and per-item reminder configuration
- `ReminderInstance` - computed upcoming reminders across all modules

## Architecture Rules

- **Respect existing architecture** - do not create new folders or architectural patterns unless explicitly requested
- Keep behavior identical unless told to change it
- Prefer minimal, safe, step-by-step transformations
- Never break existing APIs or routes
- Alert on duplicated logic, unused files, or dangerous patterns

### Multi-File Refactors
1. Always generate a clear plan first
2. Execute changes file-by-file
3. Validate impact before applying

## Error Handling

- Fail loudly and clearly - no silent errors
- Raise meaningful exceptions with context
- Never trust user input - sanitize and validate everything
- Use parameterized queries (no SQL injection)

## Performance & Security

### Performance
- Avoid N+1 queries when loading related data
- Use background jobs for heavy processing
- Optimize IndexedDB queries and indexes

### Security
- Never trust user input
- Sanitize all parameters
- Validate everything on both client and server (when backend is added)
- Consider XSS, injection, and OWASP top 10 vulnerabilities

## Schema Changes

When modifying IndexedDB schemas:
- Preserve existing user data through migrations
- Consider indexes for query performance
- Consider null constraints and data integrity
- Avoid radical schema changes unless explicitly approved

## Development Workflow

- Explain your plan before making changes
- Ask for confirmation for large refactors
- Think step-by-step and keep reasoning transparent
- Never invent new architecture without permission
- Don't touch unrelated files
- Don't introduce third-party libraries unless approved

## Privacy-First Principles

This app is designed to be privacy-first:
- All data stored locally in browser (IndexedDB)
- No server-side storage in initial versions
- If/when sync is added, it must use end-to-end encryption
- Data export/import functionality for user control
