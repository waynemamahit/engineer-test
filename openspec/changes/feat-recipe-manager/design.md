## Context

The scaffold already provides: embedded MongoDB via `mongodb-memory-server`, a Mongoose `RecipeModel` with a Zod schema in `src/lib/schemas/recipe.ts`, React Query configured in `providers.tsx`, and MUI theme wired in `layout.tsx`. The example at `src/app/recipes-example/` shows the intended pattern for a page + API route pair.

What is missing is every user-facing feature: no list, no detail, no forms, no delete, and no business-rule enforcement in the schema.

## Goals / Non-Goals

**Goals:**
- Implement all four CANDIDATE.md features: list, detail, create/edit, delete
- Enforce all five business rules on both client (Zod) and server (API handler)
- Follow the existing scaffold conventions exactly (React Query keys, MUI components, co-located schemas)
- Write Vitest tests covering Zod business-rule validation and at least one integration test

**Non-Goals:**
- Authentication / authorization
- Image upload or rich media
- Server-side rendering or static generation of recipe pages (client components with React Query are sufficient and match the example pattern)
- Infinite scroll (paginated list or scrollable list both satisfy the spec; a simple scrollable list keeps scope tight)
- Real MongoDB full-text search index (a `$regex` search across title/description/tags satisfies the requirement and avoids needing a migration)

## Decisions

### 1. Route structure — Next.js App Router file conventions

```
src/app/
  recipes/
    page.tsx              ← list + search + filter
    new/
      page.tsx            ← create form
    [id]/
      page.tsx            ← detail
      edit/
        page.tsx          ← edit form
src/app/api/
  recipes/
    route.ts              ← GET (list), POST (create)
    [id]/
      route.ts            ← GET (detail), PUT (update), DELETE (delete)
```

**Why**: Mirrors the `recipes-example` structure and is idiomatic Next.js App Router. Dynamic segment `[id]` maps to the MongoDB `_id` string.

### 2. Search strategy — MongoDB `$regex` on title, description, and tags

**Why over full-text index**: A text index requires a migration (or seeding the index on model creation) and adds operational complexity. `$regex` with a case-insensitive flag is adequate for 100-record dev data and keeps zero schema migration overhead. The index can be added later.

**Alternative**: `$text` search with a `{ title: 'text', description: 'text', tags: 'text' }` index. Excluded because it requires changing the Mongoose schema definition and is disproportionate to the scope.

### 3. Zod business-rule refinements — separate `CreateRecipeSchema` / `UpdateRecipeSchema` from the base

The existing `RecipeSchema` in `recipe.ts` deliberately omits business rules (see file comment). We add a `RecipeInputSchema` that extends `RecipeSchema` with `.superRefine()` calls for rules 2–5. Rule 1 (unique title) is server-only (requires a DB lookup) and is checked in the API handler.

**Why not modify `RecipeSchema` directly**: The file comment explicitly reserves business-rule enforcement for the candidate; modifying the base schema could break the example route or seed script.

### 4. State management — React Query for all server state, `useState` for transient form state

Forms use React Hook Form or plain `useState` (plain `useState` matches the example pattern and avoids an extra dependency). React Query mutations handle submit/optimistic updates.

**Why no additional form library**: The example uses plain `useState`; adding `react-hook-form` would be an extra undocumented package. Keeping the same approach avoids scope creep.

### 5. Confirmation dialog for delete — MUI `Dialog`

A controlled MUI `<Dialog>` confirms deletion before firing the `DELETE` request. No extra package needed.

### 6. Scrollable list strategy — `limit=100` client-side request

The spec allows "paginated or scrollable list". The API implements offset pagination (`page` / `limit`). The list page chooses the scrollable strategy: it requests `limit=100` to load the full dataset in one call, keeping the UI simple with no pagination controls.

**Why over pagination controls**: For 100 records, a single fetch is fast and avoids the complexity of next/prev buttons, page state, and partial-load tag options. The `recipeKeys.list()` factory uses `page` (not `cursor`) as the filter field to match.

### 7. Tag filter options — derived from the loaded recipe list

The tag multi-select filter needs a list of options. We derive them client-side by collecting distinct tags from the current `useQuery` response rather than adding a separate `/api/recipes/tags` endpoint.

**Why**: Avoids an extra HTTP call and an extra API route. For 100 records the full tag vocabulary is always present in the first load. A dedicated endpoint would only be necessary for large datasets with server-side pagination where the visible page covers only a subset of tags.

**Trade-off**: When search is active the option list shrinks to tags visible in the filtered result set. Acceptable for this scope.

### 8. Search debounce — `useDeferredValue` instead of `setTimeout`

The search input in `src/app/recipes/page.tsx` wraps the `q` state value in React's `useDeferredValue`. The text field updates on every keystroke, but the deferred value — which drives the `useQuery` key and fetch — only updates when React has idle capacity.

**Why over `setTimeout`**: No manual timer management or cleanup needed; integrates with React's concurrent scheduler; no extra state variable. Behaviour is equivalent to a 300 ms debounce under normal typing speed.

**Alternative**: `useState` + `useEffect` with `setTimeout`/`clearTimeout`. More code, same effect, higher risk of stale-closure bugs.

### 9. ReDoS mitigation — escape user input before `$regex`

The `q` query param is passed directly into a MongoDB `$regex`. Without escaping, a crafted pattern like `((a+)+)` can cause catastrophic backtracking. Before constructing the regex, all special regex characters in `q` are escaped (`q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`). This makes the value a literal string match rather than a pattern.

## Risks / Trade-offs

- **`$regex` search is O(n)** → For 100 records this is negligible. For large datasets a proper text index would be needed. Acceptable for this scope.
- **`$regex` on raw input is a ReDoS risk** → Mitigated by escaping the `q` value before building the regex (see Decision 9).
- **Tag filter options shrink when search is active** → Derived from current response, not all recipes. Acceptable for this scope (see Decision 7).
- **`limit=100` is a hard cap** → If the dataset grows beyond 100 recipes, the list will silently truncate. Pagination controls would be needed at that point (see Decision 6).
- **`useDeferredValue` debounce is scheduler-dependent** → Under sustained load React may batch deferred updates differently. Negligible for a local dev tool. (see Decision 8).
- **No optimistic UI for delete/edit** → Mutations refetch on settle. Simpler, slightly slower perceived UX. Acceptable given the embedded DB latency is near zero.
- **Title uniqueness check is server-only** → The client form cannot immediately show "title taken" without a round-trip. A debounced check endpoint could be added but is out of scope.
- **In-memory DB resets on server restart** → Expected behaviour for the scaffold; not a design flaw.
