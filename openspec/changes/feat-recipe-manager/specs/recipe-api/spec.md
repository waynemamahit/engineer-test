## ADDED Requirements

### Requirement: List recipes with filtering
The API SHALL accept `GET /api/recipes` and return a list of recipes, supporting optional query parameters: `q` (keyword search), `tags` (comma-separated), `difficulty`, `page`, and `limit`.

#### Scenario: List all recipes
- **WHEN** `GET /api/recipes` is called with no query params
- **THEN** the response SHALL return a JSON array of recipe documents with HTTP 200

#### Scenario: Keyword search filters results
- **WHEN** `GET /api/recipes?q=chicken` is called
- **THEN** the response SHALL include only recipes where title, description, or tags contain "chicken" (case-insensitive)

#### Scenario: Tag filter applied
- **WHEN** `GET /api/recipes?tags=vegan,quick` is called
- **THEN** the response SHALL include only recipes that have ALL specified tags

#### Scenario: Difficulty filter applied
- **WHEN** `GET /api/recipes?difficulty=easy` is called
- **THEN** the response SHALL include only recipes with difficulty "easy"

---

### Requirement: Create a recipe
The API SHALL accept `POST /api/recipes` with a valid recipe body and persist a new recipe.

#### Scenario: Valid recipe creation returns 201
- **WHEN** `POST /api/recipes` is called with a valid recipe body
- **THEN** the response SHALL return the created recipe document with HTTP 201

#### Scenario: Invalid body returns 400
- **WHEN** `POST /api/recipes` is called with a body that fails business-rule validation
- **THEN** the response SHALL return HTTP 400 with an error message

---

### Requirement: Get a single recipe
The API SHALL accept `GET /api/recipes/[id]` and return the full recipe document.

#### Scenario: Existing recipe returned
- **WHEN** `GET /api/recipes/[id]` is called with a valid existing ID
- **THEN** the response SHALL return the full recipe document with HTTP 200

#### Scenario: Non-existent recipe returns 404
- **WHEN** `GET /api/recipes/[id]` is called with an ID that does not exist
- **THEN** the response SHALL return HTTP 404

#### Scenario: Malformed ID returns 400
- **WHEN** `GET /api/recipes/[id]` is called with a value that is not a valid ObjectId format
- **THEN** the response SHALL return HTTP 400

---

### Requirement: Update a recipe
The API SHALL accept `PUT /api/recipes/[id]` with a valid recipe body and persist the update.

#### Scenario: Valid update returns updated document
- **WHEN** `PUT /api/recipes/[id]` is called with a valid body
- **THEN** the response SHALL return the updated recipe document with HTTP 200

#### Scenario: Business-rule violation returns 400
- **WHEN** `PUT /api/recipes/[id]` is called with data that violates business rules
- **THEN** the response SHALL return HTTP 400 with an error message

#### Scenario: Non-existent recipe returns 404
- **WHEN** `PUT /api/recipes/[id]` is called for an ID that does not exist
- **THEN** the response SHALL return HTTP 404

#### Scenario: Malformed ID returns 400
- **WHEN** `PUT /api/recipes/[id]` is called with a value that is not a valid ObjectId format
- **THEN** the response SHALL return HTTP 400

---

### Requirement: Delete a recipe
The API SHALL accept `DELETE /api/recipes/[id]` and permanently remove the recipe.

#### Scenario: Successful deletion returns 200
- **WHEN** `DELETE /api/recipes/[id]` is called with a valid existing ID
- **THEN** the recipe SHALL be removed and the response SHALL return HTTP 200

#### Scenario: Non-existent recipe returns 404
- **WHEN** `DELETE /api/recipes/[id]` is called with an ID that does not exist
- **THEN** the response SHALL return HTTP 404

#### Scenario: Malformed ID returns 400
- **WHEN** `DELETE /api/recipes/[id]` is called with a value that is not a valid ObjectId format
- **THEN** the response SHALL return HTTP 400
