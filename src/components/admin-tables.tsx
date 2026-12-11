'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  CheckCircle2,
  Clock,
  Database,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { adminDeleteNote, adminDeleteUser } from '@/app/admin/actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

type AdminNote = {
  id: number;
  title: string;
  description: string | null;
  category: string;
  completed: boolean;
  createdAt: Date;
  user: { name: string; email: string } | null;
};

type AdminUser = {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
  _count: { notes: number };
};

export function AdminTables({
  notes,
  users,
  currentUserId,
}: {
  notes: AdminNote[];
  users: AdminUser[];
  currentUserId: number;
}) {
  const [search, setSearch] = useState('');
  const searchTerm = search.trim().toLowerCase();

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm) ||
      note.description?.toLowerCase().includes(searchTerm) ||
      note.category.toLowerCase().includes(searchTerm) ||
      (note.user?.email.toLowerCase().includes(searchTerm) ?? false),
  );
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm),
  );

  async function handleDeleteNote(note: AdminNote) {
    if (!window.confirm(`Delete "${note.title}"? This cannot be undone.`)) {
      return;
    }

    await adminDeleteNote(note.id);
    toast.info(`Deleted note #${note.id}`);
  }

  async function handleDeleteUser(user: AdminUser) {
    if (user.id === currentUserId) {
      toast.error('You cannot delete your active account while logged in.');
      return;
    }

    const noteMessage =
      user._count.notes === 1
        ? ' Its note will also be deleted.'
        : user._count.notes > 1
          ? ` All ${user._count.notes} notes will also be deleted.`
          : '';
    if (
      !window.confirm(
        `Delete ${user.name} (${user.email})?${noteMessage} This cannot be undone.`,
      )
    ) {
      return;
    }

    await adminDeleteUser(user.id);
    toast.info(`Deleted user #${user.id}`);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 bg-card/80 backdrop-blur-md">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Total Records</p>
              <p className="mt-0.5 text-2xl font-bold">{notes.length}</p>
            </div>
            <div className="rounded-lg bg-indigo-500/15 p-2.5 text-indigo-500">
              <Database className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80 backdrop-blur-md">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Registered Users</p>
              <p className="mt-0.5 text-2xl font-bold">{users.length}</p>
            </div>
            <div className="rounded-lg bg-purple-500/15 p-2.5 text-purple-500">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/80 backdrop-blur-md">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Completed Tasks</p>
              <p className="mt-0.5 text-2xl font-bold">
                {notes.filter((note) => note.completed).length}
              </p>
            </div>
            <div className="rounded-lg bg-emerald-500/15 p-2.5 text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 bg-card/80 shadow-lg backdrop-blur-md">
        <CardHeader className="gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <CardTitle>SQLite Database Explorer</CardTitle>
            <CardDescription>
              Inspect and manage records in prisma/dev.db
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Filter database rows"
              placeholder="Filter rows..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="bg-background/70 pl-9"
            />
          </div>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="notes">
            <TabsList className="mb-4 grid w-full max-w-sm grid-cols-2">
              <TabsTrigger value="notes">
                Notes ({filteredNotes.length})
              </TabsTrigger>
              <TabsTrigger value="users">
                Users ({filteredUsers.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent
              value="notes"
              className="overflow-hidden rounded-lg border border-border/60"
            >
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead>Title &amp; Notes</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredNotes.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-8 text-center text-muted-foreground"
                      >
                        No notes found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredNotes.map((note) => (
                      <TableRow key={note.id}>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          #{note.id}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <p className="truncate font-medium">{note.title}</p>
                          {note.description && (
                            <p className="truncate text-xs text-muted-foreground">
                              {note.description}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{note.category}</Badge>
                        </TableCell>
                        <TableCell>
                          {note.completed ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Done
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
                              <Clock className="h-3.5 w-3.5" />
                              Open
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {note.user?.email ?? 'Unassigned'}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteNote(note)}
                            className="text-muted-foreground hover:text-rose-600"
                            aria-label={`Delete note ${note.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent
              value="users"
              className="overflow-hidden rounded-lg border border-border/60"
            >
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-16">ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-muted-foreground"
                      >
                        No users found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => {
                      const isCurrentUser = user.id === currentUserId;

                      return (
                        <TableRow key={user.id}>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            #{user.id}
                          </TableCell>
                          <TableCell className="font-medium">
                            {user.name}
                            {isCurrentUser && (
                              <Badge
                                variant="secondary"
                                className="ml-1.5 text-[10px]"
                              >
                                You
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {user.email}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {user._count.notes}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={isCurrentUser}
                              onClick={() => handleDeleteUser(user)}
                              className="text-muted-foreground hover:text-rose-600"
                              aria-label={`Delete user ${user.email}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
