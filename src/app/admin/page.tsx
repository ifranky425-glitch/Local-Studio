import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Database } from 'lucide-react';
import { ModeToggle } from '@/components/mode-toggle';
import { AdminTables } from '@/components/admin-tables';
import { buttonVariants } from '@/components/ui/button';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';

async function AdminContent() {
  const session = await requireAdmin();
  const [notes, users] = await Promise.all([
    prisma.note.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: { select: { notes: true } },
      },
    }),
  ]);

  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground transition-colors ambient-bg">
      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-2.5 text-white shadow-md">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                Admin Console
              </h1>
              <p className="text-xs text-muted-foreground">
                Local SQLite Database Viewer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ModeToggle />
            <Link
              href="/"
              className={buttonVariants({
                variant: 'outline',
                size: 'sm',
                className: 'gap-1.5',
              })}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Studio</span>
            </Link>
          </div>
        </header>

        <AdminTables
          notes={notes}
          users={users}
          currentUserId={session.userId}
        />
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background px-4 py-12 text-foreground ambient-bg">
          <div className="mx-auto max-w-5xl rounded-xl border-2 border-dashed border-border/60 bg-card/40 py-12 text-center text-muted-foreground">
            Loading admin console...
          </div>
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
