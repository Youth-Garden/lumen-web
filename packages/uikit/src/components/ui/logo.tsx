import { forwardRef } from 'react';
import { cn } from '../../utils';

export interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  showText?: boolean;
  iconSize?: number;
  textClassName?: string;
  iconClassName?: string;
}

export const Logo = forwardRef<HTMLDivElement, LogoProps>(
  (
    {
      className,
      showText = true,
      iconSize = 32,
      textClassName,
      iconClassName,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        className={cn('flex items-center gap-2', className)}
        {...props}
      >
        <svg
          viewBox="0 0 64 64"
          width={iconSize}
          height={iconSize}
          aria-hidden={showText ? true : undefined}
          role={showText ? undefined : 'img'}
          aria-label={showText ? undefined : 'Lumen'}
          className={cn('shrink-0', iconClassName)}
        >
          <path
            className="fill-primary-strong"
            d="M8 11A7 7 0 0 1 22 11V43H51A7 7 0 0 1 51 57H15A7 7 0 0 1 8 50Z"
          />
          <path
            className="fill-brand-light"
            d="M27 12.5Q27 9 30.5 9.2A28 28 0 0 1 55.8 34.5Q56 38 52.5 38H30.5Q27 38 27 34.5Z"
          />
        </svg>
        {showText && (
          <span
            className={cn(
              'font-bold text-xl tracking-tight text-foreground',
              textClassName,
            )}
          >
            Lumen
          </span>
        )}
      </div>
    );
  },
);

Logo.displayName = 'Logo';
