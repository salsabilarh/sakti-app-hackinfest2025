/**
 * @file features/admin/pages/AdminPanel.jsx
 * @description Panel admin: statistik dan tab pengelolaan. Akses dibatasi di App.jsx
 *   (route guard isAdmin) dan di backend (authorize('admin')).
 */

import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Download, GitPullRequest, KeyRound, ShieldCheck, UserCheck, Users } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { cn } from '@/utils/cn';
import AdminStats from '../components/AdminStats';
import UsersManagement from '../components/UsersManagement';
import WaitingUsers from '../components/WaitingUsers';
import UnitChangeRequests from '../components/UnitChangeRequests';
import PasswordResetRequests from '../components/PasswordResetRequests';
import DownloadLogs from '../components/DownloadLogs';

const TABS = [
  { id: 'users', label: 'Pengguna', icon: Users, component: UsersManagement },
  { id: 'registrations', label: 'Persetujuan Pendaftaran', icon: UserCheck, component: WaitingUsers },
  { id: 'change-requests', label: 'Permintaan Perubahan', icon: GitPullRequest, component: UnitChangeRequests },
  { id: 'password-resets', label: 'Reset Password', icon: KeyRound, component: PasswordResetRequests },
  { id: 'download-logs', label: 'Log Unduhan', icon: Download, component: DownloadLogs },
];

export default function AdminPanel() {
  const [activeId, setActiveId] = useState(TABS[0].id);
  const ActiveTab = TABS.find((tab) => tab.id === activeId).component;

  return (
    <>
      <Helmet><title>Admin Panel | SAKTI Platform</title></Helmet>

      <PageHeader icon={ShieldCheck} title="Admin Panel" description="Kelola pengguna, persetujuan, dan aktivitas unduhan." />

      <div className="space-y-6">
        <AdminStats />

        <div role="tablist" aria-label="Menu admin" className="flex gap-1 overflow-x-auto border-b border-gray-200">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = id === activeId;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`tab-${id}`}
                aria-selected={active}
                aria-controls={`panel-${id}`}
                onClick={() => setActiveId(id)}
                className={cn(
                  '-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active ? 'border-primary text-primary' : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900'
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id={`panel-${activeId}`} aria-labelledby={`tab-${activeId}`}>
          <ActiveTab />
        </div>
      </div>
    </>
  );
}
