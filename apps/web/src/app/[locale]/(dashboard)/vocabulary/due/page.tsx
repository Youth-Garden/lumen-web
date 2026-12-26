import { DueWordsPage } from '@/features/vocabulary/pages/due-words-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(RouteEnum.VOCABULARY_DUE);

export default DueWordsPage;
