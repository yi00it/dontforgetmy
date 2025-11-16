# Don'tForgetMy

> A privacy-first web app that reminds you of expiring documents, medications, household items, and pet care tasks - all stored locally in your browser.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![Svelte](https://img.shields.io/badge/Svelte-5-orange)](https://svelte.dev/)

## 🎯 What is Don'tForgetMy?

Don'tForgetMy helps you stay organized by tracking important dates and tasks across four key areas of your life:

- **📄 Documents** - Passports, IDs, insurance policies, contracts
- **💊 Health** - Medications, vitamins, health routines
- **🏠 Home** - Household inventory, expiring items, low stock alerts
- **🐾 Pets** - Vaccinations, medications, grooming, feeding schedules

## ✨ Features

- **Privacy-First**: All data stored locally in your browser using IndexedDB
- **Offline-Ready**: Works completely offline as a Progressive Web App (PWA)
- **Cross-Module Dashboard**: See all upcoming reminders in one place
- **Smart Reminders**: Customizable reminder offsets for each item type
- **Mobile-Friendly**: Responsive design optimized for all devices
- **No Account Required**: Start using immediately, no sign-up needed
- **Data Control**: Export and import your data anytime

## 🚀 Getting Started

### For Users

**Install as PWA:**
1. Visit the app URL in your browser
2. Click the install button in the address bar
3. Start adding your reminders!

### For Developers

**Prerequisites:**
- Node.js 18+ and npm/pnpm
- Git

**Local Development:**

```bash
# Clone the repository
git clone https://github.com/yourusername/dontforgetmy.git
cd dontforgetmy

# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:5173
```

**Available Commands:**

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run unit tests
npm run test:e2e     # Run E2E tests
npm run lint         # Lint code
npm run format       # Format code
npm run typecheck    # Check TypeScript types
```

## 🛠️ Tech Stack

- **Frontend**: [SvelteKit](https://kit.svelte.dev/) + TypeScript
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Database**: [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) via [Dexie](https://dexie.org/)
- **Testing**: [Vitest](https://vitest.dev/) + [Playwright](https://playwright.dev/)
- **Build**: [Vite](https://vitejs.dev/)

## 📖 Documentation

- [Contributing Guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Project Roadmap](roadmap.md)
- [Development Rules](PROJECT_RULES.md)
- [Claude Code Guide](CLAUDE.md)

## 📱 Usage

### Documents Module

The Documents module helps you track expiring documents like passports, IDs, insurance policies, and more.

**Adding a Document:**

1. Navigate to the Documents page from the sidebar/bottom nav
2. Click "Add Document" button
3. Fill in the details:
   - **Name**: A descriptive name (e.g., "My Passport")
   - **Type**: Select from 9 document types (Passport, ID, Visa, etc.)
   - **Issued Date**: When the document was issued (optional)
   - **Expiry Date**: When the document expires (required)
   - **Reminder Offsets**: Days before expiry to remind you (e.g., 30, 7, 1)
   - **Notes**: Additional information (optional)
4. Click "Add Document"

**Managing Documents:**

- **Search**: Use the search bar to find documents by name or notes
- **Filter**: Filter by document type or status (Valid, Expires Soon, Urgent, Expired)
- **Sort**: Sort by name, expiry date, or creation date
- **Edit**: Click the edit button on any document card
- **Delete**: Click the delete button with confirmation

**Dashboard:**

The dashboard shows all your upcoming reminders grouped by timeframe:
- **Overdue**: Documents that have already expired
- **Today**: Documents expiring today
- **Tomorrow**: Documents expiring tomorrow
- **This Week**: Documents expiring in the next 7 days
- **Next Week**: Documents expiring in 8-14 days
- **Later**: Documents expiring beyond 14 days

## 🗺️ Roadmap

**Current Status**: Phase 2 - Documents Module ✅

- [x] Phase 0: Foundation and setup
- [x] Phase 1: Design & data architecture
- [x] Phase 2: Documents module (MVP 1)
  - [x] Reminder calculation logic
  - [x] Documents CRUD interface
  - [x] Dashboard integration
  - [x] Responsive navigation
  - [x] 30 unit tests + 14 E2E tests
- [ ] Phase 3: Health, Home, and Pets modules (MVP 2)
- [ ] Phase 4: PWA and offline support
- [ ] Phase 5: Notifications system
- [ ] Phase 6: v1.0 Launch

See the full [roadmap](roadmap.md) and [TODOLIST](TODOLIST.md) for details.

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

**Good First Issues**: Check out issues labeled [`good first issue`](https://github.com/yourusername/dontforgetmy/labels/good%20first%20issue)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Support

- **Issues**: Report bugs or request features via [GitHub Issues](https://github.com/yourusername/dontforgetmy/issues)
- **Discussions**: Ask questions in [GitHub Discussions](https://github.com/yourusername/dontforgetmy/discussions)
- **Star**: If you find this project useful, please star it on GitHub!

---

**Built with ❤️ for privacy and simplicity**
