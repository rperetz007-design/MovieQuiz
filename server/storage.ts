import { type UserScore, type InsertUserScore } from "@shared/schema";

// Storage interface for user scores - using username from Google auth
export interface IStorage {
  getUserScores(username: string): Promise<UserScore[]>;
  saveUserScore(score: InsertUserScore): Promise<UserScore>;
}

export class MemStorage implements IStorage {
  private userScores: Map<number, UserScore>;
  currentId: number;

  constructor() {
    this.userScores = new Map();
    this.currentId = 1;
  }

  async getUserScores(username: string): Promise<UserScore[]> {
    return Array.from(this.userScores.values()).filter(
      (score) => score.username === username,
    );
  }

  async saveUserScore(insertScore: InsertUserScore): Promise<UserScore> {
    const id = this.currentId++;
    const score: UserScore = { 
      ...insertScore, 
      id,
      clip_id: insertScore.clip_id || null,
      timestamp: insertScore.timestamp || null
    };
    this.userScores.set(id, score);
    return score;
  }
}

export const storage = new MemStorage();
