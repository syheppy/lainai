/**
 * T19 Offline Storage Migration: IndexedDB High-Capacity Storage
 * Replaces synchronous 5MB-limited localStorage with asynchronous, non-blocking IndexedDB.
 * Retains essential credentials (server_url, auth_token, roles) in localStorage for instant sync boot.
 */

const DB_NAME = 'creamy_romance_offline_db';
const STORE_NAME = 'handbook_keyval';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function getDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export async function idbGet<T>(key: string): Promise<T | undefined> {
  try {
    const db = await getDb();
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
}

export async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await getDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore quota or transaction error gracefully
  }
}

export async function idbDel(key: string): Promise<void> {
  try {
    const db = await getDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore error
  }
}

export interface PendingOutboxItem {
  snapshot: any;
  baseRev?: number;
  summary: string;
  timestamp: number;
}

const OUTBOX_KEY = 'creamy_pending_outbox';

export async function idbGetOutbox(): Promise<PendingOutboxItem | undefined> {
  return idbGet<PendingOutboxItem>(OUTBOX_KEY);
}

export async function idbSetOutbox(item: PendingOutboxItem): Promise<void> {
  return idbSet<PendingOutboxItem>(OUTBOX_KEY, item);
}

export async function idbClearOutbox(): Promise<void> {
  return idbDel(OUTBOX_KEY);
}
