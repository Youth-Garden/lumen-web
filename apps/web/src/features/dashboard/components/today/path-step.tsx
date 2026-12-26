import { Icons } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';
import type { ReactNode } from 'react';

interface PathStepProps {
  number: number;
  isCurrent?: boolean;
  isDone?: boolean;
  children: ReactNode;
}

export function PathStep({
  number,
  isCurrent,
  isDone,
  children,
}: PathStepProps) {
  return (
    <li
      aria-current={isCurrent ? 'step' : undefined}
      className="group relative pb-7 last:pb-0 md:pb-5 md:pl-14"
    >
      <span
        aria-hidden
        className="absolute top-10 -bottom-1 left-4 hidden w-1 rounded-full bg-muted group-last:hidden md:block"
      />
      <span
        aria-hidden
        className={cn(
          'absolute top-0 left-0 hidden size-9 place-items-center rounded-full bg-muted text-sm font-bold text-muted-foreground md:grid',
          isCurrent && 'bg-primary text-primary-foreground',
          isDone && 'bg-success text-background',
        )}
      >
        {isDone ? <Icons name="check" className="size-4" /> : number}
      </span>
      {children}
    </li>
  );
}
