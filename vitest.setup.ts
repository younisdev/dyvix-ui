import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

const memoryStore = new Map<IDBValidKey, unknown>();

vi.mock('idb-keyval', () => ({
  get: vi.fn(async (key: IDBValidKey) => memoryStore.get(key)),
  set: vi.fn(async (key: IDBValidKey, val: unknown) => {
    memoryStore.set(key, val);
  }),
  del: vi.fn(async (key: IDBValidKey) => {
    memoryStore.delete(key);
  }),
  clear: vi.fn(async () => {
    memoryStore.clear();
  })
}));
