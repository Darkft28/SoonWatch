import apiClient from './client';
import { Folder } from '../types';

export interface CreateFolderPayload {
  name: string;
  parentId?: string | null;
  color?: string;
  icon?: string;
}

export interface UpdateFolderPayload {
  name?: string;
  color?: string;
  icon?: string;
  position?: number;
  parentId?: string | null;
}

export const foldersApi = {
  getAll: async (): Promise<Folder[]> => {
    const { data } = await apiClient.get<Folder[]>('/folders');
    return data;
  },

  create: async (payload: CreateFolderPayload): Promise<Folder> => {
    const { data } = await apiClient.post<Folder>('/folders', payload);
    return data;
  },

  update: async (id: string, payload: UpdateFolderPayload): Promise<Folder> => {
    const { data } = await apiClient.patch<Folder>(`/folders/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/folders/${id}`);
  },

  reorder: async (folders: Array<{ id: string; position: number }>): Promise<void> => {
    await apiClient.post('/folders/reorder', { folders });
  },
};
