import 'server-only';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';

export function isAdminEmail(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase();
  const allowedEmails = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((allowedEmail) => allowedEmail.trim().toLowerCase())
    .filter(Boolean);

  return allowedEmails.includes(normalizedEmail);
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }
  if (!isAdminEmail(session.email)) {
    redirect('/');
  }

  return session;
}
