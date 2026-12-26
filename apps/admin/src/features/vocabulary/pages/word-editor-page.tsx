import { useEffect, useMemo, useState } from 'react';
import { useBlocker, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useTranslations } from 'use-intl';

import { useKeyPress } from '@lumen/hooks';
import { getApiErrorCode } from '@lumen/shared-api';
import {
  Badge,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { i18nText } from '@lumen/utils';

import {
  CefrLevel,
  VocabularyErrorCode,
  type AdminWordDetail,
} from '@/services/vocabulary';
import { ConfirmActionDialog } from '@/shared/components/dialogs/confirm-action-dialog';
import { VersionConflictDialog } from '@/shared/components/dialogs/version-conflict-dialog';
import { ErrorView } from '@/shared/components/error-view';
import { PageHeader } from '@/shared/components/page-header';
import { Permission, RouteEnum } from '@/shared/enums';
import { useCan, usePageTitle } from '@/shared/hooks';
import {
  isDeleteImpactChangedError,
  isVersionConflictError,
} from '@/shared/utils/bulk-result';
import {
  DEFAULT_TABLE_LIMIT,
  DEFAULT_TABLE_PAGE,
} from '@/shared/utils/table-search';
import { useLanguageStore } from '@/store';

import { DefinitionEditorCard } from '../components/definition-editor-card';
import { WordMediaSection } from '../components/word-media-section';
import {
  useAdminWordDetail,
  useAdminWordImpact,
  useBulkDeleteWords,
  useCreateAdminWord,
  useUpdateAdminWord,
} from '../hooks';
import {
  createEmptyDefinitionDraft,
  createEmptyWordDraft,
  draftToWordPayload,
  hasFirstDefinitionPronunciationError,
  willTriggerSeedContentExclusion,
  wordDetailToDraft,
  type WordEditorDraft,
} from '../utils/word-editor.utils';

interface WordEditorPageProps {
  wordId?: string;
}

const LEVELS = Object.values(CefrLevel);

export function WordEditorPage({ wordId }: WordEditorPageProps) {
  const isNew = !wordId;
  const t = useTranslations('Vocabulary');
  const locale = useLanguageStore((state) => state.locale);
  const can = useCan();
  const navigate = useNavigate();

  const detailQuery = useAdminWordDetail(wordId ?? null);
  const createMutation = useCreateAdminWord();
  const updateMutation = useUpdateAdminWord(wordId ?? '');
  const deleteMutation = useBulkDeleteWords();

  const [draft, setDraft] = useState<WordEditorDraft>(createEmptyWordDraft);
  const [initialSnapshot, setInitialSnapshot] = useState<string>(() =>
    JSON.stringify(createEmptyWordDraft()),
  );
  const [termError, setTermError] = useState<string | null>(null);
  const [conflictOpen, setConflictOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteImpactChanged, setDeleteImpactChanged] = useState(false);

  const wordDetail: AdminWordDetail | null = detailQuery.data ?? null;
  const impactQuery = useAdminWordImpact(wordId ?? null, deleteOpen);

  usePageTitle(
    isNew
      ? t('editor.newTitle')
      : wordDetail?.term
        ? wordDetail.term
        : t('editor.editTitle'),
  );

  useEffect(() => {
    if (!wordDetail) return;
    const nextDraft = wordDetailToDraft(wordDetail);
    setDraft(nextDraft);
    setInitialSnapshot(JSON.stringify(nextDraft));
    setTermError(null);
  }, [wordDetail]);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== initialSnapshot,
    [draft, initialSnapshot],
  );

  const readOnly = isNew
    ? !can(Permission.VOCABULARY_CREATE)
    : !can(Permission.VOCABULARY_UPDATE);
  const canDelete = !isNew && can(Permission.VOCABULARY_DELETE);

  const firstDefPronError = hasFirstDefinitionPronunciationError(
    draft.definitions,
  );
  const showSeedWarning = willTriggerSeedContentExclusion(
    wordDetail,
    draft.definitions,
  );

  useBlocker({
    shouldBlockFn: () => {
      if (!isDirty) return false;
      return !window.confirm(t('editor.unsavedLeaveConfirm'));
    },
    enableBeforeUnload: isDirty,
  });

  const handleSave = async () => {
    if (readOnly || firstDefPronError) return;
    if (!draft.term.trim()) {
      setTermError(t('editor.termRequired'));
      return;
    }
    setTermError(null);

    try {
      if (isNew) {
        const created = await createMutation.mutateAsync(
          draftToWordPayload(draft),
        );
        setInitialSnapshot(JSON.stringify(draft));
        toast.success(t('editor.saved'));
        void navigate({
          to: RouteEnum.VOCABULARY_DETAIL,
          params: { wordId: created.id },
        });
      } else if (wordDetail) {
        await updateMutation.mutateAsync(
          draftToWordPayload(draft, wordDetail.version),
        );
        setInitialSnapshot(JSON.stringify(draft));
        toast.success(t('editor.saved'));
      }
    } catch (error) {
      if (isVersionConflictError(error)) {
        setConflictOpen(true);
        return;
      }
      if (getApiErrorCode(error) === VocabularyErrorCode.WORD_ALREADY_EXISTS) {
        setTermError(t('editor.termAlreadyExists'));
      }
    }
  };

  useKeyPress(
    's',
    (event) => {
      if (!isDirty || readOnly) return;
      event.preventDefault();
      void handleSave();
    },
    { modifierKeys: { ctrlOrMeta: true }, ignoreInputElements: false },
  );

  const handleDelete = async () => {
    if (!wordId || !impactQuery.data) return;
    try {
      await deleteMutation.mutateAsync({
        ids: [wordId],
        expectedLearners: impactQuery.data.learners,
      });
      setDeleteOpen(false);
      setInitialSnapshot(JSON.stringify(draft));
      toast.success(t('editor.deleted'));
      void navigate({
        to: RouteEnum.VOCABULARY,
        search: {
          search: '',
          page: DEFAULT_TABLE_PAGE,
          limit: DEFAULT_TABLE_LIMIT,
        },
      });
    } catch (error) {
      if (isDeleteImpactChangedError(error)) {
        setDeleteImpactChanged(true);
        void impactQuery.refetch();
      }
    }
  };

  const moveDefinition = (from: number, to: number) => {
    if (to < 0 || to >= draft.definitions.length) return;
    const next = [...draft.definitions];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setDraft({ ...draft, definitions: next });
  };

  if (!isNew && detailQuery.isLoading) {
    return (
      <div className="max-w-[720px] space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!isNew && detailQuery.error) {
    return <ErrorView onRetry={() => void detailQuery.refetch()} />;
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="max-w-[720px] space-y-8 pb-24">
      <PageHeader
        title={isNew ? t('editor.newTitle') : (wordDetail?.term ?? '')}
        actions={
          canDelete && (
            <Button
              type="button"
              variant="destructive"
              size="compact"
              onClick={() => {
                setDeleteImpactChanged(false);
                setDeleteOpen(true);
              }}
            >
              <Icons name="trash-2" className="size-4" />
              {t('editor.deleteWord')}
            </Button>
          )
        }
      />

      <section className="space-y-4">
        <h2 className="text-base font-semibold text-foreground">
          {t('editor.sections.word')}
        </h2>

        <div className="space-y-1.5">
          <Label htmlFor="word-term">{t('editor.fields.term')}</Label>
          <Input
            id="word-term"
            size="compact"
            disabled={readOnly}
            aria-invalid={Boolean(termError)}
            value={draft.term}
            className="text-base md:text-sm"
            onChange={(event) => {
              setDraft({ ...draft, term: event.target.value });
              setTermError(null);
            }}
          />
          {termError && (
            <p role="alert" className="text-xs text-destructive">
              {termError}
            </p>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="word-phonetic-us">
              {t('editor.fields.phoneticUs')}
            </Label>
            <Input
              id="word-phonetic-us"
              size="compact"
              disabled={readOnly}
              value={draft.phoneticUs}
              className="font-mono text-base md:text-sm"
              onChange={(event) =>
                setDraft({ ...draft, phoneticUs: event.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="word-phonetic-uk">
              {t('editor.fields.phoneticUk')}
            </Label>
            <Input
              id="word-phonetic-uk"
              size="compact"
              disabled={readOnly}
              value={draft.phoneticUk}
              className="font-mono text-base md:text-sm"
              onChange={(event) =>
                setDraft({ ...draft, phoneticUk: event.target.value })
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-40 space-y-1.5">
            <Label>{t('columns.level')}</Label>
            <Select
              value={draft.cefrLevel ?? 'NONE'}
              disabled={readOnly}
              onValueChange={(value) =>
                setDraft({
                  ...draft,
                  cefrLevel:
                    !value || value === 'NONE' ? null : (value as CefrLevel),
                })
              }
            >
              <SelectTrigger size="compact">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NONE">{t('filters.noLevel')}</SelectItem>
                {LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {wordDetail?.isCefrEstimated &&
            !draft.confirmCefrLevel &&
            !readOnly && (
              <Button
                type="button"
                variant="outline"
                size="compact"
                onClick={() => setDraft({ ...draft, confirmCefrLevel: true })}
              >
                <Icons name="check" className="size-4" />
                {t('editor.confirmEstimatedLevel')}
              </Button>
            )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            {t('editor.sections.definitions')}
          </h2>
          {!readOnly && draft.definitions.length < 20 && (
            <Button
              type="button"
              variant="outline"
              size="compact"
              onClick={() =>
                setDraft({
                  ...draft,
                  definitions: [
                    ...draft.definitions,
                    createEmptyDefinitionDraft(),
                  ],
                })
              }
            >
              <Icons name="plus" className="size-4" />
              {t('editor.addDefinition')}
            </Button>
          )}
        </div>

        <div className="space-y-6">
          {draft.definitions.map((definition, index) => (
            <DefinitionEditorCard
              key={definition.localKey}
              index={index}
              totalCount={draft.definitions.length}
              definition={definition}
              readOnly={readOnly}
              onChange={(nextDef) =>
                setDraft({
                  ...draft,
                  definitions: draft.definitions.map((item, idx) =>
                    idx === index ? nextDef : item,
                  ),
                })
              }
              onMoveUp={() => moveDefinition(index, index - 1)}
              onMoveDown={() => moveDefinition(index, index + 1)}
              onRemove={() =>
                setDraft({
                  ...draft,
                  definitions: draft.definitions.filter(
                    (_, idx) => idx !== index,
                  ),
                })
              }
            />
          ))}
        </div>
      </section>

      <WordMediaSection
        imageUrl={draft.imageUrl}
        audioUsUrl={draft.audioUsUrl}
        audioUkUrl={draft.audioUkUrl}
        readOnly={readOnly}
        onChangeImageUrl={(url) => setDraft({ ...draft, imageUrl: url })}
        onChangeAudioUsUrl={(url) => setDraft({ ...draft, audioUsUrl: url })}
        onChangeAudioUkUrl={(url) => setDraft({ ...draft, audioUkUrl: url })}
      />

      {wordDetail && wordDetail.folders.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-base font-semibold text-foreground">
            {t('editor.sections.folders')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {wordDetail.folders.map((folder) => (
              <Badge key={folder.id} variant="secondary" size="sm">
                {i18nText(folder.name, locale)}
                {folder.topicName
                  ? ` · ${i18nText(folder.topicName, locale)}`
                  : ''}
              </Badge>
            ))}
          </div>
        </section>
      )}

      {isDirty && !readOnly && (
        <div className="sticky bottom-0 z-20 space-y-2 border-t border-border bg-background/95 py-3 backdrop-blur">
          {showSeedWarning && (
            <p role="status" className="text-xs font-medium text-warning">
              {t('editor.seedExclusionWarning')}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-foreground">
              {t('editor.unsavedChanges')}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="compact"
                disabled={isSaving}
                onClick={() => {
                  const reset = wordDetail
                    ? wordDetailToDraft(wordDetail)
                    : createEmptyWordDraft();
                  setDraft(reset);
                  setInitialSnapshot(JSON.stringify(reset));
                  setTermError(null);
                }}
              >
                {t('editor.discard')}
              </Button>
              <Button
                type="button"
                size="compact"
                disabled={isSaving || firstDefPronError}
                onClick={() => void handleSave()}
              >
                {t('editor.save')}
              </Button>
            </div>
          </div>
        </div>
      )}

      <VersionConflictDialog
        open={conflictOpen}
        onOpenChange={setConflictOpen}
        isLoadingLatest={detailQuery.isFetching}
        onLoadLatest={() => {
          void detailQuery.refetch().then(() => setConflictOpen(false));
        }}
      />

      <ConfirmActionDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t('editor.deleteConfirmTitle', { term: wordDetail?.term ?? '' })}
        description={
          impactQuery.data
            ? t('deleteImpactDescription', {
                learners: impactQuery.data.learners,
                folders: impactQuery.data.folders,
              })
            : undefined
        }
        confirmLabel={t('editor.deleteWord')}
        requiredText={wordDetail?.term}
        isImpactLoading={impactQuery.isLoading}
        impactError={impactQuery.isError}
        impactChanged={deleteImpactChanged}
        isPending={deleteMutation.isPending}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
