import { FolderListPage } from '@/features/vocabulary/pages/folder-list-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(RouteEnum.VOCABULARY);

export default FolderListPage;
