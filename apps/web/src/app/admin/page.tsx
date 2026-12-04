'use client';

import { useEffect, useState } from 'react';
import { SafetyReport } from '@soulsync/shared';
import { apiFetch } from '@/lib/api';

export default function AdminModerationPage() {
  const [reports, setReports] = useState<SafetyReport[]>([
    {
      id: 'report-1',
      reporterId: 'user-vy',
      reportedUserId: 'user-khoa',
      reason: 'SPAM',
      details: 'Gửi nhiều tín hiệu chạm liên tiếp trong thời gian ngắn.',
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    },
  ]);

  useEffect(() => {
    apiFetch<SafetyReport[]>('/moderation/reports')
      .then(setReports)
      .catch(() => {});
  }, []);

  async function updateStatus(id: string, status: 'RESOLVED' | 'DISMISSED') {
    try {
      const updated = await apiFetch<SafetyReport>(`/moderation/reports/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          resolutionNote: status === 'RESOLVED' ? 'Đã cảnh báo tài khoản.' : 'Không đủ cơ sở vi phạm.',
        }),
      });
      setReports((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch {
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    }
  }

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border border-slate-800 bg-[#131A2E] p-5">
        <h1 className="text-xl font-bold text-white">Kiểm duyệt An toàn (Admin)</h1>
        <p className="mt-1 text-xs text-slate-300">
          Quản lý các báo cáo vi phạm từ người dùng nhằm giữ môi trường SoulSync lành mạnh.
        </p>
      </section>

      <ul className="space-y-3">
        {reports.map((report) => (
          <li
            key={report.id}
            className="rounded-2xl border border-slate-800 bg-[#131A2E] p-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <strong className="text-sm text-white">Lý do: {report.reason}</strong>
              <span className="rounded-full bg-slate-800 px-2.5 py-1 text-slate-200">
                {report.status}
              </span>
            </div>
            <p className="mt-2 text-slate-200">{report.details}</p>
            <p className="mt-1 text-slate-400">
              Đối tượng: {report.reportedUserId} · Người báo cáo: {report.reporterId}
            </p>
            {report.status === 'OPEN' && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => void updateStatus(report.id, 'RESOLVED')}
                  className="min-h-11 flex-1 rounded-xl bg-emerald-600 px-3 font-semibold text-white hover:bg-emerald-500"
                >
                  Xử lý vi phạm
                </button>
                <button
                  type="button"
                  onClick={() => void updateStatus(report.id, 'DISMISSED')}
                  className="min-h-11 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 font-semibold text-slate-200 hover:bg-slate-800"
                >
                  Bỏ qua
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
