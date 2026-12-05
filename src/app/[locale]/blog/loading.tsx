import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

const CARD_COUNT = 4;

function BlogCardSkeleton() {
  return (
    <Card className="gap-4 p-6">
      <Skeleton className="h-7 w-3/4" />

      <div className="flex flex-wrap items-center gap-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-6 w-32" />
      </div>
    </Card>
  );
}

export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="w-[calc(100vw-1.5rem)] max-w-200">
      <div className="flex flex-col items-center">
        <Skeleton className="h-10 w-40 mb-2" />
        <Skeleton className="h-7 w-80 max-w-full mb-16" />
      </div>

      <ul className="flex flex-col gap-4">
        {Array.from({ length: CARD_COUNT }, (_, index) => (
          <li key={index}>
            <BlogCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}
