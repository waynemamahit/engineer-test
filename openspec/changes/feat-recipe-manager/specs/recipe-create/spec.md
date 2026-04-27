## ADDED Requirements

### Requirement: Create a new recipe
The system SHALL provide a form at `/recipes/new` that allows users to create a recipe with all schema fields: title, description, servings, prepMin, cookMin, difficulty, tags, ingredients (dynamic list), and steps (dynamic list).

#### Scenario: Successful recipe creation
- **WHEN** the user fills in all required fields correctly and submits
- **THEN** the recipe SHALL be saved and the user SHALL be redirected to the new recipe's detail page

#### Scenario: Client-side validation prevents submission
- **WHEN** the user submits the form with invalid data
- **THEN** the form SHALL display field-level error messages and SHALL NOT submit to the server

#### Scenario: Server error displayed on API rejection
- **WHEN** the server rejects the submission (e.g., duplicate title)
- **THEN** the form SHALL display the error message returned by the API

---

### Requirement: Dynamic ingredient management in create form
The system SHALL allow the user to add and remove ingredient entries (name, qty, unit) in the create form.

#### Scenario: Add ingredient entry
- **WHEN** the user clicks "Add ingredient"
- **THEN** a new blank ingredient row (name, qty, unit) SHALL appear

#### Scenario: Remove ingredient entry
- **WHEN** the user clicks remove on an ingredient row
- **THEN** that row SHALL be removed from the form

---

### Requirement: Dynamic step management in create form
The system SHALL allow the user to add and remove step entries in the create form.

#### Scenario: Add step entry
- **WHEN** the user clicks "Add step"
- **THEN** a new blank step text field SHALL appear

#### Scenario: Remove step entry
- **WHEN** the user clicks remove on a step
- **THEN** that step SHALL be removed from the form
