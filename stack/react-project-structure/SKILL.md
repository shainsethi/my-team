---
name: react-project-structure
description: Where files go in a React web app: feature folders, shared folders, and which may import which. Use when starting a new React app, or adding a feature to one that has no clear folder habit yet. Not for moving files in an app that already has its own layout.
---

# React project structure

Source: bulletproof-react, `docs/project-structure.md`, commit 9506629ed0 (MIT).
https://github.com/alan2207/bulletproof-react/blob/9506629ed003a561c6627735480cce4994244bb4/docs/project-structure.md

**The project's own layout wins.** If it already puts features somewhere (for example `src/pages/<Area>/<Feature>/`), follow that. Never move existing files to match this skill unless the user asks for a restructure.

## The rules

1. Each feature gets one folder holding only its own code: `components/`, `hooks/`, `api/`, `utils/`, `types/`. Make only the folders it needs.
2. Code used by two or more features goes in the shared folders: `src/components`, `src/hooks`, `src/utils`, `src/lib`.
3. Imports go one way: shared -> features -> app. A shared folder never imports from a feature, and a feature never imports from another feature. Two features that need each other meet in the page or route that uses both.
4. No barrel files (an `index.js` that re-exports everything). They stop Vite from dropping unused code. Import the file directly.
5. A part starts inside its feature. Move it to a shared folder only when a second feature really uses it.
6. To enforce rule 3, use ESLint's `import/no-restricted-paths`. Add it only to a new project, or with the user's OK, because old code will fail it.
