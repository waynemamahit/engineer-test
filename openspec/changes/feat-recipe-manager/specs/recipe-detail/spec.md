## ADDED Requirements

### Requirement: Display all recipe fields
The system SHALL display all fields of a single recipe on its detail page: title, description, servings, prepMin, cookMin, difficulty, tags, ingredients (name, qty, unit per entry), and steps (ordered list).

#### Scenario: Detail page renders complete recipe
- **WHEN** the user navigates to `/recipes/[id]`
- **THEN** the page SHALL display all recipe fields with no missing data

#### Scenario: Loading state shown
- **WHEN** the recipe data is being fetched
- **THEN** the page SHALL display a loading indicator

#### Scenario: Not found state shown
- **WHEN** the requested recipe ID does not exist
- **THEN** the page SHALL display a not-found message

---

### Requirement: Navigate to edit from detail
The system SHALL provide a way to navigate to the edit form from the detail page.

#### Scenario: Edit link navigates to edit form
- **WHEN** the user clicks the edit action on the detail page
- **THEN** the user SHALL be navigated to `/recipes/[id]/edit`

---

### Requirement: Delete from detail page
The system SHALL allow the user to delete the current recipe from the detail page (see recipe-delete spec for confirmation requirements).

#### Scenario: Delete action available on detail page
- **WHEN** the user is on `/recipes/[id]`
- **THEN** a delete action SHALL be visible and accessible
