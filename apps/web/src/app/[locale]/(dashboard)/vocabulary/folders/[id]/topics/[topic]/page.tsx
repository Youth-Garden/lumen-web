import { TopicDetailPage } from '@/features/vocabulary/pages/topic-detail-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(
  RouteEnum.FOLDER_TOPIC_DETAIL,
);

export default TopicDetailPage;
