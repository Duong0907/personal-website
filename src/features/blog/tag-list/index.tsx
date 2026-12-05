import { cn } from '@/lib/utils';
import { splitTags } from '../tags';

// Notion stores tags as one comma-separated string, like the project stack.
export function TagList({ tags, className }: { tags: string; className?: string }) {
  const items = splitTags(tags);

  if (!items.length) return null;

  return (
    <ul className={cn('flex flex-wrap gap-1.5', className)}>
      {items.map((item) => (
        <li key={item} className="rounded-md border border-border px-2 py-0.5 font-sans text-xs text-foreground/80">
          {item}
        </li>
      ))}
    </ul>
  );
}
