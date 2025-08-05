import { StorageService } from './storage';
import { Pet, HealthRecord, FeedingSchedule, Reminder } from '../types/pet';

export class PetService {
  private storage = StorageService.getInstance();
  private readonly PETS_KEY = 'pets';
  private readonly HEALTH_RECORDS_KEY = 'health_records';
  private readonly FEEDING_SCHEDULES_KEY = 'feeding_schedules';
  private readonly REMINDERS_KEY = 'reminders';

  // Pet management
  async getPets(ownerId: string): Promise<Pet[]> {
    return this.storage.filterList<Pet>(this.PETS_KEY, pet => pet.ownerId === ownerId);
  }

  async getPet(id: string): Promise<Pet | null> {
    const pets = await this.storage.getList<Pet>(this.PETS_KEY);
    return pets.find(pet => pet.id === id) || null;
  }

  async createPet(petData: Omit<Pet, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pet> {
    const pet: Pet = {
      ...petData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await this.storage.addToList(this.PETS_KEY, pet);
    return pet;
  }

  async updatePet(id: string, updates: Partial<Pet>): Promise<void> {
    await this.storage.updateInList(this.PETS_KEY, id, {
      ...updates,
      updatedAt: new Date(),
    });
  }

  async deletePet(id: string): Promise<void> {
    await this.storage.removeFromList(this.PETS_KEY, id);
    // Also clean up related data
    await this.deleteHealthRecordsForPet(id);
    await this.deleteFeedingSchedulesForPet(id);
    await this.deleteRemindersForPet(id);
  }

  // Health records
  async getHealthRecords(petId: string): Promise<HealthRecord[]> {
    return this.storage.filterList<HealthRecord>(this.HEALTH_RECORDS_KEY, record => record.petId === petId);
  }

  async createHealthRecord(recordData: Omit<HealthRecord, 'id' | 'createdAt'>): Promise<HealthRecord> {
    const record: HealthRecord = {
      ...recordData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    
    await this.storage.addToList(this.HEALTH_RECORDS_KEY, record);
    return record;
  }

  async updateHealthRecord(id: string, updates: Partial<HealthRecord>): Promise<void> {
    await this.storage.updateInList(this.HEALTH_RECORDS_KEY, id, updates);
  }

  async deleteHealthRecord(id: string): Promise<void> {
    await this.storage.removeFromList(this.HEALTH_RECORDS_KEY, id);
  }

  private async deleteHealthRecordsForPet(petId: string): Promise<void> {
    const records = await this.getHealthRecords(petId);
    await Promise.all(records.map(record => this.deleteHealthRecord(record.id)));
  }

  // Feeding schedules
  async getFeedingSchedules(petId: string): Promise<FeedingSchedule[]> {
    return this.storage.filterList<FeedingSchedule>(this.FEEDING_SCHEDULES_KEY, schedule => schedule.petId === petId);
  }

  async createFeedingSchedule(scheduleData: Omit<FeedingSchedule, 'id' | 'createdAt'>): Promise<FeedingSchedule> {
    const schedule: FeedingSchedule = {
      ...scheduleData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    
    await this.storage.addToList(this.FEEDING_SCHEDULES_KEY, schedule);
    return schedule;
  }

  async updateFeedingSchedule(id: string, updates: Partial<FeedingSchedule>): Promise<void> {
    await this.storage.updateInList(this.FEEDING_SCHEDULES_KEY, id, updates);
  }

  async deleteFeedingSchedule(id: string): Promise<void> {
    await this.storage.removeFromList(this.FEEDING_SCHEDULES_KEY, id);
  }

  private async deleteFeedingSchedulesForPet(petId: string): Promise<void> {
    const schedules = await this.getFeedingSchedules(petId);
    await Promise.all(schedules.map(schedule => this.deleteFeedingSchedule(schedule.id)));
  }

  // Reminders
  async getReminders(petId?: string): Promise<Reminder[]> {
    if (petId) {
      return this.storage.filterList<Reminder>(this.REMINDERS_KEY, reminder => reminder.petId === petId);
    }
    return this.storage.getList<Reminder>(this.REMINDERS_KEY);
  }

  async createReminder(reminderData: Omit<Reminder, 'id' | 'createdAt'>): Promise<Reminder> {
    const reminder: Reminder = {
      ...reminderData,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    
    await this.storage.addToList(this.REMINDERS_KEY, reminder);
    return reminder;
  }

  async updateReminder(id: string, updates: Partial<Reminder>): Promise<void> {
    await this.storage.updateInList(this.REMINDERS_KEY, id, updates);
  }

  async deleteReminder(id: string): Promise<void> {
    await this.storage.removeFromList(this.REMINDERS_KEY, id);
  }

  private async deleteRemindersForPet(petId: string): Promise<void> {
    const reminders = await this.getReminders(petId);
    await Promise.all(reminders.map(reminder => this.deleteReminder(reminder.id)));
  }

  async getUpcomingReminders(days: number = 7): Promise<Reminder[]> {
    const allReminders = await this.storage.getList<Reminder>(this.REMINDERS_KEY);
    const now = new Date();
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    
    return allReminders.filter(reminder => {
      const dueDate = new Date(reminder.dueDate);
      return !reminder.isCompleted && dueDate >= now && dueDate <= futureDate;
    });
  }
}