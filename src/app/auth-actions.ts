'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { createSession, deleteSession } from '@/lib/session';

function getStringField(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === 'string' ? value : '';
}

export async function signup(formData: FormData) {
  const name = getStringField(formData, 'name').trim();
  const email = getStringField(formData, 'email').trim().toLowerCase();
  const password = getStringField(formData, 'password');

  if (!name || !email || !password || password.length < 6) {
    return { error: 'Please fill all fields (password min 6 characters).' };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: 'An account with this email already exists.' };
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
  });

  await createSession(user.id, user.name, user.email);
  redirect('/');
}

export async function login(formData: FormData) {
  const email = getStringField(formData, 'email').trim().toLowerCase();
  const password = getStringField(formData, 'password');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { error: 'Invalid email or password.' };
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return { error: 'Invalid email or password.' };
  }

  await createSession(user.id, user.name, user.email);
  redirect('/');
}

export async function logout() {
  await deleteSession();
  redirect('/login');
}
