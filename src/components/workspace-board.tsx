'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Menu } from '@base-ui/react/menu';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Search,
  X,
  MoreHorizontal,
  Pencil,
  Star,
  Check,
  ChevronDown,
  ListFilter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import {
  addNote,
  toggleNote,
  deleteNote,
  updateNote,
  toggleFavorite,
} from '@/app/actions';

type Note = {
  id: number;
  title: string;
  description: string | null;
  favorite: boolean;
  category: string;
  completed: boolean;
  createdAt: Date;
};

const NOTE_VIEWS = ['All notes', 'Favorites', 'Completed', 'In Progress'] as const;
type NoteView = (typeof NOTE_VIEWS)[number];

const CATEGORIES: Record<string, { label: string; color: string; dot: string }> = {
  Work: {
    label: 'Work',
    color: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    dot: 'bg-indigo-500',
  },
  Personal: {
    label: 'Personal',
    color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  Idea: {
    label: 'Idea',
    color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    dot: 'bg-amber-500',
  },
  Urgent: {
    label: 'Urgent',
    color: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    dot: 'bg-rose-500',
  },
};

export function WorkspaceBoard({ initialNotes }: { initialNotes: Note[] }) {
  const [selectedCategory, setSelectedCategory] = useState('Work');
  const [filter, setFilter] = useState('All');
  const [noteView, setNoteView] = useState<NoteView>('All notes');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const filteredNotes = initialNotes.filter((note) => {
    const matchesCategory = filter === 'All' || note.category === filter;
    const matchesView =
      noteView === 'All notes' ||
      (noteView === 'Favorites' && note.favorite) ||
      (noteView === 'Completed' && note.completed) ||
      (noteView === 'In Progress' && !note.completed);
    const matchesSearch = note.title
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesCategory && matchesView && matchesSearch;
  });
  const favoriteCount = initialNotes.filter((note) => note.favorite).length;
  const completedCount = initialNotes.filter((note) => note.completed).length;
  const inProgressCount = initialNotes.length - completedCount;
  const viewCounts: Record<NoteView, number> = {
    'All notes': initialNotes.length,
    Favorites: favoriteCount,
    Completed: completedCount,
    'In Progress': inProgressCount,
  };

  async function handleAdd(formData: FormData) {
    const title = formData.get('title');
    if (typeof title !== 'string' || !title.trim()) return;

    await addNote(title, selectedCategory);
    formRef.current?.reset();
    toast.success(`Added to ${selectedCategory}`);
  }

  async function handleToggle(id: number, currentStatus: boolean) {
    await toggleNote(id, !currentStatus);
    if (!currentStatus) toast.success('Marked as complete!');
  }

  async function handleDelete(id: number) {
    await deleteNote(id);
    toast.info('Item removed');
  }

  async function handleUpdate(note: Note, formData: FormData) {
    const title = formData.get('title');
    const description = formData.get('description');
    if (typeof title !== 'string' || typeof description !== 'string') {
      toast.error('Enter a title and description before saving');
      return;
    }

    try {
      await updateNote(note.id, {
        title,
        description,
        category: note.category,
      });
      setEditingId(null);
      toast.success('Item updated');
    } catch {
      toast.error('Unable to update item');
    }
  }

  async function handleFavorite(id: number, favorite: boolean) {
    await toggleFavorite(id, favorite);
    toast.success(favorite ? 'Added to favorites' : 'Removed from favorites');
  }

  return (
    <div className="space-y-6">
      <Card className="border-border/60 bg-card/80 shadow-lg backdrop-blur-md">
        <CardContent className="space-y-4 p-5">
          <form ref={formRef} action={handleAdd} className="flex gap-2">
            <Input
              type="text"
              name="title"
              placeholder="What are you working on next?"
              required
              className="flex-1 bg-background/70"
            />
            <Button
              type="submit"
              className="gap-1.5 border-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-md hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                Tag:
              </span>
              {Object.entries(CATEGORIES).map(([key, style]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedCategory(key)}
                  aria-pressed={selectedCategory === key}
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                    selectedCategory === key
                      ? `${style.color} scale-105 ring-2 ring-indigo-500/40 ring-offset-1 ring-offset-background`
                      : 'border-transparent bg-muted/50 text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  {style.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>
                {completedCount}/{initialNotes.length} done
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
          <Menu.Root>
            <Menu.Trigger
              aria-label="Filter notes by view"
              className="inline-flex h-7 shrink-0 items-center gap-2 rounded-full border border-border/60 bg-card/70 px-3 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ListFilter className="h-3.5 w-3.5" />
              {noteView}
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Positioner side="bottom" align="start" sideOffset={4}>
                <Menu.Popup className="z-50 min-w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none">
                  {NOTE_VIEWS.map((view) => (
                    <Menu.Item
                      key={view}
                      onClick={() => setNoteView(view)}
                      className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-highlighted:bg-muted"
                    >
                      <span className="flex-1">{view}</span>
                      <span className="text-xs text-muted-foreground">
                        {viewCounts[view]}
                      </span>
                      {noteView === view && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </Menu.Item>
                  ))}
                </Menu.Popup>
              </Menu.Positioner>
            </Menu.Portal>
          </Menu.Root>
          {['All', ...Object.keys(CATEGORIES)].map((tab) => (
            <Button
              key={tab}
              type="button"
              variant={filter === tab ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setFilter(tab)}
              className="h-7 rounded-full px-3 text-xs"
            >
              {tab}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search items..."
            aria-label="Search items"
            className="h-8 rounded-full border-border/60 bg-card/70 pl-8 pr-8 text-xs backdrop-blur-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2.5">
        {filteredNotes.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-border/60 bg-card/40 py-12 text-center text-muted-foreground backdrop-blur-sm">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-indigo-500/70" />
            <p className="text-sm">
              {searchQuery
                ? `No items matching "${searchQuery}"`
                : 'No items in this view yet.'}
            </p>
            {searchQuery && (
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={() => setSearchQuery('')}
                className="mt-1 h-auto p-0 text-xs"
              >
                Clear search
              </Button>
            )}
          </div>
        ) : (
          filteredNotes.map((note) => {
            const category = CATEGORIES[note.category] ?? CATEGORIES.Work;

            return (
              <Card
                key={note.id}
                className={`border-border/60 bg-card/80 shadow-none backdrop-blur-sm transition-all hover:shadow-md ${
                  note.completed ? 'opacity-60' : ''
                }`}
              >
                <CardContent className="flex items-center justify-between gap-4 p-4">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Checkbox
                      checked={note.completed}
                      onCheckedChange={() =>
                        handleToggle(note.id, note.completed)
                      }
                      aria-label={`Mark "${note.title}" as complete`}
                      className="mt-1 data-checked:border-emerald-600 data-checked:bg-emerald-600"
                    />
                    <div className="min-w-0 flex-1">
                      {editingId === note.id ? (
                        <form
                          action={(formData) => handleUpdate(note, formData)}
                          className="space-y-2"
                        >
                          <Input
                            name="title"
                            aria-label="Note title"
                            defaultValue={note.title}
                            required
                            className="h-8"
                          />
                          <Input
                            name="description"
                            aria-label="Note description"
                            defaultValue={note.description ?? ''}
                            placeholder="Add a description..."
                            className="h-8"
                          />
                          <div className="flex gap-1">
                            <Button type="submit" size="sm" className="h-7 gap-1">
                              <Check className="h-3.5 w-3.5" />
                              Save
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            {note.favorite && (
                              <Star
                                className="h-3.5 w-3.5 fill-amber-400 text-amber-500"
                                aria-label="Favorite"
                              />
                            )}
                            <p
                              className={`font-medium transition-all ${
                                note.completed
                                  ? 'text-muted-foreground line-through'
                                  : ''
                              }`}
                            >
                              {note.title}
                            </p>
                            <Badge
                              variant="outline"
                              className={`border px-2 py-0 text-[10px] ${category.color}`}
                            >
                              {category.label}
                            </Badge>
                          </div>
                          {note.description && (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {note.description}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-muted-foreground">
                            {note.createdAt.toLocaleDateString()} at{' '}
                            {note.createdAt.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </>
                      )}
                    </div>
                  </div>

                  {editingId !== note.id && (
                    <Menu.Root>
                      <Menu.Trigger
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                        aria-label={`Actions for "${note.title}"`}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Menu.Trigger>
                      <Menu.Portal>
                        <Menu.Positioner side="bottom" align="end" sideOffset={4}>
                          <Menu.Popup className="z-50 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none">
                            <Menu.Item
                              onClick={() => setEditingId(note.id)}
                              className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-highlighted:bg-muted"
                            >
                              <Pencil className="h-4 w-4" />
                              Edit
                            </Menu.Item>
                            <Menu.Item
                              onClick={() =>
                                handleFavorite(note.id, !note.favorite)
                              }
                              className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-highlighted:bg-muted"
                            >
                              <Star className="h-4 w-4" />
                              {note.favorite ? 'Unfavorite' : 'Favorite'}
                            </Menu.Item>
                            <Menu.Separator className="my-1 h-px bg-border" />
                            <Menu.Item
                              onClick={() => handleDelete(note.id)}
                              className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-rose-600 outline-none data-highlighted:bg-rose-500/10"
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </Menu.Item>
                          </Menu.Popup>
                        </Menu.Positioner>
                      </Menu.Portal>
                    </Menu.Root>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
