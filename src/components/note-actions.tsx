'use client';

import { useRef } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { addNote, deleteNote } from '@/app/actions';

export function AddNoteForm() {
  const formRef = useRef<HTMLFormElement>(null);

  async function handleAction(formData: FormData) {
    const title = formData.get('title') as string;
    if (!title?.trim()) return;

    await addNote(title, 'Work');
    formRef.current?.reset();
    toast.success('Item added to workspace');
  }

  return (
    <form ref={formRef} action={handleAction} className="flex gap-2">
      <Input
        type="text"
        name="title"
        placeholder="Add a task, idea, or note..."
        required
        className="flex-1"
      />
      <Button type="submit" className="gap-1.5">
        <Plus className="h-4 w-4" />
        Add
      </Button>
    </form>
  );
}

export function DeleteNoteButton({ id }: { id: number }) {
  async function handleDelete() {
    await deleteNote(id);
    toast.info('Item removed');
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleDelete}
      className="text-muted-foreground hover:text-destructive"
      aria-label="Delete item"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
