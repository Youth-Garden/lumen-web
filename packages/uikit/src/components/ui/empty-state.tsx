import * as React from 'react';

import { Icons, type IconName } from '@lumen/uikit/icons';
import { cn } from '@lumen/uikit/utils';

export interface EmptyStateProps extends Omit<
  React.ComponentProps<'div'>,
  'title'
> {
  icon?: IconName;
  /** Drawn instead of the icon. */
  image?: React.ReactNode;
  title: React.ReactNode;
  /** Use `h1` when the state replaces the whole page. */
  titleAs?: 'h1' | 'h2' | 'p';
  description?: React.ReactNode;
  action?: React.ReactNode;
}

function EmptyState({
  icon,
  image,
  title,
  titleAs: Title = 'h2',
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        'flex flex-col items-center gap-2 px-6 py-14 text-center',
        className,
      )}
      {...props}
    >
      {image ??
        (icon && (
          <Icons name={icon} className="size-8 text-muted-foreground" />
        ))}
      <Title tabIndex={-1} className="text-lg font-semibold outline-none">
        {title}
      </Title>
      {description && (
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export { EmptyState };
