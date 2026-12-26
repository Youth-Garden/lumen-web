'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useState } from 'react';

import { getHttpStatus } from '@lumen/shared-api';
import {
  Badge,
  Button,
  IconButton,
  ScrollArea,
  Sheet,
  SheetClose,
  SheetContent,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { usePortal, type PortalProps } from '@lumen/uikit/portal';

import { useRecordReviews, useResetWord } from '@/features/study/hooks';
import { createReviewId } from '@/features/study/utils/offline-review-queue';
import {
  ConfirmRemoveWordDialog,
  type ConfirmRemoveWordData,
} from '@/features/vocabulary/components/dialogs/confirm-remove-word-dialog';
import {
  SaveToFolderSheet,
  type SaveToFolderData,
} from '@/features/vocabulary/components/dialogs/save-to-folder-sheet';
import { MasteryFlowerBadge } from '@/features/vocabulary/components/mastery/mastery-flower-badge';
import { IntroAnswer, ReviewKind } from '@/services/study';
import {
  WordRelationType,
  vocabularyService,
  type VocabularyWord,
  type WordMemory,
  type WordRelation,
} from '@/services/vocabulary';

import { RelationBadge } from './relation-badge';
import { WordDefinitionItem } from './word-definition-item';
import { WordPronunciationButtons } from './word-pronunciation-buttons';

const HTTP_NOT_FOUND = 404;

export interface WordDetailData extends VocabularyWord {
  /** The word was opened from a folder that the learner can edit. */
  isRemovable?: boolean;
}

export function WordDetailSheet({
  isOpen,
  onDismiss,
  data: initialWord,
}: PortalProps<WordDetailData>) {
  const t = useTranslations('Vocabulary.Folders');
  const { mutate: recordReviews, isPending: isMarkingKnown } =
    useRecordReviews();
  const { mutate: resetWord, isPending: isResetting } = useResetWord();
  const isPending = isMarkingKnown || isResetting;
  const [presentSaveToFolder] = usePortal<SaveToFolderData>(SaveToFolderSheet);
  const [presentRemoveWord] = usePortal<ConfirmRemoveWordData>(
    ConfirmRemoveWordDialog,
  );

  const [historyStack, setHistoryStack] = useState<WordDetailData[]>([]);
  const [memoryOverrides, setMemoryOverrides] = useState<
    Record<string, WordMemory | undefined>
  >({});

  useEffect(() => {
    if (initialWord) {
      setHistoryStack([initialWord]);
    }
  }, [initialWord?.id, initialWord?.flashcardId, initialWord]);

  const activeWord = historyStack[historyStack.length - 1] || initialWord;

  const flashcardId = activeWord?.flashcardId;
  const wordId = activeWord?.wordId || activeWord?.id;
  const overrideMemory = wordId ? memoryOverrides[wordId] : undefined;
  const displayedLevel =
    overrideMemory?.level ??
    activeWord?.memory?.level ??
    activeWord?.level ??
    0;
  const displayedIsWilted =
    overrideMemory?.isDue ??
    activeWord?.memory?.isDue ??
    activeWord?.isWilted ??
    false;
  const hasPassedFirstLevel = displayedLevel >= 1;

  const handleResetWord = () => {
    if (!wordId) return;
    resetWord(wordId, {
      onSuccess: (response) => {
        if (response.data?.memory) {
          setMemoryOverrides((current) => ({
            ...current,
            [wordId]: response.data.memory,
          }));
        }
      },
      onError: (error) => {
        if (getHttpStatus(error) === HTTP_NOT_FOUND) onDismiss?.();
      },
    });
  };

  const handleMarkKnown = () => {
    if (!wordId) return;
    const now = new Date().toISOString();
    recordReviews(
      {
        sentAt: now,
        reviews: [
          {
            id: createReviewId(),
            wordId,
            reviewedAt: now,
            kind: ReviewKind.INTRO,
            answer: IntroAnswer.KNOWN,
          },
        ],
      },
      {
        onSuccess: (response) => {
          const memory = response.data?.results?.[0]?.memory;
          if (memory) {
            setMemoryOverrides((current) => ({ ...current, [wordId]: memory }));
          }
        },
        onError: (error) => {
          if (getHttpStatus(error) === HTTP_NOT_FOUND) onDismiss?.();
        },
      },
    );
  };

  const handleNavigateRelation = async (relation: WordRelation) => {
    if (!relation.targetWordId) return;
    try {
      const res = await vocabularyService.getWord(relation.targetWordId);
      if (res?.data) {
        setHistoryStack((prev) => [...prev, res.data]);
      }
    } catch {
      // Automatic service level error toast
    }
  };

  const handleBack = () => {
    setHistoryStack((prev) =>
      prev.length > 1 ? prev.slice(0, prev.length - 1) : prev,
    );
  };

  const wordLevelRelated = (activeWord?.relations || [])
    .filter(
      (rel) =>
        rel.relationType === WordRelationType.RELATED || !rel.definitionId,
    )
    .slice(0, 8);

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onDismiss?.();
      }}
    >
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="w-full max-w-lg mx-auto rounded-t-3xl max-h-[88dvh] sm:max-h-[85vh] gap-0 p-0 border-t border-border/60 shadow-2xl"
      >
        <ScrollArea className="overflow-y-auto max-h-[88dvh] sm:max-h-[85vh]">
          <div className="flex items-center gap-3.5 px-6 pt-6 pb-2">
            {historyStack.length > 1 && (
              <IconButton
                type="button"
                className="shrink-0 mr-1"
                onClick={handleBack}
                title={t('backToPreviousWord')}
                aria-label={t('backToPreviousWord')}
              >
                <Icons name="arrow-left" className="h-4 w-4" />
              </IconButton>
            )}
            <MasteryFlowerBadge
              level={displayedLevel}
              isWilted={displayedIsWilted}
              size={48}
            />
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground font-heading">
              {activeWord?.term ?? ''}
            </h2>
            {activeWord?.cefrLevel && (
              <Badge variant="subtle" size="sm" className="uppercase">
                {activeWord.cefrLevel}
              </Badge>
            )}
            <div className="flex-1" />
            <div className="flex items-center gap-1">
              <IconButton
                type="button"
                className="shrink-0"
                onClick={() =>
                  presentSaveToFolder({
                    wordId: activeWord?.wordId || activeWord?.id || '',
                    term: activeWord?.term,
                  })
                }
                title={t('saveToFolder')}
                aria-label={t('saveToFolder')}
              >
                <Icons name="folder-plus" className="h-4 w-4" />
              </IconButton>
              {activeWord?.isRemovable && flashcardId && (
                <IconButton
                  type="button"
                  className="shrink-0"
                  onClick={() =>
                    presentRemoveWord({
                      flashcardId,
                      term: activeWord.term,
                      onSuccess: onDismiss,
                    })
                  }
                  title={t('removeWord')}
                  aria-label={t('removeWord')}
                >
                  <Icons name="trash-2" className="h-4 w-4" />
                </IconButton>
              )}
              <SheetClose />
            </div>
          </div>

          {activeWord && (
            <div className="flex justify-between gap-4 px-6 pt-2 pb-4">
              <WordPronunciationButtons word={activeWord} />

              {flashcardId &&
                (hasPassedFirstLevel ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleResetWord}
                    disabled={isPending}
                  >
                    {t('markUnknown')}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={handleMarkKnown}
                    disabled={isPending}
                  >
                    {t('markKnown')}
                  </Button>
                ))}
            </div>
          )}

          {activeWord?.imageUrl && (
            <div className="flex justify-center px-6 my-3">
              <div className="relative w-44 h-44 rounded-2xl overflow-hidden shadow-xs border border-border/40">
                <Image
                  src={activeWord.imageUrl}
                  alt=""
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
            </div>
          )}

          <div className="px-6 pb-8 space-y-6">
            {activeWord?.definitions.map((definition) => (
              <WordDefinitionItem
                key={definition.id}
                definition={definition}
                term={activeWord.term}
                onNavigateRelation={handleNavigateRelation}
              />
            ))}

            {wordLevelRelated.length > 0 && (
              <div className="pt-4 border-t border-border/40 space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {t('relatedWords')}:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {wordLevelRelated.map((rel) => (
                    <RelationBadge
                      key={rel.id}
                      relation={rel}
                      onClick={handleNavigateRelation}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
