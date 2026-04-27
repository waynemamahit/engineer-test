import { type NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { RecipeInputSchema } from '@/lib/schemas/recipe';
import { RecipeModel } from '@/lib/recipe-model';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isCastError(err: unknown): boolean {
  return err instanceof mongoose.Error.CastError;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const recipe = await RecipeModel.findById(id).lean();
    if (!recipe) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }
    return NextResponse.json(recipe);
  } catch (err) {
    if (isCastError(err)) {
      return NextResponse.json({ error: 'Invalid recipe ID format' }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const body: unknown = await request.json();

    const parsed = RecipeInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    // Rule 1: unique title (case-insensitive, trimmed) — exclude current id
    const titleRegex = new RegExp(`^${escapeRegex(data.title.trim())}$`, 'i');
    const existing = await RecipeModel.findOne({
      title: titleRegex,
      _id: { $ne: id },
    }).lean();
    if (existing) {
      return NextResponse.json({ error: 'A recipe with this title already exists' }, { status: 400 });
    }

    const updated = await RecipeModel.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
    if (!updated) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (err) {
    if (isCastError(err)) {
      return NextResponse.json({ error: 'Invalid recipe ID format' }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const deleted = await RecipeModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Recipe not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Recipe deleted successfully' });
  } catch (err) {
    if (isCastError(err)) {
      return NextResponse.json({ error: 'Invalid recipe ID format' }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
