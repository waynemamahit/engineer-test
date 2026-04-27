## Why

The scaffold ships with an embedded MongoDB, a Zod/Mongoose recipe schema, and a React Query + MUI wiring, but no actual Recipe Manager UI or API. Users cannot browse, search, filter, create, edit, or delete recipes. This change implements the full feature as described in CANDIDATE.md.

## What Changes

- Add `GET /api/recipes` — paginated list with keyword search, tag filter, and difficulty filter
- Add `POST /api/recipes` — create a recipe, enforcing all business rules at the API boundary
- Add `GET /api/recipes/[id]` — fetch a single recipe by ID
- Add `PUT /api/recipes/[id]` — update a recipe, enforcing all business rules
- Add `DELETE /api/recipes/[id]` — delete a recipe by ID
- Add `src/app/recipes/page.tsx` — list page with search, tag multi-select, and difficulty filter
- Add `src/app/recipes/[id]/page.tsx` — detail page showing all recipe fields
- Add `src/app/recipes/new/page.tsx` — create form (all schema fields, client-side Zod validation)
- Add `src/app/recipes/[id]/edit/page.tsx` — edit form pre-populated with existing data
- Extend `src/lib/schemas/recipe.ts` — add business-rule Zod refinements (title uniqueness is server-only; the rest are pure Zod)
- Add `src/lib/recipe-keys.ts` entries for new query key shapes (if needed)
- Add Vitest tests for Zod validation logic and at least one integration test

## Capabilities

### New Capabilities

- `recipe-list`: Browse, search (full-text keyword across recipe content), and filter recipes by tags (multi-select) and difficulty. Displays title, difficulty, tags, and total time.
- `recipe-detail`: View all fields of a single recipe (title, description, servings, prepMin, cookMin, difficulty, tags, ingredients, steps).
- `recipe-create`: Form to create a new recipe covering all schema fields with client + server business-rule enforcement.
- `recipe-edit`: Form to edit an existing recipe, pre-populated, with the same validation as create.
- `recipe-delete`: Delete a recipe with a confirmation step.
- `recipe-api`: REST API routes (list, create, get, update, delete) with server-side business-rule validation.
- `recipe-validation`: Zod refinements encoding all five business rules, shared between client and server.

### Modified Capabilities

<!-- No existing specs to modify -->

## Impact

- **New files**: 5 API route files, 4 page files, expanded schema, new test files
- **Modified files**: `src/lib/schemas/recipe.ts` (add Zod refinements), `src/lib/recipe-keys.ts` (add key shapes)
- **Dependencies**: No new npm packages anticipated; existing mongoose text-index or `$regex` used for search
- **No breaking changes** to existing scaffold files; the example routes/pages are untouched
