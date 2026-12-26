import { cn } from '@lumen/uikit/utils';
import Image from 'next/image';
import type { ReactNode } from 'react';

interface TaskCardProps {
  title: string;
  amount?: { value: string; unit: string };
  note: string;
  action: ReactNode;
  illustration?: string;
  isAlert?: boolean;
}

/** The only card and the only primary button of the page. */
export function TaskCard({
  title,
  amount,
  note,
  action,
  illustration,
  isAlert,
}: TaskCardProps) {
  return (
    <section
      role={isAlert ? 'alert' : undefined}
      aria-label={title}
      className="grid grid-cols-[minmax(0,1fr)_auto] content-start gap-x-4 gap-y-2 rounded-3xl bg-card p-5 md:min-h-58 md:grid-rows-[auto_1fr] md:p-7"
    >
      <div>
        <h2 className="text-xl font-bold text-foreground">{title}</h2>
        {amount && (
          <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
            <span className="text-5xl leading-none font-extrabold tracking-tight text-foreground tabular-nums">
              {amount.value}
            </span>
            <span className="text-sm text-muted-foreground">{amount.unit}</span>
          </p>
        )}
      </div>
      {illustration && (
        <Image
          src={illustration}
          alt=""
          width={176}
          height={152}
          priority
          className="h-auto w-23 self-start md:row-span-2 md:w-44 md:self-center"
        />
      )}
      <div
        className={cn(
          'col-span-2 flex flex-col items-start gap-3',
          illustration && 'md:col-span-1',
        )}
      >
        <p className="text-sm text-muted-foreground">{note}</p>
        {action}
      </div>
    </section>
  );
}
