import api from '../lib/api';

export interface Contact {
    id: string;
    name: string;
    email: string;
    segment?: string;
    unsubscribed: boolean;
    created_at: string;
}

export interface ContactCreatePayload {
    name: string;
    email: string;
    segment?: string;
}

export const contactService = {
    getContacts: async (skip = 0, limit = 50): Promise<Contact[]> => {
        const response = await api.get<Contact[]>('/contacts/', {
            params: { skip, limit },
        });
        return response.data;
    },

    getContact: async (id: string): Promise<Contact> => {
        const response = await api.get<Contact>(`/contacts/${id}`);
        return response.data;
    },

    addContact: async (payload: ContactCreatePayload): Promise<Contact> => {
        const response = await api.post<Contact>('/contacts/', payload);
        return response.data;
    },

    updateContact: async (id: string, payload: Partial<ContactCreatePayload>): Promise<Contact> => {
        const response = await api.put<Contact>(`/contacts/${id}`, payload);
        return response.data;
    },

    deleteContact: async (id: string): Promise<void> => {
        await api.delete(`/contacts/${id}`);
    },

    uploadCSV: async (file: File): Promise<any> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/contacts/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    getSegments: async (): Promise<{ segment: string; count: number }[]> => {
        const response = await api.get<{ segment: string; count: number }[]>('/contacts/segments');
        return response.data;
    }
};
