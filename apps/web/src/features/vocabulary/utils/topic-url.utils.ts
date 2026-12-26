import { RouteEnum } from '@/shared/constants';
import { formatUrl } from '@lumen/shared-api';

export interface DecodedTopicParam {
  topicName: string;
  isMalformed: boolean;
}

export function buildTopicDetailUrl(
  folderId: string,
  topicIdentifier: string,
): string {
  return formatUrl(RouteEnum.FOLDER_TOPIC_DETAIL, {
    id: folderId,
    topic: encodeURIComponent(topicIdentifier.trim()),
  });
}

export function decodeTopicParam(rawTopic: string): DecodedTopicParam {
  if (!rawTopic) {
    return { topicName: '', isMalformed: false };
  }

  try {
    return {
      topicName: decodeURIComponent(rawTopic),
      isMalformed: false,
    };
  } catch {
    return {
      topicName: rawTopic,
      isMalformed: true,
    };
  }
}
