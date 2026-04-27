import { z } from 'zod';

// ---------------------------------------------------------------------------
// Zod schemas — define SHAPE only.
// Business rules (uniqueness, length limits, dedup logic, etc.) are NOT
// enforced here; they are part of the interview challenge for the candidate.
// ---------------------------------------------------------------------------

export const IngredientSchema = z.object({
  name: z.string(),
  qty: z.number(),
  unit: z.string(),
});

export type TIngredient = z.infer<typeof IngredientSchema>;

export const RecipeSchema = z.object({
  title: z.string(),
  description: z.string(),
  servings: z.number().int().positive(),
  prepMin: z.number().int().nonnegative(),
  cookMin: z.number().int().nonnegative(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.string()),
  ingredients: z.array(IngredientSchema),
  steps: z.array(z.string()),
});

export type TCreateRecipeInput = z.infer<typeof RecipeSchema>;

// ---------------------------------------------------------------------------
// RecipeInputSchema — extends RecipeSchema with business-rule enforcement
// (rules 2–5; rule 1 "unique title" is server-only and checked in API handlers)
// ---------------------------------------------------------------------------

export const RecipeInputSchema = RecipeSchema.extend({
  tags: z.array(
    z.string().regex(/^[a-z0-9-]+$/, 'Tag must match ^[a-z0-9-]+$').min(2).max(20)
  ).max(5, 'Maximum 5 tags allowed'),
  steps: z.array(z.string().min(5, 'Each step must be at least 5 characters').max(500, 'Each step must be at most 500 characters')).min(1, 'At least 1 step is required').max(30, 'Maximum 30 steps allowed'),
}).superRefine((data, ctx) => {
  // Rule 2: total time must be between 1 and 1440 inclusive
  const totalTime = data.prepMin + data.cookMin;
  if (totalTime === 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Total time (prepMin + cookMin) must be greater than 0', path: ['prepMin'] });
  } else if (totalTime > 1440) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Total time (prepMin + cookMin) must not exceed 1440 minutes', path: ['prepMin'] });
  }

  // Rule 3: ingredient count (1–50) and no duplicate names (case-insensitive)
  if (data.ingredients.length === 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'At least 1 ingredient is required', path: ['ingredients'] });
  } else if (data.ingredients.length > 50) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Maximum 50 ingredients allowed', path: ['ingredients'] });
  } else {
    const names = data.ingredients.map((i) => i.name.trim().toLowerCase());
    const seen = new Set<string>();
    for (const name of names) {
      if (seen.has(name)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Ingredient names must be unique (case-insensitive)', path: ['ingredients'] });
        break;
      }
      seen.add(name);
    }
  }

  // Rule 4: tag format — handled by z.string().regex() above; count handled by .max()
  // Rule 5: step rules — handled by z.string().min/max() above; count handled by .max()
});

export type TRecipeInput = z.infer<typeof RecipeInputSchema>;

export const RecipeDocumentSchema = RecipeSchema.extend({
  _id: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type TRecipeDocument = z.infer<typeof RecipeDocumentSchema>;
