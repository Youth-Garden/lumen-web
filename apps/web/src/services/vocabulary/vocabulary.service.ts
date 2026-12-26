import { CoreService } from '../core';
import { ApiEndpointEnum } from '@/shared/constants';
import { BaseResponse, Paging } from '@lumen/shared-api';
import { registry } from './vocabulary.registry';
import {
  CreateFlashcardPayload,
  CreateFolderPayload,
  Folder,
  FolderTopic,
  FolderWordsPage,
  UpdateFolderPayload,
  VocabularyOverview,
  VocabularyWord,
} from './vocabulary.types';

export class VocabularyService extends CoreService {
  listWords(params?: {
    page?: number;
    limit?: number;
    folderId?: string;
    search?: string;
    cefrLevel?: string;
  }): Promise<BaseResponse<Paging<VocabularyWord>>> {
    return this._get<Paging<VocabularyWord>>(
      ApiEndpointEnum.VOCABULARY_WORDS,
      params,
    );
  }

  getWord(id: string): Promise<BaseResponse<VocabularyWord>> {
    return this._get<VocabularyWord>(
      ApiEndpointEnum.VOCABULARY_WORD_DETAIL,
      undefined,
      {
        pathParams: { id },
      },
    );
  }

  listFolders(): Promise<BaseResponse<Folder[]>> {
    return this._get<Folder[]>(ApiEndpointEnum.VOCABULARY_FOLDERS);
  }

  getFolder(id: string): Promise<BaseResponse<Folder>> {
    return this._get<Folder>(
      ApiEndpointEnum.VOCABULARY_FOLDER_DETAIL,
      undefined,
      { pathParams: { id } },
    );
  }

  getFolderTopics(folderId: string): Promise<BaseResponse<FolderTopic[]>> {
    return this._get<FolderTopic[]>(
      ApiEndpointEnum.VOCABULARY_FOLDER_TOPICS,
      undefined,
      { pathParams: { id: folderId } },
    );
  }

  getAllTopics(params?: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<BaseResponse<FolderTopic[]>> {
    return this._get<FolderTopic[]>(ApiEndpointEnum.VOCABULARY_TOPICS, params);
  }

  getFolderWords(
    folderId: string,
    topic?: string,
    page = 1,
    limit = 50,
  ): Promise<BaseResponse<FolderWordsPage>> {
    return this._get<FolderWordsPage>(
      ApiEndpointEnum.VOCABULARY_FOLDER_WORDS,
      { topic, page, limit },
      { pathParams: { id: folderId } },
    );
  }

  createFolder(
    payload: CreateFolderPayload,
  ): Promise<BaseResponse<{ id: string }>> {
    return this._post<{ id: string }>(ApiEndpointEnum.VOCABULARY_FOLDERS, {
      name: payload.name,
      description: payload.description?.trim() || null,
    });
  }

  updateFolder(
    id: string,
    payload: UpdateFolderPayload,
  ): Promise<BaseResponse<void>> {
    return this._put<void>(ApiEndpointEnum.VOCABULARY_FOLDER_DETAIL, payload, {
      pathParams: { id },
    });
  }

  deleteFolder(id: string): Promise<BaseResponse<void>> {
    return this._delete<void>(
      ApiEndpointEnum.VOCABULARY_FOLDER_DETAIL,
      undefined,
      {
        pathParams: { id },
      },
    );
  }

  createFlashcard(
    payload: CreateFlashcardPayload,
  ): Promise<BaseResponse<{ id: string }>> {
    return this._post<{ id: string }>(
      ApiEndpointEnum.VOCABULARY_FLASHCARDS,
      payload,
    );
  }

  deleteFlashcard(id: string): Promise<BaseResponse<void>> {
    return this._delete<void>(
      ApiEndpointEnum.VOCABULARY_FLASHCARD_DETAIL,
      undefined,
      { pathParams: { id } },
    );
  }

  getOverview(): Promise<BaseResponse<VocabularyOverview>> {
    return this._get<VocabularyOverview>(ApiEndpointEnum.VOCABULARY_OVERVIEW);
  }
}

export const vocabularyService = VocabularyService.getInstance(registry);
