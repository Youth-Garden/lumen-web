import { RouteEnum } from './route';

export const DEFAULT_PAGE_TITLE = 'Lumen';

export const ROUTE_METADATA_KEYS = {
  [RouteEnum.DASHBOARD]: 'overview',
  [RouteEnum.VOCABULARY]: 'vocabulary',
  [RouteEnum.VOCABULARY_DUE]: 'dueWords',
  [RouteEnum.FOLDER_SELECTION]: 'folders',
  [RouteEnum.FOLDER_DETAIL]: 'folderDetail',
  [RouteEnum.FOLDER_TOPIC_DETAIL]: 'topicDetail',
  [RouteEnum.SETTINGS]: 'settings',
  [RouteEnum.LOGIN]: 'login',
  [RouteEnum.WELCOME]: 'welcome',
} as const satisfies Partial<Record<RouteEnum, string>>;
