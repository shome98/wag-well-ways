export interface Pet {
  id: string;
  name: string;
  species: string;
  breed?: string;
  age?: number;
  weight?: number;
  color?: string;
  avatar?: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthRecord {
  id: string;
  petId: string;
  type: 'vaccination' | 'checkup' | 'treatment' | 'medication' | 'other';
  title: string;
  description?: string;
  date: Date;
  veterinarian?: string;
  notes?: string;
  nextAppointment?: Date;
  createdAt: Date;
}

export interface FeedingSchedule {
  id: string;
  petId: string;
  foodType: string;
  amount: string;
  time: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  isActive: boolean;
  notes?: string;
  createdAt: Date;
}

export interface Reminder {
  id: string;
  petId: string;
  type: 'vet' | 'feeding' | 'grooming' | 'medication' | 'activity' | 'other';
  title: string;
  description?: string;
  dueDate: Date;
  isCompleted: boolean;
  isRecurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  createdAt: Date;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  category: 'tip' | 'experience' | 'question' | 'playdate' | 'other';
  tags: string[];
  likes: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface PlayDate {
  id: string;
  organizerId: string;
  title: string;
  description?: string;
  location: string;
  date: Date;
  maxPets?: number;
  joinedPets: string[];
  status: 'upcoming' | 'completed' | 'cancelled';
  createdAt: Date;
}