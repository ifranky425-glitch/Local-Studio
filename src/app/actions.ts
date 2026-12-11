'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function addNote(title: string, category: string) {
  if (!title.trim()) return;
  await prisma.note.create({
    data: { title, category: category || 'Work' },
  });
  revalidatePath('/');
}

export async function toggleNote(id: number, completed: boolean) {
  await prisma.note.update({
    where: { id },
    data: { completed },
  });
  revalidatePath('/');
}

export async function updateNote(id: number, title: string, description: string) {
  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Invalid note id');
  }
  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('A note title is required');
  }
  if (typeof description !== 'string') {
    throw new Error('Invalid note description');
  }

  await prisma.note.update({
    where: { id },
    data: {
      title: title.trim(),
      description: description.trim() || null,
    },
  });
  revalidatePath('/');
}

export async function toggleFavorite(id: number, favorite: boolean) {
  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Invalid note id');
  }
  if (typeof favorite !== 'boolean') {
    throw new Error('Invalid favorite status');
  }

  await prisma.note.update({
    where: { id },
    data: { favorite },
  });
  revalidatePath('/');
}

export async function deleteNote(id: number) {
  await prisma.note.delete({ where: { id } });
  revalidatePath('/');
}
