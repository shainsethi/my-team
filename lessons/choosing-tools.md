# What to build with

Read when: you start something new, or pick a framework, database, animation or drawing tool.

- **The practice app was nearly built on last year's stack.** The AI assumed that builders still make React with Vite. Lovable changed to TanStack Start in May 2026. When copying what others make, look up what they make today first.

| | Phone app | Website | Video |
|---|---|---|---|
| Built with | Expo, React Native | Pick by the job, see below | Remotion |
| Movement | Reanimated, plus expo-haptics for buzzes | CSS first, then Motion. Anime.js for detailed timelines | Remotion's own |
| Ready-made animations | lottie-react-native | lottie-web | @remotion/lottie |
| Drawings and 3D | react-native-svg | SVG, Konva for 2D canvas, Three.js only if 3D is the point | SVG |
| Design skill | `impeccable`. A quick, simple page: `frontend-design`. Never both | same, and `web-design-guidelines` for the reviewer | Remotion's own skills, from remotion.dev |

**New website: pick by the job, Next.js is not the default.**
- Mostly pages to read (landing page, portfolio, blog, docs): **Astro**.
- A tool behind a login, no Google traffic needed: **Vite + React**.
- Server, logins and pages Google must find, all in one: **Next.js or TanStack Start**.
- Say in a line or two which one, why, and what we give up. For newer tools, check version, activity and licence first.
- Don't move an existing site to another framework unless I ask or there is a measured problem.

Website animation tools don't run in phone apps. Use what the project has, and add one only when needed. Respect the reduce-motion setting everywhere.
