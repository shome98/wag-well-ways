// Abstract storage service for data persistence
export class StorageService {
  private static instance: StorageService;
  
  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  // Generic storage methods
  async get<T>(key: string): Promise<T | null> {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Error getting ${key} from storage:`, error);
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting ${key} in storage:`, error);
      throw error;
    }
  }

  async remove(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing ${key} from storage:`, error);
      throw error;
    }
  }

  async getList<T>(key: string): Promise<T[]> {
    const data = await this.get<T[]>(key);
    return data || [];
  }

  async addToList<T extends { id: string }>(key: string, item: T): Promise<void> {
    const list = await this.getList<T>(key);
    list.push(item);
    await this.set(key, list);
  }

  async updateInList<T extends { id: string }>(key: string, id: string, updates: Partial<T>): Promise<void> {
    const list = await this.getList<T>(key);
    const index = list.findIndex(item => item.id === id);
    if (index !== -1) {
      list[index] = { ...list[index], ...updates };
      await this.set(key, list);
    }
  }

  async removeFromList<T extends { id: string }>(key: string, id: string): Promise<void> {
    const list = await this.getList<T>(key);
    const filtered = list.filter(item => item.id !== id);
    await this.set(key, filtered);
  }

  async filterList<T>(key: string, predicate: (item: T) => boolean): Promise<T[]> {
    const list = await this.getList<T>(key);
    return list.filter(predicate);
  }
}