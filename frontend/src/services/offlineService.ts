import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';

interface VerificationRequest {
  id?: number;
  certificateId: string;
  studentName: string;
  rollNumber: string;
  fileData?: string;
  timestamp: number;
  status: 'pending' | 'processed' | 'failed';
}

interface VerificationResult {
  id?: number;
  certificateId: string;
  studentName: string;
  rollNumber: string;
  result: 'authentic' | 'invalid' | 'unverifiable';
  timestamp: number;
  processedOffline?: boolean;
}

interface AuthenticityDB extends DBSchema {
  'queued_requests': {
    key: number;
    value: VerificationRequest;
    indexes: { 'timestamp': number };
  };
  'verification_history': {
    key: number;
    value: VerificationResult;
    indexes: { 'timestamp': number };
  };
}

class OfflineService {
  private db: IDBPDatabase<AuthenticityDB> | null = null;
  private onlineStatusCallbacks: ((isOnline: boolean) => void)[] = [];

  constructor() {
    this.initDB();
    this.setupOnlineStatusListeners();
    this.registerServiceWorker();
  }

  private async initDB() {
    this.db = await openDB<AuthenticityDB>('AuthenticityValidatorDB', 1, {
      upgrade(db) {
        // Create queued_requests store
        if (!db.objectStoreNames.contains('queued_requests')) {
          const queueStore = db.createObjectStore('queued_requests', {
            keyPath: 'id',
            autoIncrement: true,
          });
          queueStore.createIndex('timestamp', 'timestamp');
        }

        // Create verification_history store
        if (!db.objectStoreNames.contains('verification_history')) {
          const historyStore = db.createObjectStore('verification_history', {
            keyPath: 'id',
            autoIncrement: true,
          });
          historyStore.createIndex('timestamp', 'timestamp');
        }
      },
    });
  }

  private setupOnlineStatusListeners() {
    window.addEventListener('online', () => {
      this.notifyStatusChange(true);
      this.processQueuedRequests();
    });

    window.addEventListener('offline', () => {
      this.notifyStatusChange(false);
    });
  }

  private async registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw/service-worker.js');
        console.log('Service Worker registered:', registration);

        // Listen for messages from service worker
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data.type === 'QUEUED_REQUEST_PROCESSED') {
            this.handleQueuedRequestProcessed(event.data.data);
          }
        });
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }

  private notifyStatusChange(isOnline: boolean) {
    this.onlineStatusCallbacks.forEach(callback => callback(isOnline));
  }

  public onOnlineStatusChange(callback: (isOnline: boolean) => void) {
    this.onlineStatusCallbacks.push(callback);
    return () => {
      const index = this.onlineStatusCallbacks.indexOf(callback);
      if (index > -1) {
        this.onlineStatusCallbacks.splice(index, 1);
      }
    };
  }

  public isOnline(): boolean {
    return navigator.onLine;
  }

  public async queueVerificationRequest(request: Omit<VerificationRequest, 'id' | 'timestamp' | 'status'>) {
    if (!this.db) await this.initDB();
    
    const queuedRequest: Omit<VerificationRequest, 'id'> = {
      ...request,
      timestamp: Date.now(),
      status: 'pending'
    };

    const id = await this.db!.add('queued_requests', queuedRequest as VerificationRequest);
    return id;
  }

  public async getQueuedRequests(): Promise<VerificationRequest[]> {
    if (!this.db) await this.initDB();
    return await this.db!.getAll('queued_requests');
  }

  private async processQueuedRequests() {
    if (!this.db) await this.initDB();
    
    const queuedRequests = await this.db!.getAll('queued_requests');
    
    for (const request of queuedRequests) {
      if (request.status === 'pending') {
        try {
          const result = await this.submitVerificationRequest({
            certificateId: request.certificateId,
            studentName: request.studentName,
            rollNumber: request.rollNumber,
            fileData: request.fileData
          });

          // Save to history
          await this.saveVerificationResult({
            certificateId: request.certificateId,
            studentName: request.studentName,
            rollNumber: request.rollNumber,
            result: result.result,
            timestamp: Date.now(),
            processedOffline: true
          });

          // Remove from queue
          await this.db!.delete('queued_requests', request.id!);
        } catch (error) {
          console.error('Failed to process queued request:', error);
          // Mark as failed
          await this.db!.put('queued_requests', { ...request, status: 'failed' });
        }
      }
    }
  }

  private handleQueuedRequestProcessed(data: { id: number; success: boolean }) {
    // Handle successful processing notification from service worker
    console.log('Queued request processed:', data);
  }

  public async submitVerificationRequest(data: {
    certificateId: string;
    studentName: string;
    rollNumber: string;
    fileData?: string;
  }) {
    const response = await fetch('/api/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  }

  public async saveVerificationResult(result: Omit<VerificationResult, 'id'>) {
    if (!this.db) await this.initDB();
    const id = await this.db!.add('verification_history', result as VerificationResult);
    return id;
  }

  public async getVerificationHistory(): Promise<VerificationResult[]> {
    if (!this.db) await this.initDB();
    const history = await this.db!.getAll('verification_history');
    return history.sort((a, b) => b.timestamp - a.timestamp);
  }

  public async clearHistory() {
    if (!this.db) await this.initDB();
    const tx = this.db!.transaction('verification_history', 'readwrite');
    await tx.objectStore('verification_history').clear();
    await tx.done;
  }

  public async getQueuedCount(): Promise<number> {
    if (!this.db) await this.initDB();
    const queued = await this.db!.getAll('queued_requests');
    return queued.filter(req => req.status === 'pending').length;
  }
}

export const offlineService = new OfflineService();
export type { VerificationRequest, VerificationResult };