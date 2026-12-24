import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';

import { ROUTE_METADATA_KEYS, RouteEnum } from '../../constants';
import { Locale } from '../../types/i18n';
import en from '../messages/en.json';
import vietnamese from '../messages/vi.json';
import { createRouteMetadata, getRootMetadata } from '../metadata';

const messages = { [Locale.EN]: en, [Locale.VI]: vietnamese };

vi.mock('next-intl/server', () => ({
  getTranslations: async ({
    locale,
    namespace,
  }: {
    locale: Locale;
    namespace: 'Metadata';
  }) =>
    createTranslator({
      locale,
      namespace,
      messages: messages[locale],
      onError: (error) => {
        throw error;
      },
    }),
}));

const inLocale = (locale: Locale) => ({ params: Promise.resolve({ locale }) });

describe('route metadata', () => {
  it('should follow the language of the page', async () => {
    const generate = createRouteMetadata(RouteEnum.SETTINGS);

    expect((await generate(inLocale(Locale.VI))).title).toBe('Cài đặt');
    expect((await generate(inLocale(Locale.EN))).title).toBe('Settings');
  });

  it('should have a translated title and description for every route', async () => {
    const routes = Object.keys(
      ROUTE_METADATA_KEYS,
    ) as (keyof typeof ROUTE_METADATA_KEYS)[];

    for (const route of routes) {
      const generate = createRouteMetadata(route);
      const english = await generate(inLocale(Locale.EN));
      const translated = await generate(inLocale(Locale.VI));
      expect(translated.title).not.toBe(english.title);
      expect(translated.description).not.toBe(english.description);
    }
  });

  it('should translate the default description', async () => {
    expect(await getRootMetadata(inLocale(Locale.VI))).toEqual({
      title: 'Lumen',
      description: vietnamese.Metadata.description,
    });
  });
});
