const STATUSES = ['PENDING', 'DONE'];

export function generateTodos(count = 10000) {
  const todos = [];
  for (let i = 1; i <= count; i++) {
    todos.push({ id: i, title: `Task ${i}`, status: STATUSES[i % 2] });
  }
  return todos;
}
