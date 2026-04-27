'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import NextLink from 'next/link';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FormHelperText from '@mui/material/FormHelperText';
import IconButton from '@mui/material/IconButton';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import { RecipeInputSchema, type TRecipeInput, type TRecipeDocument } from '@/lib/schemas/recipe';
import { recipeKeys } from '@/lib/recipe-keys';

type IngredientRow = { name: string; qty: string; unit: string };

async function fetchRecipe(id: string): Promise<TRecipeDocument> {
  const res = await fetch(`/api/recipes/${id}`);
  if (res.status === 404) throw new Error('Recipe not found');
  if (!res.ok) throw new Error('Failed to fetch recipe');
  return res.json() as Promise<TRecipeDocument>;
}

async function updateRecipe(id: string, data: TRecipeInput): Promise<TRecipeDocument> {
  const res = await fetch(`/api/recipes/${id}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = await res.json() as { error: unknown };
    const msg = typeof body.error === 'string' ? body.error : JSON.stringify(body.error);
    throw new Error(msg);
  }
  return res.json() as Promise<TRecipeDocument>;
}

// Split into loader + form so state can be initialised directly from props
// without needing useEffect — avoids the react-hooks/set-state-in-effect lint rule.
export default function EditRecipePage() {
  const { id } = useParams<{ id: string }>();

  const { data: recipe, isLoading, error: fetchError } = useQuery({
    queryKey: recipeKeys.detail(id),
    queryFn: () => fetchRecipe(id),
  });

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (fetchError || !recipe) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Alert severity="error">
          {fetchError instanceof Error ? fetchError.message : 'Recipe not found'}
        </Alert>
        <Button component={NextLink} href="/recipes" sx={{ mt: 2 }}>
          ← Back to Recipes
        </Button>
      </Container>
    );
  }

  return <EditRecipeForm id={id} recipe={recipe} />;
}

function EditRecipeForm({ id, recipe }: { id: string; recipe: TRecipeDocument }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Initialise directly from props — no useEffect needed
  const [title, setTitle] = useState(recipe.title);
  const [description, setDescription] = useState(recipe.description);
  const [servings, setServings] = useState(String(recipe.servings));
  const [prepMin, setPrepMin] = useState(String(recipe.prepMin));
  const [cookMin, setCookMin] = useState(String(recipe.cookMin));
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>(recipe.difficulty);
  const [tagsInput, setTagsInput] = useState(recipe.tags.join(', '));
  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    recipe.ingredients.map((ing) => ({ name: ing.name, qty: String(ing.qty), unit: ing.unit }))
  );
  const [steps, setSteps] = useState<string[]>(recipe.steps.length > 0 ? recipe.steps : ['']);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');

  const mutation = useMutation({
    mutationFn: (data: TRecipeInput) => updateRecipe(id, data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: recipeKeys.detail(id) });
      await queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
      router.push(`/recipes/${id}`);
    },
    onError: (err) => {
      setServerError(err instanceof Error ? err.message : 'An error occurred');
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setServerError('');

    const tags = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);
    const parsedIngredients = ingredients.map((ing) => ({
      name: ing.name,
      qty: Number(ing.qty),
      unit: ing.unit,
    }));
    const parsedSteps = steps.filter((s) => s.trim().length > 0);

    const data = {
      title,
      description,
      servings: Number(servings),
      prepMin: Number(prepMin),
      cookMin: Number(cookMin),
      difficulty,
      tags,
      ingredients: parsedIngredients,
      steps: parsedSteps,
    };

    const result = RecipeInputSchema.safeParse(data);
    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.');
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    mutation.mutate(result.data);
  }

  function addIngredient() {
    setIngredients((prev) => [...prev, { name: '', qty: '', unit: '' }]);
  }

  function removeIngredient(idx: number) {
    setIngredients((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateIngredient(idx: number, field: keyof IngredientRow, value: string) {
    setIngredients((prev) => prev.map((ing, i) => i === idx ? { ...ing, [field]: value } : ing));
  }

  function addStep() {
    setSteps((prev) => [...prev, '']);
  }

  function removeStep(idx: number) {
    setSteps((prev) => prev.filter((_, i) => i !== idx));
  }

  function updateStep(idx: number, value: string) {
    setSteps((prev) => prev.map((s, i) => i === idx ? value : s));
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button component={NextLink} href={`/recipes/${id}`} size="small" sx={{ mb: 1 }}>
        ← Back to Recipe
      </Button>
      <Typography variant="h4" sx={{ mb: 3 }}>Edit Recipe</Typography>

      <Box component="form" onSubmit={handleSubmit}>
        <Stack spacing={3}>
          {serverError && <Alert severity="error">{serverError}</Alert>}

          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={!!fieldErrors['title']}
            helperText={fieldErrors['title']}
            required
          />

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            multiline
            rows={3}
            error={!!fieldErrors['description']}
            helperText={fieldErrors['description']}
            required
          />

          <Stack direction="row" spacing={2}>
            <TextField
              label="Servings"
              type="number"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              error={!!fieldErrors['servings']}
              helperText={fieldErrors['servings']}
              inputProps={{ min: 1 }}
              sx={{ flex: 1 }}
            />
            <TextField
              label="Prep (min)"
              type="number"
              value={prepMin}
              onChange={(e) => setPrepMin(e.target.value)}
              error={!!fieldErrors['prepMin']}
              helperText={fieldErrors['prepMin']}
              inputProps={{ min: 0 }}
              sx={{ flex: 1 }}
            />
            <TextField
              label="Cook (min)"
              type="number"
              value={cookMin}
              onChange={(e) => setCookMin(e.target.value)}
              error={!!fieldErrors['cookMin']}
              helperText={fieldErrors['cookMin']}
              inputProps={{ min: 0 }}
              sx={{ flex: 1 }}
            />
          </Stack>

          <FormControl error={!!fieldErrors['difficulty']}>
            <InputLabel>Difficulty</InputLabel>
            <Select
              value={difficulty}
              label="Difficulty"
              onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
            >
              <MenuItem value="easy">Easy</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="hard">Hard</MenuItem>
            </Select>
            {fieldErrors['difficulty'] && <FormHelperText>{fieldErrors['difficulty']}</FormHelperText>}
          </FormControl>

          <TextField
            label="Tags (comma-separated, e.g. quick, vegan)"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            error={!!fieldErrors['tags']}
            helperText={fieldErrors['tags'] ?? 'Max 5 tags, each 2–20 chars, a-z0-9- only'}
          />

          <Divider />

          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Ingredients</Typography>
            {fieldErrors['ingredients'] && (
              <Alert severity="error" sx={{ mb: 2 }}>{fieldErrors['ingredients']}</Alert>
            )}
            <Stack spacing={1}>
              {ingredients.map((ing, idx) => (
                <Stack key={idx} direction="row" spacing={1} alignItems="center">
                  <TextField
                    label="Name"
                    value={ing.name}
                    onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                    size="small"
                    sx={{ flex: 2 }}
                  />
                  <TextField
                    label="Qty"
                    type="number"
                    value={ing.qty}
                    onChange={(e) => updateIngredient(idx, 'qty', e.target.value)}
                    size="small"
                    sx={{ flex: 1 }}
                    inputProps={{ min: 0 }}
                  />
                  <TextField
                    label="Unit"
                    value={ing.unit}
                    onChange={(e) => updateIngredient(idx, 'unit', e.target.value)}
                    size="small"
                    sx={{ flex: 1 }}
                  />
                  <IconButton
                    aria-label="Remove ingredient"
                    onClick={() => removeIngredient(idx)}
                    disabled={ingredients.length === 1}
                    size="small"
                  >
                    ✕
                  </IconButton>
                </Stack>
              ))}
            </Stack>
            <Button onClick={addIngredient} size="small" sx={{ mt: 1 }}>
              + Add ingredient
            </Button>
          </Box>

          <Divider />

          <Box>
            <Typography variant="h6" sx={{ mb: 2 }}>Steps</Typography>
            <Stack spacing={1}>
              {steps.map((step, idx) => (
                <Stack key={idx} direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" sx={{ minWidth: 24, color: 'text.secondary' }}>
                    {idx + 1}.
                  </Typography>
                  <TextField
                    value={step}
                    onChange={(e) => updateStep(idx, e.target.value)}
                    size="small"
                    sx={{ flex: 1 }}
                    placeholder={`Step ${idx + 1}`}
                  />
                  <IconButton
                    aria-label="Remove step"
                    onClick={() => removeStep(idx)}
                    disabled={steps.length === 1}
                    size="small"
                  >
                    ✕
                  </IconButton>
                </Stack>
              ))}
            </Stack>
            <Button onClick={addStep} size="small" sx={{ mt: 1 }}>
              + Add step
            </Button>
          </Box>

          <Box>
            <Button
              type="submit"
              variant="contained"
              disabled={mutation.isPending}
              size="large"
            >
              {mutation.isPending ? 'Saving…' : 'Save Changes'}
            </Button>
          </Box>
        </Stack>
      </Box>
    </Container>
  );
}
