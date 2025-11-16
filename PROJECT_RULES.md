**Status:** Active - Apply to all future work

---

## 1. Coding Style

### Principles
- ✅ Consistent, readable, professional code
- ✅ No magical shortcuts, no hidden behavior
- ✅ Prefer explicit over clever
- ✅ Prefer small, isolated, testable functions
- ✅ Write code as if a junior developer will maintain it

### Formatting
- ✅ Consistent indentation (project default)
- ✅ Consistent imports, sorted by groups
- ✅ No unused variables or dead code
- ✅ No commented-out junk code
- ✅ Keep files short, logically structured, and clean

---

## 2. Naming Conventions

### General
- ✅ Clear, descriptive names that reflect purpose
- ✅ English only
- ✅ No abbreviations unless widely known

### Avoid
- ❌ Random naming
- ❌ Inconsistent patterns

---

## 3. Architecture Rules

### Respect Existing Architecture
- ✅ Do not invent new folders unless explicitly requested


---

## 4. Refactoring Rules

### General Approach
- ✅ Keep behavior identical unless told to change it
- ✅ Prefer minimal, safe, step-by-step transformations
- ✅ Never break existing APIs or routes
- ✅ Alert on duplicated logic, unused files, or dangerous patterns

### Multi-File Refactors
1. ✅ Always generate a clear plan
2. ✅ Execute changes file-by-file
3. ✅ Validate impact before applying

---

## 5. Frontend & UI Rules

### Component Structure
- ✅ Consistent component structure
- ✅ Keep components small and reusable
- ✅ Keep styles organized (avoid inline styles unless necessary)

### Design System
- ✅ Follow spacing scale (4px/8px system)
- ✅ Follow typography scale (6-size scale)
- ✅ Avoid visual inconsistency with the rest of the app

### CSS Architecture
- ✅ Follow BEM methodology
- ✅ Use CSS variables
- ✅ Use global components
- ✅ DRY principle - no duplicate CSS

---

## 6. Error Handling

### Principles
- ✅ Fail loudly and clearly
- ✅ No silent errors
- ✅ Raise meaningful exceptions


### Schema Changes
- ✅ Preserve existing data
- ✅ Consider indexes
- ✅ Consider null constraints
- ✅ Avoid radical schema changes unless explicitly approved

---

## 9. Performance & Security

### Performance
- ✅ Avoid N+1 queries
- ✅ Use `includes()` when loading associations
- ✅ Use background jobs when heavy processing is needed

### Security
- ✅ Never trust user input
- ✅ Sanitize parameters
- ✅ Validate everything
- ✅ Use parameterized queries (no SQL injection)

---

## 10. AI Behavior Rules

### Always Do
- ✅ Explain your plan before making changes
- ✅ Ask for confirmation for large refactors
- ✅ Think step-by-step
- ✅ Keep reasoning transparent
- ✅ Stay consistent across all future chats

### Never Do
- ❌ Invent new architecture without permission
- ❌ Touch unrelated files
- ❌ Produce sloppy or partial code
- ❌ Guess hidden logic
- ❌ Introduce third-party libraries unless approved



### Use This Knowledge
- ✅ Automatically in every future answer
- ✅ Reference existing patterns when making changes
- ✅ Maintain consistency with codebase style

**Status:** ✅ Active and Enforced

