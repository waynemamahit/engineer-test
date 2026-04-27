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
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import Table from '@mui/material/Table';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { recipeKeys } from '@/lib/recipe-keys';
import type { TRecipeDocument } from '@/lib/schemas/recipe';

async function fetchRecipe(id: string): Promise<TRecipeDocument> {
  const res = await fetch(`/api/recipes/${id}`);
  if (res.status === 404) throw new Error('Recipe not found');
  if (!res.ok) throw new Error('Failed to fetch recipe');
  return res.json() as Promise<TRecipeDocument>;
}

async function deleteRecipe(id: string): Promise<void> {
  const res = await fetch(`/api/recipes/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete recipe');
}

export default function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: recipe, isLoading, error } = useQuery({
    queryKey: recipeKeys.detail(id),
    queryFn: () => fetchRecipe(id),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteRecipe(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
      router.push('/recipes');
    },
  });

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !recipe) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Alert severity="error">
          {error instanceof Error ? error.message : 'Recipe not found'}
        </Alert>
        <Button component={NextLink} href="/recipes" sx={{ mt: 2 }}>
          ← Back to Recipes
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 3 }}>
        <Box>
          <Button component={NextLink} href="/recipes" size="small" sx={{ mb: 1 }}>
            ← Back
          </Button>
          <Typography variant="h4">{recipe.title}</Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" component={NextLink} href={`/recipes/${id}/edit`}>
            Edit
          </Button>
          <Button variant="outlined" color="error" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </Stack>
      </Box>

      <Typography variant="body1" sx={{ mb: 3 }}>{recipe.description}</Typography>

      <Stack direction="row" spacing={3} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="caption" color="text.secondary">Difficulty</Typography>
          <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>{recipe.difficulty}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">Servings</Typography>
          <Typography variant="body1">{recipe.servings}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">Prep time</Typography>
          <Typography variant="body1">{recipe.prepMin} min</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">Cook time</Typography>
          <Typography variant="body1">{recipe.cookMin} min</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">Total time</Typography>
          <Typography variant="body1">{recipe.prepMin + recipe.cookMin} min</Typography>
        </Box>
      </Stack>

      {recipe.tags.length > 0 && (
        <Stack direction="row" spacing={0.5} sx={{ mb: 3, flexWrap: 'wrap' }}>
          {recipe.tags.map((tag) => (
            <Chip key={tag} label={tag} size="small" />
          ))}
        </Stack>
      )}

      <Divider sx={{ mb: 3 }} />

      <Typography variant="h6" sx={{ mb: 2 }}>Ingredients</Typography>
      <Table size="small" sx={{ mb: 3 }}>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Qty</TableCell>
            <TableCell>Unit</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {recipe.ingredients.map((ing, idx) => (
            <TableRow key={idx}>
              <TableCell>{ing.name}</TableCell>
              <TableCell>{ing.qty}</TableCell>
              <TableCell>{ing.unit}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Divider sx={{ mb: 3 }} />

      <Typography variant="h6" sx={{ mb: 2 }}>Steps</Typography>
      <Stack component="ol" spacing={1} sx={{ pl: 3 }}>
        {recipe.steps.map((step, idx) => (
          <Typography component="li" key={idx} variant="body1">
            {step}
          </Typography>
        ))}
      </Stack>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete Recipe?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete &quot;{recipe.title}&quot;? This action cannot be undone.
          </DialogContentText>
          {deleteMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteMutation.error instanceof Error ? deleteMutation.error.message : 'Delete failed'}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={deleteMutation.isPending}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
