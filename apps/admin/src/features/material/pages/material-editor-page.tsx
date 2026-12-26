import { useEffect, useMemo, useState } from 'react';
import { useBlocker } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useTranslations } from 'use-intl';

import { useKeyPress } from '@lumen/hooks';
import {
  Button,
  Input,
  Label,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { i18nText, Locale } from '@lumen/utils';

import { TranslationStatusBadge } from '@/features/vocabulary/components/translation-status-badge';
import type { AdminMaterialDetail } from '@/services/material';
import { TranslationStatus } from '@/services/vocabulary';
import { VersionConflictDialog } from '@/shared/components/dialogs/version-conflict-dialog';
import { ErrorView } from '@/shared/components/error-view';
import { PageHeader } from '@/shared/components/page-header';
import { Permission } from '@/shared/enums';
import { useCan, usePageTitle } from '@/shared/hooks';
import { isVersionConflictError } from '@/shared/utils/bulk-result';
import { useLanguageStore } from '@/store';

import { useAdminMaterialDetail, useUpdateAdminMaterial } from '../hooks';

interface MaterialDraft {
  titleEn: string;
  titleVi: string;
  descriptionEn: string;
  descriptionVi: string;
  sentenceTranslations: Record<string, string>;
}

const detailToDraft = (detail: AdminMaterialDetail): MaterialDraft => ({
  titleEn: i18nText(detail.title, Locale.EN),
  titleVi: i18nText(detail.title, Locale.VI),
  descriptionEn: detail.description
    ? i18nText(detail.description, Locale.EN)
    : '',
  descriptionVi: detail.description
    ? i18nText(detail.description, Locale.VI)
    : '',
  sentenceTranslations: Object.fromEntries(
    detail.sentences.map((sentence) => [sentence.id, sentence.translation]),
  ),
});

interface MaterialEditorPageProps {
  materialId: string;
}

export function MaterialEditorPage({ materialId }: MaterialEditorPageProps) {
  const t = useTranslations('Material');
  const locale = useLanguageStore((state) => state.locale);
  const can = useCan();

  const detailQuery = useAdminMaterialDetail(materialId);
  const updateMutation = useUpdateAdminMaterial(materialId);
  const detail = detailQuery.data ?? null;

  const [draft, setDraft] = useState<MaterialDraft | null>(null);
  const [initialSnapshot, setInitialSnapshot] = useState<string>('');
  const [conflictOpen, setConflictOpen] = useState(false);

  usePageTitle(
    detail ? i18nText(detail.title, locale) || t('title') : t('title'),
  );

  useEffect(() => {
    if (!detail) return;
    const nextDraft = detailToDraft(detail);
    setDraft(nextDraft);
    setInitialSnapshot(JSON.stringify(nextDraft));
  }, [detail]);

  const isDirty = useMemo(
    () => Boolean(draft && JSON.stringify(draft) !== initialSnapshot),
    [draft, initialSnapshot],
  );

  const readOnly = !can(Permission.MATERIAL_UPDATE);
  const isApproved =
    detail?.translationStatus === TranslationStatus.HUMAN_REVIEWED;

  useBlocker({
    shouldBlockFn: () => {
      if (!isDirty) return false;
      return !window.confirm(t('editor.unsavedLeaveConfirm'));
    },
    enableBeforeUnload: isDirty,
  });

  const submitUpdate = async (approve: boolean) => {
    if (!detail || !draft || readOnly) return;
    try {
      await updateMutation.mutateAsync({
        title: {
          en: draft.titleEn.trim(),
          vi: draft.titleVi.trim(),
        },
        description:
          draft.descriptionEn.trim() || draft.descriptionVi.trim()
            ? {
                en: draft.descriptionEn.trim(),
                vi: draft.descriptionVi.trim(),
              }
            : null,
        sentences: detail.sentences.map((sentence) => ({
          id: sentence.id,
          vi: (draft.sentenceTranslations[sentence.id] ?? '').trim(),
        })),
        approve,
        version: detail.version,
      });
      setInitialSnapshot(JSON.stringify(draft));
      toast.success(approve ? t('editor.approved') : t('editor.saved'));
    } catch (error) {
      if (isVersionConflictError(error)) {
        setConflictOpen(true);
      }
    }
  };

  useKeyPress(
    's',
    (event) => {
      if (!isDirty || readOnly) return;
      event.preventDefault();
      void submitUpdate(false);
    },
    { modifierKeys: { ctrlOrMeta: true }, ignoreInputElements: false },
  );

  if (detailQuery.isLoading || !draft) {
    return (
      <div className="max-w-4xl space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (detailQuery.error || !detail) {
    return <ErrorView onRetry={() => void detailQuery.refetch()} />;
  }

  return (
    <div className="max-w-4xl space-y-6 pb-24">
      <PageHeader
        title={
          i18nText(detail.title, locale) || i18nText(detail.title, Locale.EN)
        }
        actions={
          <div className="flex items-center gap-2">
            <TranslationStatusBadge status={detail.translationStatus} />
            {!readOnly && !isApproved && !isDirty && (
              <Button
                type="button"
                size="compact"
                disabled={updateMutation.isPending}
                onClick={() => void submitUpdate(true)}
              >
                <Icons name="check" className="size-4" />
                {t('editor.approveLesson')}
              </Button>
            )}
          </div>
        }
      />

      <p className="text-xs text-muted-foreground">
        {t('editor.readOnlyTranscriptNotice')}
      </p>

      {!readOnly && !isApproved && isDirty && (
        <p className="text-xs text-muted-foreground">
          {t('editor.saveBeforeApproveNotice')}
        </p>
      )}

      {detail.audioUrl && (
        <div className="space-y-1.5">
          <Label>{t('editor.audioLabel')}</Label>
          <audio controls src={detail.audioUrl} className="w-full max-w-md" />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="material-title-en">{t('editor.titleEn')}</Label>
          <Input
            id="material-title-en"
            lang="en"
            size="compact"
            disabled={readOnly}
            value={draft.titleEn}
            className="text-base md:text-sm"
            onChange={(event) =>
              setDraft({ ...draft, titleEn: event.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="material-title-vi">{t('editor.titleVi')}</Label>
          <Input
            id="material-title-vi"
            lang="vi"
            size="compact"
            disabled={readOnly}
            value={draft.titleVi}
            className="text-base md:text-sm"
            onChange={(event) =>
              setDraft({ ...draft, titleVi: event.target.value })
            }
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="material-desc-en">{t('editor.descriptionEn')}</Label>
          <Input
            id="material-desc-en"
            lang="en"
            size="compact"
            disabled={readOnly}
            value={draft.descriptionEn}
            className="text-base md:text-sm"
            onChange={(event) =>
              setDraft({ ...draft, descriptionEn: event.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="material-desc-vi">{t('editor.descriptionVi')}</Label>
          <Input
            id="material-desc-vi"
            lang="vi"
            size="compact"
            disabled={readOnly}
            value={draft.descriptionVi}
            className="text-base md:text-sm"
            onChange={(event) =>
              setDraft({ ...draft, descriptionVi: event.target.value })
            }
          />
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-foreground">
          {t('editor.sentencesHeading')}
        </h2>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead>{t('editor.transcriptColumn')}</TableHead>
              <TableHead>{t('editor.translationColumn')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {detail.sentences.map((sentence, index) => (
              <TableRow key={sentence.id}>
                <TableCell className="text-xs tabular-nums text-muted-foreground">
                  {index + 1}
                </TableCell>
                <TableCell lang="en" className="text-sm text-foreground">
                  {sentence.text}
                </TableCell>
                <TableCell>
                  <Input
                    lang="vi"
                    size="compact"
                    disabled={readOnly}
                    aria-label={t('editor.sentenceTranslationAria', {
                      index: index + 1,
                    })}
                    value={draft.sentenceTranslations[sentence.id] ?? ''}
                    className="text-base md:text-sm"
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        sentenceTranslations: {
                          ...draft.sentenceTranslations,
                          [sentence.id]: event.target.value,
                        },
                      })
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      {isDirty && !readOnly && (
        <div className="sticky bottom-0 z-20 flex items-center justify-between gap-2 border-t border-border bg-background/95 py-3 backdrop-blur">
          <span className="text-sm font-medium text-foreground">
            {t('editor.unsavedChanges')}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="compact"
              disabled={updateMutation.isPending}
              onClick={() => {
                const reset = detailToDraft(detail);
                setDraft(reset);
                setInitialSnapshot(JSON.stringify(reset));
              }}
            >
              {t('editor.discard')}
            </Button>
            <Button
              type="button"
              size="compact"
              disabled={updateMutation.isPending}
              onClick={() => void submitUpdate(false)}
            >
              {t('editor.save')}
            </Button>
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
    </div>
  );
}
