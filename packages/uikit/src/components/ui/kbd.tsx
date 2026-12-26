import { cn } from '@lumen/uikit/utils';
import * as React from 'react';

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {}

function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border bg-muted/60 px-1.5 font-mono text-xs font-semibold text-muted-foreground select-none',
        className,
      )}
      {...props}
    />
  );
}

export { Kbd };
