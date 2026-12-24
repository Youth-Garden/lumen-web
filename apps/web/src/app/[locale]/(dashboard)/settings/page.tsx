import { SettingsPage } from '@/features/settings/pages/settings-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(RouteEnum.SETTINGS);

export default SettingsPage;
