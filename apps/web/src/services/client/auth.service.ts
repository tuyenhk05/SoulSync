import type { UserProfile } from '@soulsync/shared';
import { clientFetch, getStoredToken, setStoredToken } from '../http';

export interface AuthSessionResponse {
  user: UserProfile;
  accessToken: string;
}

export const clientAuthService = {
  async login(email: string, password: string): Promise<AuthSessionResponse> {
    const res = await clientFetch<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken('client', res.accessToken);
    return res;
  },

  async register(payload: {
    email: string;
    username: string;
    password: string;
    displayName?: string;
  }): Promise<AuthSessionResponse> {
    const res = await clientFetch<AuthSessionResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setStoredToken('client', res.accessToken);
    return res;
  },

  getMe(): Promise<UserProfile> {
    return clientFetch<UserProfile>('/auth/me');
  },

  logout(): void {
    setStoredToken('client', null);
  },

  hasToken(): boolean {
    return Boolean(getStoredToken('client'));
  },
};
