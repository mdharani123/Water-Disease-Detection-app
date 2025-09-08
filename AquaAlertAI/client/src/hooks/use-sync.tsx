import { useState, useEffect } from "react";
import { offlineManager } from "@/lib/offline";

export interface SyncStatus {
  isOnline: boolean;
  lastSync: Date | null;
  offlineCount: number;
  isSyncing: boolean;
  syncError: string | null;
}

export const useSyncStatus = () => {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isOnline: navigator.onLine,
    lastSync: null,
    offlineCount: 0,
    isSyncing: false,
    syncError: null,
  });

  // Update online status
  useEffect(() => {
    const handleOnline = () => {
      setSyncStatus(prev => ({ ...prev, isOnline: true, syncError: null }));
      // Auto-sync when coming online
      handleSync();
    };

    const handleOffline = () => {
      setSyncStatus(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update offline count periodically
  useEffect(() => {
    const updateOfflineCount = () => {
      const count = offlineManager.getUnsyncedCount();
      setSyncStatus(prev => ({ ...prev, offlineCount: count }));
    };

    // Initial count
    updateOfflineCount();

    // Update every 30 seconds
    const interval = setInterval(updateOfflineCount, 30000);

    return () => clearInterval(interval);
  }, []);

  // Load last sync time from localStorage
  useEffect(() => {
    const lastSyncStr = localStorage.getItem('last-sync-time');
    if (lastSyncStr) {
      try {
        const lastSync = new Date(lastSyncStr);
        setSyncStatus(prev => ({ ...prev, lastSync }));
      } catch (error) {
        console.warn('Invalid last sync time in localStorage');
      }
    }
  }, []);

  const handleSync = async (): Promise<void> => {
    if (!navigator.onLine) {
      setSyncStatus(prev => ({ 
        ...prev, 
        syncError: 'No internet connection available' 
      }));
      return;
    }

    setSyncStatus(prev => ({ 
      ...prev, 
      isSyncing: true, 
      syncError: null 
    }));

    try {
      await offlineManager.syncOfflineData();
      const now = new Date();
      localStorage.setItem('last-sync-time', now.toISOString());
      
      setSyncStatus(prev => ({
        ...prev,
        isSyncing: false,
        lastSync: now,
        offlineCount: 0,
        syncError: null,
      }));
    } catch (error) {
      console.error('Sync failed:', error);
      setSyncStatus(prev => ({
        ...prev,
        isSyncing: false,
        syncError: error instanceof Error ? error.message : 'Sync failed',
      }));
      throw error;
    }
  };

  const clearSyncError = () => {
    setSyncStatus(prev => ({ ...prev, syncError: null }));
  };

  return {
    ...syncStatus,
    sync: handleSync,
    clearSyncError,
  };
};

// Hook for managing offline data submissions
export const useOfflineSubmission = () => {
  const { offlineCount } = useSyncStatus();

  const submitWithOfflineSupport = async (
    type: 'health-case' | 'water-test' | 'alert',
    data: any,
    onlineEndpoint: string
  ) => {
    if (navigator.onLine) {
      try {
        const response = await fetch(onlineEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        return await response.json();
      } catch (error) {
        // If online submission fails, store offline
        console.warn('Online submission failed, storing offline:', error);
        const offlineId = offlineManager.addOfflineItem(type, data);
        
        return {
          id: offlineId,
          ...data,
          isOffline: true,
          message: 'Stored offline - will sync when connection is restored'
        };
      }
    } else {
      // Store offline immediately
      const offlineId = offlineManager.addOfflineItem(type, data);
      
      return {
        id: offlineId,
        ...data,
        isOffline: true,
        message: 'Stored offline - will sync when online'
      };
    }
  };

  return {
    submitWithOfflineSupport,
    offlineCount,
  };
};
