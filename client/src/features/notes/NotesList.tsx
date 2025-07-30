import React from 'react';
import { Note } from '@/types';
import { NoteCard } from './NoteCard';
import { StickyNote } from 'lucide-react';

interface NotesListProps {
  notes: Note[];
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  emptyMessage?: string;
}

export function NotesList({ 
  notes, 
  onEdit, 
  onDelete, 
  onToggleFavorite, 
  emptyMessage = 'No notes found' 
}: NotesListProps) {
  if (notes.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500 dark:text-gray-400">
        <StickyNote className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p className="text-lg">{emptyMessage}</p>
        <p className="text-sm mt-2">Create your first note to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
}
