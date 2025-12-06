import api from '../lib/api';

export interface Campaign {
    id: string;
    name: string;
    subject: string;
    segment: string;
    status: string;
    created_at: string;
    send_at?: string;
    html_content?: string;
    template_id?: string;
}

export interface CampaignCreatePayload {
    name: string;
    subject: string;
    segment: string;
    template_id?: string;
    html_content?: string;
    send_at?: string;
}

export const campaignService = {
    getCampaigns: async (skip = 0, limit = 50): Promise<Campaign[]> => {
        const response = await api.get<Campaign[]>('/campaigns/', {
            params: { skip, limit },
        });
        return response.data;
    },

    getCampaign: async (id: string): Promise<Campaign> => {
        const response = await api.get<Campaign>(`/campaigns/${id}`);
        return response.data;
    },

    getCampaignPreview: async (id: string): Promise<string> => {
        const response = await api.get<{ html: string }>(`/campaigns/${id}/preview`);
        return response.data.html;
    },

    createCampaign: async (payload: any): Promise<Campaign> => {
        // Map frontend fields to backend schema
        const backendPayload = {
            name: payload.title,
            subject: payload.subject,
            segment: payload.audience_id,
            html_content: payload.content,
            sender_name: payload.sender_name,
            reply_to: payload.reply_to,
            status: payload.status,
            send_at: payload.schedule_time
        };
        const response = await api.post<Campaign>('/campaigns/', backendPayload);
        return response.data;
    },

    deleteCampaign: async (id: string): Promise<void> => {
        await api.delete(`/campaigns/${id}`);
    },

    scheduleCampaign: async (id: string, sendAt: string): Promise<Campaign> => {
        const response = await api.post<Campaign>(`/campaigns/${id}/schedule`, { send_at: sendAt });
        return response.data;
    },

    getDashboardStats: async (): Promise<any> => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    sendTestEmail: async (email: string, subject: string, htmlContent: string): Promise<void> => {
        await api.post('/campaigns/test-email', {
            email,
            subject,
            html_content: htmlContent
        });
    },

    uploadImage: async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post<{ url: string }>('/storage/upload-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.url;
    },
};
