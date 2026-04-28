import { useTodos } from '@/context/TodoContext';
import TodoItem from './TodoItem';

export default function TodoList() {
  const { todos } = useTodos();

  if (todos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No tasks yet. Add one above!
      </p>
    );
  }

  return (
    <ul className="space-y-1">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}
