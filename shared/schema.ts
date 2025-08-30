import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We'll use Supabase's built-in auth.users table instead of our own users table

export const userScores = pgTable("user_scores", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  clip_id: integer("clip_id"),
  answer: text("answer").notNull(),
  is_correct: boolean("is_correct").notNull(),
  timestamp: text("timestamp"),
});

export const movieClips = pgTable("movie_clips", {
  id: serial("id").primaryKey(),
  audio_url: text("audio_url").notNull(),
  correct_title: text("correct_title").notNull(),
  level: integer("level").default(1),
  tag: text("tag"),
});

export const movieTitles = pgTable("movie_titles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
});

export const insertUserScoreSchema = createInsertSchema(userScores).omit({
  id: true,
});

export const insertMovieClipSchema = createInsertSchema(movieClips).omit({
  id: true,
});

export const insertMovieTitleSchema = createInsertSchema(movieTitles).omit({
  id: true,
});

export type UserScore = typeof userScores.$inferSelect;
export type InsertUserScore = z.infer<typeof insertUserScoreSchema>;
export type MovieClip = typeof movieClips.$inferSelect;
export type InsertMovieClip = z.infer<typeof insertMovieClipSchema>;
export type MovieTitle = typeof movieTitles.$inferSelect;
export type InsertMovieTitle = z.infer<typeof insertMovieTitleSchema>;

// Leaderboard types
export interface LeaderboardPlayer {
  rank: number;
  username: string;
  totalScore: number;
  accuracy: number;
  totalQuestions: number;
  correctAnswers: number;
  lastPlayed: string;
}

export interface PlayerRankData extends LeaderboardPlayer {
  totalPlayers: number;
  topPercentile: number;
}
