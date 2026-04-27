## 1. Schema & Validation

- [ ] 1.1 Add `RecipeInputSchema` to `src/lib/schemas/recipe.ts` — extend `RecipeSchema` with `.superRefine()` enforcing rules 2–5 (total time, ingredient count/dedup, tag format, step length/count) [client + server]
- [ ] 1.2 Export `RecipeInputSchema` and its inferred type `TRecipeInput` from `src/lib/schemas/recipe.ts`; keep existing `TCreateRecipeInput` (shape-only, used by example route) — do NOT rename it to avoid breaking the scaffold

## 2. React Query Keys

- [ ] 2.1 Update `src/lib/recipe-keys.ts` — rename the existing `search` field to `q` and `cursor` field to `page` in `recipeKeys.list()` filter type so key shape matches API params exactly; `detail(id)` already exists and needs no changes

## 3. API — Collection Routes (`/api/recipes`)

- [ ] 3.1 Create `src/app/api/recipes/route.ts` — `GET` handler: connect DB, parse `q`, `tags`, `difficulty`, `page`, `limit` from query params; **escape `q` before passing to `$regex`** (replace all special regex chars with `\$&`) to prevent ReDoS; build case-insensitive `$regex` query across title/description/tags; apply tag and difficulty equality filters; return paginated results [recipe-api: list, security: ReDoS]
- [ ] 3.2 `POST` handler in same file: parse body, validate with `RecipeInputSchema`, check title uniqueness (case-insensitive, trimmed) against DB, create with `RecipeModel.create`, return 201 [recipe-api: create, rules 1–5]

## 4. API — Item Routes (`/api/recipes/[id]`)

- [ ] 4.1 Create `src/app/api/recipes/[id]/route.ts` — `GET` handler: find by `_id`; catch Mongoose `CastError` (invalid ObjectId format) and return 400; return 404 if record not found [recipe-api: get]
- [ ] 4.2 `PUT` handler in same file: catch `CastError` for invalid `_id` → 400; parse body, validate with `RecipeInputSchema`; check title uniqueness excluding current id; update with `findByIdAndUpdate`; return 200 or 404 [recipe-api: update, rules 1–5]
- [ ] 4.3 `DELETE` handler in same file: catch `CastError` for invalid `_id` → 400; delete by `_id`; return 200 or 404 [recipe-api: delete]

## 5. Recipe List Page

- [ ] 5.1 Create `src/app/recipes/page.tsx` (`'use client'`) — fetch recipes with `useQuery` using `recipeKeys.list(filters)`, display list of cards showing title, difficulty, tags, total time [recipe-list]
- [ ] 5.2 Add search input (controlled `useState`) — debounce or on-change updates query param `q` passed to `useQuery` [recipe-list: keyword search]
- [ ] 5.3 Add difficulty select filter — updates `difficulty` query param [recipe-list: difficulty filter]
- [ ] 5.4 Add tags multi-select filter — derive available options by collecting distinct tags from the currently loaded recipe response (no extra API call); updates `tags` query param passed to `useQuery` [recipe-list: tag filter]
- [ ] 5.5 Handle loading state (MUI `CircularProgress`) and empty state message [recipe-list]
- [ ] 5.6 Make each list item a link/button navigating to `/recipes/[id]` [recipe-list: navigate to detail]
- [ ] 5.7 Update `src/app/page.tsx` — replace the example-only links with a prominent link/button to `/recipes` so the app has an entry point

## 6. Recipe Detail Page

- [ ] 6.1 Create `src/app/recipes/[id]/page.tsx` (`'use client'`) — fetch single recipe with `useQuery`, display all fields: title, description, servings, prepMin, cookMin, difficulty, tags, ingredients table, steps list [recipe-detail]
- [ ] 6.2 Add Edit button linking to `/recipes/[id]/edit` [recipe-detail: navigate to edit]
- [ ] 6.3 Add Delete button that opens a confirmation `Dialog` — on confirm fires delete mutation, on success redirects to `/recipes` [recipe-detail: delete, recipe-delete]

## 7. Recipe Create Page

- [ ] 7.1 Create `src/app/recipes/new/page.tsx` (`'use client'`) — form with all schema fields, plain `useState` for form state [recipe-create]
- [ ] 7.2 Dynamic ingredients section — `useState` array, "Add ingredient" / remove buttons [recipe-create: dynamic ingredients]
- [ ] 7.3 Dynamic steps section — `useState` array, "Add step" / remove buttons [recipe-create: dynamic steps]
- [ ] 7.4 Client-side validation using `RecipeInputSchema.safeParse` on submit — display field errors inline [rules 2–5, client]
- [ ] 7.5 Submit mutation (`useMutation` POST `/api/recipes`) — on success redirect to detail; on error display server message [recipe-create]
- [ ] 7.6 Add "New Recipe" link/button to the list page navigating to `/recipes/new`

## 8. Recipe Edit Page

- [ ] 8.1 Create `src/app/recipes/[id]/edit/page.tsx` (`'use client'`) — fetch recipe, pre-populate all form fields with existing values [recipe-edit]
- [ ] 8.2 Reuse or mirror the dynamic ingredient/step management from the create form [recipe-edit: dynamic fields]
- [ ] 8.3 Client-side validation using `RecipeInputSchema.safeParse` on submit [rules 2–5, client]
- [ ] 8.4 Submit mutation (`useMutation` PUT `/api/recipes/[id]`) — on success redirect to detail; on error display server message [recipe-edit]

## 9. Tests

- [ ] 9.1 Add Zod validation unit tests to `src/lib/schemas/recipe.test.ts` — cover all five business rules (valid + invalid cases for each) [recipe-validation]
- [ ] 9.2 Add at least one integration test (e.g., API route test or React Testing Library test for the list/create page) using the in-memory Mongo setup from `src/test/setup.ts`

## 10. Wrap-up

- [ ] 10.1 Complete `REFLECTION.md` — document AI tool usage, any packages added, and any deviations from tsconfig/eslint/next.config.ts (required for submission)
