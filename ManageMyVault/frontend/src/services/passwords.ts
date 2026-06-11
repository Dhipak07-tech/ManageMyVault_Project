import api from './api';

export interface PasswordResponseDto {
  id: string;
  accountId: string;
  orgId?: string;
  folderId?: string;
  name: string;
  username?: string;
  url?: string;
  tags: string[];
  category?: string;
  passwordStrength: number;
  isPersonal: boolean;
  isGlobal: boolean;
  isFavourite: boolean;
  isArchived: boolean;
  lastRotatedAt?: string;
  rotationIntervalDays?: number;
  nextRotationAt?: string;
  autoRotateEnabled: boolean;
  requireReason: boolean;
  createdAt: string;
  updatedAt: string;
  hasNotes: boolean;
  hasOtp: boolean;
  orgName?: string;
  ownerName?: string;
  linkedAssets?: string[];
  status?: string;
}

export interface RevealPasswordResponse {
  value: string;
  notes?: string;
  otpSecret?: string;
  expiresInSeconds: number;
}

export interface GeneratePasswordResponse {
  passwords: { value: string; strength: number }[];
}

export interface ShareLinkResponse {
  linkId: string;
  token: string;
  pin?: string;
  shareUrl: string;
  expiresAt?: string;
  maxViews?: number;
}

export interface SharedPasswordResponse {
  name: string;
  username?: string;
  url?: string;
  value: string;
  notes?: string;
  expiresInSeconds: number;
}

export const passwordApi = {
  getAllVisible: async (orgIds?: string[]) => {
    const params = orgIds && orgIds.length ? { orgIds: orgIds.join(',') } : {};
    const response = await api.get<PasswordResponseDto[]>('/passwords', { params });
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post<PasswordResponseDto>('/passwords', data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await api.put<PasswordResponseDto>(`/passwords/${id}`, data);
    return response.data;
  },

  reveal: async (id: string, reason?: string) => {
    const response = await api.post<RevealPasswordResponse>(`/passwords/${id}/reveal`, { reason });
    return response.data;
  },

  rotate: async (id: string, newPassword?: string) => {
    const response = await api.post<PasswordResponseDto>(`/passwords/${id}/rotate`, { newPassword });
    return response.data;
  },

  generate: async (options: any) => {
    const response = await api.post<GeneratePasswordResponse>('/passwords/generate', options);
    return response.data;
  },

  createShareLink: async (id: string, data: any) => {
    const response = await api.post<ShareLinkResponse>(`/passwords/${id}/share`, data);
    return response.data;
  },

  accessShareLink: async (token: string, pin?: string) => {
    const response = await api.post<SharedPasswordResponse>(`/share/${token}`, { pin });
    return response.data;
  },

  linkEntity: async (passwordId: string, entityType: string, entityId: string) => {
    const response = await api.post(`/passwords/${passwordId}/links`, { entityType, entityId });
    return response.data;
  },

  unlinkEntity: async (passwordId: string, entityType: string, entityId: string) => {
    await api.delete(`/passwords/${passwordId}/links/${entityType}/${entityId}`);
  },

  getPasswordLinks: async (passwordId: string) => {
    const response = await api.get(`/passwords/${passwordId}/links`);
    return response.data;
  },

  getLinkedPasswords: async (entityType: string, entityId: string) => {
    const response = await api.get(`/passwords/links/${entityType}/${entityId}`);
    return response.data;
  },
};
