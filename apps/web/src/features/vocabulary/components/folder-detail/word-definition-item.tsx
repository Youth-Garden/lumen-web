'use client';

import { useTranslations } from 'next-intl';

import {
  WordRelationType,
  type VocabularyDefinition,
  type WordRelation,
} from '@/services/vocabulary';
import { useLocale } from '@/shared/hooks';
import { Locale, getSecondaryI18nText, i18nText } from '@lumen/utils';
import { normalizePartOfSpeech } from '@/shared/utils';

import { DefinitionPronunciationRow } from './definition-pronunciation-row';
import { RelationBadge } from './relation-badge';

function renderHighlightedSentence(sentence: string, term: string) {
  if (!sentence || !term) return sentence;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = sentence.split(regex);
  if (parts.length === 1) return sentence;

  return parts.map((part, index) =>
    regex.test(part) ? (
      <span key={index} className="font-bold text-primary-strong">
        {part}
      </span>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

interface WordDefinitionItemProps {
  definition: VocabularyDefinition;
  term: string;
  onNavigateRelation: (relation: WordRelation) => void;
}

export function WordDefinitionItem({
  definition,
  term,
  onNavigateRelation,
}: WordDefinitionItemProps) {
  const t = useTranslations('Vocabulary.Folders');
  const locale = useLocale();

  const primaryText = i18nText(definition.definition, locale);
  const secondaryText = getSecondaryI18nText(definition.definition, locale);

  const partOfSpeech = normalizePartOfSpeech(definition.partOfSpeech);

  const synonyms = (definition.relations || [])
    .filter((r) => r.relationType === WordRelationType.SYNONYM)
    .slice(0, 8);
  const antonyms = (definition.relations || [])
    .filter((r) => r.relationType === WordRelationType.ANTONYM)
    .slice(0, 8);

  return (
    <div className="space-y-2">
      {partOfSpeech && (
        <p className="text-xs font-semibold italic text-muted-foreground uppercase tracking-wide">
          {partOfSpeech}
        </p>
      )}

      {definition.pronunciation && (
        <DefinitionPronunciationRow
          term={term}
          pronunciation={definition.pronunciation}
        />
      )}

      {primaryText && (
        <p className="text-base font-bold text-primary-strong leading-snug">
          {primaryText}
        </p>
      )}

      {secondaryText && secondaryText !== primaryText && (
        <p className="text-sm text-foreground/90 leading-relaxed">
          {secondaryText}
        </p>
      )}

      {synonyms.length > 0 && (
        <div className="pt-1.5 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            {t('synonyms')}:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {synonyms.map((rel) => (
              <RelationBadge
                key={rel.id}
                relation={rel}
                onClick={onNavigateRelation}
              />
            ))}
          </div>
        </div>
      )}

      {antonyms.length > 0 && (
        <div className="pt-1.5 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            {t('antonyms')}:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {antonyms.map((rel) => (
              <RelationBadge
                key={rel.id}
                relation={rel}
                onClick={onNavigateRelation}
              />
            ))}
          </div>
        </div>
      )}

      {definition.examples.length > 0 && (
        <div className="mt-3 space-y-2.5">
          <p className="text-xs font-medium italic text-muted-foreground">
            {t('examples')}:
          </p>
          {Array.from(
            new Map(
              definition.examples.map((ex) => [
                i18nText(ex.sentence, Locale.EN).toLowerCase().trim(),
                ex,
              ]),
            ).values(),
          ).map((example) => {
            const sentenceEn = i18nText(example.sentence, Locale.EN);
            const nativeSentence = i18nText(example.sentence, locale);

            return (
              <div key={example.id} className="space-y-0.5">
                <p className="text-sm font-medium text-foreground leading-normal">
                  {renderHighlightedSentence(sentenceEn, term)}
                </p>
                {nativeSentence &&
                  nativeSentence.toLowerCase().trim() !==
                    sentenceEn.toLowerCase().trim() && (
                    <p className="text-sm text-muted-foreground leading-normal">
                      {nativeSentence}
                    </p>
                  )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
