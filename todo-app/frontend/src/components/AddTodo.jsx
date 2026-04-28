import { useState } from 'react';
import { useTodos } from '@/context/TodoContext';
import { Button } from './ui/button';
import { Input } from './ui/input';

export default function AddTodo() {
  const { addTodo } = useTodos();
  const [input, setInput] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!input.trim()) return;
    await addTodo(input.trim());
    setInput('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        placeholder="Add a new task…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <Button type="submit" disabled={!input.trim()}>
        Add Task
      </Button>
    </form>
  );
}
