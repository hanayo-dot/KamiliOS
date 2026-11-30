'use client';

import { useEffect, useRef } from 'react';
import { useTenant } from '@/context/TenantContext';

interface TabMinimizationOptions {
  activeTab?: string;
  leadCandidateMargin?: string;
  unreadCount?: number;
}

export function useTabMinimization({ activeTab, leadCandidateMargin, unreadCount = 0 }: TabMinimizationOptions = {}) {
  const { currentTenant, approvals } = useTenant();
  const pendingApprovalsCount = approvals.filter(a => a.status === 'pending').length;
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const originalTitle = 'KamiliOS — Sovereign Political Campaign Operating System';

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab has been minimized or user switched away
        let frame = 0;
        const frames = [
          `🔴 LIVE PVT: ${currentTenant.candidateName.split(' ')[0]} ${leadCandidateMargin || 'Leading'} | KamiliOS`,
          pendingApprovalsCount > 0 
            ? `⚡ (${pendingApprovalsCount}) Approvals Pending | KamiliOS War Room`
            : `🛡️ Air-Gapped KMS: ${currentTenant.encryptionKeyId.slice(0, 14)}... | KamiliOS`,
          `🇰🇪 ${currentTenant.name} (${currentTenant.position})`,
        ];

        document.title = frames[0];

        // Gently cycle title every 3.5 seconds while minimized so user has ambient situational awareness
        intervalRef.current = setInterval(() => {
          frame = (frame + 1) % frames.length;
          document.title = frames[frame];
        }, 3500);
      } else {
        // Tab is active & restored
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
  }, [currentTenant, leadCandidateMargin, pendingApprovalsCount]);
}
