## ADDED Requirements

### Requirement: Enforce unique title rule
The system SHALL reject any create or update request where the title (trimmed, case-insensitive) matches an existing recipe's title (excluding the recipe being updated).

#### Scenario: Duplicate title on create rejected
- **WHEN** a create request is submitted with a title that already exists (case-insensitive, trimmed)
- **THEN** the system SHALL return an error indicating the title is already in use

#### Scenario: Duplicate title on update rejected
- **WHEN** an update request is submitted with a title matching a different recipe (case-insensitive, trimmed)
- **THEN** the system SHALL return an error indicating the title is already in use

#### Scenario: Updating with the same title allowed
- **WHEN** an update request retains the recipe's own current title
- **THEN** the system SHALL accept the update

---

### Requirement: Enforce total time rule
The system SHALL reject any create or update where `prepMin + cookMin` is 0 or exceeds 1440.

#### Scenario: Zero total time rejected
- **WHEN** both prepMin and cookMin are 0
- **THEN** validation SHALL fail with a total-time error

#### Scenario: Total time over 1440 rejected
- **WHEN** prepMin + cookMin > 1440
- **THEN** validation SHALL fail with a total-time error

#### Scenario: Valid total time accepted
- **WHEN** prepMin + cookMin is between 1 and 1440 inclusive
- **THEN** validation SHALL pass for this rule

---

### Requirement: Enforce ingredient rules
The system SHALL require at least 1 ingredient, at most 50, with no duplicate names (case-insensitive).

#### Scenario: Zero ingredients rejected
- **WHEN** the ingredients array is empty
- **THEN** validation SHALL fail

#### Scenario: More than 50 ingredients rejected
- **WHEN** the ingredients array has more than 50 entries
- **THEN** validation SHALL fail

#### Scenario: Duplicate ingredient names rejected
- **WHEN** two or more ingredients share the same name (case-insensitive, trimmed)
- **THEN** validation SHALL fail with a duplicate-ingredient error

#### Scenario: Valid ingredients accepted
- **WHEN** 1–50 ingredients with unique names are provided
- **THEN** validation SHALL pass for this rule

---

### Requirement: Enforce tag rules
The system SHALL enforce a maximum of 5 tags, each between 2 and 20 characters and matching `^[a-z0-9-]+$`.

#### Scenario: More than 5 tags rejected
- **WHEN** the tags array has more than 5 entries
- **THEN** validation SHALL fail

#### Scenario: Tag with invalid characters rejected
- **WHEN** a tag contains uppercase letters, spaces, or characters outside `[a-z0-9-]`
- **THEN** validation SHALL fail

#### Scenario: Tag shorter than 2 or longer than 20 characters rejected
- **WHEN** a tag has fewer than 2 or more than 20 characters
- **THEN** validation SHALL fail

#### Scenario: Valid tags accepted
- **WHEN** 0–5 tags are provided and each matches `^[a-z0-9-]+$` with length 2–20
- **THEN** validation SHALL pass for this rule

---

### Requirement: Enforce step rules
The system SHALL require at least 1 step, each between 5 and 500 characters, with at most 30 steps.

#### Scenario: Zero steps rejected
- **WHEN** the steps array is empty
- **THEN** validation SHALL fail

#### Scenario: Step shorter than 5 characters rejected
- **WHEN** any step has fewer than 5 characters
- **THEN** validation SHALL fail

#### Scenario: Step longer than 500 characters rejected
- **WHEN** any step exceeds 500 characters
- **THEN** validation SHALL fail

#### Scenario: More than 30 steps rejected
- **WHEN** the steps array has more than 30 entries
- **THEN** validation SHALL fail

#### Scenario: Valid steps accepted
- **WHEN** 1–30 steps are provided and each is between 5 and 500 characters
- **THEN** validation SHALL pass for this rule
