# TypeScript rules worth keeping

Read when: you write or change TypeScript types, or handle data that comes from outside.

Taken from [Lauren Tan's pstack](https://github.com/cursor/plugins/tree/main/pstack), not from our own mistakes. The kit already stops unsafe casts and unchecked saved data in Expo apps.

- **States that can't both be true:** one type with a `kind` for each case, not a bag of optional fields. `{ kind: 'loading' } | { kind: 'failed', why: string }`.
- **A forgotten case fails the build:** end the `switch` with `const missed: never = x`.
- **Outside data is `unknown`** until it is checked, once, where it comes in. Use the project's schema tool, and take the type from the schema.
- **A type guard checks what its name says.** One that lies is worse than a cast.
- **`satisfies` instead of `as`** to check a value and keep its exact type.
- **Two ids of the same type get mixed up:** give each its own branded type, made only by the check.
- **Take types from the source:** `Pick`, `ReturnType` or `typeof` before writing the same shape again.
- **Three or more arguments:** pass one object, so the order can't be wrong.
