import api from '../lib/api';

export interface LoginResponse {
    access_token: string;
    token_type: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
}

export const authService = {
    login: async (email: string, password: string): Promise<LoginResponse> => {
        const formData = new URLSearchParams();
        formData.append('username', email); // OAuth2 expects 'username', but our backend might expect JSON or form data. 
        // Checking backend auth.py: 
        // @router.post("/login")
        // async def login(form: LoginSchema):
        // class LoginSchema(BaseModel): email: EmailStr, password: str
        // So it expects JSON body with email and password.

        const response = await api.post<LoginResponse>('/auth/login', { email, password });
        return response.data;
    },

    register: async (name: string, email: string, password: string, secretKey: string): Promise<User> => {
        const response = await api.post<User>('/auth/register', { name, email, password, secret_key: secretKey });
        return response.data;
    },

    me: async (): Promise<User> => {
        const response = await api.get<User>('/auth/me');
        return response.data;
    },
};
