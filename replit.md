# Movie Quiz Application

## Overview

This is a full-stack web application for a movie quiz game where users listen to 10-second audio clips and guess the correct movie title from multiple-choice options. The application features a React frontend with TypeScript and a Node.js/Express backend, utilizing Supabase for data storage.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for development and build processes
- **UI Library**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query for server state and local React state
- **Routing**: Wouter for client-side routing

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: In-memory storage (MemStorage class)
- **API Design**: RESTful endpoints with JSON responses

### Database Design
- **Primary Database**: Supabase (PostgreSQL)
- **Schema**: Defined using Drizzle ORM
  - `users` table: User authentication and profiles
  - `movie_clips` table: Audio clips with metadata (URL, correct title, difficulty level, tags)

## Key Components

### Frontend Components
- **Quiz System**: Modular quiz components for game flow
  - `QuizContainer`: Main game interface with audio player
  - `QuizHeader`: Score display and branding
  - `AnswerFeedback`: Results and feedback display
  - `QuizComplete`: Final score and restart functionality
  - `LoadingScreen`: Initial loading state

### Backend Components
- **Route Handlers**: Express routes for API endpoints
- **Storage Layer**: Abstracted storage interface with in-memory implementation
- **Database Schema**: Shared TypeScript types and Zod validation schemas

### Audio Management
- HTML5 Audio API integration for clip playback
- Progress tracking and playback controls
- 10-second clip duration management

### Game Logic
- Multiple choice question generation (1 correct + 4 incorrect options)
- Score tracking and progression
- Question randomization and difficulty levels

## Data Flow

1. **Quiz Initialization**: Frontend fetches movie clips from Supabase via backend proxy
2. **Question Generation**: Client-side generation of multiple-choice options
3. **Audio Playback**: HTML5 Audio API manages clip playback with progress tracking
4. **Answer Submission**: Local state management for scoring and progression
5. **Results Display**: Immediate feedback and final score calculation

## External Dependencies

### Database
- **Supabase**: PostgreSQL database hosting and API
- **Connection**: Direct API calls for movie clips data

### UI Framework
- **Radix UI**: Accessible component primitives
- **shadcn/ui**: Pre-built component library
- **Tailwind CSS**: Utility-first CSS framework

### Development Tools
- **Vite**: Build tool with hot module replacement
- **TypeScript**: Type safety across the application
- **ESLint/Prettier**: Code formatting and linting

## Deployment Strategy

### Development
- Local development server via Vite
- Hot module replacement for rapid iteration
- Environment-specific configuration

### Production
- **Frontend**: Static site generation via Vite build
- **Backend**: Node.js server with Express
- **Database**: Supabase cloud hosting
- **Assets**: Static file serving through Express

### Configuration
- Environment variables for database connection
- Separate build processes for client and server
- TypeScript compilation for both frontend and backend

## Database Setup Instructions

### Step 1: Enable Google Auth in Supabase
1. Go to Supabase → Authentication → Providers → Google
2. Enable the provider (use default credentials for development)
3. Click Save

### Step 2: Create User Scores Table
Run this SQL in your Supabase SQL Editor:

```sql
-- Your user_scores table (already created)
create table public.user_scores (
  id integer not null,
  username text not null,
  clip_id integer null,
  answer text not null,
  is_correct boolean not null,
  timestamp timestamp with time zone null default now(),
  constraint user_scores_pkey primary key (id),
  constraint user_scores_clip_id_fkey foreign KEY (clip_id) references movie_clips (id) on delete CASCADE,
  constraint user_scores_clip_id_fkey1 foreign KEY (clip_id) references movie_clips (id) on update RESTRICT on delete RESTRICT
) TABLESPACE pg_default;

-- Disable RLS for user_scores table
ALTER TABLE user_scores DISABLE ROW LEVEL SECURITY;

-- Create movie_titles table if not exists
CREATE TABLE IF NOT EXISTS public.movie_titles (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL
);

-- Disable RLS for movie_titles table
ALTER TABLE movie_titles DISABLE ROW LEVEL SECURITY;
```

### Step 3: Configure Authentication Redirect
- Set redirect URL to your Replit app URL

## Changelog

```
Changelog:
- July 07, 2025. Initial setup
- July 07, 2025. Added Google Authentication with Supabase
  - Implemented Supabase auth integration using auth.users table
  - Created user score tracking with user_scores table
  - Added login/logout functionality with Google OAuth
  - Updated quiz to save scores per authenticated user
  - Added user profile display in quiz header
- July 07, 2025. Fixed authentication and added question randomization
  - Temporarily replaced Google OAuth with simple username authentication due to configuration issues
  - Fixed database table structure to use auto-incrementing ID for user_scores
  - Implemented Fisher-Yates shuffle algorithm to randomize quiz question order
  - Fixed JSON parsing errors in score saving functionality
  - Questions now appear in random order each time quiz starts or restarts
- July 07, 2025. Added quiz length customization and improved error handling
  - Implemented quiz length selector with options for 10, 20, or 50 questions
  - Added progress indicator showing "Question X of Y" in header
  - Fixed unhandled promise rejection errors with comprehensive error handling
  - Added robust audio error handling for failed/unsupported audio clips
  - Improved user experience with loading states and error messages
  - Added fallback guidance for users when audio fails to load
- July 09, 2025. Completed multiplayer mode with enhanced user experience
  - Added game mode selector for single-player vs multiplayer options
  - Implemented multiplayer setup supporting 2-7 players with name input
  - Added player turn overlay notification system with smooth animations
  - Fixed question numbering to reset per player (each sees "Question 1 of X")
  - Enhanced quiz header to display current player and individual scores
  - Created multiplayer results screen with leaderboard and winner display
  - Individual score tracking per player saved to database
  - Improved mobile-friendly audio section with compact design
  - Fixed critical multiplayer completion bug causing "Question 11 of 10" display
  - Added early return in nextQuestion() to prevent state updates after completion
  - Quiz now properly ends at exactly "Question 10 of 10" for each player
  - Added 5-question "Flash Quiz" option for quick challenges
  - Quiz length options now include: 5, 10, 20, and 50 questions
- July 09, 2025. Changed quiz from 5 to 4 multiple choice options
  - Updated generateMultipleChoiceOptions to show 3 incorrect + 1 correct answer
  - Maintains random positioning of correct answer among the 4 options
  - Provides cleaner, more focused quiz experience with fewer distractors
- July 09, 2025. Fixed logout functionality and progress bar synchronization
  - Modified logout button to show "Main Menu" instead of "Logout"
  - Added returnToMenu function to reset quiz state back to game mode selector
  - Fixed progress bar calculation to match header progress display
  - Ensured progress bar and header show consistent question numbers
  - Progress bar now properly caps at 100% completion to prevent overflow
- July 09, 2025. Fixed quiz completion logic and streamlined interface
  - Fixed critical bug where quiz showed "Question 6 of 5" instead of ending at selected count
  - Added "Finish" button on last question instead of "Next Question"
  - Fixed multiplayer completion logic to properly end at selected question count
  - Made audio clip interface more compact by removing unnecessary text lines
  - Removed "Can you guess which movie this is from?" and "Choose correct answer" text
  - Progress display now correctly shows question count (1-5, not 6 of 5) and caps at 100%
- July 25, 2025. Added comprehensive scorecard/leaderboard system
  - Created leaderboard API endpoints with player rankings and statistics
  - Added /api/leaderboard endpoint for all player rankings with total score and accuracy
  - Added /api/player-rank/:username endpoint for individual player rank data
  - Created dedicated leaderboard page showing top players and user ranking
  - Added leaderboard access button to game mode selector for easy navigation
  - Integrated leaderboard viewing from quiz completion screens (single and multiplayer)
  - Displays comprehensive stats: rank, total score, accuracy percentage, questions answered
  - Shows user's current position among all players with percentile ranking
  - Accessible from game start menu and after completing any quiz
  - Real-time calculation of player statistics from database records
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```