'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

async function requireSession() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  return session;
}

export async function addNote(title: string, category: string) {
  const session = await requireSession();
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('A note title is required');
  }
  const noteCategory =
    typeof category === 'string' && category.trim() ? category.trim() : 'Work';

  await prisma.note.create({
    data: {
      title: title.trim(),
      category: noteCategory,
      userId: session.userId,
    },
  });
  revalidatePath('/');
}

export async function toggleNote(id: number, completed: boolean) {
  const session = await requireSession();
  if (!Number.isInteger(id) || id < 1 || typeof completed !== 'boolean') {
    throw new Error('Invalid note completion update');
  }

  await prisma.note.updateMany({
    where: { id, userId: session.userId },
    data: { completed },
  });
  revalidatePath('/');
}

export async function updateNote(
  id: number,
  data: { title: string; description: string; category: string },
) {
  const session = await requireSession();
  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Invalid note id');
  }
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid note data');
  }
  if (typeof data.title !== 'string' || !data.title.trim()) {
    throw new Error('A note title is required');
  }
  if (typeof data.description !== 'string') {
    throw new Error('Invalid note description');
  }
  if (typeof data.category !== 'string' || !data.category.trim()) {
    throw new Error('A note category is required');
  }

  await prisma.note.updateMany({
    where: { id, userId: session.userId },
    data: {
      title: data.title.trim(),
      description: data.description.trim() || null,
      category: data.category.trim(),
    },
  });
  revalidatePath('/');
}

export async function toggleFavorite(id: number, favorite: boolean) {
  const session = await requireSession();
  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Invalid note id');
  }
  if (typeof favorite !== 'boolean') {
    throw new Error('Invalid favorite status');
  }

  await prisma.note.updateMany({
    where: { id, userId: session.userId },
    data: { favorite },
  });
  revalidatePath('/');
}

export async function deleteNote(id: number) {
  const session = await requireSession();
  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Invalid note id');
  }

  await prisma.note.deleteMany({
    where: { id, userId: session.userId },
  });
  revalidatePath('/');
}
