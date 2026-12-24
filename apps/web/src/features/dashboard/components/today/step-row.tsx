import type { ReactNode } from 'react';

interface StepRowProps {
  title: string;
  note: string;
  image?: ReactNode;
  action?: ReactNode;
}

export function StepRow({ title, note, image, action }: StepRowProps) {
  return (
    <div className="flex min-h-9 items-center gap-4">
      {image}
      <div className="min-w-0 flex-1">
        <h2 className="text-sm font-bold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{note}</p>
      </div>
      {action}
    </div>
  );
}
