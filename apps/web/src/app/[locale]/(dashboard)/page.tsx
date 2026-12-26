import { TodayPage } from '@/features/dashboard/pages/today-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(RouteEnum.DASHBOARD);

export default TodayPage;
