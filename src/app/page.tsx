import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logout } from '@/app/auth-actions';
import { isAdminEmail } from '@/lib/admin';
import { Database, Layers, LogOut } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { ModeToggle } from '@/components/mode-toggle';
import { WorkspaceBoard } from '@/components/workspace-board';

async function AuthenticatedWorkspace() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const notes = await prisma.note.findMany({
    where: { userId: session.userId },
    orderBy: [{ completed: 'asc' }, { createdAt: 'desc' }],
  });

  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground transition-colors ambient-bg">
      <div className="mx-auto max-w-2xl space-y-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-2.5 text-white shadow-md">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                {session.name}&apos;s Studio
              </h1>
              <p className="text-xs text-muted-foreground">{session.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdminEmail(session.email) && (
              <Link
                href="/admin"
                aria-label="Admin console"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'sm',
                  className: 'gap-1.5',
                })}
              >
                <Database className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}
            <ModeToggle />
            <form action={logout}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="gap-1.5"
                aria-label="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Log Out</span>
              </Button>
            </form>
          </div>
        </header>

        <WorkspaceBoard initialNotes={notes} />
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background px-4 py-12 text-foreground ambient-bg">
          <div className="mx-auto max-w-2xl rounded-xl border-2 border-dashed border-border/60 bg-card/40 py-12 text-center text-muted-foreground">
            Loading workspace...
          </div>
        </main>
      }
    >
      <AuthenticatedWorkspace />
    </Suspense>
  );
}
