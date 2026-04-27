import { type NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { RecipeInputSchema } from '@/lib/schemas/recipe';
import { RecipeModel } from '@/lib/recipe-model';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') ?? '';
    const tagsParam = searchParams.get('tags') ?? '';
    const difficulty = searchParams.get('difficulty') ?? '';
    const page = Math.max(1, Number(searchParams.get('page') ?? '1'));
    const limit = Math.min(Number(searchParams.get('limit') ?? '20'), 100);

    const filter: Record<string, unknown> = {};

    if (q) {
      const escaped = escapeRegex(q.trim());
      const regex = { $regex: escaped, $options: 'i' };
      filter.$or = [{ title: regex }, { description: regex }, { tags: regex }];
    }

    if (tagsParam) {
      const tags = tagsParam.split(',').map((t) => t.trim()).filter(Boolean);
      if (tags.length > 0) {
        filter.tags = { $all: tags };
      }
    }

    if (difficulty) {
      filter.difficulty = difficulty;
    }

    const skip = (page - 1) * limit;
    const recipes = await RecipeModel.find(filter).skip(skip).limit(limit).lean();
    return NextResponse.json(recipes);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body: unknown = await request.json();

    const parsed = RecipeInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    // Rule 1: unique title (case-insensitive, trimmed) — server-only
    const titleRegex = new RegExp(`^${escapeRegex(data.title.trim())}$`, 'i');
    const existing = await RecipeModel.findOne({ title: titleRegex }).lean();
    if (existing) {
      return NextResponse.json({ error: 'A recipe with this title already exists' }, { status: 400 });
    }

    const recipe = await RecipeModel.create(data);
    return NextResponse.json(recipe, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
