import { FolderDetailPage } from '@/features/vocabulary/pages/folder-detail-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(RouteEnum.FOLDER_DETAIL);

export default FolderDetailPage;
