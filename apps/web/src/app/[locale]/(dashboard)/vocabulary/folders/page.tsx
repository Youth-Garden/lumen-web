import { FolderSelectionPage } from '@/features/vocabulary/pages/folder-selection-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(RouteEnum.FOLDER_SELECTION);

export default FolderSelectionPage;
