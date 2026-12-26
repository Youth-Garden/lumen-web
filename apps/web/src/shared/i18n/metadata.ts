import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { DEFAULT_PAGE_TITLE, ROUTE_METADATA_KEYS } from '../constants';

interface LocaleParams {
  params: Promise<{ locale: string }>;
}

export async function getRootMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return { title: DEFAULT_PAGE_TITLE, description: t('description') };
}

export function createRouteMetadata(route: keyof typeof ROUTE_METADATA_KEYS) {
  const key = ROUTE_METADATA_KEYS[route];

  return async ({ params }: LocaleParams): Promise<Metadata> => {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: `Metadata.${key}` });
    return { title: t('title'), description: t('description') };
  };
}
