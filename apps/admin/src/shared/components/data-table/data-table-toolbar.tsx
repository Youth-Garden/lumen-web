import { useEffect, useState, type ReactNode } from 'react';
import { useTranslations } from 'use-intl';

import { useDebounce } from '@lumen/hooks';
import {
  Button,
  IconButton,
  Input,
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';

import {
  MAX_SEARCH_LENGTH,
  normalizeSearchInput,
} from '@/shared/utils/table-search';

interface DataTableToolbarProps {
  search: string;
  onSearchChange: (search: string) => void;
  searchPlaceholder?: string;
  filtersSlot?: ReactNode;
  activeFilterCount: number;
  onClearFilters?: () => void;
}

const SEARCH_DEBOUNCE_MS = 300;

export function DataTableToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  filtersSlot,
  activeFilterCount,
  onClearFilters,
}: DataTableToolbarProps) {
  const t = useTranslations('Table');
  const [draft, setDraft] = useState(search);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debouncedDraft = useDebounce(draft, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    setDraft(search);
  }, [search]);

  useEffect(() => {
    const normalized = normalizeSearchInput(debouncedDraft);
    if (normalized !== search) {
      onSearchChange(normalized);
    }
  }, [debouncedDraft, search, onSearchChange]);

  const hasFilters = activeFilterCount > 0;

  return (
    <div className="flex min-h-11 flex-wrap items-center gap-2">
      <div className="relative w-full md:w-[280px]">
        <Icons
          name="search"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          size="compact"
          value={draft}
          maxLength={MAX_SEARCH_LENGTH}
          placeholder={searchPlaceholder ?? t('searchPlaceholder')}
          aria-label={searchPlaceholder ?? t('searchPlaceholder')}
          className="pl-9 pr-8 text-base md:text-sm"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && draft) {
              event.preventDefault();
              setDraft('');
              if (search) onSearchChange('');
            }
          }}
        />
        {draft && (
          <IconButton
            type="button"
            size="icon-compact"
            aria-label={t('clearSearch')}
            className="absolute top-1/2 right-1 -translate-y-1/2"
            onClick={() => {
              setDraft('');
              if (search) onSearchChange('');
            }}
          >
            <Icons name="x" className="size-3.5" />
          </IconButton>
        )}
      </div>

      {filtersSlot && (
        <>
          <div className="hidden flex-wrap items-center gap-2 md:flex">
            {filtersSlot}
          </div>

          <div className="md:hidden">
            <Button
              type="button"
              variant="outline"
              size="compact"
              aria-label={
                hasFilters
                  ? t('filtersActiveCount', { count: activeFilterCount })
                  : t('filters')
              }
              onClick={() => setFiltersOpen(true)}
            >
              <Icons name="sliders" className="size-4" />
              <span>{t('filters')}</span>
              {hasFilters && (
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-primary"
                />
              )}
            </Button>

            <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
              <SheetContent side="bottom" showCloseButton={false}>
                <SheetHeader className="flex-row items-center justify-between">
                  <SheetTitle>{t('filters')}</SheetTitle>
                  <SheetClose />
                </SheetHeader>
                <div className="flex flex-col gap-3 p-4">
                  {filtersSlot}
                  {hasFilters && onClearFilters && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="compact"
                      onClick={() => {
                        onClearFilters();
                        setFiltersOpen(false);
                      }}
                    >
                      {t('clearFilters')}
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </>
      )}

      {hasFilters && onClearFilters && (
        <Button
          type="button"
          variant="ghost"
          size="compact"
          onClick={onClearFilters}
        >
          {t('clearFilters')}
        </Button>
      )}
    </div>
  );
}
