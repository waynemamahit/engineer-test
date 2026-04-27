## ADDED Requirements

### Requirement: Display recipe list
The system SHALL display a scrollable or paginated list of recipes, showing title, difficulty, tags, and total time (prepMin + cookMin) for each entry.

#### Scenario: List renders on page load
- **WHEN** the user navigates to `/recipes`
- **THEN** the page SHALL display a list of recipes each showing title, difficulty, tags, and total time

#### Scenario: Loading state shown
- **WHEN** the list data is being fetched
- **THEN** the page SHALL display a loading indicator

#### Scenario: Empty state shown
- **WHEN** no recipes match the current search/filter criteria
- **THEN** the page SHALL display an empty-state message

---

### Requirement: Search recipes by keyword
The system SHALL allow users to search recipes by keyword across recipe content (title, description, and tags).

#### Scenario: Keyword search returns matching recipes
- **WHEN** the user types a keyword into the search field
- **THEN** the list SHALL update to show only recipes whose title, description, or tags contain the keyword (case-insensitive)

#### Scenario: Clearing search restores full list
- **WHEN** the user clears the search field
- **THEN** the list SHALL revert to showing all recipes (subject to active filters)

---

### Requirement: Filter by tags (multi-select)
The system SHALL allow users to filter the recipe list by one or more tags simultaneously. Available tag options SHALL be derived from the distinct tags present in the currently loaded recipe response.

#### Scenario: Single tag filter applied
- **WHEN** the user selects one tag from the tag filter
- **THEN** the list SHALL show only recipes that include that tag

#### Scenario: Multiple tag filters applied
- **WHEN** the user selects multiple tags
- **THEN** the list SHALL show only recipes that include ALL selected tags

#### Scenario: Tag filter cleared
- **WHEN** the user deselects all tags
- **THEN** the full list (subject to search and difficulty filters) SHALL be shown

---

### Requirement: Filter by difficulty
The system SHALL allow users to filter the recipe list by difficulty level (easy, medium, hard).

#### Scenario: Difficulty filter applied
- **WHEN** the user selects a difficulty value
- **THEN** the list SHALL show only recipes matching that difficulty

#### Scenario: Difficulty filter cleared
- **WHEN** the user clears the difficulty filter
- **THEN** the full list (subject to search and tag filters) SHALL be shown

---

### Requirement: Navigate to recipe detail
The system SHALL allow users to navigate from a list item to the recipe detail page.

#### Scenario: Clicking a recipe opens detail
- **WHEN** the user clicks on a recipe in the list
- **THEN** the user SHALL be navigated to `/recipes/[id]` for that recipe
