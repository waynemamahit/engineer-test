import { describe, test, expect } from 'vitest';
import { RecipeSchema, IngredientSchema, RecipeInputSchema } from './recipe';
import { RecipeModel } from '../recipe-model';

const validRecipe = {
  title: 'Classic Spaghetti',
  description: 'A simple pasta dish with tomato sauce.',
  servings: 4,
  prepMin: 10,
  cookMin: 20,
  difficulty: 'easy' as const,
  tags: ['quick', 'comfort'],
  ingredients: [
    { name: 'Spaghetti', qty: 400, unit: 'g' },
    { name: 'Tomato sauce', qty: 500, unit: 'ml' },
  ],
  steps: [
    'Boil salted water.',
    'Cook pasta for 10 minutes.',
    'Heat the sauce and combine.',
  ],
};

describe('RecipeSchema', () => {
  test('accepts a valid recipe', () => {
    const result = RecipeSchema.safeParse(validRecipe);
    expect(result.success).toBe(true);
  });

  test('rejects a recipe with missing title field', () => {
    const { title: _title, ...noTitle } = validRecipe;
    const result = RecipeSchema.safeParse(noTitle);
    expect(result.success).toBe(false);
  });

  test('rejects an invalid difficulty value', () => {
    const result = RecipeSchema.safeParse({
      ...validRecipe,
      difficulty: 'extreme',
    });
    expect(result.success).toBe(false);
  });

  test('accepts zero prepMin (business rules are not enforced here)', () => {
    // Note: the candidate is responsible for adding the total-time > 0 rule
    const result = RecipeSchema.safeParse({ ...validRecipe, prepMin: 0, cookMin: 0 });
    expect(result.success).toBe(true);
  });

  test('accepts duplicate ingredient names (dedup is a business rule)', () => {
    // Note: the candidate is responsible for deduplication logic
    const result = RecipeSchema.safeParse({
      ...validRecipe,
      ingredients: [
        { name: 'Salt', qty: 5, unit: 'g' },
        { name: 'salt', qty: 3, unit: 'g' }, // duplicate — accepted at schema level
      ],
    });
    expect(result.success).toBe(true);
  });
});

describe('RecipeModel', () => {
  test('can create and retrieve a recipe document', async () => {
    const created = await RecipeModel.create(validRecipe);
    expect(created._id).toBeDefined();
    expect(created.title).toBe('Classic Spaghetti');

    const found = await RecipeModel.findById(created._id).lean();
    expect(found).not.toBeNull();
    expect(found?.title).toBe('Classic Spaghetti');
  });
});

// ---------------------------------------------------------------------------
// RecipeInputSchema — business-rule tests
// ---------------------------------------------------------------------------

const validInput = {
  ...validRecipe,
  // Override to satisfy all rules
  prepMin: 10,
  cookMin: 20,
  tags: ['quick'],
  steps: ['Boil salted water.', 'Cook pasta for 10 minutes.', 'Heat the sauce and combine.'],
};

describe('RecipeInputSchema — Rule 2: total time', () => {
  test('accepts valid total time (1–1440)', () => {
    expect(RecipeInputSchema.safeParse(validInput).success).toBe(true);
  });

  test('rejects zero total time (prepMin=0, cookMin=0)', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, prepMin: 0, cookMin: 0 });
    expect(result.success).toBe(false);
  });

  test('rejects total time > 1440', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, prepMin: 800, cookMin: 700 });
    expect(result.success).toBe(false);
  });

  test('accepts boundary total time of 1440', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, prepMin: 720, cookMin: 720 });
    expect(result.success).toBe(true);
  });
});

describe('RecipeInputSchema — Rule 3: ingredients', () => {
  test('rejects empty ingredients array', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, ingredients: [] });
    expect(result.success).toBe(false);
  });

  test('rejects more than 50 ingredients', () => {
    const tooMany = Array.from({ length: 51 }, (_, i) => ({ name: `Ingredient ${i}`, qty: 1, unit: 'g' }));
    const result = RecipeInputSchema.safeParse({ ...validInput, ingredients: tooMany });
    expect(result.success).toBe(false);
  });

  test('rejects duplicate ingredient names (case-insensitive)', () => {
    const result = RecipeInputSchema.safeParse({
      ...validInput,
      ingredients: [
        { name: 'Salt', qty: 5, unit: 'g' },
        { name: 'salt', qty: 3, unit: 'g' },
      ],
    });
    expect(result.success).toBe(false);
  });

  test('accepts 50 ingredients with unique names', () => {
    const fifty = Array.from({ length: 50 }, (_, i) => ({ name: `Ingredient ${i}`, qty: 1, unit: 'g' }));
    const result = RecipeInputSchema.safeParse({ ...validInput, ingredients: fifty });
    expect(result.success).toBe(true);
  });
});

describe('RecipeInputSchema — Rule 4: tags', () => {
  test('rejects more than 5 tags', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, tags: ['a1', 'b2', 'c3', 'd4', 'e5', 'f6'] });
    expect(result.success).toBe(false);
  });

  test('rejects tag with uppercase letters', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, tags: ['Quick'] });
    expect(result.success).toBe(false);
  });

  test('rejects tag with spaces', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, tags: ['slow cook'] });
    expect(result.success).toBe(false);
  });

  test('rejects tag shorter than 2 characters', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, tags: ['a'] });
    expect(result.success).toBe(false);
  });

  test('rejects tag longer than 20 characters', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, tags: ['a'.repeat(21)] });
    expect(result.success).toBe(false);
  });

  test('accepts valid tags (0–5, matching ^[a-z0-9-]+$, length 2–20)', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, tags: ['quick', 'vegan', 'gluten-free'] });
    expect(result.success).toBe(true);
  });

  test('accepts empty tags array', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, tags: [] });
    expect(result.success).toBe(true);
  });
});

describe('RecipeInputSchema — Rule 5: steps', () => {
  test('rejects empty steps array', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, steps: [] });
    expect(result.success).toBe(false);
  });

  test('rejects step shorter than 5 characters', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, steps: ['Mix.'] });
    expect(result.success).toBe(false);
  });

  test('rejects step longer than 500 characters', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, steps: ['A'.repeat(501)] });
    expect(result.success).toBe(false);
  });

  test('rejects more than 30 steps', () => {
    const tooMany = Array.from({ length: 31 }, (_, i) => `Step ${i + 1}: do something useful.`);
    const result = RecipeInputSchema.safeParse({ ...validInput, steps: tooMany });
    expect(result.success).toBe(false);
  });

  test('accepts valid steps (1–30, each 5–500 chars)', () => {
    const result = RecipeInputSchema.safeParse({ ...validInput, steps: ['Boil water for at least 5 minutes.'] });
    expect(result.success).toBe(true);
  });
});
