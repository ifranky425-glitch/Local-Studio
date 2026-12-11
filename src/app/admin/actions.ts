'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';

export async function adminDeleteNote(id: number) {
  await requireAdmin();
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error('Invalid note id');
  }

  await prisma.note.delete({ where: { id } });
  revalidatePath('/admin');
  revalidatePath('/');
}

export async function adminDeleteUser(id: number) {
  const session = await requireAdmin();
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error('Invalid user id');
  }
  if (id === session.userId) {
    throw new Error('You cannot delete your active account');
  }

  await prisma.user.delete({ where: { id } });
  revalidatePath('/admin');
}
