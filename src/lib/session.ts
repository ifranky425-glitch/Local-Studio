import 'server-only';
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { cookies } from 'next/headers';

type SessionPayload = {
  userId: number;
  name: string;
  email: string;
};

const fallbackSecret = 'fallback-local-secret-key';
const secretKey =
  process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === 'production' ? '' : fallbackSecret);

if (!secretKey) {
  throw new Error('SESSION_SECRET must be set in production');
}

const encodedKey = new TextEncoder().encode(secretKey);

if (process.env.NODE_ENV === 'production' && encodedKey.byteLength < 32) {
  throw new Error('SESSION_SECRET must be at least 32 bytes in production');
}

function isSessionPayload(
  payload: JWTPayload,
): payload is JWTPayload & SessionPayload {
  return (
    typeof payload.userId === 'number' &&
    Number.isSafeInteger(payload.userId) &&
    payload.userId > 0 &&
    typeof payload.name === 'string' &&
    typeof payload.email === 'string'
  );
}

export async function createSession(
  userId: number,
  name: string,
  email: string,
) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session = await new SignJWT({ userId, name, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey);

  const cookieStore = await cookies();
  cookieStore.set('session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  if (!session) return null;

  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    });
    if (!isSessionPayload(payload)) return null;

    return {
      userId: payload.userId,
      name: payload.name,
      email: payload.email,
    };
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}
