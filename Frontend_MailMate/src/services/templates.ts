import api from '../lib/api';

export interface Template {
    id: string;
    name: string;
    html?: string;
    images?: string[];
    created_by: string;
    created_at: string;
}

export interface TemplateCreatePayload {
    name: string;
    html: string;
    images?: string[];
}

export interface TemplateUpdatePayload {
    name?: string;
    html?: string;
    images?: string[];
}

export const templateService = {
    listTemplates: async (skip = 0, limit = 50): Promise<Template[]> => {
        const response = await api.get<Template[]>('/templates/', {
            params: { skip, limit },
        });
        return response.data;
    },

    getTemplate: async (id: string): Promise<Template> => {
        const response = await api.get<Template>(`/templates/${id}`);
        return response.data;
    },

    createTemplate: async (payload: TemplateCreatePayload): Promise<Template> => {
        const response = await api.post<Template>('/templates/', payload);
        return response.data;
    },

    updateTemplate: async (id: string, payload: TemplateUpdatePayload): Promise<Template> => {
        const response = await api.put<Template>(`/templates/${id}`, payload);
        return response.data;
    },

    deleteTemplate: async (id: string): Promise<void> => {
        await api.delete(`/templates/${id}`);
    },

    uploadTemplate: async (file: File, name: string, segment: string): Promise<Template> => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', name);
        formData.append('segment', segment);

        const response = await api.post<Template>('/templates/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }
};
