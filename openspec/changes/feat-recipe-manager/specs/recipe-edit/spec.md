## ADDED Requirements

### Requirement: Edit an existing recipe
The system SHALL provide a form at `/recipes/[id]/edit` pre-populated with the recipe's current data, allowing the user to modify any field and save changes.

#### Scenario: Edit form pre-populated with existing data
- **WHEN** the user navigates to `/recipes/[id]/edit`
- **THEN** all form fields SHALL be pre-filled with the recipe's current values

#### Scenario: Successful recipe update
- **WHEN** the user modifies fields and submits the valid form
- **THEN** the recipe SHALL be updated and the user SHALL be redirected to the recipe's detail page

#### Scenario: Client-side validation prevents submission
- **WHEN** the user submits the edit form with invalid data
- **THEN** the form SHALL display field-level error messages and SHALL NOT submit to the server

#### Scenario: Server error displayed on API rejection
- **WHEN** the server rejects the update (e.g., duplicate title conflict with another recipe)
- **THEN** the form SHALL display the error message returned by the API

---

### Requirement: Dynamic ingredient management in edit form
The system SHALL allow adding and removing ingredient entries in the edit form, same as the create form.

#### Scenario: Add ingredient in edit form
- **WHEN** the user clicks "Add ingredient" on the edit form
- **THEN** a new blank ingredient row SHALL appear

#### Scenario: Remove ingredient in edit form
- **WHEN** the user removes an ingredient row
- **THEN** that row SHALL be removed from the form

---

### Requirement: Dynamic step management in edit form
The system SHALL allow adding and removing step entries in the edit form, same as the create form.

#### Scenario: Add step in edit form
- **WHEN** the user clicks "Add step" on the edit form
- **THEN** a new blank step text field SHALL appear

#### Scenario: Remove step in edit form
- **WHEN** the user removes a step
- **THEN** that step SHALL be removed from the form
