## ADDED Requirements

### Requirement: Delete a recipe with confirmation
The system SHALL allow users to delete a recipe only after an explicit confirmation step.

#### Scenario: Delete initiates confirmation dialog
- **WHEN** the user clicks the delete action on the detail page
- **THEN** a confirmation dialog SHALL appear asking the user to confirm deletion

#### Scenario: Confirming deletion removes the recipe
- **WHEN** the user confirms the deletion in the dialog
- **THEN** the recipe SHALL be deleted and the user SHALL be redirected to `/recipes`

#### Scenario: Cancelling deletion leaves recipe intact
- **WHEN** the user dismisses or cancels the confirmation dialog
- **THEN** the recipe SHALL NOT be deleted and the user SHALL remain on the detail page

#### Scenario: Deleted recipe is no longer in the list
- **WHEN** the user is redirected to `/recipes` after deletion
- **THEN** the deleted recipe SHALL NOT appear in the list
