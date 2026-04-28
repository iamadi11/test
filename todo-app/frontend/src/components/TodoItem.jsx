import { useState } from 'react';
import { Pencil, Trash2, Check, X } from 'lucide-react';
import { useTodos } from '@/context/TodoContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '@/lib/utils';

export default function TodoItem({ todo }) {
  const { updateTodo, updateStatus, removeTodo } = useTodos();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  async function handleSave() {
    if (!draft.trim() || draft.trim() === todo.title) {
      setDraft(todo.title);
      setEditing(false);
      return;
    }
    await updateTodo(todo.id, draft.trim());
    setEditing(false);
  }

  function handleCancel() {
    setDraft(todo.title);
    setEditing(false);
  }

  async function handleToggleStatus() {
    await updateStatus(todo.id, todo.status === 'PENDING' ? 'DONE' : 'PENDING');
  }

  return (
    <li className="flex items-center gap-3 group rounded-md p-2 hover:bg-muted/50">
      <button
        onClick={handleToggleStatus}
        className={cn(
          'shrink-0 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors',
          todo.status === 'DONE'
            ? 'bg-primary border-primary text-primary-foreground'
            : 'border-muted-foreground'
        )}
        title={todo.status === 'DONE' ? 'Mark as pending' : 'Mark as done'}
      >
        {todo.status === 'DONE' && <Check className="h-3 w-3" />}
      </button>

      {editing ? (
        <div className="flex flex-1 items-center gap-2">
          <Input
            className="h-8"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') handleCancel();
            }}
            autoFocus
          />
          <Button size="icon" variant="ghost" onClick={handleSave} className="h-8 w-8">
            <Check className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={handleCancel} className="h-8 w-8">
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <>
          <span
            className={cn(
              'flex-1 text-sm select-none',
              todo.status === 'DONE' && 'line-through text-muted-foreground'
            )}
          >
            {todo.title}
          </span>

          <span
            className={cn(
              'text-xs font-medium px-2 py-0.5 rounded-full shrink-0',
              todo.status === 'DONE'
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            )}
          >
            {todo.status}
          </span>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8"
              onClick={() => setEditing(true)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => removeTodo(todo.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
    </li>
  );
}
