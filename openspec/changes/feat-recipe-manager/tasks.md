## 1. Schema & Validation

- [x] 1.1 Add `RecipeInputSchema` to `src/lib/schemas/recipe.ts` — extend `RecipeSchema` with `.superRefine()` enforcing rules 2–5 (total time, ingredient count/dedup, tag format, step length/count) [client + server]
- [x] 1.2 Export `RecipeInputSchema` and its inferred type `TRecipeInput` from `src/lib/schemas/recipe.ts`; keep existing `TCreateRecipeInput` (shape-only, used by example route) — do NOT rename it to avoid breaking the scaffold

## 2. React Query Keys

- [x] 2.1 Update `src/lib/recipe-keys.ts` — rename the existing `search` field to `q` and `cursor` field to `page` in `recipeKeys.list()` filter type so key shape matches API params exactly; `detail(id)` already exists and needs no changes

## 3. API — Collection Routes (`/api/recipes`)

- [x] 3.1 Create `src/app/api/recipes/route.ts` — `GET` handler: connect DB, parse `q`, `tags`, `difficulty`, `page`, `limit` from query params; **escape `q` before passing to `$regex`** (replace all special regex chars with `\$&`) to prevent ReDoS; build case-insensitive `$regex` query across title/description/tags; apply tag and difficulty equality filters; return paginated results [recipe-api: list, security: ReDoS]
- [x] 3.2 `POST` handler in same file: parse body, validate with `RecipeInputSchema`, check title uniqueness (case-insensitive, trimmed) against DB, create with `RecipeModel.create`, return 201 [recipe-api: create, rules 1–5]

## 4. API — Item Routes (`/api/recipes/[id]`)

- [x] 4.1 Create `src/app/api/recipes/[id]/route.ts` — `GET` handler: find by `_id`; catch Mongoose `CastError` (invalid ObjectId format) and return 400; return 404 if record not found [recipe-api: get]
- [x] 4.2 `PUT` handler in same file: catch `CastError` for invalid `_id` → 400; parse body, validate with `RecipeInputSchema`; check title uniqueness excluding current id; update with `findByIdAndUpdate`; return 200 or 404 [recipe-api: update, rules 1–5]
- [x] 4.3 `DELETE` handler in same file: catch `CastError` for invalid `_id` → 400; delete by `_id`; return 200 or 404 [recipe-api: delete]

## 5. Recipe List Page

- [x] 5.1 Create `src/app/recipes/page.tsx` (`'use client'`) — fetch recipes with `useQuery` using `recipeKeys.list(filters)`, display list of cards showing title, difficulty, tags, total time [recipe-list]
- [x] 5.2 Add search input (controlled `useState`) — debounce or on-change updates query param `q` passed to `useQuery` [recipe-list: keyword search]
- [x] 5.3 Add difficulty select filter — updates `difficulty` query param [recipe-list: difficulty filter]
- [x] 5.4 Add tags multi-select filter — derive available options by collecting distinct tags from the currently loaded recipe response (no extra API call); updates `tags` query param passed to `useQuery` [recipe-list: tag filter]
- [x] 5.5 Handle loading state (MUI `CircularProgress`) and empty state message [recipe-list]
- [x] 5.6 Make each list item a link/button navigating to `/recipes/[id]` [recipe-list: navigate to detail]
- [x] 5.7 Update `src/app/page.tsx` — replace the example-only links with a prominent link/button to `/recipes` so the app has an entry point

## 6. Recipe Detail Page

- [x] 6.1 Create `src/app/recipes/[id]/page.tsx` (`'use client'`) — fetch single recipe with `useQuery`, display all fields: title, description, servings, prepMin, cookMin, difficulty, tags, ingredients table, steps list [recipe-detail]
- [x] 6.2 Add Edit button linking to `/recipes/[id]/edit` [recipe-detail: navigate to edit]
- [x] 6.3 Add Delete button that opens a confirmation `Dialog` — on confirm fires delete mutation, on success redirects to `/recipes` [recipe-detail: delete, recipe-delete]

## 7. Recipe Create Page

- [x] 7.1 Create `src/app/recipes/new/page.tsx` (`'use client'`) — form with all schema fields, plain `useState` for form state [recipe-create]
- [x] 7.2 Dynamic ingredients section — `useState` array, "Add ingredient" / remove buttons [recipe-create: dynamic ingredients]
- [x] 7.3 Dynamic steps section — `useState` array, "Add step" / remove buttons [recipe-create: dynamic steps]
- [x] 7.4 Client-side validation using `RecipeInputSchema.safeParse` on submit — display field errors inline [rules 2–5, client]
- [x] 7.5 Submit mutation (`useMutation` POST `/api/recipes`) — on success redirect to detail; on error display server message [recipe-create]
- [x] 7.6 Add "New Recipe" link/button to the list page navigating to `/recipes/new`

## 8. Recipe Edit Page

- [x] 8.1 Create `src/app/recipes/[id]/edit/page.tsx` (`'use client'`) — fetch recipe, pre-populate all form fields with existing values [recipe-edit]
- [x] 8.2 Reuse or mirror the dynamic ingredient/step management from the create form [recipe-edit: dynamic fields]
- [x] 8.3 Client-side validation using `RecipeInputSchema.safeParse` on submit [rules 2–5, client]
- [x] 8.4 Submit mutation (`useMutation` PUT `/api/recipes/[id]`) — on success redirect to detail; on error display server message [recipe-edit]

## 9. Tests

- [x] 9.1 Add Zod validation unit tests to `src/lib/schemas/recipe.test.ts` — cover all five business rules (valid + invalid cases for each) [recipe-validation]
- [x] 9.2 Add at least one integration test (e.g., API route test or React Testing Library test for the list/create page) using the in-memory Mongo setup from `src/test/setup.ts`

## 10. Wrap-up

- [x] 10.1 Complete `REFLECTION.md` — document AI tool usage, any packages added, and any deviations from tsconfig/eslint/next.config.ts (required for submission)

## 11. Post-verification Improvements

- [x] 11.1 Fix list page recipe limit — pass `limit=100` in `fetchRecipes` in `src/app/recipes/page.tsx` so all 100 seed recipes are visible in the scrollable list (was silently capped at 20 by the API default) [recipe-list]
- [x] 11.2 Add missing `PUT /api/recipes/[id]` test coverage — add `returns 400 for malformed id` and `returns 400 for validation error (zero total time)` tests to `src/app/api/recipes/route.test.ts` matching the scenarios in recipe-api spec [recipe-api]
- [x] 11.3 Debounce search input — replace raw `q` state with `useDeferredValue(q)` in `src/app/recipes/page.tsx`; the text field updates immediately but `useQuery` only fires when React has idle capacity, eliminating per-keystroke API calls [recipe-list: keyword search]
- [x] 11.4 Enforce minimum 1 step in `RecipeInputSchema` — add `.min(1, 'At least 1 step is required')` to the `steps` array in `src/lib/schemas/recipe.ts`; add corresponding test `rejects empty steps array` to `src/lib/schemas/recipe.test.ts` [recipe-validation: rule 5]
