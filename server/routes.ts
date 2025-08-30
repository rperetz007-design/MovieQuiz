import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  const supabaseUrl = 'https://fbkfrodvdwrlgofcioju.supabase.co';
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZia2Zyb2R2ZHdybGdvZmNpb2p1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE4NDY5NjgsImV4cCI6MjA2NzQyMjk2OH0.OLZ_016-8aAN_vYFyZvArK8xD6uTvZzHRbMI97nKlow';

  // Movie clips endpoint - proxy to Supabase for now
  app.get("/api/movie-clips", async (req, res) => {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/movie_clips?select=*`, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Supabase error:', response.status, errorText);
        throw new Error(`Failed to fetch movie clips: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      console.log('Fetched movie clips:', data.length, 'records');
      res.json(data);
    } catch (error) {
      console.error('Error fetching movie clips:', error);
      res.status(500).json({ error: 'Failed to fetch movie clips' });
    }
  });

  // Movie titles endpoint for generating distractors
  app.get("/api/movie-titles", async (req, res) => {
    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/movie_titles?select=*`, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Supabase error:', response.status, errorText);
        throw new Error(`Failed to fetch movie titles: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      console.log('Fetched movie titles:', data.length, 'records');
      res.json(data);
    } catch (error) {
      console.error('Error fetching movie titles:', error);
      res.status(500).json({ error: 'Failed to fetch movie titles' });
    }
  });

  // Save user score endpoint
  app.post("/api/user-scores", async (req, res) => {
    try {
      const { username, clip_id, answer, is_correct } = req.body;
      
      if (!username || !clip_id || !answer || typeof is_correct !== 'boolean') {
        return res.status(400).json({ error: 'Missing required fields: username, clip_id, answer, is_correct' });
      }

      const scoreData = {
        username,
        clip_id,
        answer,
        is_correct,
        timestamp: new Date().toISOString(),
      };

      const response = await fetch(`${supabaseUrl}/rest/v1/user_scores`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify(scoreData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Supabase error:', response.status, errorText);
        throw new Error(`Failed to save user score: ${response.status} ${errorText}`);
      }

      // Check if response has content before parsing JSON
      const responseText = await response.text();
      let result;
      try {
        result = responseText ? JSON.parse(responseText) : { success: true };
      } catch (jsonError) {
        console.error('Failed to parse response as JSON:', responseText);
        result = { success: true, raw_response: responseText };
      }
      res.json(result);
    } catch (error) {
      console.error('Error saving user score:', error);
      res.status(500).json({ error: 'Failed to save user score' });
    }
  });

  // Get user scores endpoint
  app.get("/api/user-scores/:username", async (req, res) => {
    try {
      const username = req.params.username;
      
      const response = await fetch(`${supabaseUrl}/rest/v1/user_scores?username=eq.${username}&select=*`, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Supabase error:', response.status, errorText);
        throw new Error(`Failed to fetch user scores: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error('Error fetching user scores:', error);
      res.status(500).json({ error: 'Failed to fetch user scores' });
    }
  });

  // Get leaderboard with player rankings
  app.get("/api/leaderboard", async (req, res) => {
    try {
      // Get all user scores and calculate statistics
      const response = await fetch(`${supabaseUrl}/rest/v1/user_scores?select=*&order=timestamp.desc`, {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Supabase error:', response.status, errorText);
        throw new Error(`Failed to fetch leaderboard: ${response.status} ${errorText}`);
      }

      const allScores = await response.json();

      // Calculate statistics per player
      const playerStats = new Map();
      
      allScores.forEach((score: any) => {
        if (!playerStats.has(score.username)) {
          playerStats.set(score.username, {
            username: score.username,
            totalQuestions: 0,
            correctAnswers: 0,
            totalScore: 0,
            accuracy: 0,
            lastPlayed: score.timestamp,
            gamesPlayed: new Set()
          });
        }
        
        const stats = playerStats.get(score.username);
        stats.totalQuestions++;
        if (score.is_correct) {
          stats.correctAnswers++;
          stats.totalScore += 100; // 100 points per correct answer
        }
        
        // Update last played time if this score is more recent
        if (new Date(score.timestamp) > new Date(stats.lastPlayed)) {
          stats.lastPlayed = score.timestamp;
        }
      });

      // Convert to array and calculate accuracy
      const leaderboard = Array.from(playerStats.values()).map(stats => {
        stats.accuracy = stats.totalQuestions > 0 ? (stats.correctAnswers / stats.totalQuestions) * 100 : 0;
        return stats;
      });

      // Sort by total score descending, then by accuracy
      leaderboard.sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore;
        }
        return b.accuracy - a.accuracy;
      });

      // Add ranking
      leaderboard.forEach((player, index) => {
        player.rank = index + 1;
      });

      res.json(leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  });

  // Get player ranking - find specific player's position
  app.get("/api/player-rank/:username", async (req, res) => {
    try {
      const username = req.params.username;
      
      // Get leaderboard data (reuse the logic above)
      const leaderboardResponse = await fetch(`${req.protocol}://${req.get('host')}/api/leaderboard`);
      const leaderboard = await leaderboardResponse.json();
      
      const playerData = leaderboard.find((player: any) => player.username === username);
      
      if (!playerData) {
        return res.status(404).json({ error: 'Player not found' });
      }

      // Return player data with context
      res.json({
        ...playerData,
        totalPlayers: leaderboard.length,
        topPercentile: Math.ceil((playerData.rank / leaderboard.length) * 100)
      });
    } catch (error) {
      console.error('Error fetching player rank:', error);
      res.status(500).json({ error: 'Failed to fetch player rank' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
