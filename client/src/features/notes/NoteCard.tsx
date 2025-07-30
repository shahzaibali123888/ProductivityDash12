import React from 'react';
import { Note } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Star, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { getRelativeTime } from '@/utils/dateUtils';
import { cn } from '@/lib/utils';

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function NoteCard({ note, onEdit, onDelete, onToggleFavorite }: NoteCardProps) {
  const tagColors = [
    'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
    'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
    'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
    'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
    'bg-pink-100 text-pink-600 dark:bg-pink-900/20 dark:text-pink-400',
    'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400',
  ];

  const getTagColor = (index: number) => {
    return tagColors[index % tagColors.length];
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">
            {note.title}
          </h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onToggleFavorite(note.id)}
            >
              <Star className={cn(
                "h-4 w-4",
                note.isFavorite 
                  ? "fill-yellow-400 text-yellow-400" 
                  : "text-gray-300 hover:text-yellow-400"
              )} />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(note)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => onDelete(note.id)}
                  className="text-red-600"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        <div className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
          {note.content.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {note.tags.slice(0, 3).map((tag, index) => (
              <Badge key={tag} className={getTagColor(index)}>
                {tag}
              </Badge>
            ))}
            {note.tags.length > 3 && (
              <Badge variant="secondary">
                +{note.tags.length - 3} more
              </Badge>
            )}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {getRelativeTime(note.updatedAt)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
