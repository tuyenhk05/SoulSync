import type { ReportStatus, SafetyReport } from '@soulsync/shared';
import { adminFetch, setStoredToken } from '../http';

export const adminModerationService = {
  async loginAsAdmin(email: string, password: string): Promise<{ accessToken: string }> {
    const res = await adminFetch<{ accessToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken('admin', res.accessToken);
    return res;
  },

  listReports(): Promise<SafetyReport[]> {
    return adminFetch<SafetyReport[]>('/moderation/reports');
  },

  resolveReport(
    reportId: string,
    payload: { status: ReportStatus; resolutionNote?: string },
  ): Promise<SafetyReport> {
    return adminFetch<SafetyReport>(`/moderation/reports/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  logout(): void {
    setStoredToken('admin', null);
  },
};
