import { api } from './api';

interface UploadResponse { url: string; }

export const uploadEventImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.upload<UploadResponse>('/uploads/event-image', formData);
  return (res as any).url || (res as any).data?.url || '';
};

export const uploadProfileImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.upload<UploadResponse>('/uploads/profile-image', formData);
  return (res as any).url || (res as any).data?.url || '';
};
