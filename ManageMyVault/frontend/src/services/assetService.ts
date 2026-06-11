import api from './api';

export const assetService = {
  getTypes: async () => {
    const res = await api.get('/assets/types');
    return res.data;
  },

  getByOrg: async (orgId: string) => {
    const res = await api.get(`/assets/org/${orgId}`);
    return res.data;
  },

  getByOrgAndType: async (orgId: string, typeSlug: string) => {
    const res = await api.get(`/assets/org/${orgId}/type/${typeSlug}`);
    return res.data;
  },
};
