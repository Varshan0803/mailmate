import api from '../lib/api';

export interface AnalyticsSummary {
    total: number;
    delivered_count: number;
    open_rate: number;
    click_rate: number;
    opens: number;
    unique_opens: number;
    clicks: number;
    unique_clicks: number;
    bounces: number;
    spam_reports: number;
    unsubscribed_count: number;
    unsubscribe_rate: number;
    unsubscribe_percentage: number;
}

export interface LogItem {
    email: string;
    status: string;
    open_count: number;
    click_count: number;
    created_at: string;
    updated_at: string;
    campaign_id: string;
    open_events?: string[];
    click_events?: string[];
}

export interface LogsResponse {
    items: LogItem[];
    limit: number;
    next_cursor: string | null;
}

export const analyticsService = {
    getSummary: async (campaignId: string): Promise<AnalyticsSummary> => {
        const response = await api.get<AnalyticsSummary>(`/analytics/${campaignId}/summary`);
        return response.data;
    },
    getLogs: async (campaignId: string, limit: number = 50): Promise<LogsResponse> => {
        const response = await api.get<LogsResponse>(`/analytics/${campaignId}/logs`, {
            params: { limit }
        });
        return response.data;
    }
};
