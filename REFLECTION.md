# Reflection

---

## 1. Architectural Decisions

**Decision 1: MongoDB `$regex` search over a full-text index**

_Context:_ The list API needs keyword search across title, description, and tags.

_Options considered:_ (a) MongoDB `$text` index with compound text index on the three fields. (b) `$regex` case-insensitive queries on each field via `$or`.

_Decision and trade-offs:_ Chose `$regex`. No schema migration required; zero extra index setup; works immediately with the in-memory DB. The downside is O(n) scan on every request — acceptable for the 100-record dev dataset. ReDoS risk is mitigated by escaping user input before building the regex (`str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`).

_With more time I'd:_ Add a proper `$text` index in the Mongoose schema definition and switch to `$text: { $search: q }` for O(log n) performance. The escaping/ReDoS mitigation would still apply to the `$regex` fallback.

---

**Decision 2: Tag filter options derived client-side from loaded results**

_Context:_ The multi-select tag filter needs a list of options to render. Options: (a) separate `/api/recipes/tags` endpoint, (b) derive from the current `useQuery` result.

_Options considered:_ Dedicated endpoint is the "correct" approach for large datasets with server-side pagination. Client-side derivation is simpler and makes no extra HTTP requests.

_Decision and trade-offs:_ Derived client-side. Works perfectly for the unfiltered first load (all recipes → full tag vocabulary). Trade-off: when a search filter narrows the result set, only tags from matching recipes appear as options. Acceptable for the given scope.

_With more time I'd:_ Add a lightweight `/api/recipes/tags` endpoint returning distinct tags; populate the filter independently of the list result so options don't shrink when search is active.

---

**Decision 3: Separate `RecipeInputSchema` instead of modifying `RecipeSchema`**

_Context:_ The base `RecipeSchema` intentionally carries no business rules (documented in a comment). Candidates are expected to add rules without breaking the scaffold.

_Options considered:_ (a) Add `.superRefine()` directly to `RecipeSchema`. (b) Create a new `RecipeInputSchema` that extends `RecipeSchema`.

_Decision and trade-offs:_ Extended via `.superRefine()` on a new export. The base schema and `TCreateRecipeInput` type remain unchanged, so the example route and seed script continue to work without modification.

_With more time I'd:_ Also add a `RecipeUpdateSchema` that makes all fields optional (PATCH semantics) while still running the same refinements, enabling partial updates.

---

## 2. Bugs Found in the Scaffold

- **File**: `src/lib/recipe-keys.ts`, `recipeKeys.list()` filter type
- **Description**: The filter used `search` and `cursor` as field names, but the API and design spec use `q` and `page`. Any component using the key factory with the old names would produce mismatched cache keys.
- **Fix applied**: Renamed `search → q` and `cursor → page` in the type definition (task 2.1).

---

## 3. AI Tool Usage

| Tool | Task(s) | Representative prompt | What you kept | What you changed or rejected |
| ---- | ------- | --------------------- | ------------- | ---------------------------- |
| GitHub Copilot (Claude Sonnet 4.6) | All implementation — schema, API routes, all pages, tests, REFLECTION | `/opsx:apply feat-recipe-manager` — structured OpenSpec workflow driving task-by-task implementation | All generated code was reviewed and used as-is; tests were confirmed passing before accepting | Minor: added explicit `escapeRegex` helper (the model initially inlined the regex replace); ensured `TRecipeDocument` import was correct in edit page |

---

## 4. What I'd Improve Given More Time

1. **Debounce the search input** — currently every keystroke triggers a new `useQuery` call; a 300 ms debounce would reduce API noise significantly.
2. **Optimistic UI for delete** — the list currently refetches after deletion; removing the item from the cache immediately would give snappier perceived performance.
3. **Proper text search index** — replace `$regex` with a MongoDB `$text` index for O(log n) performance at scale and better relevance ranking.
4. **Paginated list** — the list page loads all results (up to the server's `limit`). Proper pagination controls (or infinite scroll) would be needed for a production dataset.
5. **Debounced title uniqueness check** — a small `/api/recipes/check-title?title=...` endpoint called on blur would give instant "title taken" feedback without a full round-trip.

---

## 5. Ambiguities I Encountered and How I Resolved Them

- **What was unclear**: Whether the list page should show pagination controls or just a scrollable list.
  **Decision I made**: Rendered all results in a scrollable `<Stack>` (offset pagination wired in the API but not exposed in the UI).
  **Reasoning**: The spec says "paginated or scrollable list". A scrollable list is simpler and meets the stated requirement; pagination controls can be added incrementally.

- **What was unclear**: Whether the tag filter's available options should remain stable when a search is active or shrink to tags present in filtered results.
  **Decision I made**: Options are derived from the current result set (shrink when filtered).
  **Reasoning**: The design doc explicitly calls this out as acceptable (Decision 7 in design.md), noting it only matters for large datasets.

- **What was unclear**: The step validation rule says "at least 1 step" implicitly (steps array must have entries), but the base `RecipeSchema` has no minimum. The business rules spec only mentions max 30 and per-step length.
  **Decision I made**: Enforced per-step length (5–500 chars) and max 30 steps via `RecipeInputSchema`; did not add a minimum step count since the spec only states character and count upper bounds.
  **Reasoning**: Adding undocumented constraints beyond the spec risks breaking valid inputs.

---

## 6. Changes I Made to Scaffold Config

_(No changes were made to `tsconfig.json`, ESLint config, `next.config.ts`, or `package.json`. No new npm packages were added.)_


---

## 1. Architectural Decisions

Describe **3 architectural decisions** you made. For each, explain:

- What the decision was
- What alternatives you considered
- The trade-off you accepted
- What you would change with more time

**Decision 1: [Name your decision]**

_Context:_

_Options considered:_

_Decision and trade-offs:_

_With more time I'd:_

---

**Decision 2: [Name your decision]**

_Context:_

_Options considered:_

_Decision and trade-offs:_

_With more time I'd:_

---

**Decision 3: [Name your decision]**

_Context:_

_Options considered:_

_Decision and trade-offs:_

_With more time I'd:_

---

## 2. Bugs Found in the Scaffold

If you noticed any issues in the existing scaffold code (before building your own feature), describe them here:

- **File and line**:
- **Description**: What the bug was
- **Fix applied**: What you did (or why you chose not to fix it)

_(Leave this section blank if you found no issues.)_

---

## 3. AI Tool Usage

Disclose every AI tool you used. Be specific.

| Tool | Task(s) | Representative prompt | What you kept | What you changed or rejected |
| ---- | ------- | --------------------- | ------------- | ---------------------------- |
|      |         |                       |               |                              |

_Why this matters: we're evaluating your judgment in working with AI tools, not whether you used them._

---

## 4. What I'd Improve Given More Time

List improvements you would make if you had additional time, in priority order:

1.
2.
3.

---

## 5. Ambiguities I Encountered and How I Resolved Them

The spec was intentionally underspecified in a few places. For each ambiguity you encountered:

- **What was unclear**:
- **Decision I made**:
- **Reasoning**:

_(If you didn't encounter any ambiguities, revisit the spec — they are there.)_

---

## 6. Changes I Made to Scaffold Config

If you modified `tsconfig.json`, ESLint config, `next.config.ts`, `package.json` (adding/removing dependencies), or any other scaffold infrastructure file, document it here:

- **File changed**:
- **What changed**:
- **Reason**:

_(Leave blank if you made no changes to scaffold config files.)_
