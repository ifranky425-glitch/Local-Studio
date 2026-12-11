import { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { Layers } from 'lucide-react';
import { ModeToggle } from '@/components/mode-toggle';
import { WorkspaceBoard } from '@/components/workspace-board';

async function WorkspaceContent() {
  const initialNotes = await prisma.note.findMany({
    orderBy: [{ completed: 'asc' }, { createdAt: 'desc' }],
  });

  return <WorkspaceBoard initialNotes={initialNotes} />;
}

export default function Home() {
  return (
    <main className="min-h-screen bg-background px-4 py-12 text-foreground transition-colors ambient-bg">
      <div className="mx-auto max-w-2xl space-y-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-2.5 text-white shadow-md">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Local Studio</h1>
              <p className="text-xs text-muted-foreground">
                Next.js • Prisma • SQLite • Tailwind
              </p>
            </div>
          </div>
          <ModeToggle />
        </header>

        <Suspense
          fallback={
            <div className="rounded-xl border-2 border-dashed border-border/60 bg-card/40 py-12 text-center text-muted-foreground">
              Loading notes...
            </div>
          }
        >
          <WorkspaceContent />
        </Suspense>
      </div>
    </main>
  );
}
