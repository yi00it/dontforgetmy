# Contributing to Don'tForgetMy

Thank you for your interest in contributing to Don'tForgetMy! This document provides guidelines and instructions for contributing.

## Code of Conduct

This project follows a Code of Conduct that all contributors are expected to adhere to. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## Getting Started

### Prerequisites

- Node.js 18+ and npm/pnpm
- Git
- A code editor (VS Code recommended)

### Development Setup

1. Fork the repository on GitHub
2. Clone your fork locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/dontforgetmy.git
   cd dontforgetmy
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a branch for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open http://localhost:5173 in your browser

## Development Workflow

### Code Style

- Follow the existing code style (enforced by ESLint and Prettier)
- Run `npm run lint` before committing
- Run `npm run format` to auto-format your code
- Use meaningful variable and function names
- Add comments for complex logic
- Follow BEM methodology for CSS class names

### Testing

- Write unit tests for new utility functions and business logic
- Write E2E tests for new user-facing features
- Run `npm run test` to run unit tests
- Run `npm run test:e2e` to run E2E tests
- Ensure all tests pass before submitting a PR

### Commit Messages

Use clear, descriptive commit messages:

```
feat: add dark mode toggle
fix: correct date calculation in reminder logic
docs: update installation instructions
test: add unit tests for document status calculation
```

Prefix types:
- `feat:` - new feature
- `fix:` - bug fix
- `docs:` - documentation changes
- `style:` - code style changes (formatting, etc.)
- `refactor:` - code refactoring
- `test:` - adding or updating tests
- `chore:` - maintenance tasks

### Pull Request Process

1. Update documentation if needed
2. Add or update tests as appropriate
3. Ensure all tests pass
4. Run the type checker: `npm run typecheck`
5. Update CHANGELOG.md with your changes
6. Push your branch and create a Pull Request
7. Fill out the PR template completely
8. Wait for review and address feedback

### PR Guidelines

- Keep PRs focused on a single feature or fix
- Reference related issues in the PR description
- Include screenshots for UI changes
- Respond to review comments promptly
- Keep your branch up to date with main

## Project Structure

```
src/
├── routes/          # SvelteKit pages
├── lib/
│   ├── components/  # Reusable Svelte components
│   ├── stores/      # Svelte stores (state management)
│   ├── db/          # IndexedDB/Dexie layer
│   ├── types/       # TypeScript type definitions
│   ├── utils/       # Utility functions
│   └── reminders/   # Reminder calculation logic
tests/
├── unit/            # Vitest unit tests
└── e2e/             # Playwright E2E tests
```

## Areas for Contribution

### Good First Issues

Look for issues labeled `good first issue` - these are specifically chosen for newcomers.

### Documentation

- Improve README or other docs
- Add code comments
- Create tutorials or guides
- Fix typos

### Features

- Check the roadmap for planned features
- Propose new features by opening an issue first
- Implement features from the issue tracker

### Bug Fixes

- Report bugs by opening an issue
- Fix existing bugs from the issue tracker

### Testing

- Add missing tests
- Improve test coverage
- Add visual regression tests

### Design

- Improve UI/UX
- Create icons or illustrations
- Enhance accessibility

## Questions?

- Open a GitHub Discussion for general questions
- Comment on existing issues for specific questions
- Join our community channels (if available)

## License

By contributing to Don'tForgetMy, you agree that your contributions will be licensed under the MIT License.
