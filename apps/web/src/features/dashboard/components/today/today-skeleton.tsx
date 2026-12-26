import { Skeleton } from '@lumen/uikit/components';

/** The placeholders share these with the loaded blocks, so nothing moves. */
export const SIDE_CLASSES =
  'grid gap-7 lg:grid-cols-2 md:gap-9 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:grid-cols-1 xl:content-start xl:pt-1';
export const ACTIVITY_CLASSES = 'min-w-0 md:pl-14';

export function TaskSkeleton() {
  return (
    <div className="flex min-h-58 flex-col gap-3 rounded-3xl bg-card p-5 md:p-7">
      <Skeleton className="h-7 w-2/5" />
      <Skeleton className="h-12 w-1/4" />
      <Skeleton className="h-5 w-3/5" />
      <Skeleton className="mt-auto h-11.5 w-full md:w-36" />
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="flex h-12 items-center gap-4">
      <Skeleton className="size-12 shrink-0 rounded-full" />
      <div className="grid flex-1 gap-2">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </div>
  );
}

export function GoalSkeleton() {
  return (
    <div className="grid h-13 content-between">
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-2 w-full" />
    </div>
  );
}

export function WeekSkeleton() {
  return (
    <div className="grid h-22 content-between">
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-13 w-full" />
    </div>
  );
}

export function MemorySkeleton() {
  return (
    <div className="grid h-48 content-between">
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

export function SideSkeleton() {
  return (
    <div className={SIDE_CLASSES}>
      <WeekSkeleton />
      <MemorySkeleton />
    </div>
  );
}

export function ActivityGridSkeleton() {
  return <Skeleton className="aspect-[22/7.6] w-full rounded-xl" />;
}

export function ActivitySkeleton() {
  return (
    <div className={ACTIVITY_CLASSES}>
      <div className="mb-3 flex h-10 items-center">
        <Skeleton className="h-5 w-1/4" />
      </div>
      <ActivityGridSkeleton />
    </div>
  );
}
