'use client';

import { Badge, Button } from '@lumen/uikit/components';

import type { WordRelation } from '@/services/vocabulary';

export function RelationBadge({
  relation,
  onClick,
}: {
  relation: WordRelation;
  onClick: (rel: WordRelation) => void;
}) {
  const isInteractive = Boolean(relation.targetWordId);

  if (!isInteractive) {
    return (
      <Badge variant="subtle" size="sm">
        {relation.targetTerm}
      </Badge>
    );
  }

  return (
    <Button
      variant="secondary"
      size="xs"
      onClick={() => onClick(relation)}
      className="h-6 px-2 text-xs font-medium gap-1 rounded-md"
    >
      <span>{relation.targetTerm}</span>
      <span className="text-[10px] opacity-70">↗</span>
    </Button>
  );
}
