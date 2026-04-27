/**
 * Integration tests for /api/recipes route handlers.
 * Uses the in-memory MongoDB set up in src/test/setup.ts.
 */
import { describe, test, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { RecipeModel } from '@/lib/recipe-model';

// Mock connectDB so handlers use the mongoose connection already open in setup.ts
vi.mock('@/lib/db', () => ({
  connectDB: () => Promise.resolve(mongoose),
}));

// Import after mocking
const { GET: getList, POST } = await import('@/app/api/recipes/route');
const { GET: getOne, PUT, DELETE } = await import('@/app/api/recipes/[id]/route');

const validRecipePayload = {
  title: 'Integration Test Pasta',
  description: 'A pasta dish for integration tests.',
  servings: 2,
  prepMin: 10,
  cookMin: 20,
  difficulty: 'easy' as const,
  tags: ['quick'],
  ingredients: [
    { name: 'Spaghetti', qty: 200, unit: 'g' },
    { name: 'Tomato sauce', qty: 300, unit: 'ml' },
  ],
  steps: ['Boil salted water.', 'Cook pasta al dente.', 'Add sauce and serve.'],
};

function makeRequest(url: string, options: RequestInit = {}): NextRequest {
  return new NextRequest(new URL(url, 'http://localhost'), options);
}

describe('GET /api/recipes', () => {
  test('returns 200 with an empty array when no recipes exist', async () => {
    const req = makeRequest('http://localhost/api/recipes');
    const res = await getList(req);
    expect(res.status).toBe(200);
    const body = await res.json() as unknown[];
    expect(Array.isArray(body)).toBe(true);
    expect(body).toHaveLength(0);
  });

  test('returns seeded recipes', async () => {
    await RecipeModel.create(validRecipePayload);
    const req = makeRequest('http://localhost/api/recipes');
    const res = await getList(req);
    expect(res.status).toBe(200);
    const body = await res.json() as unknown[];
    expect(body.length).toBeGreaterThanOrEqual(1);
  });

  test('filters by keyword q', async () => {
    await RecipeModel.create({ ...validRecipePayload, title: 'Unique Keyword XYZ' });
    const req = makeRequest('http://localhost/api/recipes?q=UniqueKeywordXYZ_nomatch');
    const res = await getList(req);
    expect(res.status).toBe(200);
    const body = await res.json() as unknown[];
    expect(body).toHaveLength(0);
  });
});

describe('POST /api/recipes', () => {
  test('creates a recipe and returns 201', async () => {
    const req = makeRequest('http://localhost/api/recipes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validRecipePayload),
    });
    const res = await POST(req);
    expect(res.status).toBe(201);
    const body = await res.json() as { title: string; _id: string };
    expect(body.title).toBe(validRecipePayload.title);
    expect(body._id).toBeDefined();
  });

  test('returns 400 for duplicate title (case-insensitive)', async () => {
    await RecipeModel.create(validRecipePayload);
    const req = makeRequest('http://localhost/api/recipes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validRecipePayload, title: validRecipePayload.title.toUpperCase() }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  test('returns 400 for validation errors (zero total time)', async () => {
    const req = makeRequest('http://localhost/api/recipes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validRecipePayload, title: 'Zero Time Recipe', prepMin: 0, cookMin: 0 }),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe('GET /api/recipes/[id]', () => {
  test('returns the recipe for a valid id', async () => {
    const created = await RecipeModel.create(validRecipePayload);
    const id = String(created._id);
    const req = makeRequest(`http://localhost/api/recipes/${id}`);
    const res = await getOne(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(200);
    const body = await res.json() as { title: string };
    expect(body.title).toBe(validRecipePayload.title);
  });

  test('returns 404 for unknown id', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const req = makeRequest(`http://localhost/api/recipes/${id}`);
    const res = await getOne(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(404);
  });

  test('returns 400 for malformed id', async () => {
    const req = makeRequest('http://localhost/api/recipes/not-an-id');
    const res = await getOne(req, { params: Promise.resolve({ id: 'not-an-id' }) });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/recipes/[id]', () => {
  test('updates a recipe and returns 200', async () => {
    const created = await RecipeModel.create(validRecipePayload);
    const id = String(created._id);
    const updated = { ...validRecipePayload, title: 'Updated Integration Pasta' };
    const req = makeRequest(`http://localhost/api/recipes/${id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(updated),
    });
    const res = await PUT(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(200);
    const body = await res.json() as { title: string };
    expect(body.title).toBe('Updated Integration Pasta');
  });

  test('returns 404 for unknown id', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const req = makeRequest(`http://localhost/api/recipes/${id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validRecipePayload),
    });
    const res = await PUT(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(404);
  });

  test('returns 400 for malformed id', async () => {
    const req = makeRequest('http://localhost/api/recipes/not-an-id', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validRecipePayload),
    });
    const res = await PUT(req, { params: Promise.resolve({ id: 'not-an-id' }) });
    expect(res.status).toBe(400);
  });

  test('returns 400 for validation error (zero total time)', async () => {
    const created = await RecipeModel.create(validRecipePayload);
    const id = String(created._id);
    const req = makeRequest(`http://localhost/api/recipes/${id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...validRecipePayload, title: 'Updated Zero Time', prepMin: 0, cookMin: 0 }),
    });
    const res = await PUT(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(400);
  });
});

describe('DELETE /api/recipes/[id]', () => {
  test('deletes a recipe and returns 200', async () => {
    const created = await RecipeModel.create(validRecipePayload);
    const id = String(created._id);
    const req = makeRequest(`http://localhost/api/recipes/${id}`, { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(200);
    const found = await RecipeModel.findById(id).lean();
    expect(found).toBeNull();
  });

  test('returns 404 for unknown id', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const req = makeRequest(`http://localhost/api/recipes/${id}`, { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id }) });
    expect(res.status).toBe(404);
  });

  test('returns 400 for malformed id', async () => {
    const req = makeRequest('http://localhost/api/recipes/not-an-id', { method: 'DELETE' });
    const res = await DELETE(req, { params: Promise.resolve({ id: 'not-an-id' }) });
    expect(res.status).toBe(400);
  });
});
