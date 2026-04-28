import { createContext, useContext, useEffect, useReducer, useCallback, useRef } from 'react';
import { fetchWithCache, storeOutgoingPage, invalidateCache } from '@/lib/todosCache';
import { createTodo, editTodo, updateTodoStatus, deleteTodo } from '@/api/todos';

const TodoContext = createContext(null);

const LIMIT = 10;

const initialState = {
  todos: [],
  nextCursor: null,
  prevCursor: null,
  hasNext: false,
  hasPrev: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PAGE':
      return {
        ...state,
        todos: action.data,
        nextCursor: action.nextCursor,
        prevCursor: action.prevCursor,
        hasNext: action.hasNext,
        hasPrev: action.hasPrev,
      };
    case 'ADD':
      return { ...state, todos: [action.todo, ...state.todos] };
    case 'REPLACE':
      return {
        ...state,
        todos: state.todos.map((t) => (t.id === action.tempId ? action.todo : t)),
      };
    case 'UPDATE':
      return {
        ...state,
        todos: state.todos.map((t) => (t.id === action.todo.id ? action.todo : t)),
      };
    case 'DELETE':
      return { ...state, todos: state.todos.filter((t) => t.id !== action.id) };
    default:
      return state;
  }
}

export function TodoProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Always holds the latest state without being a useCallback dep.
  // Assigned every render so fetchPage reads the outgoing page at call time.
  const stateRef = useRef(state);
  stateRef.current = state;

  const fetchPage = useCallback(async (params = {}) => {
    const outgoing = stateRef.current;
    const mergedParams = { limit: LIMIT, ...params };
    const result = await fetchWithCache(mergedParams);
    storeOutgoingPage(mergedParams, outgoing, result);
    dispatch({ type: 'SET_PAGE', ...result });
  }, []);

  useEffect(() => {
    fetchPage().catch(console.error);
  }, [fetchPage]);

  async function addTodo(title) {
    invalidateCache();
    const tempId = `temp-${Date.now()}`;
    dispatch({ type: 'ADD', todo: { id: tempId, title, status: 'PENDING' } });
    try {
      const todo = await createTodo(title);
      dispatch({ type: 'REPLACE', tempId, todo });
    } catch (err) {
      dispatch({ type: 'DELETE', id: tempId });
      throw err;
    }
  }

  async function updateTodo(id, title) {
    const todo = await editTodo(id, title);
    dispatch({ type: 'UPDATE', todo });
  }

  async function updateStatus(id, status) {
    const todo = await updateTodoStatus(id, status);
    dispatch({ type: 'UPDATE', todo });
  }

  async function removeTodo(id) {
    await deleteTodo(id);
    dispatch({ type: 'DELETE', id });
  }

  function goNext() {
    if (state.hasNext) fetchPage({ after: state.nextCursor });
  }

  function goPrev() {
    if (state.hasPrev) fetchPage({ before: state.prevCursor });
  }

  return (
    <TodoContext.Provider
      value={{
        todos: state.todos,
        hasNext: state.hasNext,
        hasPrev: state.hasPrev,
        addTodo,
        updateTodo,
        updateStatus,
        removeTodo,
        goNext,
        goPrev,
      }}
    >
      {children}
    </TodoContext.Provider>
  );
}

export function useTodos() {
  const ctx = useContext(TodoContext);
  if (!ctx) throw new Error('useTodos must be used within TodoProvider');
  return ctx;
}
