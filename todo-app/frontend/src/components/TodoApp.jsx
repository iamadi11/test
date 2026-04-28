import { TodoProvider } from '@/context/TodoContext';
import { Card, CardHeader, CardContent } from './ui/card';
import AddTodo from './AddTodo';
import TodoList from './TodoList';
import Pagination from './Pagination';

export default function TodoApp() {
  return (
    <TodoProvider>
      <Card className="w-full max-w-lg">
        <CardHeader>
          <h1 className="text-2xl font-semibold">Tasks</h1>
        </CardHeader>
        <CardContent className="space-y-4">
          <AddTodo />
          <hr className="border-border" />
          <TodoList />
          <Pagination />
        </CardContent>
      </Card>
    </TodoProvider>
  );
}
