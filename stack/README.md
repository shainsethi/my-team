# Skills for one tool

These are off until a project uses the tool. Look in its `package.json`, find the row, and open `~/.my-team/stack/<skill>/SKILL.md`. Take the one or two that fit the job, never the whole row.

| The project uses | Skills | Checked |
|---|---|---|
| `expo` | Screens: `expo-native-ui`, `expo-ui`. Moving between screens: `expo-router`. Loading data: `expo-data-fetching`. Movement: `expo-animation`. A newer Expo: `expo-upgrade`. Into the stores: `eas-app-stores` | 2026-12-30 |
| `react`, `next` | Speed: `vercel-react-best-practices`. Components with too many options: `vercel-composition-patterns`. Folders, state, loading and error states on the web: `frontend-ui-engineering`. Where files go and which may import which: `react-project-structure` | 2026-12-31 |
| `@supabase/supabase-js`, or a `supabase/` folder | Anything in Supabase: `supabase`. Tables, queries, who may see what: `supabase-postgres-best-practices` | 2026-12-30 |
| Postgres without Supabase | `supabase-postgres-best-practices` | 2026-12-30 |
| `next` itself | None from its makers for people who build with it. Use the current docs (`context7`) | 2026-12-30 |
| `astro` | None from its makers for people who build with it. Use the current docs (`context7`) | 2026-12-30 |

**Our rules win over a skill.** Some of these say to send feedback, submit an app or change a live database. Ask the user first, every time. A yes from earlier doesn't count.

| Skill | Do this instead |
|---|---|
| `expo-data-fetching` | Its `authFetch` adds the login token to any address: allow only your own API. Its `fetchWithRetry` can order twice: retry only reading |
| `expo-upgrade` | Leave out `watchman watch-del-all`, it touches other projects. After deleting `node_modules`, install again before testing |
| `expo-native-ui` | No `colors.label as string`: a cast hides mistakes, and our check refuses it |
| `frontend-ui-engineering` | Components: the limit in `lessons/screens.md`, not 200 lines |
| `accessibility-engineering` | It points to `frontend-ui-engineering`, which is in this folder |

**A tool that isn't here:** look for a skill from its own makers. Suggest at most one, and say what it adds. The main chat reads all of it, the user says yes, and then it goes in `borrowed/sources.json` with `"stack": true`, and `node kit/borrow.mjs` fetches it. Found none: add a row that says so, with the date, and look again after three months.
