import { StorageService } from './storage';
import { CommunityPost, PlayDate } from '../types/pet';

export class CommunityService {
  private storage = StorageService.getInstance();
  private readonly POSTS_KEY = 'community_posts';
  private readonly PLAYDATES_KEY = 'playdates';

  // Community posts
  async getPosts(): Promise<CommunityPost[]> {
    const posts = await this.storage.getList<CommunityPost>(this.POSTS_KEY);
    return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getPostsByCategory(category: CommunityPost['category']): Promise<CommunityPost[]> {
    return this.storage.filterList<CommunityPost>(this.POSTS_KEY, post => post.category === category);
  }

  async getPostsByAuthor(authorId: string): Promise<CommunityPost[]> {
    return this.storage.filterList<CommunityPost>(this.POSTS_KEY, post => post.authorId === authorId);
  }

  async createPost(postData: Omit<CommunityPost, 'id' | 'likes' | 'createdAt' | 'updatedAt'>): Promise<CommunityPost> {
    const post: CommunityPost = {
      ...postData,
      id: crypto.randomUUID(),
      likes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await this.storage.addToList(this.POSTS_KEY, post);
    return post;
  }

  async updatePost(id: string, updates: Partial<CommunityPost>): Promise<void> {
    await this.storage.updateInList(this.POSTS_KEY, id, {
      ...updates,
      updatedAt: new Date(),
    });
  }

  async deletePost(id: string): Promise<void> {
    await this.storage.removeFromList(this.POSTS_KEY, id);
  }

  async likePost(id: string): Promise<void> {
    const posts = await this.storage.getList<CommunityPost>(this.POSTS_KEY);
    const post = posts.find(p => p.id === id);
    if (post) {
      await this.updatePost(id, { likes: post.likes + 1 });
    }
  }

  // Playdates
  async getPlayDates(): Promise<PlayDate[]> {
    const playdates = await this.storage.getList<PlayDate>(this.PLAYDATES_KEY);
    return playdates.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async getUpcomingPlayDates(): Promise<PlayDate[]> {
    const now = new Date();
    return this.storage.filterList<PlayDate>(this.PLAYDATES_KEY, playdate => 
      new Date(playdate.date) > now && playdate.status === 'upcoming'
    );
  }

  async getPlayDatesByOrganizer(organizerId: string): Promise<PlayDate[]> {
    return this.storage.filterList<PlayDate>(this.PLAYDATES_KEY, playdate => playdate.organizerId === organizerId);
  }

  async createPlayDate(playdateData: Omit<PlayDate, 'id' | 'joinedPets' | 'createdAt'>): Promise<PlayDate> {
    const playdate: PlayDate = {
      ...playdateData,
      id: crypto.randomUUID(),
      joinedPets: [],
      createdAt: new Date(),
    };
    
    await this.storage.addToList(this.PLAYDATES_KEY, playdate);
    return playdate;
  }

  async updatePlayDate(id: string, updates: Partial<PlayDate>): Promise<void> {
    await this.storage.updateInList(this.PLAYDATES_KEY, id, updates);
  }

  async deletePlayDate(id: string): Promise<void> {
    await this.storage.removeFromList(this.PLAYDATES_KEY, id);
  }

  async joinPlayDate(playdateId: string, petId: string): Promise<void> {
    const playdates = await this.storage.getList<PlayDate>(this.PLAYDATES_KEY);
    const playdate = playdates.find(p => p.id === playdateId);
    
    if (playdate) {
      const maxPets = playdate.maxPets || Infinity;
      if (playdate.joinedPets.length < maxPets && !playdate.joinedPets.includes(petId)) {
        await this.updatePlayDate(playdateId, {
          joinedPets: [...playdate.joinedPets, petId]
        });
      }
    }
  }

  async leavePlayDate(playdateId: string, petId: string): Promise<void> {
    const playdates = await this.storage.getList<PlayDate>(this.PLAYDATES_KEY);
    const playdate = playdates.find(p => p.id === playdateId);
    
    if (playdate) {
      await this.updatePlayDate(playdateId, {
        joinedPets: playdate.joinedPets.filter(id => id !== petId)
      });
    }
  }
}