import { useTodos } from '@/context/TodoContext';
import { Button } from './ui/button';

export default function Pagination() {
  const { hasNext, hasPrev, goNext, goPrev } = useTodos();

  if (!hasNext && !hasPrev) return null;

  return (
    <div className="flex items-center justify-between pt-2">
      <Button variant="outline" disabled={!hasPrev} onClick={goPrev}>
        Prev
      </Button>
      <Button variant="outline" disabled={!hasNext} onClick={goNext}>
        Next
      </Button>
    </div>
  );
}
