'use client';

import { useEffect, useRef } from 'react';
import { useTenant } from '@/context/TenantContext';

interface TabMinimizationOptions {
  activeTab?: string;
  leadCandidateMargin?: string;
  unreadCount?: number;
}

export function useTabMinimization({ leadCandidateMargin }: TabMinimizationOptions = {}) {
  const { currentTenant, approvals, preferences } = useTenant();
  const pendingApprovalsCount = approvals.filter(a => a.status === 'pending').length;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const originalTitle = `${currentTenant.name} — Command Centre`;
    document.title = originalTitle;

    if (!preferences.enableMinimizedTabAlerts) {
      return;
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        let frame = 0;
        const frames = [
          pendingApprovalsCount > 0
            ? `(${pendingApprovalsCount}) Pending Sign-Offs | ${currentTenant.candidateName}`
            : `Live Command Centre | ${currentTenant.candidateName}`,
          leadCandidateMargin
            ? `PVT Update: ${leadCandidateMargin} | ${currentTenant.name}`
            : `${currentTenant.name} (${currentTenant.region})`,
        ];

        document.title = frames[0];

        intervalRef.current = setInterval(() => {
          frame = (frame + 1) % frames.length;
          document.title = frames[frame];
        }, 4000);
      } else {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        document.title = originalTitle;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      document.title = originalTitle;
    };
  }, [currentTenant, leadCandidateMargin, pendingApprovalsCount, preferences.enableMinimizedTabAlerts]);
}
