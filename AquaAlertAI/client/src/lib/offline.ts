export interface OfflineItem {
  id: string;
  type: 'health-case' | 'water-test' | 'alert';
  data: any;
  timestamp: number;
  synced: boolean;
}

class OfflineManager {
  private storageKey = 'ner-health-offline-data';

  getOfflineItems(): OfflineItem[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to retrieve offline items:', error);
      return [];
    }
  }

  addOfflineItem(type: OfflineItem['type'], data: any): string {
    const item: OfflineItem = {
      id: this.generateId(),
      type,
      data: { ...data, isOffline: true },
      timestamp: Date.now(),
      synced: false,
    };

    const items = this.getOfflineItems();
    items.push(item);
    this.saveItems(items);
    
    return item.id;
  }

  markAsSynced(id: string): void {
    const items = this.getOfflineItems();
    const item = items.find(item => item.id === id);
    if (item) {
      item.synced = true;
      this.saveItems(items);
    }
  }

  removeItem(id: string): void {
    const items = this.getOfflineItems();
    const filteredItems = items.filter(item => item.id !== id);
    this.saveItems(filteredItems);
  }

  getUnsyncedItems(): OfflineItem[] {
    return this.getOfflineItems().filter(item => !item.synced);
  }

  getUnsyncedCount(): number {
    return this.getUnsyncedItems().length;
  }

  async syncOfflineData(): Promise<void> {
    if (!navigator.onLine) {
      throw new Error('No internet connection available');
    }

    const unsyncedItems = this.getUnsyncedItems();
    const syncPromises = unsyncedItems.map(item => this.syncItem(item));
    
    try {
      await Promise.all(syncPromises);
      // Clear synced items
      this.clearSyncedItems();
    } catch (error) {
      console.error('Failed to sync some offline items:', error);
      throw error;
    }
  }

  private async syncItem(item: OfflineItem): Promise<void> {
    let endpoint = '';
    
    switch (item.type) {
      case 'health-case':
        endpoint = '/api/health-cases';
        break;
      case 'water-test':
        endpoint = '/api/water-quality';
        break;
      case 'alert':
        endpoint = '/api/alerts';
        break;
      default:
        throw new Error(`Unknown item type: ${item.type}`);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(item.data),
    });

    if (!response.ok) {
      throw new Error(`Failed to sync ${item.type} with id ${item.id}`);
    }

    this.markAsSynced(item.id);
  }

  private clearSyncedItems(): void {
    const items = this.getOfflineItems();
    const unsyncedItems = items.filter(item => !item.synced);
    this.saveItems(unsyncedItems);
  }

  private saveItems(items: OfflineItem[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save offline items:', error);
    }
  }

  private generateId(): string {
    return `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get storage usage information
  getStorageInfo(): { used: number; available: number; items: number } {
    const items = this.getOfflineItems();
    const stored = localStorage.getItem(this.storageKey) || '';
    const usedBytes = new Blob([stored]).size;
    
    // Estimate available space (most browsers allow ~5-10MB for localStorage)
    const estimatedTotal = 5 * 1024 * 1024; // 5MB
    
    return {
      used: usedBytes,
      available: estimatedTotal - usedBytes,
      items: items.length,
    };
  }

  // Clear all offline data (use with caution)
  clearAllOfflineData(): void {
    localStorage.removeItem(this.storageKey);
  }
}

export const offlineManager = new OfflineManager();

// Utility function to handle offline submissions
export const handleOfflineSubmission = async (
  type: OfflineItem['type'], 
  data: any, 
  onlineEndpoint: string
): Promise<any> => {
  if (navigator.onLine) {
    // Try to submit online first
    try {
      const response = await fetch(onlineEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Network request failed');
      }

      return await response.json();
    } catch (error) {
      // If online submission fails, store offline
      console.warn('Online submission failed, storing offline:', error);
      offlineManager.addOfflineItem(type, data);
      throw error;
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

// Auto-sync when connection is restored
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    // Wait a bit for connection to stabilize
    setTimeout(() => {
      offlineManager.syncOfflineData().catch(error => {
        console.error('Auto-sync failed:', error);
      });
    }, 2000);
  });
}
